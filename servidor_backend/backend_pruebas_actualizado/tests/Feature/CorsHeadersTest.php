<?php

namespace Tests\Feature;

use Tests\TestCase;

class CorsHeadersTest extends TestCase
{
    public function test_preflight_allows_passkey_client_header_from_android_app_origin(): void
    {
        $response = $this->call('OPTIONS', '/api/valor_humano_catalogos_trabajador_passkey_login_opciones', [], [], [], [
            'HTTP_ORIGIN' => 'https://localhost',
            'HTTP_ACCESS_CONTROL_REQUEST_METHOD' => 'POST',
            'HTTP_ACCESS_CONTROL_REQUEST_HEADERS' => 'content-type,x-sos-client-app',
        ]);

        $response->assertNoContent();
        $response->assertHeader('Access-Control-Allow-Origin', 'https://localhost');
        $response->assertHeader('Access-Control-Allow-Credentials', 'true');
        $this->assertStringContainsString(
            'X-SOS-Client-App',
            $response->headers->get('Access-Control-Allow-Headers')
        );
    }
}
