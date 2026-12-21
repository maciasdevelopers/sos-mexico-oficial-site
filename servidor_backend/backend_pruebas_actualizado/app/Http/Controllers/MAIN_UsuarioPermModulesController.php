<?php

namespace App\Http\Controllers;

use Illuminate\Http\Request;
use Illuminate\Support\Str;
use Illuminate\Support\Facades\DB;

class MAIN_UsuarioPermModulesController extends Controller{
  public function userSolicitudPermisoAprobar(Request $request){
    $empresa = $request->get('malchut_ctx')->malchut_hotam;
    $usuario = $request->get('user_auth')->keter_davidic;

    if (!$empresa) {
      return response()->json(['status' => 'error','message' => 'Usuario no autenticado, debe seleccionar una empresa'], 428);
    }

    if (!$usuario) {
      return response()->json(['status' => 'error','message' => 'Usuario no autenticado'], 401);
    }

    $validate = \Validator::make($request->all(),[
      'usuario_empresa' => 'required|string',
      'usuario_user' => 'required|string',
      'soli_permiso_token' => 'required|string',
      'modulo' => 'required|string',
      'permiso' => 'required|string'
    ]);

    if ($validate->fails()) {
			$dataMensaje = array(
				'status' => 'error',
				'code' => 200,
				'message' => 'El rango de fechas es inválido',
				'errors' => $validate->errors()
			);
    } else {
      $usuario_empresa = $request->input('usuario_empresa');
      $usuario_user = $request->input('usuario_user');
      $soli_permiso_token = $request->input('soli_permiso_token');
      $modulo = $request->input('modulo');
      $permiso = $request->input('permiso');
      
      $vUser = DB::table("teci_usuarios_catalogo AS users")
      ->join("main_empresa_usuario AS empuser", "users.id", "empuser.usuario")
      ->join("main_empresas AS emp", "empuser.empresa", "emp.id")
      ->where([
        "users.usuario_token" => $usuario_user, 
        "emp.empresa_token" => $usuario_empresa
      ])
      ->first();

      if (!$vUser) {
        $dataMensaje = array(
          'code' => 200,
          'status' => 'error',
          'message' => 'No se encontraron usuarios registrados'
        );
      } else {
        $JwtAuth = new \App\Helpers\JwtAuth();
        $empresa_id = DB::table("main_empresas")->where("empresa_token",$usuario_empresa)->value("id");
        $usuario_id = DB::table("teci_usuarios_catalogo")->where("usuario_token",$usuario_user)->value("id");
        
        $extend_modulo = match ($modulo) {
          'gerencia_ssic' => "Gerencia (SSIC)",
          'ingresos_ssic' => "Ingresos (SSIC)",
          'egresos_ssic' => "Egresos (SSIC)",
          'intentarios_ssic' => "Intentarios (SSIC)",
          'produc_process_ssic' => "Producción en proceso (SSIC)",
          'finanzas_ssic' => "Finanzas (SSIC)",
          'valor_humano_ssic' => "Valor humano (SSIC)",
          'contabilidad_ssic' => "Contabilidad (SSIC)",
          'tec_info_ssic' => "Tecnologías de la información (SSIC)",
          'ssic' => "SSIC",
          'descarga_xml' => "Descarga masiva de xml",
          'logistica' => "Logística",
          'cotizaciones' => "Cotizaciones",
          'gestion_proyectos' => "Gestión de proyectos",
          'ter_asoc' => "Asociados (Terceros)",
          'ter_cli' => "Clientes (Terceros)",
          'ter_prv' => "Proveedores (Terceros)",
          'ter_emp' => "Empleados (Terceros)",
          default     => "",
        };
        
        $extend_permiso = match ($permiso) {
          'acceso' => "Acceso al módulo (acceso general)",
          'crear' => "Captura y alta de información",
          'editar' => "Modificación de registros",
          'consulta' => "Lectura y revisión de datos",
          'cancelar' => "Invalidar folios o procesos (cancelación)",
          'eliminar' => "Borrado definitivo del sistema",
          'ver_docs' => "Gestión de documentos adjuntos",
          default     => "",
        };

        $id_modulo = match ($modulo) {
          'gerencia_ssic' => DB::table("teci_usuarios_catalogo_modulos_acceso")->where("token_modulo_acceso",config('modulos.tokens.gerencia'))->value("id"),
          'ingresos_ssic' => DB::table("teci_usuarios_catalogo_modulos_acceso")->where("token_modulo_acceso",config('modulos.tokens.ingresos'))->value("id"),
          'egresos_ssic' => DB::table("teci_usuarios_catalogo_modulos_acceso")->where("token_modulo_acceso",config('modulos.tokens.egresos'))->value("id"),
          'intentarios_ssic' => DB::table("teci_usuarios_catalogo_modulos_acceso")->where("token_modulo_acceso",config('modulos.tokens.inventarios'))->value("id"),
          'produc_process_ssic' => DB::table("teci_usuarios_catalogo_modulos_acceso")->where("token_modulo_acceso",config('modulos.tokens.produccion'))->value("id"),
          'finanzas_ssic' => DB::table("teci_usuarios_catalogo_modulos_acceso")->where("token_modulo_acceso",config('modulos.tokens.finanzas'))->value("id"),
          'valor_humano_ssic' => DB::table("teci_usuarios_catalogo_modulos_acceso")->where("token_modulo_acceso",config('modulos.tokens.valor_humano'))->value("id"),
          'contabilidad_ssic' => DB::table("teci_usuarios_catalogo_modulos_acceso")->where("token_modulo_acceso",config('modulos.tokens.contabilidad'))->value("id"),
          'tec_info_ssic' => DB::table("teci_usuarios_catalogo_modulos_acceso")->where("token_modulo_acceso",config('modulos.tokens.tec_info'))->value("id"),
          'ssic' => DB::table("teci_usuarios_catalogo_modulos_acceso")->where("token_modulo_acceso",config('modulos.tokens.ssic'))->value("id"),
          'descarga_xml' => DB::table("teci_usuarios_catalogo_modulos_acceso")->where("token_modulo_acceso",config('modulos.tokens.descarga_xml'))->value("id"),
          'logistica' => DB::table("teci_usuarios_catalogo_modulos_acceso")->where("token_modulo_acceso",config('modulos.tokens.logistica'))->value("id"),
          'cotizaciones' => DB::table("teci_usuarios_catalogo_modulos_acceso")->where("token_modulo_acceso",config('modulos.tokens.cotizaciones'))->value("id"),
          'gestion_proyectos' => DB::table("teci_usuarios_catalogo_modulos_acceso")->where("token_modulo_acceso",config('modulos.tokens.gestion_proyectos'))->value("id"),
          'ter_asoc' => DB::table("teci_usuarios_catalogo_modulos_acceso")->where("token_modulo_acceso",config('modulos.tokens.ter_asoc'))->value("id"),
          'ter_cli' => DB::table("teci_usuarios_catalogo_modulos_acceso")->where("token_modulo_acceso",config('modulos.tokens.ter_cli'))->value("id"),
          'ter_prv' => DB::table("teci_usuarios_catalogo_modulos_acceso")->where("token_modulo_acceso",config('modulos.tokens.ter_prv'))->value("id"),
          'ter_emp' => DB::table("teci_usuarios_catalogo_modulos_acceso")->where("token_modulo_acceso",config('modulos.tokens.ter_emp'))->value("id"),
          default     => "",
        };

        $aprobarSoli = DB::table("teci_solicitudes_permisos")
        ->where("token_permiso",$soli_permiso_token)
        ->update(array("soli_aprobada" => TRUE));
        
        $sql_permiso = match ($permiso) {
          'acceso' => "privilegio_acceso",
          'crear' => "privilegio_crear",
          'editar' => "privilegio_editar",
          'consulta' => "privilegio_consulta",
          'cancelar' => "privilegio_cancelar",
          'eliminar' => "privilegio_elimina",
          'ver_docs' => "privilegio_ver_docs",
          default     => null,
        };
        
        $updatePermUser = DB::table("teci_usuarios_acceso_modulos")
        ->where([
          "menu" => $id_modulo,
          "empresa" => $empresa_id, 
          "usuario" => $usuario_id
        ])
        ->limit(1)
        ->update([$sql_permiso => 1]);

        if ($updatePermUser) {
          $titulo_ = "Permisos para usuarios";
          $mensaje_user = "El permiso de tu usuario en el módulo de $extend_modulo para $extend_permiso ha sido modificado";
          $JwtAuth->notificacionPushDevices($vUser->usuario_token, $titulo_, $mensaje_user);
          $dataMensaje = array("status" => "success", "code" => 200, "message" => "Permiso actualizado");
        } else {
          $dataMensaje = array("status" => "error", "code" => 200, "message" => "Permiso no actualizado");
        }
      }
    }
    return response()->json($dataMensaje, $dataMensaje['code']);
  }

  public function userAccesoModuloSsic(Request $request){
    $empresa = $request->get('malchut_ctx')->malchut_hotam;
    $usuario = $request->get('user_auth')->keter_davidic;

    if (!$empresa) {
      return response()->json(['status' => 'error','message' => 'Usuario no autenticado, debe seleccionar una empresa'], 428);
    }

    if (!$usuario) {
      return response()->json(['status' => 'error','message' => 'Usuario no autenticado'], 401);
    }

    $validate = \Validator::make($request->all(),[
      'usuario_empresa' => 'required|string',
      'usuario_user' => 'required|string',
      'acceso' => 'required|boolean',
    ]);

    if ($validate->fails()) {
			$dataMensaje = array(
				'status' => 'error',
				'code' => 200,
				'message' => 'El rango de fechas es inválido',
				'errors' => $validate->errors()
			);
    } else {
      $JwtAuth = new \App\Helpers\JwtAuth();
      $usuario_empresa = $request->input('usuario_empresa');
      $usuario_user = $request->input('usuario_user');
      $acceso = $request->input('acceso');
      
      $empresa_id = DB::table("main_empresas")->where("empresa_token",$usuario_empresa)->value("id");
      $usuario_id = DB::table("teci_usuarios_catalogo")->where("usuario_token",$usuario_user)->value("id");
      
      $accessSSICQuery = DB::table("teci_usuarios_acceso_modulos AS conf_acces")
      ->join("teci_usuarios_catalogo_modulos_acceso AS list_menu","conf_acces.menu","=","list_menu.id")
      ->where([
        "list_menu.token_modulo_acceso" => config('modulos.tokens.ssic'),
        "conf_acces.empresa" => $empresa_id, 
        "conf_acces.usuario" => $usuario_id
      ])
      ->select("conf_acces.id AS conf_id","conf_acces.privilegio_acceso")
      ->first();

      if ($accessSSICQuery) {
        $updateAccesoMenu = DB::table("teci_usuarios_acceso_modulos")
        ->where("id",$accessSSICQuery->conf_id)
        ->limit(1)
        ->update([
          "privilegio_acceso" => $acceso
        ]);
                
        $titulo_ = "Permisos de para usuarios";
        $mensaje_user = "El permiso de acceso al SSIC de tu usuario ha sido modificado";
        $JwtAuth->notificacionPushDevices($usuario_user, $titulo_, $mensaje_user);
        $dataMensaje = array("status" => "success", "code" => 200, "message" => "Permiso actualizado", "new_acceso" => $acceso);
      } else {
        $modulo_id = DB::table("teci_usuarios_catalogo_modulos_acceso")->where("token_modulo_acceso",config('modulos.tokens.ssic'))->value("id");
        
        DB::table("teci_usuarios_acceso_modulos")
        ->insert(
          array(
            "empresa" => $empresa_id,
            "usuario" => $usuario_id,
            "menu" => $modulo_id,
            "privilegio_acceso" =>  TRUE,
            "coordinador" => 1,
          )
        );

        $titulo_ = "Permisos de para usuarios";
        $mensaje_user = "El permiso de acceso al SSIC de tu usuario ha sido registrado";
        $JwtAuth->notificacionPushDevices($usuario_user, $titulo_, $mensaje_user);
        $dataMensaje = array("status" => "success", "code" => 200, "message" => "Permiso actualizado", "new_acceso" => $acceso);
      }
    }
    return response()->json($dataMensaje, $dataMensaje['code']);
  }

  //descarga de xml
  public function userAccesoModuloDescargaXml(Request $request){
    $empresa = $request->get('malchut_ctx')->malchut_hotam;
    $usuario = $request->get('user_auth')->keter_davidic;

    if (!$empresa) {
      return response()->json(['status' => 'error','message' => 'Usuario no autenticado, debe seleccionar una empresa'], 428);
    }

    if (!$usuario) {
      return response()->json(['status' => 'error','message' => 'Usuario no autenticado'], 401);
    }

    $validate = \Validator::make($request->all(),[
      'usuario_empresa' => 'required|string',
      'usuario_user' => 'required|string',
      'acceso' => 'required|boolean',
    ]);

    if ($validate->fails()) {
			$dataMensaje = array(
				'status' => 'error',
				'code' => 200,
				'message' => 'El rango de fechas es inválido',
				'errors' => $validate->errors()
			);
    } else {
      $JwtAuth = new \App\Helpers\JwtAuth();
      $usuario_empresa = $request->input('usuario_empresa');
      $usuario_user = $request->input('usuario_user');
      $acceso = $request->input('acceso');
      
      $empresa_id = DB::table("main_empresas")->where("empresa_token",$usuario_empresa)->value("id");
      $usuario_id = DB::table("teci_usuarios_catalogo")->where("usuario_token",$usuario_user)->value("id");
      
      $accessSSICQuery = DB::table("teci_usuarios_acceso_modulos AS conf_acces")
      ->join("teci_usuarios_catalogo_modulos_acceso AS list_menu","conf_acces.menu","=","list_menu.id")
      ->where([
        "list_menu.token_modulo_acceso" => config('modulos.tokens.descarga_xml'),
        "conf_acces.empresa" => $empresa_id, 
        "conf_acces.usuario" => $usuario_id
      ])
      ->select("conf_acces.id AS conf_id","conf_acces.privilegio_acceso")
      ->first();

      if ($accessSSICQuery) {
        DB::table("teci_usuarios_acceso_modulos")
        ->where("id",$accessSSICQuery->conf_id)
        ->limit(1)
        ->update([
          "privilegio_acceso" => $acceso
        ]);
                
        $titulo_ = "Permisos de para usuarios";
        $mensaje_user = "El permiso de acceso al módulo de descarga de xml de tu usuario ha sido modificado";
        $JwtAuth->notificacionPushDevices($usuario_user, $titulo_, $mensaje_user);
        $dataMensaje = array("status" => "success", "code" => 200, "message" => "Permiso actualizado", "new_acceso" => $acceso);
      } else {
        $modulo_id = DB::table("teci_usuarios_catalogo_modulos_acceso")->where("token_modulo_acceso",config('modulos.tokens.descarga_xml'))->value("id");
        
        DB::table("teci_usuarios_acceso_modulos")
        ->insert(
          array(
            "empresa" => $empresa_id,
            "usuario" => $usuario_id,
            "menu" => $modulo_id,
            "privilegio_acceso" =>  TRUE,
            "coordinador" => 1,
          )
        );

        $titulo_ = "Permisos de para usuarios";
        $mensaje_user = "El permiso de acceso al módulo de descarga de xml de tu usuario ha sido registrado";
        $JwtAuth->notificacionPushDevices($usuario_user, $titulo_, $mensaje_user);
        $dataMensaje = array("status" => "success", "code" => 200, "message" => "Permiso actualizado", "new_acceso" => $acceso);
      }
    }
    return response()->json($dataMensaje, $dataMensaje['code']);
  }

  public function userModuloDescargaXmlPermisosCrear(Request $request){
    $empresa = $request->get('malchut_ctx')->malchut_hotam;
    $usuario = $request->get('user_auth')->keter_davidic;

    if (!$empresa) {
      return response()->json(['status' => 'error','message' => 'Usuario no autenticado, debe seleccionar una empresa'], 428);
    }

    if (!$usuario) {
      return response()->json(['status' => 'error','message' => 'Usuario no autenticado'], 401);
    }

    $validate = \Validator::make($request->all(),[
      'usuario_empresa' => 'required|string',
      'usuario_user' => 'required|string',
      'perm_crear' => 'required|boolean',
    ]);

    if ($validate->fails()) {
			$dataMensaje = array(
				'status' => 'error',
				'code' => 200,
				'message' => 'El rango de fechas es inválido',
				'errors' => $validate->errors()
			);
    } else {
      $JwtAuth = new \App\Helpers\JwtAuth();
      $usuario_empresa = $request->input('usuario_empresa');
      $usuario_user = $request->input('usuario_user');
      $perm_crear = $request->input('perm_crear');

      $ingr_salida = $perm_crear ? "permitido" : "denegado";
      
      $updatePermCrear = DB::table("teci_usuarios_acceso_modulos AS conf_acces")
      ->join("teci_usuarios_catalogo_modulos_acceso AS list_menu","conf_acces.menu","=","list_menu.id")
      ->join("main_empresas AS emp","conf_acces.empresa","=","emp.id")
      ->join("teci_usuarios_catalogo AS users","conf_acces.usuario","=","users.id")
      ->where([
        "list_menu.token_modulo_acceso" => config('modulos.tokens.descarga_xml'),
        "emp.empresa_token" => $usuario_empresa, 
        "users.usuario_token" => $usuario_user
      ])
      ->limit(1)
      ->update([
        "conf_acces.privilegio_crear" => $perm_crear
      ]);
      
      if ($updatePermCrear) {
        $titulo_ = "Permisos de para usuarios";
        $mensaje_user = "El permiso de tu usuario en el módulo de descarga de xml para registrar ha sido modificado";
        $JwtAuth->notificacionPushDevices($usuario_user, $titulo_, $mensaje_user);
        $dataMensaje = array("status" => "success", "code" => 200, "message" => "Permiso actualizado", "new_crear" => $ingr_salida);
      } else {
        $dataMensaje = array("status" => "error", "code" => 200, "message" => "Permiso no actualizado");
      }
    }
    return response()->json($dataMensaje, $dataMensaje['code']);
  }

  public function userModuloDescargaXmlPermisosEditar(Request $request){
    $empresa = $request->get('malchut_ctx')->malchut_hotam;
    $usuario = $request->get('user_auth')->keter_davidic;

    if (!$empresa) {
      return response()->json(['status' => 'error','message' => 'Usuario no autenticado, debe seleccionar una empresa'], 428);
    }

    if (!$usuario) {
      return response()->json(['status' => 'error','message' => 'Usuario no autenticado'], 401);
    }

    $validate = \Validator::make($request->all(),[
      'usuario_empresa' => 'required|string',
      'usuario_user' => 'required|string',
      'perm_editar' => 'required|boolean',
    ]);

    if ($validate->fails()) {
			$dataMensaje = array(
				'status' => 'error',
				'code' => 200,
				'message' => 'El rango de fechas es inválido',
				'errors' => $validate->errors()
			);
    } else {
      $JwtAuth = new \App\Helpers\JwtAuth();
      $usuario_empresa = $request->input('usuario_empresa');
      $usuario_user = $request->input('usuario_user');
      $perm_editar = $request->input('perm_editar');
      
      $ingr_salida = $perm_editar ? "permitido" : "denegado";
      
      $updatePermEditar = DB::table("teci_usuarios_acceso_modulos AS conf_acces")
      ->join("teci_usuarios_catalogo_modulos_acceso AS list_menu","conf_acces.menu","=","list_menu.id")
      ->join("main_empresas AS emp","conf_acces.empresa","=","emp.id")
      ->join("teci_usuarios_catalogo AS users","conf_acces.usuario","=","users.id")
      ->where([
        "list_menu.token_modulo_acceso" => config('modulos.tokens.descarga_xml'),
        "emp.empresa_token" => $usuario_empresa, 
        "users.usuario_token" => $usuario_user
      ])
      ->limit(1)
      ->update([
        "conf_acces.privilegio_editar" => $perm_editar
      ]);
      
      if ($updatePermEditar) {
        $titulo_ = "Permisos de para usuarios";
        $mensaje_user = "El permiso de tu usuario en el módulo de descarga de xml para actualizar información ha sido modificado";
        $JwtAuth->notificacionPushDevices($usuario_user, $titulo_, $mensaje_user);
        $dataMensaje = array("status" => "success", "code" => 200, "message" => "Permiso actualizado", "new_editar" => $ingr_salida);
      } else {
        $dataMensaje = array("status" => "error", "code" => 200, "message" => "Permiso no actualizado");
      }
    }
    return response()->json($dataMensaje, $dataMensaje['code']);
  }

