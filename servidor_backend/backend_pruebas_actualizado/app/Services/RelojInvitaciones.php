<?php

namespace App\Services;

use App\Helpers\JwtAuth;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Mail;
use RuntimeException;
use Symfony\Component\HttpKernel\Exception\HttpException;
use Symfony\Component\Mailer\Exception\TransportExceptionInterface;

class RelojInvitaciones
{
    private const ESTADOS_VIGENTES = ['PENDIENTE', 'REGISTRO_INICIADO'];

    public function __construct(private JwtAuth $jwtAuth)
    {
    }

    public function invitar(int $empresaId, int $invitadoPor, string $empleadoToken): int
    {
        $urlBase = $this->urlBaseActivacion();
        $token = bin2hex(random_bytes(32));

        $invitacion = DB::transaction(function () use ($empresaId, $invitadoPor, $empleadoToken, $token) {
            $empleado = DB::table('vhum_empleados_catalogo')
                ->where('empleado_token', $empleadoToken)
                ->where('empleado_empresa', $empresaId)
                ->where('status', true)
                ->where('causa_baja', false)
                ->lockForUpdate()
                ->first(['id', 'correo']);

            abort_unless($empleado, 404, 'No se encontró un trabajador activo en la empresa.');

            $destino = $this->destinoCorreo($empleado->correo);
            $invitacionesAnteriores = DB::table('vhum_reloj_invitaciones')
                ->where('empresa', $empresaId)
                ->where('empleado_id', $empleado->id)
                ->whereIn('estado', self::ESTADOS_VIGENTES)
                ->lockForUpdate()
                ->pluck('id')
                ->all();

            $this->revocarGrants($invitacionesAnteriores);
            if ($invitacionesAnteriores) {
                DB::table('vhum_reloj_invitaciones')
                    ->whereIn('id', $invitacionesAnteriores)
                    ->update([
                        'estado' => 'REVOCADA',
                        'revoked_at' => now(),
                        'updated_at' => now(),
                    ]);
            }

            $id = $this->crearRegistroInvitacion(
                $empresaId,
                (int) $empleado->id,
                $invitadoPor,
                $token
            );

            return ['id' => $id, 'destino' => $destino];
        });

        $this->enviarCorreo($invitacion['id'], $invitacion['destino'], $urlBase, $token);

        return (int) $invitacion['id'];
    }

    public function reenviar(int $invitacionId, int $empresaId, int $invitadoPor): int
    {
        $urlBase = $this->urlBaseActivacion();
        $referencia = DB::table('vhum_reloj_invitaciones')
            ->where('id', $invitacionId)
            ->where('empresa', $empresaId)
            ->first(['empleado_id']);

        abort_unless($referencia, 404, 'La invitación no está disponible.');

        $token = bin2hex(random_bytes(32));
        $invitacion = DB::transaction(function () use (
            $invitacionId,
            $empresaId,
            $invitadoPor,
            $referencia,
            $token
        ) {
            $empleado = DB::table('vhum_empleados_catalogo')
                ->where('id', $referencia->empleado_id)
                ->where('empleado_empresa', $empresaId)
                ->where('status', true)
                ->where('causa_baja', false)
                ->lockForUpdate()
                ->first(['id', 'correo']);

            abort_unless($empleado, 404, 'La invitación no está disponible.');

            $anterior = DB::table('vhum_reloj_invitaciones')
                ->where('id', $invitacionId)
                ->where('empresa', $empresaId)
                ->where('empleado_id', $empleado->id)
                ->whereIn('estado', self::ESTADOS_VIGENTES)
                ->lockForUpdate()
                ->first(['id']);

            abort_unless($anterior, 404, 'La invitación no está disponible.');
            $destino = $this->destinoCorreo($empleado->correo);

            $anteriores = DB::table('vhum_reloj_invitaciones')
                ->where('empresa', $empresaId)
                ->where('empleado_id', $empleado->id)
                ->whereIn('estado', self::ESTADOS_VIGENTES)
                ->lockForUpdate()
                ->pluck('id')
                ->all();

            $this->revocarGrants($anteriores);
            DB::table('vhum_reloj_invitaciones')
                ->whereIn('id', $anteriores)
                ->update([
                    'estado' => 'REVOCADA',
                    'revoked_at' => now(),
                    'updated_at' => now(),
                ]);

            $id = $this->crearRegistroInvitacion(
                $empresaId,
                (int) $empleado->id,
                $invitadoPor,
                $token
            );

            return ['id' => $id, 'destino' => $destino];
        });

        $this->enviarCorreo($invitacion['id'], $invitacion['destino'], $urlBase, $token);

        return (int) $invitacion['id'];
    }

