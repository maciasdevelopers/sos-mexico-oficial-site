<?php

namespace App\Http\Controllers;

use App\Services\AsientosContablesService;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;
use Illuminate\Validation\Rule;

class CONT_AsientosContablesController extends Controller
{
    private AsientosContablesService $asientos;

    private const TIPOS_POLIZA = [
        ['value' => 'DIARIO', 'label' => 'Diario'],
        ['value' => 'INGRESO', 'label' => 'Ingreso'],
        ['value' => 'EGRESO', 'label' => 'Egreso'],
        ['value' => 'NOMINA', 'label' => 'Nómina'],
        ['value' => 'AJUSTE', 'label' => 'Ajuste'],
    ];

    private const EVENTOS = [
        'compra_devengada' => [
            'label' => 'Compra/CFDI devengada',
            'claves' => [
                'gasto',
                'inventario',
                'activo_fijo',
                'activo_diferido',
                'iva_acreditable',
                'ieps_acreditable',
                'otros_traslados',
                'proveedor',
                'retenciones',
                'anticipo_proveedor',
            ],
        ],
        'pago_proveedor' => [
            'label' => 'Pago a proveedor',
            'claves' => [
                'proveedor',
                'banco_caja',
                'anticipo_proveedor',
                'saldo_favor_aplicado',
                'saldo_favor_generado',
            ],
        ],
        'venta_confirmada' => [
            'label' => 'Venta/CFDI confirmada',
            'claves' => ['cliente_banco', 'ingreso', 'iva_trasladado'],
        ],
        'cobro_cliente' => [
            'label' => 'Cobro de cliente',
            'claves' => ['banco_caja', 'cliente'],
        ],
        'nomina_autorizada' => [
            'label' => 'Nómina autorizada',
            'claves' => ['gasto_nomina', 'banco', 'impuestos_por_pagar', 'retenciones'],
        ],
        'recepcion_inventario' => [
            'label' => 'Recepción de inventario',
            'claves' => ['inventario', 'mercancia_por_recibir'],
        ],
        'depreciacion_amortizacion' => [
            'label' => 'Depreciación/amortización ejecutada',
            'claves' => ['gasto', 'acumulada'],
        ],
    ];

    public function __construct(AsientosContablesService $asientos)
    {
        $this->asientos = $asientos;
    }

    public function lista(Request $request)
    {
        [$empresaId] = $this->contexto($request);
        $fechaFinRules = ['nullable', 'date_format:Y-m-d'];
        if ($request->filled('fecha_inicio')) {
            $fechaFinRules[] = 'after_or_equal:fecha_inicio';
        }
        $datos = $request->validate([
            'fecha_inicio' => ['nullable', 'date_format:Y-m-d'],
            'fecha_fin' => $fechaFinRules,
            'tipo_poliza' => ['nullable', 'string', 'max:20'],
            'page' => ['nullable', 'integer', 'min:1'],
            'per_page' => ['nullable', 'integer', 'min:1', 'max:100'],
        ]);

        $consulta = DB::table('cont_asientos_contables')
            ->where('empresa', $empresaId)
            ->when($datos['fecha_inicio'] ?? null, fn ($query, $fecha) => $query->whereDate('fecha', '>=', $fecha))
            ->when($datos['fecha_fin'] ?? null, fn ($query, $fecha) => $query->whereDate('fecha', '<=', $fecha))
            ->when($datos['tipo_poliza'] ?? null, fn ($query, $tipo) => $query->where('tipo_poliza', $tipo))
            ->orderByDesc('fecha')
            ->orderByDesc('id')
            ->paginate($datos['per_page'] ?? 10, ['*'], 'page', $datos['page'] ?? 1);
            
        $idsAsientos = collect($consulta->items())->pluck('id');
        $reversas = $idsAsientos->isEmpty()
            ? collect()
            : DB::table('cont_asientos_contables')
                ->where('empresa', $empresaId)
                ->whereIn('asiento_reversa_de', $idsAsientos)
                ->pluck('asiento_reversa_de');

        return response()->json([
            'status' => 'success',
            'asientos_contables' => collect($consulta->items())->map(fn ($asiento) => [
                'token_asiento' => $asiento->token_asiento,
                'fecha' => $asiento->fecha,
                'tipo_poliza' => $asiento->tipo_poliza,
                'folio' => $asiento->folio,
                'concepto' => $asiento->concepto,
                'total_debe' => (string) $asiento->total_debe,
                'total_haber' => (string) $asiento->total_haber,
                'estado' => $asiento->estado,
                'origen_modulo' => $asiento->origen_modulo,
                'origen_tipo_evento' => $asiento->origen_tipo_evento,
                'asiento_reversa_de' => $asiento->asiento_reversa_de,
                'tiene_reversa' => $reversas->contains($asiento->id),
            ])->values(),
            'pagination' => [
                'current_page' => $consulta->currentPage(),
                'per_page' => $consulta->perPage(),
                'total' => $consulta->total(),
                'last_page' => $consulta->lastPage(),
            ],
        ]);
    }