  public function userModuloDescargaXmlPermisosConsultar(Request $request){
    $empresa = $request->get('malchut_ctx')->malchut_hotam;
    $usuario = $request->get('user_auth')->keter_davidic;

    if (!$empresa) {
      return response()->json(['status' => 'error','message' => 'Usuario no autenticado, debe seleccionar una empresa'], 428);
    }

    if (!$usuario) {
      return response()->json(['status' => 'error','message' => 'Usuario no autenticado'], 401);
    }

    $validate = \Validator::make($request->all(),[
      'usuario_empresa' => 'required|string',
      'usuario_user' => 'required|string',
      'perm_consulta' => 'required|boolean',
    ]);

    if ($validate->fails()) {
			$dataMensaje = array(
				'status' => 'error',
				'code' => 200,
				'message' => 'El rango de fechas es inválido',
				'errors' => $validate->errors()
			);
    } else {
      $JwtAuth = new \App\Helpers\JwtAuth();
      $usuario_empresa = $request->input('usuario_empresa');
      $usuario_user = $request->input('usuario_user');
      $perm_consulta = $request->input('perm_consulta');
      
      $ingr_salida = $perm_consulta ? "permitido" : "denegado";
      
      $updatePermConsultar = DB::table("teci_usuarios_acceso_modulos AS conf_acces")
      ->join("teci_usuarios_catalogo_modulos_acceso AS list_menu","conf_acces.menu","=","list_menu.id")
      ->join("main_empresas AS emp","conf_acces.empresa","=","emp.id")
      ->join("teci_usuarios_catalogo AS users","conf_acces.usuario","=","users.id")
      ->where([
        "list_menu.token_modulo_acceso" => config('modulos.tokens.descarga_xml'),
        "emp.empresa_token" => $usuario_empresa, 
        "users.usuario_token" => $usuario_user
      ])
      ->limit(1)
      ->update([
        "conf_acces.privilegio_consulta" => $perm_consulta
      ]);
      
      if ($updatePermConsultar) {
        $titulo_ = "Permisos de para usuarios";
        $mensaje_user = "El permiso de tu usuario en el módulo de descarga de xml para consultar información ha sido modificado";
        $JwtAuth->notificacionPushDevices($usuario_user, $titulo_, $mensaje_user);
        $dataMensaje = array("status" => "success", "code" => 200, "message" => "Permiso actualizado", "new_consultar" => $ingr_salida);
      } else {
        $dataMensaje = array("status" => "error", "code" => 200, "message" => "Permiso no actualizado");
      }
    }
    return response()->json($dataMensaje, $dataMensaje['code']);
  }

  public function userModuloDescargaXmlPermisosCancelar(Request $request){
    $empresa = $request->get('malchut_ctx')->malchut_hotam;
    $usuario = $request->get('user_auth')->keter_davidic;

    if (!$empresa) {
      return response()->json(['status' => 'error','message' => 'Usuario no autenticado, debe seleccionar una empresa'], 428);
    }

    if (!$usuario) {
      return response()->json(['status' => 'error','message' => 'Usuario no autenticado'], 401);
    }

    $validate = \Validator::make($request->all(),[
      'usuario_empresa' => 'required|string',
      'usuario_user' => 'required|string',
      'perm_cancelar' => 'required|boolean',
    ]);

    if ($validate->fails()) {
			$dataMensaje = array(
				'status' => 'error',
				'code' => 200,
				'message' => 'El rango de fechas es inválido',
				'errors' => $validate->errors()
			);
    } else {
      $JwtAuth = new \App\Helpers\JwtAuth();
      $usuario_empresa = $request->input('usuario_empresa');
      $usuario_user = $request->input('usuario_user');
      $perm_cancelar = $request->input('perm_cancelar');
      
      $ingr_salida = $perm_cancelar ? "permitido" : "denegado";
      
      $updatePermCancelar = DB::table("teci_usuarios_acceso_modulos AS conf_acces")
      ->join("teci_usuarios_catalogo_modulos_acceso AS list_menu","conf_acces.menu","=","list_menu.id")
      ->join("main_empresas AS emp","conf_acces.empresa","=","emp.id")
      ->join("teci_usuarios_catalogo AS users","conf_acces.usuario","=","users.id")
      ->where([
        "list_menu.token_modulo_acceso" => config('modulos.tokens.descarga_xml'),
        "emp.empresa_token" => $usuario_empresa, 
        "users.usuario_token" => $usuario_user
      ])
      ->limit(1)
      ->update([
        "conf_acces.privilegio_cancelar" => $perm_cancelar
      ]);
      
      if ($updatePermCancelar) {
        $titulo_ = "Permisos de para usuarios";
        $mensaje_user = "El permiso de tu usuario en el módulo de descarga de xml para cancelar información ha sido modificado";
        $JwtAuth->notificacionPushDevices($usuario_user, $titulo_, $mensaje_user);
        $dataMensaje = array("status" => "success", "code" => 200, "message" => "Permiso actualizado", "new_cancelar" => $ingr_salida);
      } else {
        $dataMensaje = array("status" => "error", "code" => 200, "message" => "Permiso no actualizado");
      }
    }
    return response()->json($dataMensaje, $dataMensaje['code']);
  }

  public function userModuloDescargaXmlPermisosEliminar(Request $request){
    $empresa = $request->get('malchut_ctx')->malchut_hotam;
    $usuario = $request->get('user_auth')->keter_davidic;

    if (!$empresa) {
      return response()->json(['status' => 'error','message' => 'Usuario no autenticado, debe seleccionar una empresa'], 428);
    }

    if (!$usuario) {
      return response()->json(['status' => 'error','message' => 'Usuario no autenticado'], 401);
    }

    $validate = \Validator::make($request->all(),[
      'usuario_empresa' => 'required|string',
      'usuario_user' => 'required|string',
      'perm_eliminar' => 'required|boolean',
    ]);

    if ($validate->fails()) {
			$dataMensaje = array(
				'status' => 'error',
				'code' => 200,
				'message' => 'El rango de fechas es inválido',
				'errors' => $validate->errors()
			);
    } else {
      $JwtAuth = new \App\Helpers\JwtAuth();
      $usuario_empresa = $request->input('usuario_empresa');
      $usuario_user = $request->input('usuario_user');
      $perm_eliminar = $request->input('perm_eliminar');
      
      $ingr_salida = $perm_eliminar ? "permitido" : "denegado";
      
      $updatePermEliminar = DB::table("teci_usuarios_acceso_modulos AS conf_acces")
      ->join("teci_usuarios_catalogo_modulos_acceso AS list_menu","conf_acces.menu","=","list_menu.id")
      ->join("main_empresas AS emp","conf_acces.empresa","=","emp.id")
      ->join("teci_usuarios_catalogo AS users","conf_acces.usuario","=","users.id")
      ->where([
        "list_menu.token_modulo_acceso" => config('modulos.tokens.descarga_xml'),
        "emp.empresa_token" => $usuario_empresa, 
        "users.usuario_token" => $usuario_user
      ])
      ->limit(1)
      ->update([
        "conf_acces.privilegio_elimina" => $perm_eliminar
      ]);
      
      if ($updatePermEliminar) {
        $titulo_ = "Permisos de para usuarios";
        $mensaje_user = "El permiso de tu usuario en el módulo de descarga de xml para eliminar información ha sido modificado";
        $JwtAuth->notificacionPushDevices($usuario_user, $titulo_, $mensaje_user);
        $dataMensaje = array("status" => "success", "code" => 200, "message" => "Permiso actualizado", "new_eliminar" => $ingr_salida);
      } else {
        $dataMensaje = array("status" => "error", "code" => 200, "message" => "Permiso no actualizado");
      }
    }
    return response()->json($dataMensaje, $dataMensaje['code']);
  }

  public function userModuloDescargaXmlPermisosVerDocs(Request $request){
    $empresa = $request->get('malchut_ctx')->malchut_hotam;
    $usuario = $request->get('user_auth')->keter_davidic;

    if (!$empresa) {
      return response()->json(['status' => 'error','message' => 'Usuario no autenticado, debe seleccionar una empresa'], 428);
    }

    if (!$usuario) {
      return response()->json(['status' => 'error','message' => 'Usuario no autenticado'], 401);
    }

    $validate = \Validator::make($request->all(),[
      'usuario_empresa' => 'required|string',
      'usuario_user' => 'required|string',
      'perm_ver_docs' => 'required|boolean',
    ]);

    if ($validate->fails()) {
			$dataMensaje = array(
				'status' => 'error',
				'code' => 200,
				'message' => 'El rango de fechas es inválido',
				'errors' => $validate->errors()
			);
    } else {
      $JwtAuth = new \App\Helpers\JwtAuth();
      $usuario_empresa = $request->input('usuario_empresa');
      $usuario_user = $request->input('usuario_user');
      $perm_ver_docs = $request->input('perm_ver_docs');
      
      $ingr_salida = $perm_ver_docs ? "permitido" : "denegado";

      $updatePermVerDocs = DB::table("teci_usuarios_acceso_modulos AS conf_acces")
      ->join("teci_usuarios_catalogo_modulos_acceso AS list_menu","conf_acces.menu","=","list_menu.id")
      ->join("main_empresas AS emp","conf_acces.empresa","=","emp.id")
      ->join("teci_usuarios_catalogo AS users","conf_acces.usuario","=","users.id")
      ->where([
        "list_menu.token_modulo_acceso" => config('modulos.tokens.descarga_xml'),
        "emp.empresa_token" => $usuario_empresa, 
        "users.usuario_token" => $usuario_user
      ])
      ->limit(1)
      ->update([
        "conf_acces.privilegio_ver_docs" => $perm_ver_docs
      ]);
      
      if ($updatePermVerDocs) {
        $titulo_ = "Permisos de para usuarios";
        $mensaje_user = "El permiso de tu usuario en el módulo de descarga de xml para ver y descargar documentos ha sido modificado";
        $JwtAuth->notificacionPushDevices($usuario_user, $titulo_, $mensaje_user);
        $dataMensaje = array("status" => "success", "code" => 200, "message" => "Permiso actualizado", "new_ver_docs" => $ingr_salida);
      } else {
        $dataMensaje = array("status" => "error", "code" => 200, "message" => "Permiso no actualizado");
      }
    }
    return response()->json($dataMensaje, $dataMensaje['code']);
  }

  //logistica
  public function userAccesoModuloLogistica(Request $request){
    $empresa = $request->get('malchut_ctx')->malchut_hotam;
    $usuario = $request->get('user_auth')->keter_davidic;

    if (!$empresa) {
      return response()->json(['status' => 'error','message' => 'Usuario no autenticado, debe seleccionar una empresa'], 428);
    }

    if (!$usuario) {
      return response()->json(['status' => 'error','message' => 'Usuario no autenticado'], 401);
    }

    $validate = \Validator::make($request->all(),[
      'usuario_empresa' => 'required|string',
      'usuario_user' => 'required|string',
      'acceso' => 'required|boolean',
    ]);

    if ($validate->fails()) {
			$dataMensaje = array(
				'status' => 'error',
				'code' => 200,
				'message' => 'El rango de fechas es inválido',
				'errors' => $validate->errors()
			);
    } else {
      $JwtAuth = new \App\Helpers\JwtAuth();
      $usuario_empresa = $request->input('usuario_empresa');
      $usuario_user = $request->input('usuario_user');
      $acceso = $request->input('acceso');
      
      $empresa_id = DB::table("main_empresas")->where("empresa_token",$usuario_empresa)->value("id");
      $usuario_id = DB::table("teci_usuarios_catalogo")->where("usuario_token",$usuario_user)->value("id");
      
      $accessSSICQuery = DB::table("teci_usuarios_acceso_modulos AS conf_acces")
      ->join("teci_usuarios_catalogo_modulos_acceso AS list_menu","conf_acces.menu","=","list_menu.id")
      ->where([
        "list_menu.token_modulo_acceso" => config('modulos.tokens.logistica'),
        "conf_acces.empresa" => $empresa_id, 
        "conf_acces.usuario" => $usuario_id
      ])
      ->select("conf_acces.id AS conf_id","conf_acces.privilegio_acceso")
      ->first();

      if ($accessSSICQuery) {
        DB::table("teci_usuarios_acceso_modulos")
        ->where("id",$accessSSICQuery->conf_id)
        ->limit(1)
        ->update([
          "privilegio_acceso" => $acceso
        ]);
                
        $titulo_ = "Permisos de para usuarios";
        $mensaje_user = "El permiso de acceso al módulo de logística de tu usuario ha sido modificado";
        $JwtAuth->notificacionPushDevices($usuario_user, $titulo_, $mensaje_user);
        $dataMensaje = array("status" => "success", "code" => 200, "message" => "Permiso actualizado", "new_acceso" => $acceso);
      } else {
        $modulo_id = DB::table("teci_usuarios_catalogo_modulos_acceso")->where("token_modulo_acceso",config('modulos.tokens.logistica'))->value("id");
        
        DB::table("teci_usuarios_acceso_modulos")
        ->insert(
          array(
            "empresa" => $empresa_id,
            "usuario" => $usuario_id,
            "menu" => $modulo_id,
            "privilegio_acceso" =>  TRUE,
            "coordinador" => 1,
          )
        );

        $titulo_ = "Permisos de para usuarios";
        $mensaje_user = "El permiso de acceso al módulo de logística de tu usuario ha sido registrado";
        $JwtAuth->notificacionPushDevices($usuario_user, $titulo_, $mensaje_user);
        $dataMensaje = array("status" => "success", "code" => 200, "message" => "Permiso actualizado", "new_acceso" => $acceso);
      }
    }
    return response()->json($dataMensaje, $dataMensaje['code']);
  }

  public function userModuloLogisticaPermisosCrear(Request $request){
    $empresa = $request->get('malchut_ctx')->malchut_hotam;
    $usuario = $request->get('user_auth')->keter_davidic;

    if (!$empresa) {
      return response()->json(['status' => 'error','message' => 'Usuario no autenticado, debe seleccionar una empresa'], 428);
    }

    if (!$usuario) {
      return response()->json(['status' => 'error','message' => 'Usuario no autenticado'], 401);
    }

    $validate = \Validator::make($request->all(),[
      'usuario_empresa' => 'required|string',
      'usuario_user' => 'required|string',
      'perm_crear' => 'required|boolean',
    ]);

    if ($validate->fails()) {
			$dataMensaje = array(
				'status' => 'error',
				'code' => 200,
				'message' => 'El rango de fechas es inválido',
				'errors' => $validate->errors()
			);
    } else {
      $JwtAuth = new \App\Helpers\JwtAuth();
      $usuario_empresa = $request->input('usuario_empresa');
      $usuario_user = $request->input('usuario_user');
      $perm_crear = $request->input('perm_crear');

      $ingr_salida = $perm_crear ? "permitido" : "denegado";
      
      $updatePermCrear = DB::table("teci_usuarios_acceso_modulos AS conf_acces")
      ->join("teci_usuarios_catalogo_modulos_acceso AS list_menu","conf_acces.menu","=","list_menu.id")
      ->join("main_empresas AS emp","conf_acces.empresa","=","emp.id")
      ->join("teci_usuarios_catalogo AS users","conf_acces.usuario","=","users.id")
      ->where([
        "list_menu.token_modulo_acceso" => config('modulos.tokens.logistica'),
        "emp.empresa_token" => $usuario_empresa, 
        "users.usuario_token" => $usuario_user
      ])
      ->limit(1)
      ->update([
        "conf_acces.privilegio_crear" => $perm_crear
      ]);
      
      if ($updatePermCrear) {
        $titulo_ = "Permisos de para usuarios";
        $mensaje_user = "El permiso de tu usuario en el módulo de logística para registrar ha sido modificado";
        $JwtAuth->notificacionPushDevices($usuario_user, $titulo_, $mensaje_user);
        $dataMensaje = array("status" => "success", "code" => 200, "message" => "Permiso actualizado", "new_crear" => $ingr_salida);
      } else {
        $dataMensaje = array("status" => "error", "code" => 200, "message" => "Permiso no actualizado");
      }
    }
    return response()->json($dataMensaje, $dataMensaje['code']);
  }

  public function userModuloLogisticaPermisosEditar(Request $request){
    $empresa = $request->get('malchut_ctx')->malchut_hotam;
    $usuario = $request->get('user_auth')->keter_davidic;

    if (!$empresa) {
      return response()->json(['status' => 'error','message' => 'Usuario no autenticado, debe seleccionar una empresa'], 428);
    }

    if (!$usuario) {
      return response()->json(['status' => 'error','message' => 'Usuario no autenticado'], 401);
    }

    $validate = \Validator::make($request->all(),[
      'usuario_empresa' => 'required|string',
      'usuario_user' => 'required|string',
      'perm_editar' => 'required|boolean',
    ]);

    if ($validate->fails()) {
			$dataMensaje = array(
				'status' => 'error',
				'code' => 200,
				'message' => 'El rango de fechas es inválido',
				'errors' => $validate->errors()
			);
    } else {
      $JwtAuth = new \App\Helpers\JwtAuth();
      $usuario_empresa = $request->input('usuario_empresa');
      $usuario_user = $request->input('usuario_user');
      $perm_editar = $request->input('perm_editar');
      
      $ingr_salida = $perm_editar ? "permitido" : "denegado";
      
      $updatePermEditar = DB::table("teci_usuarios_acceso_modulos AS conf_acces")
      ->join("teci_usuarios_catalogo_modulos_acceso AS list_menu","conf_acces.menu","=","list_menu.id")
      ->join("main_empresas AS emp","conf_acces.empresa","=","emp.id")
      ->join("teci_usuarios_catalogo AS users","conf_acces.usuario","=","users.id")
      ->where([
        "list_menu.token_modulo_acceso" => config('modulos.tokens.logistica'),
        "emp.empresa_token" => $usuario_empresa, 
        "users.usuario_token" => $usuario_user
      ])
      ->limit(1)
      ->update([
        "conf_acces.privilegio_editar" => $perm_editar
      ]);
      
      if ($updatePermEditar) {
        $titulo_ = "Permisos de para usuarios";
        $mensaje_user = "El permiso de tu usuario en el módulo de logística para actualizar información ha sido modificado";
        $JwtAuth->notificacionPushDevices($usuario_user, $titulo_, $mensaje_user);
        $dataMensaje = array("status" => "success", "code" => 200, "message" => "Permiso actualizado", "new_editar" => $ingr_salida);
      } else {
        $dataMensaje = array("status" => "error", "code" => 200, "message" => "Permiso no actualizado");
      }
    }
    return response()->json($dataMensaje, $dataMensaje['code']);
  }

  public function userModuloLogisticaPermisosConsultar(Request $request){
    $empresa = $request->get('malchut_ctx')->malchut_hotam;
    $usuario = $request->get('user_auth')->keter_davidic;

    if (!$empresa) {
      return response()->json(['status' => 'error','message' => 'Usuario no autenticado, debe seleccionar una empresa'], 428);
    }

    if (!$usuario) {
      return response()->json(['status' => 'error','message' => 'Usuario no autenticado'], 401);
    }

    $validate = \Validator::make($request->all(),[
      'usuario_empresa' => 'required|string',
      'usuario_user' => 'required|string',
      'perm_consulta' => 'required|boolean',
    ]);

    if ($validate->fails()) {
			$dataMensaje = array(
				'status' => 'error',
				'code' => 200,
				'message' => 'El rango de fechas es inválido',
				'errors' => $validate->errors()
			);
    } else {
      $JwtAuth = new \App\Helpers\JwtAuth();
      $usuario_empresa = $request->input('usuario_empresa');
      $usuario_user = $request->input('usuario_user');
      $perm_consulta = $request->input('perm_consulta');
      
      $ingr_salida = $perm_consulta ? "permitido" : "denegado";
      
      $updatePermConsultar = DB::table("teci_usuarios_acceso_modulos AS conf_acces")
      ->join("teci_usuarios_catalogo_modulos_acceso AS list_menu","conf_acces.menu","=","list_menu.id")
      ->join("main_empresas AS emp","conf_acces.empresa","=","emp.id")
      ->join("teci_usuarios_catalogo AS users","conf_acces.usuario","=","users.id")
      ->where([
        "list_menu.token_modulo_acceso" => config('modulos.tokens.logistica'),
        "emp.empresa_token" => $usuario_empresa, 
        "users.usuario_token" => $usuario_user
      ])
      ->limit(1)
      ->update([
        "conf_acces.privilegio_consulta" => $perm_consulta
      ]);
      
      if ($updatePermConsultar) {
        $titulo_ = "Permisos de para usuarios";
        $mensaje_user = "El permiso de tu usuario en el módulo de logística para consultar información ha sido modificado";
        $JwtAuth->notificacionPushDevices($usuario_user, $titulo_, $mensaje_user);
        $dataMensaje = array("status" => "success", "code" => 200, "message" => "Permiso actualizado", "new_consultar" => $ingr_salida);
      } else {
        $dataMensaje = array("status" => "error", "code" => 200, "message" => "Permiso no actualizado");
      }
    }
    return response()->json($dataMensaje, $dataMensaje['code']);
  }

