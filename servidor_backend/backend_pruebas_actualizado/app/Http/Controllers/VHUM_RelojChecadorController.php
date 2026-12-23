<?php

namespace App\Http\Controllers;

use App\Helpers\JwtAuth;
use App\Services\RelojChecadorService;
use Carbon\Carbon;
use DateTimeZone;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Storage;
use Illuminate\Validation\Rule;

class VHUM_RelojChecadorController extends Controller{
	private const ROLES_GESTION = ['SNR2', 'MADM', 'ONWR', 'RADM'];

	public function __construct(private RelojChecadorService $relojChecador) {}

	// Marcaciones e historial del trabajador.
	public function estado(Request $request){
		$esSesionEmpleado = $request->attributes->has('reloj_empleado');
		[$empresaId, $usuario, $empleado, $zona] = $this->contexto($request, $esSesionEmpleado);
		if (!$esSesionEmpleado && !in_array($usuario->jerarquia_main, self::ROLES_GESTION, true)) {
			abort(403, 'El acceso a Administración requiere un perfil autorizado.');
		}
		$ahora = Carbon::now($zona);
		$asignacion = $empleado
			? $this->relojChecador->jornadaParaFecha($empresaId, $empleado->id, $ahora->toDateString())
			: null;
		$marcaciones = $empleado
			? DB::table('vhum_asistencia_marcaciones')
				->where('empresa', $empresaId)
				->where('empleado_id', $empleado->id)
				->where('fecha_local', $ahora->toDateString())
				->orderBy('marcado_en')
				->get()
				->map(fn($marcacion) => $this->presentarMarcacion($marcacion, $zona))
			: collect();
		$incidencias = $empleado
			? DB::table('vhum_asistencia_incidencias')
				->where('empresa', $empresaId)
				->where('empleado_id', $empleado->id)
				->where('fecha_local', $ahora->toDateString())
				->get()
			: collect();

		$siguiente = null;
		$horario = null;
		if ($empleado && $asignacion) {
			$horario = DB::table('vhum_asistencia_jornada_dias')
				->where('jornada_id', $asignacion->id)
				->where('dia_semana', $ahora->dayOfWeekIso)
				->first();
			if ($horario) {
				try {
					$siguiente = $this->relojChecador->siguienteMarcacion($empresaId, $empleado->id, $ahora)['evento'];
				} catch (\Symfony\Component\HttpKernel\Exception\HttpException $exception) {
					if ($exception->getStatusCode() !== 409) {
						throw $exception;
					}
				}
			}
		}

		return response()->json([
			'status' => 'success',
			'ahora' => $ahora->toIso8601String(),
			'zona_horaria' => $zona,
			'empleado' => [
				'id' => $empleado?->id,
				'nombre' => $empleado
					? $this->nombreEmpleado($empleado->id)
					: ($usuario->nombre_completo ?: 'Administración'),
			],
			'puede_gestionar' => in_array($usuario->jerarquia_main, self::ROLES_GESTION, true),
			'jornada' => $asignacion && $horario ? [
				'id' => $asignacion->id,
				'nombre' => $asignacion->nombre,
				'tolerancia_minutos' => (int) $asignacion->tolerancia_minutos,
				'hora_entrada' => $horario?->hora_entrada,
				'hora_salida' => $horario?->hora_salida,
				'inicio_comida' => $horario?->inicio_comida,
				'fin_comida' => $horario?->fin_comida,
			] : null,
			'marcaciones' => $marcaciones,
			'incidencias' => $incidencias,
			'siguiente_marcacion' => $siguiente,
		]);
	}

	public function marcar(Request $request){
		$datos = $request->validate(['request_token' => ['required', 'uuid']]);
		[$empresaId, $usuario, $empleado, $zona] = $this->contexto($request, true);
		$ahora = Carbon::now($zona);

		$marcacion = DB::transaction(function () use ($empresaId, $usuario, $empleado, $zona, $ahora, $datos) {
			DB::table('vhum_empleados_catalogo')
				->where('id', $empleado->id)
				->lockForUpdate()
				->first();

			$existente = DB::table('vhum_asistencia_marcaciones')
				->where('empresa', $empresaId)
				->where('request_token', $datos['request_token'])
				->first();
			if ($existente) {
				$mismoSolicitante = $usuario->id !== null
					? (int) $existente->registrado_por === (int) $usuario->id
					: (int) $existente->empleado_id === (int) $empleado->id;
				if (!$mismoSolicitante) {
					abort(409, 'La clave de solicitud ya fue utilizada.');
				}

				return $existente;
			}

			$siguiente = $this->relojChecador->siguienteMarcacion($empresaId, $empleado->id, $ahora);
			$tipo = $siguiente['evento'];

			$id = DB::table('vhum_asistencia_marcaciones')->insertGetId([
				'empresa' => $empresaId,
				'empleado_id' => $empleado->id,
				'fecha_local' => $ahora->toDateString(),
				'tipo' => $tipo,
				'marcado_en' => $ahora->copy()->utc()->format('Y-m-d H:i:s'),
				'request_token' => $datos['request_token'],
				'registrado_por' => $usuario->id,
				'es_automatico' => false,
				'created_at' => now(),
				'updated_at' => now(),
			]);

			$dia = $siguiente['dia'];
			$jornada = $siguiente['jornada'];
			if ($tipo === 'ENTRADA') {
				$horaEntrada = Carbon::parse($ahora->toDateString() . ' ' . $dia->hora_entrada, $zona);
				$incidenciaEntrada = $this->relojChecador->clasificarEntrada($horaEntrada, $ahora);
				if ($incidenciaEntrada) {
					$this->relojChecador->guardarIncidencia(
						$empresaId,
						$empleado->id,
						$ahora->toDateString(),
						$incidenciaEntrada['tipo'],
						$incidenciaEntrada['minutos'],
						$usuario->id,
						$incidenciaEntrada['tipo'] === 'FALTA'
					);
				}
			} elseif ($tipo === 'REGRESO_COMIDA' && $dia->fin_comida) {
				$finComida = Carbon::parse($ahora->toDateString() . ' ' . $dia->fin_comida, $zona)
					->addMinutes((int) $jornada->tolerancia_minutos);
				if ($ahora->greaterThan($finComida)) {
					$this->relojChecador->guardarIncidencia(
						$empresaId,
						$empleado->id,
						$ahora->toDateString(),
						'RETARDO_COMIDA',
						(int) $finComida->diffInMinutes($ahora),
						$usuario->id
					);
				}
			} elseif ($tipo === 'SALIDA') {
				$finJornada = Carbon::parse($ahora->toDateString() . ' ' . $dia->hora_salida, $zona);
				if ($ahora->lessThan($finJornada)) {
					$this->relojChecador->guardarIncidencia(
						$empresaId,
						$empleado->id,
						$ahora->toDateString(),
						'SALIDA_ANTICIPADA',
						(int) $ahora->diffInMinutes($finJornada),
						$usuario->id
					);
				}
			}

			return DB::table('vhum_asistencia_marcaciones')->where('id', $id)->first();
		});

		return response()->json([
			'status' => 'success',
			'marcacion' => $this->presentarMarcacion($marcacion, $zona),
		], 201);
	}

