<?php

namespace Tests\Feature;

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
}
