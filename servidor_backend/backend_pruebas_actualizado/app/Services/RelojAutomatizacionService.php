<?php

namespace App\Services;

use App\Services\FirebaseService;
use Carbon\Carbon;
use DateTimeZone;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Log;
use Illuminate\Support\Str;
use Throwable;

class RelojAutomatizacionService
{
    private const TIPO_RECORDATORIO_SALIDA = 'RECORDATORIO_SALIDA';
    private const MAX_INTENTOS_PUSH = 3;

    public function procesar(): array
    {
        $resultado = [
            'faltas' => 0,
            'salidas_automaticas' => 0,
            'recordatorios_enviados' => 0,
        ];

        $empresas = DB::table('main_empresas')
            ->where('status_empresa', true)
            ->get(['id', 'zona_horaria']);

        foreach ($empresas as $empresa) {
            $zona = $empresa->zona_horaria ?: config('app.timezone');
            try {
                new DateTimeZone($zona);
            } catch (Throwable) {
                Log::error('Zona horaria inválida para el reloj checador.', [
                    'empresa_id' => $empresa->id,
                ]);
                continue;
            }

            $ahora = Carbon::now($zona);
            $fecha = $ahora->toDateString();
            $asignaciones = $this->asignacionesParaFecha(
                (int) $empresa->id,
                $fecha,
                $ahora->dayOfWeekIso
            );

            foreach ($asignaciones as $asignacion) {
                $horaEntrada = Carbon::parse($fecha . ' ' . $asignacion->hora_entrada, $zona);
                $horaSalida = Carbon::parse($fecha . ' ' . $asignacion->hora_salida, $zona);

                if ($ahora->greaterThan(
                    $horaEntrada->copy()
                        ->addMinutes(RelojChecadorService::TOLERANCIA_ENTRADA_MINUTOS)
                        ->addMinutes(RelojChecadorService::VENTANA_RETARDO_MINUTOS)
                )) {
                    $resultado['faltas'] += $this->registrarFaltaSiCorresponde(
                        (int) $empresa->id,
                        (int) $asignacion->empleado_id,
                        $fecha
                    );
                }

                if ($ahora->greaterThanOrEqualTo(
                    $horaSalida->copy()->addMinutes(
                        RelojChecadorService::TOLERANCIA_SALIDA_AUTOMATICA_MINUTOS
                    )
                )) {
                    $resultado['salidas_automaticas'] += $this->registrarSalidaAutomaticaSiCorresponde(
                        (int) $empresa->id,
                        (int) $asignacion->empleado_id,
                        $fecha,
                        $zona,
                        $horaSalida
                    );
                }

                $horaRecordatorio = $horaSalida->copy()->subMinutes(
                    RelojChecadorService::RECORDATORIO_SALIDA_MINUTOS
                );
                if ($ahora->greaterThanOrEqualTo($horaRecordatorio)
                    && $ahora->lessThan($horaSalida)) {
                    $this->programarRecordatorioSiCorresponde(
                        (int) $empresa->id,
                        (int) $asignacion->empleado_id,
                        $fecha,
                        $horaRecordatorio,
                        $horaSalida
                    );
                }
            }
        }

        $resultado['recordatorios_enviados'] = $this->enviarRecordatoriosPendientes();

        return $resultado;
    }

    private function asignacionesParaFecha(int $empresaId, string $fecha, int $diaSemana)
    {
        return DB::table('vhum_asistencia_asignaciones as asignacion')
            ->join('vhum_asistencia_jornadas as jornada', 'jornada.id', '=', 'asignacion.jornada_id')
            ->join('vhum_asistencia_jornada_dias as jornada_dia', function ($join) use ($diaSemana) {
                $join->on('jornada_dia.jornada_id', '=', 'jornada.id')
                    ->where('jornada_dia.dia_semana', '=', $diaSemana);
            })
            ->join('vhum_empleados_catalogo as empleado', 'empleado.id', '=', 'asignacion.empleado_id')
            ->where('asignacion.empresa', $empresaId)
            ->whereDate('asignacion.vigente_desde', '<=', $fecha)
            ->where(function ($query) use ($fecha) {
                $query->whereNull('asignacion.vigente_hasta')
                    ->orWhereDate('asignacion.vigente_hasta', '>=', $fecha);
            })
            ->where('jornada.activa', true)
            ->where('empleado.empleado_empresa', $empresaId)
            ->where('empleado.status', true)
            ->where('empleado.causa_baja', false)
            ->orderByDesc('asignacion.vigente_desde')
            ->select(
                'asignacion.empleado_id',
                'jornada_dia.hora_entrada',
                'jornada_dia.hora_salida'
            )
            ->get()
            ->unique('empleado_id')
            ->values();
    }

