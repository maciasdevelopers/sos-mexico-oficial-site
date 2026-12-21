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

class FNZS_PagosAutorizacionController extends Controller{
  protected $ordenPagoService;

  public function __construct(OrdenPagoService $ordenPagoService) {
    $this->ordenPagoService = $ordenPagoService;
  }

	public function autorizarOrdenesPago(Request $request){
    $empresa = $request->get('malchut_ctx')->malchut_hotam;
    $usuario = $request->get('user_auth')->keter_davidic;

    if (!$empresa) {
      return response()->json(['status' => 'error','message' => 'Usuario no autenticado, debe seleccionar una empresa'], 428);
    }

    if (!$usuario) {
      return response()->json(['status' => 'error','message' => 'Usuario no autenticado'], 401);
    }

    $validate = \Validator::make($request->all(),[
      'ordenes' => 'required|array'
    ]);

    if ($validate->fails()) {
			$dataMensaje = array(
				'status' => 'error',
				'code' => 200,
				'message' => 'Error en los datos seleccionados',
				'errors' => $validate->errors()
			);
    } else {
      $JwtAuth = new \App\Helpers\JwtAuth();
      $orden_pago = $request->input('ordenes');
      
      for ($i = 0; $i < count($orden_pago); $i++) {
        $ordPay = $orden_pago[$i]["token_ordenPago"];
        $listOrdenes = DB::table("fnzs_pagos_orden AS orden")
          ->join("main_empresas AS emp", "orden.empresa", "emp.id")
          ->where(["orden.token_ordenPago" => $ordPay, "orden.status_ordenPago" => TRUE])
          ->get();

        foreach ($listOrdenes as $rOrdPag) {
          $f_auth = time();
          $update_auth_true = DB::table("fnzs_pagos_orden AS orden")
            ->where(["orden.token_ordenPago" => $rOrdPag->token_ordenPago])
            ->limit(1)->update(array("orden.autorizacion_pay" => TRUE, "orden.fecha_autorizacion_pay" => $f_auth));
          if ($update_auth_true) {
            $reemOrdenes = DB::table("fnzs_pagos_orden AS orden")
            ->join("terc_reembolso_main AS reem_main", "orden.reembolso_main", "reem_main.id")
            ->join("terc_reembolso_solicitud AS reem_soli", "orden.reembolso_solicitud", "reem_soli.id")
            ->where(["orden.token_ordenPago" => $ordPay])->get();

            foreach ($reemOrdenes as $voReem) {
              $folio_reem = 'REEM-' . $JwtAuth->generarFolio($voReem->folio_reem);
              if ($voReem->post_folio_reem != NULL) $folio_reem = $folio_reem . '-' . $voReem->post_folio_reem;

              $folio_soli_reem = $JwtAuth->generarFolio($voReem->folio_solicitud);

              $vhPersEmpEmi = DB::table("terc_reembolso_main AS reem_main")
                ->join("vhum_empleados_catalogo AS pers", "reem_main.user_receptor_vh", "=", "pers.id")
                ->join("teci_usuarios_catalogo AS users", "pers.id", "=", "users.empleado")
                ->where(["reem_main.token_reem" => $voReem->token_reem])->get();

              foreach ($vhPersEmpEmi as $vpVH) {
                $titulo_alerta = "Solicitud de reembolso registrada con el folio: " . $folio_reem . " y solicitud: " . $folio_soli_reem . " fue aprobada satisfactoriamente para el pago correspondiente";
                $JwtAuth->notificacionPushDevices($vpVH->usuario_token, "SOS-México - Portal para empleados", $titulo_alerta);
              }

              $eegrPersEmpEmi = DB::table("terc_reembolso_main AS reem_main")
                ->join("vhum_empleados_catalogo AS pers", "reem_main.user_receptor_vh", "=", "pers.id")
                ->join("teci_usuarios_catalogo AS users", "pers.id", "=", "users.empleado")
                ->where(["reem_main.token_reem" => $voReem->token_reem])->get();

              foreach ($eegrPersEmpEmi as $vpEGR) {
                $titulo_alerta = "Solicitud de reembolso registrada con el folio: " . $folio_reem . " y solicitud: " . $folio_soli_reem . " fue aprobada satisfactoriamente para el pago correspondiente";
                $JwtAuth->notificacionPushDevices($vpEGR->usuario_token, "SOS-México - Portal para empleados", $titulo_alerta);
              }

              $selectPersEmpEmi = DB::table("terc_reembolso_main AS reem_main")
                ->join("vhum_empleados_catalogo AS pers", "reem_main.user_emisor", "=", "pers.id")
                ->join("teci_usuarios_catalogo AS users", "pers.id", "=", "users.empleado")
                ->where(["reem_main.token_reem" => $voReem->token_reem])->get();

              foreach ($selectPersEmpEmi as $vPemi) {
                $titulo_alerta = "Solicitud de reembolso registrada con el folio: " . $folio_reem . " y solicitud: " . $folio_soli_reem . " fue aprobada satisfactoriamente para el pago correspondiente";
                $JwtAuth->notificacionPushDevices($vPemi->usuario_token, "SOS-México - Portal para empleados", $titulo_alerta);
              }
            }

            $response_status = "success";
            $response_message = "Orden de pago con folio ORDP-" . $JwtAuth->generarFolio($rOrdPag->folio_ordenPago) . " fue aprobada satisfactoriamente";
            $fecha_auto_response = $JwtAuth->mostrarUnixAFechaMexico($f_auth);
          } else {
            $response_status = "error";
            $response_message = "Aprobación de orden de pago con folio ORDP-" . $JwtAuth->generarFolio($rOrdPag->folio_ordenPago) . " no fue registrada, intente nuevamente o comuníquese a soporte";
            $fecha_auto_response = "---";
          }
          $dataMensaje = array("status" => $response_status, "code" => 200, "message" => $response_message, "response_fauth" => $fecha_auto_response);
        }
      }
    }
    return response()->json($dataMensaje, $dataMensaje['code']);
	}

