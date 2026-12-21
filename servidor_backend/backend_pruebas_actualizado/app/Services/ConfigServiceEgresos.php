<?php

namespace App\Services;

use Illuminate\Support\Facades\DB;
use App\Models\PermisosModelo;
use Illuminate\Support\Facades\Storage;
use Firebase\JWT\JWT;

class ConfigServiceEgresos{
  public function permisosEgresos($empresa,$usuario){
    $permisos_area = [];
    $egrPermi = DB::table("teci_usuarios_acceso_modulos AS conf_acces")
    ->join("teci_usuarios_catalogo_modulos_acceso AS list_menu","conf_acces.menu","=","list_menu.id")
    ->join("main_empresas AS emp","conf_acces.empresa","=","emp.id")
    ->join("teci_usuarios_catalogo AS users","conf_acces.usuario","=","users.id")
    ->where([
      "list_menu.token_modulo_acceso" => config('modulos.tokens.egresos'),
      "emp.empresa_token" => $empresa, 
      "users.usuario_token" => $usuario
    ])
    ->first();

    $permisos_area[] = [
      "bool_acceso" => $egrPermi ? (bool)$egrPermi->privilegio_acceso : FALSE,	
      "bool_perm_crear" => $egrPermi ? (bool)$egrPermi->privilegio_crear : FALSE,	
      "bool_perm_editar" => $egrPermi ? (bool)$egrPermi->privilegio_editar : FALSE,	
      "bool_perm_consulta" => $egrPermi ? (bool)$egrPermi->privilegio_consulta : FALSE,	
      "bool_perm_cancelar" => $egrPermi ? (bool)$egrPermi->privilegio_cancelar : FALSE,
      "bool_perm_elimina" => $egrPermi ? (bool)$egrPermi->privilegio_elimina : FALSE,	
      "bool_perm_ver_docs" => $egrPermi ? (bool)$egrPermi->privilegio_ver_docs : FALSE,
    ];
    return $permisos_area;
  }

  public function usuariosReembolsosEgresos($token_modulo_acceso,$empresa,$link_aviso_eegr,$titulo_alerta,$JwtAuth){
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
      $JwtAuth->notificacionPushDevicesLink($vFnzs->usuario_token, "SOS-México - Egresos", $link_aviso_eegr, $titulo_alerta);
    }
  }

  public function permisosCreacionEgresos($company, $usuario){
    $queryPermMenu = PermisosModelo::join("teci_usuarios_catalogo_modulos_acceso AS list_menu", "teci_usuarios_acceso_modulos.menu", "=", "list_menu.id")
    ->join("main_empresas AS emp", "teci_usuarios_acceso_modulos.empresa", "emp.id")
    ->join("teci_usuarios_catalogo AS users", "teci_usuarios_acceso_modulos.usuario", "users.id")
    ->where([
      "list_menu.token_modulo_acceso" => config('modulos.tokens.egresos'),
      "emp.empresa_token" => $company,
      "users.usuario_token" => $usuario
    ])
    ->first();

    return $queryPermMenu && $queryPermMenu->privilegio_crear ? true : false;
  }
}