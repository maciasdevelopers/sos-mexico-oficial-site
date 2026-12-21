<?php

namespace App\Services;

use App\Helpers\JwtAuth;
use App\Models\User;
use Carbon\Carbon;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Log;
use Illuminate\Support\Str;
use ParagonIE\ConstantTime\Base64UrlSafe;
use RuntimeException;
use Symfony\Component\Serializer\SerializerInterface;
use Webauthn\AuthenticatorAssertionResponse;
use Webauthn\AuthenticatorAssertionResponseValidator;
use Webauthn\AuthenticatorAttestationResponse;
use Webauthn\AuthenticatorAttestationResponseValidator;
use Webauthn\AuthenticatorSelectionCriteria;
use Webauthn\AttestationStatement\AttestationStatementSupportManager;
use Webauthn\CeremonyStep\CeremonyStepManagerFactory;
use Webauthn\CredentialRecord;
use Webauthn\Denormalizer\WebauthnSerializerFactory;
use Webauthn\PublicKeyCredential;
use Webauthn\PublicKeyCredentialCreationOptions;
use Webauthn\PublicKeyCredentialDescriptor;
use Webauthn\PublicKeyCredentialParameters;
use Webauthn\PublicKeyCredentialRequestOptions;
use Webauthn\PublicKeyCredentialRpEntity;
use Webauthn\PublicKeyCredentialUserEntity;

class RelojPasskeys
{
    private const TIPO_REGISTRO = 'REGISTRO';
    private const TIPO_LOGIN = 'LOGIN';

    private ?SerializerInterface $webAuthnSerializer = null;

    public function __construct(
        private JwtAuth $jwtAuth,
        private UserEmpresaService $userEmpresaService
    ) {
    }

    public function opcionesRegistro(string $registrationGrant): array
    {
        $this->ceremonyFactory();
        $grant = $this->grantValido($registrationGrant);
        $identidad = $this->identidadTrabajador($grant);
        $usuario = $this->usuarioPorEmpleado((int) $grant->empleado_id);

        if ($usuario) {
            abort_unless((bool) $usuario->login_permission, 403, 'El acceso del trabajador está bloqueado.');
            $this->validarVinculacionEmpresa((int) $usuario->id, (int) $grant->empresa);
        } else {
            $this->validarCorreoDisponible($identidad['correo']);
        }

        $userHandle = $usuario
            ? $this->userHandleExistente((int) $usuario->id) ?? random_bytes(32)
            : random_bytes(32);

        $credencialesExcluidas = [];
        if ($usuario) {
            $passkeys = DB::table('vhum_reloj_passkeys')
                ->where('usuario_id', $usuario->id)
                ->whereNull('revoked_at')
                ->get(['credential_record']);

            foreach ($passkeys as $passkey) {
                $record = $this->deserializarRegistro($passkey->credential_record);
                $credencialesExcluidas[] = $record->getPublicKeyCredentialDescriptor();
            }
        }

        $challenge = random_bytes(32);
        $options = PublicKeyCredentialCreationOptions::create(
            PublicKeyCredentialRpEntity::create($this->rpName(), $this->rpId()),
            PublicKeyCredentialUserEntity::create(
                $identidad['correo'],
                $userHandle,
                $identidad['nombre']
            ),
            $challenge,
            [
                PublicKeyCredentialParameters::createPk(-7),
                PublicKeyCredentialParameters::createPk(-257),
            ],
            AuthenticatorSelectionCriteria::create(
                null,
                AuthenticatorSelectionCriteria::USER_VERIFICATION_REQUIREMENT_REQUIRED,
                AuthenticatorSelectionCriteria::RESIDENT_KEY_REQUIREMENT_REQUIRED
            ),
            PublicKeyCredentialCreationOptions::ATTESTATION_CONVEYANCE_PREFERENCE_NONE,
            $credencialesExcluidas,
            120000
        );

        $optionsJson = $this->webAuthnSerializer()->serialize($options, 'json');
        $this->guardarChallenge(
            self::TIPO_REGISTRO,
            $challenge,
            $optionsJson,
            (int) $grant->id,
            $registrationGrant,
            $usuario ? (int) $usuario->id : null,
            (int) $grant->empresa,
            (int) $grant->empleado_id,
            $userHandle,
            $grant->expires_at
        );

        return $this->optionsArray($optionsJson);
    }

