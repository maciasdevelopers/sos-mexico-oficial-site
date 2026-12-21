<?php

namespace App\Http\Controllers;

/*header('Access-Control-Allow-Origin: *');
header("Access-Control-Allow-Headers: X-API-KEY, Origin, X-Requested-With, Content-Type, Accept, Access-Control-Request-Method");
header("Access-Control-Allow-Methods: GET, POST, OPTIONS, PUT, DELETE");
header("Allow: GET, POST, OPTIONS, PUT, DELETE");*/

use Illuminate\Http\Request;
use Illuminate\Support\Facades\Storage;
use Illuminate\Http\Response;
use App\Models\PromocionesModelo;
use App\Models\ServiciosModelo;
use App\Models\ProductosModelo;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Str;

class INGR_PromocionesController extends Controller{
  public function folioMaxPromocion(Request $request){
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
    $folioMax = PromocionesModelo::where("empresa",$empresa_id)
    ->lockForUpdate()->max('folio');

    return response()->json([
      'folioCompleto' => $JwtAuth->generar($folioMax),
      'folio' => $folioMax,
      'codigo' => 200,
      'status' => 'success'
    ]);
  }

  public function folioNewRegPromocion(Request $request){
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
    $folioDesc = PromocionesModelo::where("empresa",$empresa_id)
    ->lockForUpdate()->max('folio');
    $folioMax = $folioDesc ? $folioDesc + 1 : 1;

    return response()->json([
      'folioCompleto' => $JwtAuth->generar($folioMax),
      'folio' => $folioMax,
      'codigo' => 200,
      'status' => 'success'
    ]);
  }

