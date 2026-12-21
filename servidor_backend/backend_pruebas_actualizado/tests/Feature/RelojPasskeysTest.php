<?php

namespace Tests\Feature;

use App\Helpers\JwtAuth;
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
        ]);
        DB::setDefaultConnection('sqlite');
        DB::purge('sqlite');

        $migration = require base_path(
            'database/migrations/2026_12_20_000000_create_vhum_reloj_passkey_tables.php'
        );
        $migration->up();

        Schema::create('vhum_empleados_catalogo', function ($table) {
            $table->bigIncrements('id');
            $table->string('empleado_token');
            $table->unsignedBigInteger('empleado_empresa');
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
