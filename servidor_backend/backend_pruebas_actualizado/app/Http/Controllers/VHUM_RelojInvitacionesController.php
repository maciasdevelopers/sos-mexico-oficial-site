<?php

namespace App\Http\Controllers;

use App\Services\PermisosService;
use App\Services\RelojInvitaciones;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;
use Illuminate\Validation\Rule;

class VHUM_RelojInvitacionesController extends Controller
{
    public function __construct(
        private RelojInvitaciones $relojInvitaciones,
        private PermisosService $permisosService
    ) {
    }

    public function invitar(Request $request)
    {
        $datos = $request->validate([
            'empleado_token' => ['required', 'string', 'max:255'],
            'canal' => ['sometimes', Rule::in(['EMAIL'])],
        ]);
        [$empresaId, $usuarioId] = $this->contextoAutenticado($request);
        $this->autorizarInvitacion($usuarioId, $empresaId);

        $invitacionId = $this->relojInvitaciones->invitar($empresaId, $usuarioId, $datos['empleado_token']);

        return response()->json([
            'status' => 'success',
            'message' => 'Invitación enviada.',
            'invitacion_id' => $invitacionId,
        ], 202);
    }

    public function reenviar(Request $request, int $id)
    {
        [$empresaId, $usuarioId] = $this->contextoAutenticado($request);
        $this->autorizarInvitacion($usuarioId, $empresaId);
        $invitacionId = $this->relojInvitaciones->reenviar($id, $empresaId, $usuarioId);

        return response()->json([
            'status' => 'success',
            'message' => 'Invitación reenviada.',
            'invitacion_id' => $invitacionId,
        ], 202);
    }

    public function revocar(Request $request, int $id)
    {
        [$empresaId, $usuarioId] = $this->contextoAutenticado($request);
        $this->autorizarInvitacion($usuarioId, $empresaId);
        $this->relojInvitaciones->revocar($id, $empresaId);

        return response()->json([
            'status' => 'success',
            'message' => 'Invitación revocada.',
        ]);
    }

    public function validar(Request $request)
    {
        $datos = $request->validate([
            'token' => ['required', 'string', 'size:64', 'regex:/\A[a-f0-9]{64}\z/'],
        ]);

        return response()->json([
            'status' => 'success',
            'data' => $this->relojInvitaciones->validarToken($datos['token']),
        ]);
    }

    public function iniciarRegistro(Request $request)
    {
        $datos = $request->validate([
            'token' => ['required', 'string', 'size:64', 'regex:/\A[a-f0-9]{64}\z/'],
        ]);

        return response()->json([
            'status' => 'success',
            'registration_grant' => $this->relojInvitaciones->iniciarRegistro($datos['token']),
        ]);
    }

    private function contextoAutenticado(Request $request): array
    {
        $contexto = $request->attributes->get('malchut_ctx');
        $autenticacion = $request->attributes->get('user_auth');

        if (!$contexto || !$autenticacion || empty($contexto->empresa_id) || empty($autenticacion->keter_davidic)) {
            abort(401, 'No se pudo validar el contexto de empresa y usuario.');
        }

        $usuario = DB::table('teci_usuarios_catalogo')
            ->where('usuario_token', $autenticacion->keter_davidic)
            ->first(['id']);

        abort_unless($usuario, 401, 'No se encontró el usuario autenticado.');

        return [(int) $contexto->empresa_id, (int) $usuario->id];
    }

    private function autorizarInvitacion(int $usuarioId, int $empresaId): void
    {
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
