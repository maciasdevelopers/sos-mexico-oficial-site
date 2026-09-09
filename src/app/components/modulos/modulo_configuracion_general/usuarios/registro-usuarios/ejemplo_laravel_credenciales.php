<?php

namespace App\Http\Controllers;

use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Hash;
use Illuminate\Support\Facades\Crypt;

class EjemploCredencialesUsuarioController extends Controller
{
    /**
     * Ejemplo de método en Laravel para recibir y guardar/encriptar
     * las credenciales de acceso de un usuario.
     *
     * @param Request $request
     * @return \Illuminate\Http\JsonResponse
     */
    public function generaCredencialesAccesoUsuario(Request $request)
    {
        try {
            $usuarioToken = $request->input('usuario_token');
            $accessCodeRaw = $request->input('access_code');
            $passwordCodeRaw = $request->input('password_code');

            if (!$usuarioToken || !$accessCodeRaw || !$passwordCodeRaw) {
                return response()->json([
                    'status' => 'error',
                    'message' => 'Parámetros incompletos.'
                ], 400);
            }

            // Opción 1: Encriptación / Hash nativo seguro de Laravel (Bcrypt / Argon2)
            $passwordHashed = Hash::make($passwordCodeRaw);
            $accessCodeHashed = Hash::make($accessCodeRaw);

            // Opción 2: Encriptación reversible (AES-256-CBC) si fuera necesario desencriptar el código de acceso
            // $accessCodeEncrypted = Crypt::encryptString($accessCodeRaw);

            // Opción 3: Compatibilidad con el algoritmo SHA-512 (MD5 -> SHA256 -> SHA512) existente en SSIC
            $accessCodeSantoHash = hash('sha512', hash('sha256', md5($accessCodeRaw)));
            $passwordSantoHash = hash('sha512', hash('sha256', md5($passwordCodeRaw)));

            // Actualizar credenciales en la base de datos
            DB::table('usuarios')
                ->where('usuario_token', $usuarioToken)
                ->update([
                    'access_code' => $accessCodeHashed, // o $accessCodeSantoHash
                    'password' => $passwordHashed,      // o $passwordSantoHash
                    'updated_at' => now()
                ]);

            return response()->json([
                'status' => 'success',
                'message' => 'Credenciales actualizadas correctamente.'
            ]);

        } catch (\Exception $e) {
            return response()->json([
                'status' => 'error',
                'message' => 'Ocurrió un error al procesar las credenciales: ' . $e->getMessage()
            ], 500);
        }
    }
}