    public function verificarRegistro(string $registrationGrant, array $attestation, string $host): array
    {
        $challengeHash = $this->challengeHashFromCredential($attestation);
        $challenge = $this->consumirChallengeRegistro($registrationGrant, $challengeHash);
        $options = $this->deserializarOpciones(
            $challenge->options_json,
            PublicKeyCredentialCreationOptions::class
        );
        $credential = $this->deserializarCredencial($attestation);

        abort_unless(
            $credential->response instanceof AuthenticatorAttestationResponse,
            422,
            'La respuesta recibida no corresponde a un alta de passkey.'
        );

        try {
            $credentialRecord = AuthenticatorAttestationResponseValidator::create(
                $this->ceremonyFactory()->creationCeremony()
            )->check($credential->response, $options, $host);
        } catch (\Throwable $exception) {
            Log::notice('Respuesta de alta passkey rechazada.', [
                'exception' => get_class($exception),
            ]);
            abort(422, 'No se pudo verificar el alta de la passkey.');
        }

        abort_unless(
            hash_equals($challenge->user_handle, $credentialRecord->userHandle),
            422,
            'La credencial no corresponde al trabajador invitado.'
        );

        return DB::transaction(function () use (
            $registrationGrant,
            $challenge,
            $credentialRecord
        ) {
            $grant = $this->bloquearGrantValido(
                $registrationGrant,
                (int) $challenge->registro_grant_id
            );
            $empleado = DB::table('vhum_empleados_catalogo')
                ->where('id', $grant->empleado_id)
                ->where('empleado_empresa', $grant->empresa)
                ->where('status', true)
                ->where('causa_baja', false)
                ->lockForUpdate()
                ->first(['id']);
            $empresaActiva = DB::table('main_empresas')
                ->where('id', $grant->empresa)
                ->where('status_empresa', true)
                ->exists();
            abort_unless($empleado && $empresaActiva, 422, 'La invitación ya no está disponible.');

            $usuario = $this->usuarioPorEmpleado((int) $empleado->id);
            if ($challenge->usuario_id !== null) {
                abort_unless(
                    $usuario && (int) $usuario->id === (int) $challenge->usuario_id,
                    409,
                    'La cuenta del trabajador cambió durante el alta.'
                );
                abort_unless((bool) $usuario->login_permission, 403, 'El acceso del trabajador está bloqueado.');
            } else {
                abort_unless(!$usuario, 409, 'La cuenta del trabajador cambió durante el alta.');
                $identidad = $this->identidadTrabajador($grant);
                $usuario = $this->crearUsuarioTrabajador($empleado->id, $identidad);
            }

            $this->asegurarVinculacionEmpresa((int) $usuario->id, (int) $grant->empresa);
            $this->validarCorreoDisponible(
                $this->identidadTrabajador($grant)['correo'],
                (int) $usuario->id
            );

            $credentialHash = hash('sha256', $credentialRecord->publicKeyCredentialId);
            $duplicada = DB::table('vhum_reloj_passkeys')
                ->where('credential_id_hash', $credentialHash)
                ->exists();
            abort_unless(!$duplicada, 409, 'La passkey ya está registrada.');

            DB::table('vhum_reloj_passkeys')->insert([
                'usuario_id' => $usuario->id,
                'empresa' => $grant->empresa,
                'empleado_id' => $empleado->id,
                'credential_id_hash' => $credentialHash,
                'credential_record' => $this->webAuthnSerializer()->serialize($credentialRecord, 'json'),
                'nombre' => 'Passkey',
                'created_at' => now(),
                'updated_at' => now(),
            ]);

            $consumido = DB::table('vhum_reloj_registro_grants')
                ->where('id', $grant->id)
                ->whereNull('consumed_at')
                ->whereNull('revoked_at')
                ->update(['consumed_at' => now(), 'updated_at' => now()]);
            abort_unless($consumido === 1, 422, 'La invitación ya fue utilizada.');

            DB::table('vhum_reloj_invitaciones')
                ->where('id', $grant->invitacion_id)
                ->where('estado', 'REGISTRO_INICIADO')
                ->whereNull('accepted_at')
                ->update([
                    'estado' => 'ACEPTADA',
                    'usuario_id' => $usuario->id,
                    'accepted_at' => now(),
                    'updated_at' => now(),
                ]);

            return $this->crearSesionReloj(
                $usuario,
                (int) $grant->empresa,
                (int) $empleado->id
            );
        }, 3);
    }