    public function revocar(int $invitacionId, int $empresaId): void
    {
        $actualizada = DB::transaction(function () use ($invitacionId, $empresaId) {
            $invitacion = DB::table('vhum_reloj_invitaciones')
                ->where('id', $invitacionId)
                ->where('empresa', $empresaId)
                ->whereIn('estado', self::ESTADOS_VIGENTES)
                ->lockForUpdate()
                ->first(['id']);

            if (!$invitacion) {
                return 0;
            }

            $this->revocarGrants([(int) $invitacion->id]);

            return DB::table('vhum_reloj_invitaciones')
                ->where('id', $invitacion->id)
                ->whereIn('estado', self::ESTADOS_VIGENTES)
                ->update([
                    'estado' => 'REVOCADA',
                    'revoked_at' => now(),
                    'updated_at' => now(),
                ]);
        });

        abort_unless($actualizada, 404, 'La invitación no está disponible.');
    }

    public function validarToken(string $token): array
    {
        $invitacion = $this->consultaInvitacionValida(hash('sha256', $token));
        abort_unless($invitacion, 422, 'La invitación no es válida o expiró.');

        $nombreEmpleado = $this->nombreVisible(
            $invitacion->empleado_nombre,
            $invitacion->empleado_paterno,
            $invitacion->empleado_materno
        );
        $nombreEmpresa = $this->nombreEmpresa($invitacion);

        abort_if(
            $nombreEmpleado === '' || $nombreEmpresa === '',
            422,
            'No se pudo validar la invitación.'
        );

        return [
            'employee_name' => $nombreEmpleado,
            'company_name' => $nombreEmpresa,
        ];
    }

    public function iniciarRegistro(string $token): string
    {
        $grant = bin2hex(random_bytes(32));
        $tokenHash = hash('sha256', $token);

        DB::transaction(function () use ($grant, $tokenHash) {
            $invitacion = DB::table('vhum_reloj_invitaciones')
                ->where('token_hash', $tokenHash)
                ->where('estado', 'PENDIENTE')
                ->whereNull('revoked_at')
                ->whereNull('accepted_at')
                ->whereNotNull('sent_at')
                ->where('expires_at', '>', now())
                ->lockForUpdate()
                ->first(['id', 'empresa', 'empleado_id', 'expires_at']);

            abort_unless($invitacion, 422, 'La invitación no es válida o expiró.');

            $trabajadorActivo = DB::table('vhum_empleados_catalogo')
                ->where('id', $invitacion->empleado_id)
                ->where('empleado_empresa', $invitacion->empresa)
                ->where('status', true)
                ->where('causa_baja', false)
                ->exists();
            $empresaActiva = DB::table('main_empresas')
                ->where('id', $invitacion->empresa)
                ->where('status_empresa', true)
                ->exists();

            abort_unless($trabajadorActivo && $empresaActiva, 422, 'La invitación no es válida o expiró.');

            $this->revocarGrants([(int) $invitacion->id]);

            $expiresAt = now()->addMinutes(10);
            if ($expiresAt->greaterThan($invitacion->expires_at)) {
                $expiresAt = $invitacion->expires_at;
            }

            DB::table('vhum_reloj_registro_grants')->insert([
                'invitacion_id' => $invitacion->id,
                'empresa' => $invitacion->empresa,
                'empleado_id' => $invitacion->empleado_id,
                'grant_hash' => hash('sha256', $grant),
                'expires_at' => $expiresAt,
                'created_at' => now(),
                'updated_at' => now(),
            ]);

            DB::table('vhum_reloj_invitaciones')
                ->where('id', $invitacion->id)
                ->update([
                    'estado' => 'REGISTRO_INICIADO',
                    'updated_at' => now(),
                ]);
        });

        return $grant;
    }

    private function consultaInvitacionValida(string $tokenHash): ?object
    {
        return DB::table('vhum_reloj_invitaciones as invitacion')
            ->join('main_empresas as empresa', 'empresa.id', '=', 'invitacion.empresa')
            ->join('vhum_empleados_catalogo as empleado', function ($join) {
                $join->on('empleado.id', '=', 'invitacion.empleado_id')
                    ->on('empleado.empleado_empresa', '=', 'invitacion.empresa');
            })
            ->leftJoin('sos_personas as persona_empleado', 'persona_empleado.id', '=', 'empleado.empleado_name')
            ->leftJoin('sos_personas as persona_empresa', 'persona_empresa.id', '=', 'empresa.persona')
            ->where('invitacion.token_hash', $tokenHash)
            ->where('invitacion.estado', 'PENDIENTE')
            ->whereNull('invitacion.revoked_at')
            ->whereNull('invitacion.accepted_at')
            ->whereNotNull('invitacion.sent_at')
            ->where('invitacion.expires_at', '>', now())
            ->where('empresa.status_empresa', true)
            ->where('empleado.status', true)
            ->where('empleado.causa_baja', false)
            ->select([
                'empresa.denominacion_rs',
                'persona_empresa.nombre as empresa_nombre',
                'persona_empresa.paterno as empresa_paterno',
                'persona_empresa.materno as empresa_materno',
                'persona_empleado.nombre as empleado_nombre',
                'persona_empleado.paterno as empleado_paterno',
                'persona_empleado.materno as empleado_materno',
            ])
            ->first();
    }

    private function nombreVisible(?string $nombre, ?string $paterno, ?string $materno): string
    {
        $partes = array_filter([
            $this->desencriptar($nombre),
            $this->desencriptar($paterno),
            $this->desencriptar($materno),
        ]);

        return trim(ucwords(implode(' ', $partes)));
    }

