<?php

namespace App\Http\Controllers;

/*header('Access-Control-Allow-Origin: *');
header("Access-Control-Allow-Headers: X-API-KEY, Origin, X-Requested-With, Content-Type, Accept, Access-Control-Request-Method");
header("Access-Control-Allow-Methods: GET, POST, OPTIONS, PUT, DELETE");
header("Allow: GET, POST, OPTIONS, PUT, DELETE");*/

use Illuminate\Http\Request;
use Illuminate\Support\Facades\Storage;
use Illuminate\Http\Response;
use App\Models\DescuentosModelo;
use App\Models\ServiciosModelo;
use App\Models\ProductosModelo;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Str;

class INGR_DescuentosController extends Controller{
  public function folioMaxDescuento(Request $request){
    $empresa = $request->get('malchut_ctx')->malchut_hotam;
    $usuario = $request->get('user_auth')->keter_davidic;

    if (!$empresa) {
      return response()->json(['status' => 'error','message' => 'Usuario no autenticado, debe seleccionar una empresa'], 428);
    }

    if (!$usuario) {
      return response()->json(['status' => 'error','message' => 'Usuario no autenticado'], 401);
    }

    $empresa_id = DB::table("main_empresas")->where('empresa_token',$empresa)->value("id");

    $JwtAuth = new \App\Helpers\JwtAuth();
    $folioMax = DescuentosModelo::where("empresa",$empresa_id)
    ->lockForUpdate()->max('folio');
    //$folioAuxiliar = $maxAuxiliar ? $maxAuxiliar + 1 : 1;

    return response()->json([
      'folioCompleto' => $JwtAuth->generar($folioMax),
      'folio' => $folioMax,
      'codigo' => 200,
      'status' => 'success'
    ]);
  }

  public function folioNewRegDescuento(Request $request){
    $empresa = $request->get('malchut_ctx')->malchut_hotam;
    $usuario = $request->get('user_auth')->keter_davidic;

    if (!$empresa) {
      return response()->json(['status' => 'error','message' => 'Usuario no autenticado, debe seleccionar una empresa'], 428);
    }

    if (!$usuario) {
      return response()->json(['status' => 'error','message' => 'Usuario no autenticado'], 401);
    }

    $empresa_id = DB::table("main_empresas")->where('empresa_token',$empresa)->value("id");

    $JwtAuth = new \App\Helpers\JwtAuth();
    $folioDesc = DescuentosModelo::where("empresa",$empresa_id)
    ->lockForUpdate()->max('folio');
    $folioMax = $folioDesc ? $folioDesc + 1 : 1;

    return response()->json([
      'folioCompleto' => $JwtAuth->generar($folioMax),
      'folio' => $folioMax,
      'codigo' => 200,
      'status' => 'success'
    ]);
  }

