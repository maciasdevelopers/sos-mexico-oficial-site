<?php

namespace App\Http\Controllers;

use Illuminate\Http\Request;
use Illuminate\Support\Str;
use Illuminate\Support\Facades\DB;

class MAIN_UsuarioPermContabilidadController extends Controller{
  public function userPermisosContabilidadAcceso(Request $request){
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
        "list_menu.token_modulo_acceso" => config('modulos.tokens.contabilidad'),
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
        $mensaje_user = "El permiso de acceso al menu de contabilidad de tu usuario ha sido modificado";
        $JwtAuth->notificacionPushDevices($usuario_user, $titulo_, $mensaje_user);
        $dataMensaje = array("status" => "success", "code" => 200, "message" => "Permiso actualizado", "new_acceso" => $acceso);
      } else {
        $modulo_id = DB::table("teci_usuarios_catalogo_modulos_acceso")->where("token_modulo_acceso",config('modulos.tokens.contabilidad'))->value("id");
        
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
        $mensaje_user = "El permiso de acceso al menu de contabilidad de tu usuario ha sido registrado";
        $JwtAuth->notificacionPushDevices($usuario_user, $titulo_, $mensaje_user);
        $dataMensaje = array("status" => "success", "code" => 200, "message" => "Permiso actualizado", "new_acceso" => $acceso);
      }
    }
    return response()->json($dataMensaje, $dataMensaje['code']);
  }

  public function userPermisosContabilidadCrear(Request $request){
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

      $cont_salida = $perm_crear ? "permitido" : "denegado";
      
      $updatePermCrear = DB::table("teci_usuarios_acceso_modulos AS conf_acces")
      ->join("teci_usuarios_catalogo_modulos_acceso AS list_menu","conf_acces.menu","=","list_menu.id")
      ->join("main_empresas AS emp","conf_acces.empresa","=","emp.id")
      ->join("teci_usuarios_catalogo AS users","conf_acces.usuario","=","users.id")
      ->where([
        "list_menu.token_modulo_acceso" => config('modulos.tokens.contabilidad'),
        "emp.empresa_token" => $usuario_empresa, 
        "users.usuario_token" => $usuario_user
      ])
      ->limit(1)
      ->update([
        "conf_acces.privilegio_crear" => $perm_crear
      ]);
      
      if ($updatePermCrear) {
        $titulo_ = "Permisos de para usuarios";
        $mensaje_user = "El permiso de tu usuario en el módulo de contabilidad para registrar ha sido modificado";
        $JwtAuth->notificacionPushDevices($usuario_user, $titulo_, $mensaje_user);
        $dataMensaje = array("status" => "success", "code" => 200, "message" => "Permiso actualizado", "new_crear" => $cont_salida);
      } else {
        $dataMensaje = array("status" => "error", "code" => 200, "message" => "Permiso no actualizado");
      }
    }
    return response()->json($dataMensaje, $dataMensaje['code']);
  }

  public function userPermisosContabilidadEditar(Request $request){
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
      
      $cont_salida = $perm_editar ? "permitido" : "denegado";
      
      $updatePermEditar = DB::table("teci_usuarios_acceso_modulos AS conf_acces")
      ->join("teci_usuarios_catalogo_modulos_acceso AS list_menu","conf_acces.menu","=","list_menu.id")
      ->join("main_empresas AS emp","conf_acces.empresa","=","emp.id")
      ->join("teci_usuarios_catalogo AS users","conf_acces.usuario","=","users.id")
      ->where([
        "list_menu.token_modulo_acceso" => config('modulos.tokens.contabilidad'),
        "emp.empresa_token" => $usuario_empresa, 
        "users.usuario_token" => $usuario_user
      ])
      ->limit(1)
      ->update([
        "conf_acces.privilegio_editar" => $perm_editar
      ]);
      
      if ($updatePermEditar) {
        $titulo_ = "Permisos de para usuarios";
        $mensaje_user = "El permiso de tu usuario en el módulo de contabilidad para actualizar información ha sido modificado";
        $JwtAuth->notificacionPushDevices($usuario_user, $titulo_, $mensaje_user);
        $dataMensaje = array("status" => "success", "code" => 200, "message" => "Permiso actualizado", "new_editar" => $cont_salida);
      } else {
        $dataMensaje = array("status" => "error", "code" => 200, "message" => "Permiso no actualizado");
      }
    }
    return response()->json($dataMensaje, $dataMensaje['code']);
  }

  public function userPermisosContabilidadConsultar(Request $request){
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
      
      $cont_salida = $perm_consulta ? "permitido" : "denegado";
      
      $updatePermConsultar = DB::table("teci_usuarios_acceso_modulos AS conf_acces")
      ->join("teci_usuarios_catalogo_modulos_acceso AS list_menu","conf_acces.menu","=","list_menu.id")
      ->join("main_empresas AS emp","conf_acces.empresa","=","emp.id")
      ->join("teci_usuarios_catalogo AS users","conf_acces.usuario","=","users.id")
      ->where([
        "list_menu.token_modulo_acceso" => config('modulos.tokens.contabilidad'),
        "emp.empresa_token" => $usuario_empresa, 
        "users.usuario_token" => $usuario_user
      ])
      ->limit(1)
      ->update([
        "conf_acces.privilegio_consulta" => $perm_consulta
      ]);
      
      if ($updatePermConsultar) {
        $titulo_ = "Permisos de para usuarios";
        $mensaje_user = "El permiso de tu usuario en el módulo de contabilidad para consultar información ha sido modificado";
        $JwtAuth->notificacionPushDevices($usuario_user, $titulo_, $mensaje_user);
        $dataMensaje = array("status" => "success", "code" => 200, "message" => "Permiso actualizado", "new_consultar" => $cont_salida);
      } else {
        $dataMensaje = array("status" => "error", "code" => 200, "message" => "Permiso no actualizado");
      }
    }
    return response()->json($dataMensaje, $dataMensaje['code']);
  }

  public function userPermisosContabilidadCancelar(Request $request){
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
      
      $cont_salida = $perm_cancelar ? "permitido" : "denegado";
      
      $updatePermCancelar = DB::table("teci_usuarios_acceso_modulos AS conf_acces")
      ->join("teci_usuarios_catalogo_modulos_acceso AS list_menu","conf_acces.menu","=","list_menu.id")
      ->join("main_empresas AS emp","conf_acces.empresa","=","emp.id")
      ->join("teci_usuarios_catalogo AS users","conf_acces.usuario","=","users.id")
      ->where([
        "list_menu.token_modulo_acceso" => config('modulos.tokens.contabilidad'),
        "emp.empresa_token" => $usuario_empresa, 
        "users.usuario_token" => $usuario_user
      ])
      ->limit(1)
      ->update([
        "conf_acces.privilegio_cancelar" => $perm_cancelar
      ]);
      
      if ($updatePermCancelar) {
        $titulo_ = "Permisos de para usuarios";
        $mensaje_user = "El permiso de tu usuario en el módulo de contabilidad para cancelar información ha sido modificado";
        $JwtAuth->notificacionPushDevices($usuario_user, $titulo_, $mensaje_user);
        $dataMensaje = array("status" => "success", "code" => 200, "message" => "Permiso actualizado", "new_cancelar" => $cont_salida);
      } else {
        $dataMensaje = array("status" => "error", "code" => 200, "message" => "Permiso no actualizado");
      }
    }
    return response()->json($dataMensaje, $dataMensaje['code']);
  }

  public function userPermisosContabilidadEliminar(Request $request){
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
      
      $cont_salida = $perm_eliminar ? "permitido" : "denegado";
      
      $updatePermEliminar = DB::table("teci_usuarios_acceso_modulos AS conf_acces")
      ->join("teci_usuarios_catalogo_modulos_acceso AS list_menu","conf_acces.menu","=","list_menu.id")
      ->join("main_empresas AS emp","conf_acces.empresa","=","emp.id")
      ->join("teci_usuarios_catalogo AS users","conf_acces.usuario","=","users.id")
      ->where([
        "list_menu.token_modulo_acceso" => config('modulos.tokens.contabilidad'),
        "emp.empresa_token" => $usuario_empresa, 
        "users.usuario_token" => $usuario_user
      ])
      ->limit(1)
      ->update([
        "conf_acces.privilegio_elimina" => $perm_eliminar
      ]);
      
      if ($updatePermEliminar) {
        $titulo_ = "Permisos de para usuarios";
        $mensaje_user = "El permiso de tu usuario en el módulo de contabilidad para eliminar información ha sido modificado";
        $JwtAuth->notificacionPushDevices($usuario_user, $titulo_, $mensaje_user);
        $dataMensaje = array("status" => "success", "code" => 200, "message" => "Permiso actualizado", "new_eliminar" => $cont_salida);
      } else {
        $dataMensaje = array("status" => "error", "code" => 200, "message" => "Permiso no actualizado");
      }
    }
    return response()->json($dataMensaje, $dataMensaje['code']);
  }

  public function userPermisosContabilidadVerDocs(Request $request){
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
      
      $cont_salida = $perm_ver_docs ? "permitido" : "denegado";

      $updatePermVerDocs = DB::table("teci_usuarios_acceso_modulos AS conf_acces")
      ->join("teci_usuarios_catalogo_modulos_acceso AS list_menu","conf_acces.menu","=","list_menu.id")
      ->join("main_empresas AS emp","conf_acces.empresa","=","emp.id")
      ->join("teci_usuarios_catalogo AS users","conf_acces.usuario","=","users.id")
      ->where([
        "list_menu.token_modulo_acceso" => config('modulos.tokens.contabilidad'),
        "emp.empresa_token" => $usuario_empresa, 
        "users.usuario_token" => $usuario_user
      ])
      ->limit(1)
      ->update([
        "conf_acces.privilegio_ver_docs" => $perm_ver_docs
      ]);
      
      if ($updatePermVerDocs) {
        $titulo_ = "Permisos de para usuarios";
        $mensaje_user = "El permiso de tu usuario en el módulo de contabilidad para ver y descargar documentos ha sido modificado";
        $JwtAuth->notificacionPushDevices($usuario_user, $titulo_, $mensaje_user);
        $dataMensaje = array("status" => "success", "code" => 200, "message" => "Permiso actualizado", "new_ver_docs" => $cont_salida);
      } else {
        $dataMensaje = array("status" => "error", "code" => 200, "message" => "Permiso no actualizado");
      }
    }
    return response()->json($dataMensaje, $dataMensaje['code']);
  }

  //jerarquia_contabilidad
  public function userPermisosContabilidadJerarquia(Request $request){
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
            $eegr_jerarquia = "P";
          } else {
            $eegr_jerarquia = "D";
          }

          $updateJcontUser = DB::table("configuracion_systema_cont AS conf_cont")
            ->join("main_empresas AS emp", "conf_cont.empresa", "emp.id")
            ->join("teci_usuarios_catalogo AS users", "conf_cont.usuario", "users.id")
            ->where(["emp.empresa_token" => $usuario->empresa_token, "users.usuario_token" => $usuario_user])
            ->limit(1)->update(array("conf_cont.jerarquia" => $eegr_jerarquia));

          if ($updateJcontUser) {
            $titulo_ = "Permisos de para usuarios";
            $mensaje_user = "La jerarquía de tu usuario para el módulo de contabilidad ha sido modificada";
            $JwtAuth->notificacionPushDevices($vUser->usuario_token, $titulo_, $mensaje_user);
            $dataMensaje = array("status" => "success", "code" => 200, "message" => "Permiso actualizado", "new_jerarquia" => $eegr_jerarquia);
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