  public function userModuloLogisticaPermisosCancelar(Request $request){
    $empresa = $request->get('malchut_ctx')->malchut_hotam;
    $usuario = $request->get('user_auth')->keter_davidic;

    if (!$empresa) {
      return response()->json(['status' => 'error','message' => 'Usuario no autenticado, debe seleccionar una empresa'], 428);
    }

    if (!$usuario) {
      return response()->json(['status' => 'error','message' => 'Usuario no autenticado'], 401);
    }

    $validate = \Validator::make($request->all(),[
      'usuario_empresa' => 'required|string',
      'usuario_user' => 'required|string',
      'perm_cancelar' => 'required|boolean',
    ]);

    if ($validate->fails()) {
			$dataMensaje = array(
				'status' => 'error',
				'code' => 200,
				'message' => 'El rango de fechas es inválido',
				'errors' => $validate->errors()
			);
    } else {
      $JwtAuth = new \App\Helpers\JwtAuth();
      $usuario_empresa = $request->input('usuario_empresa');
      $usuario_user = $request->input('usuario_user');
      $perm_cancelar = $request->input('perm_cancelar');
      
      $ingr_salida = $perm_cancelar ? "permitido" : "denegado";
      
      $updatePermCancelar = DB::table("teci_usuarios_acceso_modulos AS conf_acces")
      ->join("teci_usuarios_catalogo_modulos_acceso AS list_menu","conf_acces.menu","=","list_menu.id")
      ->join("main_empresas AS emp","conf_acces.empresa","=","emp.id")
      ->join("teci_usuarios_catalogo AS users","conf_acces.usuario","=","users.id")
      ->where([
        "list_menu.token_modulo_acceso" => config('modulos.tokens.logistica'),
        "emp.empresa_token" => $usuario_empresa, 
        "users.usuario_token" => $usuario_user
      ])
      ->limit(1)
      ->update([
        "conf_acces.privilegio_cancelar" => $perm_cancelar
      ]);
      
      if ($updatePermCancelar) {
        $titulo_ = "Permisos de para usuarios";
        $mensaje_user = "El permiso de tu usuario en el módulo de logística para cancelar información ha sido modificado";
        $JwtAuth->notificacionPushDevices($usuario_user, $titulo_, $mensaje_user);
        $dataMensaje = array("status" => "success", "code" => 200, "message" => "Permiso actualizado", "new_cancelar" => $ingr_salida);
      } else {
        $dataMensaje = array("status" => "error", "code" => 200, "message" => "Permiso no actualizado");
      }
    }
    return response()->json($dataMensaje, $dataMensaje['code']);
  }

  public function userModuloLogisticaPermisosEliminar(Request $request){
    $empresa = $request->get('malchut_ctx')->malchut_hotam;
    $usuario = $request->get('user_auth')->keter_davidic;

    if (!$empresa) {
      return response()->json(['status' => 'error','message' => 'Usuario no autenticado, debe seleccionar una empresa'], 428);
    }

    if (!$usuario) {
      return response()->json(['status' => 'error','message' => 'Usuario no autenticado'], 401);
    }

    $validate = \Validator::make($request->all(),[
      'usuario_empresa' => 'required|string',
      'usuario_user' => 'required|string',
      'perm_eliminar' => 'required|boolean',
    ]);

    if ($validate->fails()) {
			$dataMensaje = array(
				'status' => 'error',
				'code' => 200,
				'message' => 'El rango de fechas es inválido',
				'errors' => $validate->errors()
			);
    } else {
      $JwtAuth = new \App\Helpers\JwtAuth();
      $usuario_empresa = $request->input('usuario_empresa');
      $usuario_user = $request->input('usuario_user');
      $perm_eliminar = $request->input('perm_eliminar');
      
      $ingr_salida = $perm_eliminar ? "permitido" : "denegado";
      
      $updatePermEliminar = DB::table("teci_usuarios_acceso_modulos AS conf_acces")
      ->join("teci_usuarios_catalogo_modulos_acceso AS list_menu","conf_acces.menu","=","list_menu.id")
      ->join("main_empresas AS emp","conf_acces.empresa","=","emp.id")
      ->join("teci_usuarios_catalogo AS users","conf_acces.usuario","=","users.id")
      ->where([
        "list_menu.token_modulo_acceso" => config('modulos.tokens.logistica'),
        "emp.empresa_token" => $usuario_empresa, 
        "users.usuario_token" => $usuario_user
      ])
      ->limit(1)
      ->update([
        "conf_acces.privilegio_elimina" => $perm_eliminar
      ]);
      
      if ($updatePermEliminar) {
        $titulo_ = "Permisos de para usuarios";
        $mensaje_user = "El permiso de tu usuario en el módulo de logística para eliminar información ha sido modificado";
        $JwtAuth->notificacionPushDevices($usuario_user, $titulo_, $mensaje_user);
        $dataMensaje = array("status" => "success", "code" => 200, "message" => "Permiso actualizado", "new_eliminar" => $ingr_salida);
      } else {
        $dataMensaje = array("status" => "error", "code" => 200, "message" => "Permiso no actualizado");
      }
    }
    return response()->json($dataMensaje, $dataMensaje['code']);
  }

  public function userModuloLogisticaPermisosVerDocs(Request $request){
    $empresa = $request->get('malchut_ctx')->malchut_hotam;
    $usuario = $request->get('user_auth')->keter_davidic;

    if (!$empresa) {
      return response()->json(['status' => 'error','message' => 'Usuario no autenticado, debe seleccionar una empresa'], 428);
    }

    if (!$usuario) {
      return response()->json(['status' => 'error','message' => 'Usuario no autenticado'], 401);
    }

    $validate = \Validator::make($request->all(),[
      'usuario_empresa' => 'required|string',
      'usuario_user' => 'required|string',
      'perm_ver_docs' => 'required|boolean',
    ]);

    if ($validate->fails()) {
			$dataMensaje = array(
				'status' => 'error',
				'code' => 200,
				'message' => 'El rango de fechas es inválido',
				'errors' => $validate->errors()
			);
    } else {
      $JwtAuth = new \App\Helpers\JwtAuth();
      $usuario_empresa = $request->input('usuario_empresa');
      $usuario_user = $request->input('usuario_user');
      $perm_ver_docs = $request->input('perm_ver_docs');
      
      $ingr_salida = $perm_ver_docs ? "permitido" : "denegado";

      $updatePermVerDocs = DB::table("teci_usuarios_acceso_modulos AS conf_acces")
      ->join("teci_usuarios_catalogo_modulos_acceso AS list_menu","conf_acces.menu","=","list_menu.id")
      ->join("main_empresas AS emp","conf_acces.empresa","=","emp.id")
      ->join("teci_usuarios_catalogo AS users","conf_acces.usuario","=","users.id")
      ->where([
        "list_menu.token_modulo_acceso" => config('modulos.tokens.logistica'),
        "emp.empresa_token" => $usuario_empresa, 
        "users.usuario_token" => $usuario_user
      ])
      ->limit(1)
      ->update([
        "conf_acces.privilegio_ver_docs" => $perm_ver_docs
      ]);
      
      if ($updatePermVerDocs) {
        $titulo_ = "Permisos de para usuarios";
        $mensaje_user = "El permiso de tu usuario en el módulo de logística para ver y descargar documentos ha sido modificado";
        $JwtAuth->notificacionPushDevices($usuario_user, $titulo_, $mensaje_user);
        $dataMensaje = array("status" => "success", "code" => 200, "message" => "Permiso actualizado", "new_ver_docs" => $ingr_salida);
      } else {
        $dataMensaje = array("status" => "error", "code" => 200, "message" => "Permiso no actualizado");
      }
    }
    return response()->json($dataMensaje, $dataMensaje['code']);
  }

  //cotizaciones
  public function userAccesoModuloCotizaciones(Request $request){
    $empresa = $request->get('malchut_ctx')->malchut_hotam;
    $usuario = $request->get('user_auth')->keter_davidic;

    if (!$empresa) {
      return response()->json(['status' => 'error','message' => 'Usuario no autenticado, debe seleccionar una empresa'], 428);
    }

    if (!$usuario) {
      return response()->json(['status' => 'error','message' => 'Usuario no autenticado'], 401);
    }

    $validate = \Validator::make($request->all(),[
      'usuario_empresa' => 'required|string',
      'usuario_user' => 'required|string',
      'acceso' => 'required|boolean',
    ]);

    if ($validate->fails()) {
			$dataMensaje = array(
				'status' => 'error',
				'code' => 200,
				'message' => 'El rango de fechas es inválido',
				'errors' => $validate->errors()
			);
    } else {
      $JwtAuth = new \App\Helpers\JwtAuth();
      $usuario_empresa = $request->input('usuario_empresa');
      $usuario_user = $request->input('usuario_user');
      $acceso = $request->input('acceso');
      
      $empresa_id = DB::table("main_empresas")->where("empresa_token",$usuario_empresa)->value("id");
      $usuario_id = DB::table("teci_usuarios_catalogo")->where("usuario_token",$usuario_user)->value("id");
      
      $accessSSICQuery = DB::table("teci_usuarios_acceso_modulos AS conf_acces")
      ->join("teci_usuarios_catalogo_modulos_acceso AS list_menu","conf_acces.menu","=","list_menu.id")
      ->where([
        "list_menu.token_modulo_acceso" => config('modulos.tokens.cotizaciones'),
        "conf_acces.empresa" => $empresa_id, 
        "conf_acces.usuario" => $usuario_id
      ])
      ->select("conf_acces.id AS conf_id","conf_acces.privilegio_acceso")
      ->first();

      if ($accessSSICQuery) {
        DB::table("teci_usuarios_acceso_modulos")
        ->where("id",$accessSSICQuery->conf_id)
        ->limit(1)
        ->update([
          "privilegio_acceso" => $acceso
        ]);
                
        $titulo_ = "Permisos de para usuarios";
        $mensaje_user = "El permiso de acceso al módulo de cotizaciones y requisiciones de tu usuario ha sido modificado";
        $JwtAuth->notificacionPushDevices($usuario_user, $titulo_, $mensaje_user);
        $dataMensaje = array("status" => "success", "code" => 200, "message" => "Permiso actualizado", "new_acceso" => $acceso);
      } else {
        $modulo_id = DB::table("teci_usuarios_catalogo_modulos_acceso")->where("token_modulo_acceso",config('modulos.tokens.cotizaciones'))->value("id");
        
        DB::table("teci_usuarios_acceso_modulos")
        ->insert(
          array(
            "empresa" => $empresa_id,
            "usuario" => $usuario_id,
            "menu" => $modulo_id,
            "privilegio_acceso" =>  TRUE,
            "coordinador" => 1,
          )
        );

        $titulo_ = "Permisos de para usuarios";
        $mensaje_user = "El permiso de acceso al módulo de cotizaciones y requisiciones de tu usuario ha sido registrado";
        $JwtAuth->notificacionPushDevices($usuario_user, $titulo_, $mensaje_user);
        $dataMensaje = array("status" => "success", "code" => 200, "message" => "Permiso actualizado", "new_acceso" => $acceso);
      }
    }
    return response()->json($dataMensaje, $dataMensaje['code']);
  }

  public function userModuloCotizacionesPermisosCrear(Request $request){
    $empresa = $request->get('malchut_ctx')->malchut_hotam;
    $usuario = $request->get('user_auth')->keter_davidic;

    if (!$empresa) {
      return response()->json(['status' => 'error','message' => 'Usuario no autenticado, debe seleccionar una empresa'], 428);
    }

    if (!$usuario) {
      return response()->json(['status' => 'error','message' => 'Usuario no autenticado'], 401);
    }

    $validate = \Validator::make($request->all(),[
      'usuario_empresa' => 'required|string',
      'usuario_user' => 'required|string',
      'perm_crear' => 'required|boolean',
    ]);

    if ($validate->fails()) {
			$dataMensaje = array(
				'status' => 'error',
				'code' => 200,
				'message' => 'El rango de fechas es inválido',
				'errors' => $validate->errors()
			);
    } else {
      $JwtAuth = new \App\Helpers\JwtAuth();
      $usuario_empresa = $request->input('usuario_empresa');
      $usuario_user = $request->input('usuario_user');
      $perm_crear = $request->input('perm_crear');

      $ingr_salida = $perm_crear ? "permitido" : "denegado";
      
      $updatePermCrear = DB::table("teci_usuarios_acceso_modulos AS conf_acces")
      ->join("teci_usuarios_catalogo_modulos_acceso AS list_menu","conf_acces.menu","=","list_menu.id")
      ->join("main_empresas AS emp","conf_acces.empresa","=","emp.id")
      ->join("teci_usuarios_catalogo AS users","conf_acces.usuario","=","users.id")
      ->where([
        "list_menu.token_modulo_acceso" => config('modulos.tokens.cotizaciones'),
        "emp.empresa_token" => $usuario_empresa, 
        "users.usuario_token" => $usuario_user
      ])
      ->limit(1)
      ->update([
        "conf_acces.privilegio_crear" => $perm_crear
      ]);
      
      if ($updatePermCrear) {
        $titulo_ = "Permisos de para usuarios";
        $mensaje_user = "El permiso de tu usuario en el módulo de cotizaciones y requisiciones para registrar ha sido modificado";
        $JwtAuth->notificacionPushDevices($usuario_user, $titulo_, $mensaje_user);
        $dataMensaje = array("status" => "success", "code" => 200, "message" => "Permiso actualizado", "new_crear" => $ingr_salida);
      } else {
        $dataMensaje = array("status" => "error", "code" => 200, "message" => "Permiso no actualizado");
      }
    }
    return response()->json($dataMensaje, $dataMensaje['code']);
  }

  public function userModuloCotizacionesPermisosEditar(Request $request){
    $empresa = $request->get('malchut_ctx')->malchut_hotam;
    $usuario = $request->get('user_auth')->keter_davidic;

    if (!$empresa) {
      return response()->json(['status' => 'error','message' => 'Usuario no autenticado, debe seleccionar una empresa'], 428);
    }

    if (!$usuario) {
      return response()->json(['status' => 'error','message' => 'Usuario no autenticado'], 401);
    }

    $validate = \Validator::make($request->all(),[
      'usuario_empresa' => 'required|string',
      'usuario_user' => 'required|string',
      'perm_editar' => 'required|boolean',
    ]);

    if ($validate->fails()) {
			$dataMensaje = array(
				'status' => 'error',
				'code' => 200,
				'message' => 'El rango de fechas es inválido',
				'errors' => $validate->errors()
			);
    } else {
      $JwtAuth = new \App\Helpers\JwtAuth();
      $usuario_empresa = $request->input('usuario_empresa');
      $usuario_user = $request->input('usuario_user');
      $perm_editar = $request->input('perm_editar');
      
      $ingr_salida = $perm_editar ? "permitido" : "denegado";
      
      $updatePermEditar = DB::table("teci_usuarios_acceso_modulos AS conf_acces")
      ->join("teci_usuarios_catalogo_modulos_acceso AS list_menu","conf_acces.menu","=","list_menu.id")
      ->join("main_empresas AS emp","conf_acces.empresa","=","emp.id")
      ->join("teci_usuarios_catalogo AS users","conf_acces.usuario","=","users.id")
      ->where([
        "list_menu.token_modulo_acceso" => config('modulos.tokens.cotizaciones'),
        "emp.empresa_token" => $usuario_empresa, 
        "users.usuario_token" => $usuario_user
      ])
      ->limit(1)
      ->update([
        "conf_acces.privilegio_editar" => $perm_editar
      ]);
      
      if ($updatePermEditar) {
        $titulo_ = "Permisos de para usuarios";
        $mensaje_user = "El permiso de tu usuario en el módulo de cotizaciones y requisiciones para actualizar información ha sido modificado";
        $JwtAuth->notificacionPushDevices($usuario_user, $titulo_, $mensaje_user);
        $dataMensaje = array("status" => "success", "code" => 200, "message" => "Permiso actualizado", "new_editar" => $ingr_salida);
      } else {
        $dataMensaje = array("status" => "error", "code" => 200, "message" => "Permiso no actualizado");
      }
    }
    return response()->json($dataMensaje, $dataMensaje['code']);
  }

  public function userModuloCotizacionesPermisosConsultar(Request $request){
    $empresa = $request->get('malchut_ctx')->malchut_hotam;
    $usuario = $request->get('user_auth')->keter_davidic;

    if (!$empresa) {
      return response()->json(['status' => 'error','message' => 'Usuario no autenticado, debe seleccionar una empresa'], 428);
    }

    if (!$usuario) {
      return response()->json(['status' => 'error','message' => 'Usuario no autenticado'], 401);
    }

    $validate = \Validator::make($request->all(),[
      'usuario_empresa' => 'required|string',
      'usuario_user' => 'required|string',
      'perm_consulta' => 'required|boolean',
    ]);

    if ($validate->fails()) {
			$dataMensaje = array(
				'status' => 'error',
				'code' => 200,
				'message' => 'El rango de fechas es inválido',
				'errors' => $validate->errors()
			);
    } else {
      $JwtAuth = new \App\Helpers\JwtAuth();
      $usuario_empresa = $request->input('usuario_empresa');
      $usuario_user = $request->input('usuario_user');
      $perm_consulta = $request->input('perm_consulta');
      
      $ingr_salida = $perm_consulta ? "permitido" : "denegado";
      
      $updatePermConsultar = DB::table("teci_usuarios_acceso_modulos AS conf_acces")
      ->join("teci_usuarios_catalogo_modulos_acceso AS list_menu","conf_acces.menu","=","list_menu.id")
      ->join("main_empresas AS emp","conf_acces.empresa","=","emp.id")
      ->join("teci_usuarios_catalogo AS users","conf_acces.usuario","=","users.id")
      ->where([
        "list_menu.token_modulo_acceso" => config('modulos.tokens.cotizaciones'),
        "emp.empresa_token" => $usuario_empresa, 
        "users.usuario_token" => $usuario_user
      ])
      ->limit(1)
      ->update([
        "conf_acces.privilegio_consulta" => $perm_consulta
      ]);
      
      if ($updatePermConsultar) {
        $titulo_ = "Permisos de para usuarios";
        $mensaje_user = "El permiso de tu usuario en el módulo de cotizaciones y requisiciones para consultar información ha sido modificado";
        $JwtAuth->notificacionPushDevices($usuario_user, $titulo_, $mensaje_user);
        $dataMensaje = array("status" => "success", "code" => 200, "message" => "Permiso actualizado", "new_consultar" => $ingr_salida);
      } else {
        $dataMensaje = array("status" => "error", "code" => 200, "message" => "Permiso no actualizado");
      }
    }
    return response()->json($dataMensaje, $dataMensaje['code']);
  }

