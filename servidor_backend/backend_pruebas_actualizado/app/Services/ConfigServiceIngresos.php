<?php

namespace App\Services;

use Illuminate\Support\Facades\DB;
use App\Models\PermisosModelo;
use Illuminate\Support\Facades\Storage;
use Firebase\JWT\JWT;

class ConfigServiceIngresos{
  public function permisosIngresos($empresa,$usuario){
    $permisos_area = [];
    $ingrPermi = DB::table("teci_usuarios_acceso_modulos AS conf_acces")
    ->join("teci_usuarios_catalogo_modulos_acceso AS list_menu","conf_acces.menu","=","list_menu.id")
    ->join("main_empresas AS emp","conf_acces.empresa","=","emp.id")
    ->join("teci_usuarios_catalogo AS users","conf_acces.usuario","=","users.id")
    ->where([
      "list_menu.token_modulo_acceso" => config('modulos.tokens.ingresos'),
      "emp.empresa_token" => $empresa, 
      "users.usuario_token" => $usuario
    ])
    ->first();

    $permisos_area[] = [
      "bool_acceso" => $ingrPermi ? (bool)$ingrPermi->privilegio_acceso : FALSE,	
      "bool_perm_crear" => $ingrPermi ? (bool)$ingrPermi->privilegio_crear : FALSE,	
      "bool_perm_editar" => $ingrPermi ? (bool)$ingrPermi->privilegio_editar : FALSE,	
      "bool_perm_consulta" => $ingrPermi ? (bool)$ingrPermi->privilegio_consulta : FALSE,	
      "bool_perm_cancelar" => $ingrPermi ? (bool)$ingrPermi->privilegio_cancelar : FALSE,
      "bool_perm_elimina" => $ingrPermi ? (bool)$ingrPermi->privilegio_elimina : FALSE,	
      "bool_perm_ver_docs" => $ingrPermi ? (bool)$ingrPermi->privilegio_ver_docs : FALSE,
    ];
    return $permisos_area;
  }

  public function permisosCreacionIngresos($company, $usuario){
    $queryPermMenu = PermisosModelo::join("teci_usuarios_catalogo_modulos_acceso AS list_menu", "teci_usuarios_acceso_modulos.menu", "=", "list_menu.id")
    ->join("main_empresas AS emp", "teci_usuarios_acceso_modulos.empresa", "emp.id")
    ->join("teci_usuarios_catalogo AS users", "teci_usuarios_acceso_modulos.usuario", "users.id")
    ->where([
      "list_menu.token_modulo_acceso" => config('modulos.tokens.ingresos'),
      "emp.empresa_token" => $company,
      "users.usuario_token" => $usuario
    ])
    ->first();

    return $queryPermMenu && $queryPermMenu->privilegio_crear ? true : false;
  }
}