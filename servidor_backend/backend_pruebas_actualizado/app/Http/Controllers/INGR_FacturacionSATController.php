<?php

namespace App\Http\Controllers;

use App\Exceptions\FacturamaApiException;
use App\Services\FacturacionSatService;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;
use Illuminate\Validation\Rule;

class INGR_FacturacionSATController extends Controller
{
    public function __construct(private FacturacionSatService $facturacion)
    {
    }

    public function configuracion(Request $request)
    {
        [$empresaId] = $this->contexto($request);

        return response()->json([
            'status' => 'success',
            'configuracion' => $this->facturacion->configuracion($empresaId),
        ]);
    }

    public function lista(Request $request)
    {
        [$empresaId] = $this->contexto($request);
        $datos = $request->validate([
            'per_page' => ['nullable', 'integer', 'min:1', 'max:100'],
        ]);

        $paginador = $this->facturacion->listar($empresaId, $datos['per_page'] ?? 20);
        $paginador->getCollection()->transform(fn ($factura) => [
            'token_factura' => $factura->token_factura,
            'folio' => $factura->folio,
            'serie' => $factura->serie,
            'fecha_emision' => $factura->fecha_emision,
            'uuid_sat' => $factura->uuid_sat,
            'emisor_rfc' => $factura->emisor_rfc,
            'receptor_rfc' => $factura->receptor_rfc,
            'currency' => $factura->moneda,
            'total' => (string) $factura->total,
            'estado' => $factura->estado,
            'validacion_xml' => $factura->validacion_xml,
            'entorno' => $factura->entorno,
            'mensaje_error' => $factura->mensaje_error,
        ]);

        return response()->json([
            'status' => 'success',
            'facturas' => $paginador->items(),
            'pagination' => [
                'current_page' => $paginador->currentPage(),
                'per_page' => $paginador->perPage(),
                'total' => $paginador->total(),
                'last_page' => $paginador->lastPage(),
            ],
        ]);
    }

    public function emitir(Request $request)
    {
        [$empresaId, $usuarioId] = $this->contexto($request);
        $datos = $request->validate([
            'request_token' => ['required', 'uuid'],
            'folio' => ['required', 'string', 'max:40', 'regex:/^[A-Za-z0-9._-]+$/'],
            'serie' => ['nullable', 'string', 'max:25', 'regex:/^[A-Za-z0-9._-]+$/'],
            'currency' => ['required', 'string', Rule::in(['MXN', 'USD', 'EUR'])],
            'exchange_rate' => ['required_if:currency,USD,EUR', 'nullable', 'numeric', 'gt:0'],
            'payment_form' => ['required', 'string', 'regex:/^\d{2}$/'],
            'payment_method' => ['required', Rule::in(['PUE', 'PPD'])],
            'exportation' => ['required', Rule::in(['01', '02', '03', '04'])],
            'receiver.rfc' => ['required', 'string', 'max:13', 'regex:/^[A-ZÑ&]{3,4}\d{6}[A-Z0-9]{3}$/i'],
            'receiver.name' => ['required', 'string', 'max:255'],
            'receiver.cfdi_use' => ['required', 'string', 'max:3'],
            'receiver.fiscal_regime' => ['required', 'string', 'regex:/^\d{3}$/'],
            'receiver.tax_zip_code' => ['required', 'string', 'regex:/^\d{5}$/'],
            'items' => ['required', 'array', 'min:1', 'max:100'],
            'items.*.product_code' => ['required', 'string', 'max:8'],
            'items.*.description' => ['required', 'string', 'max:1000'],
            'items.*.unit' => ['required', 'string', 'max:50'],
            'items.*.unit_code' => ['required', 'string', 'max:3'],
            'items.*.quantity' => ['required', 'numeric', 'gt:0', 'regex:/^\d+(\.\d{1,6})?$/'],
            'items.*.unit_price' => ['required', 'numeric', 'gte:0', 'regex:/^\d+(\.\d{1,6})?$/'],
            'items.*.discount' => ['nullable', 'numeric', 'gte:0', 'regex:/^\d+(\.\d{1,2})?$/'],
            'items.*.tax_object' => ['required', Rule::in(['01', '02', '03'])],
            'items.*.taxes' => ['present', 'array', 'max:5'],
            'items.*.taxes.*.name' => ['required', Rule::in(['IVA', 'IEPS', 'ISR'])],
            'items.*.taxes.*.rate' => ['required', 'numeric', 'gte:0', 'lte:1', 'regex:/^\d+(\.\d{1,6})?$/'],
            'items.*.taxes.*.is_retention' => ['required', 'boolean'],
        ]);

        try {
            $factura = $this->facturacion->emitir($empresaId, $usuarioId, $datos);
        } catch (FacturamaApiException $exception) {
            return response()->json([
                'status' => 'error',
                'message' => $exception->getMessage(),
            ], $exception->httpStatus());
        }

        return response()->json([
            'status' => 'success',
            'message' => $factura['validacion_xml'] === 'VALIDADO'
                ? 'CFDI timbrado y validado localmente.'
                : 'CFDI timbrado; la validación local quedó pendiente o reportó observaciones.',
            'factura' => $factura,
        ]);
    }

    public function xml(Request $request)
    {
        [$empresaId] = $this->contexto($request);
        $datos = $request->validate(['token_factura' => ['required', 'uuid']]);
        $factura = $this->facturacion->obtenerXml($empresaId, $datos['token_factura']);

        return response($factura->xml, 200, [
            'Content-Type' => 'application/xml; charset=UTF-8',
            'Content-Disposition' => 'attachment; filename="CFDI-' . $factura->uuid_sat . '.xml"',
            'Cache-Control' => 'no-store, private',
            'X-Content-Type-Options' => 'nosniff',
        ]);
    }

    private function contexto(Request $request): array
    {
        $contexto = $request->get('malchut_ctx');
        $usuario = $request->get('user_auth');
        if (!$contexto || !$usuario || empty($contexto->empresa_id) || empty($usuario->keter_davidic)) {
            abort(401, 'No se pudo validar el contexto de empresa y usuario.');
        }

        $usuarioId = DB::table('teci_usuarios_catalogo')
            ->where('usuario_token', $usuario->keter_davidic)
            ->value('id');
        if (!$usuarioId) {
            abort(401, 'No se encontró el usuario autenticado.');
        }

        return [(int) $contexto->empresa_id, (int) $usuarioId];
    }
}