  public function userModuloCotizacionesPermisosCancelar(Request $request){
    $empresa = $request->get('malchut_ctx')->malchut_hotam;
    $usuario = $request->get('user_auth')->keter_davidic;

    if (!$empresa) {
      return response()->json(['status' => 'error','message' => 'Usuario no autenticado, debe seleccionar una empresa'], 428);
    }

    if (!$usuario) {
      return response()->json(['status' => 'error','message' => 'Usuario no autenticado'], 401);
    }

    $validate = \Validator::make($request->all(),[
      'usuario_empresa' => 'required|string',
      'usuario_user' => 'required|string',
      'perm_cancelar' => 'required|boolean',
    ]);

    if ($validate->fails()) {
			$dataMensaje = array(
				'status' => 'error',
				'code' => 200,
				'message' => 'El rango de fechas es inválido',
				'errors' => $validate->errors()
			);
    } else {
      $JwtAuth = new \App\Helpers\JwtAuth();
      $usuario_empresa = $request->input('usuario_empresa');
      $usuario_user = $request->input('usuario_user');
      $perm_cancelar = $request->input('perm_cancelar');
      
      $ingr_salida = $perm_cancelar ? "permitido" : "denegado";
      
      $updatePermCancelar = DB::table("teci_usuarios_acceso_modulos AS conf_acces")
      ->join("teci_usuarios_catalogo_modulos_acceso AS list_menu","conf_acces.menu","=","list_menu.id")
      ->join("main_empresas AS emp","conf_acces.empresa","=","emp.id")
      ->join("teci_usuarios_catalogo AS users","conf_acces.usuario","=","users.id")
      ->where([
        "list_menu.token_modulo_acceso" => config('modulos.tokens.cotizaciones'),
        "emp.empresa_token" => $usuario_empresa, 
        "users.usuario_token" => $usuario_user
      ])
      ->limit(1)
      ->update([
        "conf_acces.privilegio_cancelar" => $perm_cancelar
      ]);
      
      if ($updatePermCancelar) {
        $titulo_ = "Permisos de para usuarios";
        $mensaje_user = "El permiso de tu usuario en el módulo de cotizaciones y requisiciones para cancelar información ha sido modificado";
        $JwtAuth->notificacionPushDevices($usuario_user, $titulo_, $mensaje_user);
        $dataMensaje = array("status" => "success", "code" => 200, "message" => "Permiso actualizado", "new_cancelar" => $ingr_salida);
      } else {
        $dataMensaje = array("status" => "error", "code" => 200, "message" => "Permiso no actualizado");
      }
    }
    return response()->json($dataMensaje, $dataMensaje['code']);
  }

  public function userModuloCotizacionesPermisosEliminar(Request $request){
    $empresa = $request->get('malchut_ctx')->malchut_hotam;
    $usuario = $request->get('user_auth')->keter_davidic;

    if (!$empresa) {
      return response()->json(['status' => 'error','message' => 'Usuario no autenticado, debe seleccionar una empresa'], 428);
    }

    if (!$usuario) {
      return response()->json(['status' => 'error','message' => 'Usuario no autenticado'], 401);
    }

    $validate = \Validator::make($request->all(),[
      'usuario_empresa' => 'required|string',
      'usuario_user' => 'required|string',
      'perm_eliminar' => 'required|boolean',
    ]);

    if ($validate->fails()) {
			$dataMensaje = array(
				'status' => 'error',
				'code' => 200,
				'message' => 'El rango de fechas es inválido',
				'errors' => $validate->errors()
			);
    } else {
      $JwtAuth = new \App\Helpers\JwtAuth();
      $usuario_empresa = $request->input('usuario_empresa');
      $usuario_user = $request->input('usuario_user');
      $perm_eliminar = $request->input('perm_eliminar');
      
      $ingr_salida = $perm_eliminar ? "permitido" : "denegado";
      
      $updatePermEliminar = DB::table("teci_usuarios_acceso_modulos AS conf_acces")
      ->join("teci_usuarios_catalogo_modulos_acceso AS list_menu","conf_acces.menu","=","list_menu.id")
      ->join("main_empresas AS emp","conf_acces.empresa","=","emp.id")
      ->join("teci_usuarios_catalogo AS users","conf_acces.usuario","=","users.id")
      ->where([
        "list_menu.token_modulo_acceso" => config('modulos.tokens.cotizaciones'),
        "emp.empresa_token" => $usuario_empresa, 
        "users.usuario_token" => $usuario_user
      ])
      ->limit(1)
      ->update([
        "conf_acces.privilegio_elimina" => $perm_eliminar
      ]);
      
      if ($updatePermEliminar) {
        $titulo_ = "Permisos de para usuarios";
        $mensaje_user = "El permiso de tu usuario en el módulo de cotizaciones y requisiciones para eliminar información ha sido modificado";
        $JwtAuth->notificacionPushDevices($usuario_user, $titulo_, $mensaje_user);
        $dataMensaje = array("status" => "success", "code" => 200, "message" => "Permiso actualizado", "new_eliminar" => $ingr_salida);
      } else {
        $dataMensaje = array("status" => "error", "code" => 200, "message" => "Permiso no actualizado");
      }
    }
    return response()->json($dataMensaje, $dataMensaje['code']);
  }

  public function userModuloCotizacionesPermisosVerDocs(Request $request){
    $empresa = $request->get('malchut_ctx')->malchut_hotam;
    $usuario = $request->get('user_auth')->keter_davidic;

    if (!$empresa) {
      return response()->json(['status' => 'error','message' => 'Usuario no autenticado, debe seleccionar una empresa'], 428);
    }

    if (!$usuario) {
      return response()->json(['status' => 'error','message' => 'Usuario no autenticado'], 401);
    }

    $validate = \Validator::make($request->all(),[
      'usuario_empresa' => 'required|string',
      'usuario_user' => 'required|string',
      'perm_ver_docs' => 'required|boolean',
    ]);

    if ($validate->fails()) {
			$dataMensaje = array(
				'status' => 'error',
				'code' => 200,
				'message' => 'El rango de fechas es inválido',
				'errors' => $validate->errors()
			);
    } else {
      $JwtAuth = new \App\Helpers\JwtAuth();
      $usuario_empresa = $request->input('usuario_empresa');
      $usuario_user = $request->input('usuario_user');
      $perm_ver_docs = $request->input('perm_ver_docs');
      
      $ingr_salida = $perm_ver_docs ? "permitido" : "denegado";

      $updatePermVerDocs = DB::table("teci_usuarios_acceso_modulos AS conf_acces")
      ->join("teci_usuarios_catalogo_modulos_acceso AS list_menu","conf_acces.menu","=","list_menu.id")
      ->join("main_empresas AS emp","conf_acces.empresa","=","emp.id")
      ->join("teci_usuarios_catalogo AS users","conf_acces.usuario","=","users.id")
      ->where([
        "list_menu.token_modulo_acceso" => config('modulos.tokens.cotizaciones'),
        "emp.empresa_token" => $usuario_empresa, 
        "users.usuario_token" => $usuario_user
      ])
      ->limit(1)
      ->update([
        "conf_acces.privilegio_ver_docs" => $perm_ver_docs
      ]);
      
      if ($updatePermVerDocs) {
        $titulo_ = "Permisos de para usuarios";
        $mensaje_user = "El permiso de tu usuario en el módulo de cotizaciones y requisiciones para ver y descargar documentos ha sido modificado";
        $JwtAuth->notificacionPushDevices($usuario_user, $titulo_, $mensaje_user);
        $dataMensaje = array("status" => "success", "code" => 200, "message" => "Permiso actualizado", "new_ver_docs" => $ingr_salida);
      } else {
        $dataMensaje = array("status" => "error", "code" => 200, "message" => "Permiso no actualizado");
      }
    }
    return response()->json($dataMensaje, $dataMensaje['code']);
  }

  //proyectos
  public function userAccesoModuloProyectos(Request $request){
    $empresa = $request->get('malchut_ctx')->malchut_hotam;
    $usuario = $request->get('user_auth')->keter_davidic;

    if (!$empresa) {
      return response()->json(['status' => 'error','message' => 'Usuario no autenticado, debe seleccionar una empresa'], 428);
    }

    if (!$usuario) {
      return response()->json(['status' => 'error','message' => 'Usuario no autenticado'], 401);
    }

    $validate = \Validator::make($request->all(),[
      'usuario_empresa' => 'required|string',
      'usuario_user' => 'required|string',
      'acceso' => 'required|boolean',
    ]);

    if ($validate->fails()) {
			$dataMensaje = array(
				'status' => 'error',
				'code' => 200,
				'message' => 'El rango de fechas es inválido',
				'errors' => $validate->errors()
			);
    } else {
      $JwtAuth = new \App\Helpers\JwtAuth();
      $usuario_empresa = $request->input('usuario_empresa');
      $usuario_user = $request->input('usuario_user');
      $acceso = $request->input('acceso');
      
      $empresa_id = DB::table("main_empresas")->where("empresa_token",$usuario_empresa)->value("id");
      $usuario_id = DB::table("teci_usuarios_catalogo")->where("usuario_token",$usuario_user)->value("id");
      
      $accessSSICQuery = DB::table("teci_usuarios_acceso_modulos AS conf_acces")
      ->join("teci_usuarios_catalogo_modulos_acceso AS list_menu","conf_acces.menu","=","list_menu.id")
      ->where([
        "list_menu.token_modulo_acceso" => config('modulos.tokens.gestion_proyectos'),
        "conf_acces.empresa" => $empresa_id, 
        "conf_acces.usuario" => $usuario_id
      ])
      ->select("conf_acces.id AS conf_id","conf_acces.privilegio_acceso")
      ->first();

      if ($accessSSICQuery) {
        DB::table("teci_usuarios_acceso_modulos")
        ->where("id",$accessSSICQuery->conf_id)
        ->limit(1)
        ->update([
          "privilegio_acceso" => $acceso
        ]);
                
        $titulo_ = "Permisos de para usuarios";
        $mensaje_user = "El permiso de acceso al módulo de proyectos de tu usuario ha sido modificado";
        $JwtAuth->notificacionPushDevices($usuario_user, $titulo_, $mensaje_user);
        $dataMensaje = array("status" => "success", "code" => 200, "message" => "Permiso actualizado", "new_acceso" => $acceso);
      } else {
        $modulo_id = DB::table("teci_usuarios_catalogo_modulos_acceso")->where("token_modulo_acceso",config('modulos.tokens.gestion_proyectos'))->value("id");
        
        DB::table("teci_usuarios_acceso_modulos")
        ->insert(
          array(
            "empresa" => $empresa_id,
            "usuario" => $usuario_id,
            "menu" => $modulo_id,
            "privilegio_acceso" =>  TRUE,
            "coordinador" => 1,
          )
        );

        $titulo_ = "Permisos de para usuarios";
        $mensaje_user = "El permiso de acceso al módulo de proyectos de tu usuario ha sido registrado";
        $JwtAuth->notificacionPushDevices($usuario_user, $titulo_, $mensaje_user);
        $dataMensaje = array("status" => "success", "code" => 200, "message" => "Permiso actualizado", "new_acceso" => $acceso);
      }
    }
    return response()->json($dataMensaje, $dataMensaje['code']);
  }

  public function userModuloProyectosPermisosCrear(Request $request){
    $empresa = $request->get('malchut_ctx')->malchut_hotam;
    $usuario = $request->get('user_auth')->keter_davidic;

    if (!$empresa) {
      return response()->json(['status' => 'error','message' => 'Usuario no autenticado, debe seleccionar una empresa'], 428);
    }

    if (!$usuario) {
      return response()->json(['status' => 'error','message' => 'Usuario no autenticado'], 401);
    }

    $validate = \Validator::make($request->all(),[
      'usuario_empresa' => 'required|string',
      'usuario_user' => 'required|string',
      'perm_crear' => 'required|boolean',
    ]);

    if ($validate->fails()) {
			$dataMensaje = array(
				'status' => 'error',
				'code' => 200,
				'message' => 'El rango de fechas es inválido',
				'errors' => $validate->errors()
			);
    } else {
      $JwtAuth = new \App\Helpers\JwtAuth();
      $usuario_empresa = $request->input('usuario_empresa');
      $usuario_user = $request->input('usuario_user');
      $perm_crear = $request->input('perm_crear');

      $ingr_salida = $perm_crear ? "permitido" : "denegado";
      
      $updatePermCrear = DB::table("teci_usuarios_acceso_modulos AS conf_acces")
      ->join("teci_usuarios_catalogo_modulos_acceso AS list_menu","conf_acces.menu","=","list_menu.id")
      ->join("main_empresas AS emp","conf_acces.empresa","=","emp.id")
      ->join("teci_usuarios_catalogo AS users","conf_acces.usuario","=","users.id")
      ->where([
        "list_menu.token_modulo_acceso" => config('modulos.tokens.gestion_proyectos'),
        "emp.empresa_token" => $usuario_empresa, 
        "users.usuario_token" => $usuario_user
      ])
      ->limit(1)
      ->update([
        "conf_acces.privilegio_crear" => $perm_crear
      ]);
      
      if ($updatePermCrear) {
        $titulo_ = "Permisos de para usuarios";
        $mensaje_user = "El permiso de tu usuario en el módulo de proyectos para registrar ha sido modificado";
        $JwtAuth->notificacionPushDevices($usuario_user, $titulo_, $mensaje_user);
        $dataMensaje = array("status" => "success", "code" => 200, "message" => "Permiso actualizado", "new_crear" => $ingr_salida);
      } else {
        $dataMensaje = array("status" => "error", "code" => 200, "message" => "Permiso no actualizado");
      }
    }
    return response()->json($dataMensaje, $dataMensaje['code']);
  }

  public function userModuloProyectosPermisosEditar(Request $request){
    $empresa = $request->get('malchut_ctx')->malchut_hotam;
    $usuario = $request->get('user_auth')->keter_davidic;

    if (!$empresa) {
      return response()->json(['status' => 'error','message' => 'Usuario no autenticado, debe seleccionar una empresa'], 428);
    }

    if (!$usuario) {
      return response()->json(['status' => 'error','message' => 'Usuario no autenticado'], 401);
    }

    $validate = \Validator::make($request->all(),[
      'usuario_empresa' => 'required|string',
      'usuario_user' => 'required|string',
      'perm_editar' => 'required|boolean',
    ]);

    if ($validate->fails()) {
			$dataMensaje = array(
				'status' => 'error',
				'code' => 200,
				'message' => 'El rango de fechas es inválido',
				'errors' => $validate->errors()
			);
    } else {
      $JwtAuth = new \App\Helpers\JwtAuth();
      $usuario_empresa = $request->input('usuario_empresa');
      $usuario_user = $request->input('usuario_user');
      $perm_editar = $request->input('perm_editar');
      
      $ingr_salida = $perm_editar ? "permitido" : "denegado";
      
      $updatePermEditar = DB::table("teci_usuarios_acceso_modulos AS conf_acces")
      ->join("teci_usuarios_catalogo_modulos_acceso AS list_menu","conf_acces.menu","=","list_menu.id")
      ->join("main_empresas AS emp","conf_acces.empresa","=","emp.id")
      ->join("teci_usuarios_catalogo AS users","conf_acces.usuario","=","users.id")
      ->where([
        "list_menu.token_modulo_acceso" => config('modulos.tokens.gestion_proyectos'),
        "emp.empresa_token" => $usuario_empresa, 
        "users.usuario_token" => $usuario_user
      ])
      ->limit(1)
      ->update([
        "conf_acces.privilegio_editar" => $perm_editar
      ]);
      
      if ($updatePermEditar) {
        $titulo_ = "Permisos de para usuarios";
        $mensaje_user = "El permiso de tu usuario en el módulo de proyectos para actualizar información ha sido modificado";
        $JwtAuth->notificacionPushDevices($usuario_user, $titulo_, $mensaje_user);
        $dataMensaje = array("status" => "success", "code" => 200, "message" => "Permiso actualizado", "new_editar" => $ingr_salida);
      } else {
        $dataMensaje = array("status" => "error", "code" => 200, "message" => "Permiso no actualizado");
      }
    }
    return response()->json($dataMensaje, $dataMensaje['code']);
  }

  public function userModuloProyectosPermisosConsultar(Request $request){
    $empresa = $request->get('malchut_ctx')->malchut_hotam;
    $usuario = $request->get('user_auth')->keter_davidic;

    if (!$empresa) {
      return response()->json(['status' => 'error','message' => 'Usuario no autenticado, debe seleccionar una empresa'], 428);
    }

    if (!$usuario) {
      return response()->json(['status' => 'error','message' => 'Usuario no autenticado'], 401);
    }

    $validate = \Validator::make($request->all(),[
      'usuario_empresa' => 'required|string',
      'usuario_user' => 'required|string',
      'perm_consulta' => 'required|boolean',
    ]);

    if ($validate->fails()) {
			$dataMensaje = array(
				'status' => 'error',
				'code' => 200,
				'message' => 'El rango de fechas es inválido',
				'errors' => $validate->errors()
			);
    } else {
      $JwtAuth = new \App\Helpers\JwtAuth();
      $usuario_empresa = $request->input('usuario_empresa');
      $usuario_user = $request->input('usuario_user');
      $perm_consulta = $request->input('perm_consulta');
      
      $ingr_salida = $perm_consulta ? "permitido" : "denegado";
      
      $updatePermConsultar = DB::table("teci_usuarios_acceso_modulos AS conf_acces")
      ->join("teci_usuarios_catalogo_modulos_acceso AS list_menu","conf_acces.menu","=","list_menu.id")
      ->join("main_empresas AS emp","conf_acces.empresa","=","emp.id")
      ->join("teci_usuarios_catalogo AS users","conf_acces.usuario","=","users.id")
      ->where([
        "list_menu.token_modulo_acceso" => config('modulos.tokens.gestion_proyectos'),
        "emp.empresa_token" => $usuario_empresa, 
        "users.usuario_token" => $usuario_user
      ])
      ->limit(1)
      ->update([
        "conf_acces.privilegio_consulta" => $perm_consulta
      ]);
      
      if ($updatePermConsultar) {
        $titulo_ = "Permisos de para usuarios";
        $mensaje_user = "El permiso de tu usuario en el módulo de proyectos para consultar información ha sido modificado";
        $JwtAuth->notificacionPushDevices($usuario_user, $titulo_, $mensaje_user);
        $dataMensaje = array("status" => "success", "code" => 200, "message" => "Permiso actualizado", "new_consultar" => $ingr_salida);
      } else {
        $dataMensaje = array("status" => "error", "code" => 200, "message" => "Permiso no actualizado");
      }
    }
    return response()->json($dataMensaje, $dataMensaje['code']);
  }

  public function userModuloProyectosPermisosCancelar(Request $request){
    $empresa = $request->get('malchut_ctx')->malchut_hotam;
    $usuario = $request->get('user_auth')->keter_davidic;

    if (!$empresa) {
      return response()->json(['status' => 'error','message' => 'Usuario no autenticado, debe seleccionar una empresa'], 428);
    }

    if (!$usuario) {
      return response()->json(['status' => 'error','message' => 'Usuario no autenticado'], 401);
    }

    $validate = \Validator::make($request->all(),[
      'usuario_empresa' => 'required|string',
      'usuario_user' => 'required|string',
      'perm_cancelar' => 'required|boolean',
    ]);

    if ($validate->fails()) {
			$dataMensaje = array(
				'status' => 'error',
				'code' => 200,
				'message' => 'El rango de fechas es inválido',
				'errors' => $validate->errors()
			);
    } else {
      $JwtAuth = new \App\Helpers\JwtAuth();
      $usuario_empresa = $request->input('usuario_empresa');
      $usuario_user = $request->input('usuario_user');
      $perm_cancelar = $request->input('perm_cancelar');
      
      $ingr_salida = $perm_cancelar ? "permitido" : "denegado";
      
      $updatePermCancelar = DB::table("teci_usuarios_acceso_modulos AS conf_acces")
      ->join("teci_usuarios_catalogo_modulos_acceso AS list_menu","conf_acces.menu","=","list_menu.id")
      ->join("main_empresas AS emp","conf_acces.empresa","=","emp.id")
      ->join("teci_usuarios_catalogo AS users","conf_acces.usuario","=","users.id")
      ->where([
        "list_menu.token_modulo_acceso" => config('modulos.tokens.gestion_proyectos'),
        "emp.empresa_token" => $usuario_empresa, 
        "users.usuario_token" => $usuario_user
      ])
      ->limit(1)
      ->update([
        "conf_acces.privilegio_cancelar" => $perm_cancelar
      ]);
      
      if ($updatePermCancelar) {
        $titulo_ = "Permisos de para usuarios";
        $mensaje_user = "El permiso de tu usuario en el módulo de proyectos para cancelar información ha sido modificado";
        $JwtAuth->notificacionPushDevices($usuario_user, $titulo_, $mensaje_user);
        $dataMensaje = array("status" => "success", "code" => 200, "message" => "Permiso actualizado", "new_cancelar" => $ingr_salida);
      } else {
        $dataMensaje = array("status" => "error", "code" => 200, "message" => "Permiso no actualizado");
      }
    }
    return response()->json($dataMensaje, $dataMensaje['code']);
  }