    public function opcionesLogin(): array
    {
        $this->ceremonyFactory();
        $challenge = random_bytes(32);
        $options = PublicKeyCredentialRequestOptions::create(
            $challenge,
            $this->rpId(),
            [],
            PublicKeyCredentialRequestOptions::USER_VERIFICATION_REQUIREMENT_REQUIRED,
            120000
        );
        $optionsJson = $this->webAuthnSerializer()->serialize($options, 'json');
        $this->guardarChallenge(self::TIPO_LOGIN, $challenge, $optionsJson);

        return $this->optionsArray($optionsJson);
    }

    public function verificarLogin(array $assertion, string $host): array
    {
        $challengeHash = $this->challengeHashFromCredential($assertion);
        $challenge = $this->consumirChallengeLogin($challengeHash);
        $options = $this->deserializarOpciones(
            $challenge->options_json,
            PublicKeyCredentialRequestOptions::class
        );
        $credential = $this->deserializarCredencial($assertion);

        abort_unless(
            $credential->response instanceof AuthenticatorAssertionResponse,
            422,
            'La respuesta recibida no corresponde a un inicio de sesión.'
        );

        $credentialHash = hash('sha256', $credential->rawId);

        return DB::transaction(function () use (
            $credentialHash,
            $credential,
            $options,
            $host
        ) {
            $passkey = DB::table('vhum_reloj_passkeys')
                ->where('credential_id_hash', $credentialHash)
                ->whereNull('revoked_at')
                ->lockForUpdate()
                ->first();
            abort_unless($passkey, 401, 'No se pudo autenticar la passkey.');

            $record = $this->deserializarRegistro($passkey->credential_record);
            abort_unless(
                $credential->response->userHandle !== null
                    && hash_equals($record->userHandle, $credential->response->userHandle),
                401,
                'No se pudo autenticar la passkey.'
            );

            try {
                $updatedRecord = AuthenticatorAssertionResponseValidator::create(
                    $this->ceremonyFactory()->requestCeremony()
                )->check(
                    $record,
                    $credential->response,
                    $options,
                    $host,
                    $record->userHandle
                );
            } catch (\Throwable $exception) {
                Log::notice('Assertion de passkey rechazada.', [
                    'exception' => get_class($exception),
                ]);
                abort(401, 'No se pudo autenticar la passkey.');
            }

            $usuario = DB::table('teci_usuarios_catalogo')
                ->where('id', $passkey->usuario_id)
                ->where('empleado', $passkey->empleado_id)
                ->where('login_permission', true)
                ->first(['id', 'usuario_token', 'empleado', 'nombre_completo']);
            $empleado = DB::table('vhum_empleados_catalogo')
                ->where('id', $passkey->empleado_id)
                ->where('empleado_empresa', $passkey->empresa)
                ->where('status', true)
                ->where('causa_baja', false)
                ->first(['id']);
            $empresa = DB::table('main_empresas')
                ->where('id', $passkey->empresa)
                ->where('status_empresa', true)
                ->first(['id', 'empresa_token']);
            $vinculacion = DB::table('main_empresa_usuario')
                ->where('empresa', $passkey->empresa)
                ->where('usuario', $passkey->usuario_id)
                ->where('vinculacion_estado', true)
                ->exists();

            abort_unless(
                $usuario && $empleado && $empresa && $vinculacion,
                403,
                'El acceso del trabajador no está activo.'
            );

            DB::table('vhum_reloj_passkeys')
                ->where('id', $passkey->id)
                ->update([
                    'credential_record' => $this->webAuthnSerializer()->serialize($updatedRecord, 'json'),
                    'last_used_at' => now(),
                    'updated_at' => now(),
                ]);

            return $this->crearSesionReloj($usuario, (int) $empresa->id, (int) $empleado->id);
        }, 3);
    }

