<?php

namespace App\Http\Middleware;

use Closure;
use Firebase\JWT\JWT;
use Firebase\JWT\Key;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;
use Symfony\Component\HttpFoundation\Response;

class RelojEmpleadoMiddleware
{
    public function handle(Request $request, Closure $next): Response
    {
        $token = $request->bearerToken();
        $secret = config('services.jwt.secret');
        if (!$token || !is_string($secret) || $secret === '') {
            return response()->json(['error' => 'No autenticado'], 401);
        }

        try {
            $claims = JWT::decode($token, new Key($secret, 'HS256'));
        } catch (\Throwable) {
            return response()->json(['error' => 'Sesión expirada o inválida'], 401);
        }

        if (($claims->typ ?? null) !== 'reloj_empleado'
            || empty($claims->empresa_id)
            || empty($claims->empleado_id)) {
            return response()->json(['error' => 'Sesión de trabajador inválida'], 401);
        }

        $empleado = DB::table('vhum_empleados_catalogo')
            ->where('id', (int) $claims->empleado_id)
            ->where('empleado_empresa', (int) $claims->empresa_id)
            ->where('status', true)
            ->where('causa_baja', false)
            ->first(['id', 'empleado_empresa']);
        $empresa = DB::table('main_empresas')
            ->where('id', (int) $claims->empresa_id)
            ->where('status_empresa', true)
            ->exists();
        if (!$empleado || !$empresa) {
            return response()->json(['error' => 'El acceso del trabajador ya no está activo'], 403);
        }

        $request->attributes->set('reloj_empleado', (object) [
            'id' => (int) $empleado->id,
            'empresa_id' => (int) $empleado->empleado_empresa,
        ]);

        return $next($request);
    }
}