  public function userModuloProyectosPermisosEliminar(Request $request){
    $empresa = $request->get('malchut_ctx')->malchut_hotam;
    $usuario = $request->get('user_auth')->keter_davidic;

    if (!$empresa) {
      return response()->json(['status' => 'error','message' => 'Usuario no autenticado, debe seleccionar una empresa'], 428);
    }

    if (!$usuario) {
      return response()->json(['status' => 'error','message' => 'Usuario no autenticado'], 401);
    }

    $validate = \Validator::make($request->all(),[
      'usuario_empresa' => 'required|string',
      'usuario_user' => 'required|string',
      'perm_eliminar' => 'required|boolean',
    ]);

    if ($validate->fails()) {
			$dataMensaje = array(
				'status' => 'error',
				'code' => 200,
				'message' => 'El rango de fechas es inválido',
				'errors' => $validate->errors()
			);
    } else {
      $JwtAuth = new \App\Helpers\JwtAuth();
      $usuario_empresa = $request->input('usuario_empresa');
      $usuario_user = $request->input('usuario_user');
      $perm_eliminar = $request->input('perm_eliminar');
      
      $ingr_salida = $perm_eliminar ? "permitido" : "denegado";
      
      $updatePermEliminar = DB::table("teci_usuarios_acceso_modulos AS conf_acces")
      ->join("teci_usuarios_catalogo_modulos_acceso AS list_menu","conf_acces.menu","=","list_menu.id")
      ->join("main_empresas AS emp","conf_acces.empresa","=","emp.id")
      ->join("teci_usuarios_catalogo AS users","conf_acces.usuario","=","users.id")
      ->where([
        "list_menu.token_modulo_acceso" => config('modulos.tokens.gestion_proyectos'),
        "emp.empresa_token" => $usuario_empresa, 
        "users.usuario_token" => $usuario_user
      ])
      ->limit(1)
      ->update([
        "conf_acces.privilegio_elimina" => $perm_eliminar
      ]);
      
      if ($updatePermEliminar) {
        $titulo_ = "Permisos de para usuarios";
        $mensaje_user = "El permiso de tu usuario en el módulo de proyectos para eliminar información ha sido modificado";
        $JwtAuth->notificacionPushDevices($usuario_user, $titulo_, $mensaje_user);
        $dataMensaje = array("status" => "success", "code" => 200, "message" => "Permiso actualizado", "new_eliminar" => $ingr_salida);
      } else {
        $dataMensaje = array("status" => "error", "code" => 200, "message" => "Permiso no actualizado");
      }
    }
    return response()->json($dataMensaje, $dataMensaje['code']);
  }

  public function userModuloProyectosPermisosVerDocs(Request $request){
    $empresa = $request->get('malchut_ctx')->malchut_hotam;
    $usuario = $request->get('user_auth')->keter_davidic;

    if (!$empresa) {
      return response()->json(['status' => 'error','message' => 'Usuario no autenticado, debe seleccionar una empresa'], 428);
    }

    if (!$usuario) {
      return response()->json(['status' => 'error','message' => 'Usuario no autenticado'], 401);
    }

    $validate = \Validator::make($request->all(),[
      'usuario_empresa' => 'required|string',
      'usuario_user' => 'required|string',
      'perm_ver_docs' => 'required|boolean',
    ]);

    if ($validate->fails()) {
			$dataMensaje = array(
				'status' => 'error',
				'code' => 200,
				'message' => 'El rango de fechas es inválido',
				'errors' => $validate->errors()
			);
    } else {
      $JwtAuth = new \App\Helpers\JwtAuth();
      $usuario_empresa = $request->input('usuario_empresa');
      $usuario_user = $request->input('usuario_user');
      $perm_ver_docs = $request->input('perm_ver_docs');
      
      $ingr_salida = $perm_ver_docs ? "permitido" : "denegado";

      $updatePermVerDocs = DB::table("teci_usuarios_acceso_modulos AS conf_acces")
      ->join("teci_usuarios_catalogo_modulos_acceso AS list_menu","conf_acces.menu","=","list_menu.id")
      ->join("main_empresas AS emp","conf_acces.empresa","=","emp.id")
      ->join("teci_usuarios_catalogo AS users","conf_acces.usuario","=","users.id")
      ->where([
        "list_menu.token_modulo_acceso" => config('modulos.tokens.gestion_proyectos'),
        "emp.empresa_token" => $usuario_empresa, 
        "users.usuario_token" => $usuario_user
      ])
      ->limit(1)
      ->update([
        "conf_acces.privilegio_ver_docs" => $perm_ver_docs
      ]);
      
      if ($updatePermVerDocs) {
        $titulo_ = "Permisos de para usuarios";
        $mensaje_user = "El permiso de tu usuario en el módulo de proyectos para ver y descargar documentos ha sido modificado";
        $JwtAuth->notificacionPushDevices($usuario_user, $titulo_, $mensaje_user);
        $dataMensaje = array("status" => "success", "code" => 200, "message" => "Permiso actualizado", "new_ver_docs" => $ingr_salida);
      } else {
        $dataMensaje = array("status" => "error", "code" => 200, "message" => "Permiso no actualizado");
      }
    }
    return response()->json($dataMensaje, $dataMensaje['code']);
  }

  //asociados
  public function userAccesoModuloTercerosAssociates(Request $request){
    $empresa = $request->get('malchut_ctx')->malchut_hotam;
    $usuario = $request->get('user_auth')->keter_davidic;

    if (!$empresa) {
      return response()->json(['status' => 'error','message' => 'Usuario no autenticado, debe seleccionar una empresa'], 428);
    }

    if (!$usuario) {
      return response()->json(['status' => 'error','message' => 'Usuario no autenticado'], 401);
    }

    $validate = \Validator::make($request->all(),[
      'usuario_empresa' => 'required|string',
      'usuario_user' => 'required|string',
      'acceso' => 'required|boolean',
    ]);

    if ($validate->fails()) {
			$dataMensaje = array(
				'status' => 'error',
				'code' => 200,
				'message' => 'El rango de fechas es inválido',
				'errors' => $validate->errors()
			);
    } else {
      $JwtAuth = new \App\Helpers\JwtAuth();
      $usuario_empresa = $request->input('usuario_empresa');
      $usuario_user = $request->input('usuario_user');
      $acceso = $request->input('acceso');
      
      $empresa_id = DB::table("main_empresas")->where("empresa_token",$usuario_empresa)->value("id");
      $usuario_id = DB::table("teci_usuarios_catalogo")->where("usuario_token",$usuario_user)->value("id");
      
      $accessSSICQuery = DB::table("teci_usuarios_acceso_modulos AS conf_acces")
      ->join("teci_usuarios_catalogo_modulos_acceso AS list_menu","conf_acces.menu","=","list_menu.id")
      ->where([
        "list_menu.token_modulo_acceso" => config('modulos.tokens.ter_asoc'),
        "conf_acces.empresa" => $empresa_id, 
        "conf_acces.usuario" => $usuario_id
      ])
      ->select("conf_acces.id AS conf_id","conf_acces.privilegio_acceso")
      ->first();

      if ($accessSSICQuery) {
        $updateAccesoMenu = DB::table("teci_usuarios_acceso_modulos")
        ->where("id",$accessSSICQuery->conf_id)
        ->limit(1)
        ->update([
          "privilegio_acceso" => $acceso
        ]);
                
        $titulo_ = "Permisos de para usuarios";
        $mensaje_user = "El permiso de acceso a todos los módulos de asociados (terceros) de tu usuario ha sido modificado";
        $JwtAuth->notificacionPushDevices($usuario_user, $titulo_, $mensaje_user);
        $dataMensaje = array("status" => "success", "code" => 200, "message" => "Permiso actualizado", "new_acceso" => $acceso);
      } else {
        $modulo_id = DB::table("teci_usuarios_catalogo_modulos_acceso")->where("token_modulo_acceso",config('modulos.tokens.ter_asoc'))->value("id");
        
        DB::table("teci_usuarios_acceso_modulos")
        ->insert(
          array(
            "empresa" => $empresa_id,
            "usuario" => $usuario_id,
            "menu" => $modulo_id,
            "privilegio_acceso" =>  TRUE,
            "coordinador" => 1,
          )
        );

        $titulo_ = "Permisos de para usuarios";
        $mensaje_user = "El permiso de acceso a todos los módulos de asociados (terceros) de tu usuario ha sido registrado";
        $JwtAuth->notificacionPushDevices($usuario_user, $titulo_, $mensaje_user);
        $dataMensaje = array("status" => "success", "code" => 200, "message" => "Permiso actualizado", "new_acceso" => $acceso);
      }
    }
    return response()->json($dataMensaje, $dataMensaje['code']);
  }

  public function userModuloTercerosAssociatesPermisosCrear(Request $request){
    $empresa = $request->get('malchut_ctx')->malchut_hotam;
    $usuario = $request->get('user_auth')->keter_davidic;

    if (!$empresa) {
      return response()->json(['status' => 'error','message' => 'Usuario no autenticado, debe seleccionar una empresa'], 428);
    }

    if (!$usuario) {
      return response()->json(['status' => 'error','message' => 'Usuario no autenticado'], 401);
    }

    $validate = \Validator::make($request->all(),[
      'usuario_empresa' => 'required|string',
      'usuario_user' => 'required|string',
      'perm_crear' => 'required|boolean',
    ]);

    if ($validate->fails()) {
			$dataMensaje = array(
				'status' => 'error',
				'code' => 200,
				'message' => 'El rango de fechas es inválido',
				'errors' => $validate->errors()
			);
    } else {
      $JwtAuth = new \App\Helpers\JwtAuth();
      $usuario_empresa = $request->input('usuario_empresa');
      $usuario_user = $request->input('usuario_user');
      $perm_crear = $request->input('perm_crear');

      $ingr_salida = $perm_crear ? "permitido" : "denegado";
      
      $updatePermCrear = DB::table("teci_usuarios_acceso_modulos AS conf_acces")
      ->join("teci_usuarios_catalogo_modulos_acceso AS list_menu","conf_acces.menu","=","list_menu.id")
      ->join("main_empresas AS emp","conf_acces.empresa","=","emp.id")
      ->join("teci_usuarios_catalogo AS users","conf_acces.usuario","=","users.id")
      ->where([
        "list_menu.token_modulo_acceso" => config('modulos.tokens.ter_asoc'),
        "emp.empresa_token" => $usuario_empresa, 
        "users.usuario_token" => $usuario_user
      ])
      ->limit(1)
      ->update([
        "conf_acces.privilegio_crear" => $perm_crear
      ]);
      
      if ($updatePermCrear) {
        $titulo_ = "Permisos de para usuarios";
        $mensaje_user = "El permiso de tu usuario en todos los módulos de asociados (terceros) para registrar ha sido modificado";
        $JwtAuth->notificacionPushDevices($usuario_user, $titulo_, $mensaje_user);
        $dataMensaje = array("status" => "success", "code" => 200, "message" => "Permiso actualizado", "new_crear" => $ingr_salida);
      } else {
        $dataMensaje = array("status" => "error", "code" => 200, "message" => "Permiso no actualizado");
      }
    }
    return response()->json($dataMensaje, $dataMensaje['code']);
  }

  public function userModuloTercerosAssociatesPermisosEditar(Request $request){
    $empresa = $request->get('malchut_ctx')->malchut_hotam;
    $usuario = $request->get('user_auth')->keter_davidic;

    if (!$empresa) {
      return response()->json(['status' => 'error','message' => 'Usuario no autenticado, debe seleccionar una empresa'], 428);
    }

    if (!$usuario) {
      return response()->json(['status' => 'error','message' => 'Usuario no autenticado'], 401);
    }

    $validate = \Validator::make($request->all(),[
      'usuario_empresa' => 'required|string',
      'usuario_user' => 'required|string',
      'perm_editar' => 'required|boolean',
    ]);

    if ($validate->fails()) {
			$dataMensaje = array(
				'status' => 'error',
				'code' => 200,
				'message' => 'El rango de fechas es inválido',
				'errors' => $validate->errors()
			);
    } else {
      $JwtAuth = new \App\Helpers\JwtAuth();
      $usuario_empresa = $request->input('usuario_empresa');
      $usuario_user = $request->input('usuario_user');
      $perm_editar = $request->input('perm_editar');
      
      $ingr_salida = $perm_editar ? "permitido" : "denegado";
      
      $updatePermEditar = DB::table("teci_usuarios_acceso_modulos AS conf_acces")
      ->join("teci_usuarios_catalogo_modulos_acceso AS list_menu","conf_acces.menu","=","list_menu.id")
      ->join("main_empresas AS emp","conf_acces.empresa","=","emp.id")
      ->join("teci_usuarios_catalogo AS users","conf_acces.usuario","=","users.id")
      ->where([
        "list_menu.token_modulo_acceso" => config('modulos.tokens.ter_asoc'),
        "emp.empresa_token" => $usuario_empresa, 
        "users.usuario_token" => $usuario_user
      ])
      ->limit(1)
      ->update([
        "conf_acces.privilegio_editar" => $perm_editar
      ]);
      
      if ($updatePermEditar) {
        $titulo_ = "Permisos de para usuarios";
        $mensaje_user = "El permiso de tu usuario en todos los módulos de asociados (terceros) para actualizar información ha sido modificado";
        $JwtAuth->notificacionPushDevices($usuario_user, $titulo_, $mensaje_user);
        $dataMensaje = array("status" => "success", "code" => 200, "message" => "Permiso actualizado", "new_editar" => $ingr_salida);
      } else {
        $dataMensaje = array("status" => "error", "code" => 200, "message" => "Permiso no actualizado");
      }
    }
    return response()->json($dataMensaje, $dataMensaje['code']);
  }

  public function userModuloTercerosAssociatesPermisosConsultar(Request $request){
    $empresa = $request->get('malchut_ctx')->malchut_hotam;
    $usuario = $request->get('user_auth')->keter_davidic;

    if (!$empresa) {
      return response()->json(['status' => 'error','message' => 'Usuario no autenticado, debe seleccionar una empresa'], 428);
    }

    if (!$usuario) {
      return response()->json(['status' => 'error','message' => 'Usuario no autenticado'], 401);
    }

    $validate = \Validator::make($request->all(),[
      'usuario_empresa' => 'required|string',
      'usuario_user' => 'required|string',
      'perm_consulta' => 'required|boolean',
    ]);

    if ($validate->fails()) {
			$dataMensaje = array(
				'status' => 'error',
				'code' => 200,
				'message' => 'El rango de fechas es inválido',
				'errors' => $validate->errors()
			);
    } else {
      $JwtAuth = new \App\Helpers\JwtAuth();
      $usuario_empresa = $request->input('usuario_empresa');
      $usuario_user = $request->input('usuario_user');
      $perm_consulta = $request->input('perm_consulta');
      
      $ingr_salida = $perm_consulta ? "permitido" : "denegado";
      
      $updatePermConsultar = DB::table("teci_usuarios_acceso_modulos AS conf_acces")
      ->join("teci_usuarios_catalogo_modulos_acceso AS list_menu","conf_acces.menu","=","list_menu.id")
      ->join("main_empresas AS emp","conf_acces.empresa","=","emp.id")
      ->join("teci_usuarios_catalogo AS users","conf_acces.usuario","=","users.id")
      ->where([
        "list_menu.token_modulo_acceso" => config('modulos.tokens.ter_asoc'),
        "emp.empresa_token" => $usuario_empresa, 
        "users.usuario_token" => $usuario_user
      ])
      ->limit(1)
      ->update([
        "conf_acces.privilegio_consulta" => $perm_consulta
      ]);
      
      if ($updatePermConsultar) {
        $titulo_ = "Permisos de para usuarios";
        $mensaje_user = "El permiso de tu usuario en todos los módulos de asociados (terceros) para consultar información ha sido modificado";
        $JwtAuth->notificacionPushDevices($usuario_user, $titulo_, $mensaje_user);
        $dataMensaje = array("status" => "success", "code" => 200, "message" => "Permiso actualizado", "new_consultar" => $ingr_salida);
      } else {
        $dataMensaje = array("status" => "error", "code" => 200, "message" => "Permiso no actualizado");
      }
    }
    return response()->json($dataMensaje, $dataMensaje['code']);
  }

  public function userModuloTercerosAssociatesPermisosCancelar(Request $request){
    $empresa = $request->get('malchut_ctx')->malchut_hotam;
    $usuario = $request->get('user_auth')->keter_davidic;

    if (!$empresa) {
      return response()->json(['status' => 'error','message' => 'Usuario no autenticado, debe seleccionar una empresa'], 428);
    }

    if (!$usuario) {
      return response()->json(['status' => 'error','message' => 'Usuario no autenticado'], 401);
    }

    $validate = \Validator::make($request->all(),[
      'usuario_empresa' => 'required|string',
      'usuario_user' => 'required|string',
      'perm_cancelar' => 'required|boolean',
    ]);

    if ($validate->fails()) {
			$dataMensaje = array(
				'status' => 'error',
				'code' => 200,
				'message' => 'El rango de fechas es inválido',
				'errors' => $validate->errors()
			);
    } else {
      $JwtAuth = new \App\Helpers\JwtAuth();
      $usuario_empresa = $request->input('usuario_empresa');
      $usuario_user = $request->input('usuario_user');
      $perm_cancelar = $request->input('perm_cancelar');
      
      $ingr_salida = $perm_cancelar ? "permitido" : "denegado";
      
      $updatePermCancelar = DB::table("teci_usuarios_acceso_modulos AS conf_acces")
      ->join("teci_usuarios_catalogo_modulos_acceso AS list_menu","conf_acces.menu","=","list_menu.id")
      ->join("main_empresas AS emp","conf_acces.empresa","=","emp.id")
      ->join("teci_usuarios_catalogo AS users","conf_acces.usuario","=","users.id")
      ->where([
        "list_menu.token_modulo_acceso" => config('modulos.tokens.ter_asoc'),
        "emp.empresa_token" => $usuario_empresa, 
        "users.usuario_token" => $usuario_user
      ])
      ->limit(1)
      ->update([
        "conf_acces.privilegio_cancelar" => $perm_cancelar
      ]);
      
      if ($updatePermCancelar) {
        $titulo_ = "Permisos de para usuarios";
        $mensaje_user = "El permiso de tu usuario en todos los módulos de asociados (terceros) para cancelar información ha sido modificado";
        $JwtAuth->notificacionPushDevices($usuario_user, $titulo_, $mensaje_user);
        $dataMensaje = array("status" => "success", "code" => 200, "message" => "Permiso actualizado", "new_cancelar" => $ingr_salida);
      } else {
        $dataMensaje = array("status" => "error", "code" => 200, "message" => "Permiso no actualizado");
      }
    }
    return response()->json($dataMensaje, $dataMensaje['code']);
  }

