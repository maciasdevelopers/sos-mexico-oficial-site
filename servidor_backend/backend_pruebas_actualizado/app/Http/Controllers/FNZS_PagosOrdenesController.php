<?php

namespace App\Http\Controllers;

use Illuminate\Http\Request;
use Illuminate\Support\Str;
use Illuminate\Support\Facades\Storage;
use Illuminate\Support\Facades\DB;
use App\Models\CuentaMonederoModelo;
use App\Models\CuentBancModelo;
use App\Models\CajaModelo;
use App\Services\OrdenPagoService;

class FNZS_PagosOrdenesController extends Controller{
  protected $ordenPagoService;

  public function __construct(OrdenPagoService $ordenPagoService) {
    $this->ordenPagoService = $ordenPagoService;
  }

	public function listaGeneralOrdenesPago(Request $request){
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

      //return response()->json([
      //  'php' => date_default_timezone_get(),
      //  'laravel' => config('app.timezone')
      //]);

      switch ($periodo) {
        case 'hoy':
          $fechaInicio = strtotime(date('Y-m-d 00:00:00'));
          $fechaFin = strtotime(date('Y-m-d 23:59:59'));
          break;
        case 'esta_semana':
          $lunes = gmdate('Y-m-d H:i:s',  strtotime('monday this week'));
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
      
      $listOrdenes = DB::table('fnzs_pagos_orden as orden')
      ->join('main_empresas as emp', 'orden.empresa', '=', 'emp.id')
      ->where([
        'orden.status_ordenPago' => TRUE,
        'emp.empresa_token' => $empresa
      ])
      ->when($periodo != 'all_partidas', function ($query) use ($fechaInicio, $fechaFin) {
        return $query->whereBetween("orden.doc_anterior_fecha_contabilizacion", [$fechaInicio, $fechaFin]);
      })
      ->orderBy('orden.id', 'desc')
      ->select(
        'orden.id AS orden_pago_id',
        'orden.pago_orden_cancelada As op_cancel',
        'orden.*',
        'emp.empresa_token',
        'emp.zona_horaria'
      )
      ->get();

      if ($listOrdenes->isEmpty()) {
        $dataMensaje = array(
          'code' => 200,
          'status' => 'error',
          'message' => 'No se encontraron ordenes de pago registradas'
        );
      } else {
        $ordenes_pago_lista_general = $this->ordenPagoService->eachGeneralOrdenesPago($listOrdenes,$empresa,$usuario,$JwtAuth);

        $dataMensaje = array(
          'ordenes' => collect($ordenes_pago_lista_general)->sortBy('id')->values(),
          'code' => 200,
          'status' => 'success'
        );
      }
    }
    return response()->json($dataMensaje, $dataMensaje['code']);
	}

