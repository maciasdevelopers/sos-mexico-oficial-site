<?php

namespace App\Services;

use Illuminate\Support\Facades\DB;
use InvalidArgumentException;

class PermisosService
{
    private const COLUMNAS_PRIVILEGIO = [
        'crear' => 'privilegio_crear',
        'editar' => 'privilegio_editar',
    ];

    public function puede(
        int $usuarioId,
        int $empresaId,
        string $tokenModulo,
        string $accion
    ): bool {
        if ($usuarioId <= 0 || $empresaId <= 0 || $tokenModulo === '') {
            throw new InvalidArgumentException('Usuario, empresa o modulo no valido.');
        }

        $columna = self::COLUMNAS_PRIVILEGIO[$accion] ?? null;
        if ($columna === null) {
            throw new InvalidArgumentException('Accion de permiso no reconocida.');
        }

        return DB::table('teci_usuarios_acceso_modulos as conf')
            ->join(
                'teci_usuarios_catalogo_modulos_acceso as menu',
                'conf.menu',
                '=',
                'menu.id'
            )
            ->join('main_empresas as empresa', 'conf.empresa', '=', 'empresa.id')
            ->join('main_empresa_usuario as vinculo', function ($join) {
                $join->on('vinculo.empresa', '=', 'conf.empresa')
                    ->on('vinculo.usuario', '=', 'conf.usuario')
                    ->where('vinculo.vinculacion_estado', true);
            })
            ->where('conf.usuario', $usuarioId)
            ->where('conf.empresa', $empresaId)
            ->where('menu.token_modulo_acceso', $tokenModulo)
            ->where('empresa.status_empresa', true)
            ->where('conf.privilegio_acceso', true)
            ->where('conf.' . $columna, true)
            ->exists();
    }
}