    public function detalle(Request $request)
    {
        [$empresaId] = $this->contexto($request);
        $datos = $request->validate(['token_asiento' => ['required', 'uuid']]);

        return response()->json([
            'status' => 'success',
            'asiento_contable' => $this->asientos->obtenerDetalle($empresaId, $datos['token_asiento']),
        ]);
    }

    public function registra(Request $request)
    {
        [$empresaId, $usuarioId] = $this->contexto($request);
        $datos = $this->validarAsiento($request);
        $asiento = $this->asientos->registrarManual($empresaId, $usuarioId, $datos);

        return response()->json([
            'status' => 'success',
            'message' => 'Asiento registrado correctamente.',
            'asiento_contable' => $asiento,
        ], 201);
    }

    public function actualiza(Request $request)
    {
        [$empresaId] = $this->contexto($request);
        $datos = $this->validarAsiento($request, true);
        $asiento = $this->asientos->actualizarManual(
            $empresaId,
            $datos['token_asiento'],
            $datos
        );

        return response()->json([
            'status' => 'success',
            'message' => 'Asiento actualizado correctamente.',
            'asiento_contable' => $asiento,
        ]);
    }

    public function elimina(Request $request)
    {
        [$empresaId] = $this->contexto($request);
        $datos = $request->validate(['token_asiento' => ['required', 'uuid']]);
        $this->asientos->eliminarManual($empresaId, $datos['token_asiento']);

        return response()->json([
            'status' => 'success',
            'message' => 'Asiento eliminado correctamente.',
        ]);
    }

    public function autoriza(Request $request)
    {
        [$empresaId, $usuarioId] = $this->contexto($request);
        $datos = $request->validate(['token_asiento' => ['required', 'uuid']]);
        $asiento = $this->asientos->autorizar($empresaId, $usuarioId, $datos['token_asiento']);

        return response()->json([
            'status' => 'success',
            'message' => 'Asiento autorizado correctamente.',
            'asiento_contable' => $asiento,
        ]);
    }

    public function revierte(Request $request)
    {
        [$empresaId, $usuarioId] = $this->contexto($request);
        $datos = $request->validate([
            'token_asiento' => ['required', 'uuid'],
            'fecha' => ['required', 'date_format:Y-m-d'],
            'motivo' => ['required', 'string', 'max:1000'],
        ]);
        $asiento = $this->asientos->revertir(
            $empresaId,
            $usuarioId,
            $datos['token_asiento'],
            $datos['fecha'],
            $datos['motivo']
        );

        return response()->json([
            'status' => 'success',
            'message' => 'Asiento de reversa creado y autorizado.',
            'asiento_contable' => $asiento,
        ], 201);
    }

    public function tiposPoliza(Request $request)
    {
        $this->contexto($request);

        return response()->json([
            'status' => 'success',
            'tipos_poliza' => self::TIPOS_POLIZA,
        ]);
    }

