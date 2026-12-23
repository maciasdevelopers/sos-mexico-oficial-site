<?php

namespace App\Services;

use Carbon\Carbon;
use Illuminate\Support\Facades\DB;

class RelojChecadorService{
	private const EVENTOS_CON_COMIDA = ['ENTRADA', 'SALIDA_COMIDA', 'REGRESO_COMIDA', 'SALIDA'];
	private const EVENTOS_SIN_COMIDA = ['ENTRADA', 'SALIDA'];
	public const TOLERANCIA_ENTRADA_MINUTOS = 15;
	public const VENTANA_RETARDO_MINUTOS = 10;
	public const TOLERANCIA_SALIDA_AUTOMATICA_MINUTOS = 15;
	public const RECORDATORIO_SALIDA_MINUTOS = 15;

	public function clasificarEntrada(Carbon $horaEntrada, Carbon $marcacion): ?array
	{
		$inicioRetardo = $horaEntrada->copy()->addMinutes(self::TOLERANCIA_ENTRADA_MINUTOS);
		if ($marcacion->lessThanOrEqualTo($inicioRetardo)) {
			return null;
		}

		$limiteFalta = $inicioRetardo->copy()->addMinutes(self::VENTANA_RETARDO_MINUTOS);
		if ($marcacion->greaterThan($limiteFalta)) {
			return ['tipo' => 'FALTA', 'minutos' => 0];
		}

		return [
			'tipo' => 'RETARDO',
			'minutos' => (int) ceil($inicioRetardo->diffInSeconds($marcacion) / 60),
		];
	}

	// Centraliza la secuencia permitida de eventos de una jornada.
	public function siguienteMarcacion(int $empresaId, int $empleadoId, Carbon $ahora): array
	{
		$jornada = $this->jornadaParaFecha($empresaId, $empleadoId, $ahora->toDateString());
		if (!$jornada) {
			abort(422, 'El trabajador no tiene una jornada asignada para hoy.');
		}

		$dia = DB::table('vhum_asistencia_jornada_dias')
			->where('jornada_id', $jornada->id)
			->where('dia_semana', $ahora->dayOfWeekIso)
			->first();

		if (!$dia) {
			abort(422, 'La jornada no tiene horario configurado para hoy.');
		}

		$eventos = $dia->inicio_comida && $dia->fin_comida
			? self::EVENTOS_CON_COMIDA
			: self::EVENTOS_SIN_COMIDA;
		$registrados = DB::table('vhum_asistencia_marcaciones')
			->where('empresa', $empresaId)
			->where('empleado_id', $empleadoId)
			->where('fecha_local', $ahora->toDateString())
			->pluck('tipo')
			->all();

		foreach ($eventos as $evento) {
			if (!in_array($evento, $registrados, true)) {
				return ['evento' => $evento, 'jornada' => $jornada, 'dia' => $dia];
			}
		}

		abort(409, 'La jornada de hoy ya tiene todas sus marcaciones.');
	}

	// Busca la jornada asignada y vigente para una fecha.
	public function jornadaParaFecha(int $empresaId, int $empleadoId, string $fecha): ?object
	{
		return DB::table('vhum_asistencia_asignaciones as asignacion')
			->join('vhum_asistencia_jornadas as jornada', 'asignacion.jornada_id', '=', 'jornada.id')
			->where('asignacion.empresa', $empresaId)
			->where('asignacion.empleado_id', $empleadoId)
			->where('jornada.activa', true)
			->whereDate('asignacion.vigente_desde', '<=', $fecha)
			->where(function ($query) use ($fecha) {
				$query->whereNull('asignacion.vigente_hasta')
					->orWhereDate('asignacion.vigente_hasta', '>=', $fecha);
			})
			->orderByDesc('asignacion.vigente_desde')
			->select('jornada.*', 'asignacion.vigente_desde', 'asignacion.vigente_hasta')
			->first();
	}

	// Registra o actualiza una incidencia calculada por el flujo de marcación.
	public function guardarIncidencia(
		int $empresaId,
		int $empleadoId,
		string $fecha,
		string $tipo,
		int $minutos,
		?int $creadoPor,
		bool $esAutomatico = false
	): void {
		DB::table('vhum_asistencia_incidencias')->updateOrInsert(
			[
				'empresa' => $empresaId,
				'empleado_id' => $empleadoId,
				'fecha_local' => $fecha,
				'tipo' => $tipo,
			],
			[
				'minutos' => $minutos,
				'creado_por' => $creadoPor,
				'es_automatico' => $esAutomatico,
				'updated_at' => now(),
				'created_at' => now(),
			]
		);
	}
}
