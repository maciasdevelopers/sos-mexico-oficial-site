<?php

namespace App\Http\Controllers;

use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Storage;
use App\Models\ClientesModelo;
use Illuminate\Support\Str;
use PDF;
use QRCode;

class INGR_ClientesController extends Controller{
  private function generaCuentaClaveContableClient($cuenta_contable_homologada,$JwtAuth){
    $cuenta_clave_completa = "";
    $getCuentaContable = DB::table("cont_cuentas_contables_auxiliares_acumulados")
    ->where([
      "id" => $cuenta_contable_homologada,
      "tipo_acumulado" => "cliente"
    ])
    ->first();

    if ($getCuentaContable) {
      $query_cuenta_clave_nivel_anterior = DB::table("cont_cuentas_contables_catalogo")->where("id",$getCuentaContable->nivel_dos_id)->value("cuenta_clave");
      $cuenta_clave_nivel_anterior = substr($query_cuenta_clave_nivel_anterior, 0, -4);
      $cuenta_clave_consecutivo = $JwtAuth->generar($getCuentaContable->consecutivo_auxiliar);
      $cuenta_clave_completa = $cuenta_clave_nivel_anterior.$cuenta_clave_consecutivo;
    }

    return $cuenta_clave_completa;
  }
  
  private function generaCuentaClaveContableAnticiposClient($cuenta_contable_anticipos,$JwtAuth){
    $cuenta_clave_completa = "";
    $getCuentaContable = DB::table("cont_cuentas_contables_auxiliares_acumulados")
    ->where([
      "id" => $cuenta_contable_anticipos,
      "tipo_acumulado" => "client_anticipos"
    ])
    ->first();

    if ($getCuentaContable) {
      $query_cuenta_clave_nivel_anterior = DB::table("cont_cuentas_contables_catalogo")->where("id",$getCuentaContable->nivel_dos_id)->value("cuenta_clave");
      $cuenta_clave_nivel_anterior = substr($query_cuenta_clave_nivel_anterior, 0, -4);
      $cuenta_clave_consecutivo = $JwtAuth->generar($getCuentaContable->consecutivo_auxiliar);
      $cuenta_clave_completa = $cuenta_clave_nivel_anterior.$cuenta_clave_consecutivo;
    }

    return $cuenta_clave_completa;
  }