  public function listaPromociones(Request $request){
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
      
      $queryPromo = PromocionesModelo::join("main_empresas AS emp", "ingr_catalogo_promociones.empresa", "=", "emp.id")
      ->join("main_empresa_usuario AS empuser", "emp.id", "=", "empuser.empresa")
      ->join("teci_usuarios_catalogo AS users", "empuser.usuario", "=", "users.id")
      ->where([
        "ingr_catalogo_promociones.status_activacion" => TRUE,
        "ingr_catalogo_promociones.status" => TRUE,
        'emp.empresa_token' => $empresa,
        'users.usuario_token' => $usuario,
      ])
      ->when($periodo != 'all_partidas', function ($query) use ($fechaInicio, $fechaFin) {
        return $query->whereBetween("ingr_catalogo_promociones.promocion_fecha_contabilizacion", [$fechaInicio, $fechaFin]);
      })
      ->get();

      if ($queryPromo->isEmpty()) {
        $dataMensaje = array(
          'code' => 200,
          'status' => 'error',
          'message' => 'No se encontraron promociones registradas'
        );
      } else {
        $JwtAuth = new \App\Helpers\JwtAuth();
        $listaPromociones = [];

        foreach ($queryPromo as $vPromo) {
          $listaPromociones[] = [
            "token_promocion" => $vPromo->token_promocion,
            "folio" => "PROMO-" . $JwtAuth->generarFolio($vPromo->folio),
            "fecha_contabilizacion" => $vPromo->promocion_fecha_contabilizacion ? $JwtAuth->mostrarUnixAFechaMexico($vPromo->promocion_fecha_contabilizacion) : '',
            "alias" => $JwtAuth->desencriptar($vPromo->alias),
            "concepto" => $JwtAuth->desencriptar($vPromo->concepto),
            "cuo_porc" => $vPromo->cuo_porc == 'c' ? 'cuota' : 'porcentaje',
            "cantidad_base" => $JwtAuth->desencriptar($vPromo->cantidad_base),
            "aplicacion" => $vPromo->aplicacion == 'usa' ? 'eventual' : ($vPromo->aplicacion == 'ind' ? 'indeterminado' : 'determinado'),
            "fecha_inicio" => $vPromo->fecha_inicio != '-' ? $JwtAuth->mostrarUnixAFechaMexico($vPromo->fecha_inicio) : '-',
            "fecha_fin" => $vPromo->fecha_fin = '-' ? $JwtAuth->mostrarUnixAFechaMexico($vPromo->fecha_fin) : '-',
            "fecha_activacion" => $vPromo->fecha_activacion ? $JwtAuth->mostrarUnixAFechaMexico($vPromo->fecha_activacion) : '',
            "vinculacion" => false,
          ];
        }
        $dataMensaje = array(
          "status" => "success",
          "code" => 200,
          "promociones" => $listaPromociones
        );
      }
    }
    return response()->json($dataMensaje, $dataMensaje['code']);
  }

  public function listaPromocionesDesac(Request $request){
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
      
      $queryPromo = PromocionesModelo::join("main_empresas AS emp", "ingr_catalogo_promociones.empresa", "=", "emp.id")
      ->join("main_empresa_usuario AS empuser", "emp.id", "=", "empuser.empresa")
      ->join("teci_usuarios_catalogo AS users", "empuser.usuario", "=", "users.id")
      ->where([
        "ingr_catalogo_promociones.status_activacion" => FALSE,
        "ingr_catalogo_promociones.status" => TRUE,
        'emp.empresa_token' => $empresa,
        'users.usuario_token' => $usuario,
      ])
      ->when($periodo != 'all_partidas', function ($query) use ($fechaInicio, $fechaFin) {
        return $query->whereBetween("ingr_catalogo_promociones.promocion_fecha_contabilizacion", [$fechaInicio, $fechaFin]);
      })
      ->get();

      if ($queryPromo->isEmpty()) {
        $dataMensaje = array(
          'code' => 200,
          'status' => 'error',
          'message' => 'No se encontraron promociones registradas'
        );
      } else {
        $JwtAuth = new \App\Helpers\JwtAuth();
        $listaPromociones = [];

        foreach ($queryPromo as $vPromo) {
          //da_te_default_timezone_set($value->zona_horaria);
          $listaPromociones[] = [
            "token_promocion" => $vPromo->token_promocion,
            "folio" => "PROMO-" . $JwtAuth->generarFolio($vPromo->folio),
            "fecha_contabilizacion" => $vPromo->promocion_fecha_contabilizacion ? $JwtAuth->mostrarUnixAFechaMexico($vPromo->promocion_fecha_contabilizacion) : '',
            "alias" => $JwtAuth->desencriptar($vPromo->alias),
            "concepto" => $JwtAuth->desencriptar($vPromo->concepto),
            "cuo_porc" => $vPromo->cuo_porc == FALSE ? 'cuota' : 'porcentaje',
            "cantidad_base" => $JwtAuth->desencriptar($vPromo->cantidad_base),
            "aplicacion" => $vPromo->aplicacion == 'usa' ? 'eventual' : ($vPromo->aplicacion == 'ind' ? 'indeterminado' : 'determinado'),
            "fecha_inicio" => $vPromo->fecha_inicio != '-' ? $JwtAuth->mostrarUnixAFechaMexico($vPromo->fecha_inicio) : '-',
            "fecha_fin" => $vPromo->fecha_fin = '-' ? $JwtAuth->mostrarUnixAFechaMexico($vPromo->fecha_fin) : '-',
            "fecha_activacion" => $vPromo->fecha_activacion ? $JwtAuth->mostrarUnixAFechaMexico($vPromo->fecha_activacion) : '',
            "vinculacion" => false,
          ];
        }
        $dataMensaje = array(
          "status" => "success",
          "code" => 200,
          "promociones" => $listaPromociones
        );
      }
    }
    return response()->json($dataMensaje, $dataMensaje['code']);
  }

  public function verPromocion(Request $request){
    $empresa = $request->get('malchut_ctx')->malchut_hotam;
    $usuario = $request->get('user_auth')->keter_davidic;

    if (!$empresa) {
      return response()->json(['status' => 'error','message' => 'Usuario no autenticado, debe seleccionar una empresa'], 428);
    }

    if (!$usuario) {
      return response()->json(['status' => 'error','message' => 'Usuario no autenticado'], 401);
    }

    $validate = \Validator::make($request->all(),[
      'token_promocion' => 'required|string'
    ]);

    if ($validate->fails()) {
			$dataMensaje = array(
				'status' => 'error',
				'code' => 200,
				'message' => 'El rango de fechas es inválido',
				'errors' => $validate->errors()
			);
    } else {
      $token_promocion = $request->input('token_promocion');
      
      $infoPromo = PromocionesModelo::join("main_empresas AS emp", "ingr_catalogo_promociones.empresa", "emp.id")
      ->join("main_empresa_usuario AS empuser", "emp.id", "empuser.empresa")
      ->join("teci_usuarios_catalogo AS users", "empuser.usuario", "users.id")
      ->where([
        'ingr_catalogo_promociones.token_promocion' => $token_promocion,
        'ingr_catalogo_promociones.status' => TRUE,
        'emp.empresa_token' => $empresa,
        'users.usuario_token' => $usuario,
      ])
      ->select("ingr_catalogo_promociones.*")
      ->first();

      if (!$infoPromo) {
        $dataMensaje = array(
          'code' => 200,
          'status' => 'error',
          'message' => 'No se encontraron promociones registradas'
        );
      } else {
        $JwtAuth = new \App\Helpers\JwtAuth();
        $detallePromocion = [];

        $infoVentas = [];
        $ventasPromocion = DB::table("ingr_ventas AS vntIngr")//det_venta ingr_ventas_detalle  	venta_raiz 	ingr_ventas
        ->join("ingr_ventas_detalle AS vtnDet", "vntIngr.id", "=", "vtnDet.venta_raiz")
        ->join("ingr_ventas_descu_promo AS vntDesc", "vtnDet.id", "=", "vntDesc.det_venta")

        ->join("sos_last_folders_series AS ser", "vntIngr.serie", "=", "ser.id")
        ->join("sos_last_folders_subseries AS subser", "vntIngr.subserie", "=", "subser.id")
        ->where('vntDesc.promocion',$infoPromo->id)
        ->get();

        foreach ($ventasPromocion as $vntFor) {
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

        $validateVinculo = $ventasPromocion->isEmpty() ? false : true;

        if ($infoPromo->cuo_porc === 'c') {
          $cuota_percent = 'cuota';
          $txtbase = explode("$", $JwtAuth->desencriptar($infoPromo->cantidad_base));//explode("$", $JwtAuth->desencriptar($detailPromocion->cantidad_base))
          $res_cantidad_base = $txtbase[1];
        } else {
          $cuota_percent = 'porcentaje';
          $txtbase = explode("%", $JwtAuth->desencriptar($infoPromo->cantidad_base));//explode("%", $JwtAuth->desencriptar($detailPromocion->cantidad_base))
          $res_cantidad_base = $txtbase[0];
        }

        $aplicacion = match ($infoPromo->aplicacion) {
          'usa' => "eventual",
          'ind' => "pIndeterminado",
          'det' => "pDeterminado",
          default     => "",
        };

        $periodo_inicio = match ($infoPromo->aplicacion) {
          'usa' => "",
          'ind' => $JwtAuth->mostrarUnixAFechaMexico($infoPromo->fecha_inicio),
          'det' => $JwtAuth->mostrarUnixAFechaMexico($infoPromo->fecha_inicio),
          default     => "",
        };

        $periodo_fin = match ($infoPromo->aplicacion) {
          'usa' => "",
          'ind' => "",
          'det' => $JwtAuth->mostrarUnixAFechaMexico($infoPromo->fecha_fin),
          default     => "",
        };

        $activacion_status = $infoPromo->status_activacion ? true : false;

        $arrayServVigentes = array();
        $arrayServVinculados = array();
        $arrayServDeleted = array();

        //$servListPrm = ServiciosModelo::join("main_empresas AS emp", "in_egr_catalogo_servicios.administrador", "=", "emp.id")
        //->join("main_empresa_usuario AS empuser", "emp.id", "=", "empuser.empresa")
        //->join("teci_usuarios_catalogo AS users", "empuser.usuario", "=", "users.id")
        //->where([
        //  'in_egr_catalogo_servicios.status' => TRUE,
        //  'in_egr_catalogo_servicios.proceso' => "v",
        //  'in_egr_catalogo_servicios.modulo_mostrador' => TRUE,
        //  'emp.empresa_token' => $empresa,
        //  'users.usuario_token' => $usuario,
        //])
        //->select("in_egr_catalogo_servicios.*")
        //->get();

        $servListPrm = ServiciosModelo::join("main_empresas AS emp", "in_egr_catalogo_servicios.administrador", "=", "emp.id")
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

        foreach ($servListPrm as $vSrvd) {
          $logo_serv = "./assets/images/catalogos/default_servicio.jpg";

          $checkListaServ = DB::table("ingr_detalle_promocion")
          ->where([
            'servicio' => $vSrvd->id,
            'promocion' => $infoPromo->id
          ])
          ->select("servicio","status","token_detalle_promocion")
          ->first();

          $vincPromoServ = false;
          $tokenPromoDetalle = '';
          if ($checkListaServ && $checkListaServ->status) {
            $vincPromoServ = true;
            $tokenPromoDetalle = $checkListaServ->token_detalle_promocion;
          }

          $arrayServList = array(
            "token_cat_servicios" => $vSrvd->token_cat_servicios,
            "imagen" => $logo_serv,
            "clasificacion" => $JwtAuth->generar($vSrvd->clasificacion) . '-' . $JwtAuth->generar($vSrvd->folio_genero) . '-' . $JwtAuth->generar($vSrvd->folio),
            "servicio" => $JwtAuth->desencriptar($vSrvd->servicio),
            "clave" => $vSrvd->clave,
            "vincPromoServ" => $vincPromoServ,
            "tokenPromoDetalle" => $tokenPromoDetalle,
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

        foreach ($queryListProd as $vPrdPromo) {
          $buyList = ProductosModelo::join("eegr_compras_detalle AS detcomp", "in_egr_catalogo_productos.id", "=", "detcomp.producto")
            ->join("eegr_compras_recepcion AS recept", "detcomp.id", "=", "recept.detalle_compra")
            ->join("in_egr_establecimientos_almacen AS det_alm", "recept.id", "=", "det_alm.recepcion_compra")
            ->join("eegr_compras AS buy", "detcomp.numero_compra", "=", "buy.id")
            ->join("main_empresas AS emp", "in_egr_catalogo_productos.admin_empresa", "=", "emp.id")
            ->join("main_empresa_usuario AS empuser", "emp.id", "=", "empuser.empresa")
            ->join("teci_usuarios_catalogo AS users", "empuser.usuario", "=", "users.id")
            ->where([
              'buy.status_recepcion' => TRUE,
              'recept.recept_status' => TRUE,
              //'det_alm.existencia' > 0,
              'detcomp.activo_fijo' => NULL,
              'detcomp.activo_intangible' => NULL,
              'in_egr_catalogo_productos.token_cat_productos' => $vPrdPromo->token_cat_productos,
              'emp.empresa_token' => $empresa,
              'users.usuario_token' => $usuario,
            ])
            ->whereRaw('det_alm.existencia != 0')
            ->orderBy('detcomp.id', 'DESC')->get();

          if (count($buyList) > 0) {
            $logo_prod = "./assets/images/catalogos/default_producto.jpg";

            $checkListaProd = DB::table("ingr_detalle_promocion")
            ->where([
              'producto' => $vPrdPromo->id,
              'promocion' => $infoPromo->id
            ])
            ->select("producto","status","token_detalle_promocion")
            ->first();

            $vincPromoProd = false;
            $tokenPromoDetalle = '';
            if ($checkListaProd->status == TRUE) {
              $vincPromoProd = true;
              $tokenPromoDetalle = $checkListaProd->token_detalle_promocion;
            }

            $arrayProdVig = array(
              "token_cat_productos" => $vPrdPromo->token_cat_productos,
              "imagen" => $logo_prod,
              "clasificacion" => $JwtAuth->generar($vPrdPromo->clasificacion) . '-' . $JwtAuth->generar($vPrdPromo->folio_genero) . '-' . $JwtAuth->generar($vPrdPromo->folio),
              "producto" => $JwtAuth->desencriptar($vPrdPromo->producto),
              "clave" => $vPrdPromo->clave,
              "vincPromoProd" => $vincPromoProd,
              "tokenPromoDetalle" => $tokenPromoDetalle,
            );

            if ($checkListaProd) {
              if ($checkListaProd->status) {
                $arrayProdVinculados[] = $arrayProdVig;
              } else {
                $arrayProdDeleted[] = $arrayProdVig;
              }
            } else {
              $arrayProdVigentes[] = $arrayProdVig;
            }
          }
        }

        $detallePromocion[] = [
          "token_promocion" => $infoPromo->token_promocion,
          "folio_promocion" => "PROMO-" . $JwtAuth->generarFolio($infoPromo->folio),
          "alias_promocion" => $JwtAuth->desencriptar($infoPromo->alias),
          "concepto_promocion" => $JwtAuth->desencriptar($infoPromo->concepto),
          "cuo_porc" => $cuota_percent,
          "cantidad_base" => $res_cantidad_base,
          "aplicacion" => $aplicacion,
          "periodo_inicio" => $periodo_inicio,
          "periodo_fin" => $periodo_fin,
          "status_activacion" => $activacion_status,
          "fecha_activacion" => $JwtAuth->mostrarUnixAFechaMexico($infoPromo->fecha_activacion),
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
          'datosPromocion' => $detallePromocion,
          'code' => 200,
          'status' => 'success'
        );
      }
    }
    return response()->json($dataMensaje, $dataMensaje['code']);
  }

  public function stopPromocion(Request $request){
    $empresa = $request->get('malchut_ctx')->malchut_hotam;
    $usuario = $request->get('user_auth')->keter_davidic;

    if (!$empresa) {
      return response()->json(['status' => 'error','message' => 'Usuario no autenticado, debe seleccionar una empresa'], 428);
    }

    if (!$usuario) {
      return response()->json(['status' => 'error','message' => 'Usuario no autenticado'], 401);
    }

    $validate = \Validator::make($request->all(),[
      'token_promocion' => 'required|string'
    ]);

    if ($validate->fails()) {
			$dataMensaje = array(
				'status' => 'error',
				'code' => 200,
				'message' => 'El rango de fechas es inválido',
				'errors' => $validate->errors()
			);
    } else {
      $token_promocion = $request->input('token_promocion');
      
      $infoPromocion = PromocionesModelo::join("main_empresas AS emp", "ingr_catalogo_promociones.empresa", "emp.id")
      ->join("main_empresa_usuario AS empuser", "emp.id", "empuser.empresa")
      ->join("vhum_empleados_catalogo AS pers", "empuser.personal", "pers.id")
      ->join("teci_usuarios_catalogo AS users", "pers.usuario", "users.id")
      ->where([
        'ingr_catalogo_promociones.token_promocion' => $token_promocion,
        'ingr_catalogo_promociones.status' => TRUE,
        'emp.empresa_token' => $empresa,
        'users.usuario_token' => $usuario,
      ])
      ->select("ingr_catalogo_promociones.*")
      ->first();

      if (!$infoPromocion) {
        $dataMensaje = array(
          'code' => 200,
          'status' => 'error',
          'message' => 'No se encontraron promociones registradas'
        );
      } else {
        $JwtAuth = new \App\Helpers\JwtAuth();
        
        $tiempo = time();
        $updatedPromo = DB::table("ingr_catalogo_promociones")
        ->where('id',$infoPromocion->id)
        ->limit(1)->update(array(
          "fecha_activacion" => $tiempo,
          "status_activacion" => FALSE,
        ));

        if ($updatedPromo) {
          $queryDetPromo = DB::table("ingr_detalle_promocion")
          ->where('promocion',$infoPromocion->id)
          ->get();

          $contadorPromocionesDetalle = 0;
          //echo count($queryDetDesc);
          foreach ($queryDetPromo as $dPromoDet) {
            $updateDetalleDesc = DB::table('ingr_detalle_promocion')
            ->where('id',$dPromoDet->id)
            ->limit(1)->update(array(
              "fecha_activacion" => $tiempo,
              "status_activacion" => FALSE,
            ));

            if ($updateDetalleDesc) {
              ++$contadorPromocionesDetalle;
            }
          }

          if ($updatedPromo && $contadorPromocionesDetalle == count($queryDetPromo)) {
            $dataMensaje = array(
              'message' => 'Promoción deshabilitada',
              'code' => 200,
              'status' => 'success'
            );
          } else {
            $dataMensaje = array(
              'message' => '¨Promoción no deshabilitada, intente mas tarde o comuniquese a soporte',
              'code' => 200,
              'status' => 'error'
            );
          }
        } else {
          $dataMensaje = array(
            'message' => 'Promoción no deshabilitada, intente mas tarde o comuniquese a soporte',
            'code' => 200,
            'status' => 'error'
          );
        }
      }
    }
    return response()->json($dataMensaje, $dataMensaje['code']);
  }

  public function habilitarPromocion(Request $request){
    $empresa = $request->get('malchut_ctx')->malchut_hotam;
    $usuario = $request->get('user_auth')->keter_davidic;

    if (!$empresa) {
      return response()->json(['status' => 'error','message' => 'Usuario no autenticado, debe seleccionar una empresa'], 428);
    }

    if (!$usuario) {
      return response()->json(['status' => 'error','message' => 'Usuario no autenticado'], 401);
    }

    $validate = \Validator::make($request->all(),[
      'token_promocion' => 'required|string'
    ]);

    if ($validate->fails()) {
			$dataMensaje = array(
				'status' => 'error',
				'code' => 200,
				'message' => 'El rango de fechas es inválido',
				'errors' => $validate->errors()
			);
    } else {
      $token_promocion = $request->input('token_promocion');
      
      $infoPromocion = PromocionesModelo::join("main_empresas AS emp", "ingr_catalogo_promociones.empresa", "emp.id")
      ->join("main_empresa_usuario AS empuser", "emp.id", "empuser.empresa")
      ->join("vhum_empleados_catalogo AS pers", "empuser.personal", "pers.id")
      ->join("teci_usuarios_catalogo AS users", "pers.usuario", "users.id")
      ->where([
        'ingr_catalogo_promociones.token_promocion' => $token_promocion,
        'ingr_catalogo_promociones.status' => TRUE,
        'emp.empresa_token' => $empresa,
        'users.usuario_token' => $usuario,
      ])
      ->select("ingr_catalogo_promociones.*")
      ->first();

      if (!$infoPromocion) {
        $dataMensaje = array(
          'code' => 200,
          'status' => 'error',
          'message' => 'No se encontraron promociones registradas'
        );
      } else {
        $JwtAuth = new \App\Helpers\JwtAuth();
        
        $tiempo = time();
        $updatedPromo = DB::table("ingr_catalogo_promociones")
        ->where('id',$infoPromocion->id)
        ->limit(1)->update(array(
          "fecha_activacion" => $tiempo,
          "status_activacion" => TRUE,
        ));

        if ($updatedPromo) {
          $queryDetPromo = DB::table("ingr_detalle_promocion")
          ->where('promocion',$infoPromocion->id)
          ->get();

          $contadorPromocionesDetalle = 0;
          
          //echo count($queryDetDesc);
          foreach ($queryDetPromo as $dPromoDet) {
            $updateDetalleDesc = DB::table('ingr_detalle_promocion')
            ->where('id',$dPromoDet->id)
            ->limit(1)->update(array(
              "fecha_activacion" => $tiempo,
              "status_activacion" => TRUE,
            ));

            if ($updateDetalleDesc) {
              ++$contadorPromocionesDetalle;
            }
          }

          if ($updatedPromo && $contadorPromocionesDetalle == count($queryDetPromo)) {
            $dataMensaje = array(
              'message' => 'Promoción habilitada',
              'code' => 200,
              'status' => 'success'
            );
          } else {
            $dataMensaje = array(
              'message' => '¨Promoción no habilitada, intente mas tarde o comuniquese a soporte',
              'code' => 200,
              'status' => 'error'
            );
          }
        } else {
          $dataMensaje = array(
            'message' => '¨Promoción no habilitada, intente mas tarde o comuniquese a soporte',
            'code' => 200,
            'status' => 'error'
          );
        }
      }
    }
    return response()->json($dataMensaje, $dataMensaje['code']);
  }

  public function listaPromocionesDel(Request $request){
    $empresa = $request->get('malchut_ctx')->malchut_hotam;
    $usuario = $request->get('user_auth')->keter_davidic;

    if (!$empresa) {
      return response()->json(['status' => 'error','message' => 'Usuario no autenticado, debe seleccionar una empresa'], 428);
    }

    if (!$usuario) {
      return response()->json(['status' => 'error','message' => 'Usuario no autenticado'], 401);
    }
    
    $queryPromo = PromocionesModelo::join("main_empresas AS emp", "ingr_catalogo_promociones.empresa", "=", "emp.id")
    ->join("main_empresa_usuario AS empuser", "emp.id", "=", "empuser.empresa")
    ->join("teci_usuarios_catalogo AS users", "empuser.usuario", "=", "users.id")
    ->where([
      "ingr_catalogo_promociones.status" => FALSE,
      'emp.empresa_token' => $empresa,
      'users.usuario_token' => $usuario,
    ])->get();

    if ($queryPromo->isEmpty()) {
      $dataMensaje = array(
        'code' => 200,
        'status' => 'error',
        'message' => 'No se encontraron promociones registradas'
      );
    } else {
      $JwtAuth = new \App\Helpers\JwtAuth();
      $listaPromociones = [];
      
      foreach ($queryPromo as $vPromo) {
        //da_te_default_timezone_set($value->zona_horaria);
        $listaPromociones[] = [
          "token_promocion" => $vPromo->token_promocion,
          "folio" => "PROMO-" . $JwtAuth->generarFolio($vPromo->folio),
          "alias" => $JwtAuth->desencriptar($vPromo->alias),
          "concepto" => $JwtAuth->desencriptar($vPromo->concepto),
          "fecha_delete" => $vPromo->fecha_delete_promo ? $JwtAuth->mostrarUnixAFechaMexico($vPromo->fecha_delete_promo) : ''
        ];
      }
      $dataMensaje = array(
        "status" => "success",
        "code" => 200,
        "promociones" => $listaPromociones
      );
    }
    return response()->json($dataMensaje, $dataMensaje['code']);
  }

  public function eliminapromocion(Request $request){
    $empresa = $request->get('malchut_ctx')->malchut_hotam;
    $usuario = $request->get('user_auth')->keter_davidic;

    if (!$empresa) {
      return response()->json(['status' => 'error','message' => 'Usuario no autenticado, debe seleccionar una empresa'], 428);
    }

    if (!$usuario) {
      return response()->json(['status' => 'error','message' => 'Usuario no autenticado'], 401);
    }

    $validate = \Validator::make($request->all(),[
      'token_promocion' => 'required|string'
    ]);

    if ($validate->fails()) {
			$dataMensaje = array(
				'status' => 'error',
				'code' => 200,
				'message' => 'El rango de fechas es inválido',
				'errors' => $validate->errors()
			);
    } else {
      $token_promocion = $request->input('token_promocion');
      
      $infoPromocion = PromocionesModelo::join("main_empresas AS emp", "ingr_catalogo_promociones.empresa", "emp.id")
      ->join("main_empresa_usuario AS empuser", "emp.id", "empuser.empresa")
      ->join("teci_usuarios_catalogo AS users", "empuser.usuario", "users.id")
      ->where([
        'ingr_catalogo_promociones.token_promocion' => $token_promocion,
        'ingr_catalogo_promociones.status' => TRUE,
        'emp.empresa_token' => $empresa,
        'users.usuario_token' => $usuario,
      ])
      ->select("ingr_catalogo_promociones.*")
      ->first();

      if (!$infoPromocion) {
        $dataMensaje = array(
          'code' => 200,
          'status' => 'error',
          'message' => 'No se encontraron promociones registradas'
        );
      } else {
        $JwtAuth = new \App\Helpers\JwtAuth();
        $ventasPromocion = DB::table("ingr_ventas AS sell")
        ->join("ingr_ventas_detalle AS detSell", "sell.id", "detSell.venta_raiz")
        ->join("ingr_ventas_descu_promo AS pmDescVent", "detSell.id", "pmDescVent.det_venta")
        ->where('pmDescVent.promocion',$infoPromocion->id)
        ->get();

        if (!$ventasPromocion->isEmpty()) {
          return response()->json([
            'status' => 'error',
            'message' => 'Promoción no eliminada por vinculación a ventas, intente mas tarde o comuniquese a soporte'
          ], 400);
        }
        
        $updatedPromo = DB::table("ingr_catalogo_promociones")
        ->where('id',$infoPromocion->id)
        ->limit(1)->update(array(
          "fecha_delete" => time(),
          "status" => FALSE,
        ));

        if ($updatedPromo) {
          $dataMensaje = array(
            'message' => 'Promoción eliminada',
            'code' => 200,
            'status' => 'success'
          );
        } else {
          $dataMensaje = array(
            'message' => 'Promoción no eliminada, intente mas tarde o comuniquese a soporte',
            'code' => 200,
            'status' => 'error'
          );
        }
      }
    }
    return response()->json($dataMensaje, $dataMensaje['code']);
  }

  public function restaurapromocion(Request $request){
    $empresa = $request->get('malchut_ctx')->malchut_hotam;
    $usuario = $request->get('user_auth')->keter_davidic;

    if (!$empresa) {
      return response()->json(['status' => 'error','message' => 'Usuario no autenticado, debe seleccionar una empresa'], 428);
    }

    if (!$usuario) {
      return response()->json(['status' => 'error','message' => 'Usuario no autenticado'], 401);
    }

    $validate = \Validator::make($request->all(),[
      'token_promocion' => 'required|string'
    ]);

    if ($validate->fails()) {
			$dataMensaje = array(
				'status' => 'error',
				'code' => 200,
				'message' => 'El rango de fechas es inválido',
				'errors' => $validate->errors()
			);
    } else {
      $token_promocion = $request->input('token_promocion');
      
      $infoPromocion = PromocionesModelo::join("main_empresas AS emp", "ingr_catalogo_promociones.empresa", "emp.id")
      ->join("main_empresa_usuario AS empuser", "emp.id", "empuser.empresa")
      ->join("teci_usuarios_catalogo AS users", "empuser.usuario", "users.id")
      ->where([
        'ingr_catalogo_promociones.token_promocion' => $token_promocion,
        'ingr_catalogo_promociones.status' => FALSE,
        'emp.empresa_token' => $empresa,
        'users.usuario_token' => $usuario,
      ])
      ->select("ingr_catalogo_promociones.*")
      ->first();

      if (!$infoPromocion) {
        $dataMensaje = array(
          'code' => 200,
          'status' => 'error',
          'message' => 'No se encontraron promociones registradas'
        );
      } else {
        $JwtAuth = new \App\Helpers\JwtAuth();
        
        $updatedPromo = DB::table("ingr_catalogo_promociones")
        ->where('id',$infoPromocion->id)
        ->limit(1)->update(array(
          "fecha_delete" => '',
          "status" => TRUE,
        ));

        if ($updatedPromo) {
          $dataMensaje = array(
            'message' => 'Promoción restaurada',
            'code' => 200,
            'status' => 'success'
          );
        } else {
          $dataMensaje = array(
            'message' => 'Promoción no restaurada, intente mas tarde o comuniquese a soporte',
            'code' => 200,
            'status' => 'error'
          );
        }
      }
    }
    return response()->json($dataMensaje, $dataMensaje['code']);
  }

  public function eliminaPermPromocion(Request $request){
    $empresa = $request->get('malchut_ctx')->malchut_hotam;
    $usuario = $request->get('user_auth')->keter_davidic;

    if (!$empresa) {
      return response()->json(['status' => 'error','message' => 'Usuario no autenticado, debe seleccionar una empresa'], 428);
    }

    if (!$usuario) {
      return response()->json(['status' => 'error','message' => 'Usuario no autenticado'], 401);
    }

    $validate = \Validator::make($request->all(),[
      'token_promocion' => 'required|string'
    ]);

    if ($validate->fails()) {
			$dataMensaje = array(
				'status' => 'error',
				'code' => 200,
				'message' => 'El rango de fechas es inválido',
				'errors' => $validate->errors()
			);
    } else {
      $token_promocion = $request->input('token_promocion');
      
      $infoPromocion = PromocionesModelo::join("main_empresas AS emp", "ingr_catalogo_promociones.empresa", "emp.id")
      ->join("main_empresa_usuario AS empuser", "emp.id", "empuser.empresa")
      ->join("teci_usuarios_catalogo AS users", "empuser.usuario", "users.id")
      ->where([
        'ingr_catalogo_promociones.token_promocion' => $token_promocion,
        'ingr_catalogo_promociones.status' => FALSE,
        'emp.empresa_token' => $empresa,
        'users.usuario_token' => $usuario,
      ])
      ->select("ingr_catalogo_promociones.*")
      ->first();

      if (!$infoPromocion) {
        $dataMensaje = array(
          'code' => 200,
          'status' => 'error',
          'message' => 'No se encontraron promociones registradas'
        );
      } else {
        $JwtAuth = new \App\Helpers\JwtAuth();

        $ventasPromocion = DB::table("ingr_ventas AS sell")
        ->join("ingr_ventas_detalle AS detSell", "sell.id", "detSell.venta_raiz")
        ->join("ingr_ventas_descu_promo AS pmDescVent", "detSell.id", "pmDescVent.det_venta")
        ->where('pmDescVent.promocion',$infoPromocion->id)
        ->get();

        if (!$ventasPromocion->isEmpty()) {
          return response()->json([
            'status' => 'error',
            'message' => 'Promoción no eliminada por vinculación a ventas, intente mas tarde o comuniquese a soporte'
          ], 400);
        }

        try {
          DB::transaction(function () use ($infoPromocion) {
            DB::table('ingr_detalle_promocion')
            ->where('promocion', $infoPromocion->id)
            ->delete();
  
            PromocionesModelo::where('id', $infoPromocion->id)->delete();
          });
  
          $dataMensaje = [
            'message' => 'Promoción eliminada',
            'code' => 200,
            'status' => 'success'
          ];
  
        } catch (\Throwable $e) {
          $dataMensaje = [
            'message' => 'Promoción no eliminada, intente más tarde o comuníquese a soporte',
            'code' => 500,
            'status' => 'error'
          ];
        }
      }
    }
    return response()->json($dataMensaje, $dataMensaje['code']);
  }

  private function revisaErroresPromocion($tipo,$concepto,$fecha_inicia,$fecha_termina,$JwtAuth){
    $error_encontrado = '';
    $okFechaInicia = isset($fecha_inicia) && !empty($fecha_inicia) && preg_match($JwtAuth->filtroFecha(), $fecha_inicia) && empty($fecha_termina);
    $okDetFechaInicia = isset($fecha_inicia) && !empty($fecha_inicia) && preg_match($JwtAuth->filtroFecha(), $fecha_inicia);
    $okFechaFin = isset($fecha_termina) && !empty($fecha_termina) && preg_match($JwtAuth->filtroFecha(), $fecha_termina);

    if ($tipo == 'pIndeterminado') {
      if (!$okFechaInicia) {
        $error_encontrado = 'fecha de inicio de la promoción ' . $concepto . ' es invalida';
      }
    } else if ($tipo == 'pDeterminado') {
      if (!$okDetFechaInicia) { $error_encontrado = 'fecha de inicio de la promoción ' . $concepto . ' es invalida'; }
      if (!$okFechaFin) { $error_encontrado = 'fecha de finalización de la promoción ' . $concepto . ' es invalida'; }
    }
    return $error_encontrado;
  }

  public function updateGeneralesPromocion(Request $request){
    $empresa = $request->get('malchut_ctx')->malchut_hotam;
    $usuario = $request->get('user_auth')->keter_davidic;

    if (!$empresa) {
      return response()->json(['status' => 'error','message' => 'Usuario no autenticado, debe seleccionar una empresa'], 428);
    }

    if (!$usuario) {
      return response()->json(['status' => 'error','message' => 'Usuario no autenticado'], 401);
    }

    $validate = \Validator::make($request->all(),[
      'token_promocion' => 'required|string',
      'alias' => 'required|string',
      'concepto' => 'required|string',
      'aplicacion' => 'required|string',
      'monto' => 'required|string',
      'tipo' => 'required|string',
      'fecha_inicia' => 'nullable|string',
      'fecha_termina' => 'nullable|string',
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
      $token_promocion = $request->input('token_promocion');
      $alias = $request->input('alias');
      $concepto = $request->input('concepto');
      $aplicacion = $request->input('aplicacion');
      $monto = $request->input('monto');
      $tipo = $request->input('tipo');
      $fecha_inicia = $request->input('fecha_inicia');
      $fecha_termina = $request->input('fecha_termina');
      
      $infoPromocion = PromocionesModelo::join("main_empresas AS emp", "ingr_catalogo_promociones.empresa", "emp.id")
      ->join("main_empresa_usuario AS empuser", "emp.id", "=", "empuser.empresa")
      ->join("teci_usuarios_catalogo AS users", "empuser.usuario", "=", "users.id")
      ->where([
        'ingr_catalogo_promociones.token_promocion' => $token_promocion,
        'ingr_catalogo_promociones.status' => TRUE,
        'emp.empresa_token' => $empresa,
        'users.usuario_token' => $usuario,
      ])
      ->select("ingr_catalogo_promociones.*")
      ->first();

      if (!$infoPromocion) {
        return response()->json([
          'status' => 'error',
          'message' => 'No se encontraron promociones registradas'
        ], 400);
      }

      $oKAlias = isset($alias) && !empty($alias) && preg_match($JwtAuth->filtroAlfaNumerico(), $alias);
      $oKConcepto = isset($concepto) && !empty($concepto) && preg_match($JwtAuth->filtroAlfaNumerico(), $concepto);
      $oKAplicacion = isset($aplicacion) && !empty($aplicacion) && preg_match($JwtAuth->filtroAlfaNumerico(), $aplicacion);
      $oKMonto = isset($monto) && !empty($monto) && preg_match($JwtAuth->filtroNumCosto(), $monto);
      $oKTipo = isset($tipo) && !empty($tipo) && preg_match($JwtAuth->filtroAlfaNumerico(), $tipo);
      
      if ($oKAlias && $oKConcepto && $oKAplicacion && $oKMonto && $oKTipo) {
        $detalleErrores = $this->revisaErroresPromocion($tipo,$concepto,$fecha_inicia,$fecha_termina,$JwtAuth);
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

        DB::beginTransaction();
        try {
          $updatePromociones = DB::table("ingr_catalogo_promociones")
          ->where('id',$infoPromocion->id)
          ->update(array(
            "alias" => $JwtAuth->encriptar($alias),
            "concepto" => $JwtAuth->encriptar($concepto),
            "cuo_porc" => $aplicacion_sql,
            "cantidad_base" => $monto_sql,
            "aplicacion" => $tipo_sql,
            "fecha_inicio" => $fecha_inicia_unix,
            "fecha_fin" => $fecha_termina_unix,
          ));

          if (!$updatePromociones) {
            throw new \Exception("Error al guardar la cabecera de la promoción.");
          }
  
          $queryDetPromo = DB::table("ingr_detalle_promocion")
          ->where('id',$infoPromocion->id)
          ->get();

          foreach ($queryDetPromo as $dPromoDet) {
            $updateDetallePromo = DB::table('ingr_detalle_promocion')
            ->where('id',$dPromoDet->id)
            ->update(array(
              "aplicacion" => $tipo,
              "fecha_inicio" => $fecha_inicia,
              "fecha_fin" => $fecha_termina,
            ));

            if (!$updateDetallePromo) {
              throw new \Exception("Error crítico al actualizar el detalle de la promoción.");
            }
          }

          DB::commit();
          
          $dataMensaje = array(
            'message' => 'La actualización de esta promoción se ha realizado correctamente',
            'code' => 200,
            'status' => 'success'
          );
        } catch (\Exception $e) {
          DB::rollBack();
          //Log::error('Error en carga/conciliación CFDI: ' . $e->getMessage());
    
          $dataMensaje = array(
            'status' => 'error',
            'code' => 500,
            'message' => 'La actualización de esta promoción no se realizó correctamente, intente mas tarde o comuniquese a soporte.' . $e->getMessage(),
            'line' => $e->getLine()
          );
        }
      } else {
        $mensaje_error = '';
        if (!$oKAlias) { $mensaje_error = 'alias de la promoción ' . $concepto . ' es invalido'; }
        if (!$oKConcepto) { $mensaje_error = 'concepto de la promoción ' . $alias . ' es invalido'; }
        if (!$oKAplicacion) { $mensaje_error = 'aplicación de la promoción ' . $concepto . ' es invalida'; }
        if (!$oKMonto) { $mensaje_error = 'monto de aplicación de la promoción ' . $concepto . ' es invalido'; }
        if (!$oKTipo) { $mensaje_error = 'tipo de aplicación de la promoción ' . $concepto . ' es invalido'; }
        $dataMensaje = array('status' => 'error','code' => 400,'message' => $mensaje_error);
      }
    }
    return response()->json($dataMensaje, $dataMensaje['code']);
  }

  public function registraPromocion(Request $request){
    $empresa = $request->get('malchut_ctx')->malchut_hotam;
    $usuario = $request->get('user_auth')->keter_davidic;

    if (!$empresa) {
      return response()->json(['status' => 'error','message' => 'Usuario no autenticado, debe seleccionar una empresa'], 428);
    }

    if (!$usuario) {
      return response()->json(['status' => 'error','message' => 'Usuario no autenticado'], 401);
    }

    $validate = \Validator::make($request->all(),[
        'fecha_contab_promo' => 'required|string',
        'alias' => 'required|string',
        'concepto' => 'required|string',
        'aplicacion' => 'required|string',
        'monto' => 'required|string',
        'tipo' => 'required|string',
        'fecha_inicia' => 'nullable|string',
        'fecha_termina' => 'nullable|string',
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
      $fecha_contab_promo = $request->input('fecha_contab_promo');
      $alias = $request->input('alias');
      $concepto = $request->input('concepto');
      $aplicacion = $request->input('aplicacion');
      $monto = $request->input('monto');
      $tipo = $request->input('tipo');
      $fecha_inicia = $request->input('fecha_inicia');
      $fecha_termina = $request->input('fecha_termina');
      
      $oKFCont = isset($fecha_contab_promo) && !empty($fecha_contab_promo) && preg_match($JwtAuth->filtroFecha(), $fecha_contab_promo);
      $oKAlias = isset($alias) && !empty($alias) && preg_match($JwtAuth->filtroAlfaNumerico(), $alias);
      $oKConcepto = isset($concepto) && !empty($concepto) && preg_match($JwtAuth->filtroAlfaNumerico(), $concepto);
      $oKAplicacion = isset($aplicacion) && !empty($aplicacion) && preg_match($JwtAuth->filtroAlfaNumerico(), $aplicacion);
      $oKMonto = isset($monto) && !empty($monto) && preg_match($JwtAuth->filtroNumCosto(), $monto);
      $oKTipo = isset($tipo) && !empty($tipo) && preg_match($JwtAuth->filtroAlfaNumerico(), $tipo);
      
      if ($oKFCont && $oKAlias && $oKConcepto && $oKAplicacion && $oKMonto && $oKTipo) {

        $detalleErrores = $this->revisaErroresPromocion($tipo,$concepto,$fecha_inicia,$fecha_termina,$JwtAuth);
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
          $maxFolioPromo = DB::table('ingr_catalogo_promociones')->where('empresa', $vEmp->id)->lockForUpdate()->max('folio');
          $folioPromo = $maxFolioPromo ? $maxFolioPromo + 1 : 1;
          $promocionFolio = "PROMO-" . $JwtAuth->generarFolio($folioPromo);
          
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
  
          $tokenPromo = Str::uuid()->toString();
          $newPromo = new PromocionesModelo();
          $newPromo->token_promocion = $tokenPromo;
          $newPromo->folio = $folioPromo;
          $newPromo->promocion_fecha_contabilizacion = $JwtAuth->convierteFechaEpoc($fecha_contab_promo);
          $newPromo->alias = $JwtAuth->encriptar($alias);
          $newPromo->concepto = $JwtAuth->encriptar($concepto);
          $newPromo->cuo_porc = $aplicacion_sql;
          $newPromo->cantidad_base = $monto_sql;
          $newPromo->aplicacion = $tipo_sql;
          $newPromo->fecha_inicio = $fecha_inicia;
          $newPromo->fecha_fin = $fecha_inicia_unix;
          $newPromo->fecha_activacion = $fecha_termina_unix;
          $newPromo->status_activacion = TRUE;
          $newPromo->fecha_delete = '';
          $newPromo->status = TRUE;
          $newPromo->empresa =  $vEmp->id;
          $salvaDesc = $newPromo->save();
          if ($salvaDesc) {
            $dataMensaje = array(
              'message' => "El registro de esta promoción se ha realizado correctamente con el folio $promocionFolio",
              'code' => 200,
              'status' => 'success'
            );
          } else {
            $dataMensaje = array(
              'message' => 'El registro de esta promoción no se realizó correctamente, intente mas tarde o comuniquese a soporte',
              'code' => 200,
              'status' => 'error'
            );
          }
        }
      } else {
        $mensaje_error = '';
        if (!$oKFCont) { $mensaje_error = 'fecha de contabilización de la promoción ' . $concepto . ' es invalida'; }
        if (!$oKAlias) { $mensaje_error = 'alias de la promoción ' . $concepto . ' es invalido'; }
        if (!$oKConcepto) { $mensaje_error = 'concepto de la promoción ' . $alias . ' es invalido'; }
        if (!$oKAplicacion) { $mensaje_error = 'aplicación de la promoción ' . $concepto . ' es invalida'; }
        if (!$oKMonto) { $mensaje_error = 'monto de aplicación de la promoción ' . $concepto . ' es invalido'; }
        if (!$oKTipo) { $mensaje_error = 'tipo de aplicación de la promoción ' . $concepto . ' es invalido'; }
        $dataMensaje = array('status' => 'error','code' => 400,'message' => $mensaje_error);
      }
    }
    return response()->json($dataMensaje, $dataMensaje['code']);
  }

  private function revisaErroresPromocionesList($promociones,$JwtAuth){
    $error_encontrado = '';
    
    foreach ($promociones as $vDesc) {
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
        $error_encontrado = 'alias de la promoción ' . $concepto . ' es invalido';
        continue; 
      }
      if (!$oKConcepto) { 
        $error_encontrado = 'concepto de la promoción ' . $alias . ' es invalido';
        continue; 
      }
      if (!$oKAplicacion) { 
        $error_encontrado = 'aplicación de la promoción ' . $concepto . ' es invalida';
        continue; 
      }
      if (!$oKMonto) { 
        $error_encontrado = 'monto de aplicación de la promoción ' . $concepto . ' es invalido';
        continue; 
      }
      if (!$oKTipo) { 
        $error_encontrado = 'tipo de aplicación de la promoción ' . $concepto . ' es invalido';
        continue; 
      }
      
      $okFechaInicia = isset($fecha_inicia) && !empty($fecha_inicia) && preg_match($JwtAuth->filtroFecha(), $fecha_inicia) && empty($fecha_termina);
      $okDetFechaInicia = isset($fecha_inicia) && !empty($fecha_inicia) && preg_match($JwtAuth->filtroFecha(), $fecha_inicia);
      $okFechaFin = isset($fecha_termina) && !empty($fecha_termina) && preg_match($JwtAuth->filtroFecha(), $fecha_termina);
      if ($tipo == 'pIndeterminado') {
        if (!$okFechaInicia) {
          $error_encontrado = 'fecha de inicio de la promoción ' . $concepto . ' es invalida';
          continue;
        }
      } else if ($tipo == 'pDeterminado') {
        if (!$okDetFechaInicia) { 
          $error_encontrado = 'fecha de inicio de la promoción ' . $concepto . ' es invalida';
          continue;
        }
        if (!$okFechaFin) { 
          $error_encontrado = 'fecha de finalización de la promoción ' . $concepto . ' es invalida';
          continue;
        }
      }
    }
    return $error_encontrado;
  }

  //mercancias
  public function registrarMercPromocion(Request $request){
    $empresa = $request->get('malchut_ctx')->malchut_hotam;
    $usuario = $request->get('user_auth')->keter_davidic;

    if (!$empresa) {
      return response()->json(['status' => 'error','message' => 'Usuario no autenticado, debe seleccionar una empresa'], 428);
    }

    if (!$usuario) {
      return response()->json(['status' => 'error','message' => 'Usuario no autenticado'], 401);
    }

    $validate = \Validator::make($request->all(),[
      'arrayAltaPromociones' => 'required|array',
      'token_cat_productos' => 'required|string',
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
      $promociones = $request->input('arrayAltaPromociones');
      $token_cat_productos = $request->input('token_cat_productos');

      $oKProd = isset($token_cat_productos) && !empty($token_cat_productos);
      $oKPromociones = isset($promociones) && !empty($promociones) && is_array($promociones);

      if ($oKProd && $oKPromociones) {
        $detalleErrores = $this->revisaErroresPromocionesList($promociones,$JwtAuth);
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
          foreach ($promociones as $vPromo) {
            $fecha_contab_promo = $vPromo['fecha_contab_promo'];
            $alias = $vPromo['alias'];
            $concepto = $vPromo['concepto'];
            $aplicacion = $vPromo['aplicacion'];
            $monto = $vPromo['monto'];
            $tipo = $vPromo['tipo'];
            $fecha_inicia = $vPromo['fecha_inicia'];
            $fecha_termina = $vPromo['fecha_termina'];            

            $maxFolioPromo = DB::table('ingr_catalogo_promociones')->where('empresa', $vEmp->id)->lockForUpdate()->max('folio');
            $folioPromo = $maxFolioPromo ? $maxFolioPromo + 1 : 1;
            $promocionFolio = "PROMO-" . $JwtAuth->generarFolio($folioPromo);
  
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

            $newPromo = new PromocionesModelo();
            $newPromo->token_promocion = Str::uuid()->toString();
            $newPromo->folio = $folioPromo;
            $newPromo->promocion_fecha_contabilizacion = $JwtAuth->convierteFechaEpoc($fecha_contab_promo);
            $newPromo->alias = $JwtAuth->encriptar($alias);
            $newPromo->concepto = $JwtAuth->encriptar($concepto);
            $newPromo->cuo_porc = $aplicacion_sql;
            $newPromo->cantidad_base = $monto_sql;
            $newPromo->aplicacion = $tipo_sql;
            $newPromo->fecha_inicio = $fecha_inicia;
            $newPromo->fecha_fin = $fecha_inicia_unix;
            $newPromo->fecha_activacion = $fecha_termina_unix;
            $newPromo->status_activacion = TRUE;
            $newPromo->fecha_delete = '';
            $newPromo->status = TRUE;
            $newPromo->empresa =  $vEmp->id;
            $salvaPromo = $newPromo->save();

            if (!$salvaPromo) {
              $dataMensaje = array(
                'message' => 'registro de la promoción ' . $concepto . ' no fue realizado debido a errores internos, intente nuevamente ó comuniquese a soporte.',
                'code' => 200,
                'status' => 'error'
              );
              throw new \Exception("registro de la promoción ' . $concepto . ' no fue realizado debido a errores internos, intente nuevamente ó comuniquese a soporte.");
            }

            if ($salvaPromo) {
              $obtenPromocion = $newPromo->id;
              $insertDetallePromo = DB::table("ingr_detalle_promocion")
              ->insert(array(
                "token_detalle_promocion" => Str::uuid()->toString(),
                "promocion" => $obtenPromocion,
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

              if (!$insertDetallePromo) {
                $dataMensaje = array(
                  'message' => 'La vinculación de este articulo con la promoción seleccionada no se realizó correctamente, intente mas tarde o comuniquese a soporte.',
                  'code' => 200,
                  'status' => 'error'
                );
                throw new \Exception("La vinculación de este articulo con la promoción seleccionada no se realizó correctamente, intente mas tarde o comuniquese a soporte.");
              }
            }
          }

          DB::commit();

          $dataMensaje = array(
            'message' => 'La vinculación de este articulo con la promoción seleccionada se ha realizado correctamente',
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
        if (!$oKPromociones) {$mensaje_error_main = 'Error en lista de promociones, verifique su información o comuniquese a soporte';}
        $dataMensaje = array('status' => 'error','code' => 200,'message' => $mensaje_error_main);
      }
    }
    return response()->json($dataMensaje, $dataMensaje['code']);
  }

  public function vincularMercPromocion(Request $request){
    $empresa = $request->get('malchut_ctx')->malchut_hotam;
    $usuario = $request->get('user_auth')->keter_davidic;

    if (!$empresa) {
      return response()->json(['status' => 'error','message' => 'Usuario no autenticado, debe seleccionar una empresa'], 428);
    }

    if (!$usuario) {
      return response()->json(['status' => 'error','message' => 'Usuario no autenticado'], 401);
    }

    $validate = \Validator::make($request->all(),[
      'token_promocion' => 'required|string',
      'token_cat_productos' => 'required|string',
    ]);

    if ($validate->fails()) {
			$dataMensaje = array(
				'status' => 'error',
				'code' => 200,
				'message' => 'El rango de fechas es inválido',
				'errors' => $validate->errors()
			);
    } else {
      $token_promocion = $request->input('token_promocion');
      $token_cat_productos = $request->input('token_cat_productos');
      
      $infoPromocion = PromocionesModelo::join("main_empresas AS emp", "ingr_catalogo_promociones.empresa", "emp.id")
      ->join("main_empresa_usuario AS empuser", "emp.id", "empuser.empresa")
      ->join("vhum_empleados_catalogo AS pers", "empuser.personal", "pers.id")
      ->join("teci_usuarios_catalogo AS users", "pers.usuario", "users.id")
      ->where([
        'ingr_catalogo_promociones.token_promocion' => $token_promocion,
        'ingr_catalogo_promociones.status' => TRUE,
        'emp.empresa_token' => $empresa,
        'users.usuario_token' => $usuario,
      ])
      ->select("ingr_catalogo_promociones.*")
      ->first();

      if (!$infoPromocion) {
        $dataMensaje = array(
          'code' => 200,
          'status' => 'error',
          'message' => 'No se encontraron promociones registradas'
        );
      } else {
        $JwtAuth = new \App\Helpers\JwtAuth();

        $obtenPromocion = $infoPromocion->id;
        $obtenProducto = DB::table("in_egr_catalogo_productos")->where("token_cat_productos",$token_cat_productos)->value("id");

        $selectAplicacionDesc = $infoPromocion->aplicacion;
        $fechaInicioDesc = $infoPromocion->fecha_inicio;
        $fechaFinDesc = $infoPromocion->fecha_fin;
        $fecha_activacion = $infoPromocion->fecha_activacion;
        $status_activacion = $infoPromocion->status_activacion;
        $fecha_delete = $infoPromocion->fecha_delete;
        $status_desc = $infoPromocion->status;

        $datoTokenPromocion = Str::uuid()->toString();
        $insertDetalleDesc = DB::table("ingr_detalle_promocion")
        ->insert(array(
          "token_detalle_promocion" => $datoTokenPromocion,
          "promocion" => $obtenPromocion,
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
            'message' => 'La vinculación de este articulo con la promoción seleccionada se ha realizado correctamente',
            'code' => 200,
            'status' => 'success'
          );
        } else {
          $dataMensaje = array(
            'message' => 'La vinculación de este articulo con la promoción seleccionada no se realizó correctamente, intente mas tarde o comuniquese a soporte',
            'code' => 200,
            'status' => 'error'
          );
        }
      }
    }
    return response()->json($dataMensaje, $dataMensaje['code']);
  }

  public function desvincularMercPromocion(Request $request){
    $empresa = $request->get('malchut_ctx')->malchut_hotam;
    $usuario = $request->get('user_auth')->keter_davidic;

    if (!$empresa) {
      return response()->json(['status' => 'error','message' => 'Usuario no autenticado, debe seleccionar una empresa'], 428);
    }

    if (!$usuario) {
      return response()->json(['status' => 'error','message' => 'Usuario no autenticado'], 401);
    }

    $validate = \Validator::make($request->all(),[
      'token_promocion' => 'required|string',
      'tokenPromoDetalle' => 'required|string',
      'token_cat_productos' => 'required|string',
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
      $token_promocion = $request->input('token_promocion');
      $tokenPromoDetalle = $request->input('tokenPromoDetalle');
      $token_cat_productos = $request->input('token_cat_productos');
      
      $infoPromocion = PromocionesModelo::join("main_empresas AS emp", "ingr_catalogo_promociones.empresa", "emp.id")
      ->join("main_empresa_usuario AS empuser", "emp.id", "empuser.empresa")
      ->join("vhum_empleados_catalogo AS pers", "empuser.personal", "pers.id")
      ->join("teci_usuarios_catalogo AS users", "pers.usuario", "users.id")
      ->where([
        'ingr_catalogo_promociones.token_promocion' => $token_promocion,
        'ingr_catalogo_promociones.status' => TRUE,
        'emp.empresa_token' => $empresa,
        'users.usuario_token' => $usuario,
      ])
      ->select("ingr_catalogo_promociones.*")
      ->first();

      if (!$infoPromocion) {
        $dataMensaje = array(
          'code' => 200,
          'status' => 'error',
          'message' => 'No se encontraron promociones registradas'
        );
      } else {
        $JwtAuth = new \App\Helpers\JwtAuth();
        $obtenProducto = DB::table("in_egr_catalogo_productos")->where("token_cat_productos",$token_cat_productos)->value("id");
        
        $deleteDetalleDesc = DB::table("ingr_detalle_promocion")
        ->where([
          'token_detalle_promocion' => $tokenPromoDetalle,
          'promocion' => $infoPromocion->id,
          'producto' => $obtenProducto
        ])
        ->limit(1)->delete();

        if ($deleteDetalleDesc) {
          $dataMensaje = array(
            'message' => 'La desvinculación de este articulo con la promoción seleccionada se ha realizado correctamente',
            'code' => 200,
            'status' => 'success'
          );
        } else {
          $dataMensaje = array(
            'message' => 'La desvinculación de este articulo con la promoción seleccionada no se realizó correctamente, intente mas tarde o comuniquese a soporte',
            'code' => 200,
            'status' => 'error'
          );
        }
      }
    }
    return response()->json($dataMensaje, $dataMensaje['code']);
  }

  //servicios
  public function registrarServicioPromocion(Request $request){
    $empresa = $request->get('malchut_ctx')->malchut_hotam;
    $usuario = $request->get('user_auth')->keter_davidic;

    if (!$empresa) {
      return response()->json(['status' => 'error','message' => 'Usuario no autenticado, debe seleccionar una empresa'], 428);
    }

    if (!$usuario) {
      return response()->json(['status' => 'error','message' => 'Usuario no autenticado'], 401);
    }

    $validate = \Validator::make($request->all(),[
      'arrayAltaPromociones' => 'required',
      'token_cat_servicios' => 'required|string',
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
      $promociones = $request->input('arrayAltaPromociones');
      $token_cat_servicios = $request->input('token_cat_servicios');

      $oKServ = isset($token_cat_servicios) && !empty($token_cat_servicios);
      $oKPromociones = isset($promociones) && !empty($promociones) && is_array($promociones);
      
      if ($oKServ && $oKPromociones) {
        $detalleErrores = $this->revisaErroresPromocionesList($promociones,$JwtAuth);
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
          $obtenServicio = DB::table("in_egr_catalogo_servicios")->where("token_cat_servicios",$token_cat_servicios)->value("id");

          foreach ($promociones as $vPromo) {
            $fecha_contab_promo = $vPromo['fecha_contab_promo'];
            $alias = $vPromo['alias'];
            $concepto = $vPromo['concepto'];
            $aplicacion = $vPromo['aplicacion'];
            $monto = $vPromo['monto'];
            $tipo = $vPromo['tipo'];
            $fecha_inicia = $vPromo['fecha_inicia'];
            $fecha_termina = $vPromo['fecha_termina'];            

            $maxFolioPromo = DB::table('ingr_catalogo_promociones')->where('empresa', $vEmp->id)->lockForUpdate()->max('folio');
            $folioPromo = $maxFolioPromo ? $maxFolioPromo + 1 : 1;
            $promocionFolio = "PROMO-" . $JwtAuth->generarFolio($folioPromo);
  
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

            $newPromo = new PromocionesModelo();
            $newPromo->token_promocion = Str::uuid()->toString();
            $newPromo->folio = $folioPromo;
            $newPromo->promocion_fecha_contabilizacion = $JwtAuth->convierteFechaEpoc($fecha_contab_promo);
            $newPromo->alias = $JwtAuth->encriptar($alias);
            $newPromo->concepto = $JwtAuth->encriptar($concepto);
            $newPromo->cuo_porc = $aplicacion_sql;
            $newPromo->cantidad_base = $monto_sql;
            $newPromo->aplicacion = $tipo_sql;
            $newPromo->fecha_inicio = $fecha_inicia;
            $newPromo->fecha_fin = $fecha_inicia_unix;
            $newPromo->fecha_activacion = $fecha_termina_unix;
            $newPromo->status_activacion = TRUE;
            $newPromo->fecha_delete = '';
            $newPromo->status = TRUE;
            $newPromo->empresa =  $vEmp->id;
            $salvaPromo = $newPromo->save();
          
            if (!$salvaPromo) {
              $dataMensaje = array(
                'message' => 'registro de la promoción ' . $concepto . ' no fue realizado debido a errores internos, intente nuevamente ó comuniquese a soporte.',
                'code' => 200,
                'status' => 'error'
              );
              throw new \Exception("registro de la promoción ' . $concepto . ' no fue realizado debido a errores internos, intente nuevamente ó comuniquese a soporte.");
            }

            if ($salvaPromo) {
              $obtenPromocion = $newPromo->id;

              $insertDetallePromo = DB::table("ingr_detalle_promocion")
              ->insert(array(
                "token_detalle_promocion" => Str::uuid()->toString(),
                "promocion" => $obtenPromocion,
                "producto" => NULL,
                "servicio" => $obtenServicio,
                "aplicacion" => $tipo_sql,
                "fecha_inicio" => $fecha_inicia_unix,
                "fecha_fin" => $fecha_termina_unix,
                "fecha_activacion" => $timeActual,
                "status_activacion" => TRUE,
                "fecha_delete" => '',
                "status" => TRUE,
              ));

              if (!$insertDetallePromo) {
                $dataMensaje = array(
                  'message' => 'La vinculación de este articulo con la promoción seleccionada no se realizó correctamente, intente mas tarde o comuniquese a soporte.',
                  'code' => 200,
                  'status' => 'error'
                );
                throw new \Exception("La vinculación de este articulo con la promoción seleccionada no se realizó correctamente, intente mas tarde o comuniquese a soporte.");
              }
            } else {
              $dataMensaje = array(
                'message' => 'registro de la promoción ' . $concepto . ' no fue realizado debido a errores internos, intente nuevamente ó comuniquese a soporte',
                'code' => 200,
                'status' => 'error'
              );
              break;
            }
          }

          DB::commit();

          $dataMensaje = array(
            'message' => 'La vinculación de este articulo con la promoción seleccionada se ha realizado correctamente',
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
        if (!$oKPromociones) {$mensaje_error_main = 'Error en lista de promociones, verifique su información o comuniquese a soporte';}
        $dataMensaje = array('status' => 'error','code' => 200,'message' => $mensaje_error_main);
      }
    }
    return response()->json($dataMensaje, $dataMensaje['code']);
  }

  public function vincularServicioPromocion(Request $request){
    $empresa = $request->get('malchut_ctx')->malchut_hotam;
    $usuario = $request->get('user_auth')->keter_davidic;

    if (!$empresa) {
      return response()->json(['status' => 'error','message' => 'Usuario no autenticado, debe seleccionar una empresa'], 428);
    }

    if (!$usuario) {
      return response()->json(['status' => 'error','message' => 'Usuario no autenticado'], 401);
    }

    $validate = \Validator::make($request->all(),[
      'token_promocion' => 'required|string',
      'token_cat_servicios' => 'required|string',
    ]);

    if ($validate->fails()) {
			$dataMensaje = array(
				'status' => 'error',
				'code' => 200,
				'message' => 'El rango de fechas es inválido',
				'errors' => $validate->errors()
			);
    } else {
      $token_promocion = $request->input('token_promocion');
      $token_cat_servicios = $request->input('token_cat_servicios');
      
      $dataPromo = PromocionesModelo::join("main_empresas AS emp", "ingr_catalogo_promociones.empresa", "emp.id")
      ->join("main_empresa_usuario AS empuser", "emp.id", "empuser.empresa")
      ->join("vhum_empleados_catalogo AS pers", "empuser.personal", "pers.id")
      ->join("teci_usuarios_catalogo AS users", "pers.usuario", "users.id")
      ->where([
        'ingr_catalogo_promociones.token_promocion' => $token_promocion,
        'ingr_catalogo_promociones.status' => TRUE,
        'emp.empresa_token' => $empresa,
        'users.usuario_token' => $usuario,
      ])
      ->select("ingr_catalogo_promociones.*")
      ->first();

      if (!$dataPromo) {
        $dataMensaje = array(
          'code' => 200,
          'status' => 'error',
          'message' => 'No se encontraron promociones registradas'
        );
      } else {
        $JwtAuth = new \App\Helpers\JwtAuth();
        $selectIDPromo = $dataPromo->id;
        $obtenServicio = DB::table("in_egr_catalogo_servicios")->where("token_cat_servicios",$token_cat_servicios)->value("id");

        $selectAplicacionDesc = $dataPromo->aplicacion;
        $fechaInicioDesc = $dataPromo->fecha_inicio;
        $fechaFinDesc = $dataPromo->fecha_fin;
        $fecha_activacion = $dataPromo->fecha_activacion;
        $status_activacion = $dataPromo->status_activacion;
        $fecha_delete = $dataPromo->fecha_delete;
        $status_desc = $dataPromo->status;

        $datoTokenPromocion = Str::uuid()->toString();

        $insertDetalleDesc = DB::table("ingr_detalle_promocion")
        ->insert(array(
          "token_detalle_promocion" => $datoTokenPromocion,
          "promocion" => $selectIDPromo->id,
          "producto" => NULL,
          "servicio" => $obtenServicio->id,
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
            'message' => 'La vinculación de este articulo con la promoción seleccionada se ha realizado correctamente',
            'code' => 200,
            'status' => 'success'
          );
        } else {
          $dataMensaje = array(
            'message' => 'La vinculación de este articulo con la promoción seleccionada no se realizó correctamente, intente mas tarde o comuniquese a soporte',
            'code' => 200,
            'status' => 'error'
          );
        }
        
      }
    }
    return response()->json($dataMensaje, $dataMensaje['code']);
  }

  public function desvincularServicioPromocion(Request $request){
    $empresa = $request->get('malchut_ctx')->malchut_hotam;
    $usuario = $request->get('user_auth')->keter_davidic;

    if (!$empresa) {
      return response()->json(['status' => 'error','message' => 'Usuario no autenticado, debe seleccionar una empresa'], 428);
    }

    if (!$usuario) {
      return response()->json(['status' => 'error','message' => 'Usuario no autenticado'], 401);
    }

    $validate = \Validator::make($request->all(),[
      'token_promocion' => 'required|string',
      'tokenPromoDetalle' => 'required|string',
      'token_cat_servicios' => 'required|string',
    ]);

    if ($validate->fails()) {
			$dataMensaje = array(
				'status' => 'error',
				'code' => 200,
				'message' => 'El rango de fechas es inválido',
				'errors' => $validate->errors()
			);
    } else {
      $token_promocion = $request->input('token_promocion');
      $tokenPromoDetalle = $request->input('tokenPromoDetalle');
      $token_cat_servicios = $request->input('token_cat_servicios');
      
      $dataPromo = PromocionesModelo::join("main_empresas AS emp", "ingr_catalogo_promociones.empresa", "emp.id")
      ->join("main_empresa_usuario AS empuser", "emp.id", "empuser.empresa")
      ->join("vhum_empleados_catalogo AS pers", "empuser.personal", "pers.id")
      ->join("teci_usuarios_catalogo AS users", "pers.usuario", "users.id")
      ->where([
        'ingr_catalogo_promociones.token_promocion' => $token_promocion,
        'ingr_catalogo_promociones.status' => TRUE,
        'emp.empresa_token' => $empresa,
        'users.usuario_token' => $usuario,
      ])
      ->select("ingr_catalogo_promociones.*")
      ->first();

      if (!$dataPromo) {
        $dataMensaje = array(
          'code' => 200,
          'status' => 'error',
          'message' => 'No se encontraron promociones registradas'
        );
      } else {
        $JwtAuth = new \App\Helpers\JwtAuth();
        $selectIDPromo = $dataPromo->id;
        $obtenServicio = DB::table("in_egr_catalogo_servicios")->where("token_cat_servicios",$token_cat_servicios)->value("id");

        $deleteDetalleDesc = DB::table("ingr_detalle_promocion")
        ->where([
          'token_detalle_promocion' => $tokenPromoDetalle,
          'promocion' => $selectIDPromo,
          'servicio' => $obtenServicio
        ])
        ->limit(1)->delete();

        if ($deleteDetalleDesc) {
          $dataMensaje = array(
            'message' => 'La desvinculación de este articulo con la promoción seleccionada se ha realizado correctamente',
            'code' => 200,
            'status' => 'success'
          );
        } else {
          $dataMensaje = array(
            'message' => 'La desvinculación de este articulo con la promoción seleccionada no se realizó correctamente, intente mas tarde o comuniquese a soporte',
            'code' => 200,
            'status' => 'error'
          );
        }
      }
    }
    return response()->json($dataMensaje, $dataMensaje['code']);
  }
}