	public function historial(Request $request){
		[$empresaId,, $empleado, $zona] = $this->contexto($request, true);
		$fechas = $request->validate([
			'desde' => ['required', 'date_format:Y-m-d'],
			'hasta' => ['required', 'date_format:Y-m-d', 'after_or_equal:desde'],
		]);
		if (Carbon::parse($fechas['desde'])->diffInDays(Carbon::parse($fechas['hasta'])) > 90) {
			abort(422, 'El rango del historial no puede exceder 90 días.');
		}

		$marcaciones = DB::table('vhum_asistencia_marcaciones')
			->where('empresa', $empresaId)
			->where('empleado_id', $empleado->id)
			->whereDate('fecha_local', '>=', $fechas['desde'])
			->whereDate('fecha_local', '<=', $fechas['hasta'])
			->orderByDesc('fecha_local')
			->orderBy('marcado_en')
			->get()
			->map(fn($marcacion) => $this->presentarMarcacion($marcacion, $zona));
		$incidencias = DB::table('vhum_asistencia_incidencias')
			->where('empresa', $empresaId)
			->where('empleado_id', $empleado->id)
			->whereDate('fecha_local', '>=', $fechas['desde'])
			->whereDate('fecha_local', '<=', $fechas['hasta'])
			->orderByDesc('fecha_local')
			->get();

		return response()->json([
			'status' => 'success',
			'marcaciones' => $marcaciones,
			'incidencias' => $incidencias,
		]);
	}

	public function registrarTokenNotificacion(Request $request){
		$datos = $request->validate([
			'token_dispositivo_firebase' => ['required', 'string', 'min:20', 'max:4096'],
		]);
		[$empresaId,, $empleado] = $this->contexto($request, true);

		DB::table('vhum_empleados_catalogo')
			->where('id', $empleado->id)
			->where('empleado_empresa', $empresaId)
			->update([
				'token_dispositivo_firebase' => $datos['token_dispositivo_firebase'],
				'updated_at' => now(),
			]);

		return response()->json(['status' => 'success']);
	}

	public function justificarPropiaIncidencia(Request $request, int $incidenciaId){
		[$empresaId, $usuario, $empleado] = $this->contexto($request, true);
		$datos = $request->validate([
			'justificacion' => ['required', 'string', 'min:5', 'max:2000'],
		]);
		$actualizadas = DB::table('vhum_asistencia_incidencias')
			->where('empresa', $empresaId)
			->where('empleado_id', $empleado->id)
			->where('id', $incidenciaId)
			->where('estado', 'PENDIENTE')
			->whereNull('justificada_por')
			->update([
				'justificacion' => trim($datos['justificacion']),
				'justificada_por' => $usuario->id,
				'justificada_en' => now(),
				'updated_at' => now(),
			]);
		if (!$actualizadas) {
			abort(404, 'La incidencia no existe, ya fue revisada o no pertenece a este trabajador.');
		}

		return response()->json(['status' => 'success']);
	}

	// Configuración de jornadas y reportes para gestión.
	public function jornadas(Request $request){
		[$empresaId] = $this->contexto($request);
		$this->exigirGestion($request);
		$jornadas = DB::table('vhum_asistencia_jornadas')
			->where('empresa', $empresaId)
			->orderBy('nombre')
			->get();
		foreach ($jornadas as $jornada) {
			$jornada->dias = DB::table('vhum_asistencia_jornada_dias')
				->where('jornada_id', $jornada->id)
				->orderBy('dia_semana')
				->get();
		}

		return response()->json(['status' => 'success', 'jornadas' => $jornadas]);
	}

	public function crearJornada(Request $request){
		[$empresaId, $usuario] = $this->contexto($request);
		$this->exigirGestion($request);
		$datos = $request->validate([
			'nombre' => [
				'required',
				'string',
				'max:100',
				Rule::unique('vhum_asistencia_jornadas', 'nombre')->where('empresa', $empresaId),
			],
			'tolerancia_minutos' => ['required', 'integer', 'min:0', 'max:180'],
			'dias' => ['required', 'array', 'min:1', 'max:7'],
			'dias.*.dia_semana' => ['required', 'integer', 'between:1,7', 'distinct'],
			'dias.*.hora_entrada' => ['required', 'date_format:H:i'],
			'dias.*.hora_salida' => ['required', 'date_format:H:i', 'after:dias.*.hora_entrada'],
			'dias.*.inicio_comida' => ['nullable', 'date_format:H:i'],
			'dias.*.fin_comida' => ['nullable', 'date_format:H:i'],
		]);
		foreach ($datos['dias'] as $dia) {
			if ($dia['hora_salida'] <= $dia['hora_entrada']) {
				abort(422, 'La hora de salida debe ser posterior a la hora de entrada.');
			}
			if (($dia['inicio_comida'] ?? null) xor ($dia['fin_comida'] ?? null)) {
				abort(422, 'El horario de comida debe incluir inicio y fin.');
			}
			if (
				!empty($dia['inicio_comida'])
				&& ($dia['inicio_comida'] <= $dia['hora_entrada']
					|| $dia['fin_comida'] <= $dia['inicio_comida']
					|| $dia['hora_salida'] <= $dia['fin_comida'])
			) {
				abort(422, 'El horario de comida debe estar dentro de la jornada.');
			}
		}

		$id = DB::transaction(function () use ($empresaId, $usuario, $datos) {
			$id = DB::table('vhum_asistencia_jornadas')->insertGetId([
				'empresa' => $empresaId,
				'nombre' => trim($datos['nombre']),
				'tolerancia_minutos' => $datos['tolerancia_minutos'],
				'creado_por' => $usuario->id,
				'created_at' => now(),
				'updated_at' => now(),
			]);
			foreach ($datos['dias'] as $dia) {
				DB::table('vhum_asistencia_jornada_dias')->insert([
					'jornada_id' => $id,
					'dia_semana' => $dia['dia_semana'],
					'hora_entrada' => $dia['hora_entrada'],
					'hora_salida' => $dia['hora_salida'],
					'inicio_comida' => $dia['inicio_comida'] ?? null,
					'fin_comida' => $dia['fin_comida'] ?? null,
					'created_at' => now(),
					'updated_at' => now(),
				]);
			}

			return $id;
		});

		return response()->json(['status' => 'success', 'jornada_id' => $id], 201);
	}

