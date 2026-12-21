<?php

namespace App\Http\Controllers;

use App\Helpers\JwtAuth;
use App\Services\UserEmpresaService;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\RateLimiter;
use Illuminate\Support\Str;

class VHUM_RelojChecadorLoginController extends Controller
{
    public function __construct(
        private JwtAuth $jwtAuth,
        private UserEmpresaService $userEmpresaService
    ) {
    }

    public function login(Request $request)
    {
        $datos = $request->validate([
            'empresa_token' => ['required', 'string', 'max:100'],
            'codigo_acceso' => ['required', 'string', 'max:255'],
            'contrasena' => ['required', 'string', 'max:255'],
        ]);

        $limiteKey = 'reloj-checador-login:' . hash_hmac(
            'sha256',
            mb_strtolower(trim($datos['codigo_acceso'])) . '|' . $request->ip(),
            (string) config('app.key')
        );

        if (RateLimiter::tooManyAttempts($limiteKey, 5)) {
            $retryAfter = RateLimiter::availableIn($limiteKey);

            return response()->json([
                'status' => 'error',
                'message' => 'Demasiados intentos. Intenta de nuevo más tarde.',
                'retry_after' => $retryAfter,
            ], 429)->header('Retry-After', (string) $retryAfter);
        }

        $codigoAcceso = $this->jwtAuth->encriptarAccessClaves($datos['codigo_acceso']);
        $contrasena = $this->jwtAuth->encriptarAccessClaves($datos['contrasena']);

        $usuario = DB::table('teci_usuarios_catalogo')
            ->where(function ($query) use ($codigoAcceso) {
                $query->where('acceso_codigo', $codigoAcceso)
                    ->orWhere('acceso_email', $codigoAcceso);
            })
            ->where('acceso_password', $contrasena)
            ->first([
                'id',
                'usuario_token',
                'empleado',
                'nombre_completo',
                'login_permission',
            ]);

        if (!$usuario || !$usuario->login_permission) {
            RateLimiter::hit($limiteKey, 60);
            \Log::warning('Intento fallido de acceso al reloj checador', [
                'ip' => $request->ip(),
                'timestamp' => now(),
            ]);

            return response()->json([
                'status' => 'error',
                'message' => 'Credenciales no válidas.',
            ], 401);
        }

        $empresa = DB::table('main_empresas')
            ->where('empresa_token', $datos['empresa_token'])
            ->where('status_empresa', true)
            ->first(['id', 'empresa_token']);

        if (!$empresa || empty($usuario->empleado)) {
            return response()->json([
                'status' => 'error',
                'message' => 'El usuario no tiene un vínculo activo de empleado en esta empresa.',
            ], 403);
        }

        $vinculacionActiva = DB::table('main_empresa_usuario')
            ->where('empresa', $empresa->id)
            ->where('usuario', $usuario->id)
            ->where('vinculacion_estado', true)
            ->exists();

        $empleado = DB::table('vhum_empleados_catalogo')
            ->where('id', $usuario->empleado)
            ->where('empleado_empresa', $empresa->id)
            ->where('status', true)
            ->where('causa_baja', false)
            ->first(['id']);

        if (!$vinculacionActiva || !$empleado) {
            return response()->json([
                'status' => 'error',
                'message' => 'El usuario no tiene un vínculo activo de empleado en esta empresa.',
            ], 403);
        }

        $contextoEmpresa = $this->userEmpresaService->getEmpresa(
            $empresa->empresa_token,
            $usuario->usuario_token,
            $this->jwtAuth
        );

        if (!$contextoEmpresa) {
            return response()->json([
                'status' => 'error',
                'message' => 'El usuario no tiene acceso activo a esta empresa.',
            ], 403);
        }

        DB::table('teci_usuarios_bitacora_sesiones')->insert([
            'token_sesiones_registro' => $this->jwtAuth->encriptarToken((string) Str::uuid()),
            'fecha_sesiones_registro' => time(),
            'usuario' => $usuario->id,
        ]);

        RateLimiter::clear($limiteKey);

        return response()->json([
            'status' => 'success',
            'message' => 'Sesión iniciada.',
            'large_token_access' => $contextoEmpresa['large_token_access'],
            'expires_in' => 1800,
            'empresa' => [
                'token' => $contextoEmpresa['empresa_token'],
                'nombre' => $contextoEmpresa['company_name'],
            ],
            'empleado' => [
                'id' => (int) $empleado->id,
                'nombre' => $usuario->nombre_completo ?: 'Empleado #' . $empleado->id,
            ],
        ]);
    }
}
