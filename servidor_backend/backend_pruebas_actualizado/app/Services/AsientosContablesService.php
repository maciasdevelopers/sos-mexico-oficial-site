<?php

namespace App\Services;

use Carbon\Carbon;
use Illuminate\Database\QueryException;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Str;
use Illuminate\Validation\ValidationException;
use RuntimeException;

class AsientosContablesService
{
    public function registrarManual(int $empresaId, int $usuarioId, array $datos): object
    {
        return DB::transaction(function () use ($empresaId, $usuarioId, $datos) {
            $fecha = Carbon::createFromFormat('Y-m-d', $datos['fecha']);
            $this->validarPeriodoAbierto($empresaId, $fecha);
            $this->validarBalance($datos['movimientos']);

            $asientoId = $this->insertarEncabezado(
                $empresaId,
                $usuarioId,
                $datos,
                'BORRADOR'
            );
            $this->insertarMovimientos($asientoId, $empresaId, $datos['movimientos']);

            return $this->obtenerDetalle($empresaId, $this->tokenPorId($asientoId));
        });
    }

    public function actualizarManual(int $empresaId, string $token, array $datos): object
    {
        return DB::transaction(function () use ($empresaId, $token, $datos) {
            $asiento = DB::table('cont_asientos_contables')
                ->where('empresa', $empresaId)
                ->where('token_asiento', $token)
                ->lockForUpdate()
                ->first();

            if (!$asiento) {
                abort(404, 'No se encontró el asiento contable.');
            }
            if ($asiento->estado !== 'BORRADOR' || $asiento->origen_token !== null) {
                abort(409, 'Solo se pueden modificar asientos manuales en borrador.');
            }

            $fecha = Carbon::createFromFormat('Y-m-d', $datos['fecha']);
            $this->validarPeriodoAbierto($empresaId, $fecha);
            $this->validarBalance($datos['movimientos']);

            $totales = $this->calcularTotales($datos['movimientos']);
            DB::table('cont_asientos_contables')
                ->where('id', $asiento->id)
                ->update([
                    'fecha' => $fecha->toDateString(),
                    'ejercicio' => $fecha->year,
                    'mes' => $fecha->month,
                    'tipo_poliza' => $datos['tipo_poliza'],
                    'concepto' => $datos['concepto'],
                    'observaciones' => $datos['observaciones'] ?? null,
                    'total_debe' => $totales['debe'],
                    'total_haber' => $totales['haber'],
                    'updated_at' => now(),
                ]);
            DB::table('cont_asientos_contables_movimientos')
                ->where('asiento_id', $asiento->id)
                ->delete();
            $this->insertarMovimientos($asiento->id, $empresaId, $datos['movimientos']);

            return $this->obtenerDetalle($empresaId, $token);
        });
    }

    public function autorizar(int $empresaId, int $usuarioId, string $token): object
    {
        return DB::transaction(function () use ($empresaId, $usuarioId, $token) {
            $asiento = DB::table('cont_asientos_contables')
                ->where('empresa', $empresaId)
                ->where('token_asiento', $token)
                ->lockForUpdate()
                ->first();

            if (!$asiento) {
                abort(404, 'No se encontró el asiento contable.');
            }
            if ($asiento->estado !== 'BORRADOR') {
                abort(409, 'El asiento ya no está en borrador.');
            }

            $this->validarPeriodoAbierto(
                $empresaId,
                Carbon::parse($asiento->fecha)
            );
            if (bccomp((string) $asiento->total_debe, (string) $asiento->total_haber, 4) !== 0) {
                abort(409, 'El asiento no está cuadrado.');
            }

            DB::table('cont_asientos_contables')
                ->where('id', $asiento->id)
                ->update([
                    'estado' => 'AUTORIZADO',
                    'autorizado_por' => $usuarioId,
                    'autorizado_en' => now(),
                    'updated_at' => now(),
                ]);

            return $this->obtenerDetalle($empresaId, $token);
        });
    }

