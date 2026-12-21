<?php

namespace App\Services;

/*header('Access-Control-Allow-Origin: *');
header("Access-Control-Allow-Headers: X-API-KEY, Origin, X-Requested-With, Content-Type, Accept, Access-Control-Request-Method");
header("Access-Control-Allow-Methods: GET, POST, OPTIONS, PUT, DELETE");
header("Allow: GET, POST, OPTIONS, PUT, DELETE");*/

use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Storage;
use Firebase\JWT\JWT;

class ConfigServiceInventarios{
  public function permisosInventarios($empresa,$usuario){
    $permisos_area = [];
    $inventPermi = DB::table("teci_usuarios_acceso_modulos AS conf_acces")
    ->join("teci_usuarios_catalogo_modulos_acceso AS list_menu","conf_acces.menu","=","list_menu.id")
    ->join("main_empresas AS emp","conf_acces.empresa","=","emp.id")
    ->join("teci_usuarios_catalogo AS users","conf_acces.usuario","=","users.id")
    ->where([
      "list_menu.token_modulo_acceso" => config('modulos.tokens.inventarios'),
      "emp.empresa_token" => $empresa, 
      "users.usuario_token" => $usuario
    ])
    ->first();

    $permisos_area[] = [
      "bool_acceso" => $inventPermi ? (bool)$inventPermi->privilegio_acceso : FALSE,	
      "bool_perm_crear" => $inventPermi ? (bool)$inventPermi->privilegio_crear : FALSE,	
      "bool_perm_editar" => $inventPermi ? (bool)$inventPermi->privilegio_editar : FALSE,	
      "bool_perm_consulta" => $inventPermi ? (bool)$inventPermi->privilegio_consulta : FALSE,	
      "bool_perm_cancelar" => $inventPermi ? (bool)$inventPermi->privilegio_cancelar : FALSE,
      "bool_perm_elimina" => $inventPermi ? (bool)$inventPermi->privilegio_elimina : FALSE,	
      "bool_perm_ver_docs" => $inventPermi ? (bool)$inventPermi->privilegio_ver_docs : FALSE,
    ];
    return $permisos_area;
  }
}