    public function listarParaUsuario(int $usuarioId, int $empresaId): array
    {
        return DB::table('vhum_reloj_passkeys')
            ->where('usuario_id', $usuarioId)
            ->where('empresa', $empresaId)
            ->orderByDesc('created_at')
            ->get(['id', 'nombre', 'created_at', 'last_used_at', 'revoked_at'])
            ->map(static fn (object $passkey): array => [
                'id' => (int) $passkey->id,
                'nombre' => $passkey->nombre,
                'created_at' => $passkey->created_at,
                'last_used_at' => $passkey->last_used_at,
                'revoked_at' => $passkey->revoked_at,
            ])
            ->all();
    }

    public function revocarParaUsuario(int $passkeyId, int $usuarioId, int $empresaId): void
    {
        $revocada = DB::table('vhum_reloj_passkeys')
            ->where('id', $passkeyId)
            ->where('usuario_id', $usuarioId)
            ->where('empresa', $empresaId)
            ->whereNull('revoked_at')
            ->update(['revoked_at' => now(), 'updated_at' => now()]);

        abort_unless($revocada === 1, 404, 'No se encontró una passkey activa para revocar.');
    }

    public function revocarParaEmpleado(string $empleadoToken, int $empresaId): int
    {
        $empleado = DB::table('vhum_empleados_catalogo')
            ->where('empleado_token', $empleadoToken)
            ->where('empleado_empresa', $empresaId)
            ->first(['id']);

        abort_unless($empleado, 404, 'No se encontró el trabajador en esta empresa.');

        return DB::table('vhum_reloj_passkeys')
            ->where('empresa', $empresaId)
            ->where('empleado_id', $empleado->id)
            ->whereNull('revoked_at')
            ->update(['revoked_at' => now(), 'updated_at' => now()]);
    }

    private function grantValido(string $registrationGrant): object
    {
        $grant = DB::table('vhum_reloj_registro_grants as registro')
            ->join('vhum_reloj_invitaciones as invitacion', 'invitacion.id', '=', 'registro.invitacion_id')
            ->join('vhum_empleados_catalogo as empleado', function ($join) {
                $join->on('empleado.id', '=', 'registro.empleado_id')
                    ->on('empleado.empleado_empresa', '=', 'registro.empresa');
            })
            ->join('main_empresas as empresa', 'empresa.id', '=', 'registro.empresa')
            ->leftJoin('sos_personas as persona', 'persona.id', '=', 'empleado.empleado_name')
            ->where('registro.grant_hash', hash('sha256', $registrationGrant))
            ->whereNull('registro.consumed_at')
            ->whereNull('registro.revoked_at')
            ->where('registro.expires_at', '>', now())
            ->where('invitacion.estado', 'REGISTRO_INICIADO')
            ->whereNull('invitacion.accepted_at')
            ->whereNull('invitacion.revoked_at')
            ->where('invitacion.expires_at', '>', now())
            ->where('empleado.status', true)
            ->where('empleado.causa_baja', false)
            ->where('empresa.status_empresa', true)
            ->select([
                'registro.id',
                'registro.invitacion_id',
                'registro.empresa',
                'registro.empleado_id',
                'registro.expires_at',
                'empleado.correo',
                'persona.nombre as empleado_nombre',
                'persona.paterno as empleado_paterno',
                'persona.materno as empleado_materno',
            ])
            ->first();

        abort_unless($grant, 422, 'La invitación no es válida o expiró.');

        return $grant;
    }

    private function bloquearGrantValido(string $registrationGrant, int $grantId): object
    {
        $grant = DB::table('vhum_reloj_registro_grants')
            ->where('id', $grantId)
            ->where('grant_hash', hash('sha256', $registrationGrant))
            ->whereNull('consumed_at')
            ->whereNull('revoked_at')
            ->where('expires_at', '>', now())
            ->lockForUpdate()
            ->first();
        abort_unless($grant, 422, 'La invitación no es válida o expiró.');

        $invitacion = DB::table('vhum_reloj_invitaciones')
            ->where('id', $grant->invitacion_id)
            ->where('empresa', $grant->empresa)
            ->where('empleado_id', $grant->empleado_id)
            ->where('estado', 'REGISTRO_INICIADO')
            ->whereNull('accepted_at')
            ->whereNull('revoked_at')
            ->where('expires_at', '>', now())
            ->lockForUpdate()
            ->exists();
        abort_unless($invitacion, 422, 'La invitación no es válida o expiró.');

        return $grant;
    }