    public function eliminarManual(int $empresaId, string $token): void
    {
        DB::transaction(function () use ($empresaId, $token) {
            $asiento = DB::table('cont_asientos_contables')
                ->where('empresa', $empresaId)
                ->where('token_asiento', $token)
                ->lockForUpdate()
                ->first();

            if (!$asiento) {
                abort(404, 'No se encontró el asiento contable.');
            }
            if ($asiento->estado !== 'BORRADOR' || $asiento->origen_token !== null) {
                abort(409, 'Solo se pueden eliminar asientos manuales en borrador.');
            }

            DB::table('cont_asientos_contables_movimientos')
                ->where('asiento_id', $asiento->id)
                ->delete();
            DB::table('cont_asientos_contables')
                ->where('id', $asiento->id)
                ->delete();
        });
    }

    public function revertir(
        int $empresaId,
        int $usuarioId,
        string $token,
        string $fecha,
        string $motivo
    ): object {
        return DB::transaction(function () use ($empresaId, $usuarioId, $token, $fecha, $motivo) {
            $original = DB::table('cont_asientos_contables')
                ->where('empresa', $empresaId)
                ->where('token_asiento', $token)
                ->lockForUpdate()
                ->first();

            if (!$original) {
                abort(404, 'No se encontró el asiento contable.');
            }
            if ($original->estado !== 'AUTORIZADO') {
                abort(409, 'Solo se pueden revertir asientos autorizados.');
            }
            if (DB::table('cont_asientos_contables')
                ->where('empresa', $empresaId)
                ->where('asiento_reversa_de', $original->id)
                ->exists()) {
                abort(409, 'Este asiento ya tiene una reversa.');
            }

            $fechaReversa = Carbon::createFromFormat('Y-m-d', $fecha);
            $this->validarPeriodoAbierto($empresaId, $fechaReversa);

            $lineasOriginales = DB::table('cont_asientos_contables_movimientos')
                ->where('asiento_id', $original->id)
                ->orderBy('numero_linea')
                ->get();
            if ($lineasOriginales->isEmpty()) {
                abort(409, 'El asiento original no tiene movimientos.');
            }

            $lineas = [];
            foreach ($lineasOriginales as $linea) {
                $lineas[] = [
                    'token_cuenta_contable' => $linea->cuenta_token,
                    'tipo_movimiento' => bccomp((string) $linea->debe, '0', 4) > 0 ? 'HABER' : 'DEBE',
                    'monto' => bccomp((string) $linea->debe, '0', 4) > 0
                        ? (string) $linea->debe
                        : (string) $linea->haber,
                    'concepto' => $linea->concepto,
                ];
            }

            $datos = [
                'fecha' => $fechaReversa->toDateString(),
                'tipo_poliza' => $original->tipo_poliza,
                'concepto' => 'Reversa de ' . $original->folio,
                'observaciones' => $motivo,
                'movimientos' => $lineas,
            ];
            $this->validarBalance($lineas);
            $asientoId = $this->insertarEncabezado(
                $empresaId,
                $usuarioId,
                $datos,
                'AUTORIZADO',
                $original->id,
                $motivo,
                $usuarioId
            );
            $this->insertarMovimientos($asientoId, $empresaId, $lineas);

            return $this->obtenerDetalle($empresaId, $this->tokenPorId($asientoId));
        });
    }