	public function listaOrdenesPendientes(Request $request){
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
          $lunes = gmdate('Y-m-d H:i:s',  strtotime('monday this week'));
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
			
			$listOrdenes = DB::table('fnzs_pagos_orden as orden')
			->join('main_empresas as emp', 'orden.empresa', '=', 'emp.id')
			->where([
				'orden.status_ordenPago' => TRUE,
				'orden.autorizacion_pay' => FALSE,
				'emp.empresa_token' => $empresa
			])
      ->when($periodo != 'all_partidas', function ($query) use ($fechaInicio, $fechaFin) {
        return $query->whereBetween("orden.doc_anterior_fecha_contabilizacion", [$fechaInicio, $fechaFin]);
      })
			->orderBy('orden.id', 'desc')
			->select(
        'orden.id AS orden_pago_id',
        'orden.pago_orden_cancelada As op_cancel',
        'orden.*','emp.empresa_token',
        'emp.zona_horaria'
      )
			->get();

      if ($listOrdenes->isEmpty()) {
        $dataMensaje = array(
          'code' => 200,
          'status' => 'error',
          'message' => 'No se encontraron ordenes de pago registradas'
        );
      } else {
        $ordenes_pago_lista_general = $this->ordenPagoService->eachGeneralOrdenesPago($listOrdenes,$empresa,$usuario,$JwtAuth);

        $dataMensaje = array(
          'ordenes' => collect($ordenes_pago_lista_general)->sortBy('id')->values(),
          'code' => 200,
          'status' => 'success'
        );
      }
    }
    return response()->json($dataMensaje, $dataMensaje['code']);
	}

	public function listaOrdenesLiberadas(Request $request){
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
          $lunes = gmdate('Y-m-d H:i:s',  strtotime('monday this week'));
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
			
			$listOrdenes = DB::table('fnzs_pagos_orden as orden')
			->join('main_empresas as emp', 'orden.empresa', '=', 'emp.id')
			->where([
				'orden.status_ordenPago' => TRUE,
				'orden.autorizacion_pay' => TRUE,
				'orden.orden_terminada_bool' => FALSE,
				'orden.orden_bloqueada' => FALSE,
				'emp.empresa_token' => $empresa
			])
      ->when($periodo != 'all_partidas', function ($query) use ($fechaInicio, $fechaFin) {
        return $query->whereBetween("orden.doc_anterior_fecha_contabilizacion", [$fechaInicio, $fechaFin]);
      })
			->orderBy('orden.id', 'desc')
			->select(
        'orden.id AS orden_pago_id',
        'orden.pago_orden_cancelada As op_cancel',
        'orden.*',
        'emp.empresa_token',
        'emp.zona_horaria'
      )
			->get();

      if ($listOrdenes->isEmpty()) {
        $dataMensaje = array(
          'code' => 200,
          'status' => 'error',
          'message' => 'No se encontraron ordenes de pago registradas'
        );
      } else {
        $ordenes_pago_lista = $this->ordenPagoService->eachGeneralOrdenesPago($listOrdenes,$empresa,$usuario,$JwtAuth);

        $dataMensaje = array(
          'ordenes' => collect($ordenes_pago_lista)->sortBy('id')->values(),
          'code' => 200,
          'status' => 'success'
        );
      }
    }
    return response()->json($dataMensaje, $dataMensaje['code']);
	}

	public function listaOrdenesLiberadasTerceros(Request $request){
    $empresa = $request->get('malchut_ctx')->malchut_hotam;
    $usuario = $request->get('user_auth')->keter_davidic;

    if (!$empresa) {
      return response()->json(['status' => 'error','message' => 'Usuario no autenticado, debe seleccionar una empresa'], 428);
    }

    if (!$usuario) {
      return response()->json(['status' => 'error','message' => 'Usuario no autenticado'], 401);
    }

    $JwtAuth = new \App\Helpers\JwtAuth();

    $listOrdenes = DB::table('fnzs_pagos_orden as orden')
    ->join('main_empresas as emp', 'orden.empresa', '=', 'emp.id')
    ->where([
      'orden.status_ordenPago' => TRUE,
      'orden.autorizacion_pay' => TRUE,
      'orden.orden_terminada_bool' => FALSE,
      'orden.orden_bloqueada' => FALSE,
      'emp.empresa_token' => $empresa
    ])
    ->orderBy('orden.id', 'desc')
    ->select(
      'orden.id AS orden_pago_id',
      'orden.pago_orden_cancelada As op_cancel',
      'orden.*',
      'emp.empresa_token',
      'emp.zona_horaria'
    )
    ->get();

    if ($listOrdenes->isEmpty()) {
      $dataMensaje = array(
        'code' => 200,
        'status' => 'error',
        'message' => 'No se encontraron ordenes de pago registradas'
      );
    } else {
      $ordenes_pago_lista = $this->ordenPagoService->eachGeneralOrdenesPago($listOrdenes,$empresa,$usuario,$JwtAuth);

      $dataMensaje = array(
        'ter_ceros' => collect($ordenes_pago_lista)
          ->groupBy('orden_emisor_personal_folio')
          ->filter(function($items){
              return $items->first()['factura_relacionada_typo'] != "nominas" && $items->first()['factura_relacionada_typo'] != "nominas_especie";
            }
          )
          ->map(function($items,$key) {
            return [
              'orden_emisor_personal_token' => $items->first()['orden_emisor_personal_token'],
              'orden_emisor_personal_folio' => $key,
              'orden_emisor_personal_nombre' => $items->first()['orden_emisor_personal_nombre'],
              'orden_emisor_personal_nombre_comercial' => $items->first()['orden_emisor_personal_nombre_comercial'],
            ];
          })
          ->values(),
        'code' => 200,
        'status' => 'success'
      );
    }
    return response()->json($dataMensaje, $dataMensaje['code']);
	}

	public function listaOrdenesLiberadasPartidasTerceros(Request $request){
    $empresa = $request->get('malchut_ctx')->malchut_hotam;
    $usuario = $request->get('user_auth')->keter_davidic;

    if (!$empresa) {
      return response()->json(['status' => 'error','message' => 'Usuario no autenticado, debe seleccionar una empresa'], 428);
    }

    if (!$usuario) {
      return response()->json(['status' => 'error','message' => 'Usuario no autenticado'], 401);
    }

    $validate = \Validator::make($request->all(),[
      'orden_emisor_personal_token' => 'required|string'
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
      $orden_emisor_personal_token = $request->input('orden_emisor_personal_token');

      $listOrdenes = DB::table('fnzs_pagos_orden as orden')
			->join('main_empresas as emp', 'orden.empresa', '=', 'emp.id')
			->where([
				'orden.status_ordenPago' => TRUE,
				'orden.autorizacion_pay' => TRUE,
				'orden.orden_terminada_bool' => FALSE,
				'orden.orden_bloqueada' => FALSE,
				'emp.empresa_token' => $empresa
			])
      ->orderBy('orden.id', 'desc')
			->select(
        'orden.id AS orden_pago_id',
        'orden.pago_orden_cancelada As op_cancel',
        'orden.*',
        'emp.empresa_token',
        'emp.zona_horaria'
      )
			->get();

      if ($listOrdenes->isEmpty()) {
        $dataMensaje = array(
          'code' => 200,
          'status' => 'error',
          'message' => 'No se encontraron ordenes de pago registradas'
        );
      } else {
        $ordenes_pago_lista = $this->ordenPagoService->eachGeneralOrdenesPago($listOrdenes,$empresa,$usuario,$JwtAuth);

        $dataMensaje = array(
          'partidas' => collect($ordenes_pago_lista)
            ->groupBy('orden_emisor_personal_folio')
            ->filter(function($items) use ($orden_emisor_personal_token) {
              return isset($items->first()['orden_emisor_personal_token']) && 
                $items->first()['orden_emisor_personal_token'] === $orden_emisor_personal_token;
              }
            )
            ->flatten(1) // Aplana el agrupamiento para dejar un solo arreglo de objetos
            ->values(),
          'code' => 200,
          'status' => 'success'
        );
      }
    }
    return response()->json($dataMensaje, $dataMensaje['code']);
	}

	public function listaOrdenForCompra(Request $request){
    $empresa = $request->get('malchut_ctx')->malchut_hotam;
    $usuario = $request->get('user_auth')->keter_davidic;

    if (!$empresa) {
      return response()->json(['status' => 'error','message' => 'Usuario no autenticado, debe seleccionar una empresa'], 428);
    }

    if (!$usuario) {
      return response()->json(['status' => 'error','message' => 'Usuario no autenticado'], 401);
    }

    $validate = \Validator::make($request->all(),[
			'token_compras' => 'required|string',
			'token_ordenPago' => 'required|string'
    ]);

    if ($validate->fails()) {
			$dataMensaje = array(
				'status' => 'error',
				'code' => 200,
				'message' => 'Error en los datos seleccionados',
				'errors' => $validate->errors()
			);
    } else {
      $token_compras = $request->input('token_compras');
      $token_ordenPago = $request->input('token_ordenPago');
      
      $listOrdenes = DB::table("fnzs_pagos_orden AS orden")
      ->join("eegr_compras AS buy", "orden.factura_compra", "=", "buy.id")
      ->join("main_empresas AS emp", "orden.empresa", "=", "emp.id")
      ->where([
        "orden.token_ordenPago" => $token_ordenPago,
        "orden.status_ordenPago" => TRUE,
        "orden.autorizacion_pay" => TRUE,
        "orden.orden_terminada_bool" => FALSE,
        "buy.token_compras" => $token_compras,
        "emp.empresa_token" => $empresa
      ])
      ->orderBy("orden.fecha_autorizacion_pay", "desc")
      ->select('orden.*','emp.empresa_token','emp.zona_horaria')
      ->get();

      if ($listOrdenes->isEmpty()) {
        $dataMensaje = array(
          'code' => 200,
          'status' => 'error',
          'message' => 'No se encontraron ordenes de pago registradas'
        );
      } else {
        $JwtAuth = new \App\Helpers\JwtAuth();
        $ordenes_pago_lista = array();

				$id_list = 1;
				foreach ($listOrdenes as $rOrdPag) {
					//da_te_default_timezone_set($rOrdPag->zona_horaria);
					$autorizacion_pay = $rOrdPag->autorizacion_pay ? true : false;
					$fecha_autorizacion_pay = $rOrdPag->autorizacion_pay ? $JwtAuth->mostrarUnixAFechaMexico($rOrdPag->fecha_autorizacion_pay) : "---";
					$status_pay_bool = $rOrdPag->autorizacion_pay && $rOrdPag->orden_terminada_bool ? true : false;
					$status_pay_date = $rOrdPag->autorizacion_pay && $rOrdPag->orden_terminada_bool ? $JwtAuth->mostrarUnixAFechaMexico($rOrdPag->orden_terminada_fecha) : "---";

					$factura_relacionada_typo = "---";
					$factura_relacionada_token = "---";
					$factura_relacionada_string = "---";

					$orden_emisor_emp = "---";
					$orden_emisor_personal = "---";

					$importe_total_inicial = 0;
					$orden_moneda_inicial_name = "---";
					$orden_moneda_inicial_decimales = 0;

					$importe_autorizado_inicial = 0;
					$orden_moneda_autorizado_inicial_tkn = "---";
					$orden_moneda_autorizado_inicial_name = "---";
					$orden_moneda_autorizado_inicial_decimales = 0;

					$importe_autorizado_final = 0;
					$orden_moneda_autorizado_final_name = "---";
					$orden_moneda_autorizado_final_decimales = 0;

					$mostrar_partida = false;
          $factura_relacionada_typo = "compras";
          $query_buy_order = DB::table("fnzs_pagos_orden AS order")
          ->join("eegr_compras AS buy", "order.factura_compra", "=", "buy.id")
          ->whereIn('buy.id', function ($query) {
            $query->select('numero_compra')->from('eegr_compras_detalle');
          })
          ->where(["order.token_ordenPago" => $rOrdPag->token_ordenPago])->get();

          $mostrar_partida = count($query_buy_order) == 1 ? true : false;
          foreach ($query_buy_order as $oBuy) {
            $query_buy_comprador_pers = DB::table("eegr_compras AS buy")
            ->join("eegr_catalogo_proveedores AS catprov", "buy.proveedor", "=", "catprov.id")
            ->join("sos_personas AS people", "catprov.proveedor", "=", "people.id")
            ->where(["buy.token_compras" => $oBuy->token_compras])->get();

            foreach ($query_buy_comprador_pers as $vpComp) {
              $orden_emisor_personal_token = $vpComp->token_cat_proveedores;
              $proveedor_folio = 'PRV-'.$JwtAuth->generarFolio($vpComp->folio) . ($vpComp->post_folio != NULL ? '-'.$vpComp->post_folio : '');
              $proveedor_nombre = $JwtAuth->desencriptar($vpComp->nombre_extendido);
              $orden_emisor_personal = $proveedor_folio." ".$proveedor_nombre;
            }

            $orden_moneda_inicial_name = $oBuy->moneda;
            $orden_moneda_inicial_decimales = $JwtAuth->getMonedaAPI($oBuy->moneda);
            $orden_moneda_autorizado_inicial_name = $oBuy->moneda;
            $orden_moneda_autorizado_inicial_decimales = $JwtAuth->getMonedaAPI($oBuy->moneda);
            $orden_moneda_autorizado_final_name = $oBuy->moneda;
            $orden_moneda_autorizado_final_decimales = $JwtAuth->getMonedaAPI($oBuy->moneda);

            $factura_relacionada_token = $oBuy->token_compras;
            $factura_relacionada_string = "COMP-" . $JwtAuth->generarFolio($oBuy->folio_compra);

            $query_buy_comprador_emp = DB::table("eegr_compras AS buy")
              ->join("main_empresas AS emp", "buy.comprador", "=", "emp.id")
              ->join("sos_personas AS people", "emp.persona", "=", "people.id")
              ->where(["buy.token_compras" => $oBuy->token_compras])->get();

            foreach ($query_buy_comprador_emp as $vComp) {
              $orden_emisor_emp = $vComp->abrev_nombre;
            }

            $detalleCompraLista = DB::table("eegr_compras_detalle AS detcomp")
              ->join("eegr_compras AS comp", "detcomp.numero_compra", "=", "comp.id")
              ->join("main_empresas AS emp", "comp.comprador", "=", "emp.id")
              ->join("main_empresa_usuario AS empuser", "emp.id", "=", "empuser.empresa")
              ->join("teci_usuarios_catalogo AS users", "empuser.usuario", "=", "users.id")
              ->where([
                'comp.token_compras' => $oBuy->token_compras,
                'emp.empresa_token' => $empresa,
                'users.usuario_token' => $usuario,
              ])->get();

            foreach ($detalleCompraLista as $vDetBuy) {
              $subtotal_simple = floatval($vDetBuy->precio_unitario) * $vDetBuy->cantidad;
              $importe_concepto_simple = $subtotal_simple - floatval($vDetBuy->descuento) + floatval($vDetBuy->traslados_total) - floatval($vDetBuy->retenciones_total);
              $importe_total_inicial = $importe_total_inicial + $importe_concepto_simple;
              $importe_autorizado_inicial = $importe_autorizado_inicial + $importe_concepto_simple;
              $subtotal_convert = (floatval($vDetBuy->precio_unitario) * floatval($vDetBuy->tipo_de_cambio_detalle_compra)) * $vDetBuy->cantidad;
              $importe_concepto_convert = $subtotal_convert - floatval($vDetBuy->descuento) + floatval($vDetBuy->traslados_total) - floatval($vDetBuy->retenciones_total);
              $importe_autorizado_final = $importe_autorizado_final + $importe_concepto_convert;

              //$totalDetComp = number_format($subtotal,$moneda_decimales,'.', ',');
              //$totalDetCompFormat = number_format($subtotal,$moneda_decimales,'.', ',');
              //$format_precio_unitario = number_format($vDetBuy->precio_unitario,$moneda_decimales,'.', ',');
              //$format_descuento = number_format($vDetBuy->descuento,$moneda_decimales,'.', ',');
              //$format_retenciones = number_format($vDetBuy->retenciones_total,$moneda_decimales,'.', ',');
              //$format_traslados = number_format($vDetBuy->traslados_total,$moneda_decimales,'.', ',');

            }
          }

          //pagos_realizados
          $pagos_realizados = 0;
          $queryPagosDone = DB::table("fnzs_pagos_pago AS pay")
          ->join("fnzs_pagos_pago_ordenes_vinculadas AS vinc", "pay.id", "=","vinc.pago_realizado")
          ->join("fnzs_pagos_orden AS order", "vinc.orden_pago_vinculada", "=", "order.id")
          ->where(["order.token_ordenPago" => $rOrdPag->token_ordenPago])->get();

          foreach ($queryPagosDone as $vPayDone) {
            $pagos_realizados += $vPayDone->orden_pago_monto;
          }

          $pago_restante = count($queryPagosDone) > 0 ? $importe_autorizado_final - $pagos_realizados : $importe_autorizado_final;
          
					if ($mostrar_partida) {
						$row_ordenPay = array(
							"id" => $id_list,
							"token_ordenPago" => $rOrdPag->token_ordenPago,
							"folio_ordenPago" => "ORDP-".$JwtAuth->generarFolio($rOrdPag->folio_ordenPago),
							"fecha_contabilizacion_ordenPago" => $JwtAuth->mostrarUnixAFechaMexico($rOrdPag->fecha_contabilizacion_ordenPago),
							"fecha_registro" => $JwtAuth->mostrarUnixAFechaMexico($rOrdPag->fecha_sistema_ordenp),
							"orden_bloqueada" => $rOrdPag->orden_bloqueada ? true : false,
							"autorizacion_pay" => $autorizacion_pay,
							"autorizacion_pay_translate" => $autorizacion_pay ? 'yes_auth' : 'not_auth',
							"fecha_autorizacion_pay" => $fecha_autorizacion_pay,
							"factura_relacionada_typo" => $factura_relacionada_typo,
							"factura_relacionada_token" => $factura_relacionada_token,
							"factura_relacionada_string" => $factura_relacionada_string,
							"orden_emisor_emp" => $orden_emisor_emp,
							"orden_emisor_personal" => $orden_emisor_personal,
							"orden_emisor_personal_token" => $orden_emisor_personal_token,
	
							"importe_total_inicial_simple" => $importe_total_inicial,
							"orden_moneda_inicial_name" => $orden_moneda_inicial_name,
							"importe_total_inicial" => $this->ordenPagoService->muestraCantidadesConMoneda($importe_total_inicial,$orden_moneda_inicial_name,$orden_moneda_inicial_decimales),
	
							"importe_autorizado_inicial_simple" => number_format($importe_autorizado_inicial, $orden_moneda_autorizado_inicial_decimales, '.', ''),
							"orden_moneda_inicial_autorizada_tkn" => $orden_moneda_autorizado_inicial_tkn,
							"orden_moneda_inicial_autorizada_name" => $orden_moneda_autorizado_inicial_name,
							"importe_autorizado_inicial_format" => $this->ordenPagoService->muestraCantidadesConMoneda($importe_autorizado_inicial,$orden_moneda_autorizado_inicial_name,$orden_moneda_autorizado_inicial_decimales),
							//$orden_moneda_inicial_decimales = 0;
							"importe_autorizado_final_simple" => number_format($importe_autorizado_final, $orden_moneda_autorizado_final_decimales, '.', ''),
							"importe_autorizado_final" => $this->ordenPagoService->muestraCantidadesConMoneda($importe_autorizado_final,$orden_moneda_autorizado_final_name,$orden_moneda_autorizado_final_decimales),
							"orden_moneda_final_autorizada_name" => $orden_moneda_autorizado_final_name,
              "importe_restante" => number_format($pago_restante, $orden_moneda_autorizado_final_decimales, '.', ''),
              "importe_restante_format" => number_format($pago_restante, $orden_moneda_autorizado_final_decimales, '.', ',')." $orden_moneda_autorizado_final_name",
							"importe_por_pagar" => "0.00",
              "debe_simple" => number_format($pago_restante, $orden_moneda_autorizado_final_decimales, '.', ''),
              "debe_format" => "$".number_format($pago_restante, $orden_moneda_autorizado_final_decimales, '.', ',')." $orden_moneda_autorizado_final_name",
							"moneda_autorizado_final_decimales" => $orden_moneda_autorizado_final_decimales,
							//$orden_moneda_final_decimales = 0;
	
							"status_pago" => $status_pay_bool,
							"status_pago_date" => $status_pay_date,
							"empresa" => "", //empresa
							"comprador" => "", //comprador
							"open_inside" => false, //comprador
							"detail_orden" => [], //comprador
							"pago_proceso" => false, //comprador
						);
						$ordenes_pago_lista[] = $row_ordenPay;
						++$id_list;
					}
				}

				$dataMensaje = array(
					'orden_generada' => $ordenes_pago_lista,
					'code' => 200,
					'status' => 'success'
				);
      }
    }
    return response()->json($dataMensaje, $dataMensaje['code']);
	}

	public function listaOrdenesConcluidas(Request $request){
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
          $lunes = gmdate('Y-m-d H:i:s',  strtotime('monday this week'));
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
			
			$listOrdenes = DB::table('fnzs_pagos_orden as orden')
			->join('main_empresas as emp', 'orden.empresa', '=', 'emp.id')
			->where([
				'orden.status_ordenPago' => TRUE,
				'orden.autorizacion_pay' => TRUE,
				'orden.orden_terminada_bool' => TRUE,
				'orden.orden_bloqueada' => FALSE,
				'emp.empresa_token' => $empresa
			])
      ->when($periodo != 'all_partidas', function ($query) use ($fechaInicio, $fechaFin) {
        return $query->whereBetween("orden.doc_anterior_fecha_contabilizacion", [$fechaInicio, $fechaFin]);
      })
			->orderBy('orden.id', 'desc')
			->select(
        'orden.id AS orden_pago_id',
        'orden.pago_orden_cancelada As op_cancel',
        'orden.*',
        'emp.empresa_token',
        'emp.zona_horaria'
      )
			->get();

      if ($listOrdenes->isEmpty()) {
        $dataMensaje = array(
          'code' => 200,
          'status' => 'error',
          'message' => 'No se encontraron activos registrados'
        );
      } else {
        $ordenes_pago_lista = $this->ordenPagoService->eachGeneralOrdenesPago($listOrdenes,$empresa,$usuario,$JwtAuth);

				$dataMensaje = array(
          'ordenes' => collect($ordenes_pago_lista)->sortBy('id')->values(),
          'code' => 200,
          'status' => 'success'
				);
      }
    }
    return response()->json($dataMensaje, $dataMensaje['code']);
	}

	public function actualizarOrdenPago(Request $request){
    $empresa = $request->get('malchut_ctx')->malchut_hotam;
    $usuario = $request->get('user_auth')->keter_davidic;

    if (!$empresa) {
      return response()->json(['status' => 'error','message' => 'Usuario no autenticado, debe seleccionar una empresa'], 428);
    }

    if (!$usuario) {
      return response()->json(['status' => 'error','message' => 'Usuario no autenticado'], 401);
    }

    $validate = \Validator::make($request->all(),[
      'orden_pago' => 'required|string'
    ]);

    if ($validate->fails()) {
			$dataMensaje = array(
				'status' => 'error',
				'code' => 200,
				'message' => 'Error en los datos seleccionados',
				'errors' => $validate->errors()
			);
    } else {
      $orden_pago = $request->input('orden_pago');

			$rOrdPag = DB::table('fnzs_pagos_orden as orden')
      ->join('main_empresas as emp', 'orden.empresa', '=', 'emp.id')
      ->where([
        "orden.token_ordenPago" => $orden_pago, 
        "orden.status_ordenPago" => TRUE,
        "emp.empresa_token" => $empresa
      ])
      ->orderBy('orden.id', 'desc')
      ->select('orden.autorizacion_pay','orden.fecha_autorizacion_pay')
      ->first();

      if (!$rOrdPag) {
        $dataMensaje = array(
          'code' => 200,
          'status' => 'error',
          'message' => 'No se encontraron ordenes de pago registradas'
        );
      } else {
        $JwtAuth = new \App\Helpers\JwtAuth();
        $fecha_autorizacion_pay = $rOrdPag->autorizacion_pay ? $JwtAuth->mostrarUnixAFechaMexico($rOrdPag->fecha_autorizacion_pay) : "---";
        $autorizacion_pay = $rOrdPag->autorizacion_pay ? true : false;

        $dataMensaje = array(
          'autorizacion_pay' => $autorizacion_pay,
          'autorizacion_pay_translate' => $autorizacion_pay ? 'yes_auth' : 'not_auth',
          //'autorizacion_pay_text' => "",
          'fecha_autorizacion_pay' => $fecha_autorizacion_pay,
          'code' => 200,
          'status' => 'success'
        );
      }
    }
    return response()->json($dataMensaje, $dataMensaje['code']);
	}
}