    private function registrarFaltaSiCorresponde(int $empresaId, int $empleadoId, string $fecha): int
    {
        return DB::transaction(function () use ($empresaId, $empleadoId, $fecha) {
            DB::table('vhum_empleados_catalogo')
                ->where('id', $empleadoId)
                ->lockForUpdate()
                ->first();

            $tieneEntrada = DB::table('vhum_asistencia_marcaciones')
                ->where('empresa', $empresaId)
                ->where('empleado_id', $empleadoId)
                ->where('fecha_local', $fecha)
                ->where('tipo', 'ENTRADA')
                ->exists();
            if ($tieneEntrada || $this->tieneAusenciaAutorizada($empresaId, $empleadoId, $fecha)) {
                return 0;
            }

            return DB::table('vhum_asistencia_incidencias')->insertOrIgnore([
                'empresa' => $empresaId,
                'empleado_id' => $empleadoId,
                'fecha_local' => $fecha,
                'tipo' => 'FALTA',
                'minutos' => 0,
                'estado' => 'PENDIENTE',
                'creado_por' => null,
                'es_automatico' => true,
                'created_at' => now(),
                'updated_at' => now(),
            ]);
        }, 3);
    }

    private function tieneAusenciaAutorizada(int $empresaId, int $empleadoId, string $fecha): bool
    {
        return DB::table('vhum_asistencia_solicitudes')
            ->where('empresa', $empresaId)
            ->where('empleado_id', $empleadoId)
            ->where('estado', 'APROBADA')
            ->whereDate('fecha_desde', '<=', $fecha)
            ->whereDate('fecha_hasta', '>=', $fecha)
            ->where(function ($query) {
                $query->where('tipo', 'VACACIONES')
                    ->orWhere(function ($subquery) {
                        $subquery->where('tipo', 'PERMISO')
                            ->whereNull('hora_inicio')
                            ->whereNull('hora_fin');
                    });
            })
            ->exists();
    }

    private function registrarSalidaAutomaticaSiCorresponde(
        int $empresaId,
        int $empleadoId,
        string $fecha,
        string $zona,
        Carbon $horaSalida
    ): int {
        return DB::transaction(function () use ($empresaId, $empleadoId, $fecha, $zona, $horaSalida) {
            DB::table('vhum_empleados_catalogo')
                ->where('id', $empleadoId)
                ->lockForUpdate()
                ->first();

            $entrada = DB::table('vhum_asistencia_marcaciones')
                ->where('empresa', $empresaId)
                ->where('empleado_id', $empleadoId)
                ->where('fecha_local', $fecha)
                ->where('tipo', 'ENTRADA')
                ->first(['marcado_en']);
            if (!$entrada) {
                return 0;
            }

            $tieneSalida = DB::table('vhum_asistencia_marcaciones')
                ->where('empresa', $empresaId)
                ->where('empleado_id', $empleadoId)
                ->where('fecha_local', $fecha)
                ->where('tipo', 'SALIDA')
                ->exists();
            if ($tieneSalida) {
                return 0;
            }

            $entradaLocal = Carbon::parse($entrada->marcado_en, 'UTC')->setTimezone($zona);
            $marcadoEn = $horaSalida->greaterThan($entradaLocal)
                ? $horaSalida
                : $entradaLocal;
            $insertada = DB::table('vhum_asistencia_marcaciones')->insertOrIgnore([
                'empresa' => $empresaId,
                'empleado_id' => $empleadoId,
                'fecha_local' => $fecha,
                'tipo' => 'SALIDA',
                'marcado_en' => $marcadoEn->copy()->utc()->format('Y-m-d H:i:s'),
                'request_token' => (string) Str::uuid(),
                'registrado_por' => null,
                'es_automatico' => true,
                'created_at' => now(),
                'updated_at' => now(),
            ]);

            if ($insertada === 0) {
                return 0;
            }

            DB::table('vhum_asistencia_incidencias')->insertOrIgnore([
                'empresa' => $empresaId,
                'empleado_id' => $empleadoId,
                'fecha_local' => $fecha,
                'tipo' => 'OLVIDO_SALIDA',
                'minutos' => 0,
                'estado' => 'PENDIENTE',
                'creado_por' => null,
                'es_automatico' => true,
                'created_at' => now(),
                'updated_at' => now(),
            ]);

            return 1;
        }, 3);
    }