    public function registrarAutomatico(
        int $empresaId,
        int $usuarioId,
        string $modulo,
        string $evento,
        string $tokenOrigen,
        array $datos
    ): object {
        try {
            return DB::transaction(function () use (
                $empresaId,
                $usuarioId,
                $modulo,
                $evento,
                $tokenOrigen,
                $datos
            ) {
                $existente = DB::table('cont_asientos_contables')
                    ->where('empresa', $empresaId)
                    ->where('origen_modulo', $modulo)
                    ->where('origen_tipo_evento', $evento)
                    ->where('origen_token', $tokenOrigen)
                    ->first();
                if ($existente) {
                    return $this->obtenerDetalle($empresaId, $existente->token_asiento);
                }

                $fecha = Carbon::createFromFormat('Y-m-d', $datos['fecha']);
                $this->validarPeriodoAbierto($empresaId, $fecha);
                $reglas = DB::table('cont_asientos_configuracion')
                    ->where('empresa', $empresaId)
                    ->where('evento', $evento)
                    ->where('activo', true)
                    ->get()
                    ->keyBy('clave_regla');

                $movimientos = [];
                foreach ($datos['lineas'] as $linea) {
                    $regla = $reglas->get($linea['clave_regla']);
                    if (!$regla) {
                        throw ValidationException::withMessages([
                            'configuracion' => "Falta configurar la cuenta para {$evento}:{$linea['clave_regla']}.",
                        ]);
                    }
                    if (!in_array($regla->lado, ['DEBE', 'HABER'], true)) {
                        throw ValidationException::withMessages([
                            'configuracion' => "El lado configurado para {$evento}:{$linea['clave_regla']} no es válido.",
                        ]);
                    }
                    $movimientos[] = [
                        'token_cuenta_contable' => $regla->cuenta_token,
                        'tipo_movimiento' => $regla->lado,
                        'monto' => $linea['monto'],
                        'concepto' => $linea['concepto'] ?? null,
                    ];
                }
                $this->validarBalance($movimientos);

                $datosAsiento = [
                    'fecha' => $fecha->toDateString(),
                    'tipo_poliza' => $datos['tipo_poliza'],
                    'concepto' => $datos['concepto'],
                    'observaciones' => $datos['observaciones'] ?? null,
                    'movimientos' => $movimientos,
                ];
                $asientoId = $this->insertarEncabezado(
                    $empresaId,
                    $usuarioId,
                    $datosAsiento,
                    'AUTORIZADO',
                    null,
                    null,
                    $usuarioId,
                    [$modulo, $evento, $tokenOrigen]
                );
                $this->insertarMovimientos($asientoId, $empresaId, $movimientos);

                return $this->obtenerDetalle($empresaId, $this->tokenPorId($asientoId));
            });
        } catch (QueryException $exception) {
            $existente = DB::table('cont_asientos_contables')
                ->where('empresa', $empresaId)
                ->where('origen_modulo', $modulo)
                ->where('origen_tipo_evento', $evento)
                ->where('origen_token', $tokenOrigen)
                ->first();
            if ($existente) {
                return $this->obtenerDetalle($empresaId, $existente->token_asiento);
            }
            throw $exception;
        }
    }

    public function listarCuentasAfectables(int $empresaId): array
    {
        $catalogo = DB::table('cont_cuentas_contables_catalogo')
            ->where('obj_nivel', 3)
            ->where('obj_es_afectable', true)
            ->whereNull('empresa')
            ->orderBy('cuenta_clave')
            ->get(['token_cuenta_contable', 'cuenta_clave', 'nombre_cuenta']);

        $cuentas = [];
        foreach ($catalogo as $cuenta) {
            if (!$cuenta->token_cuenta_contable) {
                continue;
            }
            $cuentas[] = [
                'token_cuenta_contable' => $cuenta->token_cuenta_contable,
                'numero_cuenta' => $cuenta->cuenta_clave,
                'nombre_cuenta' => $cuenta->nombre_cuenta,
            ];
        }

        $auxiliares = DB::table('cont_cuentas_contables_auxiliares_acumulados as auxiliar')
            ->join(
                'cont_cuentas_contables_catalogo as padre',
                'padre.id',
                '=',
                'auxiliar.nivel_dos_id'
            )
            ->where('auxiliar.empresa', $empresaId)
            ->where('auxiliar.asses_estado_validacion', 'APROBADA')
            ->orderBy('padre.cuenta_clave')
            ->orderBy('auxiliar.consecutivo_auxiliar')
            ->get([
                'auxiliar.token_cuenta_acumulativa',
                'auxiliar.consecutivo_auxiliar',
                'auxiliar.tipo_acumulado',
                'padre.cuenta_clave',
            ]);

        foreach ($auxiliares as $cuenta) {
            if (!$cuenta->token_cuenta_acumulativa) {
                continue;
            }
            $prefijo = substr((string) $cuenta->cuenta_clave, 0, -4);
            $cuentas[] = [
                'token_cuenta_contable' => $cuenta->token_cuenta_acumulativa,
                'numero_cuenta' => $prefijo . str_pad(
                    (string) $cuenta->consecutivo_auxiliar,
                    4,
                    '0',
                    STR_PAD_LEFT
                ),
                'nombre_cuenta' => ucfirst((string) $cuenta->tipo_acumulado),
            ];
        }

        return $cuentas;
    }