  public function userModuloTercerosAssociatesPermisosEliminar(Request $request){
    $empresa = $request->get('malchut_ctx')->malchut_hotam;
    $usuario = $request->get('user_auth')->keter_davidic;

    if (!$empresa) {
      return response()->json(['status' => 'error','message' => 'Usuario no autenticado, debe seleccionar una empresa'], 428);
    }

    if (!$usuario) {
      return response()->json(['status' => 'error','message' => 'Usuario no autenticado'], 401);
    }

    $validate = \Validator::make($request->all(),[
      'usuario_empresa' => 'required|string',
      'usuario_user' => 'required|string',
      'perm_eliminar' => 'required|boolean',
    ]);

    if ($validate->fails()) {
			$dataMensaje = array(
				'status' => 'error',
				'code' => 200,
				'message' => 'El rango de fechas es inválido',
				'errors' => $validate->errors()
			);
    } else {
      $JwtAuth = new \App\Helpers\JwtAuth();
      $usuario_empresa = $request->input('usuario_empresa');
      $usuario_user = $request->input('usuario_user');
      $perm_eliminar = $request->input('perm_eliminar');
      
      $ingr_salida = $perm_eliminar ? "permitido" : "denegado";
      
      $updatePermEliminar = DB::table("teci_usuarios_acceso_modulos AS conf_acces")
      ->join("teci_usuarios_catalogo_modulos_acceso AS list_menu","conf_acces.menu","=","list_menu.id")
      ->join("main_empresas AS emp","conf_acces.empresa","=","emp.id")
      ->join("teci_usuarios_catalogo AS users","conf_acces.usuario","=","users.id")
      ->where([
        "list_menu.token_modulo_acceso" => config('modulos.tokens.ter_asoc'),
        "emp.empresa_token" => $usuario_empresa, 
        "users.usuario_token" => $usuario_user
      ])
      ->limit(1)
      ->update([
        "conf_acces.privilegio_elimina" => $perm_eliminar
      ]);
      
      if ($updatePermEliminar) {
        $titulo_ = "Permisos de para usuarios";
        $mensaje_user = "El permiso de tu usuario en todos los módulos de asociados (terceros) para eliminar información ha sido modificado";
        $JwtAuth->notificacionPushDevices($usuario_user, $titulo_, $mensaje_user);
        $dataMensaje = array("status" => "success", "code" => 200, "message" => "Permiso actualizado", "new_eliminar" => $ingr_salida);
      } else {
        $dataMensaje = array("status" => "error", "code" => 200, "message" => "Permiso no actualizado");
      }
    }
    return response()->json($dataMensaje, $dataMensaje['code']);
  }

  public function userModuloTercerosAssociatesPermisosVerDocs(Request $request){
    $empresa = $request->get('malchut_ctx')->malchut_hotam;
    $usuario = $request->get('user_auth')->keter_davidic;

    if (!$empresa) {
      return response()->json(['status' => 'error','message' => 'Usuario no autenticado, debe seleccionar una empresa'], 428);
    }

    if (!$usuario) {
      return response()->json(['status' => 'error','message' => 'Usuario no autenticado'], 401);
    }

    $validate = \Validator::make($request->all(),[
      'usuario_empresa' => 'required|string',
      'usuario_user' => 'required|string',
      'perm_ver_docs' => 'required|boolean',
    ]);

    if ($validate->fails()) {
			$dataMensaje = array(
				'status' => 'error',
				'code' => 200,
				'message' => 'El rango de fechas es inválido',
				'errors' => $validate->errors()
			);
    } else {
      $JwtAuth = new \App\Helpers\JwtAuth();
      $usuario_empresa = $request->input('usuario_empresa');
      $usuario_user = $request->input('usuario_user');
      $perm_ver_docs = $request->input('perm_ver_docs');
      
      $ingr_salida = $perm_ver_docs ? "permitido" : "denegado";

      $updatePermVerDocs = DB::table("teci_usuarios_acceso_modulos AS conf_acces")
      ->join("teci_usuarios_catalogo_modulos_acceso AS list_menu","conf_acces.menu","=","list_menu.id")
      ->join("main_empresas AS emp","conf_acces.empresa","=","emp.id")
      ->join("teci_usuarios_catalogo AS users","conf_acces.usuario","=","users.id")
      ->where([
        "list_menu.token_modulo_acceso" => config('modulos.tokens.ter_asoc'),
        "emp.empresa_token" => $usuario_empresa, 
        "users.usuario_token" => $usuario_user
      ])
      ->limit(1)
      ->update([
        "conf_acces.privilegio_ver_docs" => $perm_ver_docs
      ]);
      
      if ($updatePermVerDocs) {
        $titulo_ = "Permisos de para usuarios";
        $mensaje_user = "El permiso de tu usuario en todos los módulos de asociados (terceros) para ver y descargar documentos ha sido modificado";
        $JwtAuth->notificacionPushDevices($usuario_user, $titulo_, $mensaje_user);
        $dataMensaje = array("status" => "success", "code" => 200, "message" => "Permiso actualizado", "new_ver_docs" => $ingr_salida);
      } else {
        $dataMensaje = array("status" => "error", "code" => 200, "message" => "Permiso no actualizado");
      }
    }
    return response()->json($dataMensaje, $dataMensaje['code']);
  }

  //clientes
  public function userAccesoModuloTercerosClientes(Request $request){
    $empresa = $request->get('malchut_ctx')->malchut_hotam;
    $usuario = $request->get('user_auth')->keter_davidic;

    if (!$empresa) {
      return response()->json(['status' => 'error','message' => 'Usuario no autenticado, debe seleccionar una empresa'], 428);
    }

    if (!$usuario) {
      return response()->json(['status' => 'error','message' => 'Usuario no autenticado'], 401);
    }

    $validate = \Validator::make($request->all(),[
      'usuario_empresa' => 'required|string',
      'usuario_user' => 'required|string',
      'acceso' => 'required|boolean',
    ]);

    if ($validate->fails()) {
			$dataMensaje = array(
				'status' => 'error',
				'code' => 200,
				'message' => 'El rango de fechas es inválido',
				'errors' => $validate->errors()
			);
    } else {
      $JwtAuth = new \App\Helpers\JwtAuth();
      $usuario_empresa = $request->input('usuario_empresa');
      $usuario_user = $request->input('usuario_user');
      $acceso = $request->input('acceso');
      
      $empresa_id = DB::table("main_empresas")->where("empresa_token",$usuario_empresa)->value("id");
      $usuario_id = DB::table("teci_usuarios_catalogo")->where("usuario_token",$usuario_user)->value("id");
      
      $accessSSICQuery = DB::table("teci_usuarios_acceso_modulos AS conf_acces")
      ->join("teci_usuarios_catalogo_modulos_acceso AS list_menu","conf_acces.menu","=","list_menu.id")
      ->where([
        "list_menu.token_modulo_acceso" => config('modulos.tokens.ter_cli'),
        "conf_acces.empresa" => $empresa_id, 
        "conf_acces.usuario" => $usuario_id
      ])
      ->select("conf_acces.id AS conf_id","conf_acces.privilegio_acceso")
      ->first();

      if ($accessSSICQuery) {
        DB::table("teci_usuarios_acceso_modulos")
        ->where("id",$accessSSICQuery->conf_id)
        ->limit(1)
        ->update([
          "privilegio_acceso" => $acceso
        ]);
                
        $titulo_ = "Permisos de para usuarios";
        $mensaje_user = "El permiso de acceso a todos los módulos de clientes (terceros) de tu usuario ha sido modificado";
        $JwtAuth->notificacionPushDevices($usuario_user, $titulo_, $mensaje_user);
        $dataMensaje = array("status" => "success", "code" => 200, "message" => "Permiso actualizado", "new_acceso" => $acceso);
      } else {
        $modulo_id = DB::table("teci_usuarios_catalogo_modulos_acceso")->where("token_modulo_acceso",config('modulos.tokens.ter_cli'))->value("id");
        
        DB::table("teci_usuarios_acceso_modulos")
        ->insert(
          array(
            "empresa" => $empresa_id,
            "usuario" => $usuario_id,
            "menu" => $modulo_id,
            "privilegio_acceso" =>  TRUE,
            "coordinador" => 1,
          )
        );

        $titulo_ = "Permisos de para usuarios";
        $mensaje_user = "El permiso de acceso a todos los módulos de clientes (terceros) de tu usuario ha sido registrado";
        $JwtAuth->notificacionPushDevices($usuario_user, $titulo_, $mensaje_user);
        $dataMensaje = array("status" => "success", "code" => 200, "message" => "Permiso actualizado", "new_acceso" => $acceso);
      }
    }
    return response()->json($dataMensaje, $dataMensaje['code']);
  }

  public function userTercerosClientesPermisosCrear(Request $request){
    $empresa = $request->get('malchut_ctx')->malchut_hotam;
    $usuario = $request->get('user_auth')->keter_davidic;

    if (!$empresa) {
      return response()->json(['status' => 'error','message' => 'Usuario no autenticado, debe seleccionar una empresa'], 428);
    }

    if (!$usuario) {
      return response()->json(['status' => 'error','message' => 'Usuario no autenticado'], 401);
    }

    $validate = \Validator::make($request->all(),[
      'usuario_empresa' => 'required|string',
      'usuario_user' => 'required|string',
      'perm_crear' => 'required|boolean',
    ]);

    if ($validate->fails()) {
			$dataMensaje = array(
				'status' => 'error',
				'code' => 200,
				'message' => 'El rango de fechas es inválido',
				'errors' => $validate->errors()
			);
    } else {
      $JwtAuth = new \App\Helpers\JwtAuth();
      $usuario_empresa = $request->input('usuario_empresa');
      $usuario_user = $request->input('usuario_user');
      $perm_crear = $request->input('perm_crear');

      $ingr_salida = $perm_crear ? "permitido" : "denegado";
      
      $updatePermCrear = DB::table("teci_usuarios_acceso_modulos AS conf_acces")
      ->join("teci_usuarios_catalogo_modulos_acceso AS list_menu","conf_acces.menu","=","list_menu.id")
      ->join("main_empresas AS emp","conf_acces.empresa","=","emp.id")
      ->join("teci_usuarios_catalogo AS users","conf_acces.usuario","=","users.id")
      ->where([
        "list_menu.token_modulo_acceso" => config('modulos.tokens.ter_cli'),
        "emp.empresa_token" => $usuario_empresa, 
        "users.usuario_token" => $usuario_user
      ])
      ->limit(1)
      ->update([
        "conf_acces.privilegio_crear" => $perm_crear
      ]);
      
      if ($updatePermCrear) {
        $titulo_ = "Permisos de para usuarios";
        $mensaje_user = "El permiso de tu usuario en todos los módulos de clientes (terceros) para registrar ha sido modificado";
        $JwtAuth->notificacionPushDevices($usuario_user, $titulo_, $mensaje_user);
        $dataMensaje = array("status" => "success", "code" => 200, "message" => "Permiso actualizado", "new_crear" => $ingr_salida);
      } else {
        $dataMensaje = array("status" => "error", "code" => 200, "message" => "Permiso no actualizado");
      }
    }
    return response()->json($dataMensaje, $dataMensaje['code']);
  }

  public function userTercerosClientesPermisosEditar(Request $request){
    $empresa = $request->get('malchut_ctx')->malchut_hotam;
    $usuario = $request->get('user_auth')->keter_davidic;

    if (!$empresa) {
      return response()->json(['status' => 'error','message' => 'Usuario no autenticado, debe seleccionar una empresa'], 428);
    }

    if (!$usuario) {
      return response()->json(['status' => 'error','message' => 'Usuario no autenticado'], 401);
    }

    $validate = \Validator::make($request->all(),[
      'usuario_empresa' => 'required|string',
      'usuario_user' => 'required|string',
      'perm_editar' => 'required|boolean',
    ]);

    if ($validate->fails()) {
			$dataMensaje = array(
				'status' => 'error',
				'code' => 200,
				'message' => 'El rango de fechas es inválido',
				'errors' => $validate->errors()
			);
    } else {
      $JwtAuth = new \App\Helpers\JwtAuth();
      $usuario_empresa = $request->input('usuario_empresa');
      $usuario_user = $request->input('usuario_user');
      $perm_editar = $request->input('perm_editar');
      
      $ingr_salida = $perm_editar ? "permitido" : "denegado";
      
      $updatePermEditar = DB::table("teci_usuarios_acceso_modulos AS conf_acces")
      ->join("teci_usuarios_catalogo_modulos_acceso AS list_menu","conf_acces.menu","=","list_menu.id")
      ->join("main_empresas AS emp","conf_acces.empresa","=","emp.id")
      ->join("teci_usuarios_catalogo AS users","conf_acces.usuario","=","users.id")
      ->where([
        "list_menu.token_modulo_acceso" => config('modulos.tokens.ter_cli'),
        "emp.empresa_token" => $usuario_empresa, 
        "users.usuario_token" => $usuario_user
      ])
      ->limit(1)
      ->update([
        "conf_acces.privilegio_editar" => $perm_editar
      ]);
      
      if ($updatePermEditar) {
        $titulo_ = "Permisos de para usuarios";
        $mensaje_user = "El permiso de tu usuario en todos los módulos de clientes (terceros) para actualizar información ha sido modificado";
        $JwtAuth->notificacionPushDevices($usuario_user, $titulo_, $mensaje_user);
        $dataMensaje = array("status" => "success", "code" => 200, "message" => "Permiso actualizado", "new_editar" => $ingr_salida);
      } else {
        $dataMensaje = array("status" => "error", "code" => 200, "message" => "Permiso no actualizado");
      }
    }
    return response()->json($dataMensaje, $dataMensaje['code']);
  }

  public function userTercerosClientesPermisosConsultar(Request $request){
    $empresa = $request->get('malchut_ctx')->malchut_hotam;
    $usuario = $request->get('user_auth')->keter_davidic;

    if (!$empresa) {
      return response()->json(['status' => 'error','message' => 'Usuario no autenticado, debe seleccionar una empresa'], 428);
    }

    if (!$usuario) {
      return response()->json(['status' => 'error','message' => 'Usuario no autenticado'], 401);
    }

    $validate = \Validator::make($request->all(),[
      'usuario_empresa' => 'required|string',
      'usuario_user' => 'required|string',
      'perm_consulta' => 'required|boolean',
    ]);

    if ($validate->fails()) {
			$dataMensaje = array(
				'status' => 'error',
				'code' => 200,
				'message' => 'El rango de fechas es inválido',
				'errors' => $validate->errors()
			);
    } else {
      $JwtAuth = new \App\Helpers\JwtAuth();
      $usuario_empresa = $request->input('usuario_empresa');
      $usuario_user = $request->input('usuario_user');
      $perm_consulta = $request->input('perm_consulta');
      
      $ingr_salida = $perm_consulta ? "permitido" : "denegado";
      
      $updatePermConsultar = DB::table("teci_usuarios_acceso_modulos AS conf_acces")
      ->join("teci_usuarios_catalogo_modulos_acceso AS list_menu","conf_acces.menu","=","list_menu.id")
      ->join("main_empresas AS emp","conf_acces.empresa","=","emp.id")
      ->join("teci_usuarios_catalogo AS users","conf_acces.usuario","=","users.id")
      ->where([
        "list_menu.token_modulo_acceso" => config('modulos.tokens.ter_cli'),
        "emp.empresa_token" => $usuario_empresa, 
        "users.usuario_token" => $usuario_user
      ])
      ->limit(1)
      ->update([
        "conf_acces.privilegio_consulta" => $perm_consulta
      ]);
      
      if ($updatePermConsultar) {
        $titulo_ = "Permisos de para usuarios";
        $mensaje_user = "El permiso de tu usuario en todos los módulos de clientes (terceros) para consultar información ha sido modificado";
        $JwtAuth->notificacionPushDevices($usuario_user, $titulo_, $mensaje_user);
        $dataMensaje = array("status" => "success", "code" => 200, "message" => "Permiso actualizado", "new_consultar" => $ingr_salida);
      } else {
        $dataMensaje = array("status" => "error", "code" => 200, "message" => "Permiso no actualizado");
      }
    }
    return response()->json($dataMensaje, $dataMensaje['code']);
  }

  public function userTercerosClientesPermisosCancelar(Request $request){
    $empresa = $request->get('malchut_ctx')->malchut_hotam;
    $usuario = $request->get('user_auth')->keter_davidic;

    if (!$empresa) {
      return response()->json(['status' => 'error','message' => 'Usuario no autenticado, debe seleccionar una empresa'], 428);
    }

    if (!$usuario) {
      return response()->json(['status' => 'error','message' => 'Usuario no autenticado'], 401);
    }

    $validate = \Validator::make($request->all(),[
      'usuario_empresa' => 'required|string',
      'usuario_user' => 'required|string',
      'perm_cancelar' => 'required|boolean',
    ]);

    if ($validate->fails()) {
			$dataMensaje = array(
				'status' => 'error',
				'code' => 200,
				'message' => 'El rango de fechas es inválido',
				'errors' => $validate->errors()
			);
    } else {
      $JwtAuth = new \App\Helpers\JwtAuth();
      $usuario_empresa = $request->input('usuario_empresa');
      $usuario_user = $request->input('usuario_user');
      $perm_cancelar = $request->input('perm_cancelar');
      
      $ingr_salida = $perm_cancelar ? "permitido" : "denegado";
      
      $updatePermCancelar = DB::table("teci_usuarios_acceso_modulos AS conf_acces")
      ->join("teci_usuarios_catalogo_modulos_acceso AS list_menu","conf_acces.menu","=","list_menu.id")
      ->join("main_empresas AS emp","conf_acces.empresa","=","emp.id")
      ->join("teci_usuarios_catalogo AS users","conf_acces.usuario","=","users.id")
      ->where([
        "list_menu.token_modulo_acceso" => config('modulos.tokens.ter_cli'),
        "emp.empresa_token" => $usuario_empresa, 
        "users.usuario_token" => $usuario_user
      ])
      ->limit(1)
      ->update([
        "conf_acces.privilegio_cancelar" => $perm_cancelar
      ]);
      
      if ($updatePermCancelar) {
        $titulo_ = "Permisos de para usuarios";
        $mensaje_user = "El permiso de tu usuario en todos los módulos de clientes (terceros) para cancelar información ha sido modificado";
        $JwtAuth->notificacionPushDevices($usuario_user, $titulo_, $mensaje_user);
        $dataMensaje = array("status" => "success", "code" => 200, "message" => "Permiso actualizado", "new_cancelar" => $ingr_salida);
      } else {
        $dataMensaje = array("status" => "error", "code" => 200, "message" => "Permiso no actualizado");
      }
    }
    return response()->json($dataMensaje, $dataMensaje['code']);
  }

  public function userTercerosClientesPermisosEliminar(Request $request){
    $empresa = $request->get('malchut_ctx')->malchut_hotam;
    $usuario = $request->get('user_auth')->keter_davidic;

    if (!$empresa) {
      return response()->json(['status' => 'error','message' => 'Usuario no autenticado, debe seleccionar una empresa'], 428);
    }

    if (!$usuario) {
      return response()->json(['status' => 'error','message' => 'Usuario no autenticado'], 401);
    }

    $validate = \Validator::make($request->all(),[
      'usuario_empresa' => 'required|string',
      'usuario_user' => 'required|string',
      'perm_eliminar' => 'required|boolean',
    ]);

    if ($validate->fails()) {
			$dataMensaje = array(
				'status' => 'error',
				'code' => 200,
				'message' => 'El rango de fechas es inválido',
				'errors' => $validate->errors()
			);
    } else {
      $JwtAuth = new \App\Helpers\JwtAuth();
      $usuario_empresa = $request->input('usuario_empresa');
      $usuario_user = $request->input('usuario_user');
      $perm_eliminar = $request->input('perm_eliminar');
      
      $ingr_salida = $perm_eliminar ? "permitido" : "denegado";
      
      $updatePermEliminar = DB::table("teci_usuarios_acceso_modulos AS conf_acces")
      ->join("teci_usuarios_catalogo_modulos_acceso AS list_menu","conf_acces.menu","=","list_menu.id")
      ->join("main_empresas AS emp","conf_acces.empresa","=","emp.id")
      ->join("teci_usuarios_catalogo AS users","conf_acces.usuario","=","users.id")
      ->where([
        "list_menu.token_modulo_acceso" => config('modulos.tokens.ter_cli'),
        "emp.empresa_token" => $usuario_empresa, 
        "users.usuario_token" => $usuario_user
      ])
      ->limit(1)
      ->update([
        "conf_acces.privilegio_elimina" => $perm_eliminar
      ]);
      
      if ($updatePermEliminar) {
        $titulo_ = "Permisos de para usuarios";
        $mensaje_user = "El permiso de tu usuario en todos los módulos de clientes (terceros) para eliminar información ha sido modificado";
        $JwtAuth->notificacionPushDevices($usuario_user, $titulo_, $mensaje_user);
        $dataMensaje = array("status" => "success", "code" => 200, "message" => "Permiso actualizado", "new_eliminar" => $ingr_salida);
      } else {
        $dataMensaje = array("status" => "error", "code" => 200, "message" => "Permiso no actualizado");
      }
    }
    return response()->json($dataMensaje, $dataMensaje['code']);
  }

