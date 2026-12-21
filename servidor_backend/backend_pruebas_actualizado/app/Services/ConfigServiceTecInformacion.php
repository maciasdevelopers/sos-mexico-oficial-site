<?php

namespace App\Services;

/*header('Access-Control-Allow-Origin: *');
header("Access-Control-Allow-Headers: X-API-KEY, Origin, X-Requested-With, Content-Type, Accept, Access-Control-Request-Method");
header("Access-Control-Allow-Methods: GET, POST, OPTIONS, PUT, DELETE");
header("Allow: GET, POST, OPTIONS, PUT, DELETE");*/

use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Storage;
use Firebase\JWT\JWT;

class ConfigServiceTecInformacion{
  public function permisosTecInformacion($empresa,$usuario){
    $permisos_area = [];
    $tecInfoPermi = DB::table("teci_usuarios_acceso_modulos AS conf_acces")
    ->join("teci_usuarios_catalogo_modulos_acceso AS list_menu","conf_acces.menu","=","list_menu.id")
    ->join("main_empresas AS emp","conf_acces.empresa","=","emp.id")
    ->join("teci_usuarios_catalogo AS users","conf_acces.usuario","=","users.id")
    ->where([
      "list_menu.token_modulo_acceso" => config('modulos.tokens.tec_info'),
      "emp.empresa_token" => $empresa, 
      "users.usuario_token" => $usuario
    ])
    ->first();

    $permisos_area[] = [
      "bool_acceso" => $tecInfoPermi ? (bool)$tecInfoPermi->privilegio_acceso : FALSE,	
      "bool_perm_crear" => $tecInfoPermi ? (bool)$tecInfoPermi->privilegio_crear : FALSE,	
      "bool_perm_editar" => $tecInfoPermi ? (bool)$tecInfoPermi->privilegio_editar : FALSE,	
      "bool_perm_consulta" => $tecInfoPermi ? (bool)$tecInfoPermi->privilegio_consulta : FALSE,	
      "bool_perm_cancelar" => $tecInfoPermi ? (bool)$tecInfoPermi->privilegio_cancelar : FALSE,
      "bool_perm_elimina" => $tecInfoPermi ? (bool)$tecInfoPermi->privilegio_elimina : FALSE,	
      "bool_perm_ver_docs" => $tecInfoPermi ? (bool)$tecInfoPermi->privilegio_ver_docs : FALSE,
    ];
    return $permisos_area;
  }
}