    public function obtenerDetalle(int $empresaId, string $token): object
    {
        $asiento = DB::table('cont_asientos_contables')
            ->where('empresa', $empresaId)
            ->where('token_asiento', $token)
            ->first();
        if (!$asiento) {
            abort(404, 'No se encontró el asiento contable.');
        }

        $movimientos = DB::table('cont_asientos_contables_movimientos')
            ->where('asiento_id', $asiento->id)
            ->orderBy('numero_linea')
            ->get();

        $lineas = [];
        foreach ($movimientos as $movimiento) {
            $cuenta = $this->resolverCuenta($empresaId, $movimiento->cuenta_token);
            $lineas[] = [
                'token_cuenta_contable' => $movimiento->cuenta_token,
                'numero_cuenta' => $cuenta['numero_cuenta'],
                'nombre_cuenta' => $cuenta['nombre_cuenta'],
                'tipo_movimiento' => bccomp((string) $movimiento->debe, '0', 4) > 0
                    ? 'DEBE'
                    : 'HABER',
                'monto' => bccomp((string) $movimiento->debe, '0', 4) > 0
                    ? (string) $movimiento->debe
                    : (string) $movimiento->haber,
                'concepto' => $movimiento->concepto,
            ];
        }

        return (object) [
            'token_asiento' => $asiento->token_asiento,
            'fecha' => $asiento->fecha,
            'tipo_poliza' => $asiento->tipo_poliza,
            'folio' => $asiento->folio,
            'concepto' => $asiento->concepto,
            'observaciones' => $asiento->observaciones,
            'estado' => $asiento->estado,
            'total_debe' => (string) $asiento->total_debe,
            'total_haber' => (string) $asiento->total_haber,
            'origen_modulo' => $asiento->origen_modulo,
            'origen_tipo_evento' => $asiento->origen_tipo_evento,
            'asiento_reversa_de' => $asiento->asiento_reversa_de,
            'motivo_reversa' => $asiento->motivo_reversa,
            'movimientos' => $lineas,
        ];
    }

    private function insertarEncabezado(
        int $empresaId,
        int $usuarioId,
        array $datos,
        string $estado,
        ?int $reversaDe = null,
        ?string $motivoReversa = null,
        ?int $autorizadoPor = null,
        ?array $origen = null
    ): int {
        $fecha = Carbon::createFromFormat('Y-m-d', $datos['fecha']);
        $totales = $this->calcularTotales($datos['movimientos']);
        $token = (string) Str::uuid();
        $id = DB::table('cont_asientos_contables')->insertGetId([
            'token_asiento' => $token,
            'empresa' => $empresaId,
            'folio' => 'PEND-' . Str::upper(Str::random(12)),
            'fecha' => $fecha->toDateString(),
            'ejercicio' => $fecha->year,
            'mes' => $fecha->month,
            'tipo_poliza' => $datos['tipo_poliza'],
            'concepto' => $datos['concepto'],
            'observaciones' => $datos['observaciones'] ?? null,
            'estado' => $estado,
            'origen_modulo' => $origen[0] ?? null,
            'origen_tipo_evento' => $origen[1] ?? null,
            'origen_token' => $origen[2] ?? null,
            'asiento_reversa_de' => $reversaDe,
            'motivo_reversa' => $motivoReversa,
            'total_debe' => $totales['debe'],
            'total_haber' => $totales['haber'],
            'creado_por' => $usuarioId,
            'autorizado_por' => $autorizadoPor,
            'autorizado_en' => $autorizadoPor ? now() : null,
            'created_at' => now(),
            'updated_at' => now(),
        ]);
        DB::table('cont_asientos_contables')
            ->where('id', $id)
            ->update([
                'folio' => 'AC-' . str_pad((string) $id, 8, '0', STR_PAD_LEFT),
                'updated_at' => now(),
            ]);

        return $id;
    }

    private function insertarMovimientos(int $asientoId, int $empresaId, array $movimientos): void
    {
        $ahora = now();
        foreach ($movimientos as $index => $movimiento) {
            $cuenta = $this->resolverCuenta($empresaId, $movimiento['token_cuenta_contable']);
            $esDebe = $movimiento['tipo_movimiento'] === 'DEBE';
            DB::table('cont_asientos_contables_movimientos')->insert([
                'asiento_id' => $asientoId,
                'numero_linea' => $index + 1,
                'cuenta_token' => $movimiento['token_cuenta_contable'],
                'cuenta_id' => $cuenta['id'],
                'cuenta_origen' => $cuenta['origen'],
                'concepto' => $movimiento['concepto'] ?? null,
                'debe' => $esDebe ? $movimiento['monto'] : '0',
                'haber' => $esDebe ? '0' : $movimiento['monto'],
                'created_at' => $ahora,
                'updated_at' => $ahora,
            ]);
        }
    }

