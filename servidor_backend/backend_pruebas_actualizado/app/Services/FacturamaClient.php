<?php

namespace App\Services;

use App\Exceptions\FacturamaApiException;
use Illuminate\Http\Client\ConnectionException;
use Illuminate\Support\Facades\Http;

class FacturamaClient
{
    public function environment(): string
    {
        return (string) config('facturama.environment', 'sandbox');
    }

    public function issuerForCompany(int $empresaId): ?array
    {
        $issuers = config('facturama.issuers', []);
        $issuer = $issuers[(string) $empresaId] ?? null;

        if (!is_array($issuer)) {
            return null;
        }

        foreach (['rfc', 'name', 'fiscal_regime', 'expedition_place'] as $requiredKey) {
            if (empty($issuer[$requiredKey])) {
                return null;
            }
        }
        if (!preg_match('/^[A-ZÑ&]{3,4}\d{6}[A-Z0-9]{3}$/i', $issuer['rfc'])
            || !preg_match('/^\d{3}$/', $issuer['fiscal_regime'])
            || !preg_match('/^\d{5}$/', $issuer['expedition_place'])) {
            return null;
        }

        return [
            'Rfc' => strtoupper(trim($issuer['rfc'])),
            'Name' => trim($issuer['name']),
            'FiscalRegime' => trim($issuer['fiscal_regime']),
            'ExpeditionPlace' => trim($issuer['expedition_place']),
        ];
    }

    public function isConfigured(int $empresaId): bool
    {
        return $this->missingConfiguration($empresaId) === [];
    }

    public function configuration(int $empresaId): array
    {
        $issuer = $this->issuerForCompany($empresaId);

        return [
            'configured' => $this->isConfigured($empresaId),
            'environment' => $this->environment(),
            'issuer' => $issuer,
            'missing_configuration' => $this->missingConfiguration($empresaId),
        ];
    }

    private function missingConfiguration(int $empresaId): array
    {
        $missing = [];
        $environment = $this->environment();
        $baseUrls = config('facturama.base_urls', []);

        if (!in_array($environment, ['sandbox', 'production'], true) || empty($baseUrls[$environment])) {
            $missing[] = 'El entorno de Facturama debe ser sandbox o production.';
        }
        if (empty(config('facturama.api_user')) || empty(config('facturama.api_password'))) {
            $missing[] = 'Faltan las credenciales de la API de Facturama.';
        }
        if ($this->issuerForCompany($empresaId) === null) {
            $missing[] = 'No hay un emisor válido configurado para la empresa.';
        }
        if (!extension_loaded('bcmath')) {
            $missing[] = 'PHP debe tener habilitada la extensión BCMath.';
        }
        if (!extension_loaded('xsl')) {
            $missing[] = 'PHP debe tener habilitada la extensión XSL.';
        }

        return $missing;
    }

    public function timbrar(array $payload, int $empresaId): array
    {
        if (!$this->isConfigured($empresaId)) {
            throw new FacturamaApiException(
                'La integración de facturación no está configurada para esta empresa.',
                503
            );
        }

        $environment = $this->environment();
        $baseUrl = rtrim(config("facturama.base_urls.{$environment}"), '/');

        try {
            $response = Http::acceptJson()
                ->withBasicAuth(
                    (string) config('facturama.api_user'),
                    (string) config('facturama.api_password')
                )
                ->timeout(45)
                ->post($baseUrl . '/api-lite/4/cfdis', $payload);
        } catch (ConnectionException $exception) {
            throw new FacturamaApiException(
                'No se recibió respuesta del proveedor. Reintenta con la misma solicitud para evitar duplicados.',
                502,
                $exception
            );
        }

        if (!$response->successful()) {
            $providerMessage = $response->json('Message') ?? $response->json('message');
            $message = is_string($providerMessage) && $providerMessage !== ''
                ? mb_substr($providerMessage, 0, 500)
                : 'El proveedor rechazó la solicitud de timbrado.';
            $httpStatus = in_array($response->status(), [400, 422], true) ? 422 : 502;

            throw new FacturamaApiException($message, $httpStatus);
        }

        $data = $response->json();
        if (!is_array($data)) {
            throw new FacturamaApiException(
                'El proveedor respondió con un formato que no se pudo interpretar.',
                502
            );
        }

        return $data;
    }
}