    private function nombreEmpresa(object $invitacion): string
    {
        $denominacion = $this->desencriptar($invitacion->denominacion_rs);
        if ($denominacion !== null && $denominacion !== '') {
            return $denominacion;
        }

        $partes = array_filter([
            $this->desencriptar($invitacion->empresa_paterno),
            $this->desencriptar($invitacion->empresa_materno),
            $this->desencriptar($invitacion->empresa_nombre),
        ]);

        return trim(ucwords(implode(' ', $partes)));
    }

    private function desencriptar(?string $valor): ?string
    {
        if ($valor === null || trim($valor) === '') {
            return null;
        }

        $resultado = $this->jwtAuth->desencriptar($valor);

        return is_string($resultado) && trim($resultado) !== '' ? trim($resultado) : null;
    }

    private function destinoCorreo(?string $correoCifrado): string
    {
        $correo = $this->desencriptar($correoCifrado);

        abort_unless($this->correoUtilizable($correo), 422, 'El trabajador no tiene un correo utilizable.');

        return $correo;
    }

    private function correoUtilizable(?string $correo): bool
    {
        if ($correo === null) {
            return false;
        }

        $correo = trim($correo);
        if ($correo === '' || strlen($correo) > 254 || preg_match('/[\x00-\x1F\x7F]/', $correo) === 1) {
            return false;
        }

        return filter_var($correo, FILTER_VALIDATE_EMAIL) !== false;
    }

    private function crearRegistroInvitacion(
        int $empresaId,
        int $empleadoId,
        int $invitadoPor,
        string $token
    ): int {
        return DB::table('vhum_reloj_invitaciones')->insertGetId([
            'empresa' => $empresaId,
            'empleado_id' => $empleadoId,
            'invitado_por' => $invitadoPor,
            'token_hash' => hash('sha256', $token),
            'canal' => 'EMAIL',
            'estado' => 'PENDIENTE',
            'expires_at' => now()->addHours(24),
            'created_at' => now(),
            'updated_at' => now(),
        ]);
    }

    private function revocarGrants(array $invitacionIds): void
    {
        if (!$invitacionIds) {
            return;
        }

        DB::table('vhum_reloj_registro_grants')
            ->whereIn('invitacion_id', $invitacionIds)
            ->whereNull('consumed_at')
            ->whereNull('revoked_at')
            ->update([
                'revoked_at' => now(),
                'updated_at' => now(),
            ]);
    }

    private function enviarCorreo(int $invitacionId, string $destino, string $urlBase, string $token): void
    {
        $pendiente = DB::table('vhum_reloj_invitaciones')
            ->where('id', $invitacionId)
            ->where('estado', 'PENDIENTE')
            ->whereNull('sent_at')
            ->where('expires_at', '>', now())
            ->exists();

        abort_unless($pendiente, 409, 'La invitación ya no está disponible para envío.');

        $url = rtrim($urlBase, '/') . '?token=' . rawurlencode($token);

        try {
            Mail::raw(
                "Recibiste una invitación para activar tu acceso al reloj checador.\n\n"
                . "Abre este enlace desde tu teléfono para continuar:\n{$url}\n\n"
                . "El enlace es temporal y de un solo uso. Si no esperabas esta invitación, puedes ignorar este mensaje.",
                function ($message) use ($destino) {
                    $message->to($destino)->subject('Invitación al reloj checador');
                }
            );
        } catch (TransportExceptionInterface $exception) {
            DB::table('vhum_reloj_invitaciones')
                ->where('id', $invitacionId)
                ->where('estado', 'PENDIENTE')
                ->whereNull('sent_at')
                ->update([
                    'estado' => 'ERROR_ENVIO',
                    'revoked_at' => now(),
                    'updated_at' => now(),
                ]);

            throw new HttpException(503, 'No se pudo enviar la invitación. Intenta de nuevo más tarde.', $exception);
        }

        $actualizada = DB::table('vhum_reloj_invitaciones')
            ->where('id', $invitacionId)
            ->where('estado', 'PENDIENTE')
            ->whereNull('sent_at')
            ->where('expires_at', '>', now())
            ->update([
                'sent_at' => now(),
                'updated_at' => now(),
            ]);

        if ($actualizada !== 1) {
            throw new RuntimeException('No se pudo registrar el envío de la invitación.');
        }
    }

    private function urlBaseActivacion(): string
    {
        $url = config('app.reloj_url');
        $partes = is_string($url) ? parse_url($url) : false;
        $esquema = is_array($partes) ? strtolower($partes['scheme'] ?? '') : '';

        if (!is_array($partes)
            || !in_array($esquema, ['http', 'https'], true)
            || empty($partes['host'])
            || isset($partes['query'])
            || isset($partes['fragment'])) {
            throw new HttpException(500, 'La URL de activación del reloj no está configurada correctamente.');
        }

        if (app()->environment('production') && $esquema !== 'https') {
            throw new HttpException(500, 'La URL de activación del reloj debe usar HTTPS.');
        }

        return rtrim($url, '/');
    }
}