    private function identidadTrabajador(object $grant): array
    {
        $correo = $this->jwtAuth->desencriptar($grant->correo);
        $nombre = trim(implode(' ', array_filter([
            $this->desencriptarOpcional($grant->empleado_nombre),
            $this->desencriptarOpcional($grant->empleado_paterno),
            $this->desencriptarOpcional($grant->empleado_materno),
        ])));

        abort_unless(
            is_string($correo)
                && filter_var(trim($correo), FILTER_VALIDATE_EMAIL) !== false
                && $nombre !== '',
            422,
            'No se pudieron validar los datos registrados del trabajador.'
        );

        return [
            'correo' => trim($correo),
            'nombre' => $nombre,
        ];
    }

    private function usuarioPorEmpleado(int $empleadoId): ?object
    {
        $usuarios = DB::table('teci_usuarios_catalogo')
            ->where('empleado', $empleadoId)
            ->orderBy('id')
            ->limit(2)
            ->get(['id', 'usuario_token', 'empleado', 'nombre_completo', 'login_permission']);
        abort_if($usuarios->count() > 1, 409, 'El trabajador tiene más de una cuenta vinculada.');

        return $usuarios->first();
    }

    private function userHandleExistente(int $usuarioId): ?string
    {
        $passkey = DB::table('vhum_reloj_passkeys')
            ->where('usuario_id', $usuarioId)
            ->orderBy('id')
            ->first(['credential_record']);

        return $passkey
            ? $this->deserializarRegistro($passkey->credential_record)->userHandle
            : null;
    }

    private function crearUsuarioTrabajador(int $empleadoId, array $identidad): User
    {
        $correoCifrado = $this->cifrarCorreoAcceso($identidad['correo']);
        $correoEnUso = DB::table('teci_usuarios_catalogo')
            ->where('acceso_email', $correoCifrado)
            ->exists();
        abort_unless(!$correoEnUso, 409, 'El correo del trabajador ya está vinculado a otra cuenta.');

        $maxFolio = DB::table('teci_usuarios_catalogo')->lockForUpdate()->max('usuario_folio');
        $usuario = new User();
        $usuario->usuario_token = (string) Str::uuid();
        $usuario->usuario_folio = $maxFolio ? $maxFolio + 1 : 1;
        $usuario->nombre_completo = $identidad['nombre'];
        $usuario->usuario_alias = JwtAuth::encriptar($identidad['correo']);
        $usuario->acceso_email = $correoCifrado;
        $usuario->acceso_codigo = $this->cifrarCorreoAcceso(bin2hex(random_bytes(32)));
        $usuario->acceso_password = $this->cifrarCorreoAcceso(bin2hex(random_bytes(32)));
        $usuario->login_permission = true;
        $usuario->tipo = 8;
        $usuario->jerarquia_main = 'Empleado';
        $usuario->empleado = $empleadoId;
        $usuario->saveOrFail();

        DB::table('teci_user_settings')->insert([
            'usuario' => $usuario->id,
            'lenguaje' => 'es',
            'privilegio_crear' => true,
            'privilegio_editar' => true,
            'privilegio_consulta' => true,
            'privilegio_elimina' => true,
            'privilegio_ver_docs' => true,
        ]);

        return $usuario;
    }

    private function validarCorreoDisponible(string $correo, ?int $usuarioId = null): void
    {
        $correoCifrado = $this->cifrarCorreoAcceso($correo);
        $consulta = DB::table('teci_usuarios_catalogo')
            ->where('acceso_email', $correoCifrado);
        if ($usuarioId !== null) {
            $consulta->where('id', '<>', $usuarioId);
        }

        abort_unless(!$consulta->exists(), 409, 'El correo del trabajador ya está vinculado a otra cuenta.');
    }

    private function cifrarCorreoAcceso(string $value): string
    {
        $key = config('app.legacy_encryption_key');
        abort_unless(
            is_string($key) && preg_match('/\A[a-fA-F0-9]{64}\z/', $key) === 1,
            500,
            'APP_ENCRYPTION_KEY debe configurarse como una clave hexadecimal de 64 caracteres.'
        );

        return JwtAuth::encriptarAccessClaves($value);
    }