	public function autorizarOrdenPago(Request $request){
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

			$listOrdenes = DB::table("fnzs_pagos_orden AS orden")
			->join("main_empresas AS emp", "orden.empresa", "emp.id")
			->where([
        "orden.token_ordenPago" => $orden_pago, 
        "orden.status_ordenPago" => TRUE
      ])
			->get();

      if ($listOrdenes->isEmpty()) {
        $dataMensaje = array(
          'code' => 200,
          'status' => 'error',
          'message' => 'No se encontraron ordenes de pago registradas'
        );
      } else {
        $JwtAuth = new \App\Helpers\JwtAuth();
				foreach ($listOrdenes as $rOrdPag) {
					$f_auth = time();
					$update_auth_true = DB::table("fnzs_pagos_orden AS orden")
						->where(["orden.token_ordenPago" => $rOrdPag->token_ordenPago])
						->limit(1)->update(array("orden.autorizacion_pay" => TRUE, "orden.fecha_autorizacion_pay" => $f_auth));
					if ($update_auth_true) {
						$reemOrdenes = DB::table("fnzs_pagos_orden AS orden")
							->join("terc_reembolso_main AS reem_main", "orden.reembolso_main", "reem_main.id")
							->join("terc_reembolso_solicitud AS reem_soli", "orden.reembolso_solicitud", "reem_soli.id")
							->where(["orden.token_ordenPago" => $orden_pago])->get();

						foreach ($reemOrdenes as $voReem) {
							$folio_reem = 'REEM-' . $JwtAuth->generarFolio($voReem->folio_reem);
							if ($voReem->post_folio_reem != NULL) $folio_reem = $folio_reem . '-' . $voReem->post_folio_reem;

							$folio_soli_reem = $JwtAuth->generarFolio($voReem->folio_solicitud);

							$vhPersEmpEmi = DB::table("terc_reembolso_main AS reem_main")
								->join("vhum_empleados_catalogo AS pers", "reem_main.user_receptor_vh", "=", "pers.id")
								->join("teci_usuarios_catalogo AS users", "pers.id", "=", "users.empleado")
								->where(["reem_main.token_reem" => $voReem->token_reem])->get();

							foreach ($vhPersEmpEmi as $vpVH) {
								$titulo_alerta = "Solicitud de reembolso registrada con el folio: " . $folio_reem . " y solicitud: " . $folio_soli_reem . " fue aprobada satisfactoriamente para el pago correspondiente";
								$JwtAuth->notificacionPushDevices($vpVH->usuario_token, "SOS-México - Portal para empleados", $titulo_alerta);
							}

							$eegrPersEmpEmi = DB::table("terc_reembolso_main AS reem_main")
								->join("vhum_empleados_catalogo AS pers", "reem_main.user_receptor_vh", "=", "pers.id")
								->join("teci_usuarios_catalogo AS users", "pers.id", "=", "users.empleado")
								->where(["reem_main.token_reem" => $voReem->token_reem])->get();

							foreach ($eegrPersEmpEmi as $vpEGR) {
								$titulo_alerta = "Solicitud de reembolso registrada con el folio: " . $folio_reem . " y solicitud: " . $folio_soli_reem . " fue aprobada satisfactoriamente para el pago correspondiente";
								$JwtAuth->notificacionPushDevices($vpEGR->usuario_token, "SOS-México - Portal para empleados", $titulo_alerta);
							}

							$selectPersEmpEmi = DB::table("terc_reembolso_main AS reem_main")
								->join("vhum_empleados_catalogo AS pers", "reem_main.user_emisor", "=", "pers.id")
								->join("teci_usuarios_catalogo AS users", "pers.id", "=", "users.empleado")
								->where(["reem_main.token_reem" => $voReem->token_reem])->get();

							foreach ($selectPersEmpEmi as $vPemi) {
								$titulo_alerta = "Solicitud de reembolso registrada con el folio: " . $folio_reem . " y solicitud: " . $folio_soli_reem . " fue aprobada satisfactoriamente para el pago correspondiente";
								$JwtAuth->notificacionPushDevices($vPemi->usuario_token, "SOS-México - Portal para empleados", $titulo_alerta);
							}
						}
            
            if ($rOrdPag->factura_compra != NULL) {
              $query_buy_order = DB::table("fnzs_pagos_orden AS order")
              ->join("eegr_compras AS buy", "order.factura_compra", "=", "buy.id")
              ->whereIn('buy.id', function ($query) {
                $query->select('numero_compra')->from('eegr_compras_detalle');
              })
              ->where(["order.token_ordenPago" => $rOrdPag->token_ordenPago])->get();
  
              foreach ($query_buy_order as $oBuy) {
                $importe_total_inicial = 0;
                $importe_autorizado_inicial = 0;
                $importe_autorizado_final = 0;
                $orden_moneda_inicial_name = $oBuy->moneda;
                $orden_moneda_inicial_decimales = $JwtAuth->getMonedaAPI($oBuy->moneda);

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
                }
                $importe_total_inicial = $importe_total_inicial - $oBuy->anticipo;
                $importe_autorizado_inicial = $importe_autorizado_inicial - $oBuy->anticipo;
                $importe_autorizado_final = $importe_autorizado_final - $oBuy->anticipo;
                //echo $importe_autorizado_final;exit;
                if ($importe_autorizado_final == 0) {
									$terminaOrden = DB::table("fnzs_pagos_orden")->where("token_ordenPago",$rOrdPag->token_ordenPago)->limit(1)->update(array(
										"orden_terminada_bool" => TRUE,
										"orden_terminada_fecha" => time(),
										//"fecha_contabilizacion_ordenPago" => $fecha_contabilizacion != "" ? $JwtAuth->convierteFechaEpoc($fecha_contabilizacion) : NULL,
									));
                }
              }
            }

						$response_status = "success";
						$response_message = "Orden de pago con folio ORDP-" . $JwtAuth->generarFolio($rOrdPag->folio_ordenPago) . " fue aprobada satisfactoriamente";
						$fecha_auto_response = $JwtAuth->mostrarUnixAFechaMexico($f_auth);
					} else {
						$response_status = "error";
						$response_message = "Aprobación de orden de pago con folio ORDP-" . $JwtAuth->generarFolio($rOrdPag->folio_ordenPago) . " no fue registrada, intente nuevamente o comuníquese a soporte";
						$fecha_auto_response = "---";
					}
					$dataMensaje = array("status" => $response_status, "code" => 200, "message" => $response_message, "response_fauth" => $fecha_auto_response);
				}
      }
    }
    return response()->json($dataMensaje, $dataMensaje['code']);
	}
  
	public function desautorizarOrdenPago(Request $request){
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
      
			$listOrdenes = DB::table("fnzs_pagos_orden AS orden")
			->join("main_empresas AS emp", "orden.empresa", "emp.id")
			->where(["orden.token_ordenPago" => $orden_pago, "orden.status_ordenPago" => TRUE])
			->get();

      if ($listOrdenes->isEmpty()) {
        $dataMensaje = array(
          'code' => 200,
          'status' => 'error',
          'message' => 'No se encontraron ordenes de pago registradas'
        );
      } else {
        $JwtAuth = new \App\Helpers\JwtAuth();
				foreach ($listOrdenes as $rOrdPag) {
					$update_auth_false = DB::table("fnzs_pagos_orden AS orden")
						->where(["orden.token_ordenPago" => $rOrdPag->token_ordenPago])
						->limit(1)->update(array("orden.autorizacion_pay" => FALSE, "orden.fecha_autorizacion_pay" => NULL));
					if ($update_auth_false) {
						$reemOrdenes = DB::table("fnzs_pagos_orden AS orden")
							->join("terc_reembolso_main AS reem_main", "orden.reembolso_main", "reem_main.id")
							->join("terc_reembolso_solicitud AS reem_soli", "orden.reembolso_solicitud", "reem_soli.id")
							->where(["orden.token_ordenPago" => $orden_pago])->get();

						foreach ($reemOrdenes as $voReem) {
							$folio_reem = 'REEM-' . $JwtAuth->generarFolio($voReem->folio_reem);
							if ($voReem->post_folio_reem != NULL) $folio_reem = $folio_reem . '-' . $voReem->post_folio_reem;

							$folio_soli_reem = $JwtAuth->generarFolio($voReem->folio_solicitud);

							$selectPersEmpEmi = DB::table("terc_reembolso_main AS reem_main")
								->join("vhum_empleados_catalogo AS pers", "reem_main.user_emisor", "=", "pers.id")
								->join("teci_usuarios_catalogo AS users", "pers.id", "=", "users.empleado")
								->where(["reem_main.token_reem" => $voReem->token_reem])->get();

							foreach ($selectPersEmpEmi as $vPemi) {
								$titulo_alerta = "Solicitud de reembolso registrada con el folio: " . $folio_reem . " y solicitud: " . $folio_soli_reem . " fue desaprobada para el pago correspondiente";
								$JwtAuth->notificacionPushDevices($vPemi->usuario_token, "SOS-México - Portal para empleados", $titulo_alerta);
							}
						}

						$response_status = "success";
						$response_message = "Orden de pago con folio ORDP-" . $JwtAuth->generarFolio($rOrdPag->folio_ordenPago) . " fue desaprobada satisfactoriamente";
					} else {
						$response_status = "error";
						$response_message = "Desaprobación de orden de pago con folio ORDP-" . $JwtAuth->generarFolio($rOrdPag->folio_ordenPago) . " no fue registrada, intente nuevamente o comuníquese a soporte";
					}
					$dataMensaje = array("status" => $response_status, "code" => 200, "message" => $response_message, "response_fauth" => "---");
				}
      }
    }
    return response()->json($dataMensaje, $dataMensaje['code']);
	}
}