	public function asignarJornada(Request $request){
		[$empresaId, $usuario] = $this->contexto($request);
		$this->exigirGestion($request);
		$datos = $request->validate([
			'empleado_id' => ['required', 'integer'],
			'jornada_id' => ['required', 'integer'],
			'vigente_desde' => ['required', 'date_format:Y-m-d'],
			'vigente_hasta' => ['nullable', 'date_format:Y-m-d', 'after_or_equal:vigente_desde'],
		]);

		$empleadoValido = DB::table('vhum_empleados_catalogo')
			->where('id', $datos['empleado_id'])
			->where('empleado_empresa', $empresaId)
			->where('status', true)
			->where('causa_baja', false)
			->exists();
		if (!$empleadoValido || !DB::table('vhum_asistencia_jornadas')
			->where('id', $datos['jornada_id'])
			->where('empresa', $empresaId)
			->where('activa', true)
			->exists()) {
			abort(404, 'No se encontró el trabajador o la jornada activa de esta empresa.');
		}

		DB::transaction(function () use ($empresaId, $usuario, $datos) {
			DB::table('vhum_empleados_catalogo')
				->where('id', $datos['empleado_id'])
				->lockForUpdate()
				->first();

			$periodoFin = $datos['vigente_hasta'] ?? '9999-12-31';
			$asignaciones = DB::table('vhum_asistencia_asignaciones')
				->where('empresa', $empresaId)
				->where('empleado_id', $datos['empleado_id'])
				->whereDate('vigente_desde', '<=', $periodoFin)
				->where(function ($query) use ($datos) {
					$query->whereNull('vigente_hasta')
						->orWhereDate('vigente_hasta', '>=', $datos['vigente_desde']);
				})
				->lockForUpdate()
				->get();

			foreach ($asignaciones as $asignacion) {
				if ($asignacion->vigente_desde >= $datos['vigente_desde']) {
					abort(409, 'El periodo se cruza con una asignacion futura; revisa primero su vigencia.');
				}

				DB::table('vhum_asistencia_asignaciones')
					->where('id', $asignacion->id)
					->update([
						'vigente_hasta' => Carbon::parse($datos['vigente_desde'])->subDay()->toDateString(),
						'updated_at' => now(),
					]);
			}

			DB::table('vhum_asistencia_asignaciones')->insert([
				'empresa' => $empresaId,
				'empleado_id' => $datos['empleado_id'],
				'jornada_id' => $datos['jornada_id'],
				'vigente_desde' => $datos['vigente_desde'],
				'vigente_hasta' => $datos['vigente_hasta'] ?? null,
				'creado_por' => $usuario->id,
				'created_at' => now(),
				'updated_at' => now(),
			]);
		});

		return response()->json(['status' => 'success'], 201);
	}

	public function empleados(Request $request){
		[$empresaId] = $this->contexto($request);
		$this->exigirGestion($request);
		$empleados = DB::table('vhum_empleados_catalogo as empleado')
			->leftJoin('sos_personas as persona', 'persona.id', '=', 'empleado.empleado_name')
			->where('empleado.empleado_empresa', $empresaId)
			->where('empleado.status', true)
			->where('empleado.causa_baja', false)
			->select(
				'empleado.id',
				'persona.nombre as persona_nombre',
				'persona.paterno as persona_paterno',
				'persona.materno as persona_materno'
			)
			->get()
			->map(fn($empleado) => [
				'id' => (int) $empleado->id,
				'nombre_completo' => $this->nombreCompletoPersona(
					$empleado->persona_nombre,
					$empleado->persona_paterno,
					$empleado->persona_materno
				),
			])
			->sortBy('nombre_completo')
			->values();

		return response()->json(['status' => 'success', 'empleados' => $empleados]);
	}

