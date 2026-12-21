<?php

namespace App\Http\Controllers;

use App\Services\PermisosService;
use App\Services\RelojPasskeys;
use Illuminate\Http\Request;

class VHUM_RelojPasskeysController extends Controller
{
    public function __construct(
        private RelojPasskeys $relojPasskeys,
        private PermisosService $permisosService
    ) {
    }

    public function opcionesRegistro(Request $request)
    {
        $datos = $request->validate([
            'registration_grant' => ['required', 'string', 'size:64', 'regex:/\A[a-f0-9]{64}\z/'],
        ]);

        return response()->json([
            'status' => 'success',
            'options' => $this->relojPasskeys->opcionesRegistro($datos['registration_grant']),
        ])->header('Cache-Control', 'no-store');
    }

    public function verificarRegistro(Request $request)
    {
        $datos = $request->validate([
            'registration_grant' => ['required', 'string', 'size:64', 'regex:/\A[a-f0-9]{64}\z/'],
            'attestation' => ['required', 'array'],
            'attestation.id' => ['required', 'string', 'max:2048'],
            'attestation.rawId' => ['required', 'string', 'max:2048'],
            'attestation.type' => ['required', 'in:public-key'],
            'attestation.response' => ['required', 'array'],
            'attestation.response.clientDataJSON' => ['required', 'string', 'max:8192'],
            'attestation.response.attestationObject' => ['required', 'string', 'max:65536'],
        ]);

        return response()->json($this->relojPasskeys->verificarRegistro(
            $datos['registration_grant'],
            $datos['attestation'],
            $request->getHost()
        ))->header('Cache-Control', 'no-store');
    }

    public function opcionesLogin()
    {
        return response()->json([
            'status' => 'success',
            'options' => $this->relojPasskeys->opcionesLogin(),
        ])->header('Cache-Control', 'no-store');
    }

    public function verificarLogin(Request $request)
    {
        $datos = $request->validate([
            'assertion' => ['required', 'array'],
            'assertion.id' => ['required', 'string', 'max:2048'],
            'assertion.rawId' => ['required', 'string', 'max:2048'],
            'assertion.type' => ['required', 'in:public-key'],
            'assertion.response' => ['required', 'array'],
            'assertion.response.clientDataJSON' => ['required', 'string', 'max:8192'],
            'assertion.response.authenticatorData' => ['required', 'string', 'max:8192'],
            'assertion.response.signature' => ['required', 'string', 'max:8192'],
            'assertion.response.userHandle' => ['required', 'string', 'max:128'],
        ]);

        return response()->json($this->relojPasskeys->verificarLogin(
            $datos['assertion'],
            $request->getHost()
        ))->header('Cache-Control', 'no-store');
    }

    public function listar(Request $request)
    {
        [$usuarioId, $empresaId] = $this->contextoAutenticado($request);

        return response()->json([
            'status' => 'success',
            'data' => $this->relojPasskeys->listarParaUsuario($usuarioId, $empresaId),
        ])->header('Cache-Control', 'no-store');
    }

    public function revocar(Request $request, int $id)
    {
        [$usuarioId, $empresaId] = $this->contextoAutenticado($request);
        $this->relojPasskeys->revocarParaUsuario($id, $usuarioId, $empresaId);

        return response()->json([
            'status' => 'success',
            'message' => 'Passkey revocada.',
        ]);
    }

    public function revocarTrabajador(Request $request)
    {
        $datos = $request->validate([
            'empleado_token' => ['required', 'string', 'max:255'],
        ]);
        [$usuarioId, $empresaId] = $this->contextoAutenticado($request);
        $this->autorizarAdministracion($usuarioId, $empresaId);
        $cantidad = $this->relojPasskeys->revocarParaEmpleado($datos['empleado_token'], $empresaId);

        return response()->json([
            'status' => 'success',
            'message' => 'Passkeys activas del trabajador revocadas.',
            'revoked_count' => $cantidad,
        ]);
    }

    private function contextoAutenticado(Request $request): array
    {
        $autenticacion = $request->attributes->get('user_auth');
        $contexto = $request->attributes->get('malchut_ctx');
        if (!$autenticacion || !$contexto || empty($autenticacion->user_id) || empty($contexto->empresa_id)) {
            abort(401, 'No se pudo validar el contexto de empresa y usuario.');
        }

        return [(int) $autenticacion->user_id, (int) $contexto->empresa_id];
    }

    private function autorizarAdministracion(int $usuarioId, int $empresaId): void
    {
        $tokenModulo = config('modulos.tokens.valor_humano');
        if (!is_string($tokenModulo) || $tokenModulo === '') {
            abort(403, 'No está configurado el permiso de Valor Humano.');
        }

        abort_unless(
            $this->permisosService->puede($usuarioId, $empresaId, $tokenModulo, 'editar'),
            403,
            'No tienes permiso para revocar passkeys de trabajadores.'
        );
    }
}
