<?php

namespace App\Services;

/*header('Access-Control-Allow-Origin: *');
header("Access-Control-Allow-Headers: X-API-KEY, Origin, X-Requested-With, Content-Type, Accept, Access-Control-Request-Method");
header("Access-Control-Allow-Methods: GET, POST, OPTIONS, PUT, DELETE");
header("Allow: GET, POST, OPTIONS, PUT, DELETE");*/

use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Storage;
use Firebase\JWT\JWT;

class ConfigServiceModules{
  public function permisoSSICAcceso($empresa,$usuario){
    $accessSSICQuery = DB::table("teci_usuarios_acceso_modulos AS conf_acces")
    ->join("teci_usuarios_catalogo_modulos_acceso AS list_menu","conf_acces.menu","=","list_menu.id")
    ->join("main_empresas AS emp","conf_acces.empresa","=","emp.id")
    ->join("teci_usuarios_catalogo AS users","conf_acces.usuario","=","users.id")
    ->where([
      "list_menu.token_modulo_acceso" => config('modulos.tokens.ssic'),
      "emp.empresa_token" => $empresa, 
      "users.usuario_token" => $usuario
    ])
    ->select("conf_acces.privilegio_acceso")
    ->first();

    return $accessSSICQuery && $accessSSICQuery->privilegio_acceso ? true : false;
  }

  public function permisosDescargaXML($empresa,$usuario){
    $permisos_area = [];
    $vPermi = DB::table("teci_usuarios_acceso_modulos AS conf_acces")
    ->join("teci_usuarios_catalogo_modulos_acceso AS list_menu","conf_acces.menu","=","list_menu.id")
    ->join("main_empresas AS emp","conf_acces.empresa","=","emp.id")
    ->join("teci_usuarios_catalogo AS users","conf_acces.usuario","=","users.id")
    ->where([
      "list_menu.token_modulo_acceso" => config('modulos.tokens.descarga_xml'),
      "emp.empresa_token" => $empresa, 
      "users.usuario_token" => $usuario
    ])
    ->first();
    
    $permisos_area[] = [
      "bool_acceso" => $vPermi ? (bool)$vPermi->privilegio_acceso : FALSE,	
      "bool_perm_crear" => $vPermi ? (bool)$vPermi->privilegio_crear : FALSE,	
      "bool_perm_editar" => $vPermi ? (bool)$vPermi->privilegio_editar : FALSE,	
      "bool_perm_consulta" => $vPermi ? (bool)$vPermi->privilegio_consulta : FALSE,	
      "bool_perm_cancelar" => $vPermi ? (bool)$vPermi->privilegio_cancelar : FALSE,
      "bool_perm_elimina" => $vPermi ? (bool)$vPermi->privilegio_elimina : FALSE,	
      "bool_perm_ver_docs" => $vPermi ? (bool)$vPermi->privilegio_ver_docs : FALSE,
    ];
    //if (condition) {
    //  # code...
    //} else {
    //  # code...
    //}
    //foreach ($queryConfigPermisos as $vPermi) {
    //  $permisos_area[] = [
    //    "bool_acceso" => (bool)$vPermi->privilegio_acceso,	
    //    "bool_perm_crear" => (bool)$vPermi->privilegio_crear,	
    //    "bool_perm_editar" => (bool)$vPermi->privilegio_editar,	
    //    "bool_perm_consulta" => (bool)$vPermi->privilegio_consulta,	
    //    "bool_perm_cancelar" => (bool)$vPermi->privilegio_cancelar,
    //    "bool_perm_elimina" => (bool)$vPermi->privilegio_elimina,	
    //    "bool_perm_ver_docs" => (bool)$vPermi->privilegio_ver_docs,
    //  ];
    //}
    return $permisos_area;
  }

  public function permisosLogistica($empresa,$usuario){
    $permisos_area = [];
    $vPermi = DB::table("teci_usuarios_acceso_modulos AS conf_acces")
    ->join("teci_usuarios_catalogo_modulos_acceso AS list_menu","conf_acces.menu","=","list_menu.id")
    ->join("main_empresas AS emp","conf_acces.empresa","=","emp.id")
    ->join("teci_usuarios_catalogo AS users","conf_acces.usuario","=","users.id")
    ->where([
      "list_menu.token_modulo_acceso" => config('modulos.tokens.logistica'),
      "emp.empresa_token" => $empresa, 
      "users.usuario_token" => $usuario
    ])
    ->first();
    
    $permisos_area[] = [
      "bool_acceso" => $vPermi ? (bool)$vPermi->privilegio_acceso : FALSE,	
      "bool_perm_crear" => $vPermi ? (bool)$vPermi->privilegio_crear : FALSE,	
      "bool_perm_editar" => $vPermi ? (bool)$vPermi->privilegio_editar : FALSE,	
      "bool_perm_consulta" => $vPermi ? (bool)$vPermi->privilegio_consulta : FALSE,	
      "bool_perm_cancelar" => $vPermi ? (bool)$vPermi->privilegio_cancelar : FALSE,
      "bool_perm_elimina" => $vPermi ? (bool)$vPermi->privilegio_elimina : FALSE,	
      "bool_perm_ver_docs" => $vPermi ? (bool)$vPermi->privilegio_ver_docs : FALSE,
    ];
    return $permisos_area;
  }

