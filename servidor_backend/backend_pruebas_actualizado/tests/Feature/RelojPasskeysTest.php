<?php

namespace Tests\Feature;

use App\Helpers\JwtAuth;
use Firebase\JWT\JWT;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Schema;
use ParagonIE\ConstantTime\Base64UrlSafe;
use Tests\TestCase;

class RelojPasskeysTest extends TestCase
{
    protected function setUp(): void
    {
        parent::setUp();

        config([
            'database.default' => 'sqlite',
            'database.connections.sqlite.driver' => 'sqlite',
            'database.connections.sqlite.database' => ':memory:',
            'database.connections.sqlite.prefix' => '',
            'database.connections.sqlite.foreign_key_constraints' => true,
            'reloj_webauthn.rp_id' => 'reloj.example.test',
            'reloj_webauthn.rp_name' => 'Reloj SOS',
            'reloj_webauthn.origins' => ['https://reloj.example.test'],
            'reloj_webauthn.challenge_ttl_seconds' => 180,
            'services.jwt.secret' => 'clock-test-secret',
        ]);
        DB::setDefaultConnection('sqlite');
        DB::purge('sqlite');

        $migration = require base_path(
            'database/migrations/2026_12_20_000000_create_vhum_reloj_passkey_tables.php'
        );
        $migration->up();
        $employeeSessionMigration = require base_path(
            'database/migrations/2026_12_21_000000_allow_independent_clock_employee_sessions.php'
        );
        $employeeSessionMigration->up();

        Schema::create('vhum_empleados_catalogo', function ($table) {
            $table->bigIncrements('id');
            $table->string('empleado_token');
            $table->unsignedBigInteger('empleado_empresa');
            $table->boolean('status')->default(true);
            $table->boolean('causa_baja')->default(false);
            $table->unsignedBigInteger('empleado_name')->nullable();
        });
    }

    public function test_login_options_store_short_lived_challenge_and_return_discoverable_request_options(): void
    {
        $response = $this->postJson('/api/valor_humano_catalogos_trabajador_passkey_login_opciones');

        $response->assertOk()
            ->assertJsonPath('status', 'success')
            ->assertJsonPath('options.rpId', 'reloj.example.test')
            ->assertJsonPath('options.userVerification', 'required');

        $challenge = $response->json('options.challenge');
        $this->assertIsString($challenge);
        $this->assertNotSame('', $challenge);

        $record = DB::table('vhum_reloj_webauthn_challenges')->first();
        $this->assertNotNull($record);
        $this->assertSame('LOGIN', $record->tipo);
        $this->assertSame(
            hash('sha256', Base64UrlSafe::decodeNoPadding($challenge)),
            $record->challenge_hash
        );
        $this->assertNull($record->consumed_at);
        $this->assertNull($record->user_handle);
    }

    public function test_invalid_assertion_consumes_its_challenge(): void
    {
        $optionsResponse = $this->postJson('/api/valor_humano_catalogos_trabajador_passkey_login_opciones');
        $optionsResponse->assertOk();
        $challenge = $optionsResponse->json('options.challenge');
        $clientData = Base64UrlSafe::encodeUnpadded(json_encode([
            'type' => 'webauthn.get',
            'challenge' => $challenge,
            'origin' => 'https://reloj.example.test',
        ], JSON_THROW_ON_ERROR));
        $credentialId = Base64UrlSafe::encodeUnpadded(random_bytes(32));

        $response = $this->postJson('/api/valor_humano_catalogos_trabajador_passkey_login_verificar', [
            'assertion' => [
                'id' => $credentialId,
                'rawId' => $credentialId,
                'type' => 'public-key',
                'response' => [
                    'clientDataJSON' => $clientData,
                    'authenticatorData' => Base64UrlSafe::encodeUnpadded(
                        hash('sha256', 'reloj.example.test', true) . chr(0x05) . pack('N', 0)
                    ),
                    'signature' => Base64UrlSafe::encodeUnpadded(random_bytes(64)),
                    'userHandle' => Base64UrlSafe::encodeUnpadded(random_bytes(32)),
                ],
            ],
        ]);

        $response->assertStatus(401);
        $this->assertNotNull(DB::table('vhum_reloj_webauthn_challenges')->value('consumed_at'));
    }

    public function test_passkey_listing_and_revocation_are_scoped_to_user_and_company(): void
    {
        $ownedId = $this->insertPasskey(11, 22, 33);
        $this->insertPasskey(11, 23, 34);
        $this->insertPasskey(12, 22, 35);

        $passkeys = app(\App\Services\RelojPasskeys::class)->listarParaUsuario(11, 22);

        $this->assertCount(1, $passkeys);
        $this->assertSame($ownedId, $passkeys[0]['id']);
        $this->assertArrayNotHasKey('credential_record', $passkeys[0]);

        app(\App\Services\RelojPasskeys::class)->revocarParaUsuario($ownedId, 11, 22);
        $this->assertNotNull(DB::table('vhum_reloj_passkeys')->where('id', $ownedId)->value('revoked_at'));

        $this->expectException(\Symfony\Component\HttpKernel\Exception\HttpException::class);
        app(\App\Services\RelojPasskeys::class)->revocarParaUsuario($ownedId, 12, 22);
    }