	public function reporte(Request $request){
		[$empresaId,,, $zona] = $this->contexto($request);
		$this->exigirGestion($request);
		$datos = $request->validate(['fecha' => ['required', 'date_format:Y-m-d']]);
		$asignados = DB::table('vhum_asistencia_asignaciones as asignacion')
			->join('vhum_empleados_catalogo as empleado', 'empleado.id', '=', 'asignacion.empleado_id')
			->leftJoin('sos_personas as persona', 'persona.id', '=', 'empleado.empleado_name')
			->join('vhum_asistencia_jornada_dias as jornada_dia', function ($join) use ($datos) {
				$join->on('jornada_dia.jornada_id', '=', 'asignacion.jornada_id')
					->where('jornada_dia.dia_semana', Carbon::parse($datos['fecha'])->dayOfWeekIso);
			})
			->where('asignacion.empresa', $empresaId)
			->where('asignacion.vigente_desde', '<=', $datos['fecha'])
			->where(function ($query) use ($datos) {
				$query->whereNull('asignacion.vigente_hasta')
					->orWhere('asignacion.vigente_hasta', '>=', $datos['fecha']);
			})
			->where('empleado.empleado_empresa', $empresaId)
			->where('empleado.status', true)
			->where('empleado.causa_baja', false)
			->select(
				'empleado.id as empleado_id',
				'asignacion.jornada_id',
				'persona.nombre as persona_nombre',
				'persona.paterno as persona_paterno',
				'persona.materno as persona_materno'
			)
			->get()
			->map(function ($empleado) {
				$empleado->nombre_completo = $this->nombreCompletoPersona(
					$empleado->persona_nombre,
					$empleado->persona_paterno,
					$empleado->persona_materno
				);
				unset($empleado->persona_nombre, $empleado->persona_paterno, $empleado->persona_materno);

				return $empleado;
			});

		$empleadoIds = $asignados->pluck('empleado_id')->unique()->all();
		$marcaciones = DB::table('vhum_asistencia_marcaciones')
			->where('empresa', $empresaId)
			->where('fecha_local', $datos['fecha'])
			->whereIn('empleado_id', $empleadoIds ?: [0])
			->orderBy('marcado_en')
			->get()
			->groupBy('empleado_id');
		$incidencias = DB::table('vhum_asistencia_incidencias')
			->where('empresa', $empresaId)
			->where('fecha_local', $datos['fecha'])
			->whereIn('empleado_id', $empleadoIds ?: [0])
			->get()
			->groupBy('empleado_id');
		$solicitudesAprobadas = DB::table('vhum_asistencia_solicitudes')
			->where('empresa', $empresaId)
			->where('estado', 'APROBADA')
			->whereDate('fecha_desde', '<=', $datos['fecha'])
			->whereDate('fecha_hasta', '>=', $datos['fecha'])
			->whereIn('empleado_id', $empleadoIds ?: [0])
			->get()
			->groupBy('empleado_id');

		$reporte = $asignados->map(function ($empleado) use ($marcaciones, $incidencias, $solicitudesAprobadas, $datos, $zona) {
			$eventos = ($marcaciones->get($empleado->empleado_id) ?? collect())
				->map(fn($marcacion) => $this->presentarMarcacion($marcacion, $zona));
			$incidenciasEmpleado = $incidencias->get($empleado->empleado_id) ?? collect();
			$faltante = $incidenciasEmpleado->contains('tipo', 'FALTA')
				|| (Carbon::parse($datos['fecha'], $zona)->lt(Carbon::today($zona))
					&& !$eventos->contains('tipo', 'ENTRADA'));
			$ausenciaAutorizada = !$eventos->contains('tipo', 'ENTRADA')
				&& ($solicitudesAprobadas->get($empleado->empleado_id) ?? collect())
				->contains(fn($solicitud) => $solicitud->tipo === 'VACACIONES'
					|| ($solicitud->tipo === 'PERMISO' && !$solicitud->hora_inicio && !$solicitud->hora_fin));

			return [
				'empleado_id' => $empleado->empleado_id,
				'nombre' => $empleado->nombre_completo ?: 'Empleado #' . $empleado->empleado_id,
				'estado' => $ausenciaAutorizada ? 'AUSENCIA_AUTORIZADA' : ($faltante ? 'FALTA' : ($eventos->contains('tipo', 'SALIDA') ? 'COMPLETA' : ($eventos->isEmpty() ? 'PENDIENTE' : 'EN_CURSO'))),
				'marcaciones' => $eventos,
				'incidencias' => $incidenciasEmpleado,
			];
		});

		return response()->json(['status' => 'success', 'fecha' => $datos['fecha'], 'asistencias' => $reporte]);
	}

	// Solicitudes del trabajador.
	public function solicitudesPropias(Request $request){
		[$empresaId,, $empleado] = $this->contexto($request, true);
		$solicitudes = DB::table('vhum_asistencia_solicitudes')
			->where('empresa', $empresaId)
			->where('empleado_id', $empleado->id)
			->orderByDesc('created_at')
			->limit(100)
			->get();

		return response()->json(['status' => 'success', 'solicitudes' => $solicitudes]);
	}