  public function permisosCotizaciones($empresa,$usuario){
    $permisos_area = [];
    $vPermi = DB::table("teci_usuarios_acceso_modulos AS conf_acces")
    ->join("teci_usuarios_catalogo_modulos_acceso AS list_menu","conf_acces.menu","=","list_menu.id")
    ->join("main_empresas AS emp","conf_acces.empresa","=","emp.id")
    ->join("teci_usuarios_catalogo AS users","conf_acces.usuario","=","users.id")
    ->where([
      "list_menu.token_modulo_acceso" => config('modulos.tokens.cotizaciones'),
      "emp.empresa_token" => $empresa, 
      "users.usuario_token" => $usuario
    ])
    ->first();
    
    $permisos_area[] = [
      "bool_acceso" => $vPermi ? (bool)$vPermi->privilegio_acceso : FALSE,	
      "bool_perm_crear" => $vPermi ? (bool)$vPermi->privilegio_crear : FALSE,	
      "bool_perm_editar" => $vPermi ? (bool)$vPermi->privilegio_editar : FALSE,	
      "bool_perm_consulta" => $vPermi ? (bool)$vPermi->privilegio_consulta : FALSE,	
      "bool_perm_cancelar" => $vPermi ? (bool)$vPermi->privilegio_cancelar : FALSE,
      "bool_perm_elimina" => $vPermi ? (bool)$vPermi->privilegio_elimina : FALSE,	
      "bool_perm_ver_docs" => $vPermi ? (bool)$vPermi->privilegio_ver_docs : FALSE,
    ];
    return $permisos_area;
  }

  public function permisosGestionProyectos($empresa,$usuario){
    $permisos_area = [];
    $vPermi = DB::table("teci_usuarios_acceso_modulos AS conf_acces")
    ->join("teci_usuarios_catalogo_modulos_acceso AS list_menu","conf_acces.menu","=","list_menu.id")
    ->join("main_empresas AS emp","conf_acces.empresa","=","emp.id")
    ->join("teci_usuarios_catalogo AS users","conf_acces.usuario","=","users.id")
    ->where([
      "list_menu.token_modulo_acceso" => config('modulos.tokens.gestion_proyectos'),
      "emp.empresa_token" => $empresa, 
      "users.usuario_token" => $usuario
    ])
    ->first();
    
    $permisos_area[] = [
      "bool_acceso" => $vPermi ? (bool)$vPermi->privilegio_acceso : FALSE,	
      "bool_perm_crear" => $vPermi ? (bool)$vPermi->privilegio_crear : FALSE,	
      "bool_perm_editar" => $vPermi ? (bool)$vPermi->privilegio_editar : FALSE,	
      "bool_perm_consulta" => $vPermi ? (bool)$vPermi->privilegio_consulta : FALSE,	
      "bool_perm_cancelar" => $vPermi ? (bool)$vPermi->privilegio_cancelar : FALSE,
      "bool_perm_elimina" => $vPermi ? (bool)$vPermi->privilegio_elimina : FALSE,	
      "bool_perm_ver_docs" => $vPermi ? (bool)$vPermi->privilegio_ver_docs : FALSE,
    ];
    return $permisos_area;
  }

  public function permisosTercerosAsociados($empresa,$usuario){
    $permisos_area = [];
    $vPermi = DB::table("teci_usuarios_acceso_modulos AS conf_acces")
    ->join("teci_usuarios_catalogo_modulos_acceso AS list_menu","conf_acces.menu","=","list_menu.id")
    ->join("main_empresas AS emp","conf_acces.empresa","=","emp.id")
    ->join("teci_usuarios_catalogo AS users","conf_acces.usuario","=","users.id")
    ->where([
      "list_menu.token_modulo_acceso" => config('modulos.tokens.ter_asoc'),
      "emp.empresa_token" => $empresa, 
      "users.usuario_token" => $usuario
    ])
    ->first();
    
    $permisos_area[] = [
      "bool_acceso" => $vPermi ? (bool)$vPermi->privilegio_acceso : FALSE,	
      "bool_perm_crear" => $vPermi ? (bool)$vPermi->privilegio_crear : FALSE,	
      "bool_perm_editar" => $vPermi ? (bool)$vPermi->privilegio_editar : FALSE,	
      "bool_perm_consulta" => $vPermi ? (bool)$vPermi->privilegio_consulta : FALSE,	
      "bool_perm_cancelar" => $vPermi ? (bool)$vPermi->privilegio_cancelar : FALSE,
      "bool_perm_elimina" => $vPermi ? (bool)$vPermi->privilegio_elimina : FALSE,	
      "bool_perm_ver_docs" => $vPermi ? (bool)$vPermi->privilegio_ver_docs : FALSE,
    ];
    return $permisos_area;
  }