    private function validarVinculacionEmpresa(int $usuarioId, int $empresaId): void
    {
        $activa = DB::table('main_empresa_usuario')
            ->where('empresa', $empresaId)
            ->where('usuario', $usuarioId)
            ->where('vinculacion_estado', true)
            ->exists();
        abort_unless($activa, 403, 'El usuario no tiene un vínculo activo con esta empresa.');
    }

    private function asegurarVinculacionEmpresa(int $usuarioId, int $empresaId): void
    {
        $vinculacion = DB::table('main_empresa_usuario')
            ->where('empresa', $empresaId)
            ->where('usuario', $usuarioId)
            ->lockForUpdate()
            ->first(['vinculacion_estado']);

        if ($vinculacion) {
            abort_unless((bool) $vinculacion->vinculacion_estado, 403, 'El vínculo del usuario con la empresa está inactivo.');

            return;
        }

        DB::table('main_empresa_usuario')->insert([
            'empresa' => $empresaId,
            'usuario' => $usuarioId,
            'vinculacion_estado' => true,
        ]);
    }

    private function guardarChallenge(
        string $type,
        string $challenge,
        string $optionsJson,
        ?int $registrationGrantId = null,
        ?string $registrationGrant = null,
        ?int $userId = null,
        ?int $companyId = null,
        ?int $employeeId = null,
        ?string $userHandle = null,
        ?string $grantExpiresAt = null
    ): void {
        $ttl = max(60, min(300, (int) config('reloj_webauthn.challenge_ttl_seconds', 180)));
        $expiresAt = now()->addSeconds($ttl);
        if ($grantExpiresAt !== null) {
            $grantExpiration = Carbon::parse($grantExpiresAt);
            if ($grantExpiration->lessThan($expiresAt)) {
                $expiresAt = $grantExpiration;
            }
        }
        abort_unless($expiresAt->greaterThan(now()), 422, 'La invitación no es válida o expiró.');

        DB::transaction(function () use (
            $type,
            $challenge,
            $optionsJson,
            $registrationGrantId,
            $registrationGrant,
            $userId,
            $companyId,
            $employeeId,
            $userHandle,
            $expiresAt
        ) {
            DB::table('vhum_reloj_webauthn_challenges')
                ->where('expires_at', '<', now()->subDay())
                ->delete();

            if ($registrationGrantId !== null) {
                $grant = DB::table('vhum_reloj_registro_grants')
                    ->where('id', $registrationGrantId)
                    ->where('grant_hash', hash('sha256', (string) $registrationGrant))
                    ->whereNull('consumed_at')
                    ->whereNull('revoked_at')
                    ->where('expires_at', '>', now())
                    ->lockForUpdate()
                    ->first();
                abort_unless($grant, 422, 'La invitación no es válida o expiró.');

                $invitacionActiva = DB::table('vhum_reloj_invitaciones')
                    ->where('id', $grant->invitacion_id)
                    ->where('estado', 'REGISTRO_INICIADO')
                    ->whereNull('accepted_at')
                    ->whereNull('revoked_at')
                    ->where('expires_at', '>', now())
                    ->exists();
                abort_unless($invitacionActiva, 422, 'La invitación no es válida o expiró.');

                DB::table('vhum_reloj_webauthn_challenges')
                    ->where('registro_grant_id', $registrationGrantId)
                    ->where('tipo', self::TIPO_REGISTRO)
                    ->whereNull('consumed_at')
                    ->update(['consumed_at' => now(), 'updated_at' => now()]);
            }

            DB::table('vhum_reloj_webauthn_challenges')->insert([
                'challenge_hash' => hash('sha256', $challenge),
                'tipo' => $type,
                'registro_grant_id' => $registrationGrantId,
                'usuario_id' => $userId,
                'empresa' => $companyId,
                'empleado_id' => $employeeId,
                'user_handle' => $userHandle,
                'options_json' => $optionsJson,
                'expires_at' => $expiresAt,
                'created_at' => now(),
                'updated_at' => now(),
            ]);
        });
    }

