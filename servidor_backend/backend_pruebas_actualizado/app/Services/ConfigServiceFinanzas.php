<?php

namespace App\Services;

/*header('Access-Control-Allow-Origin: *');
header("Access-Control-Allow-Headers: X-API-KEY, Origin, X-Requested-With, Content-Type, Accept, Access-Control-Request-Method");
header("Access-Control-Allow-Methods: GET, POST, OPTIONS, PUT, DELETE");
header("Allow: GET, POST, OPTIONS, PUT, DELETE");*/

use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Storage;
use Firebase\JWT\JWT;

class ConfigServiceFinanzas{
  public function permisosFinanzas($empresa,$usuario){
    $permisos_area = [];
    $fnzsPermi = DB::table("teci_usuarios_acceso_modulos AS conf_acces")
    ->join("teci_usuarios_catalogo_modulos_acceso AS list_menu","conf_acces.menu","=","list_menu.id")
    ->join("main_empresas AS emp","conf_acces.empresa","=","emp.id")
    ->join("teci_usuarios_catalogo AS users","conf_acces.usuario","=","users.id")
    ->where([
      "list_menu.token_modulo_acceso" => config('modulos.tokens.finanzas'),
      "emp.empresa_token" => $empresa, 
      "users.usuario_token" => $usuario
    ])
    ->first();

    $permisos_area[] = [
      "bool_acceso" => $fnzsPermi ? (bool)$fnzsPermi->privilegio_acceso : FALSE,	
      "bool_perm_crear" => $fnzsPermi ? (bool)$fnzsPermi->privilegio_crear : FALSE,	
      "bool_perm_editar" => $fnzsPermi ? (bool)$fnzsPermi->privilegio_editar : FALSE,	
      "bool_perm_consulta" => $fnzsPermi ? (bool)$fnzsPermi->privilegio_consulta : FALSE,	
      "bool_perm_cancelar" => $fnzsPermi ? (bool)$fnzsPermi->privilegio_cancelar : FALSE,
      "bool_perm_elimina" => $fnzsPermi ? (bool)$fnzsPermi->privilegio_elimina : FALSE,	
      "bool_perm_ver_docs" => $fnzsPermi ? (bool)$fnzsPermi->privilegio_ver_docs : FALSE,
      "bool_perm_fnzs_cobranza" => $fnzsPermi ? (bool)$fnzsPermi->privilegio_fnzs_cobranza : FALSE,
    ];
    return $permisos_area;
  }

  public function usuariosReembolsosFinanzas($token_modulo_acceso,$empresa,$link_aviso_fnzs,$titulo_alerta,$JwtAuth){
    $queryUsersFnzs = DB::table("teci_usuarios_acceso_modulos AS conf_acces")
    ->join("teci_usuarios_catalogo_modulos_acceso AS list_menu","conf_acces.menu","=","list_menu.id")
    ->join("main_empresas AS emp","conf_acces.empresa","=","emp.id")
    ->join("teci_usuarios_catalogo AS users","conf_acces.usuario","=","users.id")
    ->where([
      "conf_acces.privilegio_acceso" => TRUE,
      "list_menu.token_modulo_acceso" => $token_modulo_acceso,
      "emp.empresa_token" => $empresa
    ])
    ->get();

    foreach ($queryUsersFnzs as $vFnzs) {
      $JwtAuth->notificacionPushDevicesLink($vFnzs->usuario_token, "SOS-México - Finanzas", $link_aviso_fnzs, $titulo_alerta);
    }
  }
}