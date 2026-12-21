<?php

namespace App\Services;

use App\Exceptions\FacturamaApiException;
use CfdiUtils\CfdiValidator40;
use Carbon\Carbon;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Str;

class FacturacionSatService
{
    public function __construct(private FacturamaClient $facturama)
    {
    }

    public function configuracion(int $empresaId): array
    {
        return $this->facturama->configuration($empresaId);
    }

    public function listar(int $empresaId, int $perPage = 20): object
    {
        return DB::table('ingresos_cfdi_sat')
            ->where('empresa', $empresaId)
            ->orderByDesc('id')
            ->paginate($perPage);
    }

    public function emitir(int $empresaId, int $usuarioId, array $datos): array
    {
        $emisor = $this->facturama->issuerForCompany($empresaId);
        if (!$this->facturama->isConfigured($empresaId) || $emisor === null) {
            throw new FacturamaApiException(
                'Configura Facturama y el emisor de esta empresa antes de emitir.',
                503
            );
        }

        $items = $this->prepararConceptos($datos['items']);
        $datosNormalizados = [
            'folio' => trim($datos['folio']),
            'serie' => isset($datos['serie']) ? trim($datos['serie']) : null,
            'currency' => $datos['currency'] ?? 'MXN',
            'exchange_rate' => $datos['exchange_rate'] ?? null,
            'payment_form' => $datos['payment_form'],
            'payment_method' => $datos['payment_method'],
            'exportation' => $datos['exportation'] ?? '01',
            'receiver' => [
                'Rfc' => strtoupper(trim($datos['receiver']['rfc'])),
                'Name' => trim($datos['receiver']['name']),
                'CfdiUse' => $datos['receiver']['cfdi_use'],
                'FiscalRegime' => $datos['receiver']['fiscal_regime'],
                'TaxZipCode' => $datos['receiver']['tax_zip_code'],
            ],
            'items' => $items['provider_items'],
            'issuer' => $emisor,
        ];
        $requestHash = hash(
            'sha256',
            json_encode($datosNormalizados, JSON_UNESCAPED_UNICODE | JSON_UNESCAPED_SLASHES)
        );

        $registro = DB::transaction(function () use (
            $empresaId,
            $usuarioId,
            $datos,
            $datosNormalizados,
            $requestHash,
            $items
        ) {
            $existente = DB::table('ingresos_cfdi_sat')
                ->where('empresa', $empresaId)
                ->where('request_token', $datos['request_token'])
                ->lockForUpdate()
                ->first();

            if ($existente) {
                if (!hash_equals($existente->request_hash, $requestHash)) {
                    abort(409, 'La clave de solicitud ya se utilizó con datos distintos.');
                }
                if (in_array($existente->estado, ['TIMBRADO', 'TIMBRADO_OBSERVADO'], true)) {
                    return $existente;
                }
                if ($existente->estado === 'EN_PROCESO'
                    && Carbon::parse($existente->updated_at)->gt(now()->subMinutes(2))) {
                    abort(409, 'La solicitud ya se está procesando.');
                }

                DB::table('ingresos_cfdi_sat')
                    ->where('id', $existente->id)
                    ->update([
                        'estado' => 'EN_PROCESO',
                        'mensaje_error' => null,
                        'updated_at' => now(),
                    ]);

                return DB::table('ingresos_cfdi_sat')->where('id', $existente->id)->first();
            }

            if (DB::table('ingresos_cfdi_sat')
                ->where('empresa', $empresaId)
                ->where('folio', $datosNormalizados['folio'])
                ->exists()) {
                abort(409, 'El folio ya está registrado para esta empresa.');
            }

            $fechaEmision = now()->format('Y-m-d H:i:s');
            $id = DB::table('ingresos_cfdi_sat')->insertGetId([
                'token_factura' => (string) Str::uuid(),
                'empresa' => $empresaId,
                'request_token' => $datos['request_token'],
                'request_hash' => $requestHash,
                'folio' => $datosNormalizados['folio'],
                'serie' => $datosNormalizados['serie'],
                'fecha_emision' => $fechaEmision,
                'emisor_rfc' => $datosNormalizados['issuer']['Rfc'],
                'receptor_rfc' => $datosNormalizados['receiver']['Rfc'],
                'moneda' => $datosNormalizados['currency'],
                'total' => $items['total'],
                'entorno' => $this->facturama->environment(),
                'estado' => 'EN_PROCESO',
                'validacion_xml' => 'PENDIENTE',
                'creado_por' => $usuarioId,
                'created_at' => now(),
                'updated_at' => now(),
            ]);

            return DB::table('ingresos_cfdi_sat')->where('id', $id)->first();
        });

        if (in_array($registro->estado, ['TIMBRADO', 'TIMBRADO_OBSERVADO'], true)) {
            return $this->presentar($registro);
        }

        $payload = [
            'NameId' => '1',
            'Currency' => $datosNormalizados['currency'],
            'Folio' => $registro->folio,
            'CfdiType' => 'I',
            'PaymentForm' => $datosNormalizados['payment_form'],
            'PaymentMethod' => $datosNormalizados['payment_method'],
            'ExpeditionPlace' => $emisor['ExpeditionPlace'],
            'Date' => Carbon::parse($registro->fecha_emision)->format('Y-m-d\TH:i:s'),
            'Exportation' => $datosNormalizados['exportation'],
            'Issuer' => [
                'Rfc' => $emisor['Rfc'],
                'Name' => $emisor['Name'],
                'FiscalRegime' => $emisor['FiscalRegime'],
            ],
            'Receiver' => $datosNormalizados['receiver'],
            'Items' => $datosNormalizados['items'],
        ];
        if ($registro->serie !== null && $registro->serie !== '') {
            $payload['Serie'] = $registro->serie;
        }

        if ($datosNormalizados['currency'] !== 'MXN') {
            $payload['ExchangeRate'] = $datosNormalizados['exchange_rate'];
        }

        try {
            $respuesta = $this->facturama->timbrar($payload, $empresaId);
        } catch (FacturamaApiException $exception) {
            DB::table('ingresos_cfdi_sat')
                ->where('id', $registro->id)
                ->update([
                    'estado' => 'ERROR',
                    'mensaje_error' => $exception->getMessage(),
                    'updated_at' => now(),
                ]);
            throw $exception;
        }

        $xmlBase64 = data_get($respuesta, 'XmlBase64');
        $uuid = data_get($respuesta, 'TaxStamp.Uuid');
        $xml = is_string($xmlBase64) ? base64_decode($xmlBase64, true) : false;
        if (!is_string($xml) || $xml === '' || !is_string($uuid) || !Str::isUuid($uuid)) {
            DB::table('ingresos_cfdi_sat')
                ->where('id', $registro->id)
                ->update([
                    'estado' => 'RESPUESTA_INCOMPLETA',
                    'facturama_id' => isset($respuesta['Id']) ? (string) $respuesta['Id'] : null,
                    'mensaje_error' => 'El proveedor no devolvió XML y UUID de timbrado válidos.',
                    'updated_at' => now(),
                ]);
            throw new FacturamaApiException(
                'El proveedor no devolvió XML y UUID de timbrado válidos. Revisa el historial antes de reintentar.',
                502
            );
        }

        DB::table('ingresos_cfdi_sat')
            ->where('id', $registro->id)
            ->update([
                'estado' => 'TIMBRADO_OBSERVADO',
                'validacion_xml' => 'PENDIENTE',
                'facturama_id' => isset($respuesta['Id']) ? (string) $respuesta['Id'] : null,
                'uuid_sat' => strtoupper($uuid),
                'xml' => $xml,
                'mensaje_error' => null,
                'updated_at' => now(),
            ]);

        $xmlValidation = (new CfdiValidator40())->validateXml($xml);
        $validationStatus = $xmlValidation->hasErrors() ? 'OBSERVADO' : 'VALIDADO';
        $estado = $validationStatus === 'VALIDADO' ? 'TIMBRADO' : 'TIMBRADO_OBSERVADO';

        DB::table('ingresos_cfdi_sat')
            ->where('id', $registro->id)
            ->update([
                'estado' => $estado,
                'validacion_xml' => $validationStatus,
                'updated_at' => now(),
            ]);

        return [
            'token_factura' => $registro->token_factura,
            'folio' => $registro->folio,
            'serie' => $registro->serie,
            'fecha_emision' => $registro->fecha_emision,
            'uuid_sat' => strtoupper($uuid),
            'estado' => $estado,
            'validacion_xml' => $validationStatus,
            'currency' => $datosNormalizados['currency'],
            'total' => $registro->total,
            'entorno' => $registro->entorno,
        ];
    }