    private function consumirChallengeRegistro(string $registrationGrant, string $challengeHash): object
    {
        $grant = $this->grantValido($registrationGrant);

        return DB::transaction(function () use ($grant, $challengeHash) {
            $challenge = DB::table('vhum_reloj_webauthn_challenges')
                ->where('challenge_hash', $challengeHash)
                ->where('tipo', self::TIPO_REGISTRO)
                ->where('registro_grant_id', $grant->id)
                ->whereNull('consumed_at')
                ->where('expires_at', '>', now())
                ->lockForUpdate()
                ->first();
            abort_unless($challenge, 422, 'El desafío de alta venció o ya fue utilizado.');

            $consumido = DB::table('vhum_reloj_webauthn_challenges')
                ->where('id', $challenge->id)
                ->whereNull('consumed_at')
                ->update(['consumed_at' => now(), 'updated_at' => now()]);
            abort_unless($consumido === 1, 422, 'El desafío de alta ya fue utilizado.');

            return $challenge;
        });
    }

    private function consumirChallengeLogin(string $challengeHash): object
    {
        return DB::transaction(function () use ($challengeHash) {
            $challenge = DB::table('vhum_reloj_webauthn_challenges')
                ->where('challenge_hash', $challengeHash)
                ->where('tipo', self::TIPO_LOGIN)
                ->whereNull('consumed_at')
                ->where('expires_at', '>', now())
                ->lockForUpdate()
                ->first();
            abort_unless($challenge, 422, 'El desafío de acceso venció o ya fue utilizado.');

            $consumido = DB::table('vhum_reloj_webauthn_challenges')
                ->where('id', $challenge->id)
                ->whereNull('consumed_at')
                ->update(['consumed_at' => now(), 'updated_at' => now()]);
            abort_unless($consumido === 1, 422, 'El desafío de acceso ya fue utilizado.');

            return $challenge;
        });
    }

    private function challengeHashFromCredential(array $credential): string
    {
        $encodedClientData = $credential['response']['clientDataJSON'] ?? null;
        abort_unless(is_string($encodedClientData), 422, 'La respuesta de passkey no es válida.');

        try {
            $clientDataJson = Base64UrlSafe::decodeNoPadding($encodedClientData);
            $clientData = json_decode($clientDataJson, true, 16, JSON_THROW_ON_ERROR);
            $encodedChallenge = is_array($clientData) ? ($clientData['challenge'] ?? null) : null;
            if (!is_string($encodedChallenge) || $encodedChallenge === '') {
                abort(422, 'La respuesta de passkey no contiene un desafío válido.');
            }

            return hash('sha256', Base64UrlSafe::decodeNoPadding($encodedChallenge));
        } catch (\Throwable) {
            abort(422, 'La respuesta de passkey contiene datos inválidos.');
        }
    }

    private function deserializarCredencial(array $data): PublicKeyCredential
    {
        try {
            $json = json_encode($data, JSON_THROW_ON_ERROR);
            $credential = $this->webAuthnSerializer()->deserialize($json, PublicKeyCredential::class, 'json');
        } catch (\Throwable $exception) {
            Log::notice('Respuesta WebAuthn mal formada.', [
                'exception' => get_class($exception),
            ]);
            abort(422, 'La respuesta de passkey está mal formada.');
        }

        abort_unless($credential instanceof PublicKeyCredential, 422, 'La respuesta de passkey no es válida.');

        return $credential;
    }

    private function deserializarOpciones(string $json, string $type): object
    {
        $options = $this->webAuthnSerializer()->deserialize($json, $type, 'json');
        abort_unless(
            $options instanceof PublicKeyCredentialCreationOptions
                || $options instanceof PublicKeyCredentialRequestOptions,
            500,
            'No se pudieron recuperar las opciones WebAuthn.'
        );

        return $options;
    }

    private function deserializarRegistro(string $json): CredentialRecord
    {
        $record = $this->webAuthnSerializer()->deserialize($json, CredentialRecord::class, 'json');
        abort_unless($record instanceof CredentialRecord, 500, 'No se pudo recuperar una credencial passkey.');

        return $record;
    }