  public function clientesCatGeneral(Request $request){
    $empresa = $request->get('malchut_ctx')->malchut_hotam;
    $usuario = $request->get('user_auth')->keter_davidic;

    if (!$empresa) {
      return response()->json(['status' => 'error','message' => 'Usuario no autenticado, debe seleccionar una empresa'], 428);
    }

    if (!$usuario) {
      return response()->json(['status' => 'error','message' => 'Usuario no autenticado'], 401);
    }

    $validate = \Validator::make($request->all(),[
      'periodo' => 'required|string',
      'periodo_inicio' => 'nullable|string',
      'periodo_fin' => 'nullable|string',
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
      $periodo = $request->input('periodo');

      switch ($periodo) {
        case 'hoy':
          $fechaInicio = strtotime(date('Y-m-d 00:00:00'));
          $fechaFin = strtotime(date('Y-m-d 23:59:59'));
          break;
        case 'esta_semana':
          $lunes = date('Y-m-d', strtotime('monday this week'));
          $fechaInicio = strtotime(date($lunes.' 00:00:00'));
          $fechaFin = strtotime(date('Y-m-d 23:59:59'));
          break;
        case 'este_mes':
          $fechaInicio = strtotime(date('Y-m-01 00:00:00'));
          $fechaFin = strtotime(date('Y-m-t 23:59:59'));
          break;
        case 'mes_anterior':
          $fechaInicio = strtotime("first day of last month 00:00:00");
          $fechaFin = strtotime("last day of last month 23:59:59");
          break;
        case 'otras_fechas':
          $periodo_inicio = $request->input('periodo_inicio');
          $periodo_fin = $request->input('periodo_fin');
          $fechaInicio = strtotime($periodo_inicio . " 00:00:00");
          $fechaFin = strtotime($periodo_fin . " 23:59:59");
          break;
        case 'all_partidas':
          $fechaInicio = NULL;
          $fechaFin = NULL;
          break;
        default:
          $fechaInicio = NULL;
          $fechaFin = NULL;
          break;
      }
      
      $queryClientes = DB::table("ingr_catalogo_clientes AS catklient")
      ->join("sos_personas AS client", "catklient.cliente", "client.id")
      //->leftJoin("teci_pais AS ps", "client.nacionalidad", "ps.id")
      ->join("main_empresas AS emp", "catklient.administrador", "=", "emp.id")
      ->join("main_empresa_usuario AS empuser", "emp.id", "=", "empuser.empresa")
      ->join("teci_usuarios_catalogo AS users", "empuser.usuario", "=", "users.id")
      ->where([
        "catklient.status" => TRUE,
        "emp.empresa_token" => $empresa, 
        "users.usuario_token" => $usuario, 
      ])
      ->when($periodo != 'all_partidas', function ($query) use ($fechaInicio, $fechaFin) {
        return $query->whereBetween("catklient.fechaAlta", [$fechaInicio, $fechaFin]);
      })
      ->select("catklient.id As idCliente","catklient.*","client.nacionalidad","client.*")//,"ps.*"
      ->get();

      if ($queryClientes->isEmpty()) {
        $dataMensaje = array(
          'code' => 200,
          'status' => 'error',
          'message' => 'No se encontraron clientes registrados'
        );
      } else {
        $listaClientes = [];
        foreach ($queryClientes as $vRowClient) {
          $autorizado = (bool)$vRowClient->authorized;
          $auth_fecha = $vRowClient->authorized ? $JwtAuth->mostrarUnixAFechaMexico($vRowClient->authorized_fecha) : null;
          //$utilizado = (bool)$vRowClient->utilizado;
    
          $nombre_cliente = $JwtAuth->desencriptar($vRowClient->nombre_extendido);

          $pais_client = !is_null($vRowClient->nacionalidad) ? DB::table("teci_pais")->where('id',$vRowClient->nacionalidad)->value("pais") : "---";

          $rfc_generico = $vRowClient->rfc_generico;
          $rfc_client = $vRowClient->rfc != NULL ? $JwtAuth->desencriptar($vRowClient->rfc) : "---";
          $tax_id_client = $vRowClient->tax_id != NULL ? $JwtAuth->desencriptar($vRowClient->tax_id) : "---";
          
          if ($vRowClient->authorized) {
            $folio_client = "CLI-" . $JwtAuth->generarFolio($vRowClient->folio) . (!is_null($vRowClient->post_folio) ? '-'.$vRowClient->post_folio : '');
          } else {
            $folio_client = "CLI-TEMP-" . $JwtAuth->generarFolio($vRowClient->temp_folio);
          }

          $lista_precios = $vRowClient->lista_precios != NULL ? "A" : "";

          $credClient = DB::table("ingr_catalogo_clientes AS catklient")
          ->join("in_egr_creditos AS cred", "catklient.id", "=", "cred.cliente")
          ->where(["catklient.token_cat_clientes" => $vRowClient->token_cat_clientes])->value("cred.aceptacredito");

          $cuenta_contable = !is_null($vRowClient->cuenta_contable_homologada) ? $this->generaCuentaClaveContableClient($vRowClient->cuenta_contable_homologada,$JwtAuth) : 'por definir';
          $cuenta_contable_anticipos = !is_null($vRowClient->cuenta_contable_anticipos) ? $this->generaCuentaClaveContableAnticiposClient($vRowClient->cuenta_contable_anticipos,$JwtAuth) : 'por definir';

          $listaClientes[] = [
            "token_cat_clientes" => $vRowClient->token_cat_clientes,
            "folio_client" => $folio_client,
            "pais" => $pais_client,
            "rfc_generico" => $rfc_generico,
            "rfc_client" => $rfc_client,
            "tax_id_client" => $tax_id_client,
            "nombre" => $nombre_cliente, //$JwtAuth->desencriptar($vRowClient->nombre_extendido),
            "nombre_comercial" => !is_null($vRowClient->nombre_com) ? $JwtAuth->desencriptar($vRowClient->nombre_com) : '',
            "listaPrecios" => $lista_precios,
            "tiene_clave" => "",
            "encendido" => false,
            //"utilizado" => $utilizado,
            "autorizado" => $autorizado,
            "autorizado_translate" => $vRowClient->authorized ? 'yes_auth' : 'not_auth',
            "auth_fecha" => $auth_fecha,
            "emisionFacturas" => (bool)$vRowClient->emisionFacturas,
            "tienecredito" => $credClient ? true : false,
            "publico_general" => (bool)$vRowClient->publico_general,

            "cuenta_contable" => $cuenta_contable,//!empty($resListProv->cuenta_contable) ? $JwtAuth->desencriptar($resListProv->cuenta_contable) : '',
            "cuenta_contable_anticipos" => $cuenta_contable_anticipos,
            "infoCollapsed" => true,
            "ventasCollapsed" => true,
            "data_detalle_vista" => false,
            "data_detalle" => [],
            "data_para_ventas" => [],
            "data_anticipos" => [],
          ];
        }
        
        $dataMensaje = array(
          'status' => 'success',
          'code' => 200,
          "clientes" => $listaClientes
        );
      }
    }
    return response()->json($dataMensaje, $dataMensaje['code']);
  }

  public function clientesCatMx(Request $request){
    $empresa = $request->get('malchut_ctx')->malchut_hotam;
    $usuario = $request->get('user_auth')->keter_davidic;

    if (!$empresa) {
      return response()->json(['status' => 'error','message' => 'Usuario no autenticado, debe seleccionar una empresa'], 428);
    }

    if (!$usuario) {
      return response()->json(['status' => 'error','message' => 'Usuario no autenticado'], 401);
    }

    $validate = \Validator::make($request->all(),[
      'periodo' => 'required|string',
      'periodo_inicio' => 'nullable|string',
      'periodo_fin' => 'nullable|string',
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
      //da_te_default_timezone_set('America/Mexico_City');
      $periodo = $request->input('periodo');

      switch ($periodo) {
        case 'hoy':
          $fechaInicio = strtotime(date('Y-m-d 00:00:00'));
          $fechaFin = strtotime(date('Y-m-d 23:59:59'));
          break;
        case 'esta_semana':
          $lunes = date('Y-m-d', strtotime('monday this week'));
          $fechaInicio = strtotime(date($lunes.' 00:00:00'));
          $fechaFin = strtotime(date('Y-m-d 23:59:59'));
          break;
        case 'este_mes':
          $fechaInicio = strtotime(date('Y-m-01 00:00:00'));
          $fechaFin = strtotime(date('Y-m-t 23:59:59'));
          break;
        case 'mes_anterior':
          $fechaInicio = strtotime("first day of last month 00:00:00");
          $fechaFin = strtotime("last day of last month 23:59:59");
          break;
        case 'otras_fechas':
          $periodo_inicio = $request->input('periodo_inicio');
          $periodo_fin = $request->input('periodo_fin');
          $fechaInicio = strtotime($periodo_inicio . " 00:00:00");
          $fechaFin = strtotime($periodo_fin . " 23:59:59");
          break;
        case 'all_partidas':
          $fechaInicio = NULL;
          $fechaFin = NULL;
          break;
        default:
          $fechaInicio = NULL;
          $fechaFin = NULL;
          break;
      }
      
      $queryClientes = DB::table("ingr_catalogo_clientes AS catklient")
      ->join("sos_personas AS client", "catklient.cliente", "client.id")
        ->join("teci_pais AS ps", "client.nacionalidad", "ps.id")
      ->join("main_empresas AS emp", "catklient.administrador", "=", "emp.id")
      ->join("main_empresa_usuario AS empuser", "emp.id", "=", "empuser.empresa")
      ->join("teci_usuarios_catalogo AS users", "empuser.usuario", "=", "users.id")
      ->where([
        "client.nacionalidad" => 118,
        "catklient.status" => TRUE,
        "emp.empresa_token" => $empresa, 
        "users.usuario_token" => $usuario, 
      ])
      ->when($periodo != 'all_partidas', function ($query) use ($fechaInicio, $fechaFin) {
        return $query->whereBetween("catklient.fechaAlta", [$fechaInicio, $fechaFin]);
      })
      ->get();

      if ($queryClientes->isEmpty()) {
        $dataMensaje = array(
          'code' => 200,
          'status' => 'error',
          'message' => 'No se encontraron clientes registrados'
        );
      } else {
        $listaClientes = [];
        foreach ($queryClientes as $mxClient) {
          $autorizado = (bool)$mxClient->authorized;
          $auth_fecha = $mxClient->authorized ? $JwtAuth->mostrarUnixAFechaMexico($mxClient->authorized_fecha) : null;
          //$utilizado = (bool)$mxClient->utilizado;

          $nombre_cliente = $JwtAuth->desencriptar($mxClient->nombre_extendido);

          $rfc_generico = $mxClient->rfc_generico;
          $rfc_client = $mxClient->rfc != NULL ? $JwtAuth->desencriptar($mxClient->rfc) : "---";

          if ($mxClient->authorized) {
            $folio_client = "CLI-" . $JwtAuth->generarFolio($mxClient->folio) . (!is_null($mxClient->post_folio) ? '-'.$mxClient->post_folio : '');
          } else {
            $folio_client = "CLI-TEMP-" . $JwtAuth->generarFolio($mxClient->temp_folio);
          }

          $lista_precios = $mxClient->lista_precios != NULL ? "A" : "";
    
          $credClient = DB::table("ingr_catalogo_clientes AS catklient")
          ->join("in_egr_creditos AS cred", "catklient.id", "=", "cred.cliente")
          ->where(["catklient.token_cat_clientes" => $mxClient->token_cat_clientes])->value("cred.aceptacredito");

          $cuenta_contable = !is_null($mxClient->cuenta_contable_homologada) ? $this->generaCuentaClaveContableClient($mxClient->cuenta_contable_homologada,$JwtAuth) : 'por definir';
          $cuenta_contable_anticipos = !is_null($mxClient->cuenta_contable_anticipos) ? $this->generaCuentaClaveContableAnticiposClient($mxClient->cuenta_contable_anticipos,$JwtAuth) : 'por definir';

          $listaClientes[] = [
            "token_cat_clientes" => $mxClient->token_cat_clientes,
            "folio_client" => $folio_client,
            "pais" => $mxClient->pais,
            "rfc_generico" => $mxClient->rfc_generico,
            "rfc_client" => $mxClient->rfc != NULL ? $JwtAuth->desencriptar($mxClient->rfc) : "---",
            "nombre" => $nombre_cliente, //$JwtAuth->desencriptar($mxClient->nombre_extendido),
            "nombre_comercial" => !is_null($mxClient->nombre_com) ? $JwtAuth->desencriptar($mxClient->nombre_com) : '',
            "listaPrecios" => $lista_precios,
            "tiene_clave" => "",
            "encendido" => false,
            //"utilizado" => $utilizado,
            "autorizado" => $autorizado,
            "autorizado_translate" => $mxClient->authorized ? 'yes_auth' : 'not_auth',
            "auth_fecha" => $auth_fecha,
            "emisionFacturas" => (bool)$mxClient->emisionFacturas,
            "tienecredito" => $credClient ? true : false,
            "publico_general" => (bool)$mxClient->publico_general,
            "cuenta_contable" => $cuenta_contable,//!empty($resListProv->cuenta_contable) ? $JwtAuth->desencriptar($resListProv->cuenta_contable) : '',
            "cuenta_contable_anticipos" => $cuenta_contable_anticipos,
            "infoCollapsed" => true,
            "ventasCollapsed" => true,
            "data_detalle_vista" => false,
            "data_detalle" => [],
            "data_para_ventas" => [],
            "data_anticipos" => [],
          ];
        }
        
        $dataMensaje = array(
          'status' => 'success',
          'code' => 200,
          "clientes" => $listaClientes
        );
      }
    }
    return response()->json($dataMensaje, $dataMensaje['code']);
  }

  public function clientesCatExtranjeros(Request $request){
    $empresa = $request->get('malchut_ctx')->malchut_hotam;
    $usuario = $request->get('user_auth')->keter_davidic;

    if (!$empresa) {
      return response()->json(['status' => 'error','message' => 'Usuario no autenticado, debe seleccionar una empresa'], 428);
    }

    if (!$usuario) {
      return response()->json(['status' => 'error','message' => 'Usuario no autenticado'], 401);
    }

    $validate = \Validator::make($request->all(),[
      'periodo' => 'required|string',
      'periodo_inicio' => 'nullable|string',
      'periodo_fin' => 'nullable|string',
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
      //da_te_default_timezone_set('America/Mexico_City');
      $periodo = $request->input('periodo');

      switch ($periodo) {
        case 'hoy':
          $fechaInicio = strtotime(date('Y-m-d 00:00:00'));
          $fechaFin = strtotime(date('Y-m-d 23:59:59'));
          break;
        case 'esta_semana':
          $lunes = date('Y-m-d', strtotime('monday this week'));
          $fechaInicio = strtotime(date($lunes.' 00:00:00'));
          $fechaFin = strtotime(date('Y-m-d 23:59:59'));
          break;
        case 'este_mes':
          $fechaInicio = strtotime(date('Y-m-01 00:00:00'));
          $fechaFin = strtotime(date('Y-m-t 23:59:59'));
          break;
        case 'mes_anterior':
          $fechaInicio = strtotime("first day of last month 00:00:00");
          $fechaFin = strtotime("last day of last month 23:59:59");
          break;
        case 'otras_fechas':
          $periodo_inicio = $request->input('periodo_inicio');
          $periodo_fin = $request->input('periodo_fin');
          $fechaInicio = strtotime($periodo_inicio . " 00:00:00");
          $fechaFin = strtotime($periodo_fin . " 23:59:59");
          break;
        case 'all_partidas':
          $fechaInicio = NULL;
          $fechaFin = NULL;
          break;
        default:
          $fechaInicio = NULL;
          $fechaFin = NULL;
          break;
      }
      
      $queryClientes = DB::table("ingr_catalogo_clientes AS catklient")
      ->join("sos_personas AS client", "catklient.cliente", "client.id")
      ->join("teci_pais AS ps", "client.nacionalidad", "ps.id")
      ->join("main_empresas AS emp", "catklient.administrador", "=", "emp.id")
      ->join("main_empresa_usuario AS empuser", "emp.id", "=", "empuser.empresa")
      ->join("teci_usuarios_catalogo AS users", "empuser.usuario", "=", "users.id")
      ->whereNot("client.nacionalidad", 118)
      ->where([
        "catklient.status" => TRUE,
        "emp.empresa_token" => $empresa, 
        "users.usuario_token" => $usuario,
      ])
      ->when($periodo != 'all_partidas', function ($query) use ($fechaInicio, $fechaFin) {
        return $query->whereBetween("catklient.fechaAlta", [$fechaInicio, $fechaFin]);
      })
      ->get();

      if ($queryClientes->isEmpty()) {
        $dataMensaje = array(
          'code' => 200,
          'status' => 'error',
          'message' => 'No se encontraron clientes registrados'
        );
      } else {
        $listaClientes = [];
        foreach ($queryClientes as $extClient) {
          $autorizado = (bool)$extClient->authorized;
          $auth_fecha = $extClient->authorized ? $JwtAuth->mostrarUnixAFechaMexico($extClient->authorized_fecha) : null;
          //$utilizado = (bool)$extClient->utilizado;
    
          $nombre_cliente = $JwtAuth->desencriptar($extClient->nombre_extendido);

          $rfc_generico = $extClient->rfc_generico;
          $rfc_client = $extClient->rfc != NULL ? $JwtAuth->desencriptar($extClient->rfc) : "---";
          $tax_id_client = $extClient->tax_id != NULL ? $JwtAuth->desencriptar($extClient->tax_id) : "---";
          
          if ($extClient->authorized) {
            $folio_client = "CLI-" . $JwtAuth->generarFolio($extClient->folio) . (!is_null($extClient->post_folio) ? '-'.$extClient->post_folio : '');
          } else {
            $folio_client = "CLI-TEMP-" . $JwtAuth->generarFolio($extClient->temp_folio);
          }

          $lista_precios = $extClient->lista_precios != NULL ? "A" : "";

          $credClient = DB::table("ingr_catalogo_clientes AS catklient")
          ->join("in_egr_creditos AS cred", "catklient.id", "=", "cred.cliente")
          ->where(["catklient.token_cat_clientes" => $extClient->token_cat_clientes])->value("cred.aceptacredito");

          $cuenta_contable = !is_null($extClient->cuenta_contable_homologada) ? $this->generaCuentaClaveContableClient($extClient->cuenta_contable_homologada,$JwtAuth) : 'por definir';
          $cuenta_contable_anticipos = !is_null($extClient->cuenta_contable_anticipos) ? $this->generaCuentaClaveContableAnticiposClient($extClient->cuenta_contable_anticipos,$JwtAuth) : 'por definir';

          //echo $nombre_cliente;
          $listaClientes[] = [
            "token_cat_clientes" => $extClient->token_cat_clientes,
            "folio_client" => $folio_client,
            "pais" => $extClient->pais,
            "rfc_generico" => $rfc_generico,
            "rfc_client" => $rfc_client,
            "tax_id_client" => $tax_id_client,
            "nombre" => $nombre_cliente,
            "nombre_comercial" => !is_null($extClient->nombre_com) ? $JwtAuth->desencriptar($extClient->nombre_com) : '',
            "listaPrecios" => $lista_precios,
            "tiene_clave" => "",
            "encendido" => false,
            //"utilizado" => $utilizado,
            "autorizado" => $autorizado,
            "autorizado_translate" => $extClient->authorized ? 'yes_auth' : 'not_auth',
            "auth_fecha" => $auth_fecha,
            "emisionFacturas" => (bool)$extClient->emisionFacturas,
            "tienecredito" => $credClient ? true : false,
            "publico_general" => (bool)$extClient->publico_general,

            "cuenta_contable" => $cuenta_contable,//!empty($resListProv->cuenta_contable) ? $JwtAuth->desencriptar($resListProv->cuenta_contable) : '',
            "cuenta_contable_anticipos" => $cuenta_contable_anticipos,
            "infoCollapsed" => true,
            "ventasCollapsed" => true,
            "data_detalle_vista" => false,
            "data_detalle" => [],
            "data_para_ventas" => [],
            "data_anticipos" => [],
          ];
        }
        
        $dataMensaje = array(
          'status' => 'success',
          'code' => 200,
          "clientes" => $listaClientes
        );
      }
    }
    return response()->json($dataMensaje, $dataMensaje['code']);
  }

  public function catalogoClientesPublicoGeneral(Request $request){
    $empresa = $request->get('malchut_ctx')->malchut_hotam;
    $usuario = $request->get('user_auth')->keter_davidic;

    if (!$empresa) {
      return response()->json(['status' => 'error','message' => 'Usuario no autenticado, debe seleccionar una empresa'], 428);
    }

    if (!$usuario) {
      return response()->json(['status' => 'error','message' => 'Usuario no autenticado'], 401);
    }
    
    $queryClientes = ClientesModelo::join("sos_personas AS client", "ingr_catalogo_clientes.cliente", "client.id")
    ->join("main_empresas AS emp", "ingr_catalogo_clientes.administrador", "=", "emp.id")
    ->join("main_empresa_usuario AS empuser", "emp.id", "=", "empuser.empresa")
    ->join("teci_usuarios_catalogo AS users", "empuser.usuario", "=", "users.id")
    ->where([
      "ingr_catalogo_clientes.status" => true, 
      "ingr_catalogo_clientes.publico_general" => true, 
      "emp.empresa_token" => $empresa, 
      "users.usuario_token" => $usuario
    ])
    ->get();

    if ($queryClientes->isEmpty()) {
      $dataMensaje = array(
        'code' => 200,
        'status' => 'error',
        'message' => 'No se encontraron clientes registrados'
      );
    } else {
      $JwtAuth = new \App\Helpers\JwtAuth();
      $listaClientes = [];
      
      foreach ($queryClientes as $vRow) {
        $folio_client = $vRow->authorized ? ("CLI-" . $JwtAuth->generarFolio($vRow->folio) . ($vRow->post_folio != NULL ? '-' . $vRow->post_folio : '')) : "CLI-TEMP-" . $JwtAuth->generarFolio($vRow->temp_folio);

        $listaClientes[] = [
          "token_cat_clientes" => $vRow->token_cat_clientes,
          "folio_client" => $folio_client,
          "authorized" => (bool)$vRow->authorized,
          //"listaPrecios" => $vRow->listaPrecios,
          //"tkn_reg_fis" => $tkn_reg_fis,
          //"reg_fis" => $reg_fis,
          "nombre" => $JwtAuth->desencriptar($vRow->nombre_extendido),
          "rfc_generico" => $vRow->rfc_generico,
        ];
      }

      $dataMensaje = array(
        "status" => 'success',
        "code" => 200,
        "clientes" => $listaClientes,
      );
    }
    return response()->json($dataMensaje, $dataMensaje['code']);
  }

  public function catalogoClientesPublicoGeneralVentasMostrador(Request $request){
    $empresa = $request->get('malchut_ctx')->malchut_hotam;
    $usuario = $request->get('user_auth')->keter_davidic;

    if (!$empresa) {
      return response()->json(['status' => 'error','message' => 'Usuario no autenticado, debe seleccionar una empresa'], 428);
    }

    if (!$usuario) {
      return response()->json(['status' => 'error','message' => 'Usuario no autenticado'], 401);
    }
    
    $queryClientes = ClientesModelo::join("sos_personas AS client", "ingr_catalogo_clientes.cliente", "client.id")
    ->join("main_empresas AS emp", "ingr_catalogo_clientes.administrador", "=", "emp.id")
    ->join("main_empresa_usuario AS empuser", "emp.id", "=", "empuser.empresa")
    ->join("teci_usuarios_catalogo AS users", "empuser.usuario", "=", "users.id")
    ->where([
      "ingr_catalogo_clientes.status" => true,
      "ingr_catalogo_clientes.publico_general" => true,
      "ingr_catalogo_clientes.destino_cliente" => "K29xUlN6N3loMUxibmd2dE8vT3lEMHF3QXlDKzQzY3JCMWY2VmZEQUNPTT06OjEyMzQ1Njc4MTIzNDU2Nzg=",
      "emp.empresa_token" => $empresa,
      "users.usuario_token" => $usuario
    ])
    ->get();

    if ($queryClientes->isEmpty()) {
      $dataMensaje = array(
        'code' => 200,
        'status' => 'error',
        'message' => 'No se encontraron clientes registrados'
      );
    } else {
      $JwtAuth = new \App\Helpers\JwtAuth();
      $listaClientes = [];
      
      foreach ($queryClientes as $vRow) {
        $folio_client = $vRow->authorized == TRUE ? ("CLI-" . $JwtAuth->generarFolio($vRow->folio) . ($vRow->post_folio != NULL ? '-' . $vRow->post_folio : '')) : "CLI-TEMP-" . $JwtAuth->generarFolio($vRow->temp_folio);

        $listaClientes[] = [
          "token_cat_clientes" => $vRow->token_cat_clientes,
          "folio_client" => $folio_client,
          "authorized" => $vRow->authorized == TRUE ? true : false,
          //"listaPrecios" => $vRow->listaPrecios,
          //"tkn_reg_fis" => $tkn_reg_fis,
          //"reg_fis" => $reg_fis,
          "nombre" => $JwtAuth->desencriptar($vRow->nombre_extendido),
          "rfc_generico" => $vRow->rfc_generico,
        ];
      }

      $dataMensaje = array(
        "status" => 'success',
        "code" => 200,
        "clientes" => $listaClientes,
      );
    }
    return response()->json($dataMensaje, $dataMensaje['code']);
  }

  public function requestValidacionCliente(Request $request){
    $empresa = $request->get('malchut_ctx')->malchut_hotam;
    $usuario = $request->get('user_auth')->keter_davidic;

    if (!$empresa) {
      return response()->json(['status' => 'error','message' => 'Usuario no autenticado, debe seleccionar una empresa'], 428);
    }

    if (!$usuario) {
      return response()->json(['status' => 'error','message' => 'Usuario no autenticado'], 401);
    }

    $validate = \Validator::make($request->all(),[
      'token_cat_clientes' => 'required|string'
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
      $token_cat_clientes = $request->input('token_cat_clientes');
      
      if (isset($token_cat_clientes) && !empty($token_cat_clientes)) {
        $observaciones = "permiso de prueba";
        
        $infoCliente = ClientesModelo::join("sos_personas AS client", "ingr_catalogo_clientes.cliente", "client.id")
        ->join("main_empresas AS emp", "ingr_catalogo_clientes.administrador", "=", "emp.id")
        ->join("main_empresa_usuario AS empuser", "emp.id", "=", "empuser.empresa")
        ->join("teci_usuarios_catalogo AS users", "empuser.usuario", "=", "users.id")
        ->where([
          "ingr_catalogo_clientes.token_cat_clientes" => $token_cat_clientes, 
          "emp.empresa_token" => $empresa, 
          "users.usuario_token" => $usuario
        ])
        ->select("ingr_catalogo_clientes.id As idCliente","ingr_catalogo_clientes.*","client.*")
        ->first();
        
        if (!$infoCliente) {
          $dataMensaje = array(
            'code' => 200,
            'status' => 'error',
            'message' => 'No se encontraron clientes registrados'
          );
        } else {
          $empNames = DB::table("sos_personas AS people")
          ->join("main_empresas AS emp", "people.id", "emp.persona")
          ->where('emp.empresa_token',$empresa)
          ->select('emp.id','people.abrev_nombre')
          ->first();
          
          $folio_client = "CLI-TEMP-" . $JwtAuth->generarFolio($infoCliente->temp_folio);
          $nombre_client = strtolower($JwtAuth->desencriptar($infoCliente->nombre_extendido));
          $select_id_client = $infoCliente->idCliente;

          $userNames = DB::table("teci_usuarios_catalogo")->where('usuario_token',$usuario)->first();
          $nombre_user = $userNames ? $userNames->nombre_completo : '';

          $maxFolioSoliAuth = DB::table('ingr_catalogo_clientes_soli_auth')
          ->where('user_emp',$empNames->id)
          ->lockForUpdate()->max('folio_clientes_soli_auth');
          $folioSoliAuth = $maxFolioSoliAuth ? $maxFolioSoliAuth + 1 : 1;
          $soliPermFolio =  "PERM-".$JwtAuth->generarFolio($folioSoliAuth);

          $token_auth = Str::uuid()->toString();

          $insertSoliPerm = DB::table("ingr_catalogo_clientes_soli_auth")
            ->insert(
              array(
                "token_clientes_soli_auth" => $token_auth,
                "folio_clientes_soli_auth" => $folioSoliAuth,
                "fecha_clientes_soli_auth" => time(),
                "user_emp" => $empNames->id,
                "user_user" => $userNames->id,
                "cliente" => $select_id_client->id,
                "observaciones" => $JwtAuth->encriptar($observaciones),
                "receptor" => 3,
                "solicitud_client_status" => TRUE,
              )
            );

          if ($insertSoliPerm) {
            $titulo_ = "Validación de cliente";
            $mensaje_user = "El usuario " . $nombre_user . " de la empresa " . $empNames->abrev_nombre . " ha solicitado validación para el cliente con el folio " . $folio_client . " y nombre " . $nombre_client;

            $receptorMovil = DB::select("SELECT device.dispositivo_token FROM teci_usuarios_dispositivos AS device JOIN teci_usuarios_catalogo AS users
                                WHERE device.dispositivo_tipo = 'movil' AND device.usuario = users.id AND users.usuario_token = ?", ["ZnRNZzFSSUQ1OE1VM0hYNkxZTjEyQT09OjoxMjM0NTY3ODEyMzQ1Njc4TjEyQT09OjoxMjM0NTY3ODEyMzQ1Njc4ZnRNZzFSSUQ1OE1VM0hYNkxZTjEyQT09OjoxMjM0NTY3ODEyMzQ1Njc4TjEyQT09OjoxMjM0NTY3ODEyMzQ1Njc4TY3ODEyMzQ1Njc4TjEyQT09OjoxMjM0NTY3ODEyMzQ1Njc4ZnRNZzFSSUQ1OE1VM0hYNkxZTjEyQT09OjoxMjM0NTY3ODEyMzQ1Njc4TjEyQT09OjoxMjM0NTY3ODEyMzQ1Njc4ZnRNZzFSSUQ1OE1VM0hYNkxZTjEyQT09OjoxMWXJpMDJObHVlL1pYSS81RCttUk5SUGx6UWl1NjEvVG1YSlR1Y1puYWk5RFk1T3d3VjFMRExZN3hOTlBxcGE0U3p1ZUM2UTRHVWp4UkFuR241aUxKbHdLU1JLZmFMeXpvK1p3WmZRemkyendCZGY1M0UwM0h2OGhyclRDMytMMnJRRENUUXB4RlRpOWpZeEVpYVR6Nis4b01VaXV0WHpVZ3JzWGg1Q3pGa3lzY0E1VGE2MzM2TjdGU1U0azMvMXFwTVM3YmJMM3p3QTdvYlAxQ3FjUDJVWlRyd09xYWJhUFBLRm1BdXpaVVpXc1Z0UUcxVWtJNDVVTjBjcE1Lb2hIRGpMT2NjY"]);

            if (count($receptorMovil) > 0) {
              foreach ($receptorMovil as $devMov) {
                //echo $devMov->dispositivo_token;
                $JwtAuth->notificacionPushDevices($devMov->dispositivo_token, $titulo_, $mensaje_user);
              }
            }

            $receptorWeb = DB::table("teci_usuarios_dispositivos AS device")
              ->join("teci_usuarios_catalogo AS users", "device.usuario", "=", "users.id")
              ->where(["device.dispositivo_tipo" => "web", "users.usuario_token" => "ZnRNZzFSSUQ1OE1VM0hYNkxZTjEyQT09OjoxMjM0NTY3ODEyMzQ1Njc4TjEyQT09OjoxMjM0NTY3ODEyMzQ1Njc4ZnRNZzFSSUQ1OE1VM0hYNkxZTjEyQT09OjoxMjM0NTY3ODEyMzQ1Njc4TjEyQT09OjoxMjM0NTY3ODEyMzQ1Njc4TY3ODEyMzQ1Njc4TjEyQT09OjoxMjM0NTY3ODEyMzQ1Njc4ZnRNZzFSSUQ1OE1VM0hYNkxZTjEyQT09OjoxMjM0NTY3ODEyMzQ1Njc4TjEyQT09OjoxMjM0NTY3ODEyMzQ1Njc4ZnRNZzFSSUQ1OE1VM0hYNkxZTjEyQT09OjoxMWXJpMDJObHVlL1pYSS81RCttUk5SUGx6UWl1NjEvVG1YSlR1Y1puYWk5RFk1T3d3VjFMRExZN3hOTlBxcGE0U3p1ZUM2UTRHVWp4UkFuR241aUxKbHdLU1JLZmFMeXpvK1p3WmZRemkyendCZGY1M0UwM0h2OGhyclRDMytMMnJRRENUUXB4RlRpOWpZeEVpYVR6Nis4b01VaXV0WHpVZ3JzWGg1Q3pGa3lzY0E1VGE2MzM2TjdGU1U0azMvMXFwTVM3YmJMM3p3QTdvYlAxQ3FjUDJVWlRyd09xYWJhUFBLRm1BdXpaVVpXc1Z0UUcxVWtJNDVVTjBjcE1Lb2hIRGpMT2NjY"])->get();

            if (count($receptorWeb) > 0) {
              foreach ($receptorWeb as $devWeb) {
                //echo $devWeb->dispositivo_token;
                $JwtAuth->notificacionPushDevices($devWeb->dispositivo_token, $titulo_, $mensaje_user);
              }
            }

            $dataMensaje = array(
              "status" => "success",
              "code" => 200,
              "message" => "Solicitud de permiso generada con el folio $soliPermFolio"
            );
          } else {
            $dataMensaje = array(
              "status" => "error",
              "code" => 200,
              "message" => "Solicitud de permiso no registrada, intentelo nuevamente o comuniquese a soporte",
            );
          }
        }
      } else {
        $dataMensaje = array(
          "status" => "error",
          "code" => 200,
          "message" => "Error al obtener información del cliente registrado, por favor verifique su información o comuniquese a soporte"
        );
      }
    }
    return response()->json($dataMensaje, $dataMensaje['code']);
  }

  public function validacionProcesoClientes(Request $request){
    $empresa = $request->get('malchut_ctx')->malchut_hotam;
    $usuario = $request->get('user_auth')->keter_davidic;

    if (!$empresa) {
      return response()->json(['status' => 'error','message' => 'Usuario no autenticado, debe seleccionar una empresa'], 428);
    }

    if (!$usuario) {
      return response()->json(['status' => 'error','message' => 'Usuario no autenticado'], 401);
    }

    $validate = \Validator::make($request->all(),[
      'token_cat_clientes' => 'required|string'
    ]);

    if ($validate->fails()) {
			$dataMensaje = array(
				'status' => 'error',
				'code' => 200,
				'message' => 'El rango de fechas es inválido',
				'errors' => $validate->errors()
			);
    } else {
      $token_cat_clientes = $request->input('token_cat_clientes');
      
      if (isset($token_cat_clientes) && !empty($token_cat_clientes)) {
        $infoCliente = ClientesModelo::join("sos_personas AS client", "ingr_catalogo_clientes.cliente", "client.id")
        ->join("main_empresas AS emp", "ingr_catalogo_clientes.administrador", "=", "emp.id")
        ->join("main_empresa_usuario AS empuser", "emp.id", "=", "empuser.empresa")
        ->join("teci_usuarios_catalogo AS users", "empuser.usuario", "=", "users.id")
        ->where([
          "ingr_catalogo_clientes.token_cat_clientes" => $token_cat_clientes, 
          "emp.empresa_token" => $empresa, 
          "users.usuario_token" => $usuario
        ])
        ->select("ingr_catalogo_clientes.id As idCliente","ingr_catalogo_clientes.*","client.*")
        ->first();
          
        if (!$infoCliente) {
          $dataMensaje = array(
            'code' => 200,
            'status' => 'error',
            'message' => 'No se encontraron clientes registrados'
          );
        } else {
          $JwtAuth = new \App\Helpers\JwtAuth();
          $empNames = DB::table("sos_personas AS people")
          ->join("main_empresas AS emp", "people.id", "emp.persona")
          ->where('emp.empresa_token',$empresa)
          ->select('emp.id','people.abrev_nombre')
          ->first();

          $folio_client_temp = "CLI-TEMP-" . $JwtAuth->generarFolio($infoCliente->temp_folio);
          $nombre_client = strtolower($JwtAuth->desencriptar($infoCliente->nombre_extendido));
          $select_id_client = $infoCliente->idCliente;

          $userNames = DB::table("teci_usuarios_catalogo")->where('usuario_token',$usuario)->first();
          $nombre_user = $userNames ? $userNames->nombre_completo : '';
          
          $folioSistema = DB::select("SELECT fold.folder+1 AS folio,post_folder FROM sos_last_folders AS fold JOIN main_empresas AS emp
            JOIN main_empresa_usuario AS empuser JOIN teci_usuarios_catalogo AS users WHERE fold.ing_clientes = TRUE AND fold.empresa = emp.id
            AND emp.empresa_token = ? AND emp.id = empuser.empresa AND empuser.usuario = users.id AND users.usuario_token = ?", 
            [$empresa, $usuario]
          );

          $post_folio_db = DB::select("SELECT post_folio FROM ingr_catalogo_clientes WHERE id = (SELECT MAX(catkli.id) FROM ingr_catalogo_clientes AS catkli
            JOIN main_empresas AS emp JOIN main_empresa_usuario AS empuser JOIN teci_usuarios_catalogo AS users WHERE catkli.administrador = emp.id
            AND emp.empresa_token = ? AND emp.id = empuser.empresa AND empuser.usuario = users.id AND users.usuario_token = ?)",
            [$empresa, $usuario]
          );

          $folio_nuevo = count($folioSistema) != 1 || $folioSistema[0]->folio == 1000000000 ? 1 : $folioSistema[0]->folio;
          $post_folio = count($folioSistema) != 1 || (count($folioSistema) == 1 && $folioSistema[0]->folio != 1000000000) ? NULL : $JwtAuth->generarPostFolio($post_folio_db[0]->post_folio);
          $folio_client = $post_folio == NULL ? 'CLI-' . $JwtAuth->generarFolio($folio_nuevo) : 'CLI-' . $JwtAuth->generarFolio($folio_nuevo) . '-' . $post_folio;
          $autorizacion_fecha = time();

          $folio_client = 'CLI-' . $JwtAuth->generarFolio($folio_nuevo).(!is_null($post_folio) ? '-' . $post_folio : '');

          $updateProvValid = DB::table("ingr_catalogo_clientes")
          ->where("id",$select_id_client)
          ->limit(1)->update(
            array(
              "folio" => $folio_nuevo,
              "post_folio" => $post_folio,
              "authorized" => TRUE,
              "authorized_fecha" => $autorizacion_fecha,
              "authorized_by" => $userNames->id,
            )
          );

          if ($updateProvValid) {
            $soliValidate = DB::table("ingr_catalogo_clientes_soli_auth AS soli_auth")
            ->join("teci_usuarios_catalogo AS users", "soli_auth.user_user", "=", "users.id")
            ->join("teci_usuarios_dispositivos AS device", "users.id", "=", "device.usuario")
            ->where([
              "soli_auth.soli_aprobada" => FALSE, 
              "soli_auth.cliente" => $select_id_client
            ])
            ->get();

            if (count($soliValidate) > 0) {
              $titulo_ = "Validación de cliente";
              $mensaje_user = "El cliente con folio temporal " . $folio_client_temp . " y nombre " . $nombre_client . " ha sido validado con el folio " . $folio_client;
              foreach ($soliValidate as $mSoli) {

                $soliValidAprob = DB::table("ingr_catalogo_clientes_soli_auth")
                  ->where(["token_clientes_soli_auth" => $mSoli->token_clientes_soli_auth])
                  ->limit(1)->update(array("soli_aprobada" => TRUE));

                if ($mSoli->dispositivo_tipo == "movil") {
                  $JwtAuth->notificacionPushDevices($mSoli->dispositivo_token, $titulo_, $mensaje_user);
                }

                if ($mSoli->dispositivo_tipo == "web") {
                  $JwtAuth->notificacionPushDevices($mSoli->dispositivo_token, $titulo_, $mensaje_user);
                }
              }
            }

            if (count($folioSistema) == 0) {
              $insertSistema = DB::table("sos_last_folders")
                ->insert(array("ing_clientes" => TRUE, "folder" => 1, "post_folder" => $post_folio, "empresa" => $select_empresa[0]->id));
            } else {
              $regFolder = DB::table("sos_last_folders AS lastf")->join("main_empresas AS emp", "lastf.empresa", "=", "emp.id")
                ->where(["lastf.ing_clientes" => TRUE, "emp.empresa_token" => $empresa])
                ->limit(1)->update(array("lastf.folder" => $folio_nuevo, "lastf.post_folder" => $post_folio));
            }

            $dataMensaje = array(
              "status" => "success",
              "code" => 200,
              "message" => "Cliente validado con el folio " . $folio_client,
            );
          } else {
            $dataMensaje = array(
              "status" => "error",
              "code" => 200,
              "message" => "Solicitud de permiso no registrada, intentelo nuevamente o comuniquese a soporte",
            );
          }
        }
      } else {
        $dataMensaje = array(
          "status" => "error",
          "code" => 200,
          "message" => "Error al obtener información del cliente registrado, por favor verifique su información o comuniquese a soporte"
        );
      }
    }
    return response()->json($dataMensaje, $dataMensaje['code']);
  }

  public function verCliente(Request $request){
    $empresa = $request->get('malchut_ctx')->malchut_hotam;
    $usuario = $request->get('user_auth')->keter_davidic;

    if (!$empresa) {
      return response()->json(['status' => 'error','message' => 'Usuario no autenticado, debe seleccionar una empresa'], 428);
    }

    if (!$usuario) {
      return response()->json(['status' => 'error','message' => 'Usuario no autenticado'], 401);
    }

    $validate = \Validator::make($request->all(),[
      'token_clientes' => 'required|string'
    ]);

    if ($validate->fails()) {
			$dataMensaje = array(
				'status' => 'error',
				'code' => 200,
				'message' => 'El rango de fechas es inválido',
				'errors' => $validate->errors()
			);
    } else {
      $token_clientes = $request->input('token_clientes');
      
      $infoCliente = ClientesModelo::join("sos_personas AS perns", "ingr_catalogo_clientes.cliente", "=", "perns.id")
      ->join("main_empresas AS emp", "ingr_catalogo_clientes.administrador", "=", "emp.id")
      ->join("main_empresa_usuario AS empuser", "emp.id", "=", "empuser.empresa")
      ->join("teci_usuarios_catalogo AS users", "empuser.usuario", "=", "users.id")
      ->where([
        "ingr_catalogo_clientes.token_cat_clientes" => $token_clientes, 
        "emp.empresa_token" => $empresa, 
        "users.usuario_token" => $usuario
      ])
      ->select("ingr_catalogo_clientes.id As idCliente","ingr_catalogo_clientes.*","perns.*")
      ->first();

      if (!$infoCliente) {
        $dataMensaje = array(
          'code' => 200,
          'status' => 'error',
          'message' => 'No se encontraron clientes registrados'
        );
      } else {
        $JwtAuth = new \App\Helpers\JwtAuth();
        $id_client = $infoCliente->idCliente;
        $arrayCliente = array();
        $personalContacto = array();
        $personalContactoDel = array();
        $listaUbicacion = array();

        if ($infoCliente->authorized) {
          $folio_cliente = "CLI-" . $JwtAuth->generarFolio($infoCliente->folio) . (!is_null($infoCliente->post_folio) ? '-'.$infoCliente->post_folio : '');
        } else {
          $folio_cliente = "CLI-TEMP-" . $JwtAuth->generarFolio($infoCliente->temp_folio);
        }
        
        $nombre_cliente =  $JwtAuth->desencriptar($infoCliente->nombre_extendido);

        $nombre_cliente_header = $infoCliente->nombre_com != '' && $infoCliente->nombre_com != '-' ? $JwtAuth->desencriptar($infoCliente->nombre_com) : $nombre_cliente;

        $rfc_generico = $infoCliente->rfc_generico;
        $rfc_client = $infoCliente->rfc != NULL ? $JwtAuth->desencriptar($infoCliente->rfc) : '---';
        $tax_id_client = $infoCliente->tax_id != NULL ? $JwtAuth->desencriptar($infoCliente->tax_id) : '---';
        $nombre_com = $infoCliente->nombre_com != NULL && $infoCliente->nombre_com != "" ? $JwtAuth->desencriptar($infoCliente->nombre_com) : "---";
        $sitio_web = $infoCliente->sitio_web != NULL && $infoCliente->sitio_web != "" ? $JwtAuth->desencriptar($infoCliente->sitio_web) : "---";

        $regimen_fiscal_token = "";
        $regimen_fiscal_descripcion = "";

        $infoRegimenFiscal = DB::table("sos_regimen_fiscal")
        ->where("id",$infoCliente->regimen_fiscal)
        ->first();

        if ($infoRegimenFiscal) {
          $regimen_fiscal_token = $infoRegimenFiscal->token_regimen_fiscal;
          $regimen_fiscal_descripcion = $infoRegimenFiscal->clave . "-" . $infoRegimenFiscal->descripcion;
        }

        $queryContClient = DB::table("sos_personas AS people")
        ->join("in_egr_contacto_cliente_proveedor AS contacto", "people.id", "=", "contacto.nombre")
        ->where([
          "contacto.status" => TRUE, 
          "contacto.cat_clientes" => $id_client
        ])
        ->select("contacto.id AS id_contacto","contacto.token_contacto","contacto.area_contacto","contacto.cargo_contacto","people.paterno","people.materno","people.nombre")
        ->get();

        if (!$queryContClient->isEmpty()) {
          foreach ($queryContClient as $vContCl) {
            $arrayTelefono = array();
            $arrayTelefonoDeleted = array();
            $queryPhoneCont = DB::table("sos_personas_telefonos")
            ->where(["status_telefono" => TRUE, "contacto_cliente_prov" => $vContCl->id_contacto])
            ->get();

            if (!$queryPhoneCont->isEmpty()) {
              foreach ($queryPhoneCont as $vTelCont) {
                $arrateleach = array(
                  "token_telefono" => $vTelCont->token_telefono,
                  "etiqueta" => $vTelCont->etiqueta,
                  "etiqueta_edit" => $vTelCont->etiqueta,
                  "telefono" => $JwtAuth->desencriptar($vTelCont->telefono),
                  "telefono_edit" => $JwtAuth->desencriptar($vTelCont->telefono),
                  "extension" => $vTelCont->extension != NULL && $vTelCont->extension != "" ? $JwtAuth->desencriptar($vTelCont->extension) : "---",
                  "extension_edit" => $vTelCont->extension != NULL && $vTelCont->extension != "" ? $JwtAuth->desencriptar($vTelCont->extension) : "---",
                  "preferredCountries" => [],
                  "initialValue" => "",
                  "phoneForm" => ""
                );
                $arrayTelefono[] = $arrateleach;
              }
            }

            $telefonoProvDeleted = DB::table("sos_personas_telefonos")
            ->where(["status_telefono" => FALSE, "contacto_cliente_prov" => $vContCl->id_contacto])
            ->get();

            if (count($telefonoProvDeleted) > 0) {
              foreach ($telefonoProvDeleted as $vTelPers) {
                $arrateleach = array(
                  "token_telefono" => $vTelPers->token_telefono,
                  "etiqueta" => $vTelPers->etiqueta,
                  "telefono" => $JwtAuth->desencriptar($vTelPers->telefono),
                  "extension" => $vTelPers->extension != NULL && $vTelPers->extension != "" ? $JwtAuth->desencriptar($vTelPers->extension) : "---",
                );
                $arrayTelefonoDeleted[] = $arrateleach;
              }
            }

            $arrayCorreo = array();
            $arrayCorreoDel = array();
            $queryMailCont = DB::table("sos_personas_correos")
            ->where("contacto_cliente_prov",$vContCl->id_contacto)
            ->get();

            if (!$queryMailCont->isEmpty()) {
              foreach ($queryMailCont as $vMailPers) {
                $arrateleach = array(
                  "token_correo" => $vMailPers->token_correo,
                  "correo" => $JwtAuth->desencriptar($vMailPers->correo),
                  "correo_edit" => $JwtAuth->desencriptar($vMailPers->correo)
                );
                $arrayCorreo[] = $arrateleach;
              }
            }

            $queryMailPrvD = DB::table("sos_personas_correos")
            ->where(["status_correo" => FALSE, "contacto_cliente_prov" => $vContCl->id_contacto])
            ->get();

            if (count($queryMailPrvD) > 0) {
              foreach ($queryMailPrvD as $vMailPers) {
                $arrateleach = array(
                  'token_correo' => $vMailPers->token_correo,
                  'correo' => $JwtAuth->desencriptar($vMailPers->correo),
                  'fechaDelete' => gmdate('Y-m-d H:i:s', $vMailPers->fecha_delete_correo),
                );
                $arrayCorreoDel[] = $arrateleach;
              }
            }


            $persData = array(
              "token_contacto" => $vContCl->token_contacto,
              "paterno" => $JwtAuth->desencriptar($vContCl->paterno),
              "paterno_edit" => $JwtAuth->desencriptar($vContCl->paterno),
              "materno" => $JwtAuth->desencriptar($vContCl->materno),
              "materno_edit" => $JwtAuth->desencriptar($vContCl->materno),
              "nombre" => $JwtAuth->desencriptar($vContCl->nombre),
              "nombre_edit" => $JwtAuth->desencriptar($vContCl->nombre),
              "area_contacto" => $JwtAuth->desencriptar($vContCl->area_contacto),
              "area_contacto_edit" => $JwtAuth->desencriptar($vContCl->area_contacto),
              "cargo_contacto" => $JwtAuth->desencriptar($vContCl->cargo_contacto),
              "cargo_contacto_edit" => $JwtAuth->desencriptar($vContCl->cargo_contacto),
              "ver_telefonos" => false,
              "telefonos" => $arrayTelefono,
              "telefonosDeleted" => $arrayTelefonoDeleted,
              "ver_correos" => false,
              "correos" => $arrayCorreo,
              "correosDeleted" => $arrayCorreoDel,
            );
            $personalContacto[] = $persData;
          }
        }

        $queryContDelClient = DB::table("sos_personas AS people")
        ->join("in_egr_contacto_cliente_proveedor AS contacto", "people.id", "=", "contacto.nombre")
        ->where([
          "contacto.status" => FALSE, 
          "contacto.cat_clientes" => $id_client
        ])
        ->select("contacto.id AS id_contacto","contacto.token_contacto","contacto.area_contacto","contacto.cargo_contacto","contacto.fecha_delete","people.paterno","people.materno","people.nombre")
        ->get();

        if (!$queryContDelClient->isEmpty()) {
          foreach ($queryContDelClient as $vContClDel) {
            $fecha_delete_pers = $JwtAuth->mostrarUnixAFechaMexico($vContClDel->fecha_delete);
            $clientDelete = array(
              "token_contacto" => $vContClDel->token_contacto,
              "folio" => $JwtAuth->generar($vContClDel->token_contacto),
              "nombre_completo" => $JwtAuth->desencriptar($vContClDel->paterno) . " " . $JwtAuth->desencriptar($vContClDel->materno) . " " . $JwtAuth->desencriptar($vContClDel->nombre),
              "areaemp" => $JwtAuth->desencriptar($vContClDel->areaemp),
              "cargo" => $JwtAuth->desencriptar($vContClDel->cargo),
              "fecha_delete" => $fecha_delete_pers
            );
            $personalContactoDel[] = $clientDelete;
          }
        }

        $docs_adjuntos = array();
        $selectIdEvid = DB::table("sos_documentos")
        ->where('tipo_documento','<>',"pecu")
        ->where([
          "status_documento" => TRUE,
          "cliente" => $id_client,
        ])
        ->get();

        if (!$selectIdEvid->isEmpty()) {
          foreach ($selectIdEvid as $vDoc) {
            $tipo_documento = match ($vDoc->tipo_documento) {
              'fcsf' => "Constancia de situación fiscal",
              'cuof' => "Constancia de cumplimiento de obligaciones fiscales",
              'fcnt' => "Contratos",
              'anex' => "Anexos",
              default     => "",
            };

            $url_descarga = match ($vDoc->tipo_documento) {
              'fcsf' => "https://downloads.sos-mexico.com.mx/clientes_sit_fiscal_by_token/$vDoc->token_documento",
              'cuof' => "https://downloads.sos-mexico.com.mx/clientes_opinion_cumplimiento_by_token/$vDoc->token_documento",
              'fcnt' => "https://downloads.sos-mexico.com.mx/clientes_contratos_by_token/$vDoc->token_documento",
              'anex' => "https://downloads.sos-mexico.com.mx/clientes_anexos_by_token/$vDoc->token_documento",
              default     => "",
            };

            $rowDocs = array(
              "token_documento" => $vDoc->token_documento,
              "tipo_documento" => $tipo_documento,
              "ext_doc" => $vDoc->extension_documento,
              "name_documento" => $JwtAuth->desencriptar($vDoc->nombre_documento),
              "url" => $url_descarga,//"https://downloads.sos-mexico.com.mx/clientes/" . $folio_cliente . "/" . $vDoc->token_documento,
            );
            $docs_adjuntos[] = $rowDocs;
          }
        }

        $no_cuenta_fiscales = $infoCliente->no_cuenta_fiscales != NULL && $infoCliente->no_cuenta_fiscales != '' ? $JwtAuth->desencriptar($infoCliente->no_cuenta_fiscales) : "-";

        //creditos
        $infoAsignCreditos = DB::table("in_egr_creditos")->where("cliente",$id_client)->first();

        $creditos_token = "";
        $creditos_acepta = false;
        $creditos_moneda_code = "";
        $creditos_moneda_decimales = "2";
        $creditos_limite = 0;
        $creditos_dias = "";
        $creditos_fechalimite = "";
        $creditos_comienza = "";
        $creditos_comienza_text = "---";
        $class_disabled = "---";

        if ($infoAsignCreditos) {
          $creditos_token = $infoAsignCreditos->token_creditos;
          $creditos_acepta = (bool)$infoAsignCreditos->aceptacredito;
          $creditos_moneda_code = $infoAsignCreditos->aceptacredito ? $infoAsignCreditos->moneda_code : '';
          $creditos_moneda_decimales = $infoAsignCreditos->aceptacredito ? $infoAsignCreditos->moneda_decimales : '';
          $creditos_limite = $infoAsignCreditos->aceptacredito ? $infoAsignCreditos->limite : '';
          $creditos_dias = $infoAsignCreditos->aceptacredito ? $infoAsignCreditos->dias : '';
          $creditos_fechalimite = $infoAsignCreditos->aceptacredito ? $JwtAuth->mostrarUnixAFechaMexico(time() + (86400 * $infoAsignCreditos->dias)) : '';
          $creditos_comienza = $infoAsignCreditos->aceptacredito ? $infoAsignCreditos->comienza : '';

          if ($infoAsignCreditos->aceptacredito) {
            $creditos_comienza_text = match ($infoAsignCreditos->comienza) {
              'cada.inicio.mes' => "Cada inicio de mes",
              'sistem.emite.orden.cobro' => "Se emite/envía orden de cobro",
              'seemite.facturaal.cliente' => "Se emite factura al cliente",
              'producto.sale.nuestras.bodegas' => "El producto salga de nuestras bodegas",
              'producto.entregado.bodegas.cliente' => "El producto es entregado en las bodegas del cliente",
              default     => "",
            };
          }
          $class_disabled = !$infoAsignCreditos->aceptacredito ? "disabledContentWhite" : "";
        }

        $tieneformaCobro = false;
        $formaCobroToken = "";
        $formaCobroClave = "";
        $formaCobroConcepto = "";
        $tipo_referencia_cobro = "";
        $formaCobroTipoReferenciaComplete = "";
        $formaCobroInsideClass = "";
        $clabe_interbancaria = "";
        $doc_estado_cuenta_token = "";
        $doc_estado_cuenta_nombre = "";
        $doc_estado_cuenta_extension = "";
        $doc_estado_cuenta_url = "";

        if (isset($infoCliente->forma_cobro)) {
          $tieneformaCobro = true;
          $vFCbC = DB::table("teci_forma_pago")->where("id",$infoCliente->forma_cobro)->first();
          if ($vFCbC) {
            $formaCobroToken = $vFCbC->token_formapago;
            $formaCobroClave = $vFCbC->clave;
            $formaCobroConcepto = $vFCbC->forma;
          }
          $tipo_referencia_cobro = $infoCliente->tipo_referencia_cobro;
          $formaCobroTipoReferenciaComplete = match ($infoCliente->tipo_referencia_cobro) {
            'ci' => "Clabe interbancaria",
            'co' => "Convenio",
            'lc' => "Línea de captura",
            default     => "",
          };
          $clabe_interbancaria = $infoCliente->clabe_interbancaria;
          $formaCobroInsideClass = $formaCobroToken == "RkxGMTRidG44ZWJJYVh0dUlDK1o4Zz09OjoxMjM0NTY3ODEyMzQ1Njc4" ? "transferencia" : "noneView";

          $docsEstadoCuenta = DB::table("sos_documentos")
          ->where('tipo_documento','=',"pecu")
          ->where([
            "status_documento" => TRUE,
            "cliente" => $id_client,
          ])
          ->first();
  
          if ($docsEstadoCuenta) {
            $doc_estado_cuenta_token = $docsEstadoCuenta->token_documento;
            $doc_estado_cuenta_nombre = $JwtAuth->desencriptar($docsEstadoCuenta->nombre_documento);
            $doc_estado_cuenta_extension = $docsEstadoCuenta->extension_documento;
            $doc_estado_cuenta_url = "https://downloads.sos-mexico.com.mx/clientes/" . $folio_cliente . "/" . $docsEstadoCuenta->token_documento;
          }
        }

        //echo $vCli->nacionalidad;
        if ($infoCliente->nacionalidad == 118) {
          $queryUbicaTRUE = DB::table("teci_direcciones AS dirfis")
          ->join("teci_pais AS detpais", "dirfis.pais", "detpais.id")
          ->where([
            "dirfis.status" => TRUE, 
            "dirfis.cliente" => $id_client
          ])
          ->get();
          //echo count($direccionEntregas);
          if (!$queryUbicaTRUE->isEmpty()) {
            foreach ($queryUbicaTRUE as $valUbi) {
              $dirRow = array(
                "token_direccion" => $valUbi->token_direccion,
                "tipo_direccion" => $valUbi->tipo_direccion,
                "clase" => $JwtAuth->desencriptar($valUbi->clase),
                "pais" => $valUbi->pais,
                "estado_main" => $JwtAuth->desencriptar($valUbi->estado_edit),
                "estado_edit" => $JwtAuth->desencriptar($valUbi->estado_edit),
                "municipio_main" => $JwtAuth->desencriptar($valUbi->municipio_edit),
                "municipio_edit" => $JwtAuth->desencriptar($valUbi->municipio_edit),
                "c_postal_main" => $valUbi->c_postal_edit,
                "c_postal_edit" => $valUbi->c_postal_edit,
                "colonia_main" => $JwtAuth->desencriptar($valUbi->colonia_edit),
                "colonia_edit" => $JwtAuth->desencriptar($valUbi->colonia_edit),
                "adicional" => $valUbi->adicional,
                "verDireccion" => false
              );
              $listaUbicacion[] = $dirRow;
            }
          }
        } else {
          $queryUbicaTRUE = DB::table("teci_direcciones AS dirfis")
          ->join("teci_pais AS detpais", "dirfis.pais", "detpais.id")
          ->where([
            "dirfis.status" => TRUE, 
            "dirfis.cliente" => $id_client
          ])
          ->get();

          if (count($queryUbicaTRUE) > 0) {
            foreach ($queryUbicaTRUE as $valUbi) {
              $dirRow = array(
                "token_direccion" => $valUbi->token_direccion,
                "tipo_direccion" => $valUbi->tipo_direccion,
                "clase" => $JwtAuth->desencriptar($valUbi->clase),
                "cod_postalext" => $JwtAuth->desencriptar($valUbi->cod_postalext),
                "cod_postalext_main" => $JwtAuth->desencriptar($valUbi->cod_postalext),
                "pais" => $valUbi->pais,
                "verDireccion" => false
              );
              $listaUbicacion[] = $dirRow;
            }
          }
        }

        $pfmx = "Persona física (México)";
        $pfext = "Persona física Extranjero";
        $pmmx = "Persona moral (México)";
        $pmext = "Persona moral Extranjero";
        $clasificacion = $infoCliente->nacionalidad == 118 ? "nacional" : "extranjero";
        $subClasificacionAll = $infoCliente->nacionalidad == 118 ? ($infoCliente->subClase == "PM" ? $pmmx : $pfmx) : ($infoCliente->subClase == "PM" ? $pmext : $pfext);
        $cliente_identif = $infoCliente->rfc != NULL ? $JwtAuth->desencriptar($infoCliente->rfc) : ($infoCliente->tax_id != NULL ? $JwtAuth->desencriptar($infoCliente->tax_id) : $infoCliente->rfc_generico);

        $arrayForeachClient = array(
          "token_cliente" => $infoCliente->token_cat_clientes,
          "folio_cliente" => $folio_cliente,
          "rfc_generico" => $rfc_generico,
          "nombre_cliente_header" => $nombre_cliente_header,
          "nombre_cliente" => $nombre_cliente,
          "nombre_cliente_edit" => $nombre_cliente,
          "rfc_client" => $rfc_client,
          "rfc_client_edit" => $rfc_client,
          "tax_id_client" => $tax_id_client,
          "tax_id_client_edit" => $tax_id_client,
          "clasificacion" => $clasificacion,
          "subClasificacionSimple" => $infoCliente->subClase,
          "subClasificacionAll" => $subClasificacionAll,
          "identificador" => $cliente_identif,
          "nationality" => $infoCliente->nacionalidad,
          "nombre_comercial" => $nombre_com,
          "nombre_comercial_edit" => $nombre_com,
          "sitio_web" => $sitio_web,
          "sitio_web_edit" => $sitio_web,
          "regimen_fiscal_token" => $regimen_fiscal_token,
          "regimen_fiscal_token_edit" => $regimen_fiscal_token,
          "regimen_fiscal_descripcion" => $regimen_fiscal_descripcion,
          //"rfc" => $dataResRfc,
          "token_lista_precios" => $infoCliente->token_lista_precios,
          //"lista_precios" => $infoCliente->listaPrecios,"lista_precios" => $infoCliente->nombre_lista$JwtAuth->desencriptar($infoCliente->nombre_lista),
          "tiene_contacto_registrado" => count($personalContacto) > 0 ? true : false,
          "tiene_contacto_registrado_edit" => count($personalContacto) > 0 ? true : false,
          "contacto_registrado" => $personalContacto,
          "contacto_deleted" => $personalContactoDel,
          "tiene_docs_fiscales" => $infoCliente->tiene_docs_fiscales == TRUE ? true : false,
          "tiene_docs_fiscales_edit" => $infoCliente->tiene_docs_fiscales == TRUE ? true : false,
          "docs_adjuntos" => $docs_adjuntos,
          "noCargaDocsFiscalesRazon" => $no_cuenta_fiscales,
          //"creditos" => $arregloCreditos,
          "tieneCreditoAsignado" => $creditos_token != "" ? true : false,
          "tieneCreditoAsignado_edit" => $creditos_token != "" ? true : false,
          "creditos_token_creditos" => $creditos_token,
          "creditos_acepta" => $creditos_acepta,
          "creditos_acepta_edit" => $creditos_acepta,
          "creditos_moneda_code" => $creditos_moneda_code,
          "creditos_moneda_code_edit" => $creditos_moneda_code,
          "creditos_moneda_decimales" => $creditos_moneda_decimales,
          "creditos_moneda_decimales_edit" => $creditos_moneda_decimales,
          "creditos_limite_format" => "$".number_format($creditos_limite, $creditos_moneda_decimales, '.', ',') . ' ' . $creditos_moneda_code,
          "creditos_limite" => $creditos_limite,
          "creditos_limite_edit" => $creditos_limite,
          "creditos_dias" => $creditos_dias,
          "creditos_dias_edit" => $creditos_dias,
          "creditos_fechalimite" => $creditos_fechalimite,
          "creditos_comienza" => $creditos_comienza,
          "creditos_comienza_edit" => $creditos_comienza,
          "creditos_comienza_text" => $creditos_comienza_text,
          "class_disabled" => $class_disabled,

          "forma_cobro_pref_tiene" => $tieneformaCobro,
          "forma_cobro_pref_tiene_edit" => $tieneformaCobro,
          "forma_cobro_pref_token" => $formaCobroToken,
          "forma_cobro_pref_token_edit" => $formaCobroToken,
          "forma_cobro_pref_clave" => $formaCobroClave,
          "forma_cobro_pref_concepto" => $formaCobroConcepto,
          "forma_cobro_pref_tipo_referencia" => $tipo_referencia_cobro,
          "forma_cobro_pref_tipo_referencia_edit" => $tipo_referencia_cobro,
          "forma_cobro_pref_tipo_referencia_complete" => $formaCobroTipoReferenciaComplete,
          "forma_cobro_pref_inside_class" => $formaCobroInsideClass,
          "forma_cobro_pref_clabe_interbancaria" => $clabe_interbancaria,
          "forma_cobro_pref_clabe_interbancaria_edit" => $clabe_interbancaria,
          "forma_cobro_pref_estado_cuenta_doc_token" => $doc_estado_cuenta_token,
          "forma_cobro_pref_estado_cuenta_doc_nombre" => $doc_estado_cuenta_nombre,
          "forma_cobro_pref_estado_cuenta_doc_nombre_edit" => $doc_estado_cuenta_nombre,
          "forma_cobro_pref_estado_cuenta_doc_extension" => $doc_estado_cuenta_extension,
          "forma_cobro_pref_estado_cuenta_doc_url" => $doc_estado_cuenta_url,

          "emisionFacturasConcept" => $infoCliente->emisionFacturas ? "Antes" : "Despues",
          "emisionFacturas" => (bool)$infoCliente->emisionFacturas,

          "envioArtAfterCobroConcept" => $infoCliente->envioArtAfterCobro ? "Antes" : "Despues",
          "envioArtAfterCobro" => (bool)$infoCliente->envioArtAfterCobro,
          "ubicaciones" => $listaUbicacion,
        );

        $arrayCliente[] = $arrayForeachClient;

        $dataMensaje = array(
          "datosCliente" => $arrayCliente,
          "code" => 200,
          "status" => "success"
        );
      }
    }
    return response()->json($dataMensaje, $dataMensaje['code']);
  }

  public function clienteUpdateDatosGenerales(Request $request){
    $empresa = $request->get('malchut_ctx')->malchut_hotam;
    $usuario = $request->get('user_auth')->keter_davidic;

    if (!$empresa) {
      return response()->json(['status' => 'error','message' => 'Usuario no autenticado, debe seleccionar una empresa'], 428);
    }

    if (!$usuario) {
      return response()->json(['status' => 'error','message' => 'Usuario no autenticado'], 401);
    }

    $validate = \Validator::make($request->all(),[
      'token_cliente' => 'required|string',
      'radioClient' => 'required|string',
      'subtipoClient' => 'required|string',
      'client_rfc' => 'nullable|string',
      'id_tax' => 'nullable|string',
      'nombre' => 'nullable|string',
      'nombre_comercial' => 'nullable|string',
      'sitio_web' => 'nullable|string',
      'regimen_fiscal' => 'nullable|string'
    ]);

    if ($validate->fails()) {
			$dataMensaje = array(
				'status' => 'error',
				'code' => 200,
				'message' => 'El rango de fechas es inválido'.$validate->errors(),
				'errors' => $validate->errors()
			);
    } else {
      $token_cliente = $request->input('token_cliente');
      $radioClient = $request->input('radioClient');
      $subtipoClient = $request->input('subtipoClient');
      $client_rfc = $request->input('client_rfc');
      $client_idTax = $request->input('id_tax');
      $nombreClient = $request->input('nombre');
      $nombre_comercial = $request->input('nombre_comercial');
      $sitio_web = $request->input('sitio_web');
      $regimen_fiscal = $request->input('regimen_fiscal');

      //$token_cliente = $parametrosArray["token_cliente"];
      //$client_rfc = $parametrosArray["client_rfc"];
      //$client_idTax = $parametrosArray["id_tax"];
      //$nombreClient = $parametrosArray["nombre"];
      //$nombre_comercial = $parametrosArray["nombre_comercial"];
      //$sitio_web = $parametrosArray["sitio_web"];
      //$regimen_fiscal = $parametrosArray["regimen_fiscal"];
      
      $infoCliente = ClientesModelo::join("sos_personas AS client", "ingr_catalogo_clientes.cliente", "client.id")
      ->join("teci_pais AS ps", "client.nacionalidad", "ps.id")
      ->join("main_empresas AS emp", "ingr_catalogo_clientes.administrador", "=", "emp.id")
      ->join("main_empresa_usuario AS empuser", "emp.id", "=", "empuser.empresa")
      ->join("teci_usuarios_catalogo AS users", "empuser.usuario", "=", "users.id")
      ->where([
        "ingr_catalogo_clientes.token_cat_clientes" => $token_cliente, 
        "emp.empresa_token" => $empresa, 
        "users.usuario_token" => $usuario
      ])
      ->select("ingr_catalogo_clientes.id As idCliente","ingr_catalogo_clientes.*","client.*","ps.*")
      ->first();

      if (!$infoCliente) {
        $dataMensaje = array(
          'code' => 200,
          'status' => 'error',
          'message' => 'No se encontraron clientes registrados'
        );
      } else {
        $JwtAuth = new \App\Helpers\JwtAuth();
        $selectClientCat = $infoCliente->idCliente;
        $nombre_cliente = $JwtAuth->desencriptar($infoCliente->nombre_extendido);

        $rfc_generico = strtolower($infoCliente->rfc_generico);
        $rfc_client = $infoCliente->rfc != NULL ? strtolower($JwtAuth->desencriptar($infoCliente->rfc)) : "---";
        $taxId_client = $infoCliente->tax_id != NULL ? strtolower($JwtAuth->desencriptar($infoCliente->tax_id)) : "---";

        $sql_client_rfc = $client_rfc != $rfc_client ? ($client_rfc != "" && $client_rfc != "---" ? $JwtAuth->encriptar(strtolower($client_rfc)) : NULL) : $infoCliente->rfc;
        $sql_client_idTax = $client_idTax != $taxId_client ? ($client_idTax != "" && $client_idTax != "---" ? $JwtAuth->encriptar(strtolower($client_idTax)) : NULL) : $infoCliente->tax_id;
        $sql_client_nombre = $nombreClient != $nombre_cliente ? ($nombreClient != "" ? $JwtAuth->encriptar(strtolower($nombreClient)) : NULL) : $JwtAuth->encriptar($nombre_cliente);
        $selectRegFisc = DB::table("sos_regimen_fiscal")->where("token_regimen_fiscal", $regimen_fiscal)->value("id");

        $regGenerales = DB::table("ingr_catalogo_clientes AS catklient")
        ->join("sos_personas AS client", "catklient.cliente", "client.id")
        ->where(['catklient.id' => $selectClientCat])
        ->update([
          'client.nombre_extendido' => $sql_client_nombre,
          'client.rfc' => $sql_client_rfc,
          'client.tax_id' => $sql_client_idTax,
          'client.nombre_com' => $nombre_comercial != "---" ? $JwtAuth->encriptar($nombre_comercial) : NULL,
          'client.sitio_web' => $sitio_web != "---" ? $JwtAuth->encriptar($sitio_web) : NULL,
          'catklient.regimen_fiscal' => $selectRegFisc,
        ]);

        if ($regGenerales) {
          $dataMensaje = array(
            "status" => "success",
            "code" => 200,
            "message" => "La información recibida ha sido actualizada"
          );
        } else {
          $dataMensaje = array(
            "status" => "success",
            "code" => 200,
            "message" => "La información recibida no fue actualizada, por favor intente mas tarde"
          );
        }
      }
    }
    return response()->json($dataMensaje, $dataMensaje['code']);


    $JwtAuth = new \JwtAuth();
    $jsonUser = $request->input("json");
    $parametros = json_decode($jsonUser);
    $parametrosArray = json_decode($jsonUser, true);

    if (!empty($parametros) && !empty($parametrosArray)) {
      $validate = \Validator::make($parametrosArray, [

      ]);

      if ($validate->fails()) {
        $dataMensaje = array(
          "status" => "error",
          "code" => 200,
          "message" => "La infomación que ha intantado registrar es invalida",
          "errors" => $validate->errors()
        );
      } else {
        $usuario = $JwtAuth->checkToken($parametrosArray["user_token"], true);




        $countVerifica = 0;
        $invalidName = "";

      }
    } else {
      $dataMensaje = array(
        "status" => "error",
        "code" => 200,
        "message" => "Los informacion que intenta registrar no es valida"
      );
    }
    return response()->json($dataMensaje, $dataMensaje["code"]);
  }

  public function clienteRegistraNuevoContacto(Request $request){
    $empresa = $request->get('malchut_ctx')->malchut_hotam;
    $usuario = $request->get('user_auth')->keter_davidic;

    if (!$empresa) {
      return response()->json(['status' => 'error','message' => 'Usuario no autenticado, debe seleccionar una empresa'], 428);
    }

    if (!$usuario) {
      return response()->json(['status' => 'error','message' => 'Usuario no autenticado'], 401);
    }

    $validate = \Validator::make($request->all(),[
      'token_cliente' => 'required|string',
      'paterno' => 'nullable|string',
      'materno' => 'nullable|string',
      'nombre' => 'nullable|string',
      'area_contacto' => 'nullable|string',
      'cargo_contacto' => 'nullable|string',
      'emails_contacto' => 'nullable|array',
      'telefonos_contacto' => 'nullable|array'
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
      $token_cliente = $request->input('token_cliente');
      $paterno = $request->input('paterno');
      $materno = $request->input('materno');
      $nombre = $request->input('nombre');
      $area_contacto = $request->input('area_contacto');
      $cargo_contacto = $request->input('cargo_contacto');
      $emails_contacto = $request->input('emails_contacto');
      $telefonos_contacto = $request->input('telefonos_contacto');
      
      $valida_paterno = isset($paterno) && !empty($paterno) && preg_match($JwtAuth->filtroAlfaNumerico(), $paterno);
      $valida_materno = isset($materno) && !empty($materno) && preg_match($JwtAuth->filtroAlfaNumerico(), $materno);
      $valida_nombre = isset($nombre) && !empty($nombre) && preg_match($JwtAuth->filtroAlfaNumerico(), $nombre);
      $valida_area_contacto = isset($area_contacto) && !empty($area_contacto) && preg_match($JwtAuth->filtroAlfaNumerico(), $area_contacto);
      $valida_cargo_contacto = isset($cargo_contacto) && !empty($cargo_contacto) && preg_match($JwtAuth->filtroAlfaNumerico(), $cargo_contacto);

      if ($valida_paterno && $valida_materno && $valida_nombre && $valida_area_contacto && $valida_cargo_contacto) {
        $emails_invalidos = array_filter($emails_contacto, fn($email) => !preg_match($JwtAuth->filtroAlfaNumerico(), $email));
        if (count($emails_contacto) > 0 && count($emails_invalidos) > 0) {
          $dataMensaje = array("status" => "error", "code" => 200, "message" => "Error en correo electrónico de personal de contacto");
        }
        $telefonos_invalidos = array_filter($telefonos_contacto, fn($phone) => !preg_match($JwtAuth->filtroAlfaNumerico(), $phone["etiqueta"]) || !preg_match($JwtAuth->filtroTelefonico(), $phone["telefono_complete"]));
        if (count($telefonos_contacto) > 0 && count($telefonos_invalidos) > 0) {
          $dataMensaje = array("status" => "error", "code" => 200, "message" => "Error en teléfono de personal de contacto");
        }

        $infoCliente = ClientesModelo::join("sos_personas AS perns", "ingr_catalogo_clientes.cliente", "=", "perns.id")
        ->join("main_empresas AS emp", "ingr_catalogo_clientes.administrador", "=", "emp.id")
        ->join("main_empresa_usuario AS empuser", "emp.id", "=", "empuser.empresa")
        ->join("teci_usuarios_catalogo AS users", "empuser.usuario", "=", "users.id")
        ->where([
          "ingr_catalogo_clientes.token_cat_clientes" => $token_cliente, 
          "emp.empresa_token" => $empresa, 
          "users.usuario_token" => $usuario
        ])
        ->select("ingr_catalogo_clientes.id As idCliente","ingr_catalogo_clientes.*","perns.*")
        ->first();
        //echo count($queryMainCliente);
        if ($infoCliente) {
          $selectClientCat = $infoCliente->idCliente;
          if ($infoCliente->authorized) {
            $folio_cliente = "CLI-" . $JwtAuth->generarFolio($infoCliente->folio) . (!is_null($infoCliente->post_folio) ? '-' . $infoCliente->post_folio : '');
          } else {
            $folio_cliente = "CLI-TEMP-" . $JwtAuth->generarFolio($infoCliente->temp_folio);
          }
          
          DB::beginTransaction();
          try {
            $tokenPersonaCont = Str::uuid()->toString();
            $id_nombre_contacto_persona = DB::table('sos_personas')
            ->insertGetId([
              "token_personas" => $tokenPersonaCont,
              "paterno" => $JwtAuth->encriptar($paterno),
              "materno" => $JwtAuth->encriptar($materno),
              "nombre" => $JwtAuth->encriptar($nombre)
            ]);

            if (!$id_nombre_contacto_persona) {
              $dataMensaje = array(
                "status" => "error",
                "code" => 200,
                "message" => "Error al registrar nombre del contacto."
              );
              throw new \Exception("Error al registrar nombre del contacto.");
            }
            
            $maxFolioContClient = DB::table('in_egr_contacto_cliente_proveedor')
            ->where("cat_clientes",$selectClientCat)
            ->lockForUpdate()->max('folio_contacto');
            $folioContClient = $maxFolioContClient ? $maxFolioContClient + 1 : 1;
            
            $tokenContacto = Str::uuid()->toString();
            $id_contacto_main_in_egr = DB::table('in_egr_contacto_cliente_proveedor')
            ->insertGetId([
              "token_contacto" => $tokenContacto,
              "fecha_alta_contacto" => time(),
              "folio_contacto" => $folioContClient,
              "area_contacto" => $JwtAuth->encriptar($area_contacto),
              "cargo_contacto" => $JwtAuth->encriptar($cargo_contacto),
              "nombre" => $id_nombre_contacto_persona,
              "cat_clientes" => $selectClientCat,
              "status" => TRUE,
              "fecha_delete" => NULL
            ]);

            if (!$id_contacto_main_in_egr) {
              $dataMensaje = array(
                "status" => "error",
                "code" => 200,
                "message" => "La información del nuevo personal de contacto del cliente con folio $folio_cliente no fue registrada debido a errores internos, intente nuevamente o comuniquese a soporte."
              );
              throw new \Exception("La información del nuevo personal de contacto del cliente con folio $folio_cliente no fue registrada debido a errores internos, intente nuevamente o comuniquese a soporte.");
            }
            
            if (!empty($telefonos_contacto)) {
              foreach ($telefonos_contacto as $index => $tel) {
                $tel_etiqueta = $tel["etiqueta"];
                $tel_numero = $tel['telefono_complete'];
                $contExtension = $tel['extension'] != '' ? $JwtAuth->encriptar($tel['extension']) : NULL;
                $principal = ($index === 0) ? TRUE : FALSE;
                //return response()->json(['message' => $tel["etiqueta"],'code' => 200,'status' => 'error']);
                $insert_contacto_telefonos = DB::table('sos_personas_telefonos')
                ->insert(array(
                  "token_telefono" => Str::uuid()->toString(),
                  "contacto_cliente_prov" => $id_contacto_main_in_egr,
                  //"icono" => $tel["icon"],	
                  "etiqueta" => $tel_etiqueta,
                  "cod_pais" => 52,
                  "telefono" => $JwtAuth->encriptar($tel_numero),
                  "principal" => $principal,
                  "extension" => $contExtension,
                  "status_telefono" => TRUE,
                  "fecha_delete_tel" => NULL,
                ));
                
                if (!$insert_contacto_telefonos) {
                  $dataMensaje = array(
                    "status" => "error",
                    "code" => 200,
                    "message" => "La información de teléfonos del nuevo contacto del cliente con folio $folio_cliente no fue registrada debido a errores internos, intente nuevamente o comuniquese a soporte."
                  );
                  throw new \Exception("La información de teléfonos del nuevo contacto del cliente con folio $folio_cliente no fue registrada debido a errores internos, intente nuevamente o comuniquese a soporte.");
                }
              }
            }

            if (!empty($emails_contacto)) {
              foreach ($emails_contacto as $email) {
                $contEmail = $JwtAuth->encriptar($email);
                $insert_contacto_emails = DB::table('sos_personas_correos')
                ->insert(array(
                  "token_correo" => Str::uuid()->toString(),
                  "contacto_cliente_prov" => $id_contacto_main_in_egr,
                  "correo" => $contEmail,
                  "status_correo" => TRUE,
                  "fecha_delete_correo" => NULL,
                ));
                
                if (!$insert_contacto_emails) {
                  $dataMensaje = array(
                    "status" => "error",
                    "code" => 200,
                    "message" => "La información de emails del nuevo contacto del cliente con folio $folio_cliente no fue registrada debido a errores internos, intente nuevamente o comuniquese a soporte."
                  );
                  throw new \Exception("La información de emails del nuevo contacto del cliente con folio $folio_cliente no fue registrada debido a errores internos, intente nuevamente o comuniquese a soporte.");
                }
              }
            }
            
            DB::commit();
            $dataMensaje = array("status" => "success", "code" => 200, "message" => "La información del nuevo personal de contacto del cliente con folio $folio_cliente ha sido registrada");
          } catch (\Exception $e) {
            DB::rollBack();
            //Log::error('Error en carga/conciliación CFDI: ' . $e->getMessage());
            $dataMensaje = array(
              'status' => 'error',
              'code' => 500,
              'message' => 'Error al procesar el lote en el servidor.' . $e->getMessage(),
              'line' => $e->getLine()
            );
          }
        } else {
          $dataMensaje = array("status" => "error", "code" => 200, "message" => "El cliente que busca no existe");
        }
      } else {
        $mensaje_error = "";
        if (!$valida_paterno) $mensaje_error = "Error en apellido paterno de personal de contacto";
        if (!$valida_materno) $mensaje_error = "Error en apellido materno de personal de contacto";
        if (!$valida_nombre) $mensaje_error = "Error en nombre de personal de contacto";
        if (!$valida_area_contacto) $mensaje_error = "Error en area de trabajo de personal de contacto";
        if (!$valida_cargo_contacto) $mensaje_error = "Error en cargo de trabajo de personal de contacto";
        $dataMensaje = array("status" => "error", "code" => 200, "message" => $mensaje_error);
      }
    }
    return response()->json($dataMensaje, $dataMensaje['code']);
  }

  public function clienteUpdateContactoGenerales(Request $request){
    $empresa = $request->get('malchut_ctx')->malchut_hotam;
    $usuario = $request->get('user_auth')->keter_davidic;

    if (!$empresa) {
      return response()->json(['status' => 'error','message' => 'Usuario no autenticado, debe seleccionar una empresa'], 428);
    }

    if (!$usuario) {
      return response()->json(['status' => 'error','message' => 'Usuario no autenticado'], 401);
    }

    $validate = \Validator::make($request->all(),[
      'token_cliente' => 'required|string',
      'token_contacto' => 'required|string',
      'paterno' => 'nullable|string',
      'materno' => 'nullable|string',
      'nombre' => 'nullable|string',
      'area_contacto' => 'nullable|string',
      'cargo_contacto' => 'nullable|string'
    ]);

    if ($validate->fails()) {
			$dataMensaje = array(
				'status' => 'error',
				'code' => 200,
				'message' => 'El rango de fechas es inválido',
				'errors' => $validate->errors()
			);
    } else {
      $token_cliente = $request->input('token_cliente');
      $token_contacto = $request->input('token_contacto');
      $paterno = $request->input('paterno');
      $materno = $request->input('materno');
      $nombre = $request->input('nombre');
      $area_contacto = $request->input('area_contacto');
      $cargo_contacto = $request->input('cargo_contacto');
      
      $infoCliente = ClientesModelo::join("sos_personas AS perns", "ingr_catalogo_clientes.cliente", "=", "perns.id")
      ->join("main_empresas AS emp", "ingr_catalogo_clientes.administrador", "=", "emp.id")
      ->join("main_empresa_usuario AS empuser", "emp.id", "=", "empuser.empresa")
      ->join("teci_usuarios_catalogo AS users", "empuser.usuario", "=", "users.id")
      ->where([
        "ingr_catalogo_clientes.token_cat_clientes" => $token_cliente, 
        "emp.empresa_token" => $empresa, 
        "users.usuario_token" => $usuario
      ])
      ->select("ingr_catalogo_clientes.id As idCliente","ingr_catalogo_clientes.*","perns.*")
      ->first();

      if (!$infoCliente) {
        $dataMensaje = array(
          'code' => 200,
          'status' => 'error',
          'message' => 'No se encontraron clientes registrados'
        );
      } else {
        $JwtAuth = new \App\Helpers\JwtAuth();
        $selectClientCat = $infoCliente->idCliente;
        if ($infoCliente->authorized) {
          $folio_cliente = "CLI-" . $JwtAuth->generarFolio($infoCliente->folio) . (!is_null($infoCliente->post_folio) ? '-' . $infoCliente->post_folio : '');
        } else {
          $folio_cliente = "CLI-TEMP-" . $JwtAuth->generarFolio($infoCliente->temp_folio);
        }

        $id_nombre_contacto = DB::table('in_egr_contacto_cliente_proveedor')->where(['token_contacto' => $token_contacto,"cat_clientes" => $selectClientCat])->value("nombre");

        $updateNombresContacto = DB::table("sos_personas")
        ->where("id",$id_nombre_contacto)
        ->update([
          'paterno' => $JwtAuth->encriptar($paterno),
          'materno' => $JwtAuth->encriptar($materno),
          'nombre' => $JwtAuth->encriptar($nombre)
        ]);

        $updateContactoAreaCargo = DB::table("in_egr_contacto_cliente_proveedor")
        ->where("cat_clientes",$selectClientCat)
        ->update([
          'area_contacto' => $JwtAuth->encriptar($area_contacto),
          'cargo_contacto' => $JwtAuth->encriptar($cargo_contacto),
        ]);

        if ($updateNombresContacto && $updateContactoAreaCargo) {
          $dataMensaje = array("status" => "success", "code" => 200, "message" => "La información del personal de contacto del cliente con folio $folio_cliente ha sido actualizada");
        } else {
          $dataMensaje = array("status" => "error", "code" => 200, "message" => "La información del personal de contacto del cliente con folio $folio_cliente no fue actualizada debido a errores internos, intente nuevamente o comuniquese a soporte");
        }
      }
    }
    return response()->json($dataMensaje, $dataMensaje['code']);
  }

  public function clienteUpdateContactoAddPhone(Request $request){
    $empresa = $request->get('malchut_ctx')->malchut_hotam;
    $usuario = $request->get('user_auth')->keter_davidic;

    if (!$empresa) {
      return response()->json(['status' => 'error','message' => 'Usuario no autenticado, debe seleccionar una empresa'], 428);
    }

    if (!$usuario) {
      return response()->json(['status' => 'error','message' => 'Usuario no autenticado'], 401);
    }

    $validate = \Validator::make($request->all(),[
      'token_cliente' => 'required|string',
      'token_contacto' => 'required|string',
      'etiqueta' => 'required|string',
      'numero_telefono' => 'required|string',
      'extension' => 'nullable|string'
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
      $token_cliente = $request->input('token_cliente');
      $token_contacto = $request->input('token_contacto');
      $etiqueta = $request->input('etiqueta');
      $numero_telefono = $request->input('numero_telefono');
      $extension = $request->input('extension');
      
      $infoCliente = ClientesModelo::join("sos_personas AS perns", "ingr_catalogo_clientes.cliente", "=", "perns.id")
      ->join("in_egr_contacto_cliente_proveedor AS cont", "ingr_catalogo_clientes.id", "=", "cont.cat_clientes")
      ->join("main_empresas AS emp", "ingr_catalogo_clientes.administrador", "=", "emp.id")
      ->join("main_empresa_usuario AS empuser", "emp.id", "=", "empuser.empresa")
      ->join("teci_usuarios_catalogo AS users", "empuser.usuario", "=", "users.id")
      ->where([
        "ingr_catalogo_clientes.token_cat_clientes" => $token_cliente, 
        "emp.empresa_token" => $empresa, 
        "users.usuario_token" => $usuario
      ])
      ->select("ingr_catalogo_clientes.id As idCliente","ingr_catalogo_clientes.*","perns.*")
      ->first();
      
      if (!$infoCliente) {
        $dataMensaje = array(
          'code' => 200,
          'status' => 'error',
          'message' => 'No se encontraron clientes registrados'
        );
      } else {
        $JwtAuth = new \App\Helpers\JwtAuth();
        if ($infoCliente->authorized) {
          $folio_cliente = "CLI-" . $JwtAuth->generarFolio($infoCliente->folio) . (!is_null($infoCliente->post_folio) ? '-'.$infoCliente->post_folio : '');
        } else {
          $folio_cliente = "CLI-TEMP-" . $JwtAuth->generarFolio($infoCliente->temp_folio);
        }
        
        $identClient = $infoCliente->idCliente;
        $identCont = DB::table("in_egr_contacto_cliente_proveedor")->where(["token_contacto" => $token_contacto,"cat_clientes" => $identClient])->value("id");

        //return response()->json(['message' => $personalTelefonos[$t]["etiqueta"],'code' => 200,'status' => 'error']);
        $insertContPhones = DB::table('sos_personas_telefonos')
        ->insert(array(
          "token_telefono" => Str::uuid()->toString(),
          "contacto_cliente_prov" => $identCont,
          //"icono" => $personalTelefonos[$t]["icon"],	
          "etiqueta" => $etiqueta,
          "cod_pais" => 52,
          "telefono" => $JwtAuth->encriptar($numero_telefono),
          "principal" => FALSE,
          "extension" => $extension != '' ? $JwtAuth->encriptar($extension) : NULL,
          "status_telefono" => TRUE,
          "fecha_delete_tel" => NULL,
        ));

        if ($insertContPhones) {
          $dataMensaje = array("status" => "success", "code" => 200, "message" => "La información del personal de contacto del cliente con folio $folio_cliente ha sido actualizada");
        } else {
          $dataMensaje = array("status" => "error", "code" => 200, "message" => "La información del personal de contacto del cliente con folio $folio_cliente no fue actualizada debido a errores internos, intente nuevamente o comuniquese a soporte");
        }
      }
    }
    return response()->json($dataMensaje, $dataMensaje['code']);
  }

  public function clienteUpdateContactoUpdatePhone(Request $request){
    $empresa = $request->get('malchut_ctx')->malchut_hotam;
    $usuario = $request->get('user_auth')->keter_davidic;

    if (!$empresa) {
      return response()->json(['status' => 'error','message' => 'Usuario no autenticado, debe seleccionar una empresa'], 428);
    }

    if (!$usuario) {
      return response()->json(['status' => 'error','message' => 'Usuario no autenticado'], 401);
    }

    $validate = \Validator::make($request->all(),[
      'token_cliente' => 'required|string',
      'token_contacto' => 'required|string',
      'token_telefono' => 'required|string',
      'etiqueta' => 'required|string',
      'numero_telefono' => 'required|string',
      'extension' => 'nullable|string'
    ]);

    if ($validate->fails()) {
			$dataMensaje = array(
				'status' => 'error',
				'code' => 200,
				'message' => 'El rango de fechas es inválido',
				'errors' => $validate->errors()
			);
    } else {
      $token_cliente = $request->input('token_cliente');
      $token_contacto = $request->input('token_contacto');
      $token_telefono = $request->input('token_telefono');
      $etiqueta = $request->input('etiqueta');
      $numero_telefono = $request->input('numero_telefono');
      $extension = $request->input('extension');
      
      $infoCliente = ClientesModelo::join("sos_personas AS perns", "ingr_catalogo_clientes.cliente", "=", "perns.id")
      ->join("in_egr_contacto_cliente_proveedor AS cont", "ingr_catalogo_clientes.id", "=", "cont.cat_clientes")
      ->join("main_empresas AS emp", "ingr_catalogo_clientes.administrador", "=", "emp.id")
      ->join("main_empresa_usuario AS empuser", "emp.id", "=", "empuser.empresa")
      ->join("teci_usuarios_catalogo AS users", "empuser.usuario", "=", "users.id")
      ->where([
        "ingr_catalogo_clientes.token_cat_clientes" => $token_cliente, 
        "emp.empresa_token" => $empresa, 
        "users.usuario_token" => $usuario
      ])
      ->select("ingr_catalogo_clientes.id As idCliente","ingr_catalogo_clientes.*","perns.*")
      ->first();

      if (!$infoCliente) {
        $dataMensaje = array(
          'code' => 200,
          'status' => 'error',
          'message' => 'No se encontraron clientes registrados'
        );
      } else {
        $JwtAuth = new \App\Helpers\JwtAuth();
        $id_client = $infoCliente->idCliente;
        
        if ($infoCliente->authorized) {
          $folio_cliente = "CLI-" . $JwtAuth->generarFolio($infoCliente->folio) . (!is_null($infoCliente->post_folio) ? '-'.$infoCliente->post_folio : '');
        } else {
          $folio_cliente = "CLI-TEMP-" . $JwtAuth->generarFolio($infoCliente->temp_folio);
        }
        //return response()->json(['message' => $personalTelefonos[$t]["etiqueta"],'code' => 200,'status' => 'error']);
        $updateContPhones = DB::table("sos_personas_telefonos AS tels")
        ->join("in_egr_contacto_cliente_proveedor AS cont", "tels.contacto_cliente_prov", "=", "cont.id")
        ->where(["tels.token_telefono" => $token_telefono, "cont.token_contacto" => $token_contacto, "cont.cat_clientes" => $id_client])
        ->update([
          "tels.etiqueta" => $etiqueta,
          "tels.telefono" => $JwtAuth->encriptar($numero_telefono),
          "tels.extension" => $extension != '' && $extension != '---' ? $JwtAuth->encriptar($extension) : NULL
        ]);

        if ($updateContPhones) {
          $dataMensaje = array("status" => "success", "code" => 200, "message" => "La información de teléfonos del personal de contacto del cliente con folio $folio_cliente ha sido actualizada");
        } else {
          $dataMensaje = array("status" => "error", "code" => 200, "message" => "La información de teléfonos del personal de contacto del cliente con folio $folio_cliente no fue actualizada debido a errores internos, intente nuevamente o comuniquese a soporte");
        }
      }
    }
    return response()->json($dataMensaje, $dataMensaje['code']);
  }

  public function clienteUpdateContactoDeletePhone(Request $request){
    $empresa = $request->get('malchut_ctx')->malchut_hotam;
    $usuario = $request->get('user_auth')->keter_davidic;

    if (!$empresa) {
      return response()->json(['status' => 'error','message' => 'Usuario no autenticado, debe seleccionar una empresa'], 428);
    }

    if (!$usuario) {
      return response()->json(['status' => 'error','message' => 'Usuario no autenticado'], 401);
    }

    $validate = \Validator::make($request->all(),[
      'token_cliente' => 'required|string',
      'token_contacto' => 'required|string',
      'token_telefono' => 'required|string'
    ]);

    if ($validate->fails()) {
			$dataMensaje = array(
				'status' => 'error',
				'code' => 200,
				'message' => 'El rango de fechas es inválido',
				'errors' => $validate->errors()
			);
    } else {
      $token_cliente = $request->input('token_cliente');
      $token_contacto = $request->input('token_contacto');
      $token_telefono = $request->input('token_telefono');
      
      $infoCliente = ClientesModelo::join("sos_personas AS perns", "ingr_catalogo_clientes.cliente", "=", "perns.id")
      ->join("in_egr_contacto_cliente_proveedor AS cont", "ingr_catalogo_clientes.id", "=", "cont.cat_clientes")
      ->join("main_empresas AS emp", "ingr_catalogo_clientes.administrador", "=", "emp.id")
      ->join("main_empresa_usuario AS empuser", "emp.id", "=", "empuser.empresa")
      ->join("teci_usuarios_catalogo AS users", "empuser.usuario", "=", "users.id")
      ->where([
        "ingr_catalogo_clientes.token_cat_clientes" => $token_cliente, 
        "emp.empresa_token" => $empresa, 
        "users.usuario_token" => $usuario
      ])
      ->select("ingr_catalogo_clientes.id As idCliente","ingr_catalogo_clientes.*","perns.*")
      ->first();

      if (!$infoCliente) {
        $dataMensaje = array(
          'code' => 200,
          'status' => 'error',
          'message' => 'No se encontraron clientes registrados'
        );
      } else {
        $JwtAuth = new \App\Helpers\JwtAuth();
        $id_client = $infoCliente->idCliente;
        $identContacto = DB::table("in_egr_contacto_cliente_proveedor")->where(["token_contacto" => $token_contacto,"cat_clientes" => $id_client])->value("id");
        $identTelefonos = DB::table("sos_personas_telefonos")->where("token_telefono", $token_telefono)->value("id");

        if ($infoCliente->authorized) {
          $folio_cliente = "CLI-" . $JwtAuth->generarFolio($infoCliente->folio) . (!is_null($infoCliente->post_folio) ? '-'.$infoCliente->post_folio : '');
        } else {
          $folio_cliente = "CLI-TEMP-" . $JwtAuth->generarFolio($infoCliente->temp_folio);
        }
        
        //return response()->json(['message' => $personalTelefonos[$t]["etiqueta"],'code' => 200,'status' => 'error']);
        $deleteContPhones = DB::table("sos_personas_telefonos")
        ->where(["id" => $identTelefonos,"contacto_cliente_prov" => $identContacto])
        ->delete();

        if ($deleteContPhones) {
          $dataMensaje = array("status" => "success", "code" => 200, "message" => "La información de teléfonos del personal de contacto del cliente con folio $folio_cliente ha sido eliminada");
        } else {
          $dataMensaje = array("status" => "error", "code" => 200, "message" => "La información de teléfonos del personal de contacto del cliente con folio $folio_cliente no fue eliminada debido a errores internos, intente nuevamente o comuniquese a soporte");
        }
      }
    }
    return response()->json($dataMensaje, $dataMensaje['code']);
  }

  public function clienteUpdateContactoAddEmail(Request $request){
    $empresa = $request->get('malchut_ctx')->malchut_hotam;
    $usuario = $request->get('user_auth')->keter_davidic;

    if (!$empresa) {
      return response()->json(['status' => 'error','message' => 'Usuario no autenticado, debe seleccionar una empresa'], 428);
    }

    if (!$usuario) {
      return response()->json(['status' => 'error','message' => 'Usuario no autenticado'], 401);
    }

    $validate = \Validator::make($request->all(),[
      'token_cliente' => 'required|string',
      'token_contacto' => 'required|string',
      'correo' => 'required|string'
    ]);

    if ($validate->fails()) {
			$dataMensaje = array(
				'status' => 'error',
				'code' => 200,
				'message' => 'El rango de fechas es inválido',
				'errors' => $validate->errors()
			);
    } else {
      $token_cliente = $request->input('token_cliente');
      $token_contacto = $request->input('token_contacto');
      $correo = $request->input('correo');
      
      $infoCliente = ClientesModelo::join("sos_personas AS perns", "ingr_catalogo_clientes.cliente", "=", "perns.id")
      ->join("in_egr_contacto_cliente_proveedor AS cont", "ingr_catalogo_clientes.id", "=", "cont.cat_clientes")
      ->join("main_empresas AS emp", "ingr_catalogo_clientes.administrador", "=", "emp.id")
      ->join("main_empresa_usuario AS empuser", "emp.id", "=", "empuser.empresa")
      ->join("teci_usuarios_catalogo AS users", "empuser.usuario", "=", "users.id")
      ->where([
        "ingr_catalogo_clientes.token_cat_clientes" => $token_cliente, 
        "emp.empresa_token" => $empresa, 
        "users.usuario_token" => $usuario
      ])
      ->select("ingr_catalogo_clientes.id As idCliente","ingr_catalogo_clientes.*","perns.*")
      ->first();

      if (!$infoCliente) {
        $dataMensaje = array(
          'code' => 200,
          'status' => 'error',
          'message' => 'No se encontraron clientes registrados'
        );
      } else {
        $JwtAuth = new \App\Helpers\JwtAuth();
        $identClient = $infoCliente->idCliente;
        //da_te_default_timezone_set($vCli->zona_horaria);
        if ($infoCliente->authorized) {
          $folio_cliente = "CLI-" . $JwtAuth->generarFolio($infoCliente->folio) . (!is_null($infoCliente->post_folio) ? '-'.$infoCliente->post_folio : '');
        } else {
          $folio_cliente = "CLI-TEMP-" . $JwtAuth->generarFolio($infoCliente->temp_folio);
        }

        $identCont = DB::table("in_egr_contacto_cliente_proveedor")->where(["token_contacto" => $token_contacto,"cat_clientes" => $identClient])->value("id");

        $tokenEmail = $JwtAuth->encriptarToken($identClient, $correo, $identCont);
        $insertContEmail = DB::table('sos_personas_correos')
          ->insert(array(
            "token_correo" => $tokenEmail,
            "contacto_cliente_prov" => $identCont,
            "correo" => $JwtAuth->encriptar($correo),
            "status_correo" => TRUE,
            "fecha_delete_correo" => NULL,
          ));

        if ($insertContEmail) {
          $dataMensaje = array("status" => "success", "code" => 200, "message" => "La información del personal de contacto del cliente con folio $folio_cliente ha sido actualizada");
        } else {
          $dataMensaje = array("status" => "error", "code" => 200, "message" => "La información del personal de contacto del cliente con folio $folio_cliente no fue actualizada debido a errores internos, intente nuevamente o comuniquese a soporte");
        }
      }
    }
    return response()->json($dataMensaje, $dataMensaje['code']);
  }

  public function clienteUpdateContactoUpdateEmail(Request $request){
    $empresa = $request->get('malchut_ctx')->malchut_hotam;
    $usuario = $request->get('user_auth')->keter_davidic;

    if (!$empresa) {
      return response()->json(['status' => 'error','message' => 'Usuario no autenticado, debe seleccionar una empresa'], 428);
    }

    if (!$usuario) {
      return response()->json(['status' => 'error','message' => 'Usuario no autenticado'], 401);
    }

    $validate = \Validator::make($request->all(),[
      'token_cliente' => 'required|string',
      'token_contacto' => 'required|string',
      'token_correo' => 'required|string',
      'correo' => 'required|string',
    ]);

    if ($validate->fails()) {
			$dataMensaje = array(
				'status' => 'error',
				'code' => 200,
				'message' => 'El rango de fechas es inválido',
				'errors' => $validate->errors()
			);
    } else {
      $token_cliente = $request->input('token_cliente');
      $token_contacto = $request->input('token_contacto');
      $token_correo = $request->input('token_correo');
      $correo = $request->input('correo');
      
      $infoCliente = ClientesModelo::join("sos_personas AS perns", "ingr_catalogo_clientes.cliente", "=", "perns.id")
      ->join("in_egr_contacto_cliente_proveedor AS cont", "ingr_catalogo_clientes.id", "=", "cont.cat_clientes")
      ->join("main_empresas AS emp", "ingr_catalogo_clientes.administrador", "=", "emp.id")
      ->join("main_empresa_usuario AS empuser", "emp.id", "=", "empuser.empresa")
      ->join("teci_usuarios_catalogo AS users", "empuser.usuario", "=", "users.id")
      ->where([
        "ingr_catalogo_clientes.token_cat_clientes" => $token_cliente, 
        "emp.empresa_token" => $empresa, 
        "users.usuario_token" => $usuario
      ])
      ->select("ingr_catalogo_clientes.id As idCliente","ingr_catalogo_clientes.*","perns.*")
      ->first();
      
      if (!$infoCliente) {
        $dataMensaje = array(
          'code' => 200,
          'status' => 'error',
          'message' => 'No se encontraron clientes registrados'
        );
      } else {
        $JwtAuth = new \App\Helpers\JwtAuth();
        $id_client = $infoCliente->idCliente;
        
        if ($infoCliente->authorized) {
          $folio_cliente = "CLI-" . $JwtAuth->generarFolio($infoCliente->folio) . (!is_null($infoCliente->post_folio) ? '-'.$infoCliente->post_folio : '');
        } else {
          $folio_cliente = "CLI-TEMP-" . $JwtAuth->generarFolio($infoCliente->temp_folio);
        }

        $idContacto = DB::table("in_egr_contacto_cliente_proveedor")->where(["token_contacto" => $token_contacto, "cat_clientes" => $id_client])->value("id");

        $updateContEmail = DB::table("sos_personas_correos")
        ->where(["token_correo" => $token_correo, "contacto_cliente_prov" => $idContacto])
        ->update([
          'correo'  => $JwtAuth->encriptar($correo)
        ]);

        if ($updateContEmail) {
          $dataMensaje = array("status" => "success", "code" => 200, "message" => "La información del personal de contacto del cliente con folio $folio_cliente ha sido actualizada");
        } else {
          $dataMensaje = array("status" => "error", "code" => 200, "message" => "La información del personal de contacto del cliente con folio $folio_cliente no fue actualizada debido a errores internos, intente nuevamente o comuniquese a soporte");
        }
      }
    }
    return response()->json($dataMensaje, $dataMensaje['code']);
  }

  public function clienteUpdateContactoDeleteEmail(Request $request){
    $empresa = $request->get('malchut_ctx')->malchut_hotam;
    $usuario = $request->get('user_auth')->keter_davidic;

    if (!$empresa) {
      return response()->json(['status' => 'error','message' => 'Usuario no autenticado, debe seleccionar una empresa'], 428);
    }

    if (!$usuario) {
      return response()->json(['status' => 'error','message' => 'Usuario no autenticado'], 401);
    }

    $validate = \Validator::make($request->all(),[
      'token_cliente' => 'required|string',
      'token_contacto' => 'required|string',
      'token_correo' => 'required|string',
    ]);

    if ($validate->fails()) {
			$dataMensaje = array(
				'status' => 'error',
				'code' => 200,
				'message' => 'El rango de fechas es inválido',
				'errors' => $validate->errors()
			);
    } else {
      $token_cliente = $request->input('token_cliente');
      $token_contacto = $request->input('token_contacto');
      $token_correo = $request->input('token_correo');
      
      $infoCliente = ClientesModelo::join("sos_personas AS perns", "ingr_catalogo_clientes.cliente", "=", "perns.id")
      ->join("in_egr_contacto_cliente_proveedor AS cont", "ingr_catalogo_clientes.id", "=", "cont.cat_clientes")
      ->join("main_empresas AS emp", "ingr_catalogo_clientes.administrador", "=", "emp.id")
      ->join("main_empresa_usuario AS empuser", "emp.id", "=", "empuser.empresa")
      ->join("teci_usuarios_catalogo AS users", "empuser.usuario", "=", "users.id")
      ->where([
        "ingr_catalogo_clientes.token_cat_clientes" => $token_cliente, 
        "emp.empresa_token" => $empresa, 
        "users.usuario_token" => $usuario
      ])
      ->select("ingr_catalogo_clientes.id As idCliente","ingr_catalogo_clientes.*","perns.*")
      ->first();

      if (!$infoCliente) {
        $dataMensaje = array(
          'code' => 200,
          'status' => 'error',
          'message' => 'No se encontraron clientes registrados'
        );
      } else {
        $JwtAuth = new \App\Helpers\JwtAuth();
        $id_client = $infoCliente->idCliente;

        if ($infoCliente->authorized) {
          $folio_cliente = "CLI-" . $JwtAuth->generarFolio($infoCliente->folio) . (!is_null($infoCliente->post_folio) ? '-'.$infoCliente->post_folio : '');
        } else {
          $folio_cliente = "CLI-TEMP-" . $JwtAuth->generarFolio($infoCliente->temp_folio);
        }

        $identContacto = DB::table("in_egr_contacto_cliente_proveedor")->where(["token_contacto" => $token_contacto, "cat_clientes" => $id_client])->value("id");

        $deleteContEmail = DB::table("sos_personas_correos")
        ->where([
          "token_correo" => $token_correo, 
          "contacto_cliente_prov" => $identContacto
        ])
        ->delete();

        if ($deleteContEmail) {
          $dataMensaje = array("status" => "success", "code" => 200, "message" => "La información de correos del personal de contacto del cliente con folio $folio_cliente ha sido eliminada");
        } else {
          $dataMensaje = array("status" => "error", "code" => 200, "message" => "La información de correos del personal de contacto del cliente con folio $folio_cliente no fue eliminada debido a errores internos, intente nuevamente o comuniquese a soporte");
        }
      }
    }
    return response()->json($dataMensaje, $dataMensaje['code']);
  }

  public function clienteUpdateDocFiscalesSituacionFiscal(Request $request){
    $empresa = $request->get('malchut_ctx')->malchut_hotam;
    $usuario = $request->get('user_auth')->keter_davidic;

    if (!$empresa) {
      return response()->json(['status' => 'error','message' => 'Usuario no autenticado, debe seleccionar una empresa'], 428);
    }

    if (!$usuario) {
      return response()->json(['status' => 'error','message' => 'Usuario no autenticado'], 401);
    }

    $validate = \Validator::make($request->all(),[
      'token_cliente' => 'required|string'
    ]);

    if ($validate->fails()) {
			$dataMensaje = array(
				'status' => 'error',
				'code' => 200,
				'message' => 'El rango de fechas es inválido'.$validate->errors(),
				'errors' => $validate->errors()
			);
    } else {
      $token_cliente = $request->input('token_cliente');
      
      $infoCliente = ClientesModelo::join("sos_personas AS perns", "ingr_catalogo_clientes.cliente", "=", "perns.id")
      ->join("in_egr_contacto_cliente_proveedor AS cont", "ingr_catalogo_clientes.id", "=", "cont.cat_clientes")
      ->join("main_empresas AS emp", "ingr_catalogo_clientes.administrador", "=", "emp.id")
      ->join("main_empresa_usuario AS empuser", "emp.id", "=", "empuser.empresa")
      ->join("teci_usuarios_catalogo AS users", "empuser.usuario", "=", "users.id")
      ->where([
        "ingr_catalogo_clientes.token_cat_clientes" => $token_cliente, 
        "emp.empresa_token" => $empresa, 
        "users.usuario_token" => $usuario
      ])
      ->select("ingr_catalogo_clientes.id As idCliente","ingr_catalogo_clientes.*","perns.*","emp.root_tkn")
      ->first();

      if (!$infoCliente) {
        $dataMensaje = array(
          'code' => 200,
          'status' => 'error',
          'message' => 'No se encontraron clientes registrados'
        );
      } else {
        $JwtAuth = new \App\Helpers\JwtAuth();
        $id_client = $infoCliente->idCliente;
        $fechaAlta = $infoCliente->fechaAlta;
        
        if ($infoCliente->authorized) {
          $folio_cliente = "CLI-" . $JwtAuth->generarFolio($infoCliente->folio) . (!is_null($infoCliente->post_folio) ? '-'.$infoCliente->post_folio : '');
        } else {
          $folio_cliente = "CLI-TEMP-" . $JwtAuth->generarFolio($infoCliente->temp_folio);
        }
        
        $filepath = $infoCliente->root_tkn . "/0001-cpc/catalogos/clientes/$folio_cliente-$fechaAlta/";
        //return response()->json(["message" => "prueba27","code" => 200,"status" => "error"]);
        if (!file_exists(storage_path("/root/" . $filepath))) {
          Storage::disk("root")->makeDirectory($filepath, 0777, true, true);
        }

        if ($request->hasFile('docSituacionFiscal') && $request->file('docSituacionFiscal')->isValid()) {
          //$select_folio_doc = DB::select("SELECT COUNT(id)+1 AS folio FROM sos_documentos WHERE folio_modulo LIKE '%CLIENT-EVID%'");
          DB::table("sos_documentos")->where([
            'tipo_documento' => 'fcsf',
            'cliente' => $id_client
          ])
          ->update([
            'status_documento' => FALSE,
          ]);

          $docSituacionFiscalFile = $request->file('docSituacionFiscal');
          $nameEstadoCuenta = $fechaAlta . '-' . $docSituacionFiscalFile->getClientOriginalName();
          $typeEstadoCuenta = $JwtAuth->getExtensionDoc($docSituacionFiscalFile->getClientMimeType());

          $tkn_doc_est_cuenta = Str::uuid()->toString();
          $JwtAuth->registraDocsCliente($id_client, $tkn_doc_est_cuenta, "fcsf", $nameEstadoCuenta, $typeEstadoCuenta);
          Storage::putFileAs("/public/root/" . $filepath, $docSituacionFiscalFile, $nameEstadoCuenta);
          $dataMensaje = array("status" => "success", "code" => 200, "message" => "La constancia de situación fiscal del cliente con folio $folio_cliente ha sido actualizada");
        }
      }
    }
    return response()->json($dataMensaje, $dataMensaje['code']);
  }

  public function clienteUpdateDocFiscalesCumplimientoObFiscales(Request $request){
    $empresa = $request->get('malchut_ctx')->malchut_hotam;
    $usuario = $request->get('user_auth')->keter_davidic;

    if (!$empresa) {
      return response()->json(['status' => 'error','message' => 'Usuario no autenticado, debe seleccionar una empresa'], 428);
    }

    if (!$usuario) {
      return response()->json(['status' => 'error','message' => 'Usuario no autenticado'], 401);
    }

    $validate = \Validator::make($request->all(),[
      'token_cliente' => 'required|string'
    ]);

    if ($validate->fails()) {
			$dataMensaje = array(
				'status' => 'error',
				'code' => 200,
				'message' => 'El rango de fechas es inválido'.$validate->errors(),
				'errors' => $validate->errors()
			);
    } else {
      $token_cliente = $request->input('token_cliente');
      
      $infoCliente = ClientesModelo::join("sos_personas AS perns", "ingr_catalogo_clientes.cliente", "=", "perns.id")
      ->join("in_egr_contacto_cliente_proveedor AS cont", "ingr_catalogo_clientes.id", "=", "cont.cat_clientes")
      ->join("main_empresas AS emp", "ingr_catalogo_clientes.administrador", "=", "emp.id")
      ->join("main_empresa_usuario AS empuser", "emp.id", "=", "empuser.empresa")
      ->join("teci_usuarios_catalogo AS users", "empuser.usuario", "=", "users.id")
      ->where([
        "ingr_catalogo_clientes.token_cat_clientes" => $token_cliente, 
        "emp.empresa_token" => $empresa, 
        "users.usuario_token" => $usuario
      ])
      ->select("ingr_catalogo_clientes.id As idCliente","ingr_catalogo_clientes.*","perns.*","emp.root_tkn")
      ->first();

      if (!$infoCliente) {
        $dataMensaje = array(
          'code' => 200,
          'status' => 'error',
          'message' => 'No se encontraron clientes registrados'
        );
      } else {
        $JwtAuth = new \App\Helpers\JwtAuth();
        $id_client = $infoCliente->idCliente;
        $fechaAlta = $infoCliente->fechaAlta;
        
        if ($infoCliente->authorized) {
          $folio_cliente = "CLI-" . $JwtAuth->generarFolio($infoCliente->folio) . (!is_null($infoCliente->post_folio) ? '-'.$infoCliente->post_folio : '');
        } else {
          $folio_cliente = "CLI-TEMP-" . $JwtAuth->generarFolio($infoCliente->temp_folio);
        }
        
        $filepath = $infoCliente->root_tkn . "/0001-cpc/catalogos/clientes/$folio_cliente-$fechaAlta/";
        //return response()->json(["message" => "prueba27","code" => 200,"status" => "error"]);
        if (!file_exists(storage_path("/root/" . $filepath))) {
          Storage::disk("root")->makeDirectory($filepath, 0777, true, true);
        }

        if ($request->hasFile('docCumplimientoObFiscales') && $request->file('docCumplimientoObFiscales')->isValid()) {
          //$select_folio_doc = DB::select("SELECT COUNT(id)+1 AS folio FROM sos_documentos WHERE folio_modulo LIKE '%CLIENT-EVID%'");
          DB::table("sos_documentos")->where([
            'tipo_documento' => 'cuof',
            'cliente' => $id_client
          ])
          ->update([
            'status_documento' => FALSE,
          ]);

          $docCumplimientoObFiscalesFile = $request->file('docCumplimientoObFiscales');
          $nameEstadoCuenta = $fechaAlta . '-' . $docCumplimientoObFiscalesFile->getClientOriginalName();
          $typeEstadoCuenta = $JwtAuth->getExtensionDoc($docCumplimientoObFiscalesFile->getClientMimeType());

          $tkn_doc_est_cuenta = Str::uuid()->toString();
          $JwtAuth->registraDocsCliente($id_client, $tkn_doc_est_cuenta, "cuof", $nameEstadoCuenta, $typeEstadoCuenta);
          Storage::putFileAs("/public/root/" . $filepath, $docCumplimientoObFiscalesFile, $nameEstadoCuenta);
          $dataMensaje = array("status" => "success", "code" => 200, "message" => "La constancia de situación fiscal del cliente con folio $folio_cliente ha sido actualizada");
        }
      }
    }
    return response()->json($dataMensaje, $dataMensaje['code']);
  }

  public function clienteUpdateDocFiscalesContratos(Request $request){
    $empresa = $request->get('malchut_ctx')->malchut_hotam;
    $usuario = $request->get('user_auth')->keter_davidic;

    if (!$empresa) {
      return response()->json(['status' => 'error','message' => 'Usuario no autenticado, debe seleccionar una empresa'], 428);
    }

    if (!$usuario) {
      return response()->json(['status' => 'error','message' => 'Usuario no autenticado'], 401);
    }

    $validate = \Validator::make($request->all(),[
      'token_cliente' => 'required|string'
    ]);

    if ($validate->fails()) {
			$dataMensaje = array(
				'status' => 'error',
				'code' => 200,
				'message' => 'El rango de fechas es inválido'.$validate->errors(),
				'errors' => $validate->errors()
			);
    } else {
      $token_cliente = $request->input('token_cliente');
      
      $infoCliente = ClientesModelo::join("sos_personas AS perns", "ingr_catalogo_clientes.cliente", "=", "perns.id")
      ->join("in_egr_contacto_cliente_proveedor AS cont", "ingr_catalogo_clientes.id", "=", "cont.cat_clientes")
      ->join("main_empresas AS emp", "ingr_catalogo_clientes.administrador", "=", "emp.id")
      ->join("main_empresa_usuario AS empuser", "emp.id", "=", "empuser.empresa")
      ->join("teci_usuarios_catalogo AS users", "empuser.usuario", "=", "users.id")
      ->where([
        "ingr_catalogo_clientes.token_cat_clientes" => $token_cliente, 
        "emp.empresa_token" => $empresa, 
        "users.usuario_token" => $usuario
      ])
      ->select("ingr_catalogo_clientes.id As idCliente","ingr_catalogo_clientes.*","perns.*","emp.root_tkn")
      ->first();

      if (!$infoCliente) {
        $dataMensaje = array(
          'code' => 200,
          'status' => 'error',
          'message' => 'No se encontraron clientes registrados'
        );
      } else {
        $JwtAuth = new \App\Helpers\JwtAuth();
        $id_client = $infoCliente->idCliente;
        $fechaAlta = $infoCliente->fechaAlta;
        
        if ($infoCliente->authorized) {
          $folio_cliente = "CLI-" . $JwtAuth->generarFolio($infoCliente->folio) . (!is_null($infoCliente->post_folio) ? '-'.$infoCliente->post_folio : '');
        } else {
          $folio_cliente = "CLI-TEMP-" . $JwtAuth->generarFolio($infoCliente->temp_folio);
        }
        
        $filepath = $infoCliente->root_tkn . "/0001-cpc/catalogos/clientes/$folio_cliente-$fechaAlta/";
        //return response()->json(["message" => "prueba27","code" => 200,"status" => "error"]);
        if (!file_exists(storage_path("/root/" . $filepath))) {
          Storage::disk("root")->makeDirectory($filepath, 0777, true, true);
        }

        if ($request->hasFile('docContratos') && $request->file('docContratos')->isValid()) {
          //$select_folio_doc = DB::select("SELECT COUNT(id)+1 AS folio FROM sos_documentos WHERE folio_modulo LIKE '%CLIENT-EVID%'");
          DB::table("sos_documentos")->where([
            'tipo_documento' => 'fcnt',
            'cliente' => $id_client
          ])
          ->update([
            'status_documento' => FALSE,
          ]);

          $docContratosFile = $request->file('docContratos');
          $nameEstadoCuenta = $fechaAlta . '-' . $docContratosFile->getClientOriginalName();
          $typeEstadoCuenta = $JwtAuth->getExtensionDoc($docContratosFile->getClientMimeType());

          $tkn_doc_est_cuenta = Str::uuid()->toString();
          $JwtAuth->registraDocsCliente($id_client, $tkn_doc_est_cuenta, "fcnt", $nameEstadoCuenta, $typeEstadoCuenta);
          Storage::putFileAs("/public/root/" . $filepath, $docContratosFile, $nameEstadoCuenta);
          $dataMensaje = array("status" => "success", "code" => 200, "message" => "La constancia de situación fiscal del cliente con folio $folio_cliente ha sido actualizada");
        }
      }
    }
    return response()->json($dataMensaje, $dataMensaje['code']);
  }

  public function clienteUpdateCreditosUpdate(Request $request){
    $empresa = $request->get('malchut_ctx')->malchut_hotam;
    $usuario = $request->get('user_auth')->keter_davidic;

    if (!$empresa) {
      return response()->json(['status' => 'error','message' => 'Usuario no autenticado, debe seleccionar una empresa'], 428);
    }

    if (!$usuario) {
      return response()->json(['status' => 'error','message' => 'Usuario no autenticado'], 401);
    }

    $validate = \Validator::make($request->all(),[
      'token_cliente' => 'required|string',
      'token_creditos' => 'required|string',
      'data_moneda_code' => 'required|string',
      'data_moneda_decimales' => 'required|string',
      'txtlimiteCredito' => 'required|string',
      'txtdiasCobroCredit' => 'required|string',
      'selectComienzaCobroClient' => 'required|string',
    ]);

    if ($validate->fails()) {
			$dataMensaje = array(
				'status' => 'error',
				'code' => 200,
				'message' => 'El rango de fechas es inválido',
				'errors' => $validate->errors()
			);
    } else {
      $token_cliente = $request->input('token_cliente');
      $token_creditos = $request->input('token_creditos');
      $data_moneda_code = $request->input('data_moneda_code');
      $data_moneda_decimales = $request->input('data_moneda_decimales');
      $txtlimiteCredito = $request->input('txtlimiteCredito');
      $txtdiasCobroCredit = $request->input('txtdiasCobroCredit');
      $selectComienzaCobroClient = $request->input('selectComienzaCobroClient');
      
      $infoCliente = ClientesModelo::join("main_empresas AS emp", "ingr_catalogo_clientes.administrador", "=", "emp.id")
      ->join("main_empresa_usuario AS empuser", "emp.id", "=", "empuser.empresa")
      ->join("teci_usuarios_catalogo AS users", "empuser.usuario", "=", "users.id")
      ->where([
        "ingr_catalogo_clientes.token_cat_clientes" => $token_cliente, 
        "emp.empresa_token" => $empresa, 
        "users.usuario_token" => $usuario
      ])
      ->select("ingr_catalogo_clientes.id As idCliente","ingr_catalogo_clientes.*")
      ->first();

      if (!$infoCliente) {
        $dataMensaje = array(
          'code' => 200,
          'status' => 'error',
          'message' => 'No se encontraron clientes registrados'
        );
      } else {
        $JwtAuth = new \App\Helpers\JwtAuth();
        $id_client = $infoCliente->idCliente;
        
        if ($infoCliente->authorized) {
          $folio_cliente = "CLI-" . $JwtAuth->generarFolio($infoCliente->folio) . (!is_null($infoCliente->post_folio) ? '-'.$infoCliente->post_folio : '');
        } else {
          $folio_cliente = "CLI-TEMP-" . $JwtAuth->generarFolio($infoCliente->temp_folio);
        }

        $aceptacredito = $data_moneda_code != '' && $data_moneda_decimales != '' && $txtlimiteCredito != '' && $txtdiasCobroCredit != '' && $selectComienzaCobroClient ? true : false;

        $updateCredClient = DB::table("in_egr_creditos")
        ->where(["token_creditos" => $token_creditos, "cliente" => $id_client])
        ->limit(1)->update(
          array(
            "aceptacredito" => $aceptacredito,
            "moneda_code" => $data_moneda_code,
            "moneda_decimales" => $data_moneda_decimales,
            "limite" => $txtlimiteCredito,
            "dias" => $txtdiasCobroCredit,
            "comienza" => $selectComienzaCobroClient,
          )
        );

        if ($updateCredClient) {
          $dataMensaje = array("status" => "success", "code" => 200, "message" => "La información de créditos del cliente con folio $folio_cliente ha sido actualizada");
        } else {
          $dataMensaje = array("status" => "error", "code" => 200, "message" => "La información de créditos del cliente con folio $folio_cliente no fue actualizada debido a errores internos, intente nuevamente o comuniquese a soporte");
        }
      }
    }
    return response()->json($dataMensaje, $dataMensaje['code']);
  }

  public function clienteUpdateCreditosDelete(Request $request){
    $empresa = $request->get('malchut_ctx')->malchut_hotam;
    $usuario = $request->get('user_auth')->keter_davidic;

    if (!$empresa) {
      return response()->json(['status' => 'error','message' => 'Usuario no autenticado, debe seleccionar una empresa'], 428);
    }

    if (!$usuario) {
      return response()->json(['status' => 'error','message' => 'Usuario no autenticado'], 401);
    }

    $validate = \Validator::make($request->all(),[
      'token_cliente' => 'required|string',
      'token_creditos' => 'required|string',
    ]);

    if ($validate->fails()) {
			$dataMensaje = array(
				'status' => 'error',
				'code' => 200,
				'message' => 'El rango de fechas es inválido',
				'errors' => $validate->errors()
			);
    } else {
      $token_cliente = $request->input('token_cliente');
      $token_creditos = $request->input('token_creditos');
      
      $infoCliente = ClientesModelo::join("sos_personas AS perns", "ingr_catalogo_clientes.cliente", "=", "perns.id")
      ->join("in_egr_contacto_cliente_proveedor AS cont", "ingr_catalogo_clientes.id", "=", "cont.cat_clientes")
      ->join("main_empresas AS emp", "ingr_catalogo_clientes.administrador", "=", "emp.id")
      ->join("main_empresa_usuario AS empuser", "emp.id", "=", "empuser.empresa")
      ->join("teci_usuarios_catalogo AS users", "empuser.usuario", "=", "users.id")
      ->where([
        "ingr_catalogo_clientes.token_cat_clientes" => $token_cliente, 
        "emp.empresa_token" => $empresa, 
        "users.usuario_token" => $usuario
      ])
      ->select("ingr_catalogo_clientes.id As idCliente","ingr_catalogo_clientes.*","perns.*")
      ->first();

      if (!$infoCliente) {
        $dataMensaje = array(
          'code' => 200,
          'status' => 'error',
          'message' => 'No se encontraron clientes registrados'
        );
      } else {
        $JwtAuth = new \App\Helpers\JwtAuth();
        $id_client = $infoCliente->idCliente;
        
        if ($infoCliente->authorized) {
          $folio_cliente = "CLI-" . $JwtAuth->generarFolio($infoCliente->folio) . (!is_null($infoCliente->post_folio) ? '-'.$infoCliente->post_folio : '');
        } else {
          $folio_cliente = "CLI-TEMP-" . $JwtAuth->generarFolio($infoCliente->temp_folio);
        }

        $updateCredClient = DB::table("in_egr_creditos AS cred")
        ->where(["token_creditos" => $token_creditos, "cliente" => $id_client])
        ->limit(1)->delete();

        if ($updateCredClient) {
          $dataMensaje = array("status" => "success", "code" => 200, "message" => "La información de créditos del cliente con folio $folio_cliente ha sido eliminada");
        } else {
          $dataMensaje = array("status" => "error", "code" => 200, "message" => "La información de créditos del cliente con folio $folio_cliente no fue eliminada debido a errores internos, intente nuevamente o comuniquese a soporte");
        }
      }
    }
    return response()->json($dataMensaje, $dataMensaje['code']);
  }

  public function clienteUpdateFormaCobroUpdate(Request $request){
    $empresa = $request->get('malchut_ctx')->malchut_hotam;
    $usuario = $request->get('user_auth')->keter_davidic;

    if (!$empresa) {
      return response()->json(['status' => 'error','message' => 'Usuario no autenticado, debe seleccionar una empresa'], 428);
    }

    if (!$usuario) {
      return response()->json(['status' => 'error','message' => 'Usuario no autenticado'], 401);
    }

    $validate = \Validator::make($request->all(),[
      'token_cliente' => 'required|string',
      'tiene_forma_cobro' => 'required|string',
      'formaCobroAltaClient' => 'required|string',
      'tipoReferenciaCobro' => 'required|string',
      'clabeInterbancariaBanco' => 'required|string'
    ]);

    if ($validate->fails()) {
			$dataMensaje = array(
				'status' => 'error',
				'code' => 200,
				'message' => 'El rango de fechas es inválido'.$validate->errors(),
				'errors' => $validate->errors()
			);
    } else {
      $token_cliente = $request->input('token_cliente');
      $tiene_forma_cobro = $request->input('tiene_forma_cobro');
      $formaCobroAltaClient = $request->input('formaCobroAltaClient');
      $tipoReferenciaCobro = $request->input('tipoReferenciaCobro');
      $clabeInterbancariaBanco = $request->input('clabeInterbancariaBanco');
      
      $infoCliente = ClientesModelo::join("sos_personas AS perns", "ingr_catalogo_clientes.cliente", "=", "perns.id")
      ->join("in_egr_contacto_cliente_proveedor AS cont", "ingr_catalogo_clientes.id", "=", "cont.cat_clientes")
      ->join("main_empresas AS emp", "ingr_catalogo_clientes.administrador", "=", "emp.id")
      ->join("main_empresa_usuario AS empuser", "emp.id", "=", "empuser.empresa")
      ->join("teci_usuarios_catalogo AS users", "empuser.usuario", "=", "users.id")
      ->where([
        "ingr_catalogo_clientes.token_cat_clientes" => $token_cliente, 
        "emp.empresa_token" => $empresa, 
        "users.usuario_token" => $usuario
      ])
      ->select("ingr_catalogo_clientes.id As idCliente","ingr_catalogo_clientes.*","perns.*","emp.root_tkn")
      ->first();

      if (!$infoCliente) {
        $dataMensaje = array(
          'code' => 200,
          'status' => 'error',
          'message' => 'No se encontraron clientes registrados'
        );
      } else {
        $JwtAuth = new \App\Helpers\JwtAuth();
        $id_client = $infoCliente->idCliente;
        $fechaAlta = $infoCliente->fechaAlta;
        
        if ($infoCliente->authorized) {
          $folio_cliente = "CLI-" . $JwtAuth->generarFolio($infoCliente->folio) . (!is_null($infoCliente->post_folio) ? '-'.$infoCliente->post_folio : '');
        } else {
          $folio_cliente = "CLI-TEMP-" . $JwtAuth->generarFolio($infoCliente->temp_folio);
        }

        $selectFCobro = $tiene_forma_cobro == 'true' ? DB::table("teci_forma_pago")->where("token_formapago", $formaCobroAltaClient)->value("id") : NULL;
        $tipo_referencia_cobro = $tiene_forma_cobro == 'true' ? $tipoReferenciaCobro : NULL;
        $clabe_interbancaria = $tiene_forma_cobro == 'true' ? $clabeInterbancariaBanco : NULL;
        $updateFCobroClient = DB::table("ingr_catalogo_clientes")->where('id',$id_client)
        ->update([
          'forma_cobro' => $selectFCobro,
          'tipo_referencia_cobro' => $tipo_referencia_cobro,
          'clabe_interbancaria' => $clabe_interbancaria,
        ]);
        
        $filepath = $infoCliente->root_tkn . "/0001-cpc/catalogos/clientes/$folio_cliente-$fechaAlta/";
        //return response()->json(["message" => "prueba27","code" => 200,"status" => "error"]);
        if (!file_exists(storage_path("/root/" . $filepath))) {
          Storage::disk("root")->makeDirectory($filepath, 0777, true, true);
        }

        if ($request->hasFile('docEstadoCuenta') && $request->file('docEstadoCuenta')->isValid()) {
          //$select_folio_doc = DB::select("SELECT COUNT(id)+1 AS folio FROM sos_documentos WHERE folio_modulo LIKE '%CLIENT-EVID%'");
          DB::table("sos_documentos")->where([
            'tipo_documento' => 'pecu',
            'cliente' => $id_client
          ])
          ->update([
            'status_documento' => FALSE,
          ]);

          $docEstadoCuentaFile = $request->file('docEstadoCuenta');
          $nameEstadoCuenta = $fechaAlta . '-' . $docEstadoCuentaFile->getClientOriginalName();
          $typeEstadoCuenta = $JwtAuth->getExtensionDoc($docEstadoCuentaFile->getClientMimeType());

          $tkn_doc_est_cuenta = Str::uuid()->toString();
          $JwtAuth->registraDocsCliente($id_client, $tkn_doc_est_cuenta, "pecu", $nameEstadoCuenta, $typeEstadoCuenta);
          Storage::putFileAs("/public/root/" . $filepath, $docEstadoCuentaFile, $nameEstadoCuenta);
        }

        if ($updateFCobroClient) {
          $dataMensaje = array("status" => "success", "code" => 200, "message" => "La información de forma de cobro del cliente con folio $folio_cliente ha sido actualizada");
        } else {
          $dataMensaje = array("status" => "error", "code" => 200, "message" => "La información de forma de cobro del cliente con folio $folio_cliente no fue actualizada debido a errores internos, intente nuevamente o comuniquese a soporte");
        }
      }
    }
    return response()->json($dataMensaje, $dataMensaje['code']);
  }

  public function clienteUpdateHabilitaEmitirFactAntesCobro(Request $request){
    $empresa = $request->get('malchut_ctx')->malchut_hotam;
    $usuario = $request->get('user_auth')->keter_davidic;

    if (!$empresa) {
      return response()->json(['status' => 'error','message' => 'Usuario no autenticado, debe seleccionar una empresa'], 428);
    }

    if (!$usuario) {
      return response()->json(['status' => 'error','message' => 'Usuario no autenticado'], 401);
    }

    $validate = \Validator::make($request->all(),[
      'token_cat_clientes' => 'required|string'
    ]);

    if ($validate->fails()) {
			$dataMensaje = array(
				'status' => 'error',
				'code' => 200,
				'message' => 'El rango de fechas es inválido',
				'errors' => $validate->errors()
			);
    } else {
      $token_cat_clientes = $request->input('token_cat_clientes');
      
      $infoCliente = ClientesModelo::join("main_empresas AS emp", "ingr_catalogo_clientes.administrador", "=", "emp.id")
      ->join("main_empresa_usuario AS empuser", "emp.id", "=", "empuser.empresa")
      ->join("teci_usuarios_catalogo AS users", "empuser.usuario", "=", "users.id")
      ->where([
        "ingr_catalogo_clientes.token_cat_clientes" => $token_cat_clientes, 
        "emp.empresa_token" => $empresa, 
        "users.usuario_token" => $usuario
      ])
      ->select("ingr_catalogo_clientes.id As idCliente","ingr_catalogo_clientes.*")
      ->first();

      if (!$infoCliente) {
        $dataMensaje = array(
          'code' => 200,
          'status' => 'error',
          'message' => 'No se encontraron clientes registrados'
        );
      } else {
        $JwtAuth = new \App\Helpers\JwtAuth();
        $id_client = $infoCliente->idCliente;

        if ($infoCliente->authorized) {
          $folio_cliente = "CLI-" . $JwtAuth->generarFolio($infoCliente->folio) . (!is_null($infoCliente->post_folio) ? '-'.$infoCliente->post_folio : '');
        } else {
          $folio_cliente = "CLI-TEMP-" . $JwtAuth->generarFolio($infoCliente->temp_folio);
        }
        
        $emitFactClient = DB::table("ingr_catalogo_clientes")
        ->where("id",$id_client)
        ->update(['emisionFacturas' => TRUE]);

        if ($emitFactClient) {
          $dataMensaje = array("status" => "success", "code" => 200, "message" => "La información de emisión de facturas del cliente con folio $folio_cliente ha sido actualizada");
        } else {
          $dataMensaje = array("status" => "error", "code" => 200, "message" => "La información de emisión de facturas del cliente con folio $folio_cliente no fue actualizada debido a errores internos, intente nuevamente o comuniquese a soporte");
        }
      }
    }
    return response()->json($dataMensaje, $dataMensaje['code']);
  }

  public function clienteUpdateCancelaEmitirFactAntesCobro(Request $request){
    $empresa = $request->get('malchut_ctx')->malchut_hotam;
    $usuario = $request->get('user_auth')->keter_davidic;

    if (!$empresa) {
      return response()->json(['status' => 'error','message' => 'Usuario no autenticado, debe seleccionar una empresa'], 428);
    }

    if (!$usuario) {
      return response()->json(['status' => 'error','message' => 'Usuario no autenticado'], 401);
    }

    $validate = \Validator::make($request->all(),[
      'token_cat_clientes' => 'required|string'
    ]);

    if ($validate->fails()) {
			$dataMensaje = array(
				'status' => 'error',
				'code' => 200,
				'message' => 'El rango de fechas es inválido',
				'errors' => $validate->errors()
			);
    } else {
      $token_cat_clientes = $request->input('token_cat_clientes');
      
      $infoCliente = ClientesModelo::join("main_empresas AS emp", "ingr_catalogo_clientes.administrador", "=", "emp.id")
      ->join("main_empresa_usuario AS empuser", "emp.id", "=", "empuser.empresa")
      ->join("teci_usuarios_catalogo AS users", "empuser.usuario", "=", "users.id")
      ->where([
        "ingr_catalogo_clientes.token_cat_clientes" => $token_cat_clientes, 
        "emp.empresa_token" => $empresa, 
        "users.usuario_token" => $usuario
      ])
      ->select("ingr_catalogo_clientes.id As idCliente","ingr_catalogo_clientes.*")
      ->first();

      if (!$infoCliente) {
        $dataMensaje = array(
          'code' => 200,
          'status' => 'error',
          'message' => 'No se encontraron clientes registrados'
        );
      } else {
        $JwtAuth = new \App\Helpers\JwtAuth();
        $id_client = $infoCliente->idCliente;

        if ($infoCliente->authorized) {
          $folio_cliente = "CLI-" . $JwtAuth->generarFolio($infoCliente->folio) . (!is_null($infoCliente->post_folio) ? '-'.$infoCliente->post_folio : '');
        } else {
          $folio_cliente = "CLI-TEMP-" . $JwtAuth->generarFolio($infoCliente->temp_folio);
        }

        $cancelEmitFactClient = DB::table("ingr_catalogo_clientes")
        ->where("id",$id_client)
        ->update(['emisionFacturas' => FALSE]);

        if ($cancelEmitFactClient) {
          $dataMensaje = array("status" => "success", "code" => 200, "message" => "La información de emisión de facturas del cliente con folio $folio_cliente ha sido actualizada");
        } else {
          $dataMensaje = array("status" => "error", "code" => 200, "message" => "La información de emisión de facturas del cliente con folio $folio_cliente no fue actualizada debido a errores internos, intente nuevamente o comuniquese a soporte");
        }
      }
    }
    return response()->json($dataMensaje, $dataMensaje['code']);
  }

  public function clienteUpdateEntregaProdAntesCobro(Request $request){
    $empresa = $request->get('malchut_ctx')->malchut_hotam;
    $usuario = $request->get('user_auth')->keter_davidic;

    if (!$empresa) {
      return response()->json(['status' => 'error','message' => 'Usuario no autenticado, debe seleccionar una empresa'], 428);
    }

    if (!$usuario) {
      return response()->json(['status' => 'error','message' => 'Usuario no autenticado'], 401);
    }

    $validate = \Validator::make($request->all(),[
      'token_cat_clientes' => 'required|string'
    ]);

    if ($validate->fails()) {
			$dataMensaje = array(
				'status' => 'error',
				'code' => 200,
				'message' => 'El rango de fechas es inválido',
				'errors' => $validate->errors()
			);
    } else {
      $token_cat_clientes = $request->input('token_cat_clientes');
      
      $infoCliente = ClientesModelo::join("main_empresas AS emp", "ingr_catalogo_clientes.administrador", "=", "emp.id")
      ->join("main_empresa_usuario AS empuser", "emp.id", "=", "empuser.empresa")
      ->join("teci_usuarios_catalogo AS users", "empuser.usuario", "=", "users.id")
      ->where([
        "ingr_catalogo_clientes.token_cat_clientes" => $token_cat_clientes, 
        "emp.empresa_token" => $empresa, 
        "users.usuario_token" => $usuario
      ])
      ->select("ingr_catalogo_clientes.id As idCliente","ingr_catalogo_clientes.*")
      ->first();

      if (!$infoCliente) {
        $dataMensaje = array(
          'code' => 200,
          'status' => 'error',
          'message' => 'No se encontraron clientes registrados'
        );
      } else {
        $JwtAuth = new \App\Helpers\JwtAuth();
        $id_client = $infoCliente->idCliente;
        
        if ($infoCliente->authorized) {
          $folio_cliente = "CLI-" . $JwtAuth->generarFolio($infoCliente->folio) . (!is_null($infoCliente->post_folio) ? '-'.$infoCliente->post_folio : '');
        } else {
          $folio_cliente = "CLI-TEMP-" . $JwtAuth->generarFolio($infoCliente->temp_folio);
        }

        $envioAfterCobClient = DB::table("ingr_catalogo_clientes")
        ->where("id",$id_client)
        ->update(['envioArtAfterCobro' => TRUE]);

        if ($envioAfterCobClient) {
          $dataMensaje = array("status" => "success", "code" => 200, "message" => "La información de entregas antes de cobro del cliente con folio $folio_cliente ha sido actualizada");
        } else {
          $dataMensaje = array("status" => "error", "code" => 200, "message" => "La información de entregas antes de cobro del cliente con folio $folio_cliente no fue actualizada debido a errores internos, intente nuevamente o comuniquese a soporte");
        }
      }
    }
    return response()->json($dataMensaje, $dataMensaje['code']);
  }

  public function clienteUpdateCancelaEntregaProdAntesCobro(Request $request){
    $empresa = $request->get('malchut_ctx')->malchut_hotam;
    $usuario = $request->get('user_auth')->keter_davidic;

    if (!$empresa) {
      return response()->json(['status' => 'error','message' => 'Usuario no autenticado, debe seleccionar una empresa'], 428);
    }

    if (!$usuario) {
      return response()->json(['status' => 'error','message' => 'Usuario no autenticado'], 401);
    }

    $validate = \Validator::make($request->all(),[
      'token_cat_clientes' => 'required|string'
    ]);

    if ($validate->fails()) {
			$dataMensaje = array(
				'status' => 'error',
				'code' => 200,
				'message' => 'El rango de fechas es inválido',
				'errors' => $validate->errors()
			);
    } else {
      $token_cat_clientes = $request->input('token_cat_clientes');
      
      $infoCliente = ClientesModelo::join("main_empresas AS emp", "ingr_catalogo_clientes.administrador", "=", "emp.id")
      ->join("main_empresa_usuario AS empuser", "emp.id", "=", "empuser.empresa")
      ->join("teci_usuarios_catalogo AS users", "empuser.usuario", "=", "users.id")
      ->where([
        "ingr_catalogo_clientes.token_cat_clientes" => $token_cat_clientes, 
        "emp.empresa_token" => $empresa, 
        "users.usuario_token" => $usuario
      ])
      ->select("ingr_catalogo_clientes.id As idCliente","ingr_catalogo_clientes.*")
      ->first();

      if (!$infoCliente) {
        $dataMensaje = array(
          'code' => 200,
          'status' => 'error',
          'message' => 'No se encontraron clientes registrados'
        );
      } else {
        $JwtAuth = new \App\Helpers\JwtAuth();
        $id_client = $infoCliente->idCliente;
        
        if ($infoCliente->authorized) {
          $folio_cliente = "CLI-" . $JwtAuth->generarFolio($infoCliente->folio) . (!is_null($infoCliente->post_folio) ? '-'.$infoCliente->post_folio : '');
        } else {
          $folio_cliente = "CLI-TEMP-" . $JwtAuth->generarFolio($infoCliente->temp_folio);
        }
        $cancelEnvioAfterCobClient = DB::table("ingr_catalogo_clientes")
        ->where("id",$id_client)
        ->update(['envioArtAfterCobro' => FALSE]);

        if ($cancelEnvioAfterCobClient) {
          $dataMensaje = array("status" => "success", "code" => 200, "message" => "La información de entregas antes de cobro del cliente con folio $folio_cliente ha sido actualizada");
        } else {
          $dataMensaje = array("status" => "error", "code" => 200, "message" => "La información de entregas antes de cobro del cliente con folio $folio_cliente no fue actualizada debido a errores internos, intente nuevamente o comuniquese a soporte");
        }
      }
    }
    return response()->json($dataMensaje, $dataMensaje['code']);
  }

  public function clienteUpdateUpdateUbicacionDipoMex(Request $request){
    $empresa = $request->get('malchut_ctx')->malchut_hotam;
    $usuario = $request->get('user_auth')->keter_davidic;

    if (!$empresa) {
      return response()->json(['status' => 'error','message' => 'Usuario no autenticado, debe seleccionar una empresa'], 428);
    }

    if (!$usuario) {
      return response()->json(['status' => 'error','message' => 'Usuario no autenticado'], 401);
    }

    $validate = \Validator::make($request->all(),[
      'token_cat_clientes' => 'required|string',
      'token_direccion' => 'required|string',
      'estado' => 'required|string',
      'municipio' => 'required|string',
      'codigo_postal' => 'required|string',
      'colonia' => 'required|string',
      'api' => 'required|string'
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
      $token_cat_clientes = $request->input('token_cat_clientes');
      $token_direccion = $request->input('token_direccion');
      $estado = $request->input('estado');
      $municipio = $request->input('municipio');
      $codigo_postal = $request->input('codigo_postal');
      $colonia = $request->input('colonia');
      $api = $request->input('api');
      
      $infoCliente = ClientesModelo::join("main_empresas AS emp", "ingr_catalogo_clientes.administrador", "=", "emp.id")
      ->join("main_empresa_usuario AS empuser", "emp.id", "=", "empuser.empresa")
      ->join("teci_usuarios_catalogo AS users", "empuser.usuario", "=", "users.id")
      ->where([
        "ingr_catalogo_clientes.token_cat_clientes" => $token_cat_clientes, 
        "emp.empresa_token" => $empresa, 
        "users.usuario_token" => $usuario
      ])
      ->select("ingr_catalogo_clientes.id As idCliente","ingr_catalogo_clientes.*")
      ->first();

      if (!$infoCliente) {
        $dataMensaje = array(
          'code' => 200,
          'status' => 'error',
          'message' => 'No se encontraron clientes registrados'
        );
      } else {
        $JwtAuth = new \App\Helpers\JwtAuth();
        $identClient = $infoCliente->idCliente;
        
        if ($infoCliente->authorized) {
          $folio_cliente = "CLI-" . $JwtAuth->generarFolio($infoCliente->folio) . (!is_null($infoCliente->post_folio) ? '-'.$infoCliente->post_folio : '');
        } else {
          $folio_cliente = "CLI-TEMP-" . $JwtAuth->generarFolio($infoCliente->temp_folio);
        }

        $cancelEnvioAfterCobClient = DB::table("teci_direcciones")
        ->where(["token_direccion" => $token_direccion, "cliente" => $identClient])
        ->update([
          "estado_edit" => $JwtAuth->encriptar($estado),
          "municipio_edit" => $JwtAuth->encriptar($municipio),
          "c_postal_edit" => $codigo_postal,
          "colonia_edit" => $JwtAuth->encriptar($colonia),
          "adicional" => $api,
        ]);

        if ($cancelEnvioAfterCobClient) {
          $dataMensaje = array("status" => "success", "code" => 200, "message" => "La información de ubicación del cliente con folio $folio_cliente ha sido actualizada");
        } else {
          $dataMensaje = array("status" => "error", "code" => 200, "message" => "La información de ubicación del cliente con folio $folio_cliente no fue actualizada debido a errores internos, intente nuevamente o comuniquese a soporte");
        }
      }
    }
    return response()->json($dataMensaje, $dataMensaje['code']);
  }

  public function clienteUpdateUpdateUbicacionNoApi(Request $request){
    $empresa = $request->get('malchut_ctx')->malchut_hotam;
    $usuario = $request->get('user_auth')->keter_davidic;

    if (!$empresa) {
      return response()->json(['status' => 'error','message' => 'Usuario no autenticado, debe seleccionar una empresa'], 428);
    }

    if (!$usuario) {
      return response()->json(['status' => 'error','message' => 'Usuario no autenticado'], 401);
    }

    $validate = \Validator::make($request->all(),[
      'token_cat_clientes' => 'required|string',
      'token_direccion' => 'required|string',
      'estado' => 'required|string',
      'municipio' => 'required|string',
      'codigo_postal' => 'required|string',
      'colonia' => 'required|string',
      'api' => 'required|string',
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
      $token_cat_clientes = $request->input('token_cat_clientes');
      $token_direccion = $request->input('token_direccion');
      $estado = $request->input('estado');
      $municipio = $request->input('municipio');
      $codigo_postal = $request->input('codigo_postal');
      $colonia = $request->input('colonia');
      $api = $request->input('api');
      
      $infoCliente = ClientesModelo::join("main_empresas AS emp", "ingr_catalogo_clientes.administrador", "=", "emp.id")
      ->join("main_empresa_usuario AS empuser", "emp.id", "=", "empuser.empresa")
      ->join("teci_usuarios_catalogo AS users", "empuser.usuario", "=", "users.id")
      ->where([
        "ingr_catalogo_clientes.token_cat_clientes" => $token_cat_clientes, 
        "emp.empresa_token" => $empresa, 
        "users.usuario_token" => $usuario
      ])
      ->select("ingr_catalogo_clientes.id As idCliente","ingr_catalogo_clientes.*")
      ->first();

      if (!$infoCliente) {
        $dataMensaje = array(
          'code' => 200,
          'status' => 'error',
          'message' => 'No se encontraron clientes registrados'
        );
      } else {
        $JwtAuth = new \App\Helpers\JwtAuth();
        $id_client = $infoCliente->idCliente;
        
        if ($infoCliente->authorized) {
          $folio_cliente = "CLI-" . $JwtAuth->generarFolio($infoCliente->folio) . (!is_null($infoCliente->post_folio) ? '-'.$infoCliente->post_folio : '');
        } else {
          $folio_cliente = "CLI-TEMP-" . $JwtAuth->generarFolio($infoCliente->temp_folio);
        }

        $cancelEnvioAfterCobClient = DB::table("teci_direcciones AS dir")
        ->where(["token_direccion" => $token_direccion, "cliente" => $id_client])
        ->update([
          "estado_edit" => $JwtAuth->encriptar($estado),
          "municipio_edit" => $JwtAuth->encriptar($municipio),
          "c_postal_edit" => $codigo_postal,
          "colonia_edit" => $JwtAuth->encriptar($colonia),
          "adicional" => $api,
        ]);

        if ($cancelEnvioAfterCobClient) {
          $dataMensaje = array("status" => "success", "code" => 200, "message" => "La información de ubicación del cliente con folio $folio_cliente ha sido actualizada");
        } else {
          $dataMensaje = array("status" => "error", "code" => 200, "message" => "La información de ubicación del cliente con folio $folio_cliente no fue actualizada debido a errores internos, intente nuevamente o comuniquese a soporte");
        }
      }
    }
    return response()->json($dataMensaje, $dataMensaje['code']);
  }

  public function clientePapeleraSave(Request $request){
    $empresa = $request->get('malchut_ctx')->malchut_hotam;
    $usuario = $request->get('user_auth')->keter_davidic;

    if (!$empresa) {
      return response()->json(['status' => 'error','message' => 'Usuario no autenticado, debe seleccionar una empresa'], 428);
    }

    if (!$usuario) {
      return response()->json(['status' => 'error','message' => 'Usuario no autenticado'], 401);
    }

    $validate = \Validator::make($request->all(),[
      'token_cat_clientes' => 'required|string'
    ]);

    if ($validate->fails()) {
			$dataMensaje = array(
				'status' => 'error',
				'code' => 200,
				'message' => 'El rango de fechas es inválido',
				'errors' => $validate->errors()
			);
    } else {
      $token_cat_clientes = $request->input('token_cat_clientes');
      
      if (isset($token_cat_clientes) && !empty($token_cat_clientes)) {
        $infoCliente = ClientesModelo::join("sos_personas AS perns", "ingr_catalogo_clientes.cliente", "perns.id")
        ->join("main_empresas AS emp", "ingr_catalogo_clientes.administrador", "=", "emp.id")
        ->join("main_empresa_usuario AS empuser", "emp.id", "=", "empuser.empresa")
        ->join("teci_usuarios_catalogo AS users", "empuser.usuario", "=", "users.id")
        ->where([
          "ingr_catalogo_clientes.status" => TRUE,
          "ingr_catalogo_clientes.token_cat_clientes" => $token_cat_clientes,
          "emp.empresa_token" => $empresa,
          "users.usuario_token" => $usuario
        ])
        ->select("ingr_catalogo_clientes.id As idCliente","ingr_catalogo_clientes.*","perns.*")
        ->first();

        if (!$infoCliente) {
          $dataMensaje = array(
            'code' => 200,
            'status' => 'error',
            'message' => 'No se encontraron clientes registrados'
          );
        } else {
          $JwtAuth = new \App\Helpers\JwtAuth();
          $id_client = $infoCliente->idCliente;
          
          if ($infoCliente->authorized) {
            $folio_client = "CLI-" . $JwtAuth->generarFolio($infoCliente->folio) . (!is_null($infoCliente->post_folio) ? '-'.$infoCliente->post_folio : '');
          } else {
            $folio_client = "CLI-TEMP-" . $JwtAuth->generarFolio($infoCliente->temp_folio);
          }

          $querySoli = DB::table("ingr_catalogo_clientes_soli_auth")
          ->where(["cliente" => $id_client, "soli.soli_aprobada" => TRUE])
          ->get();

          if ($querySoli->isEmpty()) {
            $clientUpdate = DB::table("ingr_catalogo_clientes")
            ->where("id", $id_client)
            ->update(["status" => FALSE, "fecha_delete_client" => time()]);

            if ($clientUpdate) {
              $dataMensaje = array(
                "status" => "success",
                "code" => 200,
                "message" => "El cliente con folio " . $folio_client . " ha sido eliminado satisfactoriamente"
              );
            } else {
              $dataMensaje = array(
                "status" => "error",
                "code" => 200,
                "message" => "Error en eliminación de cliente, por favor verifique su información o comuniquese a soporte"
              );
            }
          } else {
            $dataMensaje = array(
              "status" => "error",
              "code" => 200,
              "message" => "Eliminación de cliente no completada, está relacionado con otros catalogos y registros, por favor verifique su información o comuniquese a soporte"
            );
          }
        }
      } else {
        $dataMensaje = array(
          "status" => "error",
          "code" => 200,
          "message" => "Error al obtener información del cliente registrado, por favor verifique su información o comuniquese a soporte"
        );
      }
      
    }
    return response()->json($dataMensaje, $dataMensaje['code']);
  }

  public function catalogoClientesEliminados(Request $request){
    $empresa = $request->get('malchut_ctx')->malchut_hotam;
    $usuario = $request->get('user_auth')->keter_davidic;

    if (!$empresa) {
      return response()->json(['status' => 'error','message' => 'Usuario no autenticado, debe seleccionar una empresa'], 428);
    }

    if (!$usuario) {
      return response()->json(['status' => 'error','message' => 'Usuario no autenticado'], 401);
    }
    
    $queryClientes = ClientesModelo::join("sos_personas AS client", "ingr_catalogo_clientes.cliente", "client.id")
    //->join("teci_pais AS ps","client.nacionalidad","ps.id")
    ->join("main_empresas AS emp", "ingr_catalogo_clientes.administrador", "emp.id")
    ->join("main_empresa_usuario AS empuser", "emp.id", "empuser.empresa")
    ->join("teci_usuarios_catalogo AS users", "empuser.usuario", "users.id")
    ->where([
      "emp.empresa_token" => $empresa,
      "users.usuario_token" => $usuario,
      "ingr_catalogo_clientes.status" => FALSE
    ])->get();

    if ($queryClientes->isEmpty()) {
      $dataMensaje = array(
        'code' => 200,
        'status' => 'error',
        'message' => 'No se encontraron clientes registrados'
      );
    } else {
      $JwtAuth = new \App\Helpers\JwtAuth();
      $listaClientes = [];
      
      foreach ($queryClientes as $vRowClient) {
        if ($vRowClient->authorized) {
          $folio_client = "CLI-" . $JwtAuth->generarFolio($vRowClient->folio) . (!is_null($vRowClient->post_folio) ? '-'.$vRowClient->post_folio : '');
        } else {
          $folio_client = "CLI-TEMP-" . $JwtAuth->generarFolio($vRowClient->temp_folio);
        }

        $tkn_reg_fis = null;
        $reg_fis = null;
        if (!is_null($vRowClient->regimen_fiscal)) {
          $clientRegFisc = DB::table("sos_regimen_fiscal")
          ->where("id",$vRowClient->regimen_fiscal)
          ->first();
          $tkn_reg_fis = $clientRegFisc ? $clientRegFisc->token_regimen_fiscal : "";
          $reg_fis = $clientRegFisc ? $clientRegFisc->clave . "-" . $clientRegFisc->descripcion : "";
        }

        $listaClientes[] = [
          "token_cat_clientes" => $vRowClient->token_cat_clientes,
          "folio_client" => $folio_client,
          "authorized" => $vRowClient->authorized == TRUE ? true : false,
          "auth_fecha" => $vRowClient->authorized == TRUE ? gmdate('Y-m-d H:i:s', $vRowClient->authorized_fecha) : "---",
          "publico_general" => $vRowClient->publico_general == TRUE ? true : false,
          //"listaPrecios" => $vRowClient->listaPrecios,
          "tkn_reg_fis" => $tkn_reg_fis,
          "reg_fis" => $reg_fis,
          "nombre" => $JwtAuth->desencriptar($vRowClient->nombre_extendido),
          "rfc_generico" => $vRowClient->rfc_generico,
          "rfc" => $vRowClient->rfc != NULL ? $JwtAuth->desencriptar($vRowClient->rfc) : "---",
          "tax_id" => $vRowClient->tax_id != NULL ? $JwtAuth->desencriptar($vRowClient->tax_id) : "---",
          "fecha_delete" => $JwtAuth->mostrarUnixAFechaMexico($vRowClient->fecha_delete_client),
          //"pais" => $vRowClient->pais,
        ];
      }

      $dataMensaje = array(
        "status" => "success",
        "code" => 200,
        "clientes" => $listaClientes,
      );
    }
    return response()->json($dataMensaje, $dataMensaje['code']);
  }

  public function clienteRestaurar(Request $request){
    $empresa = $request->get('malchut_ctx')->malchut_hotam;
    $usuario = $request->get('user_auth')->keter_davidic;

    if (!$empresa) {
      return response()->json(['status' => 'error','message' => 'Usuario no autenticado, debe seleccionar una empresa'], 428);
    }

    if (!$usuario) {
      return response()->json(['status' => 'error','message' => 'Usuario no autenticado'], 401);
    }

    $validate = \Validator::make($request->all(),[
      'token_cat_clientes' => 'required|string'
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
      $token_cat_clientes = $request->input('token_cat_clientes');

      if (isset($token_cat_clientes) && !empty($token_cat_clientes)) {
        $infoCliente = ClientesModelo::join("sos_personas AS client", "ingr_catalogo_clientes.cliente", "client.id")
        ->join("main_empresas AS emp", "ingr_catalogo_clientes.administrador", "=", "emp.id")
        ->join("main_empresa_usuario AS empuser", "emp.id", "=", "empuser.empresa")
        ->join("teci_usuarios_catalogo AS users", "empuser.usuario", "=", "users.id")
        ->where([
          "ingr_catalogo_clientes.status" => FALSE,
          "ingr_catalogo_clientes.token_cat_clientes" => $token_cat_clientes,
          "emp.empresa_token" => $empresa,
          "users.usuario_token" => $usuario
        ])
        ->select("ingr_catalogo_clientes.id As idCliente","ingr_catalogo_clientes.*","client.*")
        ->first();

        if (!$infoCliente) {
          $dataMensaje = array(
            'code' => 200,
            'status' => 'error',
            'message' => 'No se encontraron clientes registrados'
          );
        } else {
          $id_client = $infoCliente->idCliente;

          if ($infoCliente->authorized) {
            $folio_client = "CLI-" . $JwtAuth->generarFolio($infoCliente->folio) . (!is_null($infoCliente->post_folio) ? '-'.$infoCliente->post_folio : '');
          } else {
            $folio_client = "CLI-TEMP-" . $JwtAuth->generarFolio($infoCliente->temp_folio);
          }

          $clientUpdate = DB::table("ingr_catalogo_clientes")
          ->where("id", $id_client)
          ->update(["status" => TRUE, "fecha_delete_client" => NULL]);

          if ($clientUpdate) {
            $dataMensaje = array(
              "status" => "success",
              "code" => 200,
              "message" => "El cliente con folio " . $folio_client . " ha sido restaurado satisfactoriamente"
            );
          } else {
            $dataMensaje = array(
              "status" => "error",
              "code" => 200,
              "message" => "Error en restauración de cliente, por favor verifique su información o comuniquese a soporte"
            );
          }
        }
      } else {
        $dataMensaje = array(
          "status" => "error",
          "code" => 200,
          "message" => "Error al obtener información del cliente registrado, por favor verifique su información o comuniquese a soporte"
        );
      }
    }
    return response()->json($dataMensaje, $dataMensaje['code']);
  }

  public function clienteEliminar(Request $request){
    $empresa = $request->get('malchut_ctx')->malchut_hotam;
    $usuario = $request->get('user_auth')->keter_davidic;

    if (!$empresa) {
      return response()->json(['status' => 'error','message' => 'Usuario no autenticado, debe seleccionar una empresa'], 428);
    }

    if (!$usuario) {
      return response()->json(['status' => 'error','message' => 'Usuario no autenticado'], 401);
    }

    $validate = \Validator::make($request->all(),[
      'token_cat_clientes' => 'required|string'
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
      $token_cat_clientes = $request->input('token_cat_clientes');

      if (isset($token_cat_clientes) && !empty($token_cat_clientes)) {
        $infoCliente = ClientesModelo::join("sos_personas AS client", "ingr_catalogo_clientes.cliente", "client.id")
        ->join("main_empresas AS emp", "ingr_catalogo_clientes.administrador", "=", "emp.id")
        ->join("main_empresa_usuario AS empuser", "emp.id", "=", "empuser.empresa")
        ->join("teci_usuarios_catalogo AS users", "empuser.usuario", "=", "users.id")
        ->where([
          "ingr_catalogo_clientes.status" => FALSE,
          "ingr_catalogo_clientes.token_cat_clientes" => $token_cat_clientes,
          "emp.empresa_token" => $empresa,
          "users.usuario_token" => $usuario
        ])
        ->select("ingr_catalogo_clientes.id As idCliente","ingr_catalogo_clientes.*","client.*")
        ->first();
      
        if (!$infoCliente) {
          $dataMensaje = array(
            'code' => 200,
            'status' => 'error',
            'message' => 'No se encontraron clientes registrados'
          );
        } else {
          $id_client = $infoCliente->idCliente;
          
          if ($infoCliente->authorized) {
            $folio_client = "CLI-" . $JwtAuth->generarFolio($infoCliente->folio) . (!is_null($infoCliente->post_folio) ? '-'.$infoCliente->post_folio : '');
          } else {
            $folio_client = "CLI-TEMP-" . $JwtAuth->generarFolio($infoCliente->temp_folio);
          }

          $querySoli = DB::table("ingr_catalogo_clientes_soli_auth")
          ->where(["cliente" => $id_client, "soli.soli_aprobada" => TRUE])
          ->get();
          //echo count($querySoli);
          if ($querySoli->isEmpty()) {
            $clientUpdate = DB::table("ingr_catalogo_clientes")
            ->where("id", $id_client)
            ->delete();

            if ($clientUpdate) {
              $dataMensaje = array(
                "status" => "success",
                "code" => 200,
                "message" => "El cliente con folio " . $folio_client . " ha sido eliminado satisfactoriamente"
              );
            } else {
              $dataMensaje = array(
                "status" => "error",
                "code" => 200,
                "message" => "Error en eliminación de cliente, por favor verifique su información o comuniquese a soporte"
              );
            }
          } else {
            $dataMensaje = array(
              "status" => "error",
              "code" => 200,
              "message" => "Eliminación de cliente no completada, está relacionado con otros catalogos y registros, por favor verifique su información o comuniquese a soporte"
            );
          }
        }
      } else {
        $dataMensaje = array(
          "status" => "error",
          "code" => 200,
          "message" => "Error al obtener información del cliente registrado, por favor verifique su información o comuniquese a soporte"
        );
      }
    }
    return response()->json($dataMensaje, $dataMensaje['code']);
  }

  public function clientePublicoGeneralRegistro(Request $request){
    $JwtAuth = new \JwtAuth();
    $jsonServ = $request->input("json");
    $parametros = json_decode($jsonServ);
    $parametrosArray = json_decode($jsonServ, true);
    //return response()->json(["message" => "prueba1","code" => 200,"status" => "error"]);
    if (!empty($parametros) && !empty($parametrosArray)) {
      $validate = \Validator::make($parametrosArray, [
        "user_token" => "required|string",
        "abrev_cliente" => "required|string",
        "nombre_cliente" => "required|string",
        "destino_cliente" => "required|string",
        "vinculo_publico_general" => "required|boolean", //is_bool()
      ]);

      if ($validate->fails()) {
        $dataMensaje = array(
          "status" => "error",
          "code" => 200,
          "message" => "Cliente invalido" . $validate->errors(),
          "errors" => $validate->errors()
        );
      } else {
        $usuario = $JwtAuth->checkToken($parametrosArray["user_token"], true);
        $fechaAlta = time();
        $abrev_cliente = $parametrosArray["abrev_cliente"];
        $nombre_cliente = $parametrosArray["nombre_cliente"];
        $destino_cliente = $parametrosArray["destino_cliente"];
        $vinculo_publico_general = $parametrosArray["vinculo_publico_general"];
        //validaciones
        if (
          isset($abrev_cliente) && !empty($abrev_cliente) && preg_match($JwtAuth->filtroAlfaNumerico(), $abrev_cliente) &&
          isset($nombre_cliente) && !empty($nombre_cliente) && preg_match($JwtAuth->filtroAlfaNumerico(), $nombre_cliente) &&
          isset($destino_cliente) && !empty($destino_cliente) && preg_match($JwtAuth->filtroAlfaNumerico(), $destino_cliente) &&
          isset($vinculo_publico_general) && is_bool($vinculo_publico_general)
        ) {

          $selectEmp = DB::select("SELECT emp.id,emp.root_tkn,users.id AS userr,emp.zona_horaria,people.paterno,
                        people.materno,people.nombre,people.denominacion_rs,people.sitio_web FROM main_empresas AS emp  
                        JOIN sos_personas AS people JOIN main_empresa_usuario AS empuser JOIN teci_usuarios_catalogo AS users 
                        WHERE emp.empresa_token = ? AND emp.persona = people.id AND emp.id = empuser.empresa 
                        AND empuser.usuario = users.id AND users.usuario_token = ?", [$empresa, $usuario]);

          $folioSistemaTemp = DB::select("SELECT temp_folio FROM ingr_catalogo_clientes WHERE temps_folio IS NOT NULL 
                        AND administrador = (SELECT id FROM main_empresas WHERE empresa_token = ?)", [$empresa]);
          if (count($folioSistemaTemp) > 0) {
            $queryFolioTmpPrv = DB::select("SELECT temp_folio+1 AS temps_folio FROM ingr_catalogo_clientes 
                            WHERE id = (SELECT Max(catprod.id) FROM ingr_catalogo_clientes AS catclient 
                            JOIN main_empresas AS emp WHERE temps_folio IS NOT NULL AND catclient.administrador = emp.id 
                            AND emp.empresa_token = ?)", [$empresa]);

            foreach ($queryFolioTmpPrv as $vTemp) {
              $folio_temporal = $vTemp->temp_folio;
            }
          } else {
            $folio_temporal = 1;
          }

          //return response()->json(["message" => "prueba8","code" => 200,"status" => "error"]);
          $folio_client = "CLI-TEMP-" . $JwtAuth->generarFolio($folio_temporal);

          $rfc_generico = "XAXX010101000";

          $listaClientes = ClientesModelo::join("sos_personas AS client", "ingr_catalogo_clientes.cliente", "client.id")
            ->join("main_empresas AS emp", "ingr_catalogo_clientes.administrador", "=", "emp.id")
            ->where(['emp.empresa_token' => $empresa, 'ingr_catalogo_clientes.status' => true])->get();

          if (count($listaClientes) == 0) {
            $clienteNameTkn = $JwtAuth->encriptarToken($abrev_cliente, $nombre_cliente, $rfc_generico);

            $insertClient = DB::table("sos_personas")
              ->insert(array("token_personas" => $clienteNameTkn, "abrev_nombre" => $abrev_cliente, "nombre_extendido" => $JwtAuth->encriptar($nombre_cliente), "rfc_generico" => $rfc_generico));

            //$abrev_cliente
            //$nombre_cliente
            //$vinculo_publico_general

            if ($insertClient) {
              $selectClient = DB::select("SELECT id FROM sos_personas WHERE token_personas = ?", [$clienteNameTkn]);
              $creaKliente = new ClientesModelo();
              $creaKliente->token_cat_clientes = $JwtAuth->encriptarToken($folio_client . $abrev_cliente . $nombre_cliente . $selectClient[0]->id . $selectEmp[0]->id);
              $creaKliente->fechaAlta = $fechaAlta;
              $creaKliente->temp_folio = $folio_temporal;
              $creaKliente->authorized = false;
              $creaKliente->cliente = $selectClient[0]->id;
              $creaKliente->destino_cliente = $JwtAuth->encriptar($destino_cliente);
              $creaKliente->publico_general = $vinculo_publico_general == true ? TRUE : FALSE;
              $creaKliente->status = TRUE;
              $creaKliente->administrador = $selectEmp[0]->id;
              $saveClient = $creaKliente->save();

              if ($saveClient) {
                if (count($folioSistema) == 0) {
                  $insertSistema = DB::table("sos_last_folders")
                    ->insert(array(
                      "ing_clientes" => TRUE,
                      "folder" => 1,
                      "post_folder" => $post_folio,
                      "empresa" => $selectEmp[0]->id,
                    ));
                } else {
                  $regFolder = DB::table("sos_last_folders AS fold")
                    ->join("main_empresas AS emp", "fold.empresa", "=", "emp.id")
                    ->where([
                      'fold.ing_clientes' => TRUE,
                      'emp.empresa_token' => $empresa,
                    ])
                    ->limit(1)->update(
                      array(
                        'fold.folder' => $folio_nuevo,
                        'fold.post_folder' => $post_folio,
                      )
                    );
                }
                //return response()->json(["message" => "prueba34","code" => 200,"status" => "error"]);
                $dataMensaje = array(
                  "status" => 'success',
                  "code" => 200,
                  "message" => "Cliente registrado satisfactoriamente con el folio " . $folio_client
                );
              } else {
                $dataMensaje = array(
                  "status" => "error",
                  "code" => 200,
                  "message" => "Datos generales de este cliente no fueron guardados debido a problemas internos, comuniquese a soporte para más información"
                );
              }
            } else {
              $dataMensaje = array(
                "status" => "error",
                "code" => 200,
                "message" => "Datos generales de este cliente no fueron guardados debido a problemas internos, comuniquese a soporte para más información"
              );
            }
          } else {
            $dataMensaje = array(
              "status" => "error",
              "code" => 200,
              "message" => "ya existe un cliente con esta información"
            );
          }
        } else {
          $mensaje_error = "";
          if (!isset($abrev_cliente) || empty($abrev_cliente) || !preg_match($JwtAuth->filtroAlfaNumerico(), $abrev_cliente)) $mensaje_error = "Error en abreviacion de nombre de cliente, por favor verifique su información o comuniquese a soporte";
          if (!isset($nombre_cliente) || empty($nombre_cliente) || !preg_match($JwtAuth->filtroAlfaNumerico(), $nombre_cliente)) $mensaje_error = "Error en nombre de cliente, por favor verifique su información o comuniquese a soporte";
          if (!isset($destino_cliente) || empty($destino_cliente) || !preg_match($JwtAuth->filtroAlfaNumerico(), $destino_cliente)) $mensaje_error = "Error en destino de cliente, por favor verifique su información o comuniquese a soporte";
          if (!isset($vinculo_publico_general) || !is_bool($vinculo_publico_general)) $mensaje_error = "Error al decidir si el cliente a registrar sera tomado como cliente publico general, por favor verifique su información o comuniquese a soporte";
          $dataMensaje = array("status" => "error", "code" => 200, "message" => $mensaje_error);
        }
      }
    } else {
      $dataMensaje = array(
        "status" => "error",
        "code" => 200,
        "message" => "Los datos no son correctos"
      );
    }
    return response()->json($dataMensaje, $dataMensaje["code"]);
  }

  /*public function verifyClienteExist(Request $request){
    $JwtAuth = new \JwtAuth();
    $jsonUser = $request->input("json");
    $parametros = json_decode($jsonUser);
    $parametrosArray = json_decode($jsonUser, true);

    if (!empty($parametros) && !empty($parametrosArray)) {
      $validate = \Validator::make($parametrosArray, [
        "user_token" => "required|string",
        "empresa_token" => "string",
        "rfc_generico" => "required|string",
        "client_rfc" => "string",
        "id_tax" => "string",
        "nombre" => "required|string",
      ]);

      if ($validate->fails()) {
        $dataMensaje = array(
          "status" => "error",
          "code" => 200,
          "message" => "La infomación que ha intantado registrar es invalida",
          "errors" => $validate->errors()
        );
      } else {
        $usuario = $JwtAuth->checkToken($parametrosArray["user_token"], true);
        $client_rfcGenerico = strtolower($parametrosArray["rfc_generico"]);
        $client_rfc = strtolower($parametrosArray["client_rfc"]);
        $client_idTax = strtolower($parametrosArray["id_tax"]);
        $nombreClient = strtolower($parametrosArray["nombre"]);

        $queryClientes = ClientesModelo::join("sos_personas AS client", "ingr_catalogo_clientes.cliente", "client.id")
          ->join("teci_pais AS ps", "client.nacionalidad", "ps.id")
          ->join("main_empresas AS emp", "ingr_catalogo_clientes.administrador", "=", "emp.id")
          ->where([
            "emp.empresa_token" => $empresa,
            "ingr_catalogo_clientes.status" => true
          ])->get();

        if (count($queryClientes) != 0) {
          $countVerifica = 0;
          $invalidName = "";
          foreach ($queryClientes as $vCli) {
            $nombre_cliente = $vCli->nombre_extendido == "" || $vCli->nombre_extendido == NULL ?
              ($vCli->denominacion_rs == "" ? $JwtAuth->desencriptarNombres($vCli->paterno, $vCli->materno, $vCli->nombre) :
                $JwtAuth->desencriptar($vCli->denominacion_rs)) : $JwtAuth->desencriptar($vCli->nombre_extendido);
            $rfc_generico = strtolower($vCli->rfc_generico);
            $rfc_client = $vCli->rfc != NULL ? strtolower($JwtAuth->desencriptar($vCli->rfc)) : "";
            $taxId_client = $vCli->tax_id != NULL ? strtolower($JwtAuth->desencriptar($vCli->tax_id)) : "";

            if ($client_rfc != "") {
              if ($rfc_client == $client_rfc) {
                ++$countVerifica;
                $invalidName = $nombre_cliente;
              }
            } else if ($client_idTax != "") {
              if ($taxId_client == $client_idTax) {
                ++$countVerifica;
                $invalidName = $nombre_cliente;
              }
            } else if ($rfc_generico == $client_rfcGenerico && $nombre_cliente == $nombreClient) {
              ++$countVerifica;
              $invalidName = $nombre_cliente;
            } else {
              if ($nombreClient == $nombre_cliente) {
                ++$countVerifica;
                $invalidName = $nombre_cliente;
              }
            }
          }

          if ($countVerifica > 0) {
            $dataMensaje = array(
              "status" => "error",
              "code" => 200,
              "message" => "El cliente verificado ya ha sido registrado con nombre " . strtoupper($invalidName)
            );
          } else {
            $dataMensaje = array(
              "status" => "success",
              "code" => 200,
              "message" => "El cliente con el nombre " . strtoupper($nombreClient) . " no ha sido registrado"
            );
          }
        } else {
          $dataMensaje = array(
            "status" => "success",
            "code" => 200,
            "message" => "El cliente con el nombre " . strtoupper($nombreClient) . " no ha sido registrado"
          );
        }
      }
    } else {
      $dataMensaje = array(
        "status" => "error",
        "code" => 200,
        "message" => "Los informacion que intenta registrar no es valida"
      );
    }
    return response()->json($dataMensaje, $dataMensaje["code"]);
  }

  public function clienteSolicitudRegistro(Request $request){
    $JwtAuth = new \JwtAuth();
    $jsonServ = $request->input("json");
    $parametros = json_decode($jsonServ);
    $parametrosArray = json_decode($jsonServ, true);
    //return response()->json(["message" => "prueba1","code" => 200,"status" => "error"]);
    if (!empty($parametros) && !empty($parametrosArray)) {
      $validate = \Validator::make($parametrosArray, [
        "user_token" => "required|string",
        "rfc_generico" => "required|string",
        "client_rfc" => "string",
        "id_tax" => "string",
        "radioClient" => "required|string",
        "subtipoClient" => "required|string",
        "paterno" => "string",
        "materno" => "string",
        "nombres" => "string",
        "razon_social" => "string",
        "comercial_nombre" => "string",
        "curp" => "string",
        "paistoken" => "string",
        "sitio_web" => "string",
        "tknRegimenFiscal" => "string",
        "cod_postal" => "string",
        "dipomex_cod_postal_estado" => "string",
        "dipomex_cod_postal_municipio" => "string",
        "dipomex_cod_postal_cp" => "string",
        "dipomex_cod_postal_colonia_vinculada" => "string",
        "listnewdireccionNac" => "array",
      ]);

      if ($validate->fails()) {
        $dataMensaje = array(
          "status" => "error",
          "code" => 200,
          "message" => "Cliente invalido" . $validate->errors(),
          "errors" => $validate->errors()
        );
      } else {
        //return response()->json(["message" => "prueba2","code" => 200,"status" => "error"]);
        $usuario = $JwtAuth->checkToken($parametrosArray["user_token"], true);
        $fechaAlta = time();
        $user_token = $parametrosArray["user_token"];
        $rfc_generico = $parametrosArray["rfc_generico"];
        $client_rfc = $parametrosArray["client_rfc"];
        $rfc_client = NULL;
        $id_tax = $parametrosArray["id_tax"];
        $idtax = NULL;
        $radioClient = $parametrosArray["radioClient"];
        $subtipoClient = $parametrosArray["subtipoClient"];
        $paterno = $parametrosArray["paterno"];
        $materno = $parametrosArray["materno"];
        $nombres = $parametrosArray["nombres"];
        $razon_social = $parametrosArray["razon_social"];
        $comercial_nombre = $parametrosArray["comercial_nombre"];
        $curp = $parametrosArray["curp"];
        $paistoken = $parametrosArray["paistoken"];
        $sitio_web = $parametrosArray["sitio_web"];
        $tknRegimenFiscal = $parametrosArray["tknRegimenFiscal"];
        $cod_postal = $parametrosArray["cod_postal"];

        $dipomex_cod_postal_estado = $parametrosArray["dipomex_cod_postal_estado"];
        $dipomex_cod_postal_municipio = $parametrosArray["dipomex_cod_postal_municipio"];
        $dipomex_cod_postal_cp = $parametrosArray["dipomex_cod_postal_cp"];
        $dipomex_cod_postal_colonia_vinculada = $parametrosArray["dipomex_cod_postal_colonia_vinculada"];
        $listnewdireccionNac = $parametrosArray["listnewdireccionNac"];

        $patron = '/[A-Za-zƒŠŒŽšœžŸÀÁÂÃÄÅÆÇÈÉÊËÌÍÎÏÐÑÒÓÔÕÖØÙÚÛÜÝÞßàáâãäåæçèé êëìíîïðñòóôõöøùúûüýþÿ]/';
        $patronNum = '/^[1-9][0-9]*$/';
        $patronCpostal = '/[A-Za-zƒŠŒŽšœžŸÀÁÂÃÄÅÆÇÈÉÊËÌÍÎÏÐÑÒÓÔÕÖØÙÚÛÜÝÞßàáâãäåæçèé êëìíîïðñòóôõöøùúûüýþÿ0-9.,-]/';
        $patronNumCred = '/^[0-9$,.-]*$/';
        $patronRfc = '/[aA0-zZ9]/';
        $patronMail = '/\b[A-Za-z0-9._%+-]+@[A-Za-z0-9.-]+\.[A-Za-z]{2,6}\b/';
        $patronUrl = '/\b(?:(?:https?|ftp):\/\/|www\.)[-a-z0-9+&@#\/%?=~_|!:,.;]*[-a-z0-9+&@#\/%=~_|](\.)[a-z]{2}/i';

        //return response()->json(["message" => "prueba3","code" => 200,"status" => "error"]);
        $selectEmp = DB::select("SELECT emp.id,emp.zona_horaria,emp.root_tkn FROM main_empresas AS emp
                    WHERE emp.empresa_token = ?", [$empresa]);
        //da_te_default_timezone_set($selectEmp[0]->zona_horaria);
        //return response()->json(["message" => "prueba5","code" => 200,"status" => "error"]);

        $folio_nuevo = NULL;
        $post_folio = NULL;

        $select_fol_temp = DB::select("SELECT MAX(temp_folio)+1 AS fol_max FROM ingr_catalogo_clientes where administrador = 
                    (SELECT id FROM main_empresas WHERE empresa_token = ?)", [$empresa]);
        foreach ($select_fol_temp as $vTemp) {
          //$folio_temporal = $vTemp->fol_max;
          //return response()->json(["message" => "prueba8","code" => 200,"status" => "error"]);
          $folio_temp = $vTemp->fol_max;
          $folio_client = "CLI-TEMP-" . $JwtAuth->generarFolio($vTemp->fol_max);
        }

        if ($client_rfc != "") {
          if (isset($client_rfc) && isset($client_rfc) && preg_match($patronRfc, $client_rfc)) {
            $rfc_client = $JwtAuth->encriptar($client_rfc);
          } else {
            $dataMensaje = array(
              "status" => "error",
              "code" => 200,
              "message" => "error al registrar rfc del cliente"
            );
          }
        }

        if ($id_tax != "") {
          if (isset($id_tax) && preg_match($patronRfc, $id_tax)) {
            $idtax = $JwtAuth->encriptar($id_tax);
          } else {
            $dataMensaje = array(
              "status" => "error",
              "code" => 200,
              "message" => "error al registrar idtax del cliente"
            );
          }
        }

        $paterno_txt = NULL;
        $materno_txt = NULL;
        $nombres_txt = NULL;
        $razon_social_txt = NULL;
        $empresa_txt = NULL;
        $comercial_nombre_txt = NULL;
        $curp_txt = NULL;
        $pais_txt = NULL;
        $sitio_web_txt = NULL;
        $regimen_fiscal_txt = NULL;

        if (preg_match($patron, $radioClient)) {
          if ($radioClient == "extranjero") {
            if (preg_match($patron, $subtipoClient)) {
              if ($subtipoClient == "clientMoral") {
                //return response()->json(["message' => $parametrosArray["pais"],"code" => 200,"status" => "error"]);
                if (
                  isset($razon_social) && !empty($razon_social) &&
                  preg_match($patron, $razon_social) && isset($paistoken) && !empty($paistoken)
                ) {
                  //return response()->json(["message' => 'error',"code" => 200,"status" => "error"]);
                  $razon_social_txt = $JwtAuth->encriptar($razon_social);
                  $empresa_txt = $razon_social;
                  //return response()->json(["message' => 'error',"code" => 200,"status" => "error"]);
                  $selectPais = DB::select("SELECT id FROM pais WHERE token_pais = ?", [$paistoken]);
                  $pais_txt = $selectPais[0]->id;
                  //return response()->json(["message' => 'error',"code" => 200,"status" => "error"]);
                  if (!empty($comercial_nombre) && isset($sitio_web) && !empty($sitio_web)) {
                    if (preg_match($patron, $comercial_nombre)) {
                      $comercial_nombre_txt = $JwtAuth->encriptar($comercial_nombre);
                    } else {
                      $dataMensaje = array(
                        "status" => "error",
                        "code" => 200,
                        "codeClientGenError" => "nomcom",
                        "message" => "Error en nombre comercial de su cliente"
                      );
                    }
                    if (preg_match($patronUrl, $sitio_web)) {
                      $sitio_web_txt = $JwtAuth->encriptar($sitio_web);
                    } else {
                      $dataMensaje = array(
                        "status" => "error",
                        "code" => 200,
                        "codeClientGenError" => "websitio",
                        "message" => "Error en sitio web de su cliente"
                      );
                    }
                  } else {
                    $comercial_nombre_txt = NULL;
                    $sitio_web_txt = NULL;
                  }
                } else {
                  if (!isset($razon_social) || empty($razon_social) || !preg_match($patron, $razon_social)) {
                    $dataMensaje = array(
                      "status" => "error",
                      "code" => 200,
                      "codeClientGenError" => "nomemp",
                      "message" => "Error en nombre de empresa de su cliente"
                    );
                  }
                  if (!isset($paistoken) || empty($paistoken)) {
                    $dataMensaje = array(
                      "status" => "error",
                      "code" => 200,
                      "codeClientGenError" => "pais",
                      "message" => "Error en pais de su cliente"
                    );
                  }
                }
              }
              //return response()->json(["message' => 'error',"code" => 200,"status" => "error"]);
              if ($subtipoClient == "clientFisica") {
                if (
                  isset($paterno) && !empty($paterno) && preg_match($patron, $paterno) &&
                  isset($materno) && !empty($materno) && preg_match($patron, $materno) &&
                  isset($nombres) && !empty($nombres) && preg_match($patron, $nombres) &&
                  isset($paistoken) && !empty($paistoken)
                ) {

                  $paterno_txt = $JwtAuth->encriptar($paterno);
                  $materno_txt = $JwtAuth->encriptar($materno);
                  $nombres_txt = $JwtAuth->encriptar($nombres);
                  $empresa_txt = $paterno . ' ' . $materno . ' ' . $nombres;

                  if (
                    isset($comercial_nombre) && !empty($comercial_nombre) &&
                    isset($sitio_web) && !empty($sitio_web)
                  ) {

                    if (preg_match($patron, $comercial_nombre)) {
                      $comercial_nombre_txt = $JwtAuth->encriptar($comercial_nombre);
                    } else {
                      $dataMensaje = array(
                        "status" => "error",
                        "code" => 200,
                        "codeClientGenError" => "nomcom",
                        "message" => "Error en nombre comercial de su cliente"
                      );
                    }

                    if (preg_match($patronUrl, $sitio_web)) {
                      $sitio_web_txt = $JwtAuth->encriptar($sitio_web);
                    } else {
                      $dataMensaje = array(
                        "status" => "error",
                        "code" => 200,
                        "codeClientGenError" => "websitio",
                        "message" => "Error en sitio web de su cliente"
                      );
                    }
                  } else {
                    $comercial_nombre_txt = NULL;
                    $sitio_web_txt = NULL;
                  }

                  $selectPais = DB::select("SELECT id FROM pais WHERE token_pais = ?", [$paistoken]);
                  $pais_txt = $selectPais[0]->id;
                } else {
                  if (!isset($paterno) || empty($paterno) || !preg_match($patron, $paterno)) {
                    $dataMensaje = array(
                      "status" => "error",
                      "code" => 200,
                      "codeClientGenError" => "paternoPF",
                      "message" => "Error en apellido paterno de su cliente"
                    );
                  }
                  if (!isset($materno) || empty($materno) || !preg_match($patron, $materno)) {
                    $dataMensaje = array(
                      "status" => "error",
                      "code" => 200,
                      "codeClientGenError" => "maternoPF",
                      "message" => "Error en apellido materno de su cliente"
                    );
                  }
                  if (!isset($nombres) || empty($nombres) || !preg_match($patron, $nombres)) {
                    $dataMensaje = array(
                      "status" => "error",
                      "code" => 200,
                      "codeClientGenError" => "nombrePF",
                      "message" => "Error en nombre de su cliente"
                    );
                  }
                  if (!isset($paistoken) || empty($paistoken)) {
                    $dataMensaje = array(
                      "status" => "error",
                      "code" => 200,
                      "codeClientGenError" => "paisPF",
                      "message" => "Error en pais de su cliente"
                    );
                  }
                }
              }
            } else {
              $dataMensaje = array(
                "status" => "error",
                "code" => 200,
                "codeClientGenError" => "clbint",
                "message" => "Seleccione subtipo de cliente (persona física o moral)"
              );
            }
          }

          if ($radioClient == "nacional") {
            if (preg_match($patron, $subtipoClient)) {
              if ($subtipoClient == "clientMoral") {
                if (isset($razon_social) && !empty($razon_social) && preg_match($patron, $razon_social)) {
                  $razon_social_txt = $JwtAuth->encriptar($razon_social);
                  $empresa_txt = $razon_social;
                  if (
                    isset($comercial_nombre) && !empty($comercial_nombre) &&
                    isset($sitio_web) && !empty($sitio_web)
                  ) {
                    if (preg_match($patron, $comercial_nombre)) {
                      $comercial_nombre_txt = $JwtAuth->encriptar($comercial_nombre);
                    } else {
                      $dataMensaje = array(
                        "status" => "error",
                        "code" => 200,
                        "codeClientGenError" => "nomcom",
                        "message" => "Error en nombre comercial de su cliente"
                      );
                    }
                    if (preg_match($patronUrl, $sitio_web)) {
                      $sitio_web_txt = $JwtAuth->encriptar($sitio_web);
                    } else {
                      $dataMensaje = array(
                        "status" => "error",
                        "code" => 200,
                        "codeClientGenError" => "websitio",
                        "message" => "Error en sitio web de su cliente"
                      );
                    }
                  } else {
                    $comercial_nombre_txt = NULL;
                    $sitio_web_txt = NULL;
                  }
                  $pais_txt = '118';
                } else {
                  if (empty($razon_social) || !preg_match($patron, $razon_social)) {
                    $dataMensaje = array(
                      "status" => "error",
                      "code" => 200,
                      "codeClientGenError" => "nomemp",
                      "message" => "Error en nombre de empresa de su cliente"
                    );
                  }
                }
              }

              if ($subtipoClient == "clientFisica") {
                if (
                  isset($paterno) && !empty($paterno) && preg_match($patron, $paterno) &&
                  isset($materno) && !empty($materno) && preg_match($patron, $materno) &&
                  isset($nombres) && !empty($nombres) && preg_match($patron, $nombres)
                ) {

                  $paterno_txt = $JwtAuth->encriptar($paterno);
                  $materno_txt = $JwtAuth->encriptar($materno);
                  $nombres_txt = $JwtAuth->encriptar($nombres);
                  $empresa_txt = $paterno . ' ' . $materno . ' ' . $nombres;

                  if (
                    isset($comercial_nombre) && !empty($comercial_nombre) &&
                    isset($curp) && !empty($curp) &&
                    isset($sitio_web) && !empty($sitio_web)
                  ) {
                    if (preg_match($patron, $comercial_nombre)) {
                      $comercial_nombre_txt = $JwtAuth->encriptar($comercial_nombre);
                    } else {
                      $dataMensaje = array(
                        "status" => "error",
                        "code" => 200,
                        "codeClientGenError" => "nomcom",
                        "message" => "Error en nombre comercial de su cliente"
                      );
                    }
                    if (preg_match($patronRfc, $curp)) {
                      $curp_txt = $JwtAuth->encriptar($curp);
                    } else {
                      $dataMensaje = array(
                        "status" => "error",
                        "code" => 200,
                        "codeClientGenError" => "clbint",
                        "message" => "Error en curp de su cliente"
                      );
                    }
                    if (preg_match($patronUrl, $sitio_web)) {
                      $sitio_web_txt = $JwtAuth->encriptar($sitio_web);
                    } else {
                      $dataMensaje = array(
                        "status" => "error",
                        "code" => 200,
                        "codeClientGenError" => "websitio",
                        "message" => "Error en sitio web de su cliente"
                      );
                    }
                  } else {
                    $comercial_nombre_txt = NULL;
                    $curp_txt = NULL;
                    $sitio_web_txt = NULL;
                  }
                  $pais_txt = '118';
                } else {
                  if (!isset($paterno) || empty($paterno) || !preg_match($patron, $paterno)) {
                    $dataMensaje = array(
                      "status" => "error",
                      "code" => 200,
                      "codeClientGenError" => "paternoPF",
                      "message" => "Error en apellido paterno de su cliente"
                    );
                  }
                  if (!isset($materno) || empty($materno) || !preg_match($patron, $materno)) {
                    $dataMensaje = array(
                      "status" => "error",
                      "code" => 200,
                      "codeClientGenError" => "maternoPF",
                      "message" => "Error en apellido materno de su cliente"
                    );
                  }
                  if (!isset($nombres) || empty($nombres) || !preg_match($patron, $nombres)) {
                    $dataMensaje = array(
                      "status" => "error",
                      "code" => 200,
                      "codeClientGenError" => "nombrePF",
                      "message" => "Error en nombre de su cliente"
                    );
                  }
                }
              }
            } else {
              $dataMensaje = array(
                "status" => "error",
                "code" => 200,
                "codeClientGenError" => "clbint",
                "message" => "Seleccione subtipo de cliente (persona física o moral)"
              );
            }
          }
        } else {
          $dataMensaje = array(
            "status" => "error",
            "code" => 200,
            "codeClientGenError" => "clbint",
            "message" => "Seleccione tipo de cliente (nacional o extranjero)"
          );
        }

        $selectRfisc = DB::select("SELECT id FROM sos_regimen_fiscal 
                    WHERE token_regimen_fiscal = ?", [$tknRegimenFiscal]);
        $regimen_fiscal_txt = $selectRfisc[0]->id;

        $listaClientes = DB::table("ingr_catalogo_clientes AS catklient")
          ->join("sos_personas AS client", "catklient.cliente", "client.id")
          ->join("teci_pais AS ps", "client.nacionalidad", "ps.id")
          ->join("teci_forma_pago AS pago", "catklient.forma_cobro", "pago.id")
          ->join("main_empresas AS emp", "catklient.administrador", "=", "emp.id")
          ->where([
            'emp.empresa_token' => $empresa,
            'catklient.status' => true
          ])->get();

        $countVerifica = 0;
        $invalidName = "";

        foreach ($listaClientes as $vListCli) {
          if ($vListCli->denominacion_rs != "") {
            $nameClient = strtolower($JwtAuth->desencriptar($vListCli->denominacion_rs));
          } else {
            $nameClient = strtolower($JwtAuth->desencriptar($vListCli->paterno) . " " .
              $JwtAuth->desencriptar($vListCli->materno) . " " .
              $JwtAuth->desencriptar($vListCli->nombre));
          }
          $rfc_generico_f = strtolower($vListCli->rfc_generico);
          //return response()->json(["message' => $nombre_txt,"code" => 200,"status" => "error"]);
          if ($rfc_client != NULL) {
            if ($vListCli->rfc == $rfc_client) {
              ++$countVerifica;
              $invalidName = $nameClient;
            }
          } else if ($idtax != "") {
            if ($vListCli->tax_id == $idtax) {
              ++$countVerifica;
              $invalidName = $nameClient;
            }
          } else if ($vListCli->rfc_generico == $rfc_generico && $nameClient == $nombre_txt) {
            ++$countVerifica;
            $invalidName = $nameClient;
          } else {
            if ($nameClient == $nombre_txt) {
              ++$countVerifica;
              $invalidName = $nameClient;
            }
          }
        }
        if ($countVerifica == 0) {
          $tknPClient = $JwtAuth->encriptarToken(
            $fechaAlta,
            $paterno_txt,
            $materno_txt,
            $nombres_txt,
            $razon_social_txt,
            $comercial_nombre_txt,
            $sitio_web_txt,
            $pais_txt,
            $rfc_client
          );

          $insertClient = DB::table("sos_personas")
            ->insert(array(
              "token_personas" => $tknPClient,
              "paterno" => $paterno_txt,
              "materno" => $materno_txt,
              "nombre" => $nombres_txt,
              "denominacion_rs" => $razon_social_txt,
              "nombre_com" => $comercial_nombre_txt,
              "sitio_web" => $sitio_web_txt,
              "nacionalidad" => $pais_txt,
              "rfc_generico" => $rfc_generico,
              "rfc" => $rfc_client,
              "tax_id" => $idtax,
              "curp" => $curp_txt,
            ));
          //return response()->json(["message" => "prueba21","code" => 200,"status" => "error"]);
          if ($insertClient) {
            $selectClient = DB::select("SELECT id FROM sos_personas WHERE token_personas = ?", [$tknPClient]);
            $tokenClient = $JwtAuth->encriptarToken($folio_client . $tknPClient . $selectEmp[0]->id);

            $creaKliente = new ClientesModelo();
            $creaKliente->token_cat_clientes = $tokenClient;
            $creaKliente->folio = NULL;
            $creaKliente->post_folio = NULL;
            $creaKliente->fechaAlta = $fechaAlta;
            $creaKliente->cliente = $selectClient[0]->id;
            $creaKliente->lista_precios = NULL;
            $creaKliente->regimen_fiscal = $regimen_fiscal_txt;
            $creaKliente->temp_folio = $folio_temp;
            $creaKliente->authorized = FALSE;
            $creaKliente->status = TRUE;
            $creaKliente->fecha_delete_client = "";
            $creaKliente->administrador = $selectEmp[0]->id;
            $saveClient = $creaKliente->save();

            if ($saveClient) {
              $selectClientCat = DB::select("SELECT id FROM ingr_catalogo_clientes WHERE token_cat_clientes = ?", [$tokenClient]);

              $contadorInsertUbicaciones = 0;

              if ($parametrosArray["radioClient"] == "extranjero") {
                $tipo_direccion = "dirección fiscal";
                //$cod_postal = $parametrosArray["cod_postal"];
                //$tkn_cod_postal = $parametrosArray["tkn_cod_postal"];
                $cpostalDir = $JwtAuth->encriptar($cod_postal);
                $clasificacionDir = $JwtAuth->encriptar("matriz");
                $tokenCDir = $JwtAuth->encriptarToken($fechaAlta, $cpostalDir, $clasificacionDir);

                $fisinsertDir = DB::table("direcciones")
                  ->insert(array(
                    "token_direccion" => $tokenCDir,
                    "tipo_direccion" => $tipo_direccion,
                    "clase" => $clasificacionDir,
                    "cod_postalext" => $cpostalDir,
                    "pais" => $pais_txt,
                    "cliente" => $selectClientCat[0]->id,
                    "status" => TRUE,
                    "administrador" => $selectEmp[0]->id,
                  ));
                if ($fisinsertDir) {
                  $contadorInsertUbicaciones++;
                }
              } else {
                if (count($listnewdireccionNac) != 0) {
                  for ($nd = 0; $nd < count($listnewdireccionNac); $nd++) {
                    $listnew_estado = $listnewdireccionNac[$nd]["estado"];
                    $listnew_municipio = $listnewdireccionNac[$nd]["municipio"];
                    $listnew_codigo_postal = $listnewdireccionNac[$nd]["codigo_postal"];
                    $listnew_colonia = $listnewdireccionNac[$nd]["colonia"];

                    $tipo_direccion = "dirección fiscal";
                    $clasificacionDir = $JwtAuth->encriptar("matriz");
                    $tokenCDir = $JwtAuth->encriptarToken($fechaAlta, $listnew_estado, $listnew_municipio, $listnew_codigo_postal, $listnew_colonia, $clasificacionDir);
                    $fisinsertDir = DB::table("teci_direcciones")
                      ->insert(array(
                        "token_direccion" => $tokenCDir,
                        "tipo_direccion" => $tipo_direccion,
                        "clase" => $clasificacionDir,
                        "pais" => 118,
                        "estado_edit" => $JwtAuth->encriptar($listnew_estado),
                        "municipio_edit" => $JwtAuth->encriptar($listnew_municipio),
                        "c_postal_edit" => $listnew_codigo_postal,
                        "colonia_edit" => $JwtAuth->encriptar($listnew_colonia),
                        "adicional" => "no_api_found",
                        "cliente" => $selectClientCat[0]->id,
                        "status" => TRUE,
                        "administrador" => $selectEmp[0]->id,
                      ));
                  }
                } else {
                  $tipo_direccion = "dirección fiscal";
                  $clasificacionDir = $JwtAuth->encriptar("matriz");
                  $tokenCDir = $JwtAuth->encriptarToken($fechaAlta, $dipomex_cod_postal_estado, $dipomex_cod_postal_municipio, $dipomex_cod_postal_cp, $dipomex_cod_postal_colonia_vinculada, $clasificacionDir);
                  $listnewdireccionNac = $parametrosArray["listnewdireccionNac"];
                  $fisinsertDir = DB::table("teci_direcciones")
                    ->insert(array(
                      "token_direccion" => $tokenCDir,
                      "tipo_direccion" => $tipo_direccion,
                      "clase" => $clasificacionDir,
                      "pais" => 118,
                      "estado_edit" => $JwtAuth->encriptar($dipomex_cod_postal_estado),
                      "municipio_edit" => $JwtAuth->encriptar($dipomex_cod_postal_municipio),
                      "c_postal_edit" => $dipomex_cod_postal_cp,
                      "colonia_edit" => $JwtAuth->encriptar($dipomex_cod_postal_colonia_vinculada),
                      "adicional" => "api",
                      "cliente" => $selectClientCat[0]->id,
                      "status" => TRUE,
                      "administrador" => $selectEmp[0]->id,
                    ));
                }

                if ($fisinsertDir) {
                  $contadorInsertUbicaciones++;
                }
              }

              //return response()->json(["message" => "prueba25","code" => 200,"status" => "error"]);
              if ($contadorInsertUbicaciones == 1) {
                //return response()->json(["message" => "prueba26","code" => 200,"status" => "error"]);
                $filepath = $selectEmp[0]->root_tkn . "/0002-cpp/catalogos/clientes/" . $folio_client . "-" . $fechaAlta . "/";
                //return response()->json(["message" => "prueba27","code" => 200,"status" => "error"]);
                if (!file_exists(storage_path("/root/" . $filepath))) {
                  Storage::disk("root")->makeDirectory($filepath, 0777, true, true);
                }
                //return response()->json(["message" => "prueba28","code" => 200,"status" => "error"]);
                QRCode::text($tokenClient)->setOutfile(
                  Storage::path("public/root/" . $filepath . $folio_client . " - " . $fechaAlta . "-QRCode.png")
                )->png();
                //$cumplimiento;
                //$formaPagoClabeInterbank;
                //return response()->json(["message" => "prueba32","code" => 200,"status" => "error"]);
                $JwtAuth->insertBitacoraActividad(
                  "egresos",
                  "catalogos",
                  "clientes",
                  $folio_client,
                  "registro en el catalogo de clientes",
                  $empresa,
                  $usuario
                );
                //return response()->json(["message" => "prueba33","code" => 200,"status" => "error"]);
                $dataMensaje = array(
                  "status" => 'success',
                  "code" => 200,
                  "message" => "Cliente registrado satisfactoriamente con el folio " . $folio_client
                );
              } else {
                $dataMensaje = array(
                  "status" => "error",
                  "code" => 200,
                  "message" => "Datos de personal de contacto/direcciones/creditos de este cliente no fueron guardados debido a problemas internos, comuniquese a soporte para más información"
                );
              }
            } else {
              $dataMensaje = array(
                "status" => "error",
                "code" => 200,
                "message" => "Datos generales de este cliente no fueron guardados debido a problemas internos, comuniquese a soporte para más información"
              );
            }
          } else {
            $dataMensaje = array(
              "status" => "error",
              "code" => 200,
              "message" => "Datos generales de este cliente no fueron guardados debido a problemas internos, comuniquese a soporte para más información"
            );
          }
        } else {
          $dataMensaje = array(
            "status" => "error",
            "code" => 200,
            "message" => "ya existe un cliente con esta información"
          );
        }
      }
    } else {
      $dataMensaje = array(
        "status" => "error",
        "code" => 200,
        "message" => "Los datos no son correctos"
      );
    }
    return response()->json($dataMensaje, $dataMensaje["code"]);
  }

  public function registrarCliente(Request $request){
    $JwtAuth = new \JwtAuth();
    $jsonServ = $request->input("cliente");
    $parametros = json_decode($jsonServ);
    $parametrosArray = json_decode($jsonServ, true);
    //return response()->json(["message" => "prueba1","code" => 200,"status" => "error"]);
    if (!empty($parametros) && !empty($parametrosArray)) {
      $validate = \Validator::make($parametrosArray, [
        "user_token" => "required|string",
        "rfc_generico" => "required|string",
        "client_rfc" => "string",
        "id_tax" => "string",
        "radioClient" => "required|string",
        "subtipoClient" => "required|string",
        "name_cliente" => "string",
        "comercial_nombre" => "string",
        "curp" => "string",
        "paistoken" => "string",
        "sitio_web" => "string",
        "tknRegimenFiscal" => "string",
        "decideinfocontacto" => "required|boolean",
        "arrayContactoPersonal" => "array",
        "tiene_docs_fiscales" => "required|boolean",
        "valnoCargaDocsFiscalesRazon" => "string",
        "creditoAsignado" => "required|boolean",
        "data_moneda_code" => "string",
        "data_moneda_decimales" => "string",
        "txtlimiteCredito" => "string",
        "txtdiasCobroCredit" => "numeric",
        "selectComienzaCobroClient" => "string",
        "decideformaCobro" => "required|boolean",
        "formaCobroAltaClient" => "string",
        "receptFactura" => "boolean",
        "classRecibeArtcobro" => "boolean",
        "cod_postal" => "string",
        "dipomex_cod_postal_estado" => "string",
        "dipomex_cod_postal_municipio" => "string",
        "dipomex_cod_postal_cp" => "string",
        "dipomex_cod_postal_colonia_vinculada" => "string",
        "listnewdireccionNac" => "array",
      ]);

      if ($validate->fails()) {
        $dataMensaje = array(
          "status" => "error",
          "code" => 200,
          "message" => "Cliente invalido" . $validate->errors(),
          "errors" => $validate->errors()
        );
      } else {
        //return response()->json(["message" => "prueba2","code" => 200,"status" => "error"]);
        $usuario = $JwtAuth->checkToken($parametrosArray["user_token"], true);
        $rfc_generico = $parametrosArray["rfc_generico"];
        $client_rfc = $parametrosArray["client_rfc"];
        $rfc_client = NULL;
        $id_tax = $parametrosArray["id_tax"];
        $idtax = NULL;
        $radioClient = $parametrosArray["radioClient"];
        $subtipoClient = $parametrosArray["subtipoClient"];
        $name_cliente = $parametrosArray["name_cliente"];
        $comercial_nombre = $parametrosArray["comercial_nombre"];
        $curp = $parametrosArray["curp"];
        $paistoken = $parametrosArray["paistoken"];
        $sitio_web = $parametrosArray["sitio_web"];
        $tknRegimenFiscal = $parametrosArray["tknRegimenFiscal"];

        $decideinfocontacto = $parametrosArray["decideinfocontacto"];
        $listaContactoPersonal = $parametrosArray["arrayContactoPersonal"];
        $tiene_docs_fiscales = $parametrosArray["tiene_docs_fiscales"];
        $valnoCargaDocsFiscalesRazon = $parametrosArray["valnoCargaDocsFiscalesRazon"];
        $creditoAsignado = $parametrosArray["creditoAsignado"];
        $data_moneda_code = $parametrosArray["data_moneda_code"];
        $data_moneda_decimales = $parametrosArray["data_moneda_decimales"];
        $txtlimiteCredito = $parametrosArray["txtlimiteCredito"];
        $txtdiasCobroCredit = $parametrosArray["txtdiasCobroCredit"];
        $selectComienzaCobroClient = $parametrosArray["selectComienzaCobroClient"];
        $decideformaCobro = $parametrosArray["decideformaCobro"];
        $formaCobroAltaClient = $parametrosArray["formaCobroAltaClient"];
        $emisionFacturas = $parametrosArray["receptFactura"];
        $envioArtAfterCobro = $parametrosArray["classRecibeArtcobro"];

        $cod_postal = $parametrosArray["cod_postal"];
        $dipomex_cod_postal_estado = $parametrosArray["dipomex_cod_postal_estado"];
        $dipomex_cod_postal_municipio = $parametrosArray["dipomex_cod_postal_municipio"];
        $dipomex_cod_postal_cp = $parametrosArray["dipomex_cod_postal_cp"];
        $dipomex_cod_postal_colonia_vinculada = $parametrosArray["dipomex_cod_postal_colonia_vinculada"];
        $listnewdireccionNac = $parametrosArray["listnewdireccionNac"]; //return response()->json(["message" => "prueba3","code" => 200,"status" => "error"]);

        $patron = '/[A-Za-zƒŠŒŽšœžŸÀÁÂÃÄÅÆÇÈÉÊËÌÍÎÏÐÑÒÓÔÕÖØÙÚÛÜÝÞßàáâãäåæçèé êëìíîïðñòóôõöøùúûüýþÿ]/';
        $patronNum = '/^[1-9][0-9]*$/';
        $patronCpostal = '/[A-Za-zƒŠŒŽšœžŸÀÁÂÃÄÅÆÇÈÉÊËÌÍÎÏÐÑÒÓÔÕÖØÙÚÛÜÝÞßàáâãäåæçèé êëìíîïðñòóôõöøùúûüýþÿ0-9.,-]/';
        $patronNumCred = '/^[0-9$,.-]*$/';
        $patronRfc = '/[aA0-zZ9]/';
        $patronMail = '/\b[A-Za-z0-9._%+-]+@[A-Za-z0-9.-]+\.[A-Za-z]{2,6}\b/';
        $patronUrl = '/\b(?:(?:https?|ftp):\/\/|www\.)[-a-z0-9+&@#\/%?=~_|!:,.;]*[-a-z0-9+&@#\/%=~_|](\.)[a-z]{2}/i';

        $selectEmp = DB::select("SELECT emp.id,emp.zona_horaria,emp.root_tkn FROM main_empresas AS emp
                    WHERE emp.empresa_token = ?", [$empresa]);
        //return response()->json(["message" => "prueba4","code" => 200,"status" => "error"]);
        //da_te_default_timezone_set($selectEmp[0]->zona_horaria);
        //return response()->json(["message" => "prueba5","code" => 200,"status" => "error"]);

        $folioSistema = DB::select("SELECT fold.folder+1 AS folio,post_folder
                    FROM sos_last_folders AS fold JOIN main_empresas AS emp
                    WHERE fold.ing_clientes = TRUE AND fold.empresa = emp.id
                    AND emp.empresa_token = ?", [$empresa]);
        //return response()->json(["message" => "prueba6","code" => 200,"status" => "error"]);
        if (count($folioSistema) == 1) {
          if ($folioSistema[0]->folio == 1000000000) {
            $post_folio_db = DB::select("SELECT post_folio FROM ingr_catalogo_clientes
                            WHERE id = (SELECT MAX(catkli.id) FROM ingr_catalogo_clientes AS catkli
                            JOIN main_empresas AS emp WHERE catkli.administrador = emp.id
                            AND emp.empresa_token = ?)", [$empresa]);

            $post_folio = $JwtAuth->generarPostFolio($post_folio_db[0]->post_folio);
            $folio_nuevo = 1;
            //return response()->json(["message" => "prueba7","code" => 200,"status" => "error"]);
          } else {
            $post_folio = NULL;
            $folio_nuevo = $folioSistema[0]->folio;
            //return response()->json(["message" => "prueba7","code" => 200,"status" => "error"]);
          }
        } else {
          $post_folio = NULL;
          $folio_nuevo = 1;
        }
        //return response()->json(["message" => "prueba8","code" => 200,"status" => "error"]);
        $folio_client = "CLI-" . $JwtAuth->generarFolio($folio_nuevo) . ($post_folio != NULL ? '-' . $post_folio : '');
        //return response()->json(["message" => "prueba9","code" => 200,"status" => "error"]);
        $fechaAlta = time();

        $rfc_generico = $parametrosArray["rfc_generico"];
        if ($client_rfc != "") {
          if (isset($client_rfc) && isset($client_rfc) && preg_match($patronRfc, $client_rfc)) {
            $rfc_client = $JwtAuth->encriptar($client_rfc);
          } else {
            $dataMensaje = array(
              "status" => "error",
              "code" => 200,
              "message" => "error al registrar rfc del cliente"
            );
          }
        } else {
          $rfc_client = NULL;
        }
        //return response()->json(["message" => "prueba17","code" => 200,"status" => "error"]);
        if ($id_tax != "") {
          if (isset($id_tax) && preg_match($patronRfc, $id_tax)) {
            $idtax = $JwtAuth->encriptar($id_tax);
          } else {
            $dataMensaje = array(
              "status" => "error",
              "code" => 200,
              "message" => "error al registrar idtax del cliente"
            );
          }
        } else {
          $idtax = NULL;
        }

        $empresa_txt = NULL;
        $nombre_comercial_txt = NULL;
        $curp_txt = NULL;
        $pais_txt = NULL;
        $sitio_web_txt = NULL;
        $regimen_fiscal_txt = NULL;

        if (isset($radioClient) && !empty($radioClient) && preg_match($patron, $radioClient)) {
          if ($radioClient == "extranjero") {
            if (preg_match($patron, $subtipoClient)) {
              if ($subtipoClient == "clientMoral") {
                //return response()->json(["message' => $parametrosArray["pais"],"code" => 200,"status" => "error"]);
                if (
                  isset($name_cliente) && !empty($name_cliente) && preg_match($patron, $name_cliente) &&
                  isset($paistoken) && !empty($paistoken)
                ) {

                  //return response()->json(["message' => 'error',"code" => 200,"status" => "error"]);
                  if (isset($comercial_nombre) && !empty($comercial_nombre) && isset($sitio_web) && !empty($sitio_web)) {
                    if (!preg_match($patron, $comercial_nombre)) {
                      $dataMensaje = array("status" => "error", "code" => 200, "codeClientGenError" => "nomcom", "message" => "Error en nombre comercial de su cliente");
                    }
                    if (!preg_match($patronUrl, $sitio_web)) {
                      $dataMensaje = array('status' => 'error', 'code' => 200, 'codeProvGenError' => 'websitio', 'message' => 'Error en sitio web de su cliente');
                    }
                  }
                } else {
                  if (!isset($name_cliente) || empty($name_cliente) || !preg_match($patron, $name_cliente)) {
                    $dataMensaje = array(
                      "status" => "error",
                      "code" => 200,
                      "codeProvGenError" => "nomemp",
                      "message" => "Error en nombre de empresa de su cliente"
                    );
                  }

                  if (!isset($paistoken) || empty($paistoken)) {
                    $dataMensaje = array(
                      "status" => "error",
                      "code" => 200,
                      "codeProvGenError" => "pais",
                      "message" => "Error en pais de su cliente"
                    );
                  }
                }
              }
              //return response()->json(["message' => 'error',"code" => 200,"status" => "error"]);
              if ($subtipoClient == "clientFisica") {
                if (
                  isset($name_cliente) && !empty($name_cliente) && preg_match($patron, $name_cliente) &&
                  isset($paistoken) && !empty($paistoken)
                ) {
                  if (isset($comercial_nombre) && !empty($comercial_nombre) && isset($sitio_web) && !empty($sitio_web)) {
                    if (!preg_match($patron, $comercial_nombre)) {
                      $dataMensaje = array("status" => "error", "code" => 200, "codeClientGenError" => "nomcom", "message" => "Error en nombre comercial de su cliente");
                    }

                    if (!preg_match($patronUrl, $sitio_web)) {
                      $dataMensaje = array("status" => "error", "code" => 200, "codeClientGenError" => "websitio", "message" => "Error en sitio web de su cliente");
                    }
                  }
                } else {
                  if (!isset($name_cliente) || empty($name_cliente) || !preg_match($JwtAuth->filtroAlfaNumerico(), $name_cliente)) {
                    $dataMensaje = array(
                      'status' => 'error',
                      'code' => 200,
                      'codeProvGenError' => 'nombrePF',
                      'message' => 'Error en nombre de su cliente'
                    );
                  }
                  if (!isset($paistoken) || empty($paistoken)) {
                    $dataMensaje = array(
                      'status' => 'error',
                      'code' => 200,
                      'codeProvGenError' => 'paisPF',
                      'message' => 'Error en pais de su cliente'
                    );
                  }
                }
              }
            } else {
              $dataMensaje = array(
                "status" => "error",
                "code" => 200,
                "codeClientGenError" => "clbint",
                "message" => "Seleccione subtipo de cliente (persona física o moral)"
              );
            }
          }

          if ($radioClient == "nacional") {
            if (preg_match($patron, $subtipoClient)) {
              if ($subtipoClient == "clientMoral") {
                if (isset($name_cliente) && !empty($name_cliente) && preg_match($patron, $name_cliente)) {
                  if (isset($comercial_nombre) && !empty($comercial_nombre) && isset($sitio_web) && !empty($sitio_web)) {
                    if (!preg_match($patron, $comercial_nombre)) {
                      $dataMensaje = array("status" => "error", "code" => 200, "codeClientGenError" => "nomcom", "message" => "Error en nombre comercial de su cliente");
                    }
                    if (!preg_match($patronUrl, $sitio_web)) {
                      $dataMensaje = array("status" => "error", "code" => 200, "codeClientGenError" => "websitio", "message" => "Error en sitio web de su cliente");
                    }
                  }
                } else {
                  $dataMensaje = array("status" => "error", "code" => 200, "codeClientGenError" => "nomemp", "message" => "Error en nombre de empresa de su cliente");
                }
              }

              if ($subtipoClient == "clientFisica") {
                if (isset($name_cliente) && !empty($name_client) && preg_match($JwtAuth->filtroAlfaNumerico(), $name_cliente)) {
                  if (isset($comercial_nombre) && !empty($comercial_nombre) && isset($curp) && !empty($curp) && isset($sitio_web) && !empty($sitio_web)) {
                    if (!preg_match($patron, $comercial_nombre)) {
                      $dataMensaje = array("status" => "error", "code" => 200, "codeClientGenError" => "nomcom", "message" => "Error en nombre comercial de su cliente");
                    }
                    if (!preg_match($patronRfc, $curp)) {
                      $dataMensaje = array("status" => "error", "code" => 200, "codeClientGenError" => "clbint", "message" => "Error en curp de su cliente");
                    }
                    if (preg_match($patronUrl, $sitio_web)) {
                      $dataMensaje = array("status" => "error", "code" => 200, "codeClientGenError" => "websitio", "message" => "Error en sitio web de su cliente");
                    }
                  }
                } else {
                  $dataMensaje = array("status" => "error", "code" => 200, "codeClientGenError" => "nombrePF", "message" => "Error en nombre de su cliente");
                }
              }
            } else {
              $dataMensaje = array(
                "status" => "error",
                "code" => 200,
                "codeClientGenError" => "clbint",
                "message" => "Seleccione subtipo de cliente (persona física o moral)"
              );
            }
          }
        } else {
          $dataMensaje = array(
            "status" => "error",
            "code" => 200,
            "codeClientGenError" => "clbint",
            "message" => "Seleccione tipo de cliente (nacional o extranjero)"
          );
        }

        $contadorContacto = 0;
        //return response()->json(["message" => "prueba10","code" => 200,"status" => "error"]);
        if ($parametrosArray["decideinfocontacto"] == "true") {
          for ($i = 0; $i < count($listaContactoPersonal); $i++) {
            if (
              preg_match($patron, $listaContactoPersonal[$i]["paterno"]) &&
              preg_match($patron, $listaContactoPersonal[$i]["materno"]) &&
              preg_match($patron, $listaContactoPersonal[$i]["nombre"]) &&
              preg_match($patron, $listaContactoPersonal[$i]["area"]) &&
              preg_match($patron, $listaContactoPersonal[$i]["cargo"])
            ) {
              if (
                count($listaContactoPersonal[$i]["emails"]) == 0 &&
                count($listaContactoPersonal[$i]["telefonos"]) == 0
              ) {
                $contadorContacto++;
              } else {
                $contadorMails = 0;
                $personalEmails = $listaContactoPersonal[$i]["emails"];
                for ($m = 0; $m < count($personalEmails); $m++) {
                  if (preg_match($patronMail, $personalEmails[$m])) {
                    $contadorMails++;
                  } else {
                    $dataMensaje = array(
                      "status" => "error",
                      "code" => 200,
                      "positionErrorCode" => $m,
                      "message" => "Error en correo electrónico de personal de contacto"
                    );
                    break;
                  }
                }

                $contadorTelefonos = 0;
                $personalTelefonos = $listaContactoPersonal[$i]["telefonos"];
                for ($t = 0; $t < count($personalTelefonos); $t++) {
                  if (
                    preg_match($patron, $personalTelefonos[$t]["etiqueta"]) &&
                    preg_match($patronNum, $personalTelefonos[$t]["telefono_complete"]) &&
                    preg_match($patronCpostal, $personalTelefonos[$t]["extension"])
                  ) {
                    $contadorTelefonos++;
                  } else {
                    $dataMensaje = array(
                      "status" => "error",
                      "code" => 200,
                      "positionErrorCode" => $m,
                      "message" => "Error en teléfono de personal de contacto"
                    );
                    break;
                  }
                }

                if ($contadorMails == count($personalEmails) || $contadorTelefonos == count($personalTelefonos)) {
                  $contadorContacto++;
                }
              }
            } else {
              if (!preg_match($patron, $listaContactoPersonal[$i]["paterno"])) {
                $dataMensaje = array(
                  "status" => "error",
                  "code" => 200,
                  "positionErrorCode" => $i,
                  "message" => "Error en apellido paterno de personal de contacto"
                );
              }
              if (!preg_match($patron, $listaContactoPersonal[$i]["materno"])) {
                $dataMensaje = array(
                  "status" => "error",
                  "code" => 200,
                  "positionErrorCode" => $i,
                  "message" => "Error en apellido materno de personal de contacto"
                );
              }
              if (!preg_match($patron, $listaContactoPersonal[$i]["nombre"])) {
                $dataMensaje = array(
                  "status" => "error",
                  "code" => 200,
                  "positionErrorCode" => $i,
                  "message" => "Error en nombre de personal de contacto"
                );
              }
              if (!preg_match($patron, $listaContactoPersonal[$i]["area"])) {
                $dataMensaje = array(
                  "status" => "error",
                  "code" => 200,
                  "positionErrorCode" => $i,
                  "message" => "Error en area de trabajo de personal de contacto"
                );
              }
              if (!preg_match($patron, $listaContactoPersonal[$i]["cargo"])) {
                $dataMensaje = array(
                  "status" => "error",
                  "code" => 200,
                  "positionErrorCode" => $i,
                  "message" => "Error en cargo de trabajo de personal de contacto"
                );
              }
            }
          }
        }
        //return response()->json(["message" => "prueba11","code" => 200,"status" => "error"]);
        if (preg_match($patron, $creditoAsignado)) {
          if ($creditoAsignado == true) {
            $mensajeError = "";
            if (!isset($data_moneda_code)) {
              $mensajeError = "Error en seleccion de moneda (Código)";
            }
            if (!isset($data_moneda_decimales)) {
              $mensajeError = "Error en seleccion de moneda (Decimales)";
            }
            if (!preg_match($patronNumCred, $parametrosArray["txtlimiteCredito"])) {
              $mensajeError = "Error en limite de credito";
            }
            if (!preg_match($patronNum, $parametrosArray["txtdiaspagoCredit"])) {
              $mensajeError = "Error en seleccion de dias de pago";
            }
            if (!preg_match($patron, $parametrosArray["comienzaPago"])) {
              $mensajeError = "Error en seleccion de comienzo de pago";
            }
            $dataMensaje = array("status" => "error", "code" => 200, "message" => $mensajeError);
          }
        } else {
          $dataMensaje = array(
            "status" => "error",
            "code" => 200,
            "message" => "Selecciona opcion de aceptacion de creditos"
          );
        }

        //return response()->json(["message" => "prueba14","code" => 200,"status" => "error"]);
        $listaClientes = ClientesModelo::join("sos_personas AS client", "ingr_catalogo_clientes.cliente", "client.id")
          ->join("teci_pais AS ps", "client.nacionalidad", "ps.id")
          ->join("main_empresas AS emp", "ingr_catalogo_clientes.administrador", "=", "emp.id")
          ->where([
            'emp.empresa_token' => $empresa,
            'ingr_catalogo_clientes.status' => true
          ])->get();
        //return response()->json(["message" => "prueba20","code" => 200,"status" => "error"]);

        $countVerifica = 0;
        $invalidName = "";

        foreach ($listaClientes as $vListCli) {
          $nameClient_f = strtolower($JwtAuth->desencriptar($vListCli->nombre_extendido));
          $rfc_generico_f = strtolower($vListCli->rfc_generico);
          //return response()->json(["message' => $nombre_txt,"code" => 200,"status" => "error"]);
          if ($rfc_client != NULL) {
            if ($vListCli->rfc == $rfc_client) {
              ++$countVerifica;
              $invalidName = $nameClient_f;
            }
          } else if ($idtax != "") {
            if ($vListCli->tax_id == $idtax) {
              ++$countVerifica;
              $invalidName = $nameClient_f;
            }
          } else if ($vListCli->rfc_generico == $rfc_generico && $nameClient_f == $name_cliente) {
            ++$countVerifica;
            $invalidName = $nameClient_f;
          } else {
            if ($nameClient_f == $name_cliente) {
              ++$countVerifica;
              $invalidName = $nameClient_f;
            }
          }
        }
        //return response()->json(["message' => 'prueba 3',"code" => 200,"status" => "error"]);
        //if ($countVerifica == 0) {
        $countVerif = true;
        if ($countVerif == true) {
          $tknPClient = $JwtAuth->encriptarToken(
            $fechaAlta,
            $name_cliente,
            $comercial_nombre,
            $sitio_web,
            $pais_txt,
            $rfc_client
          );

          $pais_txt = NULL;
          if ($radioClient == "extranjero") {
            $selectPais = DB::select("SELECT id FROM teci_pais WHERE token_pais = ?", [$paistoken]);
            $pais_txt = $selectPais[0]->id;
          } else if ($radioClient == "nacional") {
            $pais_txt = "118";
          }


          $insertClient = DB::table("sos_personas")
            ->insert(array(
              "token_personas" => $tknPClient,
              "nombre_extendido" => $JwtAuth->encriptar($name_cliente),
              "nombre_com" => $comercial_nombre != "" ? $JwtAuth->encriptar($comercial_nombre) : NULL,
              "sitio_web" => $sitio_web != "" ? $JwtAuth->encriptar($sitio_web) : NULL,
              "nacionalidad" => $pais_txt,
              "rfc_generico" => $rfc_generico,
              "rfc" => $rfc_client,
              "tax_id" => $idtax,
              "curp" => $curp != "" ? $JwtAuth->encriptar($curp) : NULL,
            ));
          //return response()->json(["message" => "prueba21","code" => 200,"status" => "error"]);
          if ($insertClient) {
            $identClient = DB::table("sos_personas")->where("token_personas", $tknPClient)->value("id");
            $selectFCobro = DB::table("teci_forma_pago")->where("token_formapago", $formaCobroAltaClient)->value("id");
            $formaCobroAsignada =  $decideformaCobro == true ? $selectFCobro : NULL;
            $selectRegFisc = DB::table("sos_regimen_fiscal")->where("token_regimen_fiscal", $tknRegimenFiscal)->value("id");
            $tokenClient = $JwtAuth->encriptarToken($formaCobroAltaClient, $folio_client . $identClient . $formaCobroAsignada . $selectEmp[0]->id);

            $tiene_docs_fiscales = $parametrosArray["tiene_docs_fiscales"] == true ? TRUE : FALSE;
            $constsitfiscal = file_exists($request->file("docSitFiscal")) ? $JwtAuth->encriptar($folio_client . "-" . $fechaAlta . '-' . $request->file("docSitFiscal")->getClientOriginalName()) : "";
            $cumplimiento = file_exists($request->file("docCumpObFisc")) ? $JwtAuth->encriptar($folio_client . "-" . $fechaAlta . '-' . $request->file("docCumpObFisc")->getClientOriginalName()) : "";
            $valnoCargaDocsFiscalesRazon = $parametrosArray["valnoCargaDocsFiscalesRazon"] != "" ? $JwtAuth->encriptar($parametrosArray["valnoCargaDocsFiscalesRazon"]) : NULL;

            //return response()->json(["message" => "prueba22","code" => 200,"status" => "error"]);
            $creaKliente = new ClientesModelo();
            $creaKliente->token_cat_clientes = $tokenClient;
            $creaKliente->folio = $folio_nuevo;
            $creaKliente->post_folio = $post_folio;
            $creaKliente->temp_folio = NULL;
            $creaKliente->authorized = TRUE;
            $creaKliente->fechaAlta = $fechaAlta;
            $creaKliente->cliente = $identClient;
            $creaKliente->subClase = $subtipoClient == "clientMoral" ? "PM" : "PF";
            $creaKliente->lista_precios = NULL;
            $creaKliente->tiene_docs_fiscales = $tiene_docs_fiscales;
            $creaKliente->const_sit_fiscal = $constsitfiscal;
            $creaKliente->opinion_cumplimiento = $cumplimiento;
            $creaKliente->no_cuenta_fiscales = $valnoCargaDocsFiscalesRazon;
            $creaKliente->regimen_fiscal = $selectRegFisc;
            $creaKliente->forma_cobro = $formaCobroAsignada;
            $creaKliente->emisionFacturas = $emisionFacturas;
            $creaKliente->envioArtAfterCobro = $envioArtAfterCobro;
            $creaKliente->status = TRUE;
            $creaKliente->fecha_delete_client = "";
            $creaKliente->administrador = $selectEmp[0]->id;
            $saveClient = $creaKliente->save();

            if ($saveClient) {
              $selectClientCat = DB::select("SELECT id FROM ingr_catalogo_clientes WHERE token_cat_clientes = ?", [$tokenClient]);
              $contadorInsertUbicaciones = 0;

              if ($radioClient == 'extranjero') {
                $tipo_direccion = 'dirección fiscal';
                $cpostalDir = $JwtAuth->encriptar($cod_postal);
                $clasificacionDir = $JwtAuth->encriptar("matriz");
                $tokenCDir = $JwtAuth->encriptarToken($fechaAlta, $cpostalDir, $clasificacionDir);

                $fisinsertDir = DB::table("teci_direcciones")
                  ->insert(array(
                    "token_direccion" => $tokenCDir,
                    "tipo_direccion" => $tipo_direccion,
                    "clase" => $clasificacionDir,
                    "cod_postalext" => $cpostalDir,
                    "pais" => $pais_txt,
                    "cliente" => $selectClientCat[0]->id,
                    "status" => TRUE,
                    "administrador" => $selectEmp[0]->id,
                  ));
                if ($fisinsertDir) {
                  $contadorInsertUbicaciones++;
                }
              } else {
                if (count($listnewdireccionNac) != 0) {
                  for ($nd = 0; $nd < count($listnewdireccionNac); $nd++) {
                    $listnew_estado = $listnewdireccionNac[$nd]["estado"];
                    $listnew_municipio = $listnewdireccionNac[$nd]["municipio"];
                    $listnew_codigo_postal = $listnewdireccionNac[$nd]["codigo_postal"];
                    $listnew_colonia = $listnewdireccionNac[$nd]["colonia"];

                    $tipo_direccion = "dirección fiscal";
                    $clasificacionDir = $JwtAuth->encriptar("matriz");
                    $tokenCDir = $JwtAuth->encriptarToken($fechaAlta, $listnew_estado, $listnew_municipio, $listnew_codigo_postal, $listnew_colonia, $clasificacionDir);
                    $fisinsertDir = DB::table("teci_direcciones")
                      ->insert(array(
                        "token_direccion" => $tokenCDir,
                        "tipo_direccion" => $tipo_direccion,
                        "clase" => $clasificacionDir,
                        "pais" => 118,
                        "estado_edit" => $JwtAuth->encriptar($listnew_estado),
                        "municipio_edit" => $JwtAuth->encriptar($listnew_municipio),
                        "c_postal_edit" => $listnew_codigo_postal,
                        "colonia_edit" => $JwtAuth->encriptar($listnew_colonia),
                        "adicional" => "no_api_found",
                        "cliente" => $selectClientCat[0]->id,
                        "status" => TRUE,
                        "administrador" => $selectEmp[0]->id,
                      ));
                  }
                } else {
                  $tipo_direccion = "dirección fiscal";
                  $clasificacionDir = $JwtAuth->encriptar("matriz");
                  $tokenCDir = $JwtAuth->encriptarToken($fechaAlta, $dipomex_cod_postal_estado, $dipomex_cod_postal_municipio, $dipomex_cod_postal_cp, $dipomex_cod_postal_colonia_vinculada, $clasificacionDir);
                  $listnewdireccionNac = $parametrosArray["listnewdireccionNac"];
                  $fisinsertDir = DB::table("teci_direcciones")
                    ->insert(array(
                      "token_direccion" => $tokenCDir,
                      "tipo_direccion" => $tipo_direccion,
                      "clase" => $clasificacionDir,
                      "pais" => 118,
                      "estado_edit" => $JwtAuth->encriptar($dipomex_cod_postal_estado),
                      "municipio_edit" => $JwtAuth->encriptar($dipomex_cod_postal_municipio),
                      "c_postal_edit" => $dipomex_cod_postal_cp,
                      "colonia_edit" => $JwtAuth->encriptar($dipomex_cod_postal_colonia_vinculada),
                      "adicional" => "api",
                      "cliente" => $selectClientCat[0]->id,
                      "status" => TRUE,
                      "administrador" => $selectEmp[0]->id,
                    ));
                }

                if ($fisinsertDir) {
                  $contadorInsertUbicaciones++;
                }
              }

              $contadorInsertContacto = 0;
              //return response()->json(["message" => "prueba24","code" => 200,"status" => "error"]);
              if ($decideinfocontacto == true) {
                for ($i = 0; $i < count($listaContactoPersonal); $i++) {
                  $contArea = $JwtAuth->encriptar($listaContactoPersonal[$i]['area']); //area
                  $contCargo = $JwtAuth->encriptar($listaContactoPersonal[$i]['cargo']);
                  $contApePaterno = $JwtAuth->encriptar($listaContactoPersonal[$i]['paterno']);
                  $contApeMaterno = $JwtAuth->encriptar($listaContactoPersonal[$i]['materno']);
                  $contNombre = $JwtAuth->encriptar($listaContactoPersonal[$i]['nombre']);

                  $tokenPersonasPersonal = $JwtAuth->encriptarToken($contArea . '/' . $contCargo . '/' . $contApePaterno . '/' . $contApeMaterno . '/' . $selectEmp[0]->id . '/' . $contArea);
                  $insertapersonalpersonas = DB::table('sos_personas')
                    ->insert(array("token_personas" => $tokenPersonasPersonal, "paterno" => $contApePaterno, "materno" => $contApeMaterno, "nombre" => $contNombre));

                  $selectpersonalpersonas = DB::select("SELECT id FROM sos_personas WHERE token_personas = ?", [$tokenPersonasPersonal]);
                  $tokenPersonal = $JwtAuth->encriptarToken($contApePaterno . '/' . $contNombre . '/' . $contApeMaterno . '/' . $selectEmp[0]->id . '/' . $contArea);
                  $insertapersonal = DB::table('in_egr_contacto_cliente_proveedor')->insert(
                    array(
                      "token_contacto" => $tokenPersonal,
                      "fecha_alta_contacto" => time(),
                      "folio_contacto" => $i,
                      "area_contacto" => $contArea,
                      "cargo_contacto" => $contCargo,
                      "nombre" => $selectpersonalpersonas[0]->id,
                      "cat_clientes" => $selectClientCat[0]->id,
                      "status" => TRUE,
                      "fecha_delete" => NULL
                    )
                  );
                  $selectContacto = DB::select("SELECT id FROM in_egr_contacto_cliente_proveedor WHERE token_contacto = ?", [$tokenPersonal]);
                  $cont_list_phone = 0;
                  $personalTelefonos = $listaContactoPersonal[$i]['telefonos'];
                  if (count($personalTelefonos) != 0) {
                    for ($t = 0; $t < count($personalTelefonos); $t++) {
                      $contTelefono = $JwtAuth->encriptar($personalTelefonos[$t]['telefono_complete']);
                      $contExtension = $personalTelefonos[$t]['extension'] != '' ? $JwtAuth->encriptar($personalTelefonos[$t]['extension']) : NULL;
                      $tokentel = $JwtAuth->encriptarToken($tokenPersonal . $contTelefono);
                      $principal = $t == 0 ? TRUE : FALSE;
                      //return response()->json(['message' => $personalTelefonos[$t]["etiqueta"],'code' => 200,'status' => 'error']);
                      $insertasos_personas_telefonos = DB::table('sos_personas_telefonos')
                        ->insert(array(
                          "token_telefono" => $tokentel,
                          "contacto_cliente_prov" => $selectContacto[0]->id,
                          //"icono" => $personalTelefonos[$t]["icon"],	
                          "etiqueta" => $personalTelefonos[$t]["etiqueta"],
                          "cod_pais" => 52,
                          "telefono" => $contTelefono,
                          "principal" => $principal,
                          "extension" => $contExtension,
                          "status_telefono" => TRUE,
                          "fecha_delete_tel" => NULL,
                        ));
                      ++$cont_list_phone;
                    }
                  }

                  $personalEmails = $listaContactoPersonal[$i]['emails'];
                  $cont_list_mails = 0;
                  if (count($personalEmails) != 0) {
                    for ($m = 0; $m < count($personalEmails); $m++) {
                      $contEmail = $JwtAuth->encriptar($personalEmails[$m]);
                      $tokenEmail = $JwtAuth->encriptarToken($personalEmails[$m], $contEmail, $selectContacto[0]->id);
                      $insertasos_personas_correos = DB::table('sos_personas_correos')
                        ->insert(array(
                          "token_correo" => $tokenEmail,
                          "contacto_cliente_prov" => $selectContacto[0]->id,
                          "correo" => $contEmail,
                          "status_correo" => TRUE,
                          "fecha_delete_correo" => NULL,
                        ));
                      ++$cont_list_mails;
                    }
                  }

                  if ($cont_list_phone > 0 || $cont_list_mails > 0) {
                    ++$contadorInsertContacto;
                  }
                }
              }

              $tokenCreditos = $JwtAuth->encriptarToken($selectClientCat[0]->id . $fechaAlta . $creditoAsignado);
              $cred_registrado = "";
              if ($creditoAsignado == true) {
                $insertaCredito = DB::table("in_egr_creditos")
                  ->insert(array(
                    "token_creditos" => $tokenCreditos,
                    "cliente" => $selectClientCat[0]->id,
                    "aceptacredito" => TRUE,
                    "moneda_code" => $data_moneda_code,
                    "moneda_decimales" => $data_moneda_decimales,
                    "limite" => $txtlimiteCredito,
                    "dias" => $txtdiasCobroCredit,
                    "comienza" => $selectComienzaCobroClient,
                  ));
                $cred_registrado = "reg_true";
              } else {
                $cred_registrado = "reg_false";
              }

              //return response()->json(["message" => "prueba25","code" => 200,"status" => "error"]);
              if ($contadorInsertUbicaciones > 0 && $contadorInsertContacto == count($listaContactoPersonal) && ($cred_registrado == "reg_true" || $cred_registrado == "reg_false")) {
                //return response()->json(["message" => "prueba26","code" => 200,"status" => "error"]);
                $filepath = $selectEmp[0]->root_tkn . "/0001-cpc/catalogos/clientes/" . $folio_client . "-" . $fechaAlta . "/";
                //return response()->json(["message" => "prueba27","code" => 200,"status" => "error"]);
                if (!file_exists(storage_path("/root/" . $filepath))) {
                  Storage::disk("root")->makeDirectory($filepath, 0777, true, true);
                }
                if (file_exists($request->file('imagenAltaPdfFiscal'))) {
                  $namesitfiscal = $fechaAlta . '-' . $request->file('imagenAltaPdfFiscal')->getClientOriginalName();
                  $typesitfiscal = $JwtAuth->getExtensionDoc($request->file('imagenAltaPdfFiscal')->getClientMimeType());
                  $tkn_doc_sitfiscal = $JwtAuth->encriptarToken($tokenClient, $usuario, $empresa, $namesitfiscal);
                  $JwtAuth->registraDocsCliente($tokenClient, $tkn_doc_sitfiscal, "fcsf", $namesitfiscal, $typesitfiscal);
                  Storage::putFileAs("/public/root/" . $filepath, $request->file('imagenAltaPdfFiscal'), $namesitfiscal);
                }

                if (file_exists($request->file('imagenAltaPdfCumplimientoObFiscales'))) {
                  $namecumplimiento = $fechaAlta . '-' . $request->file('imagenAltaPdfCumplimientoObFiscales')->getClientOriginalName();
                  $typecumplimiento = $JwtAuth->getExtensionDoc($request->file('imagenAltaPdfCumplimientoObFiscales')->getClientMimeType());
                  $tkn_doc_cumplimiento = $JwtAuth->encriptarToken($tokenClient, $usuario, $empresa, $namecumplimiento);
                  $JwtAuth->registraDocsCliente($tokenClient, $tkn_doc_cumplimiento, "cuof", $namecumplimiento, $typecumplimiento);
                  Storage::putFileAs("/public/root/" . $filepath, $request->file('imagenAltaPdfCumplimientoObFiscales'), $namecumplimiento);
                }

                if (file_exists($request->file('imagenAltaContratos'))) {
                  $namecontrato = $fechaAlta . '-' . $request->file('imagenAltaContratos')->getClientOriginalName();
                  $typecontrato = $JwtAuth->getExtensionDoc($request->file('imagenAltaContratos')->getClientMimeType());
                  $tkn_doc_contrato = $JwtAuth->encriptarToken($tokenClient, $usuario, $empresa, $namecontrato);
                  $JwtAuth->registraDocsCliente($tokenClient, $tkn_doc_contrato, "fcnt", $namecontrato, $typecontrato);
                  Storage::putFileAs("/public/root/" . $filepath, $request->file('imagenAltaContratos'), $namecontrato);
                }

                if (isset($_FILES['files_anexos']) && !empty($_FILES['files_anexos'])) {
                  $anexo_archivos = $_FILES["files_anexos"];
                  $anexo_archivos_strings = json_decode(json_encode($_FILES["files_anexos"]["name"]));
                  if (count($anexo_archivos_strings) > 0) {
                    for ($i = 0; $i < count($anexo_archivos_strings); $i++) {
                      $docAnexo_temporal = $anexo_archivos["tmp_name"][$i];
                      $docAnexo_name = "anexos/" . $anexo_archivos["name"][$i];
                      $docAnexo_type = $JwtAuth->getExtensionDoc($anexo_archivos["type"][$i]);
                      $docAnexo_tknn = $JwtAuth->encriptarToken($tokenClient, $usuario, $empresa, $docAnexo_name);
                      $JwtAuth->registraDocsCliente($tokenClient, $docAnexo_tknn, "anex", $docAnexo_name, $docAnexo_type);
                      Storage::putFileAs("/public/root/" . $filepath, $docAnexo_temporal, $docAnexo_name);
                    }
                  }
                }
                //return response()->json(["message" => "prueba31","code" => 200,"status" => "error"]);
                QRCode::text($tokenClient)->setOutfile(
                  Storage::path("public/root/" . $filepath . $folio_client . " - " . $fechaAlta . "-QRCode.png")
                )->png();
                //$cumplimiento;
                //$formaPagoClabeInterbank;
                //return response()->json(["message" => "prueba32","code" => 200,"status" => "error"]);
                $JwtAuth->insertBitacoraActividad(
                  "egresos",
                  "catalogos",
                  "clientes",
                  $folio_client,
                  "registro en el catalogo de clientes",
                  $empresa,
                  $usuario
                );
                //return response()->json(["message" => "prueba33","code" => 200,"status" => "error"]);
                if (count($folioSistema) == 0) {
                  $insertSistema = DB::table("sos_last_folders")
                    ->insert(array(
                      "ing_clientes" => TRUE,
                      "folder" => 1,
                      "post_folder" => $post_folio,
                      "empresa" => $selectEmp[0]->id,
                    ));
                } else {
                  $regFolder = DB::table("sos_last_folders AS last")
                    ->join("main_empresas AS emp", "last.empresa", "=", "emp.id")
                    ->where([
                      'last.ing_clientes' => TRUE,
                      'emp.empresa_token' => $empresa,
                    ])
                    ->limit(1)->update(
                      array(
                        'last.folder' => $folio_nuevo,
                        'last.post_folder' => $post_folio,
                      )
                    );
                }
                //return response()->json(["message" => "prueba34","code" => 200,"status" => "error"]);
                $dataMensaje = array(
                  "status" => 'success',
                  "code" => 200,
                  "message" => "Cliente registrado satisfactoriamente con el folio " . $folio_client
                );
              } else {
                $dataMensaje = array(
                  "status" => "error",
                  "code" => 200,
                  "message" => "Datos de personal de contacto/direcciones/creditos de este cliente no fueron guardados debido a problemas internos, comuniquese a soporte para más información"
                );
              }
            } else {
              $dataMensaje = array(
                "status" => "error",
                "code" => 200,
                "message" => "Datos generales de este cliente no fueron guardados debido a problemas internos, comuniquese a soporte para más información"
              );
            }
          } else {
            $dataMensaje = array(
              "status" => "error",
              "code" => 200,
              "message" => "Datos generales de este cliente no fueron guardados debido a problemas internos, comuniquese a soporte para más información"
            );
          }
        } else {
          $dataMensaje = array(
            "status" => "error",
            "code" => 200,
            "message" => "ya existe un cliente con esta información"
          );
        }
      }
    } else {
      $dataMensaje = array(
        "status" => "error",
        "code" => 200,
        "message" => "Los datos no son correctos"
      );
    }
    return response()->json($dataMensaje, $dataMensaje["code"]);
  }*/
}