    public function obtenerXml(int $empresaId, string $token): object
    {
        $factura = DB::table('ingresos_cfdi_sat')
            ->where('empresa', $empresaId)
            ->where('token_factura', $token)
            ->whereIn('estado', ['TIMBRADO', 'TIMBRADO_OBSERVADO'])
            ->first();

        if (!$factura || !is_string($factura->xml) || $factura->xml === '') {
            abort(404, 'No se encontró el XML timbrado para esta empresa.');
        }

        return $factura;
    }

    private function prepararConceptos(array $conceptos): array
    {
        $providerItems = [];
        $totalFactura = '0.00';

        foreach ($conceptos as $concepto) {
            $cantidad = (string) $concepto['quantity'];
            $precio = (string) $concepto['unit_price'];
            $subtotal = $this->redondearDos(bcmul($cantidad, $precio, 8));
            $descuento = $this->redondearDos((string) ($concepto['discount'] ?? '0'));
            if (bccomp($descuento, $subtotal, 2) > 0) {
                abort(422, 'El descuento de un concepto no puede exceder su subtotal.');
            }

            $base = bcsub($subtotal, $descuento, 2);
            $impuestos = [];
            $totalTrasladado = '0.00';
            $totalRetenido = '0.00';
            foreach ($concepto['taxes'] as $impuesto) {
                $tasa = (string) $impuesto['rate'];
                $totalImpuesto = $this->redondearDos(bcmul($base, $tasa, 8));
                $retencion = (bool) $impuesto['is_retention'];
                $impuestos[] = [
                    'Name' => $impuesto['name'],
                    'Base' => $base,
                    'Rate' => $tasa,
                    'Total' => $totalImpuesto,
                    'IsRetention' => $retencion,
                ];

                if ($retencion) {
                    $totalRetenido = bcadd($totalRetenido, $totalImpuesto, 2);
                } else {
                    $totalTrasladado = bcadd($totalTrasladado, $totalImpuesto, 2);
                }
            }

            $totalConcepto = bcsub(
                bcadd($base, $totalTrasladado, 2),
                $totalRetenido,
                2
            );
            if (bccomp($totalConcepto, '0', 2) < 0) {
                abort(422, 'Las retenciones de un concepto no pueden exceder su base gravable.');
            }
            $providerItems[] = [
                'ProductCode' => $concepto['product_code'],
                'Description' => trim($concepto['description']),
                'Unit' => trim($concepto['unit']),
                'UnitCode' => $concepto['unit_code'],
                'UnitPrice' => $precio,
                'Quantity' => $cantidad,
                'Subtotal' => $subtotal,
                'Discount' => $descuento,
                'TaxObject' => $concepto['tax_object'],
                'Taxes' => $impuestos,
                'Total' => $totalConcepto,
            ];
            $totalFactura = bcadd($totalFactura, $totalConcepto, 2);
        }

        if (bccomp($totalFactura, '0', 2) <= 0) {
            abort(422, 'El total del CFDI debe ser mayor que cero.');
        }

        return [
            'provider_items' => $providerItems,
            'total' => $totalFactura,
        ];
    }

    private function redondearDos(string $cantidad): string
    {
        $centavos = bcmul($cantidad, '100', 8);
        $centavosRedondeados = bcadd($centavos, '0.5', 8);
        $centavosEnteros = bcdiv($centavosRedondeados, '1', 0);

        return bcdiv($centavosEnteros, '100', 2);
    }

    private function presentar(object $registro): array
    {
        return [
            'token_factura' => $registro->token_factura,
            'folio' => $registro->folio,
            'serie' => $registro->serie,
            'fecha_emision' => $registro->fecha_emision,
            'uuid_sat' => $registro->uuid_sat,
            'estado' => $registro->estado,
            'validacion_xml' => $registro->validacion_xml,
            'currency' => $registro->moneda,
            'total' => $registro->total,
            'entorno' => $registro->entorno,
        ];
    }
}