    private function crearSesionReloj(object $usuario, int $empresaId, int $empleadoId): array
    {
        $empresa = DB::table('main_empresas')
            ->where('id', $empresaId)
            ->where('status_empresa', true)
            ->first(['empresa_token']);
        abort_unless($empresa, 403, 'La empresa no está activa.');

        $contextoEmpresa = $this->userEmpresaService->getEmpresa(
            $empresa->empresa_token,
            $usuario->usuario_token,
            $this->jwtAuth
        );
        abort_unless($contextoEmpresa, 403, 'El usuario no tiene acceso activo a esta empresa.');

        DB::table('teci_usuarios_bitacora_sesiones')->insert([
            'token_sesiones_registro' => $this->jwtAuth->encriptarToken((string) Str::uuid()),
            'fecha_sesiones_registro' => time(),
            'usuario' => $usuario->id,
        ]);

        $persona = DB::table('vhum_empleados_catalogo as empleado')
            ->leftJoin('sos_personas as persona', 'persona.id', '=', 'empleado.empleado_name')
            ->where('empleado.id', $empleadoId)
            ->first([
                'persona.nombre',
                'persona.paterno',
                'persona.materno',
            ]);
        $nombreEmpleado = $persona
            ? trim(implode(' ', array_filter([
                $this->desencriptarOpcional($persona->nombre),
                $this->desencriptarOpcional($persona->paterno),
                $this->desencriptarOpcional($persona->materno),
            ])))
            : '';

        return [
            'status' => 'success',
            'message' => 'Sesión iniciada.',
            'large_token_access' => $contextoEmpresa['large_token_access'],
            'expires_in' => 1800,
            'dataUsers' => ['name' => is_string($nombreEmpleado) && trim($nombreEmpleado) !== ''
                ? trim($nombreEmpleado)
                : ($usuario->nombre_completo ?: 'Trabajador')],
            'empresa' => [
                'token' => $contextoEmpresa['empresa_token'],
                'nombre' => $contextoEmpresa['company_name'],
            ],
            'empleado' => [
                'id' => $empleadoId,
                'nombre' => is_string($nombreEmpleado) && trim($nombreEmpleado) !== ''
                    ? trim($nombreEmpleado)
                    : ($usuario->nombre_completo ?: 'Trabajador'),
            ],
        ];
    }

    private function webAuthnSerializer(): SerializerInterface
    {
        if ($this->webAuthnSerializer === null) {
            $manager = new AttestationStatementSupportManager();
            $this->webAuthnSerializer = (new WebauthnSerializerFactory($manager))->create();
        }

        return $this->webAuthnSerializer;
    }

    private function ceremonyFactory(): CeremonyStepManagerFactory
    {
        $origins = config('reloj_webauthn.origins', []);
        abort_unless(is_array($origins) && count($origins) > 0, 503, 'No hay orígenes WebAuthn permitidos configurados.');

        $factory = new CeremonyStepManagerFactory();
        $factory->setAllowedOrigins($origins);

        return $factory;
    }

    private function rpId(): string
    {
        $rpId = config('reloj_webauthn.rp_id');
        abort_unless(
            is_string($rpId)
                && preg_match('/\A(?=.{1,253}\z)(?:[a-zA-Z0-9](?:[a-zA-Z0-9-]{0,61}[a-zA-Z0-9])?)(?:\.(?:[a-zA-Z0-9](?:[a-zA-Z0-9-]{0,61}[a-zA-Z0-9])?))*\z/', $rpId) === 1
                && filter_var($rpId, FILTER_VALIDATE_IP) === false,
            503,
            'RELOJ_WEBAUTHN_RP_ID no está configurado correctamente.'
        );

        return strtolower($rpId);
    }

    private function rpName(): string
    {
        $rpName = config('reloj_webauthn.rp_name');
        abort_unless(is_string($rpName) && trim($rpName) !== '', 503, 'Falta configurar el nombre WebAuthn.');

        return trim($rpName);
    }

    private function desencriptarOpcional(?string $value): ?string
    {
        if ($value === null || trim($value) === '') {
            return null;
        }

        $decrypted = $this->jwtAuth->desencriptar($value);

        return is_string($decrypted) && trim($decrypted) !== '' ? trim($decrypted) : null;
    }

    private function optionsArray(string $optionsJson): array
    {
        $options = json_decode($optionsJson, true, 32, JSON_THROW_ON_ERROR);
        if (!is_array($options)) {
            throw new RuntimeException('La biblioteca WebAuthn generó opciones no válidas.');
        }

        return $options;
    }
}