    public function test_company_administrator_can_revoke_all_credentials_for_an_employee(): void
    {
        DB::table('vhum_empleados_catalogo')->insert([
            'id' => 33,
            'empleado_token' => 'employee-token',
            'empleado_empresa' => 22,
        ]);
        $ownedId = $this->insertPasskey(11, 22, 33);
        $otherCompanyId = $this->insertPasskey(11, 23, 33);

        $revokedCount = app(\App\Services\RelojPasskeys::class)
            ->revocarParaEmpleado('employee-token', 22);

        $this->assertSame(1, $revokedCount);
        $this->assertNotNull(DB::table('vhum_reloj_passkeys')->where('id', $ownedId)->value('revoked_at'));
        $this->assertNull(DB::table('vhum_reloj_passkeys')->where('id', $otherCompanyId)->value('revoked_at'));
    }

    public function test_employee_passkey_can_exist_without_a_system_user_id(): void
    {
        $id = (int) DB::table('vhum_reloj_passkeys')->insertGetId([
            'usuario_id' => null,
            'empresa' => 22,
            'empleado_id' => 33,
            'credential_id_hash' => hash('sha256', random_bytes(32)),
            'credential_record' => 'private credential data',
            'nombre' => 'Passkey',
            'created_at' => now(),
            'updated_at' => now(),
        ]);

        $this->assertNull(DB::table('vhum_reloj_passkeys')->where('id', $id)->value('usuario_id'));
    }

    public function test_employee_clock_session_uses_its_own_context_without_a_system_user(): void
    {
        Schema::create('sos_personas', function ($table) {
            $table->bigIncrements('id');
            $table->text('nombre')->nullable();
            $table->text('paterno')->nullable();
            $table->text('materno')->nullable();
        });
        Schema::create('main_empresas', function ($table) {
            $table->bigIncrements('id');
            $table->boolean('status_empresa')->default(true);
            $table->string('zona_horaria')->nullable();
        });
        Schema::create('vhum_asistencia_jornadas', function ($table) {
            $table->bigIncrements('id');
            $table->boolean('activa')->default(true);
            $table->string('nombre');
            $table->unsignedSmallInteger('tolerancia_minutos')->default(0);
        });
        Schema::create('vhum_asistencia_asignaciones', function ($table) {
            $table->bigIncrements('id');
            $table->unsignedBigInteger('empresa');
            $table->unsignedBigInteger('empleado_id');
            $table->unsignedBigInteger('jornada_id');
            $table->date('vigente_desde');
            $table->date('vigente_hasta')->nullable();
        });
        Schema::create('vhum_asistencia_jornada_dias', function ($table) {
            $table->bigIncrements('id');
            $table->unsignedBigInteger('jornada_id');
            $table->unsignedTinyInteger('dia_semana');
            $table->time('hora_entrada');
            $table->time('hora_salida');
            $table->time('inicio_comida')->nullable();
            $table->time('fin_comida')->nullable();
        });
        Schema::create('vhum_asistencia_marcaciones', function ($table) {
            $table->bigIncrements('id');
            $table->unsignedBigInteger('empresa');
            $table->unsignedBigInteger('empleado_id');
            $table->date('fecha_local');
            $table->string('tipo');
            $table->dateTime('marcado_en');
            $table->uuid('request_token');
            $table->unsignedBigInteger('registrado_por')->nullable();
            $table->timestamps();
        });
        Schema::create('vhum_asistencia_incidencias', function ($table) {
            $table->bigIncrements('id');
            $table->unsignedBigInteger('empresa');
            $table->unsignedBigInteger('empleado_id');
            $table->date('fecha_local');
            $table->string('tipo');
            $table->unsignedSmallInteger('minutos')->default(0);
            $table->string('estado')->default('PENDIENTE');
            $table->text('justificacion')->nullable();
        });
        DB::table('main_empresas')->insert([
            'id' => 22,
            'status_empresa' => true,
            'zona_horaria' => 'America/Mexico_City',
        ]);
        DB::table('vhum_empleados_catalogo')->insert([
            'id' => 33,
            'empleado_token' => 'employee-token',
            'empleado_empresa' => 22,
            'status' => true,
            'causa_baja' => false,
        ]);
        $token = JWT::encode([
            'typ' => 'reloj_empleado',
            'empresa_id' => 22,
            'empleado_id' => 33,
            'iat' => time(),
            'exp' => time() + 1800,
        ], 'clock-test-secret', 'HS256');

        $response = $this->withToken($token)->getJson('/api/vhum_reloj_checador_trabajador/estado');

        $response->assertOk()
            ->assertJsonPath('empleado.id', 33)
            ->assertJsonPath('puede_gestionar', false);
        $this->withToken($token)
            ->getJson('/api/vhum_reloj_checador/empleados')
            ->assertUnauthorized();
        $this->assertFalse(Schema::hasTable('teci_usuarios_catalogo'));
        $this->assertFalse(Schema::hasTable('main_empresa_usuario'));
    }

    public function test_legacy_encryption_uses_the_cached_app_config_key(): void
    {
        config(['app.legacy_encryption_key' => str_repeat('a', 64)]);

        $encrypted = JwtAuth::encriptarAccessClaves('passkey-account');

        $decoded = base64_decode($encrypted, true);
        $this->assertIsString($decoded);
        [$ciphertext, $iv] = explode('::', $decoded, 2);
        $this->assertSame(
            'passkey-account',
            openssl_decrypt($ciphertext, 'aes-256-cbc', hex2bin(str_repeat('a', 64)), 0, $iv)
        );
    }

    private function insertPasskey(int $userId, int $companyId, int $employeeId): int
    {
        return (int) DB::table('vhum_reloj_passkeys')->insertGetId([
            'usuario_id' => $userId,
            'empresa' => $companyId,
            'empleado_id' => $employeeId,
            'credential_id_hash' => hash('sha256', random_bytes(32)),
            'credential_record' => 'private credential data',
            'nombre' => 'Passkey',
            'created_at' => now(),
            'updated_at' => now(),
        ]);
    }
}