	public function crearSolicitud(Request $request){
		[$empresaId, $usuario, $empleado, $zona] = $this->contexto($request, true);
		$datos = $request->validate([
			'tipo' => ['required', Rule::in(['VACACIONES', 'PERMISO', 'CITA_MEDICA'])],
			'fecha_desde' => ['required', 'date_format:Y-m-d'],
			'fecha_hasta' => ['required', 'date_format:Y-m-d', 'after_or_equal:fecha_desde'],
			'hora_inicio' => ['nullable', 'required_if:tipo,CITA_MEDICA', 'date_format:H:i'],
			'hora_fin' => ['nullable', 'required_if:tipo,CITA_MEDICA', 'date_format:H:i'],
			'detalle' => ['nullable', 'required_if:tipo,PERMISO', 'string', 'min:3', 'max:1000'],
			'nota' => ['nullable', 'string', 'max:1000'],
			'archivos' => ['sometimes', 'array', 'max:5'],
			'archivos.*' => ['file', 'mimes:pdf,jpg,jpeg,png', 'max:10240'],
		]);
		if (Carbon::parse($datos['fecha_desde'], $zona)->lt(Carbon::today($zona))) {
			abort(422, 'Las solicitudes deben iniciar hoy o en una fecha futura.');
		}
		if (($datos['hora_inicio'] ?? null) xor ($datos['hora_fin'] ?? null)) {
			abort(422, 'Indica tanto la hora de inicio como la de fin.');
		}
		if (
			$datos['tipo'] === 'VACACIONES'
			&& (!empty($datos['hora_inicio']) || !empty($datos['hora_fin']))
		) {
			abort(422, 'Las solicitudes de vacaciones se registran por fechas completas.');
		}
		if (
			$datos['tipo'] === 'CITA_MEDICA'
			&& ($datos['fecha_desde'] !== $datos['fecha_hasta']
				|| $datos['hora_fin'] <= $datos['hora_inicio'])
		) {
			abort(422, 'La cita debe ser de un solo día y la hora final posterior a la inicial.');
		}
		if (
			$datos['tipo'] === 'PERMISO'
			&& !empty($datos['hora_inicio'])
			&& ($datos['fecha_desde'] !== $datos['fecha_hasta']
				|| $datos['hora_fin'] <= $datos['hora_inicio'])
		) {
			abort(422, 'Un permiso por horas debe ser de un solo día y tener un rango horario válido.');
		}
		if ($datos['tipo'] === 'PERMISO' && strlen(trim($datos['detalle'] ?? '')) < 3) {
			abort(422, 'Describe brevemente el motivo del permiso.');
		}

		$rutasGuardadas = [];
		try {
			[$id, $evidenciaIds] = DB::transaction(function () use (
				$empresaId,
				$usuario,
				$empleado,
				$datos,
				&$rutasGuardadas
			) {
				DB::table('vhum_empleados_catalogo')
					->where('id', $empleado->id)
					->lockForUpdate()
					->first();

				$solicitudesActivas = DB::table('vhum_asistencia_solicitudes')
					->where('empresa', $empresaId)
					->where('empleado_id', $empleado->id)
					->whereIn('estado', ['PENDIENTE', 'APROBADA'])
					->whereDate('fecha_desde', '<=', $datos['fecha_hasta'])
					->whereDate('fecha_hasta', '>=', $datos['fecha_desde'])
					->get();

				foreach ($solicitudesActivas as $existente) {
					if ($datos['tipo'] === 'VACACIONES' && $existente->tipo === 'VACACIONES') {
						abort(409, 'Ya existe una solicitud pendiente o aprobada que se cruza con esas vacaciones.');
					}
					if (
						$datos['tipo'] === 'CITA_MEDICA'
						&& $existente->tipo === 'CITA_MEDICA'
						&& $existente->fecha_desde === $datos['fecha_desde']
						&& $existente->hora_inicio < $datos['hora_fin']
						&& $existente->hora_fin > $datos['hora_inicio']
					) {
						abort(409, 'Ya existe una cita médica pendiente o aprobada en ese horario.');
					}
				}

				$solicitudId = DB::table('vhum_asistencia_solicitudes')->insertGetId([
					'empresa' => $empresaId,
					'empleado_id' => $empleado->id,
					'tipo' => $datos['tipo'],
					'fecha_desde' => $datos['fecha_desde'],
					'fecha_hasta' => $datos['fecha_hasta'],
					'hora_inicio' => $datos['hora_inicio'] ?? null,
					'hora_fin' => $datos['hora_fin'] ?? null,
					'detalle' => isset($datos['detalle']) ? trim($datos['detalle']) : null,
					'estado' => 'PENDIENTE',
					'creado_por' => $usuario->id,
					'created_at' => now(),
					'updated_at' => now(),
				]);
				$evidenciaIds = $this->guardarArchivosEvidencia(
					$empresaId,
					$empleado->id,
					$solicitudId,
					null,
					$datos['archivos'] ?? [],
					$datos['nota'] ?? null,
					$rutasGuardadas
				);

				return [$solicitudId, $evidenciaIds];
			});
		} catch (\Throwable $error) {
			Storage::disk('local')->delete($rutasGuardadas);
			throw $error;
		}

		return response()->json([
			'status' => 'success',
			'solicitud_id' => $id,
			'evidencia_ids' => $evidenciaIds,
		], 201);
	}

	public function cancelarSolicitud(Request $request, int $solicitudId){
		[$empresaId, $usuario, $empleado] = $this->contexto($request, true);
		$actualizadas = DB::table('vhum_asistencia_solicitudes')
			->where('empresa', $empresaId)
			->where('empleado_id', $empleado->id)
			->where('id', $solicitudId)
			->where('estado', 'PENDIENTE')
			->update([
				'estado' => 'CANCELADA',
				'cancelado_por' => $usuario->id,
				'cancelado_en' => now(),
				'updated_at' => now(),
			]);
		if (!$actualizadas) {
			abort(404, 'La solicitud no existe, ya fue revisada o no pertenece a este trabajador.');
		}

		return response()->json(['status' => 'success']);
	}

	// Evidencias y revisión administrativa.
	public function subirEvidenciasSolicitud(Request $request, int $solicitudId){
		[$empresaId,, $empleado] = $this->contexto($request, true);
		$datos = $this->validarCargaEvidencia($request);
		$solicitud = DB::table('vhum_asistencia_solicitudes')
			->where('empresa', $empresaId)
			->where('empleado_id', $empleado->id)
			->where('id', $solicitudId)
			->whereIn('estado', ['PENDIENTE', 'APROBADA'])
			->first();
		if (!$solicitud) {
			abort(404, 'La solicitud no existe o ya no admite evidencias.');
		}

		$rutasGuardadas = [];
		try {
			$evidenciaIds = DB::transaction(function () use ($empresaId, $empleado, $solicitudId, $datos, &$rutasGuardadas) {
				return $this->guardarArchivosEvidencia(
					$empresaId,
					$empleado->id,
					$solicitudId,
					null,
					$datos['archivos'],
					$datos['nota'] ?? null,
					$rutasGuardadas
				);
			});
		} catch (\Throwable $error) {
			Storage::disk('local')->delete($rutasGuardadas);
			throw $error;
		}

		return response()->json(['status' => 'success', 'evidencia_ids' => $evidenciaIds], 201);
	}

	public function subirEvidenciasIncidencia(Request $request, int $incidenciaId){
		[$empresaId,, $empleado] = $this->contexto($request, true);
		$datos = $this->validarCargaEvidencia($request);
		$incidencia = DB::table('vhum_asistencia_incidencias')
			->where('empresa', $empresaId)
			->where('empleado_id', $empleado->id)
			->where('id', $incidenciaId)
			->where('estado', 'PENDIENTE')
			->first();
		if (!$incidencia) {
			abort(404, 'La incidencia no existe o ya fue revisada.');
		}

		$rutasGuardadas = [];
		try {
			$evidenciaIds = DB::transaction(function () use ($empresaId, $empleado, $incidenciaId, $datos, &$rutasGuardadas) {
				return $this->guardarArchivosEvidencia(
					$empresaId,
					$empleado->id,
					null,
					$incidenciaId,
					$datos['archivos'],
					$datos['nota'] ?? null,
					$rutasGuardadas
				);
			});
		} catch (\Throwable $error) {
			Storage::disk('local')->delete($rutasGuardadas);
			throw $error;
		}

		return response()->json(['status' => 'success', 'evidencia_ids' => $evidenciaIds], 201);
	}