  public function listaDescuentos(Request $request){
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
				'message' => 'Los datos recibidos son incorrectos, favor de verificarlos',
				'errors' => $validate->errors()
			);
    } else {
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
      
      $queryDesc = DescuentosModelo::join("main_empresas AS emp", "ingr_catalogo_descuentos.empresa", "=", "emp.id")
      ->join("main_empresa_usuario AS empuser", "emp.id", "=", "empuser.empresa")
      ->join("teci_usuarios_catalogo AS users", "empuser.usuario", "=", "users.id")
      ->where([
        "ingr_catalogo_descuentos.status_activacion" => TRUE,
        "ingr_catalogo_descuentos.status" => TRUE,
        'emp.empresa_token' => $empresa,
        'users.usuario_token' => $usuario,
      ])
      ->when($periodo != 'all_partidas', function ($query) use ($fechaInicio, $fechaFin) {
        return $query->whereBetween("ingr_catalogo_descuentos.descuento_fecha_contabilizacion", [$fechaInicio, $fechaFin]);
      })
      ->get();

      if ($queryDesc->isEmpty()) {
        $dataMensaje = array(
          'code' => 200,
          'status' => 'error',
          'message' => 'No se encontraron descuentos registrados'
        );
      } else {
        $JwtAuth = new \App\Helpers\JwtAuth();
        $arrayDescuentos = [];

        foreach ($queryDesc as $vDescu) {
          $arrayDescuentos[] = [
            "token_descuentos" => $vDescu->token_descuentos,
            "folio" => "DESC-" . $JwtAuth->generarFolio($vDescu->folio),
            "fecha_contabilizacion" => $vDescu->descuento_fecha_contabilizacion ? $JwtAuth->mostrarUnixAFechaMexico($vDescu->descuento_fecha_contabilizacion) : '',
            "alias" => $JwtAuth->desencriptar($vDescu->alias),
            "concepto" => $JwtAuth->desencriptar($vDescu->concepto),
            "cuo_porc" => $vDescu->cuo_porc == 'c' ? 'cuota' : 'porcentaje',
            "cantidad_base" => $JwtAuth->desencriptar($vDescu->cantidad_base),
            "aplicacion" => $vDescu->aplicacion == 'usa' ? 'eventual' : ($vDescu->aplicacion == 'ind' ? 'indeterminado' : 'determinado'),
            "fecha_inicio" => $vDescu->fecha_inicio != '-' ? $JwtAuth->mostrarUnixAFechaMexico($vDescu->fecha_inicio) : '-',
            "fecha_fin" => $vDescu->fecha_fin != '-' ? $JwtAuth->mostrarUnixAFechaMexico($vDescu->fecha_fin) : '-',
            "fecha_activacion" => $vDescu->fecha_activacion ? $JwtAuth->mostrarUnixAFechaMexico($vDescu->fecha_activacion) : '',
            "vinculacion" => false,
          ];
        }
        $dataMensaje = array(
          "status" => "success",
          "code" => 200,
          "descuentos" => $arrayDescuentos
        );
      }
    }
    return response()->json($dataMensaje, $dataMensaje['code']);
  }

  public function listaDescuentosDeact(Request $request){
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
				'message' => 'Los datos recibidos son incorrectos, favor de verificarlos',
				'errors' => $validate->errors()
			);
    } else {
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
      
      $queryDisabledDesc = DescuentosModelo::join("main_empresas AS emp", "ingr_catalogo_descuentos.empresa", "=", "emp.id")
      ->join("main_empresa_usuario AS empuser", "emp.id", "=", "empuser.empresa")
      ->join("teci_usuarios_catalogo AS users", "empuser.usuario", "=", "users.id")
      ->where([
        "ingr_catalogo_descuentos.status_activacion" => FALSE,
        "ingr_catalogo_descuentos.status" => TRUE,
        'emp.empresa_token' => $empresa,
        'users.usuario_token' => $usuario
      ])
      ->when($periodo != 'all_partidas', function ($query) use ($fechaInicio, $fechaFin) {
        return $query->whereBetween("ingr_catalogo_descuentos.descuento_fecha_contabilizacion", [$fechaInicio, $fechaFin]);
      })
      ->get();

      if ($queryDisabledDesc->isEmpty()) {
        $dataMensaje = array(
          'code' => 200,
          'status' => 'error',
          'message' => 'No se encontraron descuentos deshabilitados registrados'
        );
      } else {
        $JwtAuth = new \App\Helpers\JwtAuth();
        $arrayDescuentos = [];

        foreach ($queryDisabledDesc as $vDescu) {
          //da_te_default_timezone_set($value->zona_horaria);
          $arrayDescuentos[] = [
            "token_descuentos" => $vDescu->token_descuentos,
            "folio" => "DESC-" . $JwtAuth->generarFolio($vDescu->folio),
            "fecha_contabilizacion" => $vDescu->descuento_fecha_contabilizacion ? $JwtAuth->mostrarUnixAFechaMexico($vDescu->descuento_fecha_contabilizacion) : '',
            "alias" => $JwtAuth->desencriptar($vDescu->alias),
            "concepto" => $JwtAuth->desencriptar($vDescu->concepto),
            "cuo_porc" => $vDescu->cuo_porc == 'c' ? 'cuota' : 'porcentaje',
            "cantidad_base" => $JwtAuth->desencriptar($vDescu->cantidad_base),
            "aplicacion" => $vDescu->aplicacion == 'usa' ? 'eventual' : ($vDescu->aplicacion == 'ind' ? 'indeterminado' : 'determinado'),
            "fecha_inicio" => $vDescu->fecha_inicio != '-' ? $JwtAuth->mostrarUnixAFechaMexico($vDescu->fecha_inicio) : '-',
            "fecha_fin" => $vDescu->fecha_fin != '-' ? $JwtAuth->mostrarUnixAFechaMexico($vDescu->fecha_fin) : '-',
            "fecha_activacion" => $vDescu->fecha_activacion ? $JwtAuth->mostrarUnixAFechaMexico($vDescu->fecha_activacion) : '',
          ];
        }
        $dataMensaje = array(
          "status" => "success",
          "code" => 200,
          "descuentos" => $arrayDescuentos
        );
      }
    }
    return response()->json($dataMensaje, $dataMensaje['code']);
  }

  public function verDescuento(Request $request){
    $empresa = $request->get('malchut_ctx')->malchut_hotam;
    $usuario = $request->get('user_auth')->keter_davidic;

    if (!$empresa) {
      return response()->json(['status' => 'error','message' => 'Usuario no autenticado, debe seleccionar una empresa'], 428);
    }

    if (!$usuario) {
      return response()->json(['status' => 'error','message' => 'Usuario no autenticado'], 401);
    }

    $validate = \Validator::make($request->all(),[
      'token_descuento' => 'required|string'
    ]);

    if ($validate->fails()) {
			$dataMensaje = array(
				'status' => 'error',
				'code' => 200,
				'message' => 'Los datos recibidos son incorrectos, favor de verificarlos',
				'errors' => $validate->errors()
			);
    } else {
      $token_descuento = $request->input('token_descuento');
      
      $infoDescu = DescuentosModelo::join("main_empresas AS emp", "ingr_catalogo_descuentos.empresa", "=", "emp.id")
      ->join("main_empresa_usuario AS empuser", "emp.id", "=", "empuser.empresa")
      ->join("teci_usuarios_catalogo AS users", "empuser.usuario", "=", "users.id")
      ->where([
        'ingr_catalogo_descuentos.token_descuentos' => $token_descuento,
        //'ingr_catalogo_descuentos.status' => TRUE,
        'emp.empresa_token' => $empresa,
        'users.usuario_token' => $usuario,
      ])
      ->select("ingr_catalogo_descuentos.*")
      ->first();

      if (!$infoDescu) {
        $dataMensaje = array(
          'code' => 200,
          'status' => 'error',
          'message' => 'No se encontraron descuentos registrados'
        );
      } else {
        $JwtAuth = new \App\Helpers\JwtAuth();
        $detalleDescuento = [];

        /*$ventasDescuento = DB::select("SELECT venta_desc.id FROM ingr_ventas_descu_promo AS venta_desc
                      JOIN ingr_catalogo_descuentos AS descu WHERE venta_desc.descuento =  descu.id
                      AND descu.token_descuentos = ?", [$detailDescuento->token_descuentos]);*/

        $infoVentas = [];
        $ventasDescuento = DB::table("ingr_ventas AS vntIngr")//det_venta ingr_ventas_detalle  	venta_raiz 	ingr_ventas
        ->join("ingr_ventas_detalle AS vtnDet", "vntIngr.id", "=", "vtnDet.venta_raiz")
        ->join("ingr_ventas_descu_promo AS vntDesc", "vtnDet.id", "=", "vntDesc.det_venta")

        ->join("sos_last_folders_series AS ser", "vntIngr.serie", "=", "ser.id")
        ->join("sos_last_folders_subseries AS subser", "vntIngr.subserie", "=", "subser.id")
        ->where('vntDesc.descuento',$infoDescu->id)
        ->get();

        foreach ($ventasDescuento as $vntFor) {
          $folio_vent_general = $vntFor->serie_principal . "-" .$JwtAuth->generarFolio($vntFor->folio_venta).(!is_null($vntFor->post_folio) ? "-" . $vntFor->post_folio : "");
          $folio_vent_serie = $vntFor->serie_principal . "-" . $vntFor->subserie . "-" . $JwtAuth->generarFolio($vntFor->numero);
          
          $infoVentas[] = [
            "token_ventas" => $vntFor->token_ventas,
            "folio_vent_general" => $folio_vent_general,
            "folio_vent_serie" => $folio_vent_serie,
            "fecha" => $JwtAuth->mostrarUnixAFechaMexico($vntFor->fecha_registro_venta),
            //"cliente" => $resCliente,
            "lugar_entrega" => $vntFor->lugar_entrega,
            "responsable" => $vntFor->responsable,
            "caja" => $vntFor->caja,
            "created_at" => $vntFor->created_at,
            "updated_at" => $vntFor->updated_at,
            //"vendedor" => $vntFor->vendedor,
          ];

        }

        $validateVinculo = $ventasDescuento->isEmpty() ? false : true;

        if ($infoDescu->cuo_porc === 'c') {
          $cuota_percent = 'cuota';
          $txtbase = explode("$", $JwtAuth->desencriptar($infoDescu->cantidad_base));
          $res_cantidad_base = $txtbase[1];
        } else {
          $cuota_percent = 'porcentaje';
          $txtbase = explode("%", $JwtAuth->desencriptar($infoDescu->cantidad_base));
          $res_cantidad_base = $txtbase[0];
        }

        $aplicacion = match ($infoDescu->aplicacion) {
          'usa' => "eventual",
          'ind' => "pIndeterminado",
          'det' => "pDeterminado",
          default     => "",
        };

        $periodo_inicio = match ($infoDescu->aplicacion) {
          'usa' => "",
          'ind' => $JwtAuth->mostrarUnixAFechaMexico($infoDescu->fecha_inicio),
          'det' => $JwtAuth->mostrarUnixAFechaMexico($infoDescu->fecha_inicio),
          default     => "",
        };

        $periodo_fin = match ($infoDescu->aplicacion) {
          'usa' => "",
          'ind' => "",
          'det' => $JwtAuth->mostrarUnixAFechaMexico($infoDescu->fecha_fin),
          default     => "",
        };

        $activacion_status = $infoDescu->status_activacion ? true : false;

        $arrayServVigentes = array();
        $arrayServVinculados = array();
        $arrayServDeleted = array();
        $queryListServ = ServiciosModelo::join("main_empresas AS emp", "in_egr_catalogo_servicios.administrador", "=", "emp.id")
        ->join("main_empresa_usuario AS empuser", "emp.id", "=", "empuser.empresa")
        ->join("teci_usuarios_catalogo AS users", "empuser.usuario", "=", "users.id")
        ->where([
          'in_egr_catalogo_servicios.status' => TRUE,
          'in_egr_catalogo_servicios.proceso' => FALSE,
          'emp.empresa_token' => $empresa,
          'users.usuario_token' => $usuario,
        ])
        ->select("in_egr_catalogo_servicios.*")
        ->get();

        foreach ($queryListServ as $vSrvd) {
          $logo_serv = "./assets/images/catalogos/default_servicio.jpg";

          //$checkListaServ = DB::select("SELECT detdes.servicio,detdes.status,detdes.token_detalle_descuento FROM ingr_detalle_descuento AS detdes 
          //  JOIN in_egr_catalogo_servicios AS catserv 
          //  JOIN ingr_catalogo_descuentos AS descu
          //  WHERE detdes.servicio = catserv.id AND catserv.token_cat_servicios = ?
          //  AND detdes.descuento = descu.id AND descu.token_descuentos = ?",
          //  [$vSrvd->token_cat_servicios, $infoDescu->token_descuentos]
          //);
          
          $checkListaServ = DB::table("ingr_detalle_descuento")
          ->where([
            'servicio' => $vSrvd->id,
            'descuento' => $infoDescu->id
          ])
          ->select("servicio","status","token_detalle_descuento")
          ->first();

          $vincDescServ = false;
          $tokenDescDetalle = '';
          if ($checkListaServ && $checkListaServ->status) {
            $vincDescServ = true;
            $tokenDescDetalle = $checkListaServ->token_detalle_descuento;
          }

          $arrayServList = array(
            "token_cat_servicios" => $vSrvd->token_cat_servicios,
            "imagen" => $logo_serv,
            "clasificacion" => $JwtAuth->generar($vSrvd->clasificacion) . '-' . $JwtAuth->generar($vSrvd->folio_genero) . '-' . $JwtAuth->generar($vSrvd->folio),
            "servicio" => $JwtAuth->desencriptar($vSrvd->servicio),
            "clave" => $vSrvd->clave,
            "vincDescServ" => $vincDescServ,
            "tokenDescDetalle" => $tokenDescDetalle,
          );

          if ($checkListaServ) {
            if ($checkListaServ->status) {
              $arrayServVinculados[] = $arrayServList;
            } else {
              $arrayServDeleted[] = $arrayServList;
            }
          } else {
            $arrayServVigentes[] = $arrayServList;
          }
        }

        $arrayProdVigentes = array();
        $arrayProdVinculados = array();
        $arrayProdDeleted = array();
        $queryListProd = ProductosModelo::join("main_empresas AS emp", "in_egr_catalogo_productos.admin_empresa", "=", "emp.id")
        ->join("main_empresa_usuario AS empuser", "emp.id", "=", "empuser.empresa")
        ->join("teci_usuarios_catalogo AS users", "empuser.usuario", "=", "users.id")
        ->where([
          'in_egr_catalogo_productos.status' => TRUE,
          'in_egr_catalogo_productos.uso_producto' => 'v',
          'emp.empresa_token' => $empresa,
          'users.usuario_token' => $usuario,
        ])
        ->select("in_egr_catalogo_productos.*")
        ->get();

        foreach ($queryListProd as $vPrdDesc) {
          $buyList = ProductosModelo::join("eegr_compras_detalle AS detcomp", "in_egr_catalogo_productos.id", "=", "detcomp.producto")
          ->join("eegr_compras_recepcion AS recept", "detcomp.id", "=", "recept.detalle_compra")
          ->join("in_egr_establecimientos_almacen AS det_alm", "recept.id", "=", "det_alm.recepcion_compra")
          ->join("eegr_compras AS buy", "detcomp.numero_compra", "=", "buy.id")
          ->join("main_empresas AS emp", "in_egr_catalogo_productos.admin_empresa", "=", "emp.id")
          ->where([
            'buy.status_recepcion' => TRUE,
            'recept.recept_status' => TRUE,
            //'det_alm.existencia' > 0,
            'detcomp.activo_fijo' => NULL,
            'detcomp.activo_intangible' => NULL,
            'in_egr_catalogo_productos.token_cat_productos' => $vPrdDesc->token_cat_productos,
            'emp.empresa_token' => $empresa,
          ])
          ->whereRaw('det_alm.existencia != 0')
          ->orderBy('detcomp.id', 'DESC')->get();

          if (count($buyList) > 0) {
            //da_te_default_timezone_set($value->zona_horaria);
            $logo_prod = "./assets/images/catalogos/default_producto.jpg";

            //$checkListaProd = DB::select(
            //  "SELECT detdes.producto,detdes.status, 
            //              detdes.token_detalle_descuento FROM ingr_detalle_descuento AS detdes 
            //              JOIN catalogo_productos AS catprod JOIN ingr_catalogo_descuentos AS descu
            //              WHERE detdes.producto = catprod.id AND catprod.token_cat_productos = ?
            //              AND detdes.descuento = descu.id AND descu.token_descuentos = ?",
            //  [$value->token_cat_productos, $infoDescu->token_descuentos]
            //);

            $checkListaProd = DB::table("ingr_detalle_descuento")
            ->where([
              'producto' => $vPrdDesc->id,
              'descuento' => $infoDescu->id
            ])
            ->select("producto","status","token_detalle_descuento")
            ->first();

            $vincDescProd = false;
            $tokenDescDetalle = '';
            if ($checkListaProd && $checkListaProd->status) {
              $vincDescProd = true;
              $tokenDescDetalle = $checkListaProd->token_detalle_descuento;
            }

            $arrayProdVig = array(
              "token_cat_productos" => $vPrdDesc->token_cat_productos,
              "imagen" => $logo_prod,
              "clasificacion" => $JwtAuth->generar($vPrdDesc->clasificacion) . '-' . $JwtAuth->generar($vPrdDesc->folio_genero) . '-' . $JwtAuth->generar($vPrdDesc->folio),
              "producto" => $JwtAuth->desencriptar($vPrdDesc->producto),
              "clave" => $vPrdDesc->clave,
              "vincDescProd" => $vincDescProd,
              "tokenDescDetalle" => $tokenDescDetalle,
            );
            
            if ($checkListaProd) {
              if ($checkListaProd->status) {
                $arrayProdVinculados[] = $arrayProdVig;
              } else if (!$checkListaProd->status) {
                $arrayProdDeleted[] = $arrayProdVig;
              }
            } else {
              $arrayProdVigentes[] = $arrayProdVig;
            }
          }
        }

        $detalleDescuento[] = [
          "token_descuentos" => $infoDescu->token_descuentos,
          "folio_descuento" => $JwtAuth->generar($infoDescu->folio),
          "alias_descuento" => $JwtAuth->desencriptar($infoDescu->alias),
          "concepto_descuento" => $JwtAuth->desencriptar($infoDescu->concepto),
          "cuo_porc" => $cuota_percent,
          "cantidad_base" => $res_cantidad_base,
          "aplicacion" => $aplicacion,
          "periodo_inicio" => $periodo_inicio,
          "periodo_fin" => $periodo_fin,
          "status_activacion" => $activacion_status,
          "fecha_activacion" => $JwtAuth->mostrarUnixAFechaMexico($infoDescu->fecha_activacion),
          "validateVinculo" => $validateVinculo,
          "ventas_vinculadas" => $infoVentas,
          "servicios" => $arrayServVigentes,
          "serviciosVinculados" => $arrayServVinculados,
          "serviciosDeleted" => $arrayServDeleted,
          "productos" => $arrayProdVigentes,
          "productosVinculados" => $arrayProdVinculados,
          "productosDeleted" => $arrayProdDeleted,
        ];

        $dataMensaje = array(
          'datosDescuento' => $detalleDescuento,
          'code' => 200,
          'status' => 'success'
        );
      }
    }
    return response()->json($dataMensaje, $dataMensaje['code']);
  }

  public function stopDescuento(Request $request){
    $empresa = $request->get('malchut_ctx')->malchut_hotam;
    $usuario = $request->get('user_auth')->keter_davidic;

    if (!$empresa) {
      return response()->json(['status' => 'error','message' => 'Usuario no autenticado, debe seleccionar una empresa'], 428);
    }

    if (!$usuario) {
      return response()->json(['status' => 'error','message' => 'Usuario no autenticado'], 401);
    }

    $validate = \Validator::make($request->all(),[
      'token_descuento' => 'required|string'
    ]);

    if ($validate->fails()) {
			$dataMensaje = array(
				'status' => 'error',
				'code' => 200,
				'message' => 'Los datos recibidos son incorrectos, favor de verificarlos',
				'errors' => $validate->errors()
			);
    } else {
      $token_descuento = $request->input('token_descuento');
      
      $infoDescuento = DescuentosModelo::join("main_empresas AS emp", "ingr_catalogo_descuentos.empresa", "emp.id")
      ->join("main_empresa_usuario AS empuser", "emp.id", "=", "empuser.empresa")
      ->join("teci_usuarios_catalogo AS users", "empuser.usuario", "=", "users.id")
      ->where([
        'ingr_catalogo_descuentos.token_descuentos' => $token_descuento,
        'ingr_catalogo_descuentos.status' => TRUE,
        'emp.empresa_token' => $empresa,
        'users.usuario_token' => $usuario
      ])
      ->select("ingr_catalogo_descuentos.*")
      ->first();

      if (!$infoDescuento) {
        $dataMensaje = array(
          'code' => 200,
          'status' => 'error',
          'message' => 'No se encontraron descuentos registrados'
        );
      } else {
        $JwtAuth = new \App\Helpers\JwtAuth();

        $tiempo = time();
        $updatedDesc = DB::table("ingr_catalogo_descuentos")
        ->where('id',$infoDescuento->id)
        ->limit(1)->update(array(
          "fecha_activacion" => $tiempo,
          "status_activacion" => FALSE,
        ));

        if ($updatedDesc) {
          $queryDetDesc = DB::table("ingr_detalle_descuento")
          ->where('descuento',$infoDescuento->id)
          ->get();

          $contadorDescuentosDetalle = 0;
          //echo count($queryDetDesc);
          foreach ($queryDetDesc as $dDescDet) {
            $updateDetalleDesc = DB::table('ingr_detalle_descuento')
            ->where('id',$dDescDet->id)
            ->limit(1)->update(array(
              "fecha_activacion" => $tiempo,
              "status_activacion" => FALSE,
            ));

            if ($updateDetalleDesc) {
              ++$contadorDescuentosDetalle;
            }
          }

          if ($updatedDesc && $contadorDescuentosDetalle == count($queryDetDesc)) {
            $dataMensaje = array(
              'message' => 'Descuento deshabilitado',
              'code' => 200,
              'status' => 'success'
            );
          }
        } else {
          $dataMensaje = array(
            'message' => 'Descuento no deshabilitado, intente mas tarde o comuniquese a soporte',
            'code' => 200,
            'status' => 'error'
          );
        }
      }
    }
    return response()->json($dataMensaje, $dataMensaje['code']);
  }

  public function habilitarDescuento(Request $request){
    $empresa = $request->get('malchut_ctx')->malchut_hotam;
    $usuario = $request->get('user_auth')->keter_davidic;

    if (!$empresa) {
      return response()->json(['status' => 'error','message' => 'Usuario no autenticado, debe seleccionar una empresa'], 428);
    }

    if (!$usuario) {
      return response()->json(['status' => 'error','message' => 'Usuario no autenticado'], 401);
    }

    $validate = \Validator::make($request->all(),[
      'token_descuento' => 'required|string'
    ]);

    if ($validate->fails()) {
			$dataMensaje = array(
				'status' => 'error',
				'code' => 200,
				'message' => 'Los datos recibidos son incorrectos, favor de verificarlos',
				'errors' => $validate->errors()
			);
    } else {
      $token_descuento = $request->input('token_descuento');
      
      $infoDescuento = DescuentosModelo::join("main_empresas AS emp", "ingr_catalogo_descuentos.empresa", "emp.id")
      ->join("main_empresa_usuario AS empuser", "emp.id", "empuser.empresa")
      ->join("vhum_empleados_catalogo AS pers", "empuser.personal", "pers.id")
      ->join("teci_usuarios_catalogo AS users", "pers.usuario", "users.id")
      ->where([
        'ingr_catalogo_descuentos.token_descuentos' => $token_descuento,
        'ingr_catalogo_descuentos.status' => TRUE,
        'emp.empresa_token' => $empresa,
        'users.usuario_token' => $usuario,
      ])
      ->select("ingr_catalogo_descuentos.*")
      ->get();

      if (!$infoDescuento) {
        $dataMensaje = array(
          'code' => 200,
          'status' => 'error',
          'message' => 'No se encontraron descuentos registrados'
        );
      } else {
        $JwtAuth = new \App\Helpers\JwtAuth();

        $tiempo = time();
        $updatedDesc = DB::table("ingr_catalogo_descuentos")
        ->where('id',$infoDescuento->id)
        ->limit(1)->update(array(
          "fecha_activacion" => $tiempo,
          "status_activacion" => TRUE,
        ));

        if ($updatedDesc) {
          $queryDetDesc = DB::table("ingr_detalle_descuento")
          ->where('descuento',$infoDescuento->id)
          ->get();

          $contadorDescuentosDetalle = 0;

          foreach ($queryDetDesc as $dDescDet) {

            $updateDetalleDesc = DB::table('ingr_detalle_descuento')
            ->where('id',$dDescDet->id)
            ->limit(1)->update(array(
              "fecha_activacion" => $tiempo,
              "status_activacion" => TRUE,
            ));

            if ($updateDetalleDesc) {
              ++$contadorDescuentosDetalle;
            }
          }

          if ($updatedDesc && $contadorDescuentosDetalle == count($queryDetDesc)) {
            $dataMensaje = array(
              'message' => 'Descuento habilitado',
              'code' => 200,
              'status' => 'success'
            );
          }
        } else {
          $dataMensaje = array(
            'message' => 'Descuento no habilitado, intente mas tarde o comuniquese a soporte',
            'code' => 200,
            'status' => 'error'
          );
        }
      }
    }
    return response()->json($dataMensaje, $dataMensaje['code']);
  }

  public function listaDescuentosDel(Request $request){
    $empresa = $request->get('malchut_ctx')->malchut_hotam;
    $usuario = $request->get('user_auth')->keter_davidic;

    if (!$empresa) {
      return response()->json(['status' => 'error','message' => 'Usuario no autenticado, debe seleccionar una empresa'], 428);
    }

    if (!$usuario) {
      return response()->json(['status' => 'error','message' => 'Usuario no autenticado'], 401);
    }
    
    $queryDesc = DescuentosModelo::join("main_empresas AS emp", "ingr_catalogo_descuentos.empresa", "=", "emp.id")
    ->join("main_empresa_usuario AS empuser", "emp.id", "=", "empuser.empresa")
    ->join("teci_usuarios_catalogo AS users", "empuser.usuario", "=", "users.id")
    ->where([
      "ingr_catalogo_descuentos.status" => FALSE,
      'emp.empresa_token' => $empresa,
      'users.usuario_token' => $usuario
    ])
    ->get();

    if ($queryDesc->isEmpty()) {
      $dataMensaje = array(
        'code' => 200,
        'status' => 'error',
        'message' => 'No se encontraron descuentos registrados'
      );
    } else {
      $JwtAuth = new \App\Helpers\JwtAuth();
      $arrayDescuentos = [];
      
      foreach ($queryDesc as $vDescu) {
        $arrayDescuentos[] = [
          "token_descuentos" => $vDescu->token_descuentos,
          "folio" => $JwtAuth->generar($vDescu->folio),
          "alias" => $JwtAuth->desencriptar($vDescu->alias),
          "concepto" => $JwtAuth->desencriptar($vDescu->concepto),
          "fecha_delete" => $vDescu->fecha_delete_desc ? $JwtAuth->mostrarUnixAFechaMexico($vDescu->fecha_delete_desc) : ''
        ];
      }
      
      $dataMensaje = array(
        "status" => "success",
        "code" => 200,
        "descuentos" => $arrayDescuentos
      );
    }
    return response()->json($dataMensaje, $dataMensaje['code']);
  }

  public function eliminadescuento(Request $request){
    $empresa = $request->get('malchut_ctx')->malchut_hotam;
    $usuario = $request->get('user_auth')->keter_davidic;

    if (!$empresa) {
      return response()->json(['status' => 'error','message' => 'Usuario no autenticado, debe seleccionar una empresa'], 428);
    }

    if (!$usuario) {
      return response()->json(['status' => 'error','message' => 'Usuario no autenticado'], 401);
    }

    $validate = \Validator::make($request->all(),[
      'token_descuento' => 'required|string'
    ]);

    if ($validate->fails()) {
			$dataMensaje = array(
				'status' => 'error',
				'code' => 200,
				'message' => 'Los datos recibidos son incorrectos, favor de verificarlos',
				'errors' => $validate->errors()
			);
    } else {
      $token_descuento = $request->input('token_descuento');

      $infoDescuento = DescuentosModelo::join("main_empresas AS emp", "ingr_catalogo_descuentos.empresa", "emp.id")
      ->join("main_empresa_usuario AS empuser", "emp.id", "=", "empuser.empresa")
      ->join("teci_usuarios_catalogo AS users", "empuser.usuario", "=", "users.id")
      ->where([
        'ingr_catalogo_descuentos.token_descuentos' => $token_descuento,
        'ingr_catalogo_descuentos.status' => TRUE,
        'emp.empresa_token' => $empresa,
        'users.usuario_token' => $usuario
      ])
      ->select("ingr_catalogo_descuentos.*")
      ->first();

      if (!$infoDescuento) {
        $dataMensaje = array(
          'code' => 200,
          'status' => 'error',
          'message' => 'No se encontraron descuentos registrados'
        );
      } else {
        $JwtAuth = new \App\Helpers\JwtAuth();
        
        $ventasDescuento = DB::table("ingr_ventas AS sell")
        ->join("ingr_ventas_detalle AS detSell", "sell.id", "detSell.venta_raiz")
        ->join("ingr_ventas_descu_promo AS pmDescVent", "detSell.id", "pmDescVent.det_venta")
        ->where('pmDescVent.descuento',$infoDescuento->id)
        ->get();
        
        if (!$ventasDescuento->isEmpty()) {
          return response()->json([
            'status' => 'error',
            'message' => 'Descuento no eliminado por vinculación a ventas, intente mas tarde o comuniquese a soporte'
          ], 400);
        }

        $updatedDesc = DB::table("ingr_catalogo_descuentos")
        ->where('id',$infoDescuento->id)
        ->limit(1)->update(array(
          "fecha_delete" => time(),
          "status" => FALSE,
        ));

        if ($updatedDesc) {
          $dataMensaje = array(
            'message' => 'Descuento eliminado',
            'code' => 200,
            'status' => 'success'
          );
        } else {
          $dataMensaje = array(
            'message' => 'Descuento no eliminado, intente mas tarde o comuniquese a soporte',
            'code' => 200,
            'status' => 'error'
          );
        }
      }
    }
    return response()->json($dataMensaje, $dataMensaje['code']);
  }

  public function restauradescuento(Request $request){
    $empresa = $request->get('malchut_ctx')->malchut_hotam;
    $usuario = $request->get('user_auth')->keter_davidic;

    if (!$empresa) {
      return response()->json(['status' => 'error','message' => 'Usuario no autenticado, debe seleccionar una empresa'], 428);
    }

    if (!$usuario) {
      return response()->json(['status' => 'error','message' => 'Usuario no autenticado'], 401);
    }

    $validate = \Validator::make($request->all(),[
      'token_descuento' => 'required|string'
    ]);

    if ($validate->fails()) {
			$dataMensaje = array(
				'status' => 'error',
				'code' => 200,
				'message' => 'Los datos recibidos son incorrectos, favor de verificarlos',
				'errors' => $validate->errors()
			);
    } else {
      $token_descuento = $request->input('token_descuento');
      
      $infoDescuento = DescuentosModelo::join("main_empresas AS emp", "ingr_catalogo_descuentos.empresa", "emp.id")
      ->join("main_empresa_usuario AS empuser", "emp.id", "=", "empuser.empresa")
      ->join("teci_usuarios_catalogo AS users", "empuser.usuario", "=", "users.id")
      ->where([
        'ingr_catalogo_descuentos.token_descuentos' => $token_descuento,
        'ingr_catalogo_descuentos.status' => FALSE,
        'emp.empresa_token' => $empresa,
        'users.usuario_token' => $usuario,
      ])
      ->select("ingr_catalogo_descuentos.*")
      ->first();

      if (!$infoDescuento) {
        $dataMensaje = array(
          'code' => 200,
          'status' => 'error',
          'message' => 'No se encontraron descuentos registrados'
        );
      } else {
        $JwtAuth = new \App\Helpers\JwtAuth();
        
        $updatedDesc = DB::table("ingr_catalogo_descuentos")
        ->where('id',$infoDescuento->id)
        ->limit(1)->update(array(
          "fecha_delete" => '',
          "status" => TRUE,
        ));

        if ($updatedDesc) {
          $dataMensaje = array(
            'message' => 'Descuento restaurado',
            'code' => 200,
            'status' => 'success'
          );
        } else {
          $dataMensaje = array(
            'message' => 'Descuento no restaurado, intente mas tarde o comuniquese a soporte',
            'code' => 200,
            'status' => 'error'
          );
        }
      }
    }
    return response()->json($dataMensaje, $dataMensaje['code']);
  }

  public function eliminaPermDescuento(Request $request){
    $empresa = $request->get('malchut_ctx')->malchut_hotam;
    $usuario = $request->get('user_auth')->keter_davidic;

    if (!$empresa) {
      return response()->json(['status' => 'error','message' => 'Usuario no autenticado, debe seleccionar una empresa'], 428);
    }

    if (!$usuario) {
      return response()->json(['status' => 'error','message' => 'Usuario no autenticado'], 401);
    }

    $validate = \Validator::make($request->all(),[
      'token_descuento' => 'required|string'
    ]);

    if ($validate->fails()) {
			$dataMensaje = array(
				'status' => 'error',
				'code' => 200,
				'message' => 'Los datos recibidos son incorrectos, favor de verificarlos',
				'errors' => $validate->errors()
			);
    } else {
      $token_descuento = $request->input('token_descuento');
      
      $infoDescuento = DescuentosModelo::join("main_empresas AS emp", "ingr_catalogo_descuentos.empresa", "emp.id")
      ->join("main_empresa_usuario AS empuser", "emp.id", "=", "empuser.empresa")
      ->join("teci_usuarios_catalogo AS users", "empuser.usuario", "=", "users.id")
      ->where([
        'ingr_catalogo_descuentos.token_descuentos' => $token_descuento,
        'ingr_catalogo_descuentos.status' => FALSE,
        'emp.empresa_token' => $empresa,
        'users.usuario_token' => $usuario
      ])
      ->select("ingr_catalogo_descuentos.*")
      ->first();

      if (!$infoDescuento) {
        $dataMensaje = array(
          'code' => 200,
          'status' => 'error',
          'message' => 'No se encontraron descuentos registrados'
        );
      } else {
        $JwtAuth = new \App\Helpers\JwtAuth();
        
        $ventasDescuento = DB::table("ingr_ventas AS sell")
        ->join("ingr_ventas_detalle AS detSell", "sell.id", "detSell.venta_raiz")
        ->join("ingr_ventas_descu_promo AS pmDescVent", "detSell.id", "pmDescVent.det_venta")
        ->where('pmDescVent.descuento',$infoDescuento->id)
        ->get();
        
        if (!$ventasDescuento->isEmpty()) {
          return response()->json([
            'status' => 'error',
            'message' => 'Descuento no eliminado por vinculación a ventas, intente mas tarde o comuniquese a soporte'
          ], 400);
        }
        
        try {
          DB::transaction(function () use ($infoDescuento) {
            DB::table('ingr_detalle_descuento')
            ->where('descuento', $infoDescuento->id)
            ->delete();
  
            DescuentosModelo::where('id', $infoDescuento->id)->delete();
          });
  
          $dataMensaje = [
            'message' => 'Descuento eliminado',
            'code' => 200,
            'status' => 'success'
          ];
  
        } catch (\Throwable $e) {
          $dataMensaje = [
            'message' => 'Descuento no eliminado, intente más tarde o comuníquese a soporte',
            'code' => 500,
            'status' => 'error'
          ];
        }
      }
    }
    return response()->json($dataMensaje, $dataMensaje['code']);
  }

  private function revisaErroresDescuento($tipo,$concepto,$fecha_inicia,$fecha_termina,$JwtAuth){
    $error_encontrado = '';
    $okFechaInicia = isset($fecha_inicia) && !empty($fecha_inicia) && preg_match($JwtAuth->filtroFecha(), $fecha_inicia) && empty($fecha_termina);
    $okDetFechaInicia = isset($fecha_inicia) && !empty($fecha_inicia) && preg_match($JwtAuth->filtroFecha(), $fecha_inicia);
    $okFechaFin = isset($fecha_termina) && !empty($fecha_termina) && preg_match($JwtAuth->filtroFecha(), $fecha_termina);

    if ($tipo == 'pIndeterminado') {
      if (!$okFechaInicia) {
        $error_encontrado = 'fecha de inicio del descuento ' . $concepto . ' es invalida';
      }
    } else if ($tipo == 'pDeterminado') {
      if (!$okDetFechaInicia) { $error_encontrado = 'fecha de inicio del descuento ' . $concepto . ' es invalida'; }
      if (!$okFechaFin) { $error_encontrado = 'fecha de finalización del descuento ' . $concepto . ' es invalida'; }
    }
    return $error_encontrado;
  }

  public function updateGeneralesDescuento(Request $request){
    $empresa = $request->get('malchut_ctx')->malchut_hotam;
    $usuario = $request->get('user_auth')->keter_davidic;

    if (!$empresa) {
      return response()->json(['status' => 'error','message' => 'Usuario no autenticado, debe seleccionar una empresa'], 428);
    }

    if (!$usuario) {
      return response()->json(['status' => 'error','message' => 'Usuario no autenticado'], 401);
    }

    $validate = \Validator::make($request->all(),[
      'alias' => 'required|string',
      'concepto' => 'required|string',
      'aplicacion' => 'required|string',
      'monto' => 'required|string',
      'tipo' => 'required|string',
      'fecha_inicia' => 'nullable|string',
      'fecha_termina' => 'nullable|string',
      'token_descuentos' => 'required|string',
    ]);

    if ($validate->fails()) {
			$dataMensaje = array(
				'status' => 'error',
				'code' => 200,
				'message' => 'Los datos recibidos son incorrectos, favor de verificarlos',
				'errors' => $validate->errors()
			);
    } else {
      $JwtAuth = new \App\Helpers\JwtAuth();
      $alias = $request->input('alias');
      $concepto = $request->input('concepto');
      $aplicacion = $request->input('aplicacion');
      $monto = $request->input('monto');
      $tipo = $request->input('tipo');
      $fecha_inicia = $request->input('fecha_inicia');
      $fecha_termina = $request->input('fecha_termina');
      $token_descuentos = $request->input('token_descuentos');
      
      $infoDescuento = DescuentosModelo::join("main_empresas AS emp", "ingr_catalogo_descuentos.empresa", "emp.id")
      ->join("main_empresa_usuario AS empuser", "emp.id", "=", "empuser.empresa")
      ->join("teci_usuarios_catalogo AS users", "empuser.usuario", "=", "users.id")
      ->where([
        'ingr_catalogo_descuentos.token_descuentos' => $token_descuentos,
        'ingr_catalogo_descuentos.status' => TRUE,
        'emp.empresa_token' => $empresa,
        'users.usuario_token' => $usuario
      ])
      ->select("ingr_catalogo_descuentos.*")
      ->first();

      if (!$infoDescuento) {
        return response()->json([
          'status' => 'error',
          'message' => 'No se encontraron descuentos registrados'
        ], 400);
      }

      $oKAlias = isset($alias) && !empty($alias) && preg_match($JwtAuth->filtroAlfaNumerico(), $alias);
      $oKConcepto = isset($concepto) && !empty($concepto) && preg_match($JwtAuth->filtroAlfaNumerico(), $concepto);
      $oKAplicacion = isset($aplicacion) && !empty($aplicacion) && preg_match($JwtAuth->filtroAlfaNumerico(), $aplicacion);
      $oKMonto = isset($monto) && !empty($monto) && preg_match($JwtAuth->filtroNumCosto(), $monto);
      $oKTipo = isset($tipo) && !empty($tipo) && preg_match($JwtAuth->filtroAlfaNumerico(), $tipo);

      if ($oKAlias && $oKConcepto && $oKAplicacion && $oKMonto && $oKTipo) {

        $detalleErrores = $this->revisaErroresDescuento($tipo,$concepto,$fecha_inicia,$fecha_termina,$JwtAuth);
        if ($detalleErrores != '') {
          return response()->json([
            'status' => 'error',
            'message' => $detalleErrores
          ], 400);
        }

        $aplicacion_sql = $aplicacion == 'cuota' ? 'c' : 'p';
        $monto_sql = $aplicacion == 'cuota' ? $JwtAuth->encriptar('$' . $monto) : $JwtAuth->encriptar($monto . '%');

        $tipo_sql = match ($tipo) {
          'eventual'        => "usa",
          'pIndeterminado'  => "ind",
          'pDeterminado'    => "det",
          default     => "",
        };

        $fecha_inicia_unix = $fecha_inicia != '' ? $JwtAuth->convierteFechaEpoc($fecha_inicia) : '-';
        $fecha_termina_unix = $fecha_termina != '' ? $JwtAuth->convierteFechaEpoc($fecha_termina) : '-';
        //echo $fecha_inicia_unix; exit;
        DB::beginTransaction();
        try {
          $updateDescuentos = DB::table("ingr_catalogo_descuentos")
          ->where('id',$infoDescuento->id)
          ->update(array(
            "alias" => $JwtAuth->encriptar($alias),
            "concepto" => $JwtAuth->encriptar($concepto),
            "cuo_porc" => $aplicacion_sql,
            "cantidad_base" => $monto_sql,
            "aplicacion" => $tipo_sql,
            "fecha_inicio" => $fecha_inicia_unix,
            "fecha_fin" => $fecha_termina_unix,
          ));

          if (!$updateDescuentos) {
            throw new \Exception("Error al guardar la cabecera del descuento.");
          }
          
          $queryDetDesc = DB::table("ingr_detalle_descuento")
          ->where('descuento',$infoDescuento->id)
          ->get();

          foreach ($queryDetDesc as $dDescDet) {
            $updateDetalleDesc = DB::table('ingr_detalle_descuento')
            ->where('id',$dDescDet->id)
            ->update(array(
              "aplicacion" => $tipo_sql,
              "fecha_inicio" => $fecha_inicia_unix,
              "fecha_fin" => $fecha_termina_unix,
            ));

            if (!$updateDetalleDesc) {
              throw new \Exception("Error crítico al actualizar el detalle del descuento.");
            }
          }

          DB::commit();

          $dataMensaje = array(
            'message' => 'La actualización de este descuento se ha realizado correctamente',
            'code' => 200,
            'status' => 'success'
          );
        } catch (\Exception $e) {
          DB::rollBack();
          //Log::error('Error en carga/conciliación CFDI: ' . $e->getMessage());
    
          $dataMensaje = array(
            'status' => 'error',
            'code' => 500,
            'message' => 'La actualización de este descuento no se realizó correctamente, intente mas tarde o comuniquese a soporte.' . $e->getMessage(),
            'line' => $e->getLine()
          );
        }
      } else {
        $mensaje_error = '';
        if (!$oKAlias) { $mensaje_error = 'alias del descuento ' . $concepto . ' es invalido'; }
        if (!$oKConcepto) { $mensaje_error = 'concepto del descuento ' . $alias . ' es invalido'; }
        if (!$oKAplicacion) { $mensaje_error = 'aplicación del descuento ' . $concepto . ' es invalida'; }
        if (!$oKMonto) { $mensaje_error = 'monto de aplicación del descuento ' . $concepto . ' es invalido'; }
        if (!$oKTipo) { $mensaje_error = 'tipo de aplicación del descuento ' . $concepto . ' es invalido'; }
        $dataMensaje = array('status' => 'error','code' => 400,'message' => $mensaje_error);
      }
    }
    return response()->json($dataMensaje, $dataMensaje['code']);
  }

  public function registraDescuento(Request $request){
    $empresa = $request->get('malchut_ctx')->malchut_hotam;
    $usuario = $request->get('user_auth')->keter_davidic;

    if (!$empresa) {
      return response()->json(['status' => 'error','message' => 'Usuario no autenticado, debe seleccionar una empresa'], 428);
    }

    if (!$usuario) {
      return response()->json(['status' => 'error','message' => 'Usuario no autenticado'], 401);
    }

    $validate = \Validator::make($request->all(),[
      'fecha_contab_desc' => 'required|string',
      'alias' => 'required|string',
      'concepto' => 'required|string',
      'aplicacion' => 'required|string',
      'monto' => 'required|string',
      'tipo' => 'required|string',
      'fecha_inicia' => 'nullable|string',
      'fecha_termina' => 'nullable|string'
    ]);

    if ($validate->fails()) {
			$dataMensaje = array(
				'status' => 'error',
				'code' => 200,
				'message' => 'Los datos recibidos son incorrectos, favor de verificarlos',
				'errors' => $validate->errors()
			);
    } else {
      $JwtAuth = new \App\Helpers\JwtAuth();
      $fecha_contab_desc = $request->input('fecha_contab_desc');
      $alias = $request->input('alias');
      $concepto = $request->input('concepto');
      $aplicacion = $request->input('aplicacion');
      $monto = $request->input('monto');
      $tipo = $request->input('tipo');
      $fecha_inicia = $request->input('fecha_inicia');
      $fecha_termina = $request->input('fecha_termina');
      
      $oKFCont = isset($fecha_contab_desc) && !empty($fecha_contab_desc) && preg_match($JwtAuth->filtroFecha(), $fecha_contab_desc);
      $oKAlias = isset($alias) && !empty($alias) && preg_match($JwtAuth->filtroAlfaNumerico(), $alias);
      $oKConcepto = isset($concepto) && !empty($concepto) && preg_match($JwtAuth->filtroAlfaNumerico(), $concepto);
      $oKAplicacion = isset($aplicacion) && !empty($aplicacion) && preg_match($JwtAuth->filtroAlfaNumerico(), $aplicacion);
      $oKMonto = isset($monto) && !empty($monto) && preg_match($JwtAuth->filtroNumCosto(), $monto);
      $oKTipo = isset($tipo) && !empty($tipo) && preg_match($JwtAuth->filtroAlfaNumerico(), $tipo);

      if ($oKFCont && $oKAlias && $oKConcepto && $oKAplicacion && $oKMonto && $oKTipo) {

        $detalleErrores = $this->revisaErroresDescuento($tipo,$concepto,$fecha_inicia,$fecha_termina,$JwtAuth);
        if ($detalleErrores != '') {
          return response()->json([
            'status' => 'error',
            'message' => $detalleErrores
          ], 400);
        }

        $vEmp = DB::table("main_empresas AS emp")
        ->join("main_empresa_usuario AS empuser", "emp.id", "empuser.empresa")
        ->join("teci_usuarios_catalogo AS users", "empuser.usuario", "users.id")
        ->where([
          'emp.empresa_token' => $empresa,
          'users.usuario_token' => $usuario
        ])
        ->select('emp.id','emp.zona_horaria','emp.root_tkn','users.id AS userr','users.jerarquia_main')
        ->first();

        if ($vEmp) {
          $timeActual = time();
          $maxFolioDescu = DB::table('ingr_catalogo_descuentos')->where('empresa', $vEmp->id)->lockForUpdate()->max('folio');
          $folioDescu = $maxFolioDescu ? $maxFolioDescu + 1 : 1;
          $descuEntoFolio = "DESC-" . $JwtAuth->generarFolio($folioDescu);
  
          $aplicacion_sql = $aplicacion == 'cuota' ? 'c' : 'p';
          $monto_sql = $aplicacion == 'cuota' ? $JwtAuth->encriptar('$' . $monto) : $JwtAuth->encriptar($monto . '%');
  
          $tipo_sql = match ($tipo) {
            'eventual'        => "usa",
            'pIndeterminado'  => "ind",
            'pDeterminado'    => "det",
            default     => "",
          };
  
          $fecha_inicia_unix = $fecha_inicia != '' ? $JwtAuth->convierteFechaEpoc($fecha_inicia) : '-';
          $fecha_termina_unix = $fecha_termina != '' ? $JwtAuth->convierteFechaEpoc($fecha_termina) : '-';
  
          $tokenDesc = Str::uuid()->toString();
          $newdesc = new DescuentosModelo();
          $newdesc->token_descuentos = $tokenDesc;
          $newdesc->folio = $folioDescu;
          $newdesc->descuento_fecha_contabilizacion = $JwtAuth->convierteFechaEpoc($fecha_contab_desc);
          $newdesc->alias = $JwtAuth->encriptar($alias);
          $newdesc->concepto = $JwtAuth->encriptar($concepto);
          $newdesc->cuo_porc = $aplicacion_sql;
          $newdesc->cantidad_base = $monto_sql;
          $newdesc->aplicacion = $tipo_sql;
          $newdesc->fecha_inicio = $fecha_inicia_unix;
          $newdesc->fecha_fin = $fecha_termina_unix;
          $newdesc->fecha_activacion = $timeActual;
          $newdesc->status_activacion = TRUE;
          $newdesc->fecha_delete = '';
          $newdesc->status = TRUE;
          $newdesc->empresa = $vEmp->id;
          $salvaDesc = $newdesc->save();
          if ($salvaDesc) {
            $dataMensaje = array(
              'status' => 'success',
              'code' => 200,
              'message' => "El registro de este descuento se ha realizado correctamente con el folio $descuEntoFolio",
            );
          } else {
            $dataMensaje = array(
              'message' => 'El registro de este descuento no se realizó correctamente, intente mas tarde o comuniquese a soporte',
              'code' => 200,
              'status' => 'error'
            );
          }
        }
      } else {
        $mensaje_error = '';
        if (!$oKFCont) { $mensaje_error = 'fecha de contabilización del descuento ' . $concepto . ' es invalida'; }
        if (!$oKAlias) { $mensaje_error = 'alias del descuento ' . $concepto . ' es invalido'; }
        if (!$oKConcepto) { $mensaje_error = 'concepto del descuento ' . $alias . ' es invalido'; }
        if (!$oKAplicacion) { $mensaje_error = 'aplicación del descuento ' . $concepto . ' es invalida'; }
        if (!$oKMonto) { $mensaje_error = 'monto de aplicación del descuento ' . $concepto . ' es invalido'; }
        if (!$oKTipo) { $mensaje_error = 'tipo de aplicación del descuento ' . $concepto . ' es invalido'; }
        $dataMensaje = array('status' => 'error','code' => 400,'message' => $mensaje_error);
      }
    }
    return response()->json($dataMensaje, $dataMensaje['code']);
  }

  private function revisaErroresDescuentosList($descuentos,$JwtAuth){
    $error_encontrado = '';
    
    foreach ($descuentos as $vDesc) {
      $alias = $vDesc['alias'];
      $concepto = $vDesc['concepto'];
      $aplicacion = $vDesc['aplicacion'];
      $monto = $vDesc['monto'];
      $tipo = $vDesc['tipo'];
      $fecha_inicia = $vDesc['fecha_inicia'];
      $fecha_termina = $vDesc['fecha_termina'];

      $oKAlias = isset($alias) && !empty($alias) && preg_match($JwtAuth->filtroAlfaNumerico(), $alias);
      $oKConcepto = isset($concepto) && !empty($concepto) && preg_match($JwtAuth->filtroAlfaNumerico(), $concepto);
      $oKAplicacion = isset($aplicacion) && !empty($aplicacion) && preg_match($JwtAuth->filtroAlfaNumerico(), $aplicacion);
      $oKMonto = isset($monto) && !empty($monto) && preg_match($JwtAuth->filtroNumCosto(), $monto);
      $oKTipo = isset($tipo) && !empty($tipo) && preg_match($JwtAuth->filtroAlfaNumerico(), $tipo);

      if (!$oKAlias) { 
        $error_encontrado = 'alias del descuento ' . $concepto . ' es invalido';
        continue; 
      }
      if (!$oKConcepto) { 
        $error_encontrado = 'concepto del descuento ' . $alias . ' es invalido';
        continue; 
      }
      if (!$oKAplicacion) { 
        $error_encontrado = 'aplicación del descuento ' . $concepto . ' es invalida';
        continue; 
      }
      if (!$oKMonto) { 
        $error_encontrado = 'monto de aplicación del descuento ' . $concepto . ' es invalido';
        continue; 
      }
      if (!$oKTipo) { 
        $error_encontrado = 'tipo de aplicación del descuento ' . $concepto . ' es invalido';
        continue; 
      }
      
      $okFechaInicia = isset($fecha_inicia) && !empty($fecha_inicia) && preg_match($JwtAuth->filtroFecha(), $fecha_inicia) && empty($fecha_termina);
      $okDetFechaInicia = isset($fecha_inicia) && !empty($fecha_inicia) && preg_match($JwtAuth->filtroFecha(), $fecha_inicia);
      $okFechaFin = isset($fecha_termina) && !empty($fecha_termina) && preg_match($JwtAuth->filtroFecha(), $fecha_termina);
      if ($tipo == 'pIndeterminado') {
        if (!$okFechaInicia) {
          $error_encontrado = 'fecha de inicio del descuento ' . $concepto . ' es invalida';
          continue;
        }
      } else if ($tipo == 'pDeterminado') {
        if (!$okDetFechaInicia) { 
          $error_encontrado = 'fecha de inicio del descuento ' . $concepto . ' es invalida';
          continue;
        }
        if (!$okFechaFin) { 
          $error_encontrado = 'fecha de finalización del descuento ' . $concepto . ' es invalida';
          continue;
        }
      }
    }
    return $error_encontrado;
  }

  //mercancias
  public function registrarMercDescuento(Request $request){
    $empresa = $request->get('malchut_ctx')->malchut_hotam;
    $usuario = $request->get('user_auth')->keter_davidic;

    if (!$empresa) {
      return response()->json(['status' => 'error','message' => 'Usuario no autenticado, debe seleccionar una empresa'], 428);
    }

    if (!$usuario) {
      return response()->json(['status' => 'error','message' => 'Usuario no autenticado'], 401);
    }

    $validate = \Validator::make($request->all(),[
      'token_cat_productos' => 'required|string',
      'arrayAltaDescuentos' => 'required|array',
    ]);

    if ($validate->fails()) {
			$dataMensaje = array(
				'status' => 'error',
				'code' => 200,
				'message' => 'Los datos recibidos son incorrectos, favor de verificarlos',
				'errors' => $validate->errors()
			);
    } else {
      $JwtAuth = new \App\Helpers\JwtAuth();
      $token_cat_productos = $request->input('token_cat_productos');
      $descuentos = $request->input('arrayAltaDescuentos');
      
      $oKProd = isset($token_cat_productos) && !empty($token_cat_productos);
      $oKDescuentos = isset($descuentos) && !empty($descuentos) && is_array($descuentos);

      if ($oKProd && $oKDescuentos) {
        $detalleErrores = $this->revisaErroresDescuentosList($descuentos,$JwtAuth);
        if ($detalleErrores != '') {
          return response()->json([
            'status' => 'error',
            'message' => $detalleErrores
          ], 400);
        }

        $vEmp = DB::table("main_empresas AS emp")
        ->join("main_empresa_usuario AS empuser", "emp.id", "empuser.empresa")
        ->join("teci_usuarios_catalogo AS users", "empuser.usuario", "users.id")
        ->where([
          'emp.empresa_token' => $empresa,
          'users.usuario_token' => $usuario
        ])
        ->select('emp.id','emp.zona_horaria','emp.root_tkn','users.id AS userr','users.jerarquia_main')
        ->first();

        if (!$vEmp) {
          return response()->json([
            'status' => 'error',
            'message' => 'No se encontraron datos relacionados a la empresa activa.'
          ], 404);
        }

        DB::beginTransaction();
        try {
          $timeActual = time();
          
          $obtenProducto = DB::table("in_egr_catalogo_productos")->where("token_cat_productos",$token_cat_productos)->value("id");
          foreach ($descuentos as $vDesc) {
            $alias = $vDesc['alias'];
            $concepto = $vDesc['concepto'];
            $aplicacion = $vDesc['aplicacion'];
            $monto = $vDesc['monto'];
            $tipo = $vDesc['tipo'];
            $fecha_inicia = $vDesc['fecha_inicia'];
            $fecha_termina = $vDesc['fecha_termina'];
  
            $maxFolioDescu = DB::table('ingr_catalogo_descuentos')->where('empresa', $vEmp->id)->lockForUpdate()->max('folio');
            $folioDescu = $maxFolioDescu ? $maxFolioDescu + 1 : 1;
  
            $aplicacion_sql = $aplicacion == 'cuota' ? 'c' : 'p';
            $monto_sql = $aplicacion == 'cuota' ? $JwtAuth->encriptar('$' . $monto) : $JwtAuth->encriptar($monto . '%');
  
            $tipo_sql = match ($tipo) {
              'eventual'        => "usa",
              'pIndeterminado'  => "ind",
              'pDeterminado'    => "det",
              default     => "",
            };
  
            $fecha_inicia_unix = $fecha_inicia != '' ? $JwtAuth->convierteFechaEpoc($fecha_inicia) : '-';
            $fecha_termina_unix = $fecha_termina != '' ? $JwtAuth->convierteFechaEpoc($fecha_termina) : '-';
  
            $newdesc = new DescuentosModelo();
            $newdesc->token_descuentos = Str::uuid()->toString();
            $newdesc->folio = $folioDescu;
            $newdesc->alias = $JwtAuth->encriptar($alias);
            $newdesc->concepto = $JwtAuth->encriptar($concepto);
            $newdesc->cuo_porc = $aplicacion_sql;
            $newdesc->cantidad_base = $monto_sql;
            $newdesc->aplicacion = $tipo_sql;
            $newdesc->fecha_inicio = $fecha_inicia_unix;
            $newdesc->fecha_fin = $fecha_termina_unix;
            $newdesc->fecha_activacion = $timeActual;
            $newdesc->status_activacion = TRUE;
            $newdesc->fecha_delete = '';
            $newdesc->status = TRUE;
            $newdesc->empresa = $vEmp->id;
            $salvaDesc = $newdesc->save();
            
            if (!$salvaDesc) {
              $dataMensaje = array(
                'message' => 'registro del descuento ' . $concepto . ' no fue realizado debido a errores internos, intente nuevamente ó comuniquese a soporte.',
                'code' => 200,
                'status' => 'error'
              );
              throw new \Exception("registro del descuento ' . $concepto . ' no fue realizado debido a errores internos, intente nuevamente ó comuniquese a soporte.");
            }

            if ($salvaDesc) {
              $obtenDescuento = $newdesc->id;
              $insertDetalleDesc = DB::table('ingr_detalle_descuento')
              ->insert(array(
                "token_detalle_descuento" => Str::uuid()->toString(),
                "descuento" => $obtenDescuento,
                "producto" => $obtenProducto,
                "servicio" => NULL,
                "aplicacion" => $tipo_sql,
                "fecha_inicio" => $fecha_inicia_unix,
                "fecha_fin" => $fecha_termina_unix,
                "fecha_activacion" => $timeActual,
                "status_activacion" => TRUE,
                "fecha_delete" => '',
                "status" => TRUE,
              ));
              
              if (!$insertDetalleDesc) {
                $dataMensaje = array(
                  'message' => 'La vinculación de este articulo con el descuento seleccionado no se realizó correctamente, intente mas tarde o comuniquese a soporte.',
                  'code' => 200,
                  'status' => 'error'
                );
                throw new \Exception("La vinculación de este articulo con el descuento seleccionado no se realizó correctamente, intente mas tarde o comuniquese a soporte.");
              }
            }
          }

          DB::commit();

          $dataMensaje = array(
            'message' => 'La vinculación de este articulo con el descuento seleccionado se ha realizado correctamente',
            'code' => 200,
            'status' => 'success'
          );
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
        $mensaje_error_main = '';
        if (!$oKProd) {$mensaje_error_main = 'Error al seleccionar producto, verifique su información o comuniquese a soporte';}
        if (!$oKDescuentos) {$mensaje_error_main = 'Error en lista de descuentos, verifique su información o comuniquese a soporte';}
        $dataMensaje = array('status' => 'error','code' => 200,'message' => $mensaje_error_main);
      }
    }
    return response()->json($dataMensaje, $dataMensaje['code']);
  }

  public function vincularMercDescuento(Request $request){
    $empresa = $request->get('malchut_ctx')->malchut_hotam;
    $usuario = $request->get('user_auth')->keter_davidic;

    if (!$empresa) {
      return response()->json(['status' => 'error','message' => 'Usuario no autenticado, debe seleccionar una empresa'], 428);
    }

    if (!$usuario) {
      return response()->json(['status' => 'error','message' => 'Usuario no autenticado'], 401);
    }

    $validate = \Validator::make($request->all(),[
      'token_descuento' => 'required|string',
      'token_cat_productos' => 'required|string',
    ]);

    if ($validate->fails()) {
			$dataMensaje = array(
				'status' => 'error',
				'code' => 200,
				'message' => 'Los datos recibidos son incorrectos, favor de verificarlos',
				'errors' => $validate->errors()
			);
    } else {
      $JwtAuth = new \App\Helpers\JwtAuth();
      $token_descuento = $request->input('token_descuento');
      $token_cat_productos = $request->input('token_cat_productos');
      
      $infoDescuento = DescuentosModelo::join("main_empresas AS emp", "ingr_catalogo_descuentos.empresa", "emp.id")
      ->join("main_empresa_usuario AS empuser", "emp.id", "=", "empuser.empresa")
      ->join("teci_usuarios_catalogo AS users", "empuser.usuario", "=", "users.id")
      ->where([
        'ingr_catalogo_descuentos.token_descuentos' => $token_descuento,
        'ingr_catalogo_descuentos.status' => TRUE,
        'emp.empresa_token' => $empresa,
        'users.usuario_token' => $usuario
      ])
      ->select("ingr_catalogo_descuentos.*")
      ->first();

      if (!$infoDescuento) {
        $dataMensaje = array(
          'code' => 200,
          'status' => 'error',
          'message' => 'No se encontraron descuentos registrados'
        );
      } else {
        $JwtAuth = new \App\Helpers\JwtAuth();
        
        $obtenDescuento = $infoDescuento->id;
        $obtenProducto = DB::table("in_egr_catalogo_productos")->where("token_cat_productos",$token_cat_productos)->value("id");

        $selectAplicacionDesc = $infoDescuento->aplicacion;
        $fechaInicioDesc = $infoDescuento->fecha_inicio;
        $fechaFinDesc = $infoDescuento->fecha_fin;
        $fecha_activacion = $infoDescuento->fecha_activacion;
        $status_activacion = $infoDescuento->status_activacion;
        $fecha_delete = $infoDescuento->fecha_delete;
        $status_desc = $infoDescuento->status;

        $datoTokenDescuento = Str::uuid()->toString();
        $insertDetalleDesc = DB::table('ingr_detalle_descuento')
        ->insert(array(
          "token_detalle_descuento" => $datoTokenDescuento,
          "descuento" => $obtenDescuento,
          "producto" => $obtenProducto,
          "servicio" => NULL,
          "aplicacion" => $selectAplicacionDesc,
          "fecha_inicio" => $fechaInicioDesc,
          "fecha_fin" => $fechaFinDesc,
          "fecha_activacion" => $fecha_activacion,
          "status_activacion" => $status_activacion,
          "fecha_delete" => $fecha_delete,
          "status" => $status_desc,
        ));

        if ($insertDetalleDesc) {
          $dataMensaje = array(
            'message' => 'La vinculación de este articulo con el descuento seleccionado se ha realizado correctamente',
            'code' => 200,
            'status' => 'success'
          );
        } else {
          $dataMensaje = array(
            'message' => 'La vinculación de este articulo con el descuento seleccionado no se realizó correctamente, intente mas tarde o comuniquese a soporte',
            'code' => 200,
            'status' => 'error'
          );
        }
      }
    }
    return response()->json($dataMensaje, $dataMensaje['code']);
  }

  public function desvincularMercDescuento(Request $request){
    $empresa = $request->get('malchut_ctx')->malchut_hotam;
    $usuario = $request->get('user_auth')->keter_davidic;

    if (!$empresa) {
      return response()->json(['status' => 'error','message' => 'Usuario no autenticado, debe seleccionar una empresa'], 428);
    }

    if (!$usuario) {
      return response()->json(['status' => 'error','message' => 'Usuario no autenticado'], 401);
    }

    $validate = \Validator::make($request->all(),[
      'token_descuento' => 'required|string',
      'tokenDescDetalle' => 'required|string',
      'token_cat_productos' => 'required|string',
    ]);

    if ($validate->fails()) {
			$dataMensaje = array(
				'status' => 'error',
				'code' => 200,
				'message' => 'Los datos recibidos son incorrectos, favor de verificarlos',
				'errors' => $validate->errors()
			);
    } else {
      $JwtAuth = new \App\Helpers\JwtAuth();
      $token_descuento = $request->input('token_descuento');
      $tokenDescDetalle = $request->input('tokenDescDetalle');
      $token_cat_productos = $request->input('token_cat_productos');
      
      $infoDescuento = DescuentosModelo::join("main_empresas AS emp", "ingr_catalogo_descuentos.empresa", "emp.id")
      ->join("main_empresa_usuario AS empuser", "emp.id", "=", "empuser.empresa")
      ->join("teci_usuarios_catalogo AS users", "empuser.usuario", "=", "users.id")
      ->where([
        'ingr_catalogo_descuentos.token_descuentos' => $token_descuento,
        'ingr_catalogo_descuentos.status' => TRUE,
        'emp.empresa_token' => $empresa,
        'users.usuario_token' => $usuario
      ])
      ->select("ingr_catalogo_descuentos.*")
      ->first();

      if (!$infoDescuento) {
        $dataMensaje = array(
          'code' => 200,
          'status' => 'error',
          'message' => 'No se encontraron descuentos registrados'
        );
      } else {
        $JwtAuth = new \App\Helpers\JwtAuth();
        $obtenProducto = DB::table("in_egr_catalogo_productos")->where("token_cat_productos",$token_cat_productos)->value("id");

        $deleteDetalleDesc = DB::table('ingr_detalle_descuento')
        ->where([
          'token_detalle_descuento' => $tokenDescDetalle,
          'descuento' => $infoDescuento->id,
          'producto' => $obtenProducto,
        ])
        ->limit(1)->delete();

        if ($deleteDetalleDesc) {
          $dataMensaje = array(
            'message' => 'La desvinculación de este articulo con el descuento seleccionado se ha realizado correctamente',
            'code' => 200,
            'status' => 'success'
          );
        } else {
          $dataMensaje = array(
            'message' => 'La desvinculación de este articulo con el descuento seleccionado no se realizó correctamente, intente mas tarde o comuniquese a soporte',
            'code' => 200,
            'status' => 'error'
          );
        }
      }
    }
    return response()->json($dataMensaje, $dataMensaje['code']);
  }

  //servicios
  public function registrarServicioDescuento(Request $request){
    $empresa = $request->get('malchut_ctx')->malchut_hotam;
    $usuario = $request->get('user_auth')->keter_davidic;

    if (!$empresa) {
      return response()->json(['status' => 'error','message' => 'Usuario no autenticado, debe seleccionar una empresa'], 428);
    }

    if (!$usuario) {
      return response()->json(['status' => 'error','message' => 'Usuario no autenticado'], 401);
    }

    $validate = \Validator::make($request->all(),[
      'arrayAltaDescuentos' => 'required|array',
      'token_cat_servicios' => 'required|string',
    ]);

    if ($validate->fails()) {
			$dataMensaje = array(
				'status' => 'error',
				'code' => 200,
				'message' => 'Los datos recibidos son incorrectos, favor de verificarlos',
				'errors' => $validate->errors()
			);
    } else {
      $JwtAuth = new \App\Helpers\JwtAuth();
      $token_cat_servicios = $request->input('token_cat_servicios');
      $descuentos = $request->input('arrayAltaDescuentos');
      
      $oKServ = isset($token_cat_servicios) && !empty($token_cat_servicios);
      $oKDescuentos = isset($descuentos) && !empty($descuentos) && is_array($descuentos);
      
      if ($oKServ && $oKDescuentos) {
        $detalleErrores = $this->revisaErroresDescuentosList($descuentos,$JwtAuth);
        if ($detalleErrores != '') {
          return response()->json([
            'status' => 'error',
            'message' => $detalleErrores
          ], 400);
        }

        $vEmp = DB::table("main_empresas AS emp")
        ->join("main_empresa_usuario AS empuser", "emp.id", "empuser.empresa")
        ->join("teci_usuarios_catalogo AS users", "empuser.usuario", "users.id")
        ->where([
          'emp.empresa_token' => $empresa,
          'users.usuario_token' => $usuario
        ])
        ->select('emp.id','emp.zona_horaria','emp.root_tkn','users.id AS userr','users.jerarquia_main')
        ->first();

        DB::beginTransaction();
        try {
          $timeActual = time();
          $obtenServicio = DB::table("in_egr_catalogo_servicios")->where("token_cat_servicios",$token_cat_servicios)->value("id");

          foreach ($descuentos as $vDesc) {
            $alias = $vDesc['alias'];
            $concepto = $vDesc['concepto'];
            $aplicacion = $vDesc['aplicacion'];
            $monto = $vDesc['monto'];
            $tipo = $vDesc['tipo'];
            $fecha_inicia = $vDesc['fecha_inicia'];
            $fecha_termina = $vDesc['fecha_termina'];

            $maxFolioDescu = DB::table('ingr_catalogo_descuentos')->where('empresa', $vEmp->id)->lockForUpdate()->max('folio');
            $folioDescu = $maxFolioDescu ? $maxFolioDescu + 1 : 1;
  
            $aplicacion_sql = $aplicacion == 'cuota' ? 'c' : 'p';
            $monto_sql = $aplicacion == 'cuota' ? $JwtAuth->encriptar('$' . $monto) : $JwtAuth->encriptar($monto . '%');
  
            $tipo_sql = match ($tipo) {
              'eventual'        => "usa",
              'pIndeterminado'  => "ind",
              'pDeterminado'    => "det",
              default     => "",
            };
  
            $fecha_inicia_unix = $fecha_inicia != '' ? $JwtAuth->convierteFechaEpoc($fecha_inicia) : '-';
            $fecha_termina_unix = $fecha_termina != '' ? $JwtAuth->convierteFechaEpoc($fecha_termina) : '-';

            $newdesc = new DescuentosModelo();
            $newdesc->token_descuentos = Str::uuid()->toString();
            $newdesc->folio = $folioDescu;
            $newdesc->alias = $JwtAuth->encriptar($alias);
            $newdesc->concepto = $JwtAuth->encriptar($concepto);
            $newdesc->cuo_porc = $aplicacion_sql;
            $newdesc->cantidad_base = $monto_sql;
            $newdesc->aplicacion = $tipo_sql;
            $newdesc->fecha_inicio = $fecha_inicia_unix;
            $newdesc->fecha_fin = $fecha_termina_unix;
            $newdesc->fecha_activacion = $timeActual;
            $newdesc->status_activacion = TRUE;
            $newdesc->fecha_delete = '';
            $newdesc->status = TRUE;
            $newdesc->empresa = $vEmp->id;
            $salvaDesc = $newdesc->save();

            if (!$salvaDesc) {
              $dataMensaje = array(
                'message' => 'registro del descuento ' . $concepto . ' no fue realizado debido a errores internos, intente nuevamente ó comuniquese a soporte.',
                'code' => 200,
                'status' => 'error'
              );
              throw new \Exception("registro del descuento ' . $concepto . ' no fue realizado debido a errores internos, intente nuevamente ó comuniquese a soporte.");
            }

            if ($salvaDesc) {
              $obtenDescuento = $newdesc->id;
              $insertDetalleDesc = DB::table('ingr_detalle_descuento')
              ->insert(array(
                "token_detalle_descuento" => Str::uuid()->toString(),
                "descuento" => $obtenDescuento,
                "producto" => NULL,
                "servicio" => $obtenServicio,
                "aplicacion" => $tipo,
                "fecha_inicio" => $fecha_inicia,
                "fecha_fin" => $fecha_termina,
                "fecha_activacion" => $timeActual,
                "status_activacion" => TRUE,
                "fecha_delete" => '',
                "status" => TRUE,
              ));

              if (!$insertDetalleDesc) {
                $dataMensaje = array(
                  'message' => 'La vinculación de este servicio con el descuento seleccionado no se realizó correctamente, intente mas tarde o comuniquese a soporte.',
                  'code' => 200,
                  'status' => 'error'
                );
                throw new \Exception("La vinculación de este servicio con el descuento seleccionado no se realizó correctamente, intente mas tarde o comuniquese a soporte.");
              }
            }
          }

          DB::commit();

          $dataMensaje = array(
            'message' => 'La vinculación de este servicio con el descuento seleccionado se ha realizado correctamente',
            'code' => 200,
            'status' => 'success'
          );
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
        $mensaje_error_main = '';
        if (!$oKServ) {$mensaje_error_main = 'Error al seleccionar servicio, verifique su información o comuniquese a soporte';}
        if (!$oKDescuentos) {$mensaje_error_main = 'Error en lista de descuentos, verifique su información o comuniquese a soporte';}
        $dataMensaje = array('status' => 'error','code' => 200,'message' => $mensaje_error_main);
      }
    }
    return response()->json($dataMensaje, $dataMensaje['code']);
  }

  public function vincularServicioDescuento(Request $request){
    $empresa = $request->get('malchut_ctx')->malchut_hotam;
    $usuario = $request->get('user_auth')->keter_davidic;

    if (!$empresa) {
      return response()->json(['status' => 'error','message' => 'Usuario no autenticado, debe seleccionar una empresa'], 428);
    }

    if (!$usuario) {
      return response()->json(['status' => 'error','message' => 'Usuario no autenticado'], 401);
    }

    $validate = \Validator::make($request->all(),[
      'token_descuento' => 'required|string',
      'token_cat_servicios' => 'required|string'
    ]);

    if ($validate->fails()) {
			$dataMensaje = array(
				'status' => 'error',
				'code' => 200,
				'message' => 'Los datos recibidos son incorrectos, favor de verificarlos',
				'errors' => $validate->errors()
			);
    } else {
      $token_descuento = $request->input('token_descuento');
      $token_cat_servicios = $request->input('token_cat_servicios');
      
      $dataDesc = DescuentosModelo::join("main_empresas AS emp", "ingr_catalogo_descuentos.empresa", "=", "emp.id")
      ->join("main_empresa_usuario AS empuser", "emp.id", "=", "empuser.empresa")
      ->join("teci_usuarios_catalogo AS users", "empuser.usuario", "=", "users.id")
      ->where([
        'ingr_catalogo_descuentos.token_descuentos' => $token_descuento,
        'ingr_catalogo_descuentos.status' => TRUE,
        'emp.empresa_token' => $empresa,
        'users.usuario_token' => $usuario,
      ])
      ->select("ingr_catalogo_descuentos.*")
      ->first();

      if (!$dataDesc) {
        $dataMensaje = array(
          'code' => 200,
          'status' => 'error',
          'message' => 'No se encontraron descuentos registrados'
        );
      } else {
        $JwtAuth = new \App\Helpers\JwtAuth();
        
        //da_te_default_timezone_set($value->zona_horaria);
        $selectIDDesc = $dataDesc->id;
        $obtenServicio = DB::table("in_egr_catalogo_servicios")->where("token_cat_servicios",$token_cat_servicios)->value("id");

        $selectAplicacionDesc = $dataDesc->aplicacion;
        $fechaInicioDesc = $dataDesc->fecha_inicio;
        $fechaFinDesc = $dataDesc->fecha_fin;
        $fecha_activacion = $dataDesc->fecha_activacion;
        $status_activacion = $dataDesc->status_activacion;
        $fecha_delete = $dataDesc->fecha_delete;
        $status_desc = $dataDesc->status;

        $datoTokenDescuento = Str::uuid()->toString();

        $insertDetalleDesc = DB::table('ingr_detalle_descuento')
          ->insert(array(
            "token_detalle_descuento" => $datoTokenDescuento,
            "descuento" => $selectIDDesc,
            "producto" => NULL,
            "servicio" => $obtenServicio,
            "aplicacion" => $selectAplicacionDesc,
            "fecha_inicio" => $fechaInicioDesc,
            "fecha_fin" => $fechaFinDesc,
            "fecha_activacion" => $fecha_activacion,
            "status_activacion" => $status_activacion,
            "fecha_delete" => $fecha_delete,
            "status" => $status_desc,
          ));

        if ($insertDetalleDesc) {
          $dataMensaje = array(
            'message' => 'La vinculación de este servicio con el descuento seleccionado se ha realizado correctamente',
            'code' => 200,
            'status' => 'success'
          );
        } else {
          $dataMensaje = array(
            'message' => 'La vinculación de este servicio con el descuento seleccionado no se realizó correctamente, intente mas tarde o comuniquese a soporte',
            'code' => 200,
            'status' => 'error'
          );
        }
      }
    }
    return response()->json($dataMensaje, $dataMensaje['code']);
  }

  public function desvincularServicioDescuento(Request $request){
    $empresa = $request->get('malchut_ctx')->malchut_hotam;
    $usuario = $request->get('user_auth')->keter_davidic;

    if (!$empresa) {
      return response()->json(['status' => 'error','message' => 'Usuario no autenticado, debe seleccionar una empresa'], 428);
    }

    if (!$usuario) {
      return response()->json(['status' => 'error','message' => 'Usuario no autenticado'], 401);
    }

    $validate = \Validator::make($request->all(),[
      'token_descuento' => 'required|string',
      'tokenDescDetalle' => 'required|string',
      'token_cat_servicios' => 'required|string'
    ]);

    if ($validate->fails()) {
			$dataMensaje = array(
				'status' => 'error',
				'code' => 200,
				'message' => 'Los datos recibidos son incorrectos, favor de verificarlos',
				'errors' => $validate->errors()
			);
    } else {
      $token_descuento = $request->input('token_descuento');
      $tokenDescDetalle = $request->input('tokenDescDetalle');
      $token_cat_servicios = $request->input('token_cat_servicios');
      
      $dataDesc = DescuentosModelo::join("main_empresas AS emp", "ingr_catalogo_descuentos.empresa", "=", "emp.id")
      ->join("main_empresa_usuario AS empuser", "emp.id", "=", "empuser.empresa")
      ->join("teci_usuarios_catalogo AS users", "empuser.usuario", "=", "users.id")
      ->where([
        'ingr_catalogo_descuentos.token_descuentos' => $token_descuento,
        'ingr_catalogo_descuentos.status' => TRUE,
        'emp.empresa_token' => $empresa,
        'users.usuario_token' => $usuario,
      ])
      ->select("ingr_catalogo_descuentos.*")
      ->first();

      if (!$dataDesc) {
        $dataMensaje = array(
          'code' => 200,
          'status' => 'error',
          'message' => 'No se encontraron descuentos registrados'
        );
      } else {
        $JwtAuth = new \App\Helpers\JwtAuth();
        $selectIDDesc = $dataDesc->id;
        $obtenServicio = DB::table("in_egr_catalogo_servicios")->where("token_cat_servicios",$token_cat_servicios)->value("id");

        $deleteDetalleDesc = DB::table('ingr_detalle_descuento')
        ->where([
          'token_detalle_descuento' => $tokenDescDetalle,
          'descuento' => $selectIDDesc,
          'servicio' => $obtenServicio
        ])
        ->limit(1)->delete();

        if ($deleteDetalleDesc) {
          $dataMensaje = array(
            'message' => 'La desvinculación de este servicio con el descuento seleccionado se ha realizado correctamente',
            'code' => 200,
            'status' => 'success'
          );
        } else {
          $dataMensaje = array(
            'message' => 'La desvinculación de este servicio con el descuento seleccionado no se realizó correctamente, intente mas tarde o comuniquese a soporte',
            'code' => 200,
            'status' => 'error'
          );
        }
      }
    }
    return response()->json($dataMensaje, $dataMensaje['code']);
  }
}