    private function resolverCuenta(int $empresaId, string $token): array
    {
        $cuenta = DB::table('cont_cuentas_contables_catalogo')
            ->where('token_cuenta_contable', $token)
            ->where('obj_nivel', 3)
            ->where('obj_es_afectable', true)
            ->whereNull('empresa')
            ->first();
        if ($cuenta) {
            return [
                'id' => (int) $cuenta->id,
                'origen' => 'catalogo',
                'numero_cuenta' => (string) $cuenta->cuenta_clave,
                'nombre_cuenta' => (string) $cuenta->nombre_cuenta,
            ];
        }

        $auxiliar = DB::table('cont_cuentas_contables_auxiliares_acumulados as auxiliar')
            ->join(
                'cont_cuentas_contables_catalogo as padre',
                'padre.id',
                '=',
                'auxiliar.nivel_dos_id'
            )
            ->where('auxiliar.token_cuenta_acumulativa', $token)
            ->where('auxiliar.empresa', $empresaId)
            ->where('auxiliar.asses_estado_validacion', 'APROBADA')
            ->first([
                'auxiliar.id',
                'auxiliar.consecutivo_auxiliar',
                'auxiliar.tipo_acumulado',
                'padre.cuenta_clave',
            ]);
        if ($auxiliar) {
            return [
                'id' => (int) $auxiliar->id,
                'origen' => 'auxiliar',
                'numero_cuenta' => substr((string) $auxiliar->cuenta_clave, 0, -4)
                    . str_pad((string) $auxiliar->consecutivo_auxiliar, 4, '0', STR_PAD_LEFT),
                'nombre_cuenta' => ucfirst((string) $auxiliar->tipo_acumulado),
            ];
        }

        throw ValidationException::withMessages([
            'movimientos' => 'Una de las cuentas no existe, no es afectable o no pertenece a la empresa.',
        ]);
    }

    private function validarPeriodoAbierto(int $empresaId, Carbon $fecha): void
    {
        $periodo = DB::table('periodos_contables_control')
            ->where('empresa_periodo', $empresaId)
            ->where('ejercicio', $fecha->year)
            ->where('mes', $fecha->month)
            ->where('modulo', 'general')
            ->where('estado', 'abierto')
            ->lockForUpdate()
            ->first();
        if (!$periodo) {
            abort(409, 'El periodo contable general está cerrado o no existe.');
        }
    }

    private function validarBalance(array $movimientos): void
    {
        if (count($movimientos) < 2) {
            throw ValidationException::withMessages([
                'movimientos' => 'El asiento debe contener al menos dos movimientos.',
            ]);
        }
        $totales = $this->calcularTotales($movimientos);
        if (bccomp($totales['debe'], $totales['haber'], 4) !== 0) {
            throw ValidationException::withMessages([
                'movimientos' => 'El asiento debe cuadrar: el total Debe debe ser igual al total Haber.',
            ]);
        }
    }

    private function calcularTotales(array $movimientos): array
    {
        $debe = '0.0000';
        $haber = '0.0000';
        foreach ($movimientos as $movimiento) {
            if (
                !in_array($movimiento['tipo_movimiento'], ['DEBE', 'HABER'], true)
                || !is_numeric($movimiento['monto'])
                || bccomp((string) $movimiento['monto'], '0', 4) <= 0
                || !preg_match('/^\d+(\.\d{1,4})?$/', (string) $movimiento['monto'])
            ) {
                throw ValidationException::withMessages([
                    'movimientos' => 'Cada movimiento debe tener tipo y monto válidos con hasta cuatro decimales.',
                ]);
            }
            if ($movimiento['tipo_movimiento'] === 'DEBE') {
                $debe = bcadd($debe, (string) $movimiento['monto'], 4);
            } else {
                $haber = bcadd($haber, (string) $movimiento['monto'], 4);
            }
        }

        return ['debe' => $debe, 'haber' => $haber];
    }

    private function tokenPorId(int $id): string
    {
        $token = DB::table('cont_asientos_contables')->where('id', $id)->value('token_asiento');
        if (!$token) {
            throw new RuntimeException('No se pudo recuperar el token del asiento recién creado.');
        }
        return (string) $token;
    }
}