  public function userTercerosClientesPermisosVerDocs(Request $request){
    $empresa = $request->get('malchut_ctx')->malchut_hotam;
    $usuario = $request->get('user_auth')->keter_davidic;

    if (!$empresa) {
      return response()->json(['status' => 'error','message' => 'Usuario no autenticado, debe seleccionar una empresa'], 428);
    }

    if (!$usuario) {
      return response()->json(['status' => 'error','message' => 'Usuario no autenticado'], 401);
    }

    $validate = \Validator::make($request->all(),[
      'usuario_empresa' => 'required|string',
      'usuario_user' => 'required|string',
      'perm_ver_docs' => 'required|boolean',
    ]);

    if ($validate->fails()) {
			$dataMensaje = array(
				'status' => 'error',
				'code' => 200,
				'message' => 'El rango de fechas es inválido',
				'errors' => $validate->errors()
			);
    } else {
      $JwtAuth = new \App\Helpers\JwtAuth();
      $usuario_empresa = $request->input('usuario_empresa');
      $usuario_user = $request->input('usuario_user');
      $perm_ver_docs = $request->input('perm_ver_docs');
      
      $ingr_salida = $perm_ver_docs ? "permitido" : "denegado";

      $updatePermVerDocs = DB::table("teci_usuarios_acceso_modulos AS conf_acces")
      ->join("teci_usuarios_catalogo_modulos_acceso AS list_menu","conf_acces.menu","=","list_menu.id")
      ->join("main_empresas AS emp","conf_acces.empresa","=","emp.id")
      ->join("teci_usuarios_catalogo AS users","conf_acces.usuario","=","users.id")
      ->where([
        "list_menu.token_modulo_acceso" => config('modulos.tokens.ter_cli'),
        "emp.empresa_token" => $usuario_empresa, 
        "users.usuario_token" => $usuario_user
      ])
      ->limit(1)
      ->update([
        "conf_acces.privilegio_ver_docs" => $perm_ver_docs
      ]);
      
      if ($updatePermVerDocs) {
        $titulo_ = "Permisos de para usuarios";
        $mensaje_user = "El permiso de tu usuario en todos los módulos de clientes (terceros) para ver y descargar documentos ha sido modificado";
        $JwtAuth->notificacionPushDevices($usuario_user, $titulo_, $mensaje_user);
        $dataMensaje = array("status" => "success", "code" => 200, "message" => "Permiso actualizado", "new_ver_docs" => $ingr_salida);
      } else {
        $dataMensaje = array("status" => "error", "code" => 200, "message" => "Permiso no actualizado");
      }
    }
    return response()->json($dataMensaje, $dataMensaje['code']);
  }

  //proveedores
  public function userAccesoModuloTercerosProveedores(Request $request){
    $empresa = $request->get('malchut_ctx')->malchut_hotam;
    $usuario = $request->get('user_auth')->keter_davidic;

    if (!$empresa) {
      return response()->json(['status' => 'error','message' => 'Usuario no autenticado, debe seleccionar una empresa'], 428);
    }

    if (!$usuario) {
      return response()->json(['status' => 'error','message' => 'Usuario no autenticado'], 401);
    }

    $validate = \Validator::make($request->all(),[
      'usuario_empresa' => 'required|string',
      'usuario_user' => 'required|string',
      'acceso' => 'required|boolean',
    ]);

    if ($validate->fails()) {
			$dataMensaje = array(
				'status' => 'error',
				'code' => 200,
				'message' => 'El rango de fechas es inválido',
				'errors' => $validate->errors()
			);
    } else {
      $JwtAuth = new \App\Helpers\JwtAuth();
      $usuario_empresa = $request->input('usuario_empresa');
      $usuario_user = $request->input('usuario_user');
      $acceso = $request->input('acceso');
      
      $empresa_id = DB::table("main_empresas")->where("empresa_token",$usuario_empresa)->value("id");
      $usuario_id = DB::table("teci_usuarios_catalogo")->where("usuario_token",$usuario_user)->value("id");
      
      $accessSSICQuery = DB::table("teci_usuarios_acceso_modulos AS conf_acces")
      ->join("teci_usuarios_catalogo_modulos_acceso AS list_menu","conf_acces.menu","=","list_menu.id")
      ->where([
        "list_menu.token_modulo_acceso" => config('modulos.tokens.ter_prv'),
        "conf_acces.empresa" => $empresa_id, 
        "conf_acces.usuario" => $usuario_id
      ])
      ->select("conf_acces.id AS conf_id","conf_acces.privilegio_acceso")
      ->first();

      if ($accessSSICQuery) {
        DB::table("teci_usuarios_acceso_modulos")
        ->where("id",$accessSSICQuery->conf_id)
        ->limit(1)
        ->update([
          "privilegio_acceso" => $acceso
        ]);
                
        $titulo_ = "Permisos de para usuarios";
        $mensaje_user = "El permiso de acceso a todos los módulos de proveedores (terceros) de tu usuario ha sido modificado";
        $JwtAuth->notificacionPushDevices($usuario_user, $titulo_, $mensaje_user);
        $dataMensaje = array("status" => "success", "code" => 200, "message" => "Permiso actualizado", "new_acceso" => $acceso);
      } else {
        $modulo_id = DB::table("teci_usuarios_catalogo_modulos_acceso")->where("token_modulo_acceso",config('modulos.tokens.ter_prv'))->value("id");
        
        DB::table("teci_usuarios_acceso_modulos")
        ->insert(
          array(
            "empresa" => $empresa_id,
            "usuario" => $usuario_id,
            "menu" => $modulo_id,
            "privilegio_acceso" =>  TRUE,
            "coordinador" => 1,
          )
        );

        $titulo_ = "Permisos de para usuarios";
        $mensaje_user = "El permiso de acceso a todos los módulos de proveedores (terceros) de tu usuario ha sido registrado";
        $JwtAuth->notificacionPushDevices($usuario_user, $titulo_, $mensaje_user);
        $dataMensaje = array("status" => "success", "code" => 200, "message" => "Permiso actualizado", "new_acceso" => $acceso);
      }
    }
    return response()->json($dataMensaje, $dataMensaje['code']);
  }

  public function userTercerosProveedoresPermisosCrear(Request $request){
    $empresa = $request->get('malchut_ctx')->malchut_hotam;
    $usuario = $request->get('user_auth')->keter_davidic;

    if (!$empresa) {
      return response()->json(['status' => 'error','message' => 'Usuario no autenticado, debe seleccionar una empresa'], 428);
    }

    if (!$usuario) {
      return response()->json(['status' => 'error','message' => 'Usuario no autenticado'], 401);
    }

    $validate = \Validator::make($request->all(),[
      'usuario_empresa' => 'required|string',
      'usuario_user' => 'required|string',
      'perm_crear' => 'required|boolean',
    ]);

    if ($validate->fails()) {
			$dataMensaje = array(
				'status' => 'error',
				'code' => 200,
				'message' => 'El rango de fechas es inválido',
				'errors' => $validate->errors()
			);
    } else {
      $JwtAuth = new \App\Helpers\JwtAuth();
      $usuario_empresa = $request->input('usuario_empresa');
      $usuario_user = $request->input('usuario_user');
      $perm_crear = $request->input('perm_crear');

      $ingr_salida = $perm_crear ? "permitido" : "denegado";
      
      $updatePermCrear = DB::table("teci_usuarios_acceso_modulos AS conf_acces")
      ->join("teci_usuarios_catalogo_modulos_acceso AS list_menu","conf_acces.menu","=","list_menu.id")
      ->join("main_empresas AS emp","conf_acces.empresa","=","emp.id")
      ->join("teci_usuarios_catalogo AS users","conf_acces.usuario","=","users.id")
      ->where([
        "list_menu.token_modulo_acceso" => config('modulos.tokens.ter_prv'),
        "emp.empresa_token" => $usuario_empresa, 
        "users.usuario_token" => $usuario_user
      ])
      ->limit(1)
      ->update([
        "conf_acces.privilegio_crear" => $perm_crear
      ]);
      
      if ($updatePermCrear) {
        $titulo_ = "Permisos de para usuarios";
        $mensaje_user = "El permiso de tu usuario en todos los módulos de proveedores (terceros) para registrar ha sido modificado";
        $JwtAuth->notificacionPushDevices($usuario_user, $titulo_, $mensaje_user);
        $dataMensaje = array("status" => "success", "code" => 200, "message" => "Permiso actualizado", "new_crear" => $ingr_salida);
      } else {
        $dataMensaje = array("status" => "error", "code" => 200, "message" => "Permiso no actualizado");
      }
    }
    return response()->json($dataMensaje, $dataMensaje['code']);
  }

  public function userTercerosProveedoresPermisosEditar(Request $request){
    $empresa = $request->get('malchut_ctx')->malchut_hotam;
    $usuario = $request->get('user_auth')->keter_davidic;

    if (!$empresa) {
      return response()->json(['status' => 'error','message' => 'Usuario no autenticado, debe seleccionar una empresa'], 428);
    }

    if (!$usuario) {
      return response()->json(['status' => 'error','message' => 'Usuario no autenticado'], 401);
    }

    $validate = \Validator::make($request->all(),[
      'usuario_empresa' => 'required|string',
      'usuario_user' => 'required|string',
      'perm_editar' => 'required|boolean',
    ]);

    if ($validate->fails()) {
			$dataMensaje = array(
				'status' => 'error',
				'code' => 200,
				'message' => 'El rango de fechas es inválido',
				'errors' => $validate->errors()
			);
    } else {
      $JwtAuth = new \App\Helpers\JwtAuth();
      $usuario_empresa = $request->input('usuario_empresa');
      $usuario_user = $request->input('usuario_user');
      $perm_editar = $request->input('perm_editar');
      
      $ingr_salida = $perm_editar ? "permitido" : "denegado";
      
      $updatePermEditar = DB::table("teci_usuarios_acceso_modulos AS conf_acces")
      ->join("teci_usuarios_catalogo_modulos_acceso AS list_menu","conf_acces.menu","=","list_menu.id")
      ->join("main_empresas AS emp","conf_acces.empresa","=","emp.id")
      ->join("teci_usuarios_catalogo AS users","conf_acces.usuario","=","users.id")
      ->where([
        "list_menu.token_modulo_acceso" => config('modulos.tokens.ter_prv'),
        "emp.empresa_token" => $usuario_empresa, 
        "users.usuario_token" => $usuario_user
      ])
      ->limit(1)
      ->update([
        "conf_acces.privilegio_editar" => $perm_editar
      ]);
      
      if ($updatePermEditar) {
        $titulo_ = "Permisos de para usuarios";
        $mensaje_user = "El permiso de tu usuario en todos los módulos de proveedores (terceros) para actualizar información ha sido modificado";
        $JwtAuth->notificacionPushDevices($usuario_user, $titulo_, $mensaje_user);
        $dataMensaje = array("status" => "success", "code" => 200, "message" => "Permiso actualizado", "new_editar" => $ingr_salida);
      } else {
        $dataMensaje = array("status" => "error", "code" => 200, "message" => "Permiso no actualizado");
      }
    }
    return response()->json($dataMensaje, $dataMensaje['code']);
  }

  public function userTercerosProveedoresPermisosConsultar(Request $request){
    $empresa = $request->get('malchut_ctx')->malchut_hotam;
    $usuario = $request->get('user_auth')->keter_davidic;

    if (!$empresa) {
      return response()->json(['status' => 'error','message' => 'Usuario no autenticado, debe seleccionar una empresa'], 428);
    }

    if (!$usuario) {
      return response()->json(['status' => 'error','message' => 'Usuario no autenticado'], 401);
    }

    $validate = \Validator::make($request->all(),[
      'usuario_empresa' => 'required|string',
      'usuario_user' => 'required|string',
      'perm_consulta' => 'required|boolean',
    ]);

    if ($validate->fails()) {
			$dataMensaje = array(
				'status' => 'error',
				'code' => 200,
				'message' => 'El rango de fechas es inválido',
				'errors' => $validate->errors()
			);
    } else {
      $JwtAuth = new \App\Helpers\JwtAuth();
      $usuario_empresa = $request->input('usuario_empresa');
      $usuario_user = $request->input('usuario_user');
      $perm_consulta = $request->input('perm_consulta');
      
      $ingr_salida = $perm_consulta ? "permitido" : "denegado";
      
      $updatePermConsultar = DB::table("teci_usuarios_acceso_modulos AS conf_acces")
      ->join("teci_usuarios_catalogo_modulos_acceso AS list_menu","conf_acces.menu","=","list_menu.id")
      ->join("main_empresas AS emp","conf_acces.empresa","=","emp.id")
      ->join("teci_usuarios_catalogo AS users","conf_acces.usuario","=","users.id")
      ->where([
        "list_menu.token_modulo_acceso" => config('modulos.tokens.ter_prv'),
        "emp.empresa_token" => $usuario_empresa, 
        "users.usuario_token" => $usuario_user
      ])
      ->limit(1)
      ->update([
        "conf_acces.privilegio_consulta" => $perm_consulta
      ]);
      
      if ($updatePermConsultar) {
        $titulo_ = "Permisos de para usuarios";
        $mensaje_user = "El permiso de tu usuario en todos los módulos de proveedores (terceros) para consultar información ha sido modificado";
        $JwtAuth->notificacionPushDevices($usuario_user, $titulo_, $mensaje_user);
        $dataMensaje = array("status" => "success", "code" => 200, "message" => "Permiso actualizado", "new_consultar" => $ingr_salida);
      } else {
        $dataMensaje = array("status" => "error", "code" => 200, "message" => "Permiso no actualizado");
      }
    }
    return response()->json($dataMensaje, $dataMensaje['code']);
  }

  public function userTercerosProveedoresPermisosCancelar(Request $request){
    $empresa = $request->get('malchut_ctx')->malchut_hotam;
    $usuario = $request->get('user_auth')->keter_davidic;

    if (!$empresa) {
      return response()->json(['status' => 'error','message' => 'Usuario no autenticado, debe seleccionar una empresa'], 428);
    }

    if (!$usuario) {
      return response()->json(['status' => 'error','message' => 'Usuario no autenticado'], 401);
    }

    $validate = \Validator::make($request->all(),[
      'usuario_empresa' => 'required|string',
      'usuario_user' => 'required|string',
      'perm_cancelar' => 'required|boolean',
    ]);

    if ($validate->fails()) {
			$dataMensaje = array(
				'status' => 'error',
				'code' => 200,
				'message' => 'El rango de fechas es inválido',
				'errors' => $validate->errors()
			);
    } else {
      $JwtAuth = new \App\Helpers\JwtAuth();
      $usuario_empresa = $request->input('usuario_empresa');
      $usuario_user = $request->input('usuario_user');
      $perm_cancelar = $request->input('perm_cancelar');
      
      $ingr_salida = $perm_cancelar ? "permitido" : "denegado";
      
      $updatePermCancelar = DB::table("teci_usuarios_acceso_modulos AS conf_acces")
      ->join("teci_usuarios_catalogo_modulos_acceso AS list_menu","conf_acces.menu","=","list_menu.id")
      ->join("main_empresas AS emp","conf_acces.empresa","=","emp.id")
      ->join("teci_usuarios_catalogo AS users","conf_acces.usuario","=","users.id")
      ->where([
        "list_menu.token_modulo_acceso" => config('modulos.tokens.ter_prv'),
        "emp.empresa_token" => $usuario_empresa, 
        "users.usuario_token" => $usuario_user
      ])
      ->limit(1)
      ->update([
        "conf_acces.privilegio_cancelar" => $perm_cancelar
      ]);
      
      if ($updatePermCancelar) {
        $titulo_ = "Permisos de para usuarios";
        $mensaje_user = "El permiso de tu usuario en todos los módulos de proveedores (terceros) para cancelar información ha sido modificado";
        $JwtAuth->notificacionPushDevices($usuario_user, $titulo_, $mensaje_user);
        $dataMensaje = array("status" => "success", "code" => 200, "message" => "Permiso actualizado", "new_cancelar" => $ingr_salida);
      } else {
        $dataMensaje = array("status" => "error", "code" => 200, "message" => "Permiso no actualizado");
      }
    }
    return response()->json($dataMensaje, $dataMensaje['code']);
  }

  public function userTercerosProveedoresPermisosEliminar(Request $request){
    $empresa = $request->get('malchut_ctx')->malchut_hotam;
    $usuario = $request->get('user_auth')->keter_davidic;

    if (!$empresa) {
      return response()->json(['status' => 'error','message' => 'Usuario no autenticado, debe seleccionar una empresa'], 428);
    }

    if (!$usuario) {
      return response()->json(['status' => 'error','message' => 'Usuario no autenticado'], 401);
    }

    $validate = \Validator::make($request->all(),[
      'usuario_empresa' => 'required|string',
      'usuario_user' => 'required|string',
      'perm_eliminar' => 'required|boolean',
    ]);

    if ($validate->fails()) {
			$dataMensaje = array(
				'status' => 'error',
				'code' => 200,
				'message' => 'El rango de fechas es inválido',
				'errors' => $validate->errors()
			);
    } else {
      $JwtAuth = new \App\Helpers\JwtAuth();
      $usuario_empresa = $request->input('usuario_empresa');
      $usuario_user = $request->input('usuario_user');
      $perm_eliminar = $request->input('perm_eliminar');
      
      $ingr_salida = $perm_eliminar ? "permitido" : "denegado";
      
      $updatePermEliminar = DB::table("teci_usuarios_acceso_modulos AS conf_acces")
      ->join("teci_usuarios_catalogo_modulos_acceso AS list_menu","conf_acces.menu","=","list_menu.id")
      ->join("main_empresas AS emp","conf_acces.empresa","=","emp.id")
      ->join("teci_usuarios_catalogo AS users","conf_acces.usuario","=","users.id")
      ->where([
        "list_menu.token_modulo_acceso" => config('modulos.tokens.ter_prv'),
        "emp.empresa_token" => $usuario_empresa, 
        "users.usuario_token" => $usuario_user
      ])
      ->limit(1)
      ->update([
        "conf_acces.privilegio_elimina" => $perm_eliminar
      ]);
      
      if ($updatePermEliminar) {
        $titulo_ = "Permisos de para usuarios";
        $mensaje_user = "El permiso de tu usuario en todos los módulos de proveedores (terceros) para eliminar información ha sido modificado";
        $JwtAuth->notificacionPushDevices($usuario_user, $titulo_, $mensaje_user);
        $dataMensaje = array("status" => "success", "code" => 200, "message" => "Permiso actualizado", "new_eliminar" => $ingr_salida);
      } else {
        $dataMensaje = array("status" => "error", "code" => 200, "message" => "Permiso no actualizado");
      }
    }
    return response()->json($dataMensaje, $dataMensaje['code']);
  }