    public function cuentasMovimientos(Request $request)
    {
        [$empresaId] = $this->contexto($request);

        return response()->json([
            'status' => 'success',
            'cuentas_contables' => $this->asientos->listarCuentasAfectables($empresaId),
        ]);
    }

    public function configuracionLista(Request $request)
    {
        [$empresaId] = $this->contexto($request);
        $reglas = DB::table('cont_asientos_configuracion')
            ->where('empresa', $empresaId)
            ->orderBy('evento')
            ->orderBy('clave_regla')
            ->get([
                'evento',
                'clave_regla',
                'cuenta_token',
                'lado',
                'activo',
            ]);

        return response()->json([
            'status' => 'success',
            'eventos' => self::EVENTOS,
            'reglas' => $reglas,
        ]);
    }

    public function configuracionGuarda(Request $request)
    {
        [$empresaId] = $this->contexto($request);
        $datos = $request->validate([
            'evento' => ['required', 'string', Rule::in(array_keys(self::EVENTOS))],
            'clave_regla' => ['required', 'string', Rule::in(
                self::EVENTOS[$request->input('evento')]['claves'] ?? []
            )],
            'cuenta_token' => ['required', 'uuid'],
            'lado' => ['required', Rule::in(['DEBE', 'HABER'])],
            'activo' => ['required', 'boolean'],
        ]);

        $cuentaExiste = collect($this->asientos->listarCuentasAfectables($empresaId))
            ->contains(fn ($cuenta) => $cuenta['token_cuenta_contable'] === $datos['cuenta_token']);
        if (!$cuentaExiste) {
            abort(422, 'La cuenta debe ser afectable y pertenecer al catálogo autorizado de la empresa.');
        }

        DB::transaction(function () use ($empresaId, $datos) {
            $regla = DB::table('cont_asientos_configuracion')
                ->where('empresa', $empresaId)
                ->where('evento', $datos['evento'])
                ->where('clave_regla', $datos['clave_regla'])
                ->lockForUpdate()
                ->first();

            if ($regla) {
                DB::table('cont_asientos_configuracion')
                    ->where('id', $regla->id)
                    ->update([
                        'cuenta_token' => $datos['cuenta_token'],
                        'lado' => $datos['lado'],
                        'activo' => $datos['activo'],
                        'updated_at' => now(),
                    ]);
                return;
            }

            DB::table('cont_asientos_configuracion')->insert([
                'empresa' => $empresaId,
                'evento' => $datos['evento'],
                'clave_regla' => $datos['clave_regla'],
                'cuenta_token' => $datos['cuenta_token'],
                'lado' => $datos['lado'],
                'activo' => $datos['activo'],
                'created_at' => now(),
                'updated_at' => now(),
            ]);
        });

        return response()->json([
            'status' => 'success',
            'message' => 'Configuración contable guardada.',
        ]);
    }

    private function validarAsiento(Request $request, bool $actualizacion = false): array
    {
        $reglas = [
            'fecha' => ['required', 'date_format:Y-m-d'],
            'tipo_poliza' => ['required', 'string', Rule::in(array_column(self::TIPOS_POLIZA, 'value'))],
            'concepto' => ['required', 'string', 'max:255'],
            'observaciones' => ['nullable', 'string'],
            'movimientos' => ['required', 'array', 'min:2', 'max:500'],
            'movimientos.*.token_cuenta_contable' => ['required', 'uuid'],
            'movimientos.*.tipo_movimiento' => ['required', Rule::in(['DEBE', 'HABER'])],
            'movimientos.*.monto' => ['required', 'numeric', 'gt:0', 'regex:/^\d+(\.\d{1,4})?$/'],
            'movimientos.*.concepto' => ['nullable', 'string', 'max:255'],
        ];
        if ($actualizacion) {
            $reglas['token_asiento'] = ['required', 'uuid'];
        }

        return $request->validate($reglas);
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