<?php

namespace App\Http\Controllers;

use Illuminate\Http\Request;
use Illuminate\Support\Str;
use Illuminate\Support\Facades\DB;

class MAIN_UsuarioPermGerenciaController extends Controller{
  public function userPermisosGerenciaAcceso(Request $request){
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
      
      $accessEGRQuery = DB::table("teci_usuarios_acceso_modulos AS conf_acces")
      ->join("teci_usuarios_catalogo_modulos_acceso AS list_menu","conf_acces.menu","=","list_menu.id")
      ->where([
        "list_menu.token_modulo_acceso" => config('modulos.tokens.gerencia'),
        "conf_acces.empresa" => $empresa_id, 
        "conf_acces.usuario" => $usuario_id
      ])
      ->select("conf_acces.id AS conf_id","conf_acces.privilegio_acceso")
      ->first();

      if ($accessEGRQuery) {
        DB::table("teci_usuarios_acceso_modulos")
        ->where("id",$accessEGRQuery->conf_id)
        ->limit(1)
        ->update([
          "privilegio_acceso" => $acceso
        ]);
                
        $titulo_ = "Permisos de para usuarios";
        $mensaje_user = "El permiso de acceso al menu de gerencia de tu usuario ha sido modificado";
        $JwtAuth->notificacionPushDevices($usuario_user, $titulo_, $mensaje_user);
        $dataMensaje = array("status" => "success", "code" => 200, "message" => "Permiso actualizado", "new_acceso" => $acceso);
      } else {
        $modulo_id = DB::table("teci_usuarios_catalogo_modulos_acceso")->where("token_modulo_acceso",config('modulos.tokens.gerencia'))->value("id");
        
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
        $mensaje_user = "El permiso de acceso al menu de gerencia de tu usuario ha sido registrado";
        $JwtAuth->notificacionPushDevices($usuario_user, $titulo_, $mensaje_user);
        $dataMensaje = array("status" => "success", "code" => 200, "message" => "Permiso actualizado", "new_acceso" => $acceso);
      }
    }
    return response()->json($dataMensaje, $dataMensaje['code']);
  }

  public function userPermisosGerenciaCrear(Request $request){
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
        "list_menu.token_modulo_acceso" => config('modulos.tokens.gerencia'),
        "emp.empresa_token" => $usuario_empresa, 
        "users.usuario_token" => $usuario_user
      ])
      ->limit(1)
      ->update([
        "conf_acces.privilegio_crear" => $perm_crear
      ]);

      if ($updatePermCrear) {
        $titulo_ = "Permisos para usuarios";
        $mensaje_user = "El permiso de tu usuario en el módulo de gerencia para registrar ha sido modificado";
        $JwtAuth->notificacionPushDevices($usuario_user, $titulo_, $mensaje_user);
        $dataMensaje = array("status" => "success", "code" => 200, "message" => "Permiso actualizado", "new_crear" => $ingr_salida);
      } else {
        $dataMensaje = array("status" => "error", "code" => 200, "message" => "Permiso no actualizado");
      }
    }
    return response()->json($dataMensaje, $dataMensaje['code']);
  }

  public function userPermisosGerenciaEditar(Request $request){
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
        "list_menu.token_modulo_acceso" => config('modulos.tokens.gerencia'),
        "emp.empresa_token" => $usuario_empresa, 
        "users.usuario_token" => $usuario_user
      ])
      ->limit(1)
      ->update([
        "conf_acces.privilegio_editar" => $perm_editar
      ]);
      
      if ($updatePermEditar) {
        $titulo_ = "Permisos de para usuarios";
        $mensaje_user = "El permiso de tu usuario en el módulo de gerencia para actualizar información ha sido modificado";
        $JwtAuth->notificacionPushDevices($usuario_user, $titulo_, $mensaje_user);
        $dataMensaje = array("status" => "success", "code" => 200, "message" => "Permiso actualizado", "new_editar" => $ingr_salida);
      } else {
        $dataMensaje = array("status" => "error", "code" => 200, "message" => "Permiso no actualizado");
      }
    }
    return response()->json($dataMensaje, $dataMensaje['code']);
  }

  public function userPermisosGerenciaConsultar(Request $request){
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
        "list_menu.token_modulo_acceso" => config('modulos.tokens.gerencia'),
        "emp.empresa_token" => $usuario_empresa, 
        "users.usuario_token" => $usuario_user
      ])
      ->limit(1)
      ->update([
        "conf_acces.privilegio_consulta" => $perm_consulta
      ]);
      
      if ($updatePermConsultar) {
        $titulo_ = "Permisos de para usuarios";
        $mensaje_user = "El permiso de tu usuario en el módulo de gerencia para consultar información ha sido modificado";
        $JwtAuth->notificacionPushDevices($usuario_user, $titulo_, $mensaje_user);
        $dataMensaje = array("status" => "success", "code" => 200, "message" => "Permiso actualizado", "new_consultar" => $ingr_salida);
      } else {
        $dataMensaje = array("status" => "error", "code" => 200, "message" => "Permiso no actualizado");
      }
    }
    return response()->json($dataMensaje, $dataMensaje['code']);
  }

  public function userPermisosGerenciaCancelar(Request $request){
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
        "list_menu.token_modulo_acceso" => config('modulos.tokens.gerencia'),
        "emp.empresa_token" => $usuario_empresa, 
        "users.usuario_token" => $usuario_user
      ])
      ->limit(1)
      ->update([
        "conf_acces.privilegio_cancelar" => $perm_cancelar
      ]);
      
      if ($updatePermCancelar) {
        $titulo_ = "Permisos de para usuarios";
        $mensaje_user = "El permiso de tu usuario en el módulo de gerencia para eliminar información ha sido modificado";
        $JwtAuth->notificacionPushDevices($usuario_user, $titulo_, $mensaje_user);
        $dataMensaje = array("status" => "success", "code" => 200, "message" => "Permiso actualizado", "new_eliminar" => $ingr_salida);
      } else {
        $dataMensaje = array("status" => "error", "code" => 200, "message" => "Permiso no actualizado");
      }
    }
    return response()->json($dataMensaje, $dataMensaje['code']);
  }

  public function userPermisosGerenciaEliminar(Request $request){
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
        "list_menu.token_modulo_acceso" => config('modulos.tokens.gerencia'),
        "emp.empresa_token" => $usuario_empresa, 
        "users.usuario_token" => $usuario_user
      ])
      ->limit(1)
      ->update([
        "conf_acces.privilegio_elimina" => $perm_eliminar
      ]);
      
      if ($updatePermEliminar) {
        $titulo_ = "Permisos de para usuarios";
        $mensaje_user = "El permiso de tu usuario en el módulo de gerencia para eliminar información ha sido modificado";
        $JwtAuth->notificacionPushDevices($usuario_user, $titulo_, $mensaje_user);
        $dataMensaje = array("status" => "success", "code" => 200, "message" => "Permiso actualizado", "new_eliminar" => $ingr_salida);
      } else {
        $dataMensaje = array("status" => "error", "code" => 200, "message" => "Permiso no actualizado");
      }
    }
    return response()->json($dataMensaje, $dataMensaje['code']);
  }

  public function userPermisosGerenciaVerDocs(Request $request){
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
        "list_menu.token_modulo_acceso" => config('modulos.tokens.gerencia'),
        "emp.empresa_token" => $usuario_empresa, 
        "users.usuario_token" => $usuario_user
      ])
      ->limit(1)
      ->update([
        "conf_acces.privilegio_ver_docs" => $perm_ver_docs
      ]);
      
      if ($updatePermVerDocs) {
        $titulo_ = "Permisos de para usuarios";
        $mensaje_user = "El permiso de tu usuario en el módulo de gerencia para ver y descargar documentos ha sido modificado";
        $JwtAuth->notificacionPushDevices($usuario_user, $titulo_, $mensaje_user);
        $dataMensaje = array("status" => "success", "code" => 200, "message" => "Permiso actualizado", "new_ver_docs" => $ingr_salida);
      } else {
        $dataMensaje = array("status" => "error", "code" => 200, "message" => "Permiso no actualizado");
      }
    }
    return response()->json($dataMensaje, $dataMensaje['code']);
  }

  //Catalogos
  //MERCANCIAS
  //SERVICIOS
  //LISTA DE PRECIOS
  //DESCUENTOS
  //PROMOCIONES
  //IMPUESTOS
  //CLIENTES
  //Ventas
  //PEDIDOS
  //VENTAS
  //SEGUIMIENTO DE VENTAS
  //DEVOLUCIONES
  //FACTURACIÓN
  //reportes
  //jerarquia_gerencia

  public function userPermisosGerenciaJerarquia(Request $request){
    $JwtAuth = new \JwtAuth();
    $jsonUser = $request->input('json');
    $parametros = json_decode($jsonUser);
    $parametrosArray = json_decode($jsonUser, true);
    $personal = array();

    if (!empty($parametros) && !empty($parametrosArray)) {
      $validate = \Validator::make($parametrosArray, [
        'user_token' => 'required|string',
        'usuario_empresa' => 'required|string',
        'usuario_user' => 'required|string',
        'jerarquia' => 'required|string',
      ]);

      if ($validate->fails()) {
        $dataMensaje = array(
          'status' => 'error',
          'code' => 200,
          'message' => 'información incorrecta',
          'errors' => $validate->errors()
        );
      } else {
        $usuario = $JwtAuth->checkToken($parametrosArray["user_token"], true);
        $usuario_empresa = $parametrosArray["usuario_empresa"];
        $usuario_user = $parametrosArray["usuario_user"];
        $jerarquia = $parametrosArray["jerarquia"];

        $data_user = DB::table("teci_usuarios_catalogo AS users")
          ->join("main_empresas AS emp", "users.empresa", "=", "emp.id")
          ->where(["users.usuario_token" => $usuario_user, "emp.empresa_token" => $usuario->empresa_token])->get();

        foreach ($data_user as $vUser) {
          //da_te_default_timezone_set($vUser->zona_horaria);
          if ($jerarquia == "D") {
            $ingr_jerarquia = "P";
          } else {
            $ingr_jerarquia = "D";
          }

          $updateJingrUser = DB::table("configuracion_systema_ingr AS conf_ingr")
            ->join("main_empresas AS emp", "conf_ingr.empresa", "emp.id")
            ->join("teci_usuarios_catalogo AS users", "conf_ingr.usuario", "users.id")
            ->where(["emp.empresa_token" => $usuario->empresa_token, "users.usuario_token" => $usuario_user])
            ->limit(1)->update(array("conf_ingr.jerarquia" => $ingr_jerarquia));

          if ($updateJingrUser) {
            $titulo_ = "Permisos de para usuarios";
            $mensaje_user = "La jerarquía de tu usuario para el módulo de gerencia ha sido modificada";
            $JwtAuth->notificacionPushDevices($vUser->usuario_token, $titulo_, $mensaje_user);
            $dataMensaje = array("status" => "success", "code" => 200, "message" => "Permiso actualizado", "new_jerarquia" => $ingr_jerarquia);
          } else {
            $dataMensaje = array("status" => "error", "code" => 200, "message" => "Permiso no actualizado");
          }
        }
      }
    } else {
      $dataMensaje = array(
        'status' => 'error',
        'code' => 200,
        'message' => 'La información que intenta registrar no es valida'
      );
    }
    return response()->json($dataMensaje, $dataMensaje['code']);
  }
}