    private function programarRecordatorioSiCorresponde(
        int $empresaId,
        int $empleadoId,
        string $fecha,
        Carbon $programadaPara,
        Carbon $venceEn
    ): void {
        $tieneEntrada = DB::table('vhum_asistencia_marcaciones')
            ->where('empresa', $empresaId)
            ->where('empleado_id', $empleadoId)
            ->where('fecha_local', $fecha)
            ->where('tipo', 'ENTRADA')
            ->exists();
        $tieneSalida = DB::table('vhum_asistencia_marcaciones')
            ->where('empresa', $empresaId)
            ->where('empleado_id', $empleadoId)
            ->where('fecha_local', $fecha)
            ->where('tipo', 'SALIDA')
            ->exists();
        if (!$tieneEntrada || $tieneSalida) {
            return;
        }

        DB::table('vhum_empleados_notificaciones_push')->insertOrIgnore([
            'empresa' => $empresaId,
            'empleado_id' => $empleadoId,
            'fecha_local' => $fecha,
            'tipo' => self::TIPO_RECORDATORIO_SALIDA,
            'programada_para' => $programadaPara->copy()->utc()->format('Y-m-d H:i:s'),
            'vence_en' => $venceEn->copy()->utc()->format('Y-m-d H:i:s'),
            'estado' => 'PENDIENTE',
            'created_at' => now(),
            'updated_at' => now(),
        ]);
    }

    private function enviarRecordatoriosPendientes(): int
    {
        $ahoraUtc = Carbon::now('UTC');
        $ahoraSql = $ahoraUtc->format('Y-m-d H:i:s');
        $staleSql = $ahoraUtc->copy()->subMinutes(5)->format('Y-m-d H:i:s');

        DB::table('vhum_empleados_notificaciones_push')
            ->where('estado', 'ENVIANDO')
            ->where('updated_at', '<=', $staleSql)
            ->update(['estado' => 'PENDIENTE', 'updated_at' => $ahoraSql]);
        DB::table('vhum_empleados_notificaciones_push')
            ->where('estado', 'PENDIENTE')
            ->where('vence_en', '<=', $ahoraSql)
            ->update(['estado' => 'EXPIRADA', 'updated_at' => $ahoraSql]);

        $pendientes = DB::table('vhum_empleados_notificaciones_push')
            ->where('estado', 'PENDIENTE')
            ->where('programada_para', '<=', $ahoraSql)
            ->where('vence_en', '>', $ahoraSql)
            ->where('intentos', '<', self::MAX_INTENTOS_PUSH)
            ->orderBy('programada_para')
            ->limit(100)
            ->get();

        $enviadas = 0;
        foreach ($pendientes as $notificacion) {
            $token = DB::table('vhum_empleados_catalogo')
                ->where('id', $notificacion->empleado_id)
                ->where('empleado_empresa', $notificacion->empresa)
                ->value('token_dispositivo_firebase');
            if (!is_string($token) || $token === '') {
                continue;
            }

            $tieneSalida = DB::table('vhum_asistencia_marcaciones')
                ->where('empresa', $notificacion->empresa)
                ->where('empleado_id', $notificacion->empleado_id)
                ->where('fecha_local', $notificacion->fecha_local)
                ->where('tipo', 'SALIDA')
                ->exists();
            if ($tieneSalida) {
                DB::table('vhum_empleados_notificaciones_push')
                    ->where('id', $notificacion->id)
                    ->where('estado', 'PENDIENTE')
                    ->update(['estado' => 'CANCELADA', 'updated_at' => $ahoraSql]);
                continue;
            }

            $reclamada = DB::transaction(function () use ($notificacion, $ahoraSql) {
                $actual = DB::table('vhum_empleados_notificaciones_push')
                    ->where('id', $notificacion->id)
                    ->lockForUpdate()
                    ->first();
                if (!$actual || $actual->estado !== 'PENDIENTE') {
                    return false;
                }

                DB::table('vhum_empleados_notificaciones_push')
                    ->where('id', $actual->id)
                    ->update([
                        'estado' => 'ENVIANDO',
                        'intentos' => (int) $actual->intentos + 1,
                        'ultimo_error' => null,
                        'updated_at' => $ahoraSql,
                    ]);

                return true;
            }, 3);
            if (!$reclamada) {
                continue;
            }

            try {
                app(FirebaseService::class)->sendNotification(
                    $token,
                    'Recuerda registrar tu salida',
                    'Tu jornada termina pronto. Recuerda registrar tu salida en el reloj checador.'
                );
                DB::table('vhum_empleados_notificaciones_push')
                    ->where('id', $notificacion->id)
                    ->update([
                        'estado' => 'ENVIADA',
                        'enviada_en' => $ahoraSql,
                        'updated_at' => $ahoraSql,
                    ]);
                $enviadas++;
            } catch (Throwable $exception) {
                $intentos = (int) $notificacion->intentos + 1;
                DB::table('vhum_empleados_notificaciones_push')
                    ->where('id', $notificacion->id)
                    ->update([
                        'estado' => $intentos >= self::MAX_INTENTOS_PUSH ? 'ERROR' : 'PENDIENTE',
                        'ultimo_error' => class_basename($exception),
                        'updated_at' => $ahoraSql,
                    ]);
                Log::warning('No se pudo enviar un recordatorio push del reloj checador.', [
                    'notificacion_id' => $notificacion->id,
                    'exception' => get_class($exception),
                ]);
            }
        }

        return $enviadas;
    }
}