	public function evidenciasPropias(Request $request){
		[$empresaId,, $empleado] = $this->contexto($request, true);
		$evidencias = $this->consultaEvidencias()
			->where('evidencia.empresa', $empresaId)
			->where('empleado.empleado_empresa', $empresaId)
			->where('evidencia.empleado_id', $empleado->id)
			->orderByDesc('evidencia.created_at')
			->limit(200)
			->get()
			->map(fn($evidencia) => $this->agregarNombreEmpleado($evidencia));

		return response()->json(['status' => 'success', 'evidencias' => $evidencias]);
	}

	public function evidenciasGestion(Request $request){
		[$empresaId] = $this->contexto($request);
		$this->exigirGestion($request);
		$datos = $request->validate([
			'estado' => ['nullable', Rule::in(['PENDIENTE', 'APROBADA', 'RECHAZADA'])],
		]);
		$evidencias = $this->consultaEvidencias()
			->where('evidencia.empresa', $empresaId)
			->where('empleado.empleado_empresa', $empresaId)
			->when($datos['estado'] ?? 'PENDIENTE', fn($query, $estado) => $query->where('evidencia.estado', $estado))
			->orderBy('evidencia.created_at')
			->limit(200)
			->get()
			->map(fn($evidencia) => $this->agregarNombreEmpleado($evidencia));

		return response()->json(['status' => 'success', 'evidencias' => $evidencias]);
	}

	public function descargarEvidenciaPropia(Request $request, int $evidenciaId){
		[$empresaId,, $empleado] = $this->contexto($request, true);
		$evidencia = DB::table('vhum_asistencia_evidencias')
			->where('empresa', $empresaId)
			->where('empleado_id', $empleado->id)
			->where('id', $evidenciaId)
			->first();
		if (!$evidencia) {
			abort(404, 'No se encontró la evidencia.');
		}

		return $this->descargarArchivoEvidencia($evidencia);
	}

	public function descargarEvidenciaGestion(Request $request, int $evidenciaId){
		[$empresaId] = $this->contexto($request);
		$this->exigirGestion($request);
		$evidencia = DB::table('vhum_asistencia_evidencias as evidencia')
			->join('vhum_empleados_catalogo as empleado', 'empleado.id', '=', 'evidencia.empleado_id')
			->select('evidencia.*')
			->where('evidencia.empresa', $empresaId)
			->where('empleado.empleado_empresa', $empresaId)
			->where('evidencia.id', $evidenciaId)
			->first();
		if (!$evidencia) {
			abort(404, 'No se encontró la evidencia.');
		}

		return $this->descargarArchivoEvidencia($evidencia);
	}

	public function resolverEvidencia(Request $request, int $evidenciaId){
		[$empresaId, $usuario] = $this->contexto($request);
		$this->exigirGestion($request);
		$datos = $request->validate([
			'estado' => ['required', Rule::in(['APROBADA', 'RECHAZADA'])],
			'resolucion' => ['nullable', 'required_if:estado,RECHAZADA', 'string', 'min:3', 'max:1000'],
		]);
		$actualizadas = DB::transaction(function () use ($empresaId, $usuario, $evidenciaId, $datos) {
			$evidencia = DB::table('vhum_asistencia_evidencias as evidencia')
				->join('vhum_empleados_catalogo as empleado', 'empleado.id', '=', 'evidencia.empleado_id')
				->select('evidencia.*')
				->where('evidencia.empresa', $empresaId)
				->where('empleado.empleado_empresa', $empresaId)
				->where('evidencia.id', $evidenciaId)
				->where('evidencia.estado', 'PENDIENTE')
				->lockForUpdate()
				->first();
			if (!$evidencia) {
				return 0;
			}
			$actualizadas = DB::table('vhum_asistencia_evidencias')
				->where('empresa', $empresaId)
				->where('id', $evidenciaId)
				->where('estado', 'PENDIENTE')
				->update([
					'estado' => $datos['estado'],
					'resolucion' => isset($datos['resolucion']) ? trim($datos['resolucion']) : null,
					'revisado_por' => $usuario->id,
					'revisado_en' => now(),
					'updated_at' => now(),
				]);
			return $actualizadas;
		});
		if (!$actualizadas) {
			abort(404, 'La evidencia no existe, pertenece a otra empresa o ya fue revisada.');
		}

		return response()->json(['status' => 'success']);
	}

	public function solicitudesGestion(Request $request){
		[$empresaId] = $this->contexto($request);
		$this->exigirGestion($request);
		$datos = $request->validate([
			'estado' => ['nullable', Rule::in(['PENDIENTE', 'APROBADA', 'RECHAZADA', 'CANCELADA'])],
		]);
		$solicitudes = DB::table('vhum_asistencia_solicitudes as solicitud')
			->join('vhum_empleados_catalogo as empleado', 'empleado.id', '=', 'solicitud.empleado_id')
			->leftJoin('sos_personas as persona', 'persona.id', '=', 'empleado.empleado_name')
			->where('solicitud.empresa', $empresaId)
			->where('empleado.empleado_empresa', $empresaId)
			->when($datos['estado'] ?? 'PENDIENTE', fn($query, $estado) => $query->where('solicitud.estado', $estado))
			->select(
				'solicitud.*',
				'persona.nombre as persona_nombre',
				'persona.paterno as persona_paterno',
				'persona.materno as persona_materno'
			)
			->orderBy('solicitud.fecha_desde')
			->orderBy('solicitud.created_at')
			->limit(200)
			->get()
			->map(function ($solicitud) {
				$solicitud->nombre_completo = $this->nombreCompletoPersona(
					$solicitud->persona_nombre,
					$solicitud->persona_paterno,
					$solicitud->persona_materno
				);
				unset($solicitud->persona_nombre, $solicitud->persona_paterno, $solicitud->persona_materno);

				return $solicitud;
			});

		return response()->json(['status' => 'success', 'solicitudes' => $solicitudes]);
	}

	public function resolverSolicitud(Request $request, int $solicitudId){
		[$empresaId, $usuario] = $this->contexto($request);
		$this->exigirGestion($request);
		$datos = $request->validate([
			'estado' => ['required', Rule::in(['APROBADA', 'RECHAZADA'])],
			'resolucion' => ['nullable', 'required_if:estado,RECHAZADA', 'string', 'min:3', 'max:1000'],
		]);
		$actualizadas = DB::transaction(function () use ($empresaId, $usuario, $solicitudId, $datos) {
			$solicitud = DB::table('vhum_asistencia_solicitudes')
				->where('empresa', $empresaId)
				->where('id', $solicitudId)
				->where('estado', 'PENDIENTE')
				->lockForUpdate()
				->first();
			if (!$solicitud) {
				return 0;
			}
			if ((int) $solicitud->creado_por === (int) $usuario->id) {
				abort(403, 'No puedes revisar tu propia solicitud.');
			}

			return DB::table('vhum_asistencia_solicitudes')
				->where('empresa', $empresaId)
				->where('id', $solicitudId)
				->where('estado', 'PENDIENTE')
				->update([
					'estado' => $datos['estado'],
					'resolucion' => isset($datos['resolucion']) ? trim($datos['resolucion']) : null,
					'revisado_por' => $usuario->id,
					'revisado_en' => now(),
					'updated_at' => now(),
				]);
		});
		if (!$actualizadas) {
			abort(404, 'La solicitud no existe, pertenece a otra empresa o ya fue revisada.');
		}

		return response()->json(['status' => 'success']);
	}

	public function justificarIncidencia(Request $request, int $incidenciaId){
		[$empresaId, $usuario] = $this->contexto($request);
		$this->exigirGestion($request);
		$datos = $request->validate([
			'estado' => ['required', Rule::in(['JUSTIFICADA', 'NO_JUSTIFICADA'])],
			'justificacion' => ['nullable', 'string', 'max:2000'],
			'resolucion' => ['required', 'string', 'max:2000'],
		]);
		$actualizadas = DB::table('vhum_asistencia_incidencias')
			->where('empresa', $empresaId)
			->where('id', $incidenciaId)
			->where('estado', 'PENDIENTE')
			->update([
				'estado' => $datos['estado'],
				'justificacion' => $datos['justificacion'] ?? null,
				'resolucion' => $datos['resolucion'],
				'resuelta_por' => $usuario->id,
				'resuelta_en' => now(),
				'updated_at' => now(),
			]);
		if (!$actualizadas) {
			abort(404, 'La incidencia no existe, pertenece a otra empresa o ya fue resuelta.');
		}

		return response()->json(['status' => 'success']);
	}

	// Consultas y utilidades compartidas por los endpoints anteriores.
	private function validarCargaEvidencia(Request $request): array{
		return $request->validate([
			'archivos' => ['required', 'array', 'min:1', 'max:5'],
			'archivos.*' => ['required', 'file', 'mimes:pdf,jpg,jpeg,png', 'max:10240'],
			'nota' => ['nullable', 'string', 'max:1000'],
		]);
	}

	private function guardarArchivosEvidencia(
		int $empresaId,
		int $empleadoId,
		?int $solicitudId,
		?int $incidenciaId,
		array $archivos,
		?string $nota,
		array &$rutasGuardadas
	): array {
		$evidenciaIds = [];
		foreach ($archivos as $archivo) {
			$ruta = $archivo->store("reloj-evidencias/{$empresaId}/{$empleadoId}", 'local');
			if (!is_string($ruta) || $ruta === '') {
				throw new \RuntimeException('No se pudo guardar un archivo de evidencia.');
			}
			$rutasGuardadas[] = $ruta;

			$mimeType = $archivo->getMimeType();
			if (!is_string($mimeType) || $mimeType === '') {
				throw new \RuntimeException('No se pudo determinar el tipo del archivo de evidencia.');
			}
			$nombreOriginal = basename(str_replace('\\', '/', $archivo->getClientOriginalName()));
			$nombreOriginal = preg_replace('/[\x00-\x1F\x7F]/u', '_', $nombreOriginal) ?: 'evidencia';

			$evidenciaIds[] = DB::table('vhum_asistencia_evidencias')->insertGetId([
				'empresa' => $empresaId,
				'empleado_id' => $empleadoId,
				'solicitud_id' => $solicitudId,
				'incidencia_id' => $incidenciaId,
				'archivo_original' => mb_substr($nombreOriginal, 0, 255),
				'ruta_archivo' => $ruta,
				'mime_type' => $mimeType,
				'tamano_bytes' => $archivo->getSize(),
				'nota' => $nota !== null && trim($nota) !== '' ? trim($nota) : null,
				'estado' => 'PENDIENTE',
				'created_at' => now(),
				'updated_at' => now(),
			]);
		}

		return $evidenciaIds;
	}

	private function consultaEvidencias(){
		return DB::table('vhum_asistencia_evidencias as evidencia')
			->leftJoin('vhum_asistencia_solicitudes as solicitud', 'solicitud.id', '=', 'evidencia.solicitud_id')
			->leftJoin('vhum_asistencia_incidencias as incidencia', 'incidencia.id', '=', 'evidencia.incidencia_id')
			->leftJoin('vhum_empleados_catalogo as empleado', 'empleado.id', '=', 'evidencia.empleado_id')
			->leftJoin('sos_personas as persona', 'persona.id', '=', 'empleado.empleado_name')
			->select([
				'evidencia.id',
				'evidencia.empleado_id',
				'evidencia.solicitud_id',
				'evidencia.incidencia_id',
				DB::raw("CASE WHEN evidencia.solicitud_id IS NOT NULL THEN 'SOLICITUD' ELSE 'INCIDENCIA' END as tipo_destino"),
				DB::raw('COALESCE(solicitud.fecha_desde, incidencia.fecha_local) as fecha_referencia'),
				DB::raw('COALESCE(solicitud.tipo, incidencia.tipo) as tipo_referencia'),
				'evidencia.archivo_original as nombre_archivo',
				'evidencia.mime_type',
				'evidencia.tamano_bytes',
				'evidencia.nota',
				'evidencia.estado',
				'evidencia.resolucion',
				'evidencia.created_at',
				'persona.nombre as persona_nombre',
				'persona.paterno as persona_paterno',
				'persona.materno as persona_materno',
			]);
	}

