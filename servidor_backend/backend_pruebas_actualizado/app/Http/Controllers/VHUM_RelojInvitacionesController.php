<?php

namespace App\Http\Controllers;

use App\Services\PermisosService;
use App\Services\RelojInvitaciones;
use Illuminate\Http\Request;
use Illuminate\Validation\Rule;

class VHUM_RelojInvitacionesController extends Controller{
	public function __construct(
		private RelojInvitaciones $relojInvitaciones,
		private PermisosService $permisosService
	) {}

	// Acciones administrativas: requieren sesión y permiso institucional.
	public function invitar(Request $request){
		$datos = $request->validate([
			'empleado_token' => ['required', 'string', 'max:255'],
			'canal' => ['sometimes', Rule::in(['EMAIL'])],
		]);
		[$empresaId, $usuarioId] = $this->contextoAutenticado($request);
		$this->autorizarInvitacion($usuarioId, $empresaId);

		$invitacionId = $this->relojInvitaciones->invitar($empresaId, $usuarioId, $datos['empleado_token']);

		$dataMensaje = [
			'status' => 'success',
			'message' => 'Invitación enviada.',
			'invitacion_id' => $invitacionId,
		];

		return response()->json($dataMensaje, 202);
	}

	public function reenviar(Request $request, int $id){
		[$empresaId, $usuarioId] = $this->contextoAutenticado($request);
		$this->autorizarInvitacion($usuarioId, $empresaId);
		$invitacionId = $this->relojInvitaciones->reenviar($id, $empresaId, $usuarioId);

		$dataMensaje = [
			'status' => 'success',
			'message' => 'Invitación reenviada.',
			'invitacion_id' => $invitacionId,
		];

		return response()->json($dataMensaje, 202);
	}

	public function revocar(Request $request, int $id){
		[$empresaId, $usuarioId] = $this->contextoAutenticado($request);
		$this->autorizarInvitacion($usuarioId, $empresaId);
		$this->relojInvitaciones->revocar($id, $empresaId);

		$dataMensaje = [
			'status' => 'success',
			'message' => 'Invitación revocada.',
		];

		return response()->json($dataMensaje);
	}

	// Validación pública de la invitación e inicio del registro del trabajador.
	public function validar(Request $request){
		$datos = $request->validate([
			'token' => ['required', 'string', 'size:64', 'regex:/\A[a-f0-9]{64}\z/'],
		]);

		$dataMensaje = [
			'status' => 'success',
			'data' => $this->relojInvitaciones->validarToken($datos['token']),
		];

		return response()->json($dataMensaje);
	}

	public function iniciarRegistro(Request $request){
		$datos = $request->validate([
			'token' => ['required', 'string', 'size:64', 'regex:/\A[a-f0-9]{64}\z/'],
		]);

		$dataMensaje = [
			'status' => 'success',
			'registration_grant' => $this->relojInvitaciones->iniciarRegistro($datos['token']),
		];

		return response()->json($dataMensaje);
	}

	private function contextoAutenticado(Request $request): array{
		$contexto = $request->attributes->get('malchut_ctx');
		$autenticacion = $request->attributes->get('user_auth');

		if (!$contexto || !$autenticacion || empty($contexto->empresa_id) || empty($autenticacion->user_id)) {
			abort(401, 'No se pudo validar el contexto de empresa y usuario.');
		}

		return [(int) $contexto->empresa_id, (int) $autenticacion->user_id];
	}

	private function autorizarInvitacion(int $usuarioId, int $empresaId): void{
		$tokenModulo = config('modulos.tokens.valor_humano');
		if (!is_string($tokenModulo) || $tokenModulo === '') {
			abort(403, 'No está configurado el permiso de Valor Humano.');
		}

		abort_unless(
			$this->permisosService->puede($usuarioId, $empresaId, $tokenModulo, 'crear'),
			403,
			'No tienes permiso para invitar trabajadores al reloj checador.'
		);
	}
}