  public function permisosTercerosClientes($empresa,$usuario){
    $permisos_area = [];
    $vPermi = DB::table("teci_usuarios_acceso_modulos AS conf_acces")
    ->join("teci_usuarios_catalogo_modulos_acceso AS list_menu","conf_acces.menu","=","list_menu.id")
    ->join("main_empresas AS emp","conf_acces.empresa","=","emp.id")
    ->join("teci_usuarios_catalogo AS users","conf_acces.usuario","=","users.id")
    ->where([
      "list_menu.token_modulo_acceso" => config('modulos.tokens.ter_cli'),
      "emp.empresa_token" => $empresa, 
      "users.usuario_token" => $usuario
    ])
    ->first();
    
    $permisos_area[] = [
      "bool_acceso" => $vPermi ? (bool)$vPermi->privilegio_acceso : FALSE,	
      "bool_perm_crear" => $vPermi ? (bool)$vPermi->privilegio_crear : FALSE,	
      "bool_perm_editar" => $vPermi ? (bool)$vPermi->privilegio_editar : FALSE,	
      "bool_perm_consulta" => $vPermi ? (bool)$vPermi->privilegio_consulta : FALSE,	
      "bool_perm_cancelar" => $vPermi ? (bool)$vPermi->privilegio_cancelar : FALSE,
      "bool_perm_elimina" => $vPermi ? (bool)$vPermi->privilegio_elimina : FALSE,	
      "bool_perm_ver_docs" => $vPermi ? (bool)$vPermi->privilegio_ver_docs : FALSE,
    ];
    return $permisos_area;
  }

  public function permisosTercerosProveedores($empresa,$usuario){
    $permisos_area = [];
    $vPermi = DB::table("teci_usuarios_acceso_modulos AS conf_acces")
    ->join("teci_usuarios_catalogo_modulos_acceso AS list_menu","conf_acces.menu","=","list_menu.id")
    ->join("main_empresas AS emp","conf_acces.empresa","=","emp.id")
    ->join("teci_usuarios_catalogo AS users","conf_acces.usuario","=","users.id")
    ->where([
      "list_menu.token_modulo_acceso" => config('modulos.tokens.ter_prv'),
      "emp.empresa_token" => $empresa, 
      "users.usuario_token" => $usuario
    ])
    ->first();
    
    $permisos_area[] = [
      "bool_acceso" => $vPermi ? (bool)$vPermi->privilegio_acceso : FALSE,	
      "bool_perm_crear" => $vPermi ? (bool)$vPermi->privilegio_crear : FALSE,	
      "bool_perm_editar" => $vPermi ? (bool)$vPermi->privilegio_editar : FALSE,	
      "bool_perm_consulta" => $vPermi ? (bool)$vPermi->privilegio_consulta : FALSE,	
      "bool_perm_cancelar" => $vPermi ? (bool)$vPermi->privilegio_cancelar : FALSE,
      "bool_perm_elimina" => $vPermi ? (bool)$vPermi->privilegio_elimina : FALSE,	
      "bool_perm_ver_docs" => $vPermi ? (bool)$vPermi->privilegio_ver_docs : FALSE,
    ];
    return $permisos_area;
  }

  public function permisosTercerosEmpleados($empresa,$usuario){
    $permisos_area = [];
    $vPermi = DB::table("teci_usuarios_acceso_modulos AS conf_acces")
    ->join("teci_usuarios_catalogo_modulos_acceso AS list_menu","conf_acces.menu","=","list_menu.id")
    ->join("main_empresas AS emp","conf_acces.empresa","=","emp.id")
    ->join("teci_usuarios_catalogo AS users","conf_acces.usuario","=","users.id")
    ->where([
      "list_menu.token_modulo_acceso" => config('modulos.tokens.ter_emp'),
      "emp.empresa_token" => $empresa, 
      "users.usuario_token" => $usuario
    ])
    ->first();
    
    $permisos_area[] = [
      "bool_acceso" => $vPermi ? (bool)$vPermi->privilegio_acceso : FALSE,	
      "bool_perm_crear" => $vPermi ? (bool)$vPermi->privilegio_crear : FALSE,	
      "bool_perm_editar" => $vPermi ? (bool)$vPermi->privilegio_editar : FALSE,	
      "bool_perm_consulta" => $vPermi ? (bool)$vPermi->privilegio_consulta : FALSE,	
      "bool_perm_cancelar" => $vPermi ? (bool)$vPermi->privilegio_cancelar : FALSE,
      "bool_perm_elimina" => $vPermi ? (bool)$vPermi->privilegio_elimina : FALSE,	
      "bool_perm_ver_docs" => $vPermi ? (bool)$vPermi->privilegio_ver_docs : FALSE,
    ];
    return $permisos_area;
  }
}