	private function nombreEmpleado(int $empleadoId): string{
		$persona = DB::table('vhum_empleados_catalogo as empleado')
			->leftJoin('sos_personas as persona', 'persona.id', '=', 'empleado.empleado_name')
			->where('empleado.id', $empleadoId)
			->first([
				'persona.nombre',
				'persona.paterno',
				'persona.materno',
			]);
		$nombre = $persona
			? $this->nombreCompletoPersona($persona->nombre, $persona->paterno, $persona->materno)
			: '';

		return $nombre !== '' ? $nombre : 'Empleado #' . $empleadoId;
	}

	private function nombreCompletoPersona(?string $nombre, ?string $paterno, ?string $materno): string{
		$partes = [];
		foreach ([$paterno, $materno, $nombre] as $valor) {
			if ($valor === null || trim($valor) === '') {
				continue;
			}
			$descifrado = JwtAuth::desencriptar($valor);
			if (is_string($descifrado) && trim($descifrado) !== '') {
				$partes[] = trim($descifrado);
			}
		}

		return trim(implode(' ', $partes));
	}

	private function agregarNombreEmpleado(object $registro): object{
		$registro->nombre_completo = $this->nombreCompletoPersona(
			$registro->persona_nombre ?? null,
			$registro->persona_paterno ?? null,
			$registro->persona_materno ?? null
		);
		if ($registro->nombre_completo === '') {
			$registro->nombre_completo = 'Empleado #' . $registro->empleado_id;
		}
		unset($registro->persona_nombre, $registro->persona_paterno, $registro->persona_materno);

		return $registro;
	}

	private function descargarArchivoEvidencia(object $evidencia){
		$storage = Storage::disk('local');
		if (!$storage->exists($evidencia->ruta_archivo)) {
			abort(404, 'El archivo de evidencia ya no está disponible.');
		}

		return $storage->download($evidencia->ruta_archivo, $evidencia->archivo_original, [
			'Content-Type' => $evidencia->mime_type,
			'X-Content-Type-Options' => 'nosniff',
		]);
	}

	private function contexto(Request $request, bool $requiereEmpleado = false): array{
		$relojEmpleado = $request->attributes->get('reloj_empleado');
		if ($relojEmpleado) {
			if (!$requiereEmpleado) {
				abort(403, 'Esta sesión solo permite operaciones propias del trabajador.');
			}

			$empresaId = (int) $relojEmpleado->empresa_id;
			$empresa = DB::table('main_empresas')->where('id', $empresaId)->first();
			if (!$empresa) {
				abort(403, 'La empresa seleccionada ya no está disponible.');
			}
			$empleado = DB::table('vhum_empleados_catalogo')
				->where('id', (int) $relojEmpleado->id)
				->where('empleado_empresa', $empresaId)
				->where('status', true)
				->where('causa_baja', false)
				->first();
			if (!$empleado) {
				abort(403, 'El trabajador no está activo en la empresa seleccionada.');
			}
			$zona = $empresa->zona_horaria ?: config('app.timezone');
			try {
				new DateTimeZone($zona);
			} catch (\Throwable) {
				abort(422, 'Configura una zona horaria IANA válida en la empresa.');
			}
			return [$empresaId, (object) [
				'id' => null,
				'nombre_completo' => null,
				'jerarquia_main' => null,
			], $empleado, $zona];
		}

		$contexto = $request->attributes->get('malchut_ctx');
		$autenticacion = $request->attributes->get('user_auth');
		if (!$contexto || !$autenticacion || empty($contexto->empresa_id) || empty($autenticacion->user_id)) {
			abort(401, 'No se pudo validar el contexto de empresa y usuario.');
		}

		$usuarioAutenticado = $autenticacion->herald_royal ?? null;
		$usuario = (object) [
			'id' => (int) $autenticacion->user_id,
			'nombre_completo' => $usuarioAutenticado->nombre_completo ?? 'Administración',
			'jerarquia_main' => $usuarioAutenticado->jerarquia_main ?? null,
		];

		$empresaId = (int) $contexto->empresa_id;
		$empresa = DB::table('main_empresas')->where('id', $empresaId)->first();
		if (!$empresa) {
			abort(403, 'La empresa seleccionada ya no está disponible.');
		}
		$zona = $empresa->zona_horaria ?: config('app.timezone');
		try {
			new DateTimeZone($zona);
		} catch (\Throwable $exception) {
			abort(422, 'Configura una zona horaria IANA válida en la empresa.');
		}

		$empleado = null;
		if ($requiereEmpleado) {
			abort(403, 'Esta operación requiere autenticación directa del trabajador.');
		}

		return [$empresaId, $usuario, $empleado, $zona];
	}

	private function exigirGestion(Request $request): void{
		$usuario = $request->attributes->get('user_auth');
		$jerarquia = $usuario?->herald_royal?->jerarquia_main;
		if (!in_array($jerarquia, self::ROLES_GESTION, true)) {
			abort(403, 'Se requiere perfil de supervisión o administración para esta operación.');
		}
	}

	private function presentarMarcacion(object $marcacion, string $zona): array{
		return [
			'id' => $marcacion->id,
			'fecha' => $marcacion->fecha_local,
			'tipo' => $marcacion->tipo,
			'marcado_en' => Carbon::parse($marcacion->marcado_en, 'UTC')->setTimezone($zona)->toIso8601String(),
			'hora_local' => Carbon::parse($marcacion->marcado_en, 'UTC')->setTimezone($zona)->format('H:i'),
		];
	}
}