  public function userTercerosProveedoresPermisosVerDocs(Request $request){
    $empresa = $request->get('malchut_ctx')->malchut_hotam;
    $usuario = $request->get('user_auth')->keter_davidic;

    if (!$empresa) {
      return response()->json(['status' => 'error','message' => 'Usuario no autenticado, debe seleccionar una empresa'], 428);
    }

    if (!$usuario) {
      return response()->json(['status' => 'error','message' => 'Usuario no autenticado'], 401);
    }

    $validate = \Validator::make($request->all(),[
      'usuario_empresa' => 'required|string',
      'usuario_user' => 'required|string',
      'perm_ver_docs' => 'required|boolean',
    ]);

    if ($validate->fails()) {
			$dataMensaje = array(
				'status' => 'error',
				'code' => 200,
				'message' => 'El rango de fechas es inválido',
				'errors' => $validate->errors()
			);
    } else {
      $JwtAuth = new \App\Helpers\JwtAuth();
      $usuario_empresa = $request->input('usuario_empresa');
      $usuario_user = $request->input('usuario_user');
      $perm_ver_docs = $request->input('perm_ver_docs');
      
      $ingr_salida = $perm_ver_docs ? "permitido" : "denegado";

      $updatePermVerDocs = DB::table("teci_usuarios_acceso_modulos AS conf_acces")
      ->join("teci_usuarios_catalogo_modulos_acceso AS list_menu","conf_acces.menu","=","list_menu.id")
      ->join("main_empresas AS emp","conf_acces.empresa","=","emp.id")
      ->join("teci_usuarios_catalogo AS users","conf_acces.usuario","=","users.id")
      ->where([
        "list_menu.token_modulo_acceso" => config('modulos.tokens.ter_prv'),
        "emp.empresa_token" => $usuario_empresa, 
        "users.usuario_token" => $usuario_user
      ])
      ->limit(1)
      ->update([
        "conf_acces.privilegio_ver_docs" => $perm_ver_docs
      ]);
      
      if ($updatePermVerDocs) {
        $titulo_ = "Permisos de para usuarios";
        $mensaje_user = "El permiso de tu usuario en todos los módulos de proveedores (terceros) para ver y descargar documentos ha sido modificado";
        $JwtAuth->notificacionPushDevices($usuario_user, $titulo_, $mensaje_user);
        $dataMensaje = array("status" => "success", "code" => 200, "message" => "Permiso actualizado", "new_ver_docs" => $ingr_salida);
      } else {
        $dataMensaje = array("status" => "error", "code" => 200, "message" => "Permiso no actualizado");
      }
    }
    return response()->json($dataMensaje, $dataMensaje['code']);
  }

  //empleados
  public function userAccesoModuloTercerosEmpleados(Request $request){
    $empresa = $request->get('malchut_ctx')->malchut_hotam;
    $usuario = $request->get('user_auth')->keter_davidic;

    if (!$empresa) {
      return response()->json(['status' => 'error','message' => 'Usuario no autenticado, debe seleccionar una empresa'], 428);
    }

    if (!$usuario) {
      return response()->json(['status' => 'error','message' => 'Usuario no autenticado'], 401);
    }

    $validate = \Validator::make($request->all(),[
      'usuario_empresa' => 'required|string',
      'usuario_user' => 'required|string',
      'acceso' => 'required|boolean',
    ]);

    if ($validate->fails()) {
			$dataMensaje = array(
				'status' => 'error',
				'code' => 200,
				'message' => 'El rango de fechas es inválido',
				'errors' => $validate->errors()
			);
    } else {
      $JwtAuth = new \App\Helpers\JwtAuth();
      $usuario_empresa = $request->input('usuario_empresa');
      $usuario_user = $request->input('usuario_user');
      $acceso = $request->input('acceso');
      
      $empresa_id = DB::table("main_empresas")->where("empresa_token",$usuario_empresa)->value("id");
      $usuario_id = DB::table("teci_usuarios_catalogo")->where("usuario_token",$usuario_user)->value("id");
      
      $accessSSICQuery = DB::table("teci_usuarios_acceso_modulos AS conf_acces")
      ->join("teci_usuarios_catalogo_modulos_acceso AS list_menu","conf_acces.menu","=","list_menu.id")
      ->where([
        "list_menu.token_modulo_acceso" => config('modulos.tokens.ter_emp'),
        "conf_acces.empresa" => $empresa_id, 
        "conf_acces.usuario" => $usuario_id
      ])
      ->select("conf_acces.id AS conf_id","conf_acces.privilegio_acceso")
      ->first();

      if ($accessSSICQuery) {
        DB::table("teci_usuarios_acceso_modulos")
        ->where("id",$accessSSICQuery->conf_id)
        ->limit(1)
        ->update([
          "privilegio_acceso" => $acceso
        ]);
                
        $titulo_ = "Permisos de para usuarios";
        $mensaje_user = "El permiso de acceso a todos los módulos de empleados (terceros) de tu usuario ha sido modificado";
        $JwtAuth->notificacionPushDevices($usuario_user, $titulo_, $mensaje_user);
        $dataMensaje = array("status" => "success", "code" => 200, "message" => "Permiso actualizado", "new_acceso" => $acceso);
      } else {
        $modulo_id = DB::table("teci_usuarios_catalogo_modulos_acceso")->where("token_modulo_acceso",config('modulos.tokens.ter_emp'))->value("id");
        
        DB::table("teci_usuarios_acceso_modulos")
        ->insert(
          array(
            "empresa" => $empresa_id,
            "usuario" => $usuario_id,
            "menu" => $modulo_id,
            "privilegio_acceso" =>  TRUE,
            "coordinador" => 1,
          )
        );

        $titulo_ = "Permisos de para usuarios";
        $mensaje_user = "El permiso de acceso a todos los módulos de empleados (terceros) de tu usuario ha sido registrado";
        $JwtAuth->notificacionPushDevices($usuario_user, $titulo_, $mensaje_user);
        $dataMensaje = array("status" => "success", "code" => 200, "message" => "Permiso actualizado", "new_acceso" => $acceso);
      }
    }
    return response()->json($dataMensaje, $dataMensaje['code']);
  }

  public function userTercerosEmpleadosPermisosCrear(Request $request){
    $empresa = $request->get('malchut_ctx')->malchut_hotam;
    $usuario = $request->get('user_auth')->keter_davidic;

    if (!$empresa) {
      return response()->json(['status' => 'error','message' => 'Usuario no autenticado, debe seleccionar una empresa'], 428);
    }

    if (!$usuario) {
      return response()->json(['status' => 'error','message' => 'Usuario no autenticado'], 401);
    }

    $validate = \Validator::make($request->all(),[
      'usuario_empresa' => 'required|string',
      'usuario_user' => 'required|string',
      'perm_crear' => 'required|boolean',
    ]);

    if ($validate->fails()) {
			$dataMensaje = array(
				'status' => 'error',
				'code' => 200,
				'message' => 'El rango de fechas es inválido',
				'errors' => $validate->errors()
			);
    } else {
      $JwtAuth = new \App\Helpers\JwtAuth();
      $usuario_empresa = $request->input('usuario_empresa');
      $usuario_user = $request->input('usuario_user');
      $perm_crear = $request->input('perm_crear');

      $ingr_salida = $perm_crear ? "permitido" : "denegado";
      
      $updatePermCrear = DB::table("teci_usuarios_acceso_modulos AS conf_acces")
      ->join("teci_usuarios_catalogo_modulos_acceso AS list_menu","conf_acces.menu","=","list_menu.id")
      ->join("main_empresas AS emp","conf_acces.empresa","=","emp.id")
      ->join("teci_usuarios_catalogo AS users","conf_acces.usuario","=","users.id")
      ->where([
        "list_menu.token_modulo_acceso" => config('modulos.tokens.ter_emp'),
        "emp.empresa_token" => $usuario_empresa, 
        "users.usuario_token" => $usuario_user
      ])
      ->limit(1)
      ->update([
        "conf_acces.privilegio_crear" => $perm_crear
      ]);
      
      if ($updatePermCrear) {
        $titulo_ = "Permisos de para usuarios";
        $mensaje_user = "El permiso de tu usuario en todos los módulos de empleados (terceros) para registrar ha sido modificado";
        $JwtAuth->notificacionPushDevices($usuario_user, $titulo_, $mensaje_user);
        $dataMensaje = array("status" => "success", "code" => 200, "message" => "Permiso actualizado", "new_crear" => $ingr_salida);
      } else {
        $dataMensaje = array("status" => "error", "code" => 200, "message" => "Permiso no actualizado");
      }
    }
    return response()->json($dataMensaje, $dataMensaje['code']);
  }

  public function userTercerosEmpleadosPermisosEditar(Request $request){
    $empresa = $request->get('malchut_ctx')->malchut_hotam;
    $usuario = $request->get('user_auth')->keter_davidic;

    if (!$empresa) {
      return response()->json(['status' => 'error','message' => 'Usuario no autenticado, debe seleccionar una empresa'], 428);
    }

    if (!$usuario) {
      return response()->json(['status' => 'error','message' => 'Usuario no autenticado'], 401);
    }

    $validate = \Validator::make($request->all(),[
      'usuario_empresa' => 'required|string',
      'usuario_user' => 'required|string',
      'perm_editar' => 'required|boolean',
    ]);

    if ($validate->fails()) {
			$dataMensaje = array(
				'status' => 'error',
				'code' => 200,
				'message' => 'El rango de fechas es inválido',
				'errors' => $validate->errors()
			);
    } else {
      $JwtAuth = new \App\Helpers\JwtAuth();
      $usuario_empresa = $request->input('usuario_empresa');
      $usuario_user = $request->input('usuario_user');
      $perm_editar = $request->input('perm_editar');
      
      $ingr_salida = $perm_editar ? "permitido" : "denegado";
      
      $updatePermEditar = DB::table("teci_usuarios_acceso_modulos AS conf_acces")
      ->join("teci_usuarios_catalogo_modulos_acceso AS list_menu","conf_acces.menu","=","list_menu.id")
      ->join("main_empresas AS emp","conf_acces.empresa","=","emp.id")
      ->join("teci_usuarios_catalogo AS users","conf_acces.usuario","=","users.id")
      ->where([
        "list_menu.token_modulo_acceso" => config('modulos.tokens.ter_emp'),
        "emp.empresa_token" => $usuario_empresa, 
        "users.usuario_token" => $usuario_user
      ])
      ->limit(1)
      ->update([
        "conf_acces.privilegio_editar" => $perm_editar
      ]);
      
      if ($updatePermEditar) {
        $titulo_ = "Permisos de para usuarios";
        $mensaje_user = "El permiso de tu usuario en todos los módulos de empleados (terceros) para actualizar información ha sido modificado";
        $JwtAuth->notificacionPushDevices($usuario_user, $titulo_, $mensaje_user);
        $dataMensaje = array("status" => "success", "code" => 200, "message" => "Permiso actualizado", "new_editar" => $ingr_salida);
      } else {
        $dataMensaje = array("status" => "error", "code" => 200, "message" => "Permiso no actualizado");
      }
    }
    return response()->json($dataMensaje, $dataMensaje['code']);
  }

  public function userTercerosEmpleadosPermisosConsultar(Request $request){
    $empresa = $request->get('malchut_ctx')->malchut_hotam;
    $usuario = $request->get('user_auth')->keter_davidic;

    if (!$empresa) {
      return response()->json(['status' => 'error','message' => 'Usuario no autenticado, debe seleccionar una empresa'], 428);
    }

    if (!$usuario) {
      return response()->json(['status' => 'error','message' => 'Usuario no autenticado'], 401);
    }

    $validate = \Validator::make($request->all(),[
      'usuario_empresa' => 'required|string',
      'usuario_user' => 'required|string',
      'perm_consulta' => 'required|boolean',
    ]);

    if ($validate->fails()) {
			$dataMensaje = array(
				'status' => 'error',
				'code' => 200,
				'message' => 'El rango de fechas es inválido',
				'errors' => $validate->errors()
			);
    } else {
      $JwtAuth = new \App\Helpers\JwtAuth();
      $usuario_empresa = $request->input('usuario_empresa');
      $usuario_user = $request->input('usuario_user');
      $perm_consulta = $request->input('perm_consulta');
      
      $ingr_salida = $perm_consulta ? "permitido" : "denegado";
      
      $updatePermConsultar = DB::table("teci_usuarios_acceso_modulos AS conf_acces")
      ->join("teci_usuarios_catalogo_modulos_acceso AS list_menu","conf_acces.menu","=","list_menu.id")
      ->join("main_empresas AS emp","conf_acces.empresa","=","emp.id")
      ->join("teci_usuarios_catalogo AS users","conf_acces.usuario","=","users.id")
      ->where([
        "list_menu.token_modulo_acceso" => config('modulos.tokens.ter_emp'),
        "emp.empresa_token" => $usuario_empresa, 
        "users.usuario_token" => $usuario_user
      ])
      ->limit(1)
      ->update([
        "conf_acces.privilegio_consulta" => $perm_consulta
      ]);
      
      if ($updatePermConsultar) {
        $titulo_ = "Permisos de para usuarios";
        $mensaje_user = "El permiso de tu usuario en todos los módulos de empleados (terceros) para consultar información ha sido modificado";
        $JwtAuth->notificacionPushDevices($usuario_user, $titulo_, $mensaje_user);
        $dataMensaje = array("status" => "success", "code" => 200, "message" => "Permiso actualizado", "new_consultar" => $ingr_salida);
      } else {
        $dataMensaje = array("status" => "error", "code" => 200, "message" => "Permiso no actualizado");
      }
    }
    return response()->json($dataMensaje, $dataMensaje['code']);
  }

  public function userTercerosEmpleadosPermisosCancelar(Request $request){
    $empresa = $request->get('malchut_ctx')->malchut_hotam;
    $usuario = $request->get('user_auth')->keter_davidic;

    if (!$empresa) {
      return response()->json(['status' => 'error','message' => 'Usuario no autenticado, debe seleccionar una empresa'], 428);
    }

    if (!$usuario) {
      return response()->json(['status' => 'error','message' => 'Usuario no autenticado'], 401);
    }

    $validate = \Validator::make($request->all(),[
      'usuario_empresa' => 'required|string',
      'usuario_user' => 'required|string',
      'perm_cancelar' => 'required|boolean',
    ]);

    if ($validate->fails()) {
			$dataMensaje = array(
				'status' => 'error',
				'code' => 200,
				'message' => 'El rango de fechas es inválido',
				'errors' => $validate->errors()
			);
    } else {
      $JwtAuth = new \App\Helpers\JwtAuth();
      $usuario_empresa = $request->input('usuario_empresa');
      $usuario_user = $request->input('usuario_user');
      $perm_cancelar = $request->input('perm_cancelar');
      
      $ingr_salida = $perm_cancelar ? "permitido" : "denegado";
      
      $updatePermCancelar = DB::table("teci_usuarios_acceso_modulos AS conf_acces")
      ->join("teci_usuarios_catalogo_modulos_acceso AS list_menu","conf_acces.menu","=","list_menu.id")
      ->join("main_empresas AS emp","conf_acces.empresa","=","emp.id")
      ->join("teci_usuarios_catalogo AS users","conf_acces.usuario","=","users.id")
      ->where([
        "list_menu.token_modulo_acceso" => config('modulos.tokens.ter_emp'),
        "emp.empresa_token" => $usuario_empresa, 
        "users.usuario_token" => $usuario_user
      ])
      ->limit(1)
      ->update([
        "conf_acces.privilegio_cancelar" => $perm_cancelar
      ]);
      
      if ($updatePermCancelar) {
        $titulo_ = "Permisos de para usuarios";
        $mensaje_user = "El permiso de tu usuario en todos los módulos de empleados (terceros) para cancelar información ha sido modificado";
        $JwtAuth->notificacionPushDevices($usuario_user, $titulo_, $mensaje_user);
        $dataMensaje = array("status" => "success", "code" => 200, "message" => "Permiso actualizado", "new_cancelar" => $ingr_salida);
      } else {
        $dataMensaje = array("status" => "error", "code" => 200, "message" => "Permiso no actualizado");
      }
    }
    return response()->json($dataMensaje, $dataMensaje['code']);
  }

  public function userTercerosEmpleadosPermisosEliminar(Request $request){
    $empresa = $request->get('malchut_ctx')->malchut_hotam;
    $usuario = $request->get('user_auth')->keter_davidic;

    if (!$empresa) {
      return response()->json(['status' => 'error','message' => 'Usuario no autenticado, debe seleccionar una empresa'], 428);
    }

    if (!$usuario) {
      return response()->json(['status' => 'error','message' => 'Usuario no autenticado'], 401);
    }

    $validate = \Validator::make($request->all(),[
      'usuario_empresa' => 'required|string',
      'usuario_user' => 'required|string',
      'perm_eliminar' => 'required|boolean',
    ]);

    if ($validate->fails()) {
			$dataMensaje = array(
				'status' => 'error',
				'code' => 200,
				'message' => 'El rango de fechas es inválido',
				'errors' => $validate->errors()
			);
    } else {
      $JwtAuth = new \App\Helpers\JwtAuth();
      $usuario_empresa = $request->input('usuario_empresa');
      $usuario_user = $request->input('usuario_user');
      $perm_eliminar = $request->input('perm_eliminar');
      
      $ingr_salida = $perm_eliminar ? "permitido" : "denegado";
      
      $updatePermEliminar = DB::table("teci_usuarios_acceso_modulos AS conf_acces")
      ->join("teci_usuarios_catalogo_modulos_acceso AS list_menu","conf_acces.menu","=","list_menu.id")
      ->join("main_empresas AS emp","conf_acces.empresa","=","emp.id")
      ->join("teci_usuarios_catalogo AS users","conf_acces.usuario","=","users.id")
      ->where([
        "list_menu.token_modulo_acceso" => config('modulos.tokens.ter_emp'),
        "emp.empresa_token" => $usuario_empresa, 
        "users.usuario_token" => $usuario_user
      ])
      ->limit(1)
      ->update([
        "conf_acces.privilegio_elimina" => $perm_eliminar
      ]);
      
      if ($updatePermEliminar) {
        $titulo_ = "Permisos de para usuarios";
        $mensaje_user = "El permiso de tu usuario en todos los módulos de empleados (terceros) para eliminar información ha sido modificado";
        $JwtAuth->notificacionPushDevices($usuario_user, $titulo_, $mensaje_user);
        $dataMensaje = array("status" => "success", "code" => 200, "message" => "Permiso actualizado", "new_eliminar" => $ingr_salida);
      } else {
        $dataMensaje = array("status" => "error", "code" => 200, "message" => "Permiso no actualizado");
      }
    }
    return response()->json($dataMensaje, $dataMensaje['code']);
  }

  public function userTercerosEmpleadosPermisosVerDocs(Request $request){
    $empresa = $request->get('malchut_ctx')->malchut_hotam;
    $usuario = $request->get('user_auth')->keter_davidic;

    if (!$empresa) {
      return response()->json(['status' => 'error','message' => 'Usuario no autenticado, debe seleccionar una empresa'], 428);
    }

    if (!$usuario) {
      return response()->json(['status' => 'error','message' => 'Usuario no autenticado'], 401);
    }

    $validate = \Validator::make($request->all(),[
      'usuario_empresa' => 'required|string',
      'usuario_user' => 'required|string',
      'perm_ver_docs' => 'required|boolean',
    ]);

    if ($validate->fails()) {
			$dataMensaje = array(
				'status' => 'error',
				'code' => 200,
				'message' => 'El rango de fechas es inválido',
				'errors' => $validate->errors()
			);
    } else {
      $JwtAuth = new \App\Helpers\JwtAuth();
      $usuario_empresa = $request->input('usuario_empresa');
      $usuario_user = $request->input('usuario_user');
      $perm_ver_docs = $request->input('perm_ver_docs');
      
      $ingr_salida = $perm_ver_docs ? "permitido" : "denegado";

      $updatePermVerDocs = DB::table("teci_usuarios_acceso_modulos AS conf_acces")
      ->join("teci_usuarios_catalogo_modulos_acceso AS list_menu","conf_acces.menu","=","list_menu.id")
      ->join("main_empresas AS emp","conf_acces.empresa","=","emp.id")
      ->join("teci_usuarios_catalogo AS users","conf_acces.usuario","=","users.id")
      ->where([
        "list_menu.token_modulo_acceso" => config('modulos.tokens.ter_emp'),
        "emp.empresa_token" => $usuario_empresa, 
        "users.usuario_token" => $usuario_user
      ])
      ->limit(1)
      ->update([
        "conf_acces.privilegio_ver_docs" => $perm_ver_docs
      ]);
      
      if ($updatePermVerDocs) {
        $titulo_ = "Permisos de para usuarios";
        $mensaje_user = "El permiso de tu usuario en todos los módulos de empleados (terceros) para ver y descargar documentos ha sido modificado";
        $JwtAuth->notificacionPushDevices($usuario_user, $titulo_, $mensaje_user);
        $dataMensaje = array("status" => "success", "code" => 200, "message" => "Permiso actualizado", "new_ver_docs" => $ingr_salida);
      } else {
        $dataMensaje = array("status" => "error", "code" => 200, "message" => "Permiso no actualizado");
      }
    }
    return response()->json($dataMensaje, $dataMensaje['code']);
  }
}