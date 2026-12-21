<?php

namespace App\Http\Controllers;

/*header('Access-Control-Allow-Origin: *');
header("Access-Control-Allow-Headers: X-API-KEY, Origin, X-Requested-With, Content-Type, Accept, Access-Control-Request-Method");
header("Access-Control-Allow-Methods: GET, POST, OPTIONS, PUT, DELETE");
header("Allow: GET, POST, OPTIONS, PUT, DELETE");*/

use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Storage;
use Illuminate\Http\Response;
use App\Models\NominasModelo;
use App\Models\OrdenPagoModelo;
use Illuminate\Support\Str;
use Carbon\Carbon;

class VHUM_NominasController extends Controller{
  public function reportesNominaTrabajadores(Request $request){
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
      
      $queryRepNomina = NominasModelo::join("main_empresas AS emp", "vhum_nominas_main.nomina_empresa", "emp.id")
      ->when($periodo != 'all_partidas', function ($query) use ($fechaInicio, $fechaFin) {
        return $query->whereBetween("vhum_nominas_main.nomina_fecha_contabilizacion", [$fechaInicio, $fechaFin]);
      })
      ->whereIn('vhum_nominas_main.id', function ($query) {
        $query->select('nomina_main')->from('vhum_nominas_recibos');
      })
      ->where([
        'vhum_nominas_main.nomina_status' => TRUE,
        'emp.empresa_token' => $empresa,
      ])
      ->orderBy('vhum_nominas_main.id', 'DESC')->get();

      if ($queryRepNomina->isEmpty()) {
        $dataMensaje = array(
          'code' => 200,
          'status' => 'error',
          'message' => 'No se encontraron nóminas registradas'
        );
      } else {
        $JwtAuth = new \App\Helpers\JwtAuth();
        $nominas = array();
        
        $idCancela = $queryRepNomina->pluck('nomina_cancelado_user')->filter()->unique()->toArray();
        $UsuarioCancelaMap = DB::table("teci_usuarios_catalogo AS users")
        ->join("vhum_empleados_catalogo AS pers", "users.empleado", "=", "pers.id")
        ->join("sos_personas AS people", "pers.empleado_name", "=", "people.id")
        ->whereIn("users.id",$idCancela)
        ->select(
          'users.id AS auth_user',
          'people.paterno',
          'people.materno',
          'people.nombre'
        )
        ->get()->keyBy('auth_user');

        foreach ($queryRepNomina as $vNomina) {
          //da_te_default_timezone_set('UTC');
          $totales_nomina_reporte_efectivo = DB::table("vhum_nominas_recibos AS nrec")
          ->join("vhum_nominas_main AS nmain", "nrec.nomina_main", "nmain.id")
          ->where('nmain.token_nominas_periodos',$vNomina->token_nominas_periodos)
          ->sum('nrec.total_efectivo');

          $moneda_nomina_recibos = DB::table("vhum_nominas_recibos AS nrec")
          ->join("vhum_nominas_main AS nmain", "nrec.nomina_main", "nmain.id")
          ->where('nmain.token_nominas_periodos',$vNomina->token_nominas_periodos)
          ->value('nrec.nomina_moneda');

          $totales_nomina_pago_efectivo = DB::table("fnzs_pagos_pago AS pay")
          ->join("fnzs_pagos_pago_ordenes_vinculadas AS vinc", "pay.id", "=","vinc.pago_realizado")
          ->join("fnzs_pagos_orden AS order", "vinc.orden_pago_vinculada", "=", "order.id")
          ->join("vhum_nominas_main AS nmain", "order.nomina_main", "=", "nmain.id")
          ->whereNull("order.nomina_en_especie")
          ->where('nmain.token_nominas_periodos',$vNomina->token_nominas_periodos)
          ->sum('pay.monto_pago');

					$totales_nomina_saldo_efectivo = $totales_nomina_reporte_efectivo - $totales_nomina_pago_efectivo;

          $queryNominaEfectOrdPago = DB::table("fnzs_pagos_orden AS order")
          ->join("vhum_nominas_main AS nmain", "order.nomina_main", "=", "nmain.id")
          ->whereNull("order.nomina_en_especie")
          ->where('nmain.token_nominas_periodos',$vNomina->token_nominas_periodos)
          ->select('order.token_ordenPago', 'order.folio_ordenPago')
          ->first();
					$nomina_efectivo_ord_pago_token = $queryNominaEfectOrdPago ? $queryNominaEfectOrdPago->token_ordenPago :'';
					$nomina_efectivo_ord_pago_folio = $queryNominaEfectOrdPago ? "ORDP-".$JwtAuth->generarFolio($queryNominaEfectOrdPago->folio_ordenPago) :'';

          $totales_nomina_reporte_especie = DB::table("vhum_nominas_recibos AS nrec")
          ->join("vhum_nominas_main AS nmain", "nrec.nomina_main", "nmain.id")
          ->where('nmain.token_nominas_periodos',$vNomina->token_nominas_periodos)
          ->sum('nrec.total_en_especie');

          $totales_nomina_pago_especie = DB::table("fnzs_pagos_pago AS pay")
          ->join("fnzs_pagos_pago_ordenes_vinculadas AS vinc", "pay.id", "=","vinc.pago_realizado")
          ->join("fnzs_pagos_orden AS order", "vinc.orden_pago_vinculada", "=", "order.id")
          ->join("vhum_nominas_main AS nmain", "order.nomina_main", "=", "nmain.id")
          ->whereNotNull("order.nomina_en_especie")
          ->where('nmain.token_nominas_periodos',$vNomina->token_nominas_periodos)
          ->sum('pay.monto_pago');

          $totales_nomina_saldo_especie = $totales_nomina_reporte_especie - $totales_nomina_pago_especie;

          $queryNominaEspeOrdPago = DB::table("fnzs_pagos_orden AS order")
          ->join("vhum_nominas_main AS nmain", "order.nomina_main", "=", "nmain.id")
          ->whereNotNull("order.nomina_en_especie")
          ->where('nmain.token_nominas_periodos',$vNomina->token_nominas_periodos)
          ->select('order.token_ordenPago', 'order.folio_ordenPago')
          ->first();
					$nomina_especie_ord_pago_token = $queryNominaEspeOrdPago ? $queryNominaEspeOrdPago->token_ordenPago :'';
					$nomina_especie_ord_pago_folio = $queryNominaEspeOrdPago ? "ORDP-".$JwtAuth->generarFolio($queryNominaEspeOrdPago->folio_ordenPago) :'';

          $queryNominaPago = DB::table("fnzs_pagos_pago AS pay")
          ->join("fnzs_pagos_pago_ordenes_vinculadas AS vinc", "pay.id", "=","vinc.pago_realizado")
          ->join("fnzs_pagos_orden AS order", "vinc.orden_pago_vinculada", "=", "order.id")
          ->join("vhum_nominas_main AS nmain", "order.nomina_main", "=", "nmain.id")
          ->whereNull("order.nomina_en_especie")
          ->where('nmain.token_nominas_periodos',$vNomina->token_nominas_periodos)
          ->count();
          
          $nomina_cancel_user = "";
          if ($vNomina->nomina_cancelada) {
            $queryUserCancel = $UsuarioCancelaMap->get($vNomina->nomina_cancelado_user);
            $nomina_cancel_user = $queryUserCancel ? $JwtAuth->desencriptarNombres($queryUserCancel->paterno, $queryUserCancel->materno, $queryUserCancel->nombre) : '';
          }

          $nominas[] = array(
            'token_nominas_periodos' => $vNomina->token_nominas_periodos,
            'folio_interior' => 'NOM-EF-'.$JwtAuth->generarFolio($vNomina->nomina_folio_interior).(!is_null($vNomina->nomina_subfolio) ? '-'.$vNomina->nomina_subfolio : ''),
            'nomina_numero' => $vNomina->nomina_numero,
            //'nomina_moneda' => $vNomina->nomina_moneda,
            'nomina_fecha_contabilizacion' => $JwtAuth->mostrarUnixAFechaMexico($vNomina->nomina_fecha_contabilizacion),
            //'centrotrab_uuid' => $vNomina->centrotrab_uuid,
            //'centrotrab_registro_patronal_imss' => $vNomina->centrotrab_clave_registro_patronal_imss,
            //'nomina_periodo_pago' => date('d/m/Y',$vNomina->nomina_periodo_fecha_inicio)." - ".date('d/m/Y',$vNomina->nomina_periodo_fecha_fin),
            //'nomina_periodicidad' => $vNomina->nomina_periodicidad,
            //efectivo
            'nomina_reporte_efectivo_simple' => $totales_nomina_reporte_efectivo,
            'nomina_reporte_efectivo' => "$".number_format($totales_nomina_reporte_efectivo,$JwtAuth->getMonedaAPI($moneda_nomina_recibos),'.', ',')." $moneda_nomina_recibos",
            'nomina_pago_efectivo' => "$".number_format($totales_nomina_pago_efectivo,$JwtAuth->getMonedaAPI($moneda_nomina_recibos),'.', ',')." $moneda_nomina_recibos",
            'nomina_saldo_efectivo' => "$".number_format($totales_nomina_saldo_efectivo,$JwtAuth->getMonedaAPI($moneda_nomina_recibos),'.', ',')." $moneda_nomina_recibos",
            'nomina_efectivo_ord_pago_token' => $nomina_efectivo_ord_pago_token,
            'nomina_efectivo_ord_pago_folio' => $nomina_efectivo_ord_pago_folio,
            //especie
            'nomina_reporte_especie_simple' => $totales_nomina_reporte_especie,
            'nomina_reporte_especie' => "$".number_format($totales_nomina_reporte_especie,$JwtAuth->getMonedaAPI($moneda_nomina_recibos),'.', ',')." $moneda_nomina_recibos",
            'nomina_pago_especie' => "$".number_format($totales_nomina_pago_especie,$JwtAuth->getMonedaAPI($moneda_nomina_recibos),'.', ',')." $moneda_nomina_recibos",
            'nomina_saldo_especie' => "$".number_format($totales_nomina_saldo_especie,$JwtAuth->getMonedaAPI($moneda_nomina_recibos),'.', ',')." $moneda_nomina_recibos",
            'nomina_especie_ord_pago_token' => $nomina_especie_ord_pago_token,
            'nomina_especie_ord_pago_folio' => $nomina_especie_ord_pago_folio,
            'vinculacion_a_pagos' => $queryNominaPago > 0 ? true : false,
            "nomina_observaciones" => !is_null($vNomina->nomina_observaciones) ? $JwtAuth->desencriptar($vNomina->nomina_observaciones) : '',
            //cancelacion nomina_cancel
            "nomina_cancel" => (bool)$vNomina->nomina_cancelada,
            "nomina_cancel_user" => $vNomina->nomina_cancelada ? $nomina_cancel_user : '',
            "nomina_cancel_folio" => $vNomina->nomina_cancelada ? "NOMCAN-".$JwtAuth->generarFolio($vNomina->nomina_cancelacion_folio) : "",
            "nomina_cancel_fecha_cont" => $vNomina->nomina_cancelada ? $JwtAuth->mostrarUnixAFechaMexico($vNomina->nomina_fecha_contabilizacion_cancelacion) : '',
            "nomina_cancel_comentarios" => $vNomina->nomina_cancelada ? $JwtAuth->desencriptar($vNomina->nomina_cancelacion_observaciones) : ''
          );
        }

        $dataMensaje = array(
          'status' => 'success',
          'code' => 200,
          'nominas' => $nominas
        );
      }
    }
    return response()->json($dataMensaje, $dataMensaje['code']);
  }

  public function nominaEfectivoSeguimientoOrdenPago(Request $request){
    $empresa = $request->get('malchut_ctx')->malchut_hotam;
    $usuario = $request->get('user_auth')->keter_davidic;

    if (!$empresa) {
      return response()->json(['status' => 'error','message' => 'Usuario no autenticado, debe seleccionar una empresa'], 428);
    }

    if (!$usuario) {
      return response()->json(['status' => 'error','message' => 'Usuario no autenticado'], 401);
    }

    $validate = \Validator::make($request->all(),[
      'token_nominas_periodos' => 'required|string',
      'nomina_efectivo_ord_pago_token' => 'required|string'
    ]);

    if ($validate->fails()) {
			$dataMensaje = array(
				'status' => 'error',
				'code' => 200,
				'message' => 'El rango de fechas es inválido',
				'errors' => $validate->errors()
			);
    } else {
			$token_nominas_periodos = $request->input('token_nominas_periodos');
			$nomina_efectivo_ord_pago_token = $request->input('nomina_efectivo_ord_pago_token');
      $orden_pago_nomina = array();
      $pagos_realizados_nomina = array();
      
      $queryNominaOrdenPago = NominasModelo::join("fnzs_pagos_orden AS order", "vhum_nominas_main.id", "=", "order.nomina_main")
      ->join("main_empresas AS emp", "vhum_nominas_main.nomina_empresa", "=", "emp.id")
      ->join("sos_personas AS people", "emp.persona", "=", "people.id")
      ->join("main_empresa_usuario AS empuser", "emp.id", "=", "empuser.empresa")
      ->join("teci_usuarios_catalogo AS users", "empuser.usuario", "=", "users.id")
      ->whereIn('vhum_nominas_main.id', function ($query) {
        $query->select('nomina_main')->from('vhum_nominas_recibos');
      })
      ->whereNull("order.nomina_en_especie")
      ->where([
        'vhum_nominas_main.nomina_status' => TRUE,
        'vhum_nominas_main.token_nominas_periodos' => $token_nominas_periodos,
        'order.token_ordenPago' => $nomina_efectivo_ord_pago_token,
        'emp.empresa_token' => $empresa,
        'users.usuario_token' => $usuario,
      ])
      ->get();

      if ($queryNominaOrdenPago->isEmpty()) {
        $dataMensaje = array(
          'code' => 200,
          'status' => 'error',
          'message' => 'No se encontraron ordenes de dispersión de nómina registradas'
        );
      } else {
        $JwtAuth = new \App\Helpers\JwtAuth();

				foreach ($queryNominaOrdenPago as $rOrdPag) {
					//da_te_default_timezone_set($rOrdPag->zona_horaria);
					$autorizacion_pay = $rOrdPag->autorizacion_pay ? true : false;
					$fecha_autorizacion_pay = $rOrdPag->autorizacion_pay ? gmdate('Y-m-d H:i:s', $rOrdPag->fecha_autorizacion_pay) : "---";
					$status_pay_bool = $rOrdPag->autorizacion_pay && $rOrdPag->orden_terminada_bool ? true : false;

					$orden_emisor_emp = $rOrdPag->abrev_nombre;

          $importe_total_anticipo = 0;
					$importe_total_inicial = 0;
					$orden_moneda_inicial_name = $rOrdPag->nomina_moneda;
					$orden_moneda_inicial_decimales = $JwtAuth->getMonedaAPI($rOrdPag->nomina_moneda);

					$importe_autorizado_inicial = 0;
					$orden_moneda_autorizado_inicial_tkn = $rOrdPag->nomina_moneda;
					$orden_moneda_autorizado_inicial_name = $rOrdPag->nomina_moneda;
					$orden_moneda_autorizado_inicial_decimales = $JwtAuth->getMonedaAPI($rOrdPag->nomina_moneda);

					$importe_autorizado_final = 0;
					$orden_moneda_autorizado_final_name = $rOrdPag->nomina_moneda;
					$orden_moneda_autorizado_final_decimales = $JwtAuth->getMonedaAPI($rOrdPag->nomina_moneda);
          
          $importe_concepto_simple = floatval(DB::table("vhum_nominas_recibos AS nrec")
          ->join("vhum_nominas_main AS nmain", "nrec.nomina_main", "nmain.id")
          ->where('nmain.token_nominas_periodos',$rOrdPag->token_nominas_periodos)
          ->sum('nrec.total_efectivo'));
          $importe_total_inicial = $importe_total_inicial + $importe_concepto_simple;
          $importe_autorizado_inicial = $importe_autorizado_inicial + $importe_concepto_simple;
          $importe_autorizado_final = $importe_autorizado_final + $importe_concepto_simple;

					//pagos_realizados
          $status_pay_date = $rOrdPag->autorizacion_pay && $rOrdPag->orden_terminada_bool ? gmdate('Y-m-d H:i:s', $rOrdPag->orden_terminada_fecha) : "---";
          $pagos_realizados = DB::table("fnzs_pagos_pago AS pay")
          ->join("fnzs_pagos_pago_ordenes_vinculadas AS vinc", "pay.id", "=", "vinc.pago_realizado")
          ->join("fnzs_pagos_orden AS order", "vinc.orden_pago_vinculada", "=", "order.id")
          ->where(["order.token_ordenPago" => $rOrdPag->token_ordenPago])
          ->sum('vinc.orden_pago_monto');

          $pagos_realizados_orden = $JwtAuth->pagosDoneBYOrden($rOrdPag->token_ordenPago);

					$pago_restante = count($pagos_realizados_orden) > 0 ? $importe_autorizado_final - $pagos_realizados : $importe_autorizado_final;

          $lpr = $pagos_realizados_orden;
          $pago_rr_forma_metodo_pago_cfdi = '';
          if (count($lpr) > 0) {
            if ($lpr[0]['forma_pago_cfdi'] != '' && $lpr[0]['metodo_pago_cfdi'] != '') {
              $pago_rr_forma_metodo_pago_cfdi = $lpr[0]['forma_pago_cfdi']." / ".$lpr[0]['metodo_pago_cfdi'];
            } elseif ($lpr[0]['forma_pago_cfdi'] != '' && $lpr[0]['metodo_pago_cfdi'] == '') {
              $pago_rr_forma_metodo_pago_cfdi = $lpr[0]['forma_pago_cfdi'];
            } elseif ($lpr[0]['forma_pago_cfdi'] == '' && $lpr[0]['metodo_pago_cfdi'] != '') {
              $pago_rr_forma_metodo_pago_cfdi = $lpr[0]['metodo_pago_cfdi'];
            } else {
              $pago_rr_forma_metodo_pago_cfdi = '';
            }
          }
          
          $row_ordenPay = array(
            "id" => 1,
            "token_ordenPago" => $rOrdPag->token_ordenPago,
            "folio_ordenPago" => "ORDP-".$JwtAuth->generarFolio($rOrdPag->folio_ordenPago),
            "fecha_contabilizacion_doc_anterior" => gmdate('Y-m-d H:i:s',$rOrdPag->nomina_fecha_contabilizacion),
            "fecha_contabilizacion_orden_pago" => $rOrdPag->fecha_contabilizacion_ordenPago ? gmdate('Y-m-d H:i:s',$rOrdPag->fecha_contabilizacion_ordenPago) : '',
            "fecha_registro" => gmdate('Y-m-d H:i:s', $rOrdPag->fecha_sistema_ordenp),
            "orden_bloqueada" => $rOrdPag->orden_bloqueada ? true : false,
            "autorizacion_pay" => $autorizacion_pay,
            "autorizacion_pay_translate" => $autorizacion_pay ? 'yes_auth' : 'not_auth',
            "autorizacion_pay_text" => "",
            "fecha_autorizacion_pay" => $fecha_autorizacion_pay,
            "factura_relacionada_typo" => "nominas",
            "factura_relacionada_token" => $rOrdPag->token_nominas_periodos,
            "factura_relacionada_string" => 'NOM-EF-'.$JwtAuth->generarFolio($rOrdPag->nomina_folio_interior).(!is_null($rOrdPag->nomina_subfolio) ? '-'.$rOrdPag->nomina_subfolio : ''),
            "orden_emisor_emp" => $orden_emisor_emp,

            "importe_total_inicial_simple" => $importe_total_inicial,
            "orden_moneda_inicial_name" => $orden_moneda_inicial_name,
            "importe_total_inicial" => $JwtAuth->muestraCantidadesConMoneda($importe_total_inicial,$orden_moneda_inicial_name,$orden_moneda_inicial_decimales),
            "importe_autorizado_inicial_simple" => number_format($importe_autorizado_inicial, $orden_moneda_autorizado_inicial_decimales, '.', ''),
            "orden_moneda_inicial_autorizada_tkn" => $orden_moneda_autorizado_inicial_tkn,
            "orden_moneda_inicial_autorizada_name" => $orden_moneda_autorizado_inicial_name,
            "importe_autorizado_inicial_format" => $JwtAuth->muestraCantidadesConMoneda($importe_autorizado_inicial,$orden_moneda_autorizado_inicial_name,$orden_moneda_autorizado_inicial_decimales),
            //$orden_moneda_inicial_decimales = 0;
            "importe_autorizado_final_simple" => number_format($importe_autorizado_final, $orden_moneda_autorizado_final_decimales, '.', ''),
            "importe_autorizado_final" => $JwtAuth->muestraCantidadesConMoneda($importe_autorizado_final,$orden_moneda_autorizado_final_name,$orden_moneda_autorizado_final_decimales),
            "orden_moneda_final_autorizada_name" => $orden_moneda_autorizado_final_name,
            "importe_restante" => number_format($pago_restante, $orden_moneda_autorizado_final_decimales, '.', ''),
            "importe_restante_format" => number_format($pago_restante, $orden_moneda_autorizado_final_decimales, '.', ',')." $orden_moneda_autorizado_final_name",
            "importe_por_pagar" => "0.00",
            "debe_simple" => number_format($pago_restante, $orden_moneda_autorizado_final_decimales, '.', ''),
            "debe_format" => "$".number_format($pago_restante, $orden_moneda_autorizado_final_decimales, '.', ',')." $orden_moneda_autorizado_final_name",
            "pago_anticipado" => "$".number_format($importe_total_anticipo, $orden_moneda_autorizado_final_decimales, '.', ',')." $orden_moneda_autorizado_final_name",
            //$orden_moneda_final_decimales = 0;
            "status_pago" => $status_pay_bool,
            "status_pago_date" => $status_pay_date,
            "empresa" => "", //empresa
            "comprador" => "", //comprador
            "open_inside" => false, //comprador
            "detail_orden" => [], //comprador
            "autorizacion_proceso" => false, //comprador
            //pagos_realizados
            //"pagos_realizados_orden" => $pagos_realizados_orden,
            "pago_realizado_token" => count($pagos_realizados_orden) > 0 ? $pagos_realizados_orden[0]['token_pagos'] : '',
            "pago_realizado_folio" => count($pagos_realizados_orden) > 0 ? $pagos_realizados_orden[0]['folio_pagos'] : '',
            "pago_realizado_status" => count($pagos_realizados_orden) > 0 ? $pagos_realizados_orden[0]['status_pago'] : '',
            "pago_realizado_folio_operacion" => count($pagos_realizados_orden) > 0 ? $pagos_realizados_orden[0]['folio_operacion'] : '',
            "pago_realizado_fecha_pago" => count($pagos_realizados_orden) > 0 ? $pagos_realizados_orden[0]['fecha_pago'] : '',
            "pago_realizado_fecha_contabilizacion" => count($pagos_realizados_orden) > 0 ? $pagos_realizados_orden[0]['fecha_contabilizacion'] : '',
            "pago_realizado_monto" => count($pagos_realizados_orden) > 0 ? $pagos_realizados_orden[0]['monto_pago'] : '',
            "pago_realizado_observaciones" => count($pagos_realizados_orden) > 0 ? $pagos_realizados_orden[0]['observacionesPago'] : '',
            "pago_realizado_tipo_cambio" => count($pagos_realizados_orden) > 0 ? $pagos_realizados_orden[0]['tipo_cambio'] : '',
            "pago_realizado_moneda" => count($pagos_realizados_orden) > 0 ? $pagos_realizados_orden[0]['p_moneda'] : '',
            "pago_realizado_destino" => count($pagos_realizados_orden) > 0 ? $pagos_realizados_orden[0]['destino'] : '',
            "pago_realizado_concepto" => count($pagos_realizados_orden) > 0 ? $pagos_realizados_orden[0]['concepto'] : '',
            //forma_pago
            "pago_realizado_forma_pago_vinculada" => count($pagos_realizados_orden) > 0 ? $pagos_realizados_orden[0]['forma_pago_vinculada'] : '',
            "pago_realizado_forma_pago_cfdi" => count($pagos_realizados_orden) > 0 ? $pagos_realizados_orden[0]['forma_pago_cfdi'] : '',
            "pago_realizado_metodo_pago_cfdi" => count($pagos_realizados_orden) > 0 ? $pagos_realizados_orden[0]['metodo_pago_cfdi'] : '',
            "pago_realizado_forma_metodo_pago_cfdi" => $pago_rr_forma_metodo_pago_cfdi,
            //proveedor
            "pago_realizado_proveedor_token" => count($pagos_realizados_orden) > 0 ? $pagos_realizados_orden[0]['proveedor_token'] : '',
            "pago_realizado_proveedor_name" => count($pagos_realizados_orden) > 0 ? $pagos_realizados_orden[0]['proveedor_name'] : '',
            //cliente
            "pago_realizado_cliente_token" => count($pagos_realizados_orden) > 0 ? $pagos_realizados_orden[0]['cliente_token'] : '',
            "pago_realizado_cliente_name" => count($pagos_realizados_orden) > 0 ? $pagos_realizados_orden[0]['cliente_name'] : '',
            //empleado
            "pago_realizado_empleado_token" => count($pagos_realizados_orden) > 0 ? $pagos_realizados_orden[0]['empleado_token'] : '',
            "pago_realizado_empleado_name" => count($pagos_realizados_orden) > 0 ? $pagos_realizados_orden[0]['empleado_name'] : '',
            //acreedor
            "pago_realizado_acreedor_token" => count($pagos_realizados_orden) > 0 ? $pagos_realizados_orden[0]['acreedor_token'] : '',
            "pago_realizado_acreedor_name" => count($pagos_realizados_orden) > 0 ? $pagos_realizados_orden[0]['acreedor_name'] : '',
            //personal_pago
            "pago_realizado_personal_pago_token" => count($pagos_realizados_orden) > 0 ? $pagos_realizados_orden[0]['personal_pago_token'] : '',
            "pago_realizado_personal_pago_folio" => count($pagos_realizados_orden) > 0 ? $pagos_realizados_orden[0]['personal_pago_folio'] : '',
            "pago_realizado_personal_pago_name" => count($pagos_realizados_orden) > 0 ? $pagos_realizados_orden[0]['personal_pago_name'] : '',
            "pago_realizado_pago_autorizado" => count($pagos_realizados_orden) > 0 ? $pagos_realizados_orden[0]['pago_autorizado'] : '',
            "pago_realizado_fecha_pago_auth" => count($pagos_realizados_orden) > 0 ? $pagos_realizados_orden[0]['fecha_pago_auth'] : '',
            //personal_autoriza
            "pago_realizado_personal_autoriza_token" => count($pagos_realizados_orden) > 0 ? $pagos_realizados_orden[0]['personal_autoriza_token'] : '',
            "pago_realizado_personal_autoriza_folio" => count($pagos_realizados_orden) > 0 ? $pagos_realizados_orden[0]['personal_autoriza_folio'] : '',
            "pago_realizado_personal_autoriza_name" => count($pagos_realizados_orden) > 0 ? $pagos_realizados_orden[0]['personal_autoriza_name'] : '',
          );
          $orden_pago_nomina[] = $row_ordenPay;
				}

				$pagos_realizados_nomina = $JwtAuth->pagosDoneBYOrdenDesglose($nomina_efectivo_ord_pago_token,$empresa,$usuario);

        $dataMensaje = array(
          'status' => 'success',
          'code' => 200,
          'seguimiento_orden_pago' => $orden_pago_nomina,
          'pagos_realizados' => $pagos_realizados_nomina,
        );
      }
    }
    return response()->json($dataMensaje, $dataMensaje['code']);
  }

  public function nominaEspecieSeguimientoOrdenPago(Request $request){
    $empresa = $request->get('malchut_ctx')->malchut_hotam;
    $usuario = $request->get('user_auth')->keter_davidic;

    if (!$empresa) {
      return response()->json(['status' => 'error','message' => 'Usuario no autenticado, debe seleccionar una empresa'], 428);
    }

    if (!$usuario) {
      return response()->json(['status' => 'error','message' => 'Usuario no autenticado'], 401);
    }

    $validate = \Validator::make($request->all(),[
      'token_nominas_periodos' => 'required|string',
      'nomina_especie_ord_pago_token' => 'required|string',
    ]);

    if ($validate->fails()) {
			$dataMensaje = array(
				'status' => 'error',
				'code' => 200,
				'message' => 'El rango de fechas es inválido',
				'errors' => $validate->errors()
			);
    } else {
      $token_nominas_periodos = $request->input('token_nominas_periodos');
      $nomina_especie_ord_pago_token = $request->input('nomina_especie_ord_pago_token');
      
      $queryNominaOrdenPago = NominasModelo::join("fnzs_pagos_orden AS order", "vhum_nominas_main.id", "=", "order.nomina_main")
      ->join("main_empresas AS emp", "vhum_nominas_main.nomina_empresa", "=", "emp.id")
      ->join("sos_personas AS people", "emp.persona", "=", "people.id")
      ->join("main_empresa_usuario AS empuser", "emp.id", "=", "empuser.empresa")
      ->join("teci_usuarios_catalogo AS users", "empuser.usuario", "=", "users.id")
      ->whereIn('vhum_nominas_main.id', function ($query) {
        $query->select('nomina_main')->from('vhum_nominas_recibos');
      })
      ->whereNotNull("order.nomina_en_especie")
      ->where([
        'vhum_nominas_main.nomina_status' => TRUE,
        'vhum_nominas_main.token_nominas_periodos' => $token_nominas_periodos,
        'order.token_ordenPago' => $nomina_especie_ord_pago_token,
        'emp.empresa_token' => $empresa,
        'users.usuario_token' => $usuario,
      ])->get();

      if ($queryNominaOrdenPago->isEmpty()) {
        $dataMensaje = array(
          'code' => 200,
          'status' => 'error',
          'message' => 'No se encontraron ordenes de dispersión de nómina registradas'
        );
      } else {
        $JwtAuth = new \App\Helpers\JwtAuth();

				foreach ($queryNominaOrdenPago as $rOrdPag) {
					//da_te_default_timezone_set($rOrdPag->zona_horaria);
					$autorizacion_pay = $rOrdPag->autorizacion_pay ? true : false;
					$fecha_autorizacion_pay = $rOrdPag->autorizacion_pay ? gmdate('Y-m-d H:i:s', $rOrdPag->fecha_autorizacion_pay) : "---";
					$status_pay_bool = $rOrdPag->autorizacion_pay && $rOrdPag->orden_terminada_bool ? true : false;

					$orden_emisor_emp = $rOrdPag->abrev_nombre;

          $importe_total_anticipo = 0;
					$importe_total_inicial = 0;
					$orden_moneda_inicial_name = $rOrdPag->nomina_moneda;
					$orden_moneda_inicial_decimales = $JwtAuth->getMonedaAPI($rOrdPag->nomina_moneda);

					$importe_autorizado_inicial = 0;
					$orden_moneda_autorizado_inicial_tkn = $rOrdPag->nomina_moneda;
					$orden_moneda_autorizado_inicial_name = $rOrdPag->nomina_moneda;
					$orden_moneda_autorizado_inicial_decimales = $JwtAuth->getMonedaAPI($rOrdPag->nomina_moneda);

					$importe_autorizado_final = 0;
					$orden_moneda_autorizado_final_name = $rOrdPag->nomina_moneda;
					$orden_moneda_autorizado_final_decimales = $JwtAuth->getMonedaAPI($rOrdPag->nomina_moneda);
          
          $importe_concepto_simple = floatval(DB::table("vhum_nominas_recibos AS nrec")
          ->join("vhum_nominas_main AS nmain", "nrec.nomina_main", "nmain.id")
          ->where('nmain.token_nominas_periodos',$rOrdPag->token_nominas_periodos)
          ->sum('nrec.total_en_especie'));
          $importe_total_inicial = $importe_total_inicial + $importe_concepto_simple;
          $importe_autorizado_inicial = $importe_autorizado_inicial + $importe_concepto_simple;
          $importe_autorizado_final = $importe_autorizado_final + $importe_concepto_simple;

					//pagos_realizados
          $status_pay_date = $rOrdPag->autorizacion_pay && $rOrdPag->orden_terminada_bool ? gmdate('Y-m-d H:i:s', $rOrdPag->orden_terminada_fecha) : "---";
          $pagos_realizados = DB::table("fnzs_pagos_pago AS pay")
          ->join("fnzs_pagos_pago_ordenes_vinculadas AS vinc", "pay.id", "=", "vinc.pago_realizado")
          ->join("fnzs_pagos_orden AS order", "vinc.orden_pago_vinculada", "=", "order.id")
          ->where(["order.token_ordenPago" => $rOrdPag->token_ordenPago])
          ->sum('vinc.orden_pago_monto');

          $pagos_realizados_orden = $JwtAuth->pagosDoneBYOrden($rOrdPag->token_ordenPago);

					$pago_restante = count($pagos_realizados_orden) > 0 ? $importe_autorizado_final - $pagos_realizados : $importe_autorizado_final;

          $lpr = $pagos_realizados_orden;
          $pago_rr_forma_metodo_pago_cfdi = '';
          if (count($lpr) > 0) {
            if ($lpr[0]['forma_pago_cfdi'] != '' && $lpr[0]['metodo_pago_cfdi'] != '') {
              $pago_rr_forma_metodo_pago_cfdi = $lpr[0]['forma_pago_cfdi']." / ".$lpr[0]['metodo_pago_cfdi'];
            } elseif ($lpr[0]['forma_pago_cfdi'] != '' && $lpr[0]['metodo_pago_cfdi'] == '') {
              $pago_rr_forma_metodo_pago_cfdi = $lpr[0]['forma_pago_cfdi'];
            } elseif ($lpr[0]['forma_pago_cfdi'] == '' && $lpr[0]['metodo_pago_cfdi'] != '') {
              $pago_rr_forma_metodo_pago_cfdi = $lpr[0]['metodo_pago_cfdi'];
            } else {
              $pago_rr_forma_metodo_pago_cfdi = '';
            }
          }
          
          $row_ordenPay = array(
            "id" => 1,
            "token_ordenPago" => $rOrdPag->token_ordenPago,
            "folio_ordenPago" => "ORDP-".$JwtAuth->generarFolio($rOrdPag->folio_ordenPago),
            "fecha_contabilizacion_doc_anterior" => gmdate('Y-m-d H:i:s',$rOrdPag->nomina_fecha_contabilizacion),
            "fecha_contabilizacion_orden_pago" => $rOrdPag->fecha_contabilizacion_ordenPago ? gmdate('Y-m-d H:i:s',$rOrdPag->fecha_contabilizacion_ordenPago) : '',
            "fecha_registro" => gmdate('Y-m-d H:i:s', $rOrdPag->fecha_sistema_ordenp),
            "orden_bloqueada" => $rOrdPag->orden_bloqueada ? true : false,
            "autorizacion_pay" => $autorizacion_pay,
            "autorizacion_pay_translate" => $autorizacion_pay ? 'yes_auth' : 'not_auth',
            "autorizacion_pay_text" => "",
            "fecha_autorizacion_pay" => $fecha_autorizacion_pay,
            "factura_relacionada_typo" => "nominas",
            "factura_relacionada_token" => $rOrdPag->token_nominas_periodos,
            "factura_relacionada_string" => 'NOM-EF-'.$JwtAuth->generarFolio($rOrdPag->nomina_folio_interior).(!is_null($rOrdPag->nomina_subfolio) ? '-'.$rOrdPag->nomina_subfolio : ''),
            "orden_emisor_emp" => $orden_emisor_emp,

            "importe_total_inicial_simple" => $importe_total_inicial,
            "orden_moneda_inicial_name" => $orden_moneda_inicial_name,
            "importe_total_inicial" => $JwtAuth->muestraCantidadesConMoneda($importe_total_inicial,$orden_moneda_inicial_name,$orden_moneda_inicial_decimales),
            "importe_autorizado_inicial_simple" => number_format($importe_autorizado_inicial, $orden_moneda_autorizado_inicial_decimales, '.', ''),
            "orden_moneda_inicial_autorizada_tkn" => $orden_moneda_autorizado_inicial_tkn,
            "orden_moneda_inicial_autorizada_name" => $orden_moneda_autorizado_inicial_name,
            "importe_autorizado_inicial_format" => $JwtAuth->muestraCantidadesConMoneda($importe_autorizado_inicial,$orden_moneda_autorizado_inicial_name,$orden_moneda_autorizado_inicial_decimales),
            //$orden_moneda_inicial_decimales = 0;
            "importe_autorizado_final_simple" => number_format($importe_autorizado_final, $orden_moneda_autorizado_final_decimales, '.', ''),
            "importe_autorizado_final" => $JwtAuth->muestraCantidadesConMoneda($importe_autorizado_final,$orden_moneda_autorizado_final_name,$orden_moneda_autorizado_final_decimales),
            "orden_moneda_final_autorizada_name" => $orden_moneda_autorizado_final_name,
            "importe_restante" => number_format($pago_restante, $orden_moneda_autorizado_final_decimales, '.', ''),
            "importe_restante_format" => number_format($pago_restante, $orden_moneda_autorizado_final_decimales, '.', ',')." $orden_moneda_autorizado_final_name",
            "importe_por_pagar" => "0.00",
            "debe_simple" => number_format($pago_restante, $orden_moneda_autorizado_final_decimales, '.', ''),
            "debe_format" => "$".number_format($pago_restante, $orden_moneda_autorizado_final_decimales, '.', ',')." $orden_moneda_autorizado_final_name",
            "pago_anticipado" => "$".number_format($importe_total_anticipo, $orden_moneda_autorizado_final_decimales, '.', ',')." $orden_moneda_autorizado_final_name",
            //$orden_moneda_final_decimales = 0;
            "status_pago" => $status_pay_bool,
            "status_pago_date" => $status_pay_date,
            "empresa" => "", //empresa
            "comprador" => "", //comprador
            "open_inside" => false, //comprador
            "detail_orden" => [], //comprador
            "autorizacion_proceso" => false, //comprador
            //pagos_realizados
            //"pagos_realizados_orden" => $pagos_realizados_orden,
            "pago_realizado_token" => count($pagos_realizados_orden) > 0 ? $pagos_realizados_orden[0]['token_pagos'] : '',
            "pago_realizado_folio" => count($pagos_realizados_orden) > 0 ? $pagos_realizados_orden[0]['folio_pagos'] : '',
            "pago_realizado_status" => count($pagos_realizados_orden) > 0 ? $pagos_realizados_orden[0]['status_pago'] : '',
            "pago_realizado_folio_operacion" => count($pagos_realizados_orden) > 0 ? $pagos_realizados_orden[0]['folio_operacion'] : '',
            "pago_realizado_fecha_pago" => count($pagos_realizados_orden) > 0 ? $pagos_realizados_orden[0]['fecha_pago'] : '',
            "pago_realizado_fecha_contabilizacion" => count($pagos_realizados_orden) > 0 ? $pagos_realizados_orden[0]['fecha_contabilizacion'] : '',
            "pago_realizado_monto" => count($pagos_realizados_orden) > 0 ? $pagos_realizados_orden[0]['monto_pago'] : '',
            "pago_realizado_observaciones" => count($pagos_realizados_orden) > 0 ? $pagos_realizados_orden[0]['observacionesPago'] : '',
            "pago_realizado_tipo_cambio" => count($pagos_realizados_orden) > 0 ? $pagos_realizados_orden[0]['tipo_cambio'] : '',
            "pago_realizado_moneda" => count($pagos_realizados_orden) > 0 ? $pagos_realizados_orden[0]['p_moneda'] : '',
            "pago_realizado_destino" => count($pagos_realizados_orden) > 0 ? $pagos_realizados_orden[0]['destino'] : '',
            "pago_realizado_concepto" => count($pagos_realizados_orden) > 0 ? $pagos_realizados_orden[0]['concepto'] : '',
            //forma_pago
            "pago_realizado_forma_pago_vinculada" => count($pagos_realizados_orden) > 0 ? $pagos_realizados_orden[0]['forma_pago_vinculada'] : '',
            "pago_realizado_forma_pago_cfdi" => count($pagos_realizados_orden) > 0 ? $pagos_realizados_orden[0]['forma_pago_cfdi'] : '',
            "pago_realizado_metodo_pago_cfdi" => count($pagos_realizados_orden) > 0 ? $pagos_realizados_orden[0]['metodo_pago_cfdi'] : '',
            "pago_realizado_forma_metodo_pago_cfdi" => $pago_rr_forma_metodo_pago_cfdi,
            //proveedor
            "pago_realizado_proveedor_token" => count($pagos_realizados_orden) > 0 ? $pagos_realizados_orden[0]['proveedor_token'] : '',
            "pago_realizado_proveedor_name" => count($pagos_realizados_orden) > 0 ? $pagos_realizados_orden[0]['proveedor_name'] : '',
            //cliente
            "pago_realizado_cliente_token" => count($pagos_realizados_orden) > 0 ? $pagos_realizados_orden[0]['cliente_token'] : '',
            "pago_realizado_cliente_name" => count($pagos_realizados_orden) > 0 ? $pagos_realizados_orden[0]['cliente_name'] : '',
            //empleado
            "pago_realizado_empleado_token" => count($pagos_realizados_orden) > 0 ? $pagos_realizados_orden[0]['empleado_token'] : '',
            "pago_realizado_empleado_name" => count($pagos_realizados_orden) > 0 ? $pagos_realizados_orden[0]['empleado_name'] : '',
            //acreedor
            "pago_realizado_acreedor_token" => count($pagos_realizados_orden) > 0 ? $pagos_realizados_orden[0]['acreedor_token'] : '',
            "pago_realizado_acreedor_name" => count($pagos_realizados_orden) > 0 ? $pagos_realizados_orden[0]['acreedor_name'] : '',
            //personal_pago
            "pago_realizado_personal_pago_token" => count($pagos_realizados_orden) > 0 ? $pagos_realizados_orden[0]['personal_pago_token'] : '',
            "pago_realizado_personal_pago_folio" => count($pagos_realizados_orden) > 0 ? $pagos_realizados_orden[0]['personal_pago_folio'] : '',
            "pago_realizado_personal_pago_name" => count($pagos_realizados_orden) > 0 ? $pagos_realizados_orden[0]['personal_pago_name'] : '',
            "pago_realizado_pago_autorizado" => count($pagos_realizados_orden) > 0 ? $pagos_realizados_orden[0]['pago_autorizado'] : '',
            "pago_realizado_fecha_pago_auth" => count($pagos_realizados_orden) > 0 ? $pagos_realizados_orden[0]['fecha_pago_auth'] : '',
            //personal_autoriza
            "pago_realizado_personal_autoriza_token" => count($pagos_realizados_orden) > 0 ? $pagos_realizados_orden[0]['personal_autoriza_token'] : '',
            "pago_realizado_personal_autoriza_folio" => count($pagos_realizados_orden) > 0 ? $pagos_realizados_orden[0]['personal_autoriza_folio'] : '',
            "pago_realizado_personal_autoriza_name" => count($pagos_realizados_orden) > 0 ? $pagos_realizados_orden[0]['personal_autoriza_name'] : '',
          );
          $orden_pago_nomina[] = $row_ordenPay;
				}

				$pagos_realizados_nomina = $JwtAuth->pagosDoneBYOrdenDesglose($nomina_especie_ord_pago_token,$empresa,$usuario);

        $dataMensaje = array(
          'status' => 'success',
          'code' => 200,
          'seguimiento_orden_pago' => $orden_pago_nomina,
          'pagos_realizados' => $pagos_realizados_nomina,
        );
      }
    }
    return response()->json($dataMensaje, $dataMensaje['code']);
  }

  public function nominaActivaOrdenPago(Request $request){
    $empresa = $request->get('malchut_ctx')->malchut_hotam;
    $usuario = $request->get('user_auth')->keter_davidic;

    if (!$empresa) {
      return response()->json(['status' => 'error','message' => 'Usuario no autenticado, debe seleccionar una empresa'], 428);
    }

    if (!$usuario) {
      return response()->json(['status' => 'error','message' => 'Usuario no autenticado'], 401);
    }

    $validate = \Validator::make($request->all(),[
      'token_nominas_periodos' => 'required|string'
    ]);

    if ($validate->fails()) {
			$dataMensaje = array(
				'status' => 'error',
				'code' => 200,
				'message' => 'El rango de fechas es inválido',
				'errors' => $validate->errors()
			);
    } else {
      $token_nominas_periodos = $request->input('token_nominas_periodos');

      $vNomina = NominasModelo::join("main_empresas AS emp", "vhum_nominas_main.nomina_empresa", "emp.id")
      ->whereIn('vhum_nominas_main.id', function ($query) {
        $query->select('nomina_main')->from('vhum_nominas_recibos');
      })
      ->where([
        'vhum_nominas_main.token_nominas_periodos' => $token_nominas_periodos,
        'vhum_nominas_main.nomina_status' => TRUE,
        'emp.empresa_token' => $empresa,
      ])
      ->select(
        'vhum_nominas_main.id AS nomina_id',
        'vhum_nominas_main.nomina_fecha_contabilizacion',
        'vhum_nominas_main.nomina_folio_interior',
        'vhum_nominas_main.nomina_subfolio'
      )
      ->first();

      if (!$vNomina) {
        $dataMensaje = array(
          'code' => 200,
          'status' => 'error',
          'message' => 'No se encontraron nóminas registradas'
        );
      } else {
        $JwtAuth = new \App\Helpers\JwtAuth();

        DB::beginTransaction();
        try {
          $vEmp = DB::table("main_empresas AS emp")
          ->join("main_empresa_usuario AS empuser", "emp.id", "empuser.empresa")
          ->join("teci_usuarios_catalogo AS users", "empuser.usuario", "users.id")
          ->where([
            'emp.empresa_token' => $empresa,
            'users.usuario_token' => $usuario
          ])
          ->select('emp.id','emp.zona_horaria','emp.root_tkn','users.id AS userr')
          ->first();
          
          if (!$vEmp) {
            //return response()->json(['status' => 'error','message' => 'Usuario no autenticado, debe seleccionar una empresa'], 428);
            throw new \Exception("Error en vinculación del usuario con la empresa en cuestión.");
          }

          $fechaSistema = time();
          $folio_interior = 'NOM-EF-'.$JwtAuth->generarFolio($vNomina->nomina_folio_interior).(!is_null($vNomina->nomina_subfolio) ? '-'.$vNomina->nomina_subfolio : '');
          $nomina_id = $vNomina->nomina_id;
          $nomina_fecha_contabilizacion = $vNomina->nomina_fecha_contabilizacion;

          $maxFolioOrdenPagoMain = DB::table('fnzs_pagos_orden')
          ->where('empresa',$vEmp->id)
          ->lockForUpdate() // <--- Esto evita que dos personas obtengan el mismo folio
          ->max('folio_ordenPago');

          $folioOrden = $maxFolioOrdenPagoMain ? $maxFolioOrdenPagoMain + 1 : 1;

          $tknOrder = Str::uuid()->toString();
          $orderpay = new OrdenPagoModelo();
          $orderpay->token_ordenPago = $tknOrder;
          $orderpay->folio_ordenPago = $folioOrden; //falta generar
          $orderpay->fecha_sistema_ordenp = $fechaSistema;
          $orderpay->nomina_main = $nomina_id;
          $orderpay->doc_anterior_fecha_contabilizacion = $nomina_fecha_contabilizacion;
          $orderpay->orden_bloqueada = FALSE;
          $orderpay->autorizacion_pay = FALSE;
          $orderpay->fecha_autorizacion_pay = NULL;
          $orderpay->tentativa_pago = NULL;
          $orderpay->orden_terminada_bool = FALSE;
          $orderpay->orden_terminada_fecha = NULL;
          $orderpay->status_ordenPago = TRUE;
          $orderpay->empresa = $vEmp->id;
          $orderpay->comprador = $vEmp->userr;
          $insertOrder = $orderpay->save();

          $totales_nomina_reporte_especie = DB::table("vhum_nominas_recibos AS nrec")
          ->where('nrec.nomina_main',$vNomina->nomina_id)
          ->sum('nrec.total_en_especie');
          //echo $totales_nomina_reporte_especie;

          if ($totales_nomina_reporte_especie > 0) {
            $especie_id = NULL;
            $especie_fecha_contabilizacion = NULL;
            $nomina_en_especie = DB::table("vhum_nominas_especie")
            ->where('nomina_main',$nomina_id)
            ->select('id','nomina_esp_fecha_contabilizacion')
            ->first();

            if ($nomina_en_especie) {
              $especie_id = $nomina_en_especie->id;
              $especie_fecha_contabilizacion = $nomina_en_especie->nomina_esp_fecha_contabilizacion;
            } else {
              $folioEspecie = DB::select("SELECT espnom.nomina_esp_folio_interior+1 AS folio,nomina_esp_subfolio FROM vhum_nominas_especie AS espnom JOIN main_empresas AS emp JOIN main_empresa_usuario AS empuser 
                JOIN teci_usuarios_catalogo AS users WHERE espnom.nomina_esp_empresa = emp.id AND emp.empresa_token = ? AND emp.id = empuser.empresa AND empuser.usuario = users.id AND users.usuario_token = ? 
                ORDER BY espnom.nomina_esp_folio_interior DESC LIMIT 1",[$empresa,$usuario]);
              //return response()->json(['message' => $folioSistema[0]->folio,'code' => 200,'status' => 'error']);
              if (count($folioEspecie) == 1) {
                if ($folioEspecie[0]->folio == 1000000000) {
                    $post_folio_esp = DB::select("SELECT nomina_esp_subfolio FROM vhum_nominas_especie WHERE id = (SELECT Max(espnom.id) FROM vhum_nominas_especie AS espnom JOIN main_empresas AS emp 
                      JOIN main_empresa_usuario AS empuser JOIN teci_usuarios_catalogo AS users WHERE espnom.nomina_esp_empresa = emp.id AND emp.empresa_token = ?
                      AND emp.id = empuser.empresa AND empuser.usuario = users.id AND users.usuario_token = ?)",[$empresa,$usuario]);
                    
                    $esp_post_folio = $JwtAuth->generarPostFolio($post_folio_esp[0]->nomina_esp_subfolio);
                    $esp_folio_nuevo = 1;
                } else {
                    $esp_post_folio = NULL;
                    $esp_folio_nuevo = $folioEspecie[0]->folio;
                }
              } else {
                $esp_post_folio = NULL;
                $esp_folio_nuevo = 1;
              }
              
              $id_nomina_en_especie = DB::table("vhum_nominas_especie")
              ->insertGetId([
                "token_nominas_especie" => Str::uuid()->toString(),
                "nomina_esp_folio_interior" => $esp_folio_nuevo,
                "nomina_esp_subfolio" => $esp_post_folio,
                "nomina_esp_fecha_contabilizacion" => $nomina_fecha_contabilizacion,
                "nomina_main" => $nomina_id,
                "nomina_esp_empresa" => $vEmp->id
              ]);
              $especie_id = $id_nomina_en_especie;
              $especie_fecha_contabilizacion = DB::table("vhum_nominas_especie")->where('id',$id_nomina_en_especie)->value('nomina_esp_fecha_contabilizacion');
              
              $detalleNominaQuery = DB::table("vhum_nominas_recibos")//recibos.trabajador
              ->where('nomina_main',$nomina_id)
              ->get();

              foreach ($detalleNominaQuery as $vNomRec) {
                DB::table("vhum_nominas_especie_desglose")
                ->insert(array(
                  "token_especie_desglose" => Str::uuid()->toString(),
                  "trabajador" => $vNomRec->trabajador,
                  "periodo_nomina" => $nomina_id,
                  "nomina_especie" => $id_nomina_en_especie,
                  "total_en_especie" => $vNomRec->total_en_especie,
                  "nomina_esp_moneda" => $vNomRec->nomina_moneda,
                ));
              }
            }
            
            $maxFolioOrdenPagoEsp = DB::table('fnzs_pagos_orden')
            ->where('empresa',$vEmp->id)
            ->lockForUpdate() // <--- Esto evita que dos personas obtengan el mismo folio
            ->max('folio_ordenPago');
  
            $folioEspOrden = $maxFolioOrdenPagoEsp ? $maxFolioOrdenPagoEsp + 1 : 1;

            $espOrdenPago = Str::uuid()->toString();
            $ordEspPay = new OrdenPagoModelo();
            $ordEspPay->token_ordenPago = $espOrdenPago;
            $ordEspPay->folio_ordenPago = $folioEspOrden; //falta generar
            $ordEspPay->fecha_sistema_ordenp = $fechaSistema;
            $ordEspPay->nomina_main = $nomina_id;
            $ordEspPay->nomina_en_especie = $especie_id;
            $ordEspPay->doc_anterior_fecha_contabilizacion = $especie_fecha_contabilizacion;
            $ordEspPay->orden_bloqueada = FALSE;
            $ordEspPay->autorizacion_pay = FALSE;
            $ordEspPay->fecha_autorizacion_pay = NULL;
            $ordEspPay->tentativa_pago = NULL;
            $ordEspPay->orden_terminada_bool = FALSE;
            $ordEspPay->orden_terminada_fecha = NULL;
            $ordEspPay->status_ordenPago = TRUE;  //cifrado
            $ordEspPay->empresa = $vEmp->id; //cifrado
            $ordEspPay->comprador = $vEmp->userr; //cifrado
            $insertOrder = $ordEspPay->save();
          }

          DB::commit();

          $mensaje_salida = "Las ordenes de dispersion para la nómina con el folio $folio_interior han sido registradas";
          return response()->json([
            'status'  => 'success',
            'code'    => 200,
            'message' => $mensaje_salida
          ]);
        } catch (\Exception $e) {
          DB::rollBack();
          return response()->json([
            'status'  => 'error',
            'code'    => 500,
            'message' => 'Error interno al procesar la actualización: ' . $e->getMessage()
          ], 500);
        }
      }
    }
    return response()->json($dataMensaje, $dataMensaje['code']);
  }

  public function nominaDesgloseDispersion(Request $request){
    $empresa = $request->get('malchut_ctx')->malchut_hotam;
    $usuario = $request->get('user_auth')->keter_davidic;

    if (!$empresa) {
      return response()->json(['status' => 'error','message' => 'Usuario no autenticado, debe seleccionar una empresa'], 428);
    }

    if (!$usuario) {
      return response()->json(['status' => 'error','message' => 'Usuario no autenticado'], 401);
    }

    $validate = \Validator::make($request->all(),[
      'token_nominas_periodos' => 'required|string'
    ]);

    if ($validate->fails()) {
			$dataMensaje = array(
				'status' => 'error',
				'code' => 200,
				'message' => 'El rango de fechas es inválido',
				'errors' => $validate->errors()
			);
    } else {
      $token_nominas_periodos = $request->input('token_nominas_periodos');
      $detalleNominaLista = array();
      
      $queryNominaDesglose = NominasModelo::join("main_empresas AS emp", "vhum_nominas_main.nomina_empresa", "=", "emp.id")
      ->join("main_empresa_usuario AS empuser", "emp.id", "=", "empuser.empresa")
      ->join("teci_usuarios_catalogo AS users", "empuser.usuario", "=", "users.id")
      ->where([
        'vhum_nominas_main.nomina_status' => TRUE,
        'vhum_nominas_main.token_nominas_periodos' => $token_nominas_periodos,
        'emp.empresa_token' => $empresa,
        'users.usuario_token' => $usuario,
      ])->get();

      if ($queryNominaDesglose->isEmpty()) {
        $dataMensaje = array(
          'code' => 200,
          'status' => 'error',
          'message' => 'No se encontraron nóminas registradas'
        );
      } else {
        $JwtAuth = new \App\Helpers\JwtAuth();

        foreach ($queryNominaDesglose as $vNom) {
          $queryNominaEfectOrdPago = DB::table("fnzs_pagos_pago AS pay")
          ->join("fnzs_pagos_pago_ordenes_vinculadas AS vinc", "pay.id", "=","vinc.pago_realizado")
          ->join("fnzs_pagos_orden AS order", "vinc.orden_pago_vinculada", "=", "order.id")
          ->join("vhum_nominas_main AS nmain", "order.nomina_main", "=", "nmain.id")
          ->whereNull("order.nomina_en_especie")
          ->where('nmain.token_nominas_periodos',$vNom->token_nominas_periodos)
          ->select('order.token_ordenPago', 'order.folio_ordenPago')
          ->first();
          
          $detalleNominaQuery = DB::table("vhum_nominas_recibos AS recibos")
          ->join("vhum_empleados_catalogo AS nomi_trab", "recibos.trabajador", "=", "nomi_trab.id")
          ->join("sos_personas AS people", "nomi_trab.empleado_name", "=", "people.id")
          ->join("teci_bancos AS bank", "nomi_trab.trabcuentabanc_banco", "=", "bank.id")
          ->join("vhum_nominas_main AS nomi", "recibos.nomina_main", "=", "nomi.id")
          ->join("vhum_centros_de_trabajo_catalogo AS c_trab", "recibos.nomina_registro_patronal", "c_trab.id")
          ->where('nomi.token_nominas_periodos',$vNom->token_nominas_periodos)
          ->get();
          $contador = 1;
          foreach ($detalleNominaQuery as $vNomRec) {
            $folio_empleado = 'TRAB-'.$JwtAuth->generarFolio($vNomRec->folio_pers).(!is_null($vNomRec->post_folio_pers) ? '-'.$vNomRec->post_folio_pers : '');
            $trabajador_name_paterno = ucwords($JwtAuth->desencriptar($vNomRec->paterno));
            $trabajador_name_materno = ucwords($JwtAuth->desencriptar($vNomRec->materno));
            $trabajador_name_nombre = ucwords($JwtAuth->desencriptar($vNomRec->nombre));
            $trabajador_nombre = "$trabajador_name_paterno $trabajador_name_materno $trabajador_name_nombre";
            $numero_de_seguridad_social = !is_null($vNomRec->numero_de_seguridad_social) && $vNomRec->numero_de_seguridad_social != '' ? $vNomRec->numero_de_seguridad_social : '';
            $rfc = !is_null($vNomRec->rfc) && $vNomRec->rfc != '' ? $JwtAuth->desencriptar($vNomRec->rfc) : '';
            $curp = !is_null($vNomRec->curp) && $vNomRec->curp != '' ? $JwtAuth->desencriptar($vNomRec->curp) : '';
            $fecha_alta_en_empresa = !is_null($vNomRec->fecha_alta_en_empresa) && $vNomRec->fecha_alta_en_empresa != '' ? gmdate('Y-m-d H:i:s', $vNomRec->fecha_alta_en_empresa) : '';
            $salario_tipo = !is_null($vNomRec->salario_tipo) && $vNomRec->salario_tipo != '' ? $vNomRec->salario_tipo : '';

            $cuenta_descifrada = '';
            $cuenta_descifrada_last_digitos = '';
            if (!is_null($vNomRec->trabcuentabanc_cuenta) && $vNomRec->trabcuentabanc_cuenta != '') {
              $cuenta_descifrada = $JwtAuth->decryptBankAccount($vNomRec->trabcuentabanc_cuenta);
              $cuenta_descifrada_substr = substr($JwtAuth->decryptBankAccount($vNomRec->trabcuentabanc_cuenta), -4);
              $cuenta_descifrada_last_digitos = "**** **** **** $cuenta_descifrada_substr";
            }
            
            $clabe_descifrada = '';
            $clabe_descifrada_last_digitos = '';
            if (!is_null($vNomRec->trabcuentabanc_clabe) && $vNomRec->trabcuentabanc_clabe != '') {
              $clabe_descifrada = $JwtAuth->decryptBankAccount($vNomRec->trabcuentabanc_clabe);
              $clabe_descifrada_substr = substr($JwtAuth->decryptBankAccount($vNomRec->trabcuentabanc_clabe), -4);
              $clabe_descifrada_last_digitos = "**** **** **** $clabe_descifrada_substr";
            }

            $nomina_moneda_name = $vNomRec->nomina_moneda;
            $nomina_moneda_decimales = $JwtAuth->getMonedaAPI($vNomRec->nomina_moneda);

            $detNomRow = array(
              "nomina_clave" => $contador,
              "token_nomina_recibo" => $vNomRec->token_nomina_recibo,
              //nomina_registro_patronal
              "centrotrab_uuid" => $vNomRec->centrotrab_uuid,
              "centrotrab_registro_patronal_imss" => $vNomRec->centrotrab_clave_registro_patronal_imss,
              
              //nomina_empleado_nombre
              "nomina_empleado_token" => $vNomRec->empleado_token,
              "nomina_empleado_folio" => $folio_empleado,
              "nomina_empleado_nombre" => $trabajador_nombre,
              //nomina_periodicidad
              "nomina_periodicidad" => $vNomRec->nomina_periodicidad,
              //nomina_periodo_inicio
              "nomina_periodo_pago" => date('d/m/Y',$vNomRec->nomina_periodo_fecha_inicio)." - ".date('d/m/Y',$vNomRec->nomina_periodo_fecha_fin),
              "nomina_periodo_fecha_inicio" => date('Y-m-d',$vNomRec->nomina_periodo_fecha_inicio),
              "nomina_periodo_fecha_fin" => date('Y-m-d',$vNomRec->nomina_periodo_fecha_fin),
              //nomina_moneda
              "nomina_moneda" => $vNomRec->nomina_moneda,
              //nomina_empleado_cbankBanco
              "nomina_empleado_cbankBancoToken" => $vNomRec->token_bancos,
              "nomina_empleado_cbankBancoNombre" => $vNomRec->clave." ".$vNomRec->nombre_comercial,
              "nomina_empleado_cbankCuenta" => $cuenta_descifrada,
              "nomina_empleado_cbankCuentaMin" => $cuenta_descifrada_last_digitos,
              "cuenta_view" => false,
              "nomina_empleado_cbankCuentaClabeInter" => $clabe_descifrada,
              "nomina_empleado_cbankCuentaClabeInterMin" => $clabe_descifrada_last_digitos,
              "clabe_inter_view" => false,
              //nomina_empleado_nss
              "nomina_empleado_nss" => $numero_de_seguridad_social,
              //nomina_empleado_rfc
              "nomina_empleado_rfc" => $rfc,
              //nomina_empleado_curp
              "nomina_empleado_curp" => $curp,
              //nomina_empleado_fecha_alta
              "nomina_empleado_fecha_alta" => $fecha_alta_en_empresa,
              //nomina_empleado_departamento
              "nomina_empleado_departamento" => !is_null($vNomRec->departamento) ? $JwtAuth->desencriptar($vNomRec->departamento) : '',
              //nomina_empleado_puesto
              "nomina_empleado_puesto" => !is_null($vNomRec->puesto) ? $JwtAuth->desencriptar($vNomRec->puesto) : '',
              //nomina_empleado_tipo_salario
              "nomina_empleado_tipo_salario" => $salario_tipo,
              //nomina_salario_diario
              "nomina_salario_diario" => number_format($vNomRec->salario_diario,$nomina_moneda_decimales,'.',''),
              "nomina_salario_diario_format" => "$".number_format($vNomRec->salario_diario,$nomina_moneda_decimales,'.',',')." $nomina_moneda_name",
              //nomina_salario_integrado
              "nomina_salario_integrado" => number_format($vNomRec->salario_integrado,$nomina_moneda_decimales,'.',''),
              "nomina_salario_integrado_format" => "$".number_format($vNomRec->salario_integrado,$nomina_moneda_decimales,'.',',')." $nomina_moneda_name",
              //nomina_dias_trabajados
              "nomina_dias_trabajados" => $vNomRec->dias_trabajados,
              //nomina_faltas
              "nomina_faltas" => intval($vNomRec->faltas),
              //nomina_sueldo
              "nomina_sueldo" => number_format($vNomRec->sueldo,$nomina_moneda_decimales,'.',''),
              "nomina_sueldo_format" => "$".number_format($vNomRec->sueldo,$nomina_moneda_decimales,'.',',')." $nomina_moneda_name",
              //nomina_horas_extras_dobles
              "nomina_horas_extras_dobles" => number_format($vNomRec->horas_extras_dobles,$nomina_moneda_decimales,'.',''),
              "nomina_horas_extras_dobles_format" => "$".number_format($vNomRec->horas_extras_dobles,$nomina_moneda_decimales,'.',',')." $nomina_moneda_name",
              //nomina_aguinaldo
              "nomina_aguinaldo" => number_format($vNomRec->aguinaldo,$nomina_moneda_decimales,'.',''),
              "nomina_aguinaldo_format" => "$".number_format($vNomRec->aguinaldo,$nomina_moneda_decimales,'.',',')." $nomina_moneda_name",
              //nomina_horas_extras_triples
              "nomina_horas_extras_triples" => number_format($vNomRec->horas_extras_triples,$nomina_moneda_decimales,'.',''),
              "nomina_horas_extras_triples_format" => "$".number_format($vNomRec->horas_extras_triples,$nomina_moneda_decimales,'.',',')." $nomina_moneda_name",
              //nomina_vacaciones
              "nomina_vacaciones" => number_format($vNomRec->vacaciones,$nomina_moneda_decimales,'.',''),
              "nomina_vacaciones_format" => "$".number_format($vNomRec->vacaciones,$nomina_moneda_decimales,'.',',')." $nomina_moneda_name",
              //nomina_prima_vacacional
              "nomina_prima_vacacional" => number_format($vNomRec->prima_vacacional,$nomina_moneda_decimales,'.',''),
              "nomina_prima_vacacional_format" => "$".number_format($vNomRec->prima_vacacional,$nomina_moneda_decimales,'.',',')." $nomina_moneda_name",
              //nomina_reparto_de_utilidades
              "nomina_reparto_de_utilidades" => number_format($vNomRec->reparto_de_utilidades,$nomina_moneda_decimales,'.',''),
              "nomina_reparto_de_utilidades_format" => "$".number_format($vNomRec->reparto_de_utilidades,$nomina_moneda_decimales,'.',',')." $nomina_moneda_name",
              //nomina_despensa
              "nomina_despensa" => number_format($vNomRec->despensa,$nomina_moneda_decimales,'.',''),
              "nomina_despensa_format" => "$".number_format($vNomRec->despensa,$nomina_moneda_decimales,'.',',')." $nomina_moneda_name",
              //nomina_premios_de_asistencia
              "nomina_premios_de_asistencia" => number_format($vNomRec->premios_de_asistencia,$nomina_moneda_decimales,'.',''),
              "nomina_premios_de_asistencia_format" => "$".number_format($vNomRec->premios_de_asistencia,$nomina_moneda_decimales,'.',',')." $nomina_moneda_name",
              //nomina_premios_de_puntualidad
              "nomina_premios_de_puntualidad" => number_format($vNomRec->premios_de_puntualidad,$nomina_moneda_decimales,'.',''),
              "nomina_premios_de_puntualidad_format" => "$".number_format($vNomRec->premios_de_puntualidad,$nomina_moneda_decimales,'.',',')." $nomina_moneda_name",
              //nomina_prima_dominical
              "nomina_prima_dominical" => number_format($vNomRec->prima_dominical,$nomina_moneda_decimales,'.',''),
              "nomina_prima_dominical_format" => "$".number_format($vNomRec->prima_dominical,$nomina_moneda_decimales,'.',',')." $nomina_moneda_name",
              //nomina_bno_extra_x_comision_otro_edo
              "nomina_bno_extra_x_comision_otro_edo" => number_format($vNomRec->bno_extra_x_comision_otro_edo,$nomina_moneda_decimales,'.',''),
              "nomina_bno_extra_x_comision_otro_edo_format" => "$".number_format($vNomRec->bno_extra_x_comision_otro_edo,$nomina_moneda_decimales,'.',',')." $nomina_moneda_name",
              //nomina_indemnizacion
              "nomina_indemnizacion" => number_format($vNomRec->indemnizacion,$nomina_moneda_decimales,'.',''),
              "nomina_indemnizacion_format" => "$".number_format($vNomRec->indemnizacion,$nomina_moneda_decimales,'.',',')." $nomina_moneda_name",
              //nomina_prima_de_antiguedad
              "nomina_prima_de_antiguedad" => number_format($vNomRec->prima_de_antiguedad,$nomina_moneda_decimales,'.',''),
              "nomina_prima_de_antiguedad_format" => "$".number_format($vNomRec->prima_de_antiguedad,$nomina_moneda_decimales,'.',',')." $nomina_moneda_name",
              //nomina_otras_percepciones
              "nomina_otras_percepciones" => number_format($vNomRec->otras_percepciones,$nomina_moneda_decimales,'.',''),
              "nomina_otras_percepciones_format" => "$".number_format($vNomRec->otras_percepciones,$nomina_moneda_decimales,'.',',')." $nomina_moneda_name",
              //nomina_otros_pagos
              "nomina_otros_pagos" => number_format($vNomRec->otros_pagos,$nomina_moneda_decimales,'.',''),
              "nomina_otros_pagos_format" => "$".number_format($vNomRec->otros_pagos,$nomina_moneda_decimales,'.',',')." $nomina_moneda_name",
              //nomina_total_percepciones
              "nomina_total_percepciones" => number_format($vNomRec->total_percepciones,$nomina_moneda_decimales,'.',''),
              "nomina_total_percepciones_format" => "$".number_format($vNomRec->total_percepciones,$nomina_moneda_decimales,'.',',')." $nomina_moneda_name",
              //nomina_isr_ajustado_por_subsidio
              "nomina_isr_ajustado_por_subsidio" => number_format($vNomRec->isr_ajustado_por_subsidio,$nomina_moneda_decimales,'.',''),
              "nomina_isr_ajustado_por_subsidio_format" => "$".number_format($vNomRec->isr_ajustado_por_subsidio,$nomina_moneda_decimales,'.',',')." $nomina_moneda_name",
              //nomina_total_isr
              "nomina_total_isr" => number_format($vNomRec->total_isr,$nomina_moneda_decimales,'.',''),
              "nomina_total_isr_format" => "$".number_format($vNomRec->total_isr,$nomina_moneda_decimales,'.',',')." $nomina_moneda_name",
              //nomina_total_imss
              "nomina_total_imss" => number_format($vNomRec->total_imss,$nomina_moneda_decimales,'.',''),
              "nomina_total_imss_format" => "$".number_format($vNomRec->total_imss,$nomina_moneda_decimales,'.',',')." $nomina_moneda_name",
              //nomina_credito_fonacot
              "nomina_credito_fonacot" => number_format($vNomRec->credito_fonacot,$nomina_moneda_decimales,'.',''),
              "nomina_credito_fonacot_format" => "$".number_format($vNomRec->credito_fonacot,$nomina_moneda_decimales,'.',',')." $nomina_moneda_name",
              //nomina_credito_infonavit
              "nomina_credito_infonavit" => number_format($vNomRec->credito_infonavit,$nomina_moneda_decimales,'.',''),
              "nomina_credito_infonavit_format" => "$".number_format($vNomRec->credito_infonavit,$nomina_moneda_decimales,'.',',')." $nomina_moneda_name",
              //nomina_subsidio_empleo
              "nomina_subsidio_empleo" => number_format($vNomRec->subsidio_empleo,$nomina_moneda_decimales,'.',''),
              "nomina_subsidio_empleo_format" => "$".number_format($vNomRec->subsidio_empleo,$nomina_moneda_decimales,'.',',')." $nomina_moneda_name",
              //nomina_subsidio_empleo_aplicado
              //"nomina_subsidio_empleo_aplicado" => number_format($vNomRec->subsidio_para_el_empleo_aplicado,$nomina_moneda_decimales,'.',''),
              //"nomina_subsidio_empleo_aplicado_format" => "$".number_format($vNomRec->subsidio_para_el_empleo_aplicado,$nomina_moneda_decimales,'.',',')." $nomina_moneda_name",
              //nomina_otras_deducciones
              "nomina_otras_deducciones" => number_format($vNomRec->otras_deducciones,$nomina_moneda_decimales,'.',''),
              "nomina_otras_deducciones_format" => "$".number_format($vNomRec->otras_deducciones,$nomina_moneda_decimales,'.',',')." $nomina_moneda_name",
              //nomina_total_deducciones
              "nomina_total_deducciones" => number_format($vNomRec->total_deducciones,$nomina_moneda_decimales,'.',''),
              "nomina_total_deducciones_format" => "$".number_format($vNomRec->total_deducciones,$nomina_moneda_decimales,'.',',')." $nomina_moneda_name",
              //nomina_total_efectivo
              "nomina_total_efectivo" => number_format($vNomRec->total_efectivo,$nomina_moneda_decimales,'.',''),
              "nomina_total_efectivo_format" => "$".number_format($vNomRec->total_efectivo,$nomina_moneda_decimales,'.',',')." $nomina_moneda_name",
              //nomina_total_en_especie
              "nomina_total_en_especie" => number_format($vNomRec->total_en_especie,$nomina_moneda_decimales,'.',''),
              "nomina_total_en_especie_format" => "$".number_format($vNomRec->total_en_especie,$nomina_moneda_decimales,'.',',')." $nomina_moneda_name",
              //nomina_neto_pagado
              "nomina_neto_pagado" => number_format($vNomRec->neto_pagado,$nomina_moneda_decimales,'.',''),
              "nomina_neto_pagado_format" => "$".number_format($vNomRec->neto_pagado,$nomina_moneda_decimales,'.',',')." $nomina_moneda_name",
              //nomina_horas_por_dia
              "nomina_horas_por_dia" => intval($vNomRec->horas_por_dia),
              //nomina_salario_por_hora
              "nomina_salario_por_hora" => number_format($vNomRec->salario_por_hora,$nomina_moneda_decimales,'.',''),
              "nomina_salario_por_hora_format" => "$".number_format($vNomRec->salario_por_hora,$nomina_moneda_decimales,'.',',')." $nomina_moneda_name",
              //nomina_dias_jornada
              "nomina_dias_jornada" => !is_null($vNomRec->nomina_jornada) && $vNomRec->nomina_jornada != '' ? $vNomRec->nomina_jornada : '',
              "nomina_habilita_carga_docs" => $queryNominaEfectOrdPago ? true : false,
              "nomina_factura_doc_xml" => !is_null($vNomRec->xml_url) ? $JwtAuth->desencriptar($vNomRec->xml_url) : null,
              "nomina_factura_doc_pdf" => !is_null($vNomRec->pdf_url) ? $JwtAuth->desencriptar($vNomRec->pdf_url) : null,
              "nomina_factura_xml" => null,
              "nomina_factura_pdf" => null,
              "nomina_valida_xml" => '',
              "xml_documento_errores" => '',
              "nomina_cfdi_comprobante" => [],
              "nomina_cfdi_emisor" => [],
              "nomina_cfdi_receptor" => [],
              "nomina_cfdi_conceptos" => [],
              "nomina_cfdi_complemento" => [],
              "nomina_cfdi_relacionados" => [],
              "nomina_cfdi_nomina" => []
            );
            $contador++;
            $detalleNominaLista[] = $detNomRow;
          }
				}

        $dataMensaje = array(
          'status' => 'success',
          'code' => 200,
          'desglose' => $detalleNominaLista
        );
      }
    }
    return response()->json($dataMensaje, $dataMensaje['code']);
  }

  public function nominaDesgloseCompleto(Request $request){
    $empresa = $request->get('malchut_ctx')->malchut_hotam;
    $usuario = $request->get('user_auth')->keter_davidic;

    if (!$empresa) {
      return response()->json(['status' => 'error','message' => 'Usuario no autenticado, debe seleccionar una empresa'], 428);
    }

    if (!$usuario) {
      return response()->json(['status' => 'error','message' => 'Usuario no autenticado'], 401);
    }

    $validate = \Validator::make($request->all(),[
      'token_nominas_periodos' => 'required|string'
    ]);

    if ($validate->fails()) {
			$dataMensaje = array(
				'status' => 'error',
				'code' => 200,
				'message' => 'El rango de fechas es inválido',
				'errors' => $validate->errors()
			);
    } else {
      $token_nominas_periodos = $request->input('token_nominas_periodos');
      
      $reporte_nomina = [];
      
      $queryNominaDesglose = NominasModelo::join("main_empresas AS emp", "vhum_nominas_main.nomina_empresa", "=", "emp.id")
      ->join("main_empresa_usuario AS empuser", "emp.id", "=", "empuser.empresa")
      ->join("teci_usuarios_catalogo AS users", "empuser.usuario", "=", "users.id")
      ->where([
        'vhum_nominas_main.nomina_status' => TRUE,
        'vhum_nominas_main.token_nominas_periodos' => $token_nominas_periodos,
        'emp.empresa_token' => $empresa,
        'users.usuario_token' => $usuario,
      ])->get();

      if ($queryNominaDesglose->isEmpty()) {
        $dataMensaje = array(
          'code' => 200,
          'status' => 'error',
          'message' => 'No se encontraron reportes de nómina registrados'
        );
      } else {
        $JwtAuth = new \App\Helpers\JwtAuth();
        foreach ($queryNominaDesglose as $vNom) {
          $queryNominaEfectOrdPago = DB::table("fnzs_pagos_pago AS pay")
          ->join("fnzs_pagos_pago_ordenes_vinculadas AS vinc", "pay.id", "=","vinc.pago_realizado")
          ->join("fnzs_pagos_orden AS order", "vinc.orden_pago_vinculada", "=", "order.id")
          ->join("vhum_nominas_main AS nmain", "order.nomina_main", "=", "nmain.id")
          ->whereNull("order.nomina_en_especie")
          ->where('nmain.token_nominas_periodos',$vNom->token_nominas_periodos)
          ->select('order.token_ordenPago', 'order.folio_ordenPago')
          ->first();
          
          $detalleNominaLista = [];
          $detalleNominaQuery = DB::table("vhum_nominas_recibos AS recibos")
          ->join("vhum_empleados_catalogo AS nomi_trab", "recibos.trabajador", "=", "nomi_trab.id")
          ->join("sos_personas AS people", "nomi_trab.empleado_name", "=", "people.id")
          ->join("teci_bancos AS bank", "nomi_trab.trabcuentabanc_banco", "=", "bank.id")
          ->join("vhum_nominas_main AS nomi", "recibos.nomina_main", "=", "nomi.id")
          ->join("vhum_centros_de_trabajo_catalogo AS c_trab", "recibos.nomina_registro_patronal", "c_trab.id")
          ->where('nomi.token_nominas_periodos',$vNom->token_nominas_periodos)
          ->get();
          $contador = 1;
          foreach ($detalleNominaQuery as $vNomRec) {
            $folio_empleado = 'TRAB-'.$JwtAuth->generarFolio($vNomRec->folio_pers).(!is_null($vNomRec->post_folio_pers) ? '-'.$vNomRec->post_folio_pers : '');
            $trabajador_name_paterno = ucwords($JwtAuth->desencriptar($vNomRec->paterno));
            $trabajador_name_materno = ucwords($JwtAuth->desencriptar($vNomRec->materno));
            $trabajador_name_nombre = ucwords($JwtAuth->desencriptar($vNomRec->nombre));
            $trabajador_nombre = "$trabajador_name_paterno $trabajador_name_materno $trabajador_name_nombre";
            $numero_de_seguridad_social = !is_null($vNomRec->numero_de_seguridad_social) && $vNomRec->numero_de_seguridad_social != '' ? $vNomRec->numero_de_seguridad_social : '';
            $rfc = !is_null($vNomRec->rfc) && $vNomRec->rfc != '' ? $JwtAuth->desencriptar($vNomRec->rfc) : '';
            $curp = !is_null($vNomRec->curp) && $vNomRec->curp != '' ? $JwtAuth->desencriptar($vNomRec->curp) : '';
            $fecha_alta_en_empresa = !is_null($vNomRec->fecha_alta_en_empresa) && $vNomRec->fecha_alta_en_empresa != '' ? $JwtAuth->mostrarUnixAFechaMexico($vNomRec->fecha_alta_en_empresa) : '';
            $salario_tipo = !is_null($vNomRec->salario_tipo) && $vNomRec->salario_tipo != '' ? $vNomRec->salario_tipo : '';

            $cuenta_descifrada = '';
            $cuenta_descifrada_last_digitos = '';
            if (!is_null($vNomRec->trabcuentabanc_cuenta) && $vNomRec->trabcuentabanc_cuenta != '') {
              $cuenta_descifrada = $JwtAuth->decryptBankAccount($vNomRec->trabcuentabanc_cuenta);
              $cuenta_descifrada_substr = substr($JwtAuth->decryptBankAccount($vNomRec->trabcuentabanc_cuenta), -4);
              $cuenta_descifrada_last_digitos = "**** **** **** $cuenta_descifrada_substr";
            }
            
            $clabe_descifrada = '';
            $clabe_descifrada_last_digitos = '';
            if (!is_null($vNomRec->trabcuentabanc_clabe) && $vNomRec->trabcuentabanc_clabe != '') {
              $clabe_descifrada = $JwtAuth->decryptBankAccount($vNomRec->trabcuentabanc_clabe);
              $clabe_descifrada_substr = substr($JwtAuth->decryptBankAccount($vNomRec->trabcuentabanc_clabe), -4);
              $clabe_descifrada_last_digitos = "**** **** **** $clabe_descifrada_substr";
            }

            $nomina_moneda_name = $vNomRec->nomina_moneda;
            $nomina_moneda_decimales = $JwtAuth->getMonedaAPI($vNomRec->nomina_moneda);

            $detalleNominaLista[] = [
              "nomina_clave" => $contador,
              "token_nomina_recibo" => $vNomRec->token_nomina_recibo,
              //nomina_registro_patronal
              "centrotrab_uuid" => $vNomRec->centrotrab_uuid,
              "centrotrab_registro_patronal_imss" => $vNomRec->centrotrab_clave_registro_patronal_imss,
              
              //nomina_empleado_nombre
              "nomina_empleado_token" => $vNomRec->empleado_token,
              "nomina_empleado_folio" => $folio_empleado,
              "nomina_empleado_nombre" => $trabajador_nombre,
              //nomina_periodicidad
              "nomina_periodicidad" => $vNomRec->nomina_periodicidad,
              //nomina_periodo_inicio
              "nomina_periodo_pago" => $JwtAuth->mostrarUnixAFechaMexico($vNomRec->nomina_periodo_fecha_inicio)." - ".$JwtAuth->mostrarUnixAFechaMexico($vNomRec->nomina_periodo_fecha_fin),
              "nomina_periodo_fecha_inicio" => $JwtAuth->mostrarUnixAFechaMexico($vNomRec->nomina_periodo_fecha_inicio),
              "nomina_periodo_fecha_fin" => $JwtAuth->mostrarUnixAFechaMexico($vNomRec->nomina_periodo_fecha_fin),
              //nomina_moneda
              "nomina_moneda" => $vNomRec->nomina_moneda,
              //nomina_empleado_cbankBanco
              "nomina_empleado_cbankBancoToken" => $vNomRec->token_bancos,
              "nomina_empleado_cbankBancoNombre" => $vNomRec->clave." ".$vNomRec->nombre_comercial,
              "nomina_empleado_cbankCuenta" => $cuenta_descifrada,
              "nomina_empleado_cbankCuentaMin" => $cuenta_descifrada_last_digitos,
              "cuenta_view" => false,
              "nomina_empleado_cbankCuentaClabeInter" => $clabe_descifrada,
              "nomina_empleado_cbankCuentaClabeInterMin" => $clabe_descifrada_last_digitos,
              "clabe_inter_view" => false,
              //nomina_empleado_nss
              "nomina_empleado_nss" => $numero_de_seguridad_social,
              //nomina_empleado_rfc
              "nomina_empleado_rfc" => $rfc,
              //nomina_empleado_curp
              "nomina_empleado_curp" => $curp,
              //nomina_empleado_fecha_alta
              "nomina_empleado_fecha_alta" => $fecha_alta_en_empresa,
              //nomina_empleado_departamento
              "nomina_empleado_departamento" => !is_null($vNomRec->departamento) ? $JwtAuth->desencriptar($vNomRec->departamento) : '',
              //nomina_empleado_puesto
              "nomina_empleado_puesto" => !is_null($vNomRec->puesto) ? $JwtAuth->desencriptar($vNomRec->puesto) : '',
              //nomina_empleado_tipo_salario
              "nomina_empleado_tipo_salario" => $salario_tipo,
              //nomina_salario_diario
              "nomina_salario_diario" => number_format($vNomRec->salario_diario,$nomina_moneda_decimales,'.',''),
              "nomina_salario_diario_format" => "$".number_format($vNomRec->salario_diario,$nomina_moneda_decimales,'.',',')." $nomina_moneda_name",
              //nomina_salario_integrado
              "nomina_salario_integrado" => number_format($vNomRec->salario_integrado,$nomina_moneda_decimales,'.',''),
              "nomina_salario_integrado_format" => "$".number_format($vNomRec->salario_integrado,$nomina_moneda_decimales,'.',',')." $nomina_moneda_name",
              //nomina_dias_trabajados
              "nomina_dias_trabajados" => $vNomRec->dias_trabajados,
              //nomina_faltas
              "nomina_faltas" => intval($vNomRec->faltas),
              //nomina_sueldo
              "nomina_sueldo" => number_format($vNomRec->sueldo,$nomina_moneda_decimales,'.',''),
              "nomina_sueldo_format" => "$".number_format($vNomRec->sueldo,$nomina_moneda_decimales,'.',',')." $nomina_moneda_name",
              //nomina_horas_extras_dobles
              "nomina_horas_extras_dobles" => number_format($vNomRec->horas_extras_dobles,$nomina_moneda_decimales,'.',''),
              "nomina_horas_extras_dobles_format" => "$".number_format($vNomRec->horas_extras_dobles,$nomina_moneda_decimales,'.',',')." $nomina_moneda_name",
              //nomina_aguinaldo
              "nomina_aguinaldo" => number_format($vNomRec->aguinaldo,$nomina_moneda_decimales,'.',''),
              "nomina_aguinaldo_format" => "$".number_format($vNomRec->aguinaldo,$nomina_moneda_decimales,'.',',')." $nomina_moneda_name",
              //nomina_horas_extras_triples
              "nomina_horas_extras_triples" => number_format($vNomRec->horas_extras_triples,$nomina_moneda_decimales,'.',''),
              "nomina_horas_extras_triples_format" => "$".number_format($vNomRec->horas_extras_triples,$nomina_moneda_decimales,'.',',')." $nomina_moneda_name",
              //nomina_vacaciones
              "nomina_vacaciones" => number_format($vNomRec->vacaciones,$nomina_moneda_decimales,'.',''),
              "nomina_vacaciones_format" => "$".number_format($vNomRec->vacaciones,$nomina_moneda_decimales,'.',',')." $nomina_moneda_name",
              //nomina_prima_vacacional
              "nomina_prima_vacacional" => number_format($vNomRec->prima_vacacional,$nomina_moneda_decimales,'.',''),
              "nomina_prima_vacacional_format" => "$".number_format($vNomRec->prima_vacacional,$nomina_moneda_decimales,'.',',')." $nomina_moneda_name",
              //nomina_reparto_de_utilidades
              "nomina_reparto_de_utilidades" => number_format($vNomRec->reparto_de_utilidades,$nomina_moneda_decimales,'.',''),
              "nomina_reparto_de_utilidades_format" => "$".number_format($vNomRec->reparto_de_utilidades,$nomina_moneda_decimales,'.',',')." $nomina_moneda_name",
              //nomina_despensa
              "nomina_despensa" => number_format($vNomRec->despensa,$nomina_moneda_decimales,'.',''),
              "nomina_despensa_format" => "$".number_format($vNomRec->despensa,$nomina_moneda_decimales,'.',',')." $nomina_moneda_name",
              //nomina_premios_de_asistencia
              "nomina_premios_de_asistencia" => number_format($vNomRec->premios_de_asistencia,$nomina_moneda_decimales,'.',''),
              "nomina_premios_de_asistencia_format" => "$".number_format($vNomRec->premios_de_asistencia,$nomina_moneda_decimales,'.',',')." $nomina_moneda_name",
              //nomina_premios_de_puntualidad
              "nomina_premios_de_puntualidad" => number_format($vNomRec->premios_de_puntualidad,$nomina_moneda_decimales,'.',''),
              "nomina_premios_de_puntualidad_format" => "$".number_format($vNomRec->premios_de_puntualidad,$nomina_moneda_decimales,'.',',')." $nomina_moneda_name",
              //nomina_prima_dominical
              "nomina_prima_dominical" => number_format($vNomRec->prima_dominical,$nomina_moneda_decimales,'.',''),
              "nomina_prima_dominical_format" => "$".number_format($vNomRec->prima_dominical,$nomina_moneda_decimales,'.',',')." $nomina_moneda_name",
              //nomina_bno_extra_x_comision_otro_edo
              "nomina_bno_extra_x_comision_otro_edo" => number_format($vNomRec->bno_extra_x_comision_otro_edo,$nomina_moneda_decimales,'.',''),
              "nomina_bno_extra_x_comision_otro_edo_format" => "$".number_format($vNomRec->bno_extra_x_comision_otro_edo,$nomina_moneda_decimales,'.',',')." $nomina_moneda_name",
              //nomina_indemnizacion
              "nomina_indemnizacion" => number_format($vNomRec->indemnizacion,$nomina_moneda_decimales,'.',''),
              "nomina_indemnizacion_format" => "$".number_format($vNomRec->indemnizacion,$nomina_moneda_decimales,'.',',')." $nomina_moneda_name",
              //nomina_prima_de_antiguedad
              "nomina_prima_de_antiguedad" => number_format($vNomRec->prima_de_antiguedad,$nomina_moneda_decimales,'.',''),
              "nomina_prima_de_antiguedad_format" => "$".number_format($vNomRec->prima_de_antiguedad,$nomina_moneda_decimales,'.',',')." $nomina_moneda_name",
              //nomina_otras_percepciones
              "nomina_otras_percepciones" => number_format($vNomRec->otras_percepciones,$nomina_moneda_decimales,'.',''),
              "nomina_otras_percepciones_format" => "$".number_format($vNomRec->otras_percepciones,$nomina_moneda_decimales,'.',',')." $nomina_moneda_name",
              //nomina_otros_pagos
              "nomina_otros_pagos" => number_format($vNomRec->otros_pagos,$nomina_moneda_decimales,'.',''),
              "nomina_otros_pagos_format" => "$".number_format($vNomRec->otros_pagos,$nomina_moneda_decimales,'.',',')." $nomina_moneda_name",
              //nomina_total_percepciones
              "nomina_total_percepciones" => number_format($vNomRec->total_percepciones,$nomina_moneda_decimales,'.',''),
              "nomina_total_percepciones_format" => "$".number_format($vNomRec->total_percepciones,$nomina_moneda_decimales,'.',',')." $nomina_moneda_name",
              //nomina_isr_ajustado_por_subsidio
              "nomina_isr_ajustado_por_subsidio" => number_format($vNomRec->isr_ajustado_por_subsidio,$nomina_moneda_decimales,'.',''),
              "nomina_isr_ajustado_por_subsidio_format" => "$".number_format($vNomRec->isr_ajustado_por_subsidio,$nomina_moneda_decimales,'.',',')." $nomina_moneda_name",
              //nomina_total_isr
              "nomina_total_isr" => number_format($vNomRec->total_isr,$nomina_moneda_decimales,'.',''),
              "nomina_total_isr_format" => "$".number_format($vNomRec->total_isr,$nomina_moneda_decimales,'.',',')." $nomina_moneda_name",
              //nomina_total_imss
              "nomina_total_imss" => number_format($vNomRec->total_imss,$nomina_moneda_decimales,'.',''),
              "nomina_total_imss_format" => "$".number_format($vNomRec->total_imss,$nomina_moneda_decimales,'.',',')." $nomina_moneda_name",
              //nomina_credito_fonacot
              "nomina_credito_fonacot" => number_format($vNomRec->credito_fonacot,$nomina_moneda_decimales,'.',''),
              "nomina_credito_fonacot_format" => "$".number_format($vNomRec->credito_fonacot,$nomina_moneda_decimales,'.',',')." $nomina_moneda_name",
              //nomina_credito_infonavit
              "nomina_credito_infonavit" => number_format($vNomRec->credito_infonavit,$nomina_moneda_decimales,'.',''),
              "nomina_credito_infonavit_format" => "$".number_format($vNomRec->credito_infonavit,$nomina_moneda_decimales,'.',',')." $nomina_moneda_name",
              //nomina_subsidio_empleo
              "nomina_subsidio_empleo" => number_format($vNomRec->subsidio_empleo,$nomina_moneda_decimales,'.',''),
              "nomina_subsidio_empleo_format" => "$".number_format($vNomRec->subsidio_empleo,$nomina_moneda_decimales,'.',',')." $nomina_moneda_name",
              //nomina_subsidio_empleo_aplicado
              //"nomina_subsidio_empleo_aplicado" => number_format($vNomRec->subsidio_para_el_empleo_aplicado,$nomina_moneda_decimales,'.',''),
              //"nomina_subsidio_empleo_aplicado_format" => "$".number_format($vNomRec->subsidio_para_el_empleo_aplicado,$nomina_moneda_decimales,'.',',')." $nomina_moneda_name",
              //nomina_otras_deducciones
              "nomina_otras_deducciones" => number_format($vNomRec->otras_deducciones,$nomina_moneda_decimales,'.',''),
              "nomina_otras_deducciones_format" => "$".number_format($vNomRec->otras_deducciones,$nomina_moneda_decimales,'.',',')." $nomina_moneda_name",
              //nomina_total_deducciones
              "nomina_total_deducciones" => number_format($vNomRec->total_deducciones,$nomina_moneda_decimales,'.',''),
              "nomina_total_deducciones_format" => "$".number_format($vNomRec->total_deducciones,$nomina_moneda_decimales,'.',',')." $nomina_moneda_name",
              //nomina_total_efectivo
              "nomina_total_efectivo" => number_format($vNomRec->total_efectivo,$nomina_moneda_decimales,'.',''),
              "nomina_total_efectivo_format" => "$".number_format($vNomRec->total_efectivo,$nomina_moneda_decimales,'.',',')." $nomina_moneda_name",
              //nomina_total_en_especie
              "nomina_total_en_especie" => number_format($vNomRec->total_en_especie,$nomina_moneda_decimales,'.',''),
              "nomina_total_en_especie_format" => "$".number_format($vNomRec->total_en_especie,$nomina_moneda_decimales,'.',',')." $nomina_moneda_name",
              //nomina_neto_pagado
              "nomina_neto_pagado" => number_format($vNomRec->neto_pagado,$nomina_moneda_decimales,'.',''),
              "nomina_neto_pagado_format" => "$".number_format($vNomRec->neto_pagado,$nomina_moneda_decimales,'.',',')." $nomina_moneda_name",
              //nomina_horas_por_dia
              "nomina_horas_por_dia" => intval($vNomRec->horas_por_dia),
              //nomina_salario_por_hora
              "nomina_salario_por_hora" => number_format($vNomRec->salario_por_hora,$nomina_moneda_decimales,'.',''),
              "nomina_salario_por_hora_format" => "$".number_format($vNomRec->salario_por_hora,$nomina_moneda_decimales,'.',',')." $nomina_moneda_name",
              //nomina_dias_jornada
              "nomina_dias_jornada" => !is_null($vNomRec->nomina_jornada) && $vNomRec->nomina_jornada != '' ? $vNomRec->nomina_jornada : '',
              "nomina_habilita_carga_docs" => $queryNominaEfectOrdPago ? true : false,
              "nomina_factura_doc_xml" => !is_null($vNomRec->xml_url) ? $JwtAuth->desencriptar($vNomRec->xml_url) : null,
              "nomina_factura_doc_pdf" => !is_null($vNomRec->pdf_url) ? $JwtAuth->desencriptar($vNomRec->pdf_url) : null,
              "nomina_factura_xml" => null,
              "nomina_factura_pdf" => null,
              "nomina_valida_xml" => '',
              
              "nomina_cfdi_comprobante" => [],
              "nomina_cfdi_emisor" => [],
              "nomina_cfdi_receptor" => [],
              "nomina_cfdi_conceptos" => [],
              "nomina_cfdi_complemento" => [],
              "nomina_cfdi_nomina" => []
            ];
            $contador++;
          }

          $totales_nomina_reporte_efectivo = DB::table("vhum_nominas_recibos AS nrec")
          ->join("vhum_nominas_main AS nmain", "nrec.nomina_main", "nmain.id")
          ->where('nmain.token_nominas_periodos',$vNom->token_nominas_periodos)
          ->sum('nrec.total_efectivo');

          $moneda_nomina_recibos = DB::table("vhum_nominas_recibos AS nrec")
          ->join("vhum_nominas_main AS nmain", "nrec.nomina_main", "nmain.id")
          ->where('nmain.token_nominas_periodos',$vNom->token_nominas_periodos)
          ->value('nrec.nomina_moneda');

          $totales_nomina_pago_efectivo = DB::table("fnzs_pagos_pago AS pay")
          ->join("fnzs_pagos_pago_ordenes_vinculadas AS vinc", "pay.id", "=","vinc.pago_realizado")
          ->join("fnzs_pagos_orden AS order", "vinc.orden_pago_vinculada", "=", "order.id")
          ->join("vhum_nominas_main AS nmain", "order.nomina_main", "=", "nmain.id")
          ->whereNull("order.nomina_en_especie")
          ->where('nmain.token_nominas_periodos',$vNom->token_nominas_periodos)
          ->sum('pay.monto_pago');

					$totales_nomina_saldo_efectivo = $totales_nomina_reporte_efectivo - $totales_nomina_pago_efectivo;

          $totales_nomina_reporte_especie = DB::table("vhum_nominas_recibos AS nrec")
          ->join("vhum_nominas_main AS nmain", "nrec.nomina_main", "nmain.id")
          ->where('nmain.token_nominas_periodos',$vNom->token_nominas_periodos)
          ->sum('nrec.total_en_especie');

          $totales_nomina_pago_especie = DB::table("fnzs_pagos_pago AS pay")
          ->join("fnzs_pagos_pago_ordenes_vinculadas AS vinc", "pay.id", "=","vinc.pago_realizado")
          ->join("fnzs_pagos_orden AS order", "vinc.orden_pago_vinculada", "=", "order.id")
          ->join("vhum_nominas_main AS nmain", "order.nomina_main", "=", "nmain.id")
          ->whereNotNull("order.nomina_en_especie")
          ->where('nmain.token_nominas_periodos',$vNom->token_nominas_periodos)
          ->sum('pay.monto_pago');

          $totales_nomina_saldo_especie = $totales_nomina_reporte_especie - $totales_nomina_pago_especie;

          $queryNominaPago = DB::table("fnzs_pagos_pago AS pay")
          ->join("fnzs_pagos_pago_ordenes_vinculadas AS vinc", "pay.id", "=","vinc.pago_realizado")
          ->join("fnzs_pagos_orden AS order", "vinc.orden_pago_vinculada", "=", "order.id")
          ->join("vhum_nominas_main AS nmain", "order.nomina_main", "=", "nmain.id")
          ->whereNull("order.nomina_en_especie")
          ->where('nmain.token_nominas_periodos',$vNom->token_nominas_periodos)
          ->count();

          $reporte_nomina[] = [
            'token_nominas_periodos' => $vNom->token_nominas_periodos,
            'folio_interior' => 'NOM-EF-'.$JwtAuth->generarFolio($vNom->nomina_folio_interior).(!is_null($vNom->nomina_subfolio) ? '-'.$vNom->nomina_subfolio : ''),
            'nomina_numero' => $vNom->nomina_numero,
            //'nomina_moneda' => $vNom->nomina_moneda,
            'nomina_fecha_contabilizacion' => $JwtAuth->mostrarUnixAFechaMexico($vNom->nomina_fecha_contabilizacion),
            //'centrotrab_uuid' => $vNomina->centrotrab_uuid,
            //'centrotrab_registro_patronal_imss' => $vNomina->centrotrab_clave_registro_patronal_imss,
            //'nomina_periodo_pago' => $JwtAuth->mostrarUnixAFechaMexico($vNomina->nomina_periodo_fecha_inicio)." - ".$JwtAuth->mostrarUnixAFechaMexico($vNomina->nomina_periodo_fecha_fin),
            //'nomina_periodicidad' => $vNomina->nomina_periodicidad,
            //efectivo
            'nomina_reporte_efectivo' => "$".number_format($totales_nomina_reporte_efectivo,$JwtAuth->getMonedaAPI($moneda_nomina_recibos),'.', ',')." $moneda_nomina_recibos",
            'nomina_pago_efectivo' => "$".number_format($totales_nomina_pago_efectivo,$JwtAuth->getMonedaAPI($moneda_nomina_recibos),'.', ',')." $moneda_nomina_recibos",
            'nomina_saldo_efectivo' => "$".number_format($totales_nomina_saldo_efectivo,$JwtAuth->getMonedaAPI($moneda_nomina_recibos),'.', ',')." $moneda_nomina_recibos",
            //especie
            'nomina_reporte_especie' => "$".number_format($totales_nomina_reporte_especie,$JwtAuth->getMonedaAPI($moneda_nomina_recibos),'.', ',')." $moneda_nomina_recibos",
            'nomina_pago_especie' => "$".number_format($totales_nomina_pago_especie,$JwtAuth->getMonedaAPI($moneda_nomina_recibos),'.', ',')." $moneda_nomina_recibos",
            'nomina_saldo_especie' => "$".number_format($totales_nomina_saldo_especie,$JwtAuth->getMonedaAPI($moneda_nomina_recibos),'.', ',')." $moneda_nomina_recibos",
            'vinculacion_a_pagos' => $queryNominaPago > 0 ? true : false,
            "desglose_completo" => $detalleNominaLista
          ];
				}

        $dataMensaje = array(
          'status' => 'success',
          'code' => 200,
          'reporte_nomina' => $reporte_nomina
        );
      }
    }
    return response()->json($dataMensaje, $dataMensaje['code']);
  }

  public function nominaEspecieDesgloseCompleto(Request $request){
    $empresa = $request->get('malchut_ctx')->malchut_hotam;
    $usuario = $request->get('user_auth')->keter_davidic;

    if (!$empresa) {
      return response()->json(['status' => 'error','message' => 'Usuario no autenticado, debe seleccionar una empresa'], 428);
    }

    if (!$usuario) {
      return response()->json(['status' => 'error','message' => 'Usuario no autenticado'], 401);
    }

    $validate = \Validator::make($request->all(),[
      'token_nominas_especie' => 'required|string'
    ]);

    if ($validate->fails()) {
			$dataMensaje = array(
				'status' => 'error',
				'code' => 200,
				'message' => 'El rango de fechas es inválido',
				'errors' => $validate->errors()
			);
    } else {
      $token_nominas_especie = $request->input('token_nominas_especie');
      
      $reporte_nomina = [];
      
      $queryNominaDesglose = DB::table("vhum_nominas_especie AS espnom")
      //->join("vhum_nominas_main AS nmain", "espnom.nomina_main", "=", "emp.id")
      ->join("main_empresas AS emp", "espnom.nomina_esp_empresa", "=", "emp.id")
      ->join("main_empresa_usuario AS empuser", "emp.id", "=", "empuser.empresa")
      ->join("teci_usuarios_catalogo AS users", "empuser.usuario", "=", "users.id")
      ->where([
        //'espnom.nomina_status' => TRUE,
        'espnom.token_nominas_especie' => $token_nominas_especie,
        'emp.empresa_token' => $empresa,
        'users.usuario_token' => $usuario,
      ])
      ->select(
        "espnom.id AS id_esp",
        "espnom.nomina_main AS nomina_raiz",
        "espnom.*"
      )
      ->get();

      if ($queryNominaDesglose->isEmpty()) {
        $dataMensaje = array(
          'code' => 200,
          'status' => 'error',
          'message' => 'No se encontraron reportes de nómina registrados'
        );
      } else {
        $JwtAuth = new \App\Helpers\JwtAuth();
        foreach ($queryNominaDesglose as $vNom) {
          $queryNominaEspecieOrdPago = DB::table("fnzs_pagos_pago AS pay")
          ->join("fnzs_pagos_pago_ordenes_vinculadas AS vinc", "pay.id", "=","vinc.pago_realizado")
          ->join("fnzs_pagos_orden AS order", "vinc.orden_pago_vinculada", "=", "order.id")
          ->where('order.nomina_en_especie',$vNom->id_esp)
          ->select('order.token_ordenPago', 'order.folio_ordenPago')
          ->first();
          
          $detalleNominaLista = [];
          $detalleNominaQuery = DB::table("vhum_nominas_recibos AS recibos")
          ->join("vhum_empleados_catalogo AS nomi_trab", "recibos.trabajador", "=", "nomi_trab.id")
          ->join("sos_personas AS people", "nomi_trab.empleado_name", "=", "people.id")
          ->join("teci_bancos AS bank", "nomi_trab.trabcuentabanc_banco", "=", "bank.id")
          ->join("vhum_centros_de_trabajo_catalogo AS c_trab", "recibos.nomina_registro_patronal", "c_trab.id")
          ->join("vhum_nominas_main AS nomi", "recibos.nomina_main", "=", "nomi.id")
          ->join("vhum_nominas_especie AS espnom", "nomi.id", "=", "espnom.nomina_main")
          ->where('espnom.id',$vNom->id_esp)
          ->get();

          $contador = 1;
          foreach ($detalleNominaQuery as $vNomRec) {
            $folio_empleado = 'TRAB-'.$JwtAuth->generarFolio($vNomRec->folio_pers).(!is_null($vNomRec->post_folio_pers) ? '-'.$vNomRec->post_folio_pers : '');
            $trabajador_name_paterno = ucwords($JwtAuth->desencriptar($vNomRec->paterno));
            $trabajador_name_materno = ucwords($JwtAuth->desencriptar($vNomRec->materno));
            $trabajador_name_nombre = ucwords($JwtAuth->desencriptar($vNomRec->nombre));
            $trabajador_nombre = "$trabajador_name_paterno $trabajador_name_materno $trabajador_name_nombre";
            $numero_de_seguridad_social = !is_null($vNomRec->numero_de_seguridad_social) && $vNomRec->numero_de_seguridad_social != '' ? $vNomRec->numero_de_seguridad_social : '';
            $rfc = !is_null($vNomRec->rfc) && $vNomRec->rfc != '' ? $JwtAuth->desencriptar($vNomRec->rfc) : '';
            $curp = !is_null($vNomRec->curp) && $vNomRec->curp != '' ? $JwtAuth->desencriptar($vNomRec->curp) : '';
            $fecha_alta_en_empresa = !is_null($vNomRec->fecha_alta_en_empresa) && $vNomRec->fecha_alta_en_empresa != '' ? $JwtAuth->mostrarUnixAFechaMexico($vNomRec->fecha_alta_en_empresa) : '';
            $salario_tipo = !is_null($vNomRec->salario_tipo) && $vNomRec->salario_tipo != '' ? $vNomRec->salario_tipo : '';

            $cuenta_descifrada = '';
            $cuenta_descifrada_last_digitos = '';
            if (!is_null($vNomRec->trabcuentabanc_cuenta) && $vNomRec->trabcuentabanc_cuenta != '') {
              $cuenta_descifrada = $JwtAuth->decryptBankAccount($vNomRec->trabcuentabanc_cuenta);
              $cuenta_descifrada_substr = substr($JwtAuth->decryptBankAccount($vNomRec->trabcuentabanc_cuenta), -4);
              $cuenta_descifrada_last_digitos = "**** **** **** $cuenta_descifrada_substr";
            }
            
            $clabe_descifrada = '';
            $clabe_descifrada_last_digitos = '';
            if (!is_null($vNomRec->trabcuentabanc_clabe) && $vNomRec->trabcuentabanc_clabe != '') {
              $clabe_descifrada = $JwtAuth->decryptBankAccount($vNomRec->trabcuentabanc_clabe);
              $clabe_descifrada_substr = substr($JwtAuth->decryptBankAccount($vNomRec->trabcuentabanc_clabe), -4);
              $clabe_descifrada_last_digitos = "**** **** **** $clabe_descifrada_substr";
            }

            $nomina_moneda_name = $vNomRec->nomina_moneda;
            $nomina_moneda_decimales = $JwtAuth->getMonedaAPI($vNomRec->nomina_moneda);

            $detalleNominaLista[] = [
              "nomina_clave" => $contador,
              "token_nomina_recibo" => $vNomRec->token_nomina_recibo,
              //nomina_registro_patronal
              "centrotrab_uuid" => $vNomRec->centrotrab_uuid,
              "centrotrab_registro_patronal_imss" => $vNomRec->centrotrab_clave_registro_patronal_imss,
              
              //nomina_empleado_nombre
              "nomina_empleado_token" => $vNomRec->empleado_token,
              "nomina_empleado_folio" => $folio_empleado,
              "nomina_empleado_nombre" => $trabajador_nombre,
              //nomina_periodicidad
              "nomina_periodicidad" => $vNomRec->nomina_periodicidad,
              //nomina_periodo_inicio
              "nomina_periodo_pago" => $JwtAuth->mostrarUnixAFechaMexico($vNomRec->nomina_periodo_fecha_inicio)." - ".$JwtAuth->mostrarUnixAFechaMexico($vNomRec->nomina_periodo_fecha_fin),
              "nomina_periodo_fecha_inicio" => $JwtAuth->mostrarUnixAFechaMexico($vNomRec->nomina_periodo_fecha_inicio),
              "nomina_periodo_fecha_fin" => $JwtAuth->mostrarUnixAFechaMexico($vNomRec->nomina_periodo_fecha_fin),
              //nomina_moneda
              "nomina_moneda" => $vNomRec->nomina_moneda,
              //nomina_empleado_cbankBanco
              "nomina_empleado_cbankBancoToken" => $vNomRec->token_bancos,
              "nomina_empleado_cbankBancoNombre" => $vNomRec->clave." ".$vNomRec->nombre_comercial,
              "nomina_empleado_cbankCuenta" => $cuenta_descifrada,
              "nomina_empleado_cbankCuentaMin" => $cuenta_descifrada_last_digitos,
              "cuenta_view" => false,
              "nomina_empleado_cbankCuentaClabeInter" => $clabe_descifrada,
              "nomina_empleado_cbankCuentaClabeInterMin" => $clabe_descifrada_last_digitos,
              "clabe_inter_view" => false,
              //nomina_empleado_nss
              "nomina_empleado_nss" => $numero_de_seguridad_social,
              //nomina_empleado_rfc
              "nomina_empleado_rfc" => $rfc,
              //nomina_empleado_curp
              "nomina_empleado_curp" => $curp,
              //nomina_empleado_fecha_alta
              "nomina_empleado_fecha_alta" => $fecha_alta_en_empresa,
              //nomina_empleado_departamento
              "nomina_empleado_departamento" => !is_null($vNomRec->departamento) ? $JwtAuth->desencriptar($vNomRec->departamento) : '',
              //nomina_empleado_puesto
              "nomina_empleado_puesto" => !is_null($vNomRec->puesto) ? $JwtAuth->desencriptar($vNomRec->puesto) : '',
              //nomina_empleado_tipo_salario
              "nomina_empleado_tipo_salario" => $salario_tipo,
              //nomina_salario_diario
              "nomina_salario_diario" => number_format($vNomRec->salario_diario,$nomina_moneda_decimales,'.',''),
              "nomina_salario_diario_format" => "$".number_format($vNomRec->salario_diario,$nomina_moneda_decimales,'.',',')." $nomina_moneda_name",
              //nomina_salario_integrado
              "nomina_salario_integrado" => number_format($vNomRec->salario_integrado,$nomina_moneda_decimales,'.',''),
              "nomina_salario_integrado_format" => "$".number_format($vNomRec->salario_integrado,$nomina_moneda_decimales,'.',',')." $nomina_moneda_name",
              //nomina_dias_trabajados
              "nomina_dias_trabajados" => $vNomRec->dias_trabajados,
              //nomina_faltas
              "nomina_faltas" => intval($vNomRec->faltas),
              //nomina_sueldo
              "nomina_sueldo" => number_format($vNomRec->sueldo,$nomina_moneda_decimales,'.',''),
              "nomina_sueldo_format" => "$".number_format($vNomRec->sueldo,$nomina_moneda_decimales,'.',',')." $nomina_moneda_name",
              //nomina_horas_extras_dobles
              "nomina_horas_extras_dobles" => number_format($vNomRec->horas_extras_dobles,$nomina_moneda_decimales,'.',''),
              "nomina_horas_extras_dobles_format" => "$".number_format($vNomRec->horas_extras_dobles,$nomina_moneda_decimales,'.',',')." $nomina_moneda_name",
              //nomina_aguinaldo
              "nomina_aguinaldo" => number_format($vNomRec->aguinaldo,$nomina_moneda_decimales,'.',''),
              "nomina_aguinaldo_format" => "$".number_format($vNomRec->aguinaldo,$nomina_moneda_decimales,'.',',')." $nomina_moneda_name",
              //nomina_horas_extras_triples
              "nomina_horas_extras_triples" => number_format($vNomRec->horas_extras_triples,$nomina_moneda_decimales,'.',''),
              "nomina_horas_extras_triples_format" => "$".number_format($vNomRec->horas_extras_triples,$nomina_moneda_decimales,'.',',')." $nomina_moneda_name",
              //nomina_vacaciones
              "nomina_vacaciones" => number_format($vNomRec->vacaciones,$nomina_moneda_decimales,'.',''),
              "nomina_vacaciones_format" => "$".number_format($vNomRec->vacaciones,$nomina_moneda_decimales,'.',',')." $nomina_moneda_name",
              //nomina_prima_vacacional
              "nomina_prima_vacacional" => number_format($vNomRec->prima_vacacional,$nomina_moneda_decimales,'.',''),
              "nomina_prima_vacacional_format" => "$".number_format($vNomRec->prima_vacacional,$nomina_moneda_decimales,'.',',')." $nomina_moneda_name",
              //nomina_reparto_de_utilidades
              "nomina_reparto_de_utilidades" => number_format($vNomRec->reparto_de_utilidades,$nomina_moneda_decimales,'.',''),
              "nomina_reparto_de_utilidades_format" => "$".number_format($vNomRec->reparto_de_utilidades,$nomina_moneda_decimales,'.',',')." $nomina_moneda_name",
              //nomina_despensa
              "nomina_despensa" => number_format($vNomRec->despensa,$nomina_moneda_decimales,'.',''),
              "nomina_despensa_format" => "$".number_format($vNomRec->despensa,$nomina_moneda_decimales,'.',',')." $nomina_moneda_name",
              //nomina_premios_de_asistencia
              "nomina_premios_de_asistencia" => number_format($vNomRec->premios_de_asistencia,$nomina_moneda_decimales,'.',''),
              "nomina_premios_de_asistencia_format" => "$".number_format($vNomRec->premios_de_asistencia,$nomina_moneda_decimales,'.',',')." $nomina_moneda_name",
              //nomina_premios_de_puntualidad
              "nomina_premios_de_puntualidad" => number_format($vNomRec->premios_de_puntualidad,$nomina_moneda_decimales,'.',''),
              "nomina_premios_de_puntualidad_format" => "$".number_format($vNomRec->premios_de_puntualidad,$nomina_moneda_decimales,'.',',')." $nomina_moneda_name",
              //nomina_prima_dominical
              "nomina_prima_dominical" => number_format($vNomRec->prima_dominical,$nomina_moneda_decimales,'.',''),
              "nomina_prima_dominical_format" => "$".number_format($vNomRec->prima_dominical,$nomina_moneda_decimales,'.',',')." $nomina_moneda_name",
              //nomina_bno_extra_x_comision_otro_edo
              "nomina_bno_extra_x_comision_otro_edo" => number_format($vNomRec->bno_extra_x_comision_otro_edo,$nomina_moneda_decimales,'.',''),
              "nomina_bno_extra_x_comision_otro_edo_format" => "$".number_format($vNomRec->bno_extra_x_comision_otro_edo,$nomina_moneda_decimales,'.',',')." $nomina_moneda_name",
              //nomina_indemnizacion
              "nomina_indemnizacion" => number_format($vNomRec->indemnizacion,$nomina_moneda_decimales,'.',''),
              "nomina_indemnizacion_format" => "$".number_format($vNomRec->indemnizacion,$nomina_moneda_decimales,'.',',')." $nomina_moneda_name",
              //nomina_prima_de_antiguedad
              "nomina_prima_de_antiguedad" => number_format($vNomRec->prima_de_antiguedad,$nomina_moneda_decimales,'.',''),
              "nomina_prima_de_antiguedad_format" => "$".number_format($vNomRec->prima_de_antiguedad,$nomina_moneda_decimales,'.',',')." $nomina_moneda_name",
              //nomina_otras_percepciones
              "nomina_otras_percepciones" => number_format($vNomRec->otras_percepciones,$nomina_moneda_decimales,'.',''),
              "nomina_otras_percepciones_format" => "$".number_format($vNomRec->otras_percepciones,$nomina_moneda_decimales,'.',',')." $nomina_moneda_name",
              //nomina_otros_pagos
              "nomina_otros_pagos" => number_format($vNomRec->otros_pagos,$nomina_moneda_decimales,'.',''),
              "nomina_otros_pagos_format" => "$".number_format($vNomRec->otros_pagos,$nomina_moneda_decimales,'.',',')." $nomina_moneda_name",
              //nomina_total_percepciones
              "nomina_total_percepciones" => number_format($vNomRec->total_percepciones,$nomina_moneda_decimales,'.',''),
              "nomina_total_percepciones_format" => "$".number_format($vNomRec->total_percepciones,$nomina_moneda_decimales,'.',',')." $nomina_moneda_name",
              //nomina_isr_ajustado_por_subsidio
              "nomina_isr_ajustado_por_subsidio" => number_format($vNomRec->isr_ajustado_por_subsidio,$nomina_moneda_decimales,'.',''),
              "nomina_isr_ajustado_por_subsidio_format" => "$".number_format($vNomRec->isr_ajustado_por_subsidio,$nomina_moneda_decimales,'.',',')." $nomina_moneda_name",
              //nomina_total_isr
              "nomina_total_isr" => number_format($vNomRec->total_isr,$nomina_moneda_decimales,'.',''),
              "nomina_total_isr_format" => "$".number_format($vNomRec->total_isr,$nomina_moneda_decimales,'.',',')." $nomina_moneda_name",
              //nomina_total_imss
              "nomina_total_imss" => number_format($vNomRec->total_imss,$nomina_moneda_decimales,'.',''),
              "nomina_total_imss_format" => "$".number_format($vNomRec->total_imss,$nomina_moneda_decimales,'.',',')." $nomina_moneda_name",
              //nomina_credito_fonacot
              "nomina_credito_fonacot" => number_format($vNomRec->credito_fonacot,$nomina_moneda_decimales,'.',''),
              "nomina_credito_fonacot_format" => "$".number_format($vNomRec->credito_fonacot,$nomina_moneda_decimales,'.',',')." $nomina_moneda_name",
              //nomina_credito_infonavit
              "nomina_credito_infonavit" => number_format($vNomRec->credito_infonavit,$nomina_moneda_decimales,'.',''),
              "nomina_credito_infonavit_format" => "$".number_format($vNomRec->credito_infonavit,$nomina_moneda_decimales,'.',',')." $nomina_moneda_name",
              //nomina_subsidio_empleo
              "nomina_subsidio_empleo" => number_format($vNomRec->subsidio_empleo,$nomina_moneda_decimales,'.',''),
              "nomina_subsidio_empleo_format" => "$".number_format($vNomRec->subsidio_empleo,$nomina_moneda_decimales,'.',',')." $nomina_moneda_name",
              //nomina_subsidio_empleo_aplicado
              //"nomina_subsidio_empleo_aplicado" => number_format($vNomRec->subsidio_para_el_empleo_aplicado,$nomina_moneda_decimales,'.',''),
              //"nomina_subsidio_empleo_aplicado_format" => "$".number_format($vNomRec->subsidio_para_el_empleo_aplicado,$nomina_moneda_decimales,'.',',')." $nomina_moneda_name",
              //nomina_otras_deducciones
              "nomina_otras_deducciones" => number_format($vNomRec->otras_deducciones,$nomina_moneda_decimales,'.',''),
              "nomina_otras_deducciones_format" => "$".number_format($vNomRec->otras_deducciones,$nomina_moneda_decimales,'.',',')." $nomina_moneda_name",
              //nomina_total_deducciones
              "nomina_total_deducciones" => number_format($vNomRec->total_deducciones,$nomina_moneda_decimales,'.',''),
              "nomina_total_deducciones_format" => "$".number_format($vNomRec->total_deducciones,$nomina_moneda_decimales,'.',',')." $nomina_moneda_name",
              //nomina_total_efectivo
              "nomina_total_efectivo" => number_format($vNomRec->total_efectivo,$nomina_moneda_decimales,'.',''),
              "nomina_total_efectivo_format" => "$".number_format($vNomRec->total_efectivo,$nomina_moneda_decimales,'.',',')." $nomina_moneda_name",
              //nomina_total_en_especie
              "nomina_total_en_especie" => number_format($vNomRec->total_en_especie,$nomina_moneda_decimales,'.',''),
              "nomina_total_en_especie_format" => "$".number_format($vNomRec->total_en_especie,$nomina_moneda_decimales,'.',',')." $nomina_moneda_name",
              //nomina_neto_pagado
              "nomina_neto_pagado" => number_format($vNomRec->neto_pagado,$nomina_moneda_decimales,'.',''),
              "nomina_neto_pagado_format" => "$".number_format($vNomRec->neto_pagado,$nomina_moneda_decimales,'.',',')." $nomina_moneda_name",
              //nomina_horas_por_dia
              "nomina_horas_por_dia" => intval($vNomRec->horas_por_dia),
              //nomina_salario_por_hora
              "nomina_salario_por_hora" => number_format($vNomRec->salario_por_hora,$nomina_moneda_decimales,'.',''),
              "nomina_salario_por_hora_format" => "$".number_format($vNomRec->salario_por_hora,$nomina_moneda_decimales,'.',',')." $nomina_moneda_name",
              //nomina_dias_jornada
              "nomina_dias_jornada" => !is_null($vNomRec->nomina_jornada) && $vNomRec->nomina_jornada != '' ? $vNomRec->nomina_jornada : '',
              "nomina_factura_doc_xml" => !is_null($vNomRec->xml_url) ? $JwtAuth->desencriptar($vNomRec->xml_url) : null,
              "nomina_factura_doc_pdf" => !is_null($vNomRec->pdf_url) ? $JwtAuth->desencriptar($vNomRec->pdf_url) : null,
              "nomina_factura_xml" => null,
              "nomina_factura_pdf" => null,
              "nomina_valida_xml" => '',
              
              "nomina_cfdi_comprobante" => [],
              "nomina_cfdi_emisor" => [],
              "nomina_cfdi_receptor" => [],
              "nomina_cfdi_conceptos" => [],
              "nomina_cfdi_complemento" => [],
              "nomina_cfdi_nomina" => []
            ];
            $contador++;
          }

          $moneda_nomina_recibos = DB::table("vhum_nominas_especie_desglose AS desglo")
          ->where('desglo.nomina_especie',$vNom->id_esp)
          ->value('desglo.nomina_esp_moneda');

          $totales_nomina_reporte_especie = DB::table("vhum_nominas_especie_desglose AS desglo")
          ->where('desglo.nomina_especie',$vNom->id_esp)
          ->sum('desglo.total_en_especie');

          $totales_nomina_pago_especie = DB::table("fnzs_pagos_pago AS pay")
          ->join("fnzs_pagos_pago_ordenes_vinculadas AS vinc", "pay.id", "=","vinc.pago_realizado")
          ->join("fnzs_pagos_orden AS order", "vinc.orden_pago_vinculada", "=", "order.id")
          ->where('order.nomina_en_especie',$vNom->id_esp)
          ->sum('pay.monto_pago');

          $totales_nomina_saldo_especie = $totales_nomina_reporte_especie - $totales_nomina_pago_especie;

          $queryNominaPago = DB::table("fnzs_pagos_pago AS pay")
          ->join("fnzs_pagos_pago_ordenes_vinculadas AS vinc", "pay.id", "=","vinc.pago_realizado")
          ->join("fnzs_pagos_orden AS order", "vinc.orden_pago_vinculada", "=", "order.id")
          ->where('order.nomina_en_especie',$vNom->id_esp)
          ->count();

          $nomina_numero = DB::table("vhum_nominas_main")->where("id",$vNom->nomina_raiz)->value("nomina_numero");

          $reporte_nomina[] = array(
            'token_nominas_especie' => $vNom->token_nominas_especie,
            'folio_interior' => 'NOM-ES-'.$JwtAuth->generarFolio($vNom->nomina_esp_folio_interior).(!is_null($vNom->nomina_esp_subfolio) ? '-'.$vNom->nomina_esp_subfolio : ''),
            'nomina_numero' => $nomina_numero,
            //'nomina_moneda' => $vNom->nomina_moneda,
            'nomina_fecha_contabilizacion' => $JwtAuth->mostrarUnixAFechaMexico($vNom->nomina_esp_fecha_contabilizacion),
            //'centrotrab_uuid' => $vNomina->centrotrab_uuid,
            //'centrotrab_registro_patronal_imss' => $vNomina->centrotrab_clave_registro_patronal_imss,
            //'nomina_periodo_pago' => $JwtAuth->mostrarUnixAFechaMexico($vNomina->nomina_periodo_fecha_inicio)." - ".$JwtAuth->mostrarUnixAFechaMexico($vNomina->nomina_periodo_fecha_fin),
            //'nomina_periodicidad' => $vNomina->nomina_periodicidad,
            //especie
            'nomina_reporte_especie' => "$".number_format($totales_nomina_reporte_especie,$JwtAuth->getMonedaAPI($moneda_nomina_recibos),'.', ',')." $moneda_nomina_recibos",
            'nomina_pago_especie' => "$".number_format($totales_nomina_pago_especie,$JwtAuth->getMonedaAPI($moneda_nomina_recibos),'.', ',')." $moneda_nomina_recibos",
            'nomina_saldo_especie' => "$".number_format($totales_nomina_saldo_especie,$JwtAuth->getMonedaAPI($moneda_nomina_recibos),'.', ',')." $moneda_nomina_recibos",
            'vinculacion_a_pagos' => $queryNominaPago > 0 ? true : false,
            "desglose_completo" => $detalleNominaLista
          );
				}

        $dataMensaje = array(
          'status' => 'success',
          'code' => 200,
          'reporte_nomina' => $reporte_nomina
        );
      }
    }
    return response()->json($dataMensaje, $dataMensaje['code']);
  }

  public function nominaCargaCFDIS(Request $request){
    $empresa = $request->get('malchut_ctx')->malchut_hotam;
    $usuario = $request->get('user_auth')->keter_davidic;

    if (!$empresa) {
      return response()->json(['status' => 'error','message' => 'Usuario no autenticado, debe seleccionar una empresa'], 428);
    }

    if (!$usuario) {
      return response()->json(['status' => 'error','message' => 'Usuario no autenticado'], 401);
    }

    $validate = \Validator::make($request->all(),[
      'token_nominas_periodos' => 'required|string',
      'nomina_reportada' => 'required|array',
    ]);

    if ($validate->fails()) {
			$dataMensaje = array(
				'status' => 'error',
				'code' => 200,
				'message' => 'Datos de solicitud inválidos',
				'errors' => $validate->errors()
			);
    } else {
      $token_nominas_periodos = $request->input('token_nominas_periodos');
      $nomina_reportada = $request->input('nomina_reportada');

      $nominaDesglose = NominasModelo::join("main_empresas AS emp", "vhum_nominas_main.nomina_empresa", "=", "emp.id")
      ->join("main_empresa_usuario AS empuser", "emp.id", "=", "empuser.empresa")
      ->join("teci_usuarios_catalogo AS users", "empuser.usuario", "=", "users.id")
      ->where([
        'vhum_nominas_main.nomina_status' => TRUE,
        'vhum_nominas_main.token_nominas_periodos' => $token_nominas_periodos,
        'emp.empresa_token' => $empresa,
        'users.usuario_token' => $usuario,
      ])
      ->first();

      if (!$nominaDesglose) {
        $dataMensaje = array(
          'code' => 200,
          'status' => 'error',
          'message' => 'No se encontraron nóminas registradas'
        );
      } else {
        $JwtAuth = new \App\Helpers\JwtAuth();
        $empresa_id = DB::table('main_empresas')->where("empresa_token", $empresa)->value("id");
        
        $nomina_main = DB::table('vhum_nominas_main')->where("token_nominas_periodos", $nominaDesglose->token_nominas_periodos)->value("id");
        $folio_interior = 'NOM-EF-'.$JwtAuth->generarFolio($nominaDesglose->nomina_folio_interior).(!is_null($nominaDesglose->nomina_subfolio) ? '-'.$nominaDesglose->nomina_subfolio : '');
        $nomina_moneda_name = $nominaDesglose->nomina_moneda;
        $nomina_moneda_decimales = $JwtAuth->getMonedaAPI($nominaDesglose->nomina_moneda);
        //$count_nomina_reportada = 0;

        DB::beginTransaction();
        try {
          foreach ($nomina_reportada as $r_nomina => $rNomi) {
            $reciboData = DB::table('vhum_nominas_recibos')->where("token_nomina_recibo", $rNomi["token_nomina_recibo"])->first(['id', 'nomina_recibo_folio']);
            if (!$reciboData) continue;
            
            $nomina_recibo = $reciboData->id;
            $folio_nomina_recibo = $JwtAuth->generarFolio($reciboData->nomina_recibo_folio);

            $empleado_referenciado = DB::table('vhum_empleados_catalogo')->where("empleado_token", $rNomi["nomina_empleado_token"])->value("id");
            //$nomina_factura_xml = $rNomi["nomina_factura_xml"];
            //$nomina_factura_pdf = $rNomi["nomina_factura_pdf"];
  
            $archivo_xml = $request->file("nomina_reportada.{$r_nomina}.nomina_factura_xml");
            $archivo_pdf = $request->file("nomina_reportada.{$r_nomina}.nomina_factura_pdf");
  
            $nomina_cfdi_comprobante = json_decode($rNomi["nomina_cfdi_comprobante"], true) ?? [];
            $nomina_cfdi_emisor = json_decode($rNomi["nomina_cfdi_emisor"], true) ?? [];
            $nomina_cfdi_receptor = json_decode($rNomi["nomina_cfdi_receptor"], true) ?? [];
            $nomina_cfdi_conceptos = json_decode($rNomi["nomina_cfdi_conceptos"], true) ?? [];
            $nomina_cfdi_complemento = json_decode($rNomi["nomina_cfdi_complemento"], true) ?? [];
            $nomina_cfdi_relacionados = json_decode($rNomi["nomina_cfdi_relacionados"], true) ?? [];
            $nomina_cfdi_nomina = json_decode($rNomi["nomina_cfdi_nomina"], true) ?? [];

            $vComp = $nomina_cfdi_comprobante[0] ?? [];
            $CFDIe = $nomina_cfdi_emisor[0] ?? [];
            $CFDIReceptor = $nomina_cfdi_receptor[0] ?? [];
            $vComplemento = $nomina_cfdi_complemento[0] ?? [];
            $vRelacionados = $nomina_cfdi_relacionados[0] ?? [];
  
            if (!empty($vComp['Version'])) {
              $comprobante_fiscal_reg = DB::table('cfdi_comprobantes_fiscales')->insertGetId([
                "cfdi_comprobantes_token" => Str::uuid()->toString(),
                "origen_proceso" => "nomina",
                "cfdi_comprobante_version" => $vComp["Version"] ?? NULL,
                "cfdi_comprobante_serie" => $vComp["Serie"] ?? NULL,
                "cfdi_comprobante_folio" => $vComp["Folio"] ?? NULL,
                "cfdi_comprobante_fecha" => $vComp["Fecha"] ?? NULL,
                "cfdi_comprobante_forma_de_pago" => $vComp["FormaDePago"] ?? NULL,
                "cfdi_comprobante_metodo_de_pago" => $vComp["MetodoDePago"] ?? NULL,
                "cfdi_comprobante_subtotal" => $vComp["Subtotal"] ?? 0,	
                "cfdi_comprobante_descuento" => $vComp["Descuento"] ?? 0,	
                "cfdi_comprobante_moneda" => $vComp["Moneda"] ?? NULL,	
                "cfdi_comprobante_tipo_de_cambio" => $vComp["TipoDeCambio"] ?? 0,	
                "cfdi_comprobante_total" => $vComp["Total"] ?? NULL,	
                "cfdi_comprobante_confirmacion" => $vComp["Confirmacion"] ?? NULL,	
                "cfdi_comprobante_tipo_de_comprobante" => $vComp["TipoDeComprobante"] ?? NULL,	
                "cfdi_comprobante_lugar_de_expedicion" => $vComp["LugarDeExpedicion"] ?? NULL,
                "cfdi_comprobante_no_de_certificado" => $vComp["NoDeCertificado"],	
                "cfdi_comprobante_sello" => $vComp["Sello"] ?? NULL,	
                "cfdi_comprobante_certificado" => $vComp["Certificado"] ?? NULL,	
                "cfdi_emisor_rfc" => $CFDIe["EmisorRfc"] ?? NULL,	
                "cfdi_emisor_nombre" => $CFDIe["EmisorNombre"] ?? NULL,	
                "cfdi_emisor_regimen_fiscal" => $CFDIe["EmisorRegimenFiscal"] ?? NULL,
                "cfdi_receptor_rfc" => $CFDIReceptor["ReceptorRfc"] ?? NULL,
                "cfdi_receptor_nombre" => $CFDIReceptor["ReceptorNombre"] ?? NULL,
                "cfdi_receptor_uso_del_cfdi" => $CFDIReceptor["ReceptorUsoCFDI"] ?? NULL,
                "cfdi_receptor_regimen_fiscal" => $CFDIReceptor["ReceptorRegimenFiscal"] ?? NULL,
                "cfdi_receptor_domicilio_fiscal" => $CFDIReceptor["ReceptorDomicilioFiscal"] ?? NULL,

                "cfdi_relacionados_tipo_de_relacion" => $vRelacionados["tipo_de_relacion"] ?? null,
                "cfdi_relacionados_uuid" => $vRelacionados["UUID"] ?? null,
                
                "cfdi_complementoUUID" => $vComplemento["UUID"] ?? NULL,	
                "cfdi_complementoVersion" => $vComplemento["Version"] ?? NULL,	
                "cfdi_complementoFechaTimbrado" => $vComplemento["FechaTimbrado"] ?? NULL,	
                "cfdi_complementoRfcProvCertif" => $vComplemento["RfcProvCertif"] ?? NULL,
                "cfdi_complementoNoCertificadoSAT" => $vComplemento["NoCertificadoSAT"] ?? NULL,	
                "cfdi_complementoSelloCFD" => $vComplemento["SelloCFD"] ?? NULL,	
                "cfdi_complementoSelloSAT" => $vComplemento["SelloSAT"] ?? NULL,	
                "cfdi_empresa" => $empresa_id,
              ]);
              
              DB::table('cfdi_vinculacion_nomina')->insert([
                "comprobante_fiscal" => $comprobante_fiscal_reg,
                "nomina_main" => $nomina_main,	
                "nomina_recibo" => $nomina_recibo,	
                "empleado_referenciado" => $empleado_referenciado,
              ]);

              foreach ($nomina_cfdi_conceptos as $concepto) {
                DB::table('cfdi_comprobantes_conceptos')
                ->insert(array(
                  "uuid_cfdi_detalle" => Str::uuid()->toString(),
                  "comprobante_fiscal" => $comprobante_fiscal_reg,
                  //"nomina_main" => $nomina_main,
                  //"nomina_recibo" => $nomina_recibo,
                  //"empleado_referenciado" => $empleado_referenciado,
                  "ClaveProdServ" => $concepto['ClaveProdServ'] ?? NULL,
                  "Cantidad" => $concepto['Cantidad'] ?? 0,
                  "ClaveUnidad" => $concepto['ClaveUnidad'] ?? NULL,
                  "Descripcion" => $concepto['Descripcion'] ?? NULL,
                  "ValorUnitario" => $concepto['ValorUnitario'] ?? 0,
                  "Importe" => $concepto['Importe'] ?? 0,
                  "Descuento" => $concepto['Descuento'] ?? 0,
                  "ObjetoImp" => $concepto['ObjetoImp'] ?? NULL
                ));
              }
            }
            //return response()->json(['status' => 'error','code' => 200,'message' => 'reem true5.CFDI2']);
            
            foreach ($nomina_cfdi_nomina as $CFDINomi) {
              //return response()->json(['status' => 'error','code' => 200,'message' => $CFDINomi["FechaFinalPago"]]);
              $uuid_nomina_nomina = Str::uuid()->toString();
              DB::table('cfdi_nomina_nomina')
              ->insert([
                "uuid_nomina_nomina" => $uuid_nomina_nomina,
                "nomina_main" => $nomina_main,
                "nomina_recibo" => $nomina_recibo,
                "empleado_referenciado" => $empleado_referenciado,
                //"nomina_estructura" => $nomina_estructura,

                "FechaFinalPago" => $CFDINomi["FechaFinalPago"] ?? NULL,
                "FechaInicialPago" => $CFDINomi["FechaInicialPago"] ?? NULL,
                "FechaPago" => $CFDINomi["FechaPago"] ?? NULL,
                "NumDiasPagados" => $CFDINomi["NumDiasPagados"] ?? NULL,
                "TipoNomina" => $CFDINomi["TipoNomina"] ?? NULL,
                "TotalDeducciones" => $CFDINomi["TotalDeducciones"] ?? NULL,
                "TotalOtrosPagos" => $CFDINomi["TotalOtrosPagos"] ?? NULL,
                "TotalPercepciones" => $CFDINomi["TotalPercepciones"] ?? NULL,
                "Version" => $CFDINomi["Version"] ?? NULL
              ]);

              $cfdi_nominaEmisor = $CFDINomi["Emisor"] ?? []; 
              foreach ($cfdi_nominaEmisor as $EmisorCFDINomi) {
                DB::table('cfdi_nomina_nomina_emisor')
                ->insert(array(
                  "uuid_nomina_emisor" => Str::uuid()->toString(),
                  "nomina_main" => $nomina_main,
                  "nomina_recibo" => $nomina_recibo,
                  "empleado_referenciado" => $empleado_referenciado,
                  "nomina_estructura" => $comprobante_fiscal_reg,
                  "nomina_nomina" => $uuid_nomina_nomina,
                  "registro_patronal" => $EmisorCFDINomi["RegistroPatronal"] ?? NULL
                ));
              }

              $cfdi_nominaReceptor = $CFDINomi["Receptor"] ?? [];
              foreach ($cfdi_nominaReceptor as $ReceptorCFDINomi) {
                DB::table('cfdi_nomina_nomina_receptor')
                ->insert(array(
                  "uuid_nomina_receptor" => Str::uuid()->toString(),
                  "nomina_main" => $nomina_main,
                  "nomina_recibo" => $nomina_recibo,
                  "empleado_referenciado" => $empleado_referenciado,
                  "nomina_estructura" => $comprobante_fiscal_reg,
                  "nomina_nomina" => $uuid_nomina_nomina,

                  "Antiguedad" => $ReceptorCFDINomi["Antiguedad"] ?? NULL,
                  "Banco" => $ReceptorCFDINomi["Banco"] ?? NULL,
                  "ClaveEntFed" => $ReceptorCFDINomi["ClaveEntFed"] ?? NULL,
                  "CuentaBancaria" => $ReceptorCFDINomi["CuentaBancaria"] ?? NULL,
                  "Curp" => $ReceptorCFDINomi["Curp"] ?? NULL,
                  "Departamento" => $ReceptorCFDINomi["Departamento"] ?? NULL,
                  "FechaInicioRelLaboral" => $ReceptorCFDINomi["FechaInicioRelLaboral"] ?? NULL,
                  "NumEmpleado" => $ReceptorCFDINomi["NumEmpleado"] ?? NULL,
                  "NumSeguridadSocial" => $ReceptorCFDINomi["NumSeguridadSocial"] ?? NULL,
                  "PeriodicidadPago" => $ReceptorCFDINomi["PeriodicidadPago"] ?? NULL,
                  "Puesto" => $ReceptorCFDINomi["Puesto"] ?? NULL,
                  "RiesgoPuesto" => $ReceptorCFDINomi["RiesgoPuesto"] ?? NULL,
                  "SalarioBaseCotApor" => $ReceptorCFDINomi["SalarioBaseCotApor"] ?? NULL,
                  "SalarioDiarioIntegrado" => $ReceptorCFDINomi["SalarioDiarioIntegrado"] ?? NULL,
                  "Sindicalizado" => $ReceptorCFDINomi["Sindicalizado"] ?? NULL,
                  "TipoContrato" => $ReceptorCFDINomi["TipoContrato"] ?? NULL,
                  "TipoJornada" => $ReceptorCFDINomi["TipoJornada"] ?? NULL,
                  "TipoRegimen" => $ReceptorCFDINomi["TipoRegimen"] ?? NULL,
                ));
              }

              $cfdi_nominaPercepciones = $CFDINomi["Percepciones"] ?? [];
              foreach ($cfdi_nominaPercepciones as $PercepcionesCFDINomi) {
                $uuid_nomina_percepciones = Str::uuid()->toString();
                DB::table('cfdi_nomina_nomina_percepciones')
                ->insert(array(
                  "uuid_nomina_percepciones" => $uuid_nomina_percepciones,
                  "nomina_main" => $nomina_main,
                  "nomina_recibo" => $nomina_recibo,
                  "empleado_referenciado" => $empleado_referenciado,
                  "nomina_estructura" => $comprobante_fiscal_reg,
                  "nomina_nomina" => $uuid_nomina_nomina,

                  "TotalExento" => $PercepcionesCFDINomi["TotalExento"] ?? 0,
                  "TotalGravado" => $PercepcionesCFDINomi["TotalGravado"] ?? 0,
                  "TotalSueldos" => $PercepcionesCFDINomi["TotalSueldos"] ?? 0,
                ));
                
                $nominaPercepcionesPercepcion = $PercepcionesCFDINomi["Percepcion"] ?? [];
                foreach ($nominaPercepcionesPercepcion as $PercepcionNomi) {
                  DB::table('cfdi_nomina_nomina_percepciones_percepcion')
                  ->insert(array(
                    "uuid_nomina_percepcion" => Str::uuid()->toString(),
                    "nomina_main" => $nomina_main,
                    "nomina_recibo" => $nomina_recibo,
                    "empleado_referenciado" => $empleado_referenciado,
                    "nomina_estructura" => $comprobante_fiscal_reg,
                    "nomina_nomina" => $uuid_nomina_nomina,
                    "nomina_percepciones" => $uuid_nomina_percepciones,
  
                    "Clave" => $PercepcionNomi["Clave"] ?? NULL,
                    "Concepto" => $PercepcionNomi["Concepto"] ?? NULL,
                    "ImporteExento" => $PercepcionNomi["ImporteExento"] ?? 0,
                    "ImporteGravado" => $PercepcionNomi["ImporteGravado"] ?? 0,
                    "TipoPercepcion" => $PercepcionNomi["TipoPercepcion"] ?? NULL,
                  ));
                }
              }

              $cfdi_nominaDeducciones = $CFDINomi["Deducciones"] ?? [];
              foreach ($cfdi_nominaDeducciones as $DeduccionesCFDINomi) {
                $uuid_nomina_deducciones = Str::uuid()->toString();
                DB::table('cfdi_nomina_nomina_deducciones')
                ->insert(array(
                  "uuid_nomina_deducciones" => $uuid_nomina_deducciones,
                  "nomina_main" => $nomina_main,
                  "nomina_recibo" => $nomina_recibo,
                  "empleado_referenciado" => $empleado_referenciado,
                  "nomina_estructura" => $comprobante_fiscal_reg,
                  "nomina_nomina" => $uuid_nomina_nomina,
                  "TotalImpuestosRetenidos" => $DeduccionesCFDINomi["TotalImpuestosRetenidos"] ?? 0,
                  "TotalOtrasDeducciones" => $DeduccionesCFDINomi["TotalOtrasDeducciones"] ?? 0,
                ));

                $nominaDeduccionesDeduccion = $DeduccionesCFDINomi["Deduccion"] ?? [];
                foreach ($nominaDeduccionesDeduccion as $DeduccionNomi) {
                  DB::table('cfdi_nomina_nomina_deducciones_deduccion')
                  ->insert(array(
                    "uuid_nomina_deduccion" => Str::uuid()->toString(),
                    "nomina_main" => $nomina_main,
                    "nomina_recibo" => $nomina_recibo,
                    "empleado_referenciado" => $empleado_referenciado,
                    "nomina_estructura" => $comprobante_fiscal_reg,
                    "nomina_nomina" => $uuid_nomina_nomina,
                    "nomina_deducciones" => $uuid_nomina_deducciones,
                    "Clave" => $DeduccionNomi["Clave"] ?? NULL,
                    "Concepto" => $DeduccionNomi["Concepto"] ?? NULL,
                    "Importe" => $DeduccionNomi["Importe"] ?? 0,
                    "TipoDeduccion" => $DeduccionNomi["TipoDeduccion"] ?? NULL,
                  ));
                }
              }

              $cfdi_nominaOtrosPagos = $CFDINomi["OtrosPagos"] ?? [];
              foreach ($cfdi_nominaOtrosPagos as $OtrosPagosCFDINomi) {
                $uuid_nomina_otros_pagos = Str::uuid()->toString();
                DB::table('cfdi_nomina_nomina_otros_pagos')
                ->insert(array(
                  "uuid_nomina_otros_pagos" => $uuid_nomina_otros_pagos,
                  "nomina_main" => $nomina_main,
                  "nomina_recibo" => $nomina_recibo,
                  "empleado_referenciado" => $empleado_referenciado,
                  "nomina_estructura" => $comprobante_fiscal_reg,
                  "nomina_nomina" => $uuid_nomina_nomina,

                  "Clave" => $OtrosPagosCFDINomi["Clave"] ?? NULL,
                  "Concepto" => $OtrosPagosCFDINomi["Concepto"] ?? NULL,
                  "Importe" => $OtrosPagosCFDINomi["Importe"] ?? 0,
                  "TipoOtroPago" => $OtrosPagosCFDINomi["TipoOtroPago"] ?? NULL,
                ));

                $nominaOtrosPagosSubsidioAlEmpleo = $OtrosPagosCFDINomi["SubsidioAlEmpleo"] ?? [];
                foreach ($nominaOtrosPagosSubsidioAlEmpleo as $SubsidioAlEmpleoNomi) {
                  DB::table('cfdi_nomina_nomina_otros_pagos_subsidio_empleo')
                  ->insert(array(
                    "uuid_nomina_subsidio_empleo" => Str::uuid()->toString(),
                    "nomina_main" => $nomina_main,
                    "nomina_recibo" => $nomina_recibo,
                    "empleado_referenciado" => $empleado_referenciado,
                    "nomina_estructura" => $comprobante_fiscal_reg,
                    "nomina_nomina" => $uuid_nomina_nomina,
                    "nomina_otros_pagos" => $uuid_nomina_otros_pagos,

                    "SubsidioCausado" => $SubsidioAlEmpleoNomi["SubsidioCausado"] ?? 0,
                  ));
                }
              }
            }
            
            $filepath = $nominaDesglose->root_tkn."/0004-vhm/nominas/$folio_interior/$folio_nomina_recibo";
            
            if ($archivo_xml) {
              $nombre_original = $archivo_xml->getClientOriginalName();
              $ext_doc = $archivo_xml->getClientOriginalExtension();
  
              $documento_crypt = $JwtAuth->encriptar($nombre_original);
              $token_documento = $JwtAuth->encriptarToken($nomina_recibo, $ext_doc, $nombre_original);
  
              $insertDocSoli = DB::table("sos_documentos")->insert([
                "token_documento" => $token_documento,
                "fecha_carga" => time(),
                "modulo" => "reembolsos",
                "folio_modulo" => "NOMINA-CFDI-XML",
                "tipo_documento" => "xml",
                "nombre_documento" => $documento_crypt,
                "extension_documento" => $ext_doc,
                "nomina_main" => $nomina_main,
                "nomina_recibo" => $nomina_recibo,
                "status_documento" => true,
              ]);
  
              if ($insertDocSoli) {
                DB::table('vhum_nominas_recibos')
                ->where("token_nomina_recibo", $rNomi["token_nomina_recibo"])
                ->limit(1)->update(array(
                  "folio_fiscal" => $vComplemento["UUID"] ?? '',
                  "serie_folio" => ($vComp["Serie"] ?? '') . " - " . ($vComp["Folio"] ?? ''),
                  "xml_url" => $documento_crypt,
                  "fecha_emision" => $vComp["Fecha"] ?? null,
                  "fecha_timbrado" => $vComplemento["FechaTimbrado"] ?? null
                ));
  
                $archivo_xml->storeAs("public/root/$filepath", $nombre_original);
              }
            }
  
            if ($archivo_pdf) {
              $nombre_original = $archivo_pdf->getClientOriginalName();
              $ext_doc = $archivo_pdf->getClientOriginalExtension();
  
              $documento_crypt = $JwtAuth->encriptar($nombre_original);
              $token_documento = $JwtAuth->encriptarToken($nomina_recibo, $ext_doc, $nombre_original);
  
              $insertDocSoli = DB::table("sos_documentos")->insert([
                "token_documento" => $token_documento,
                "fecha_carga" => time(),
                "modulo" => "reembolsos",
                "folio_modulo" => "NOMINA-CFDI-PDF",
                "tipo_documento" => "pdf",
                "nombre_documento" => $documento_crypt,
                "extension_documento" => $ext_doc,
                "nomina_main" => $nomina_main,
                "nomina_recibo" => $nomina_recibo,
                "status_documento" => true,
              ]);
  
              if ($insertDocSoli) {
                DB::table('vhum_nominas_recibos')
                ->where("token_nomina_recibo", $rNomi["token_nomina_recibo"])
                ->limit(1)->update(array(
                  "pdf_url" => $documento_crypt,
                ));
                $archivo_pdf->storeAs("public/root/$filepath", $nombre_original);
              }
            }
            //++$count_nomina_reportada;
            //return response()->json(['status' => 'error','code' => 200,'message' => 'reem '.$token_nomina_recibo]);
          }

          DB::commit();

          $dataMensaje = array(
            'status' => 'success',
            'code' => 200,
            'message' => "Los CFDIs de la nómina con folio $folio_interior han sido cargados correctamente"
          );
        } catch (\Exception $e) {
          DB::rollBack();
          //Log::error('Error en carga/conciliación CFDI: ' . $e->getMessage());
    
          $dataMensaje = array(
            'status' => 'error',
            'code' => 500,
            'message' => 'Error al cargar los CFDIs de la nómina, intente nuevamente o comuniquese a soporte.' . $e->getMessage(),
            'line' => $e->getLine()
          );
        }
      }
    }
    return response()->json($dataMensaje, $dataMensaje['code']);
  }

  public function registraNominaTrabajadores(Request $request){
    $empresa = $request->get('malchut_ctx')->malchut_hotam;
    $usuario = $request->get('user_auth')->keter_davidic;

    if (!$empresa) {
      return response()->json(['status' => 'error','message' => 'Usuario no autenticado, debe seleccionar una empresa'], 428);
    }

    if (!$usuario) {
      return response()->json(['status' => 'error','message' => 'Usuario no autenticado'], 401);
    }

    $validate = \Validator::make($request->all(),[
      'numero_de_nomina' => 'required|string',
      'fecha_contabilizacion' => 'required|string',
      'nomina_observacion' => 'required|string',
      'nomina_reportada' => 'required|array',
      'nomina_en_especie' => 'nullable|array',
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
      $numero_de_nomina = $request->input('numero_de_nomina');
      $fecha_contabilizacion = $request->input('fecha_contabilizacion');
      $nomina_observacion = $request->input('nomina_observacion');
      $nomina_reportada = $request->input('nomina_reportada');
      $nomina_en_especie = $request->input('nomina_en_especie');
      
      $OKNominaNumero = isset($numero_de_nomina) && !empty($numero_de_nomina) && preg_match($JwtAuth->filtroNumerico(),$numero_de_nomina);
      $OKNominaFCont = isset($fecha_contabilizacion) && !empty($fecha_contabilizacion) && preg_match($JwtAuth->filtroFecha(),$fecha_contabilizacion);
      $OKNominaObservacion = isset($nomina_observacion) && !empty($nomina_observacion) && preg_match($JwtAuth->filtroAlfaNumerico(),$nomina_observacion);
      $OKNominaReportada = isset($nomina_reportada) && is_array($nomina_reportada) && count($nomina_reportada) > 0;
      $OKNominaEspecie = isset($nomina_en_especie) && is_array($nomina_en_especie) && count($nomina_en_especie) > 0;

      if ($OKNominaNumero  && $OKNominaFCont && $OKNominaObservacion && $OKNominaReportada) {
        DB::beginTransaction();
        try {
          
          $fechaSistema = time();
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
            $folioSistema = DB::select("SELECT nomina.nomina_folio_interior+1 AS folio,nomina_subfolio FROM vhum_nominas_main AS nomina JOIN main_empresas AS emp JOIN main_empresa_usuario AS empuser 
              JOIN teci_usuarios_catalogo AS users WHERE nomina.nomina_empresa = emp.id AND emp.empresa_token = ? AND emp.id = empuser.empresa AND empuser.usuario = users.id AND users.usuario_token = ? 
              ORDER BY nomina.nomina_folio_interior DESC LIMIT 1",[$empresa,$usuario]);
            //return response()->json(['message' => $folioSistema[0]->folio,'code' => 200,'status' => 'error']);
            if (count($folioSistema) == 1) {
              if ($folioSistema[0]->folio == 1000000000) {
                  $post_folio_db = DB::select("SELECT nomina_subfolio FROM vhum_nominas_main WHERE id = (SELECT Max(nomina.id) FROM vhum_nominas_main AS nomina JOIN main_empresas AS emp 
                    JOIN main_empresa_usuario AS empuser JOIN teci_usuarios_catalogo AS users WHERE nomina.nomina_empresa = emp.id AND emp.empresa_token = ?
                    AND emp.id = empuser.empresa AND empuser.usuario = users.id AND users.usuario_token = ?)",[$empresa,$usuario]);
                  
                  $post_folio = $JwtAuth->generarPostFolio($post_folio_db[0]->nomina_subfolio);
                  $folio_nuevo = 1;
              } else {
                  $post_folio = NULL;
                  $folio_nuevo = $folioSistema[0]->folio;
              }
            } else {
              $post_folio = NULL;
              $folio_nuevo = 1;
            }
  
            $folio_nomina = 'NOM-EF-'.$JwtAuth->generarFolio($folio_nuevo).(!is_null($post_folio) ? '-'.$post_folio : '');
            $tokenMainNomina = $JwtAuth->encriptarToken($numero_de_nomina.$nomina_observacion.count($nomina_reportada));
            
            $creaMainNomina = new NominasModelo();
            $creaMainNomina->token_nominas_periodos = $tokenMainNomina;
            $creaMainNomina->nomina_folio_interior = $folio_nuevo;
            $creaMainNomina->nomina_subfolio = $post_folio;
            $creaMainNomina->nomina_numero = $numero_de_nomina;
            $creaMainNomina->nomina_fecha_contabilizacion = $JwtAuth->convierteFechaEpoc($fecha_contabilizacion);
            $creaMainNomina->nomina_observaciones = $JwtAuth->encriptar($nomina_observacion);
            $creaMainNomina->nomina_empresa = $vEmp->id;
            $savedNomnina = $creaMainNomina->save();
                        
            $nomina_id = $creaMainNomina->id;
  
            if ($OKNominaReportada) {
              foreach ($nomina_reportada as $e_nom_v => $e_nom_d) {
                $nomina_clave = $e_nom_d["nomina_clave"];
                $nomina_empleado_token = $e_nom_d["nomina_empleado_token"];
                $nomina_trabajador = DB::table("vhum_empleados_catalogo")->where("empleado_token",$nomina_empleado_token)->value("id");
                
                $nomina_registro_patronal = $e_nom_d['nomina_registro_patronal'];
                $OKRegistroPatronal = isset($nomina_registro_patronal) && !empty($nomina_registro_patronal) && preg_match($JwtAuth->filtroAlfaNumerico(),$nomina_registro_patronal);
                $imss_registro_patronal = $OKRegistroPatronal ? DB::table("vhum_centros_de_trabajo_catalogo")->where('centrotrab_clave_registro_patronal_imss',$nomina_registro_patronal)->value('id') : NULL;
                
                $nomina_periodicidad = $e_nom_d['nomina_periodicidad'];
                $OKPeriodicidad = isset($nomina_periodicidad) && !empty($nomina_periodicidad) && preg_match($JwtAuth->filtroAlfaNumerico(),$nomina_periodicidad);
                
                $nomina_periodo_inicio = $e_nom_d['nomina_periodo_inicio'];
                $OKPeriodoInicio = isset($nomina_periodo_inicio) && !empty($nomina_periodo_inicio) && preg_match($JwtAuth->filtroFecha(),$nomina_periodo_inicio);
                
                $nomina_periodo_fin = $e_nom_d['nomina_periodo_fin'];
                $OKPeriodoFin = isset($nomina_periodo_fin) && !empty($nomina_periodo_fin) && preg_match($JwtAuth->filtroFecha(),$nomina_periodo_fin);
                
                $nomina_moneda = $e_nom_d['nomina_moneda'];
                $OKMoneda = isset($nomina_moneda) && !empty($nomina_moneda) && preg_match($JwtAuth->filtroAlfaNumerico(),$nomina_moneda);
                
                $nomina_empleado_nombre = $e_nom_d["nomina_empleado_nombre"];
                $nomina_dias_trabajados = $e_nom_d["nomina_dias_trabajados"];
                $nomina_sueldo = $e_nom_d["nomina_sueldo"];
                $nomina_otras_percepciones = $e_nom_d["nomina_otras_percepciones"];
                $nomina_otros_pagos = $e_nom_d["nomina_otros_pagos"];
                $nomina_total_percepciones = $e_nom_d["nomina_total_percepciones"];
                $nomina_neto_pagado = $e_nom_d["nomina_neto_pagado"];
                $nomina_total_en_especie = $e_nom_d["nomina_total_en_especie"];
                $nomina_salario_por_hora = $e_nom_d["nomina_salario_por_hora"];
                $nomina_total_imss = $e_nom_d["nomina_total_imss"];
                $nomina_horas_por_dia = $e_nom_d["nomina_horas_por_dia"];
                $nomina_total_isr = $e_nom_d["nomina_total_isr"];
                $nomina_subsidio_empleo = $e_nom_d["nomina_subsidio_empleo"];
                $nomina_otras_deducciones = $e_nom_d["nomina_otras_deducciones"];
                $nomina_total_deducciones = $e_nom_d["nomina_total_deducciones"];
                $nomina_total_efectivo = $e_nom_d["nomina_total_efectivo"];
                $nomina_salario_diario = $e_nom_d["nomina_salario_diario"];
                $nomina_salario_integrado = $e_nom_d["nomina_salario_integrado"];
                $nomina_faltas = $e_nom_d["nomina_faltas"];
                $horas_extras_dobles = $e_nom_d["nomina_horas_extras_dobles"];
                $aguinaldo = $e_nom_d["nomina_aguinaldo"];
                $horas_extras_triples = $e_nom_d["nomina_horas_extras_triples"];
                $vacaciones = $e_nom_d["nomina_vacaciones"];
                $prima_vacacional = $e_nom_d["nomina_prima_vacacional"];
                $reparto_de_utilidades = $e_nom_d["nomina_reparto_de_utilidades"];
                $despensa = $e_nom_d["nomina_despensa"];
                $premios_de_asistencia = $e_nom_d["nomina_premios_de_asistencia"];
                $premios_de_puntualidad = $e_nom_d["nomina_premios_de_puntualidad"];
                $prima_dominical = $e_nom_d["nomina_prima_dominical"];
                $bno_extra_x_comision_otro_edo = $e_nom_d["nomina_bno_extra_x_comision_otro_edo"];
                $indemnizacion = $e_nom_d["nomina_indemnizacion"];
                $prima_de_antiguedad = $e_nom_d["nomina_prima_de_antiguedad"];
                $isr_ajustado_por_subsidio = $e_nom_d["nomina_isr_ajustado_por_subsidio"];
                $credito_fonacot = $e_nom_d["nomina_credito_fonacot"];
                $credito_infonavit = $e_nom_d["nomina_credito_infonavit"];
                //$subsidio_para_el_empleo_aplicado = $e_nom_d["nomina_subsidio_empleo_aplicado"];
                
                $tokenNominaRecibo = $JwtAuth->encriptarToken($nomina_clave.$nomina_id.$nomina_trabajador.$nomina_empleado_nombre.$nomina_dias_trabajados.$nomina_sueldo.$nomina_otras_percepciones.$nomina_total_percepciones.$nomina_neto_pagado);
  
                DB::table("vhum_nominas_recibos")
                ->insert(array(
                  "token_nomina_recibo" => $tokenNominaRecibo,
                  "nomina_recibo_folio" => $nomina_clave,
                  "trabajador" => $nomina_trabajador,
                  "nomina_main" => $nomina_id,
  
                  "nomina_registro_patronal" => $imss_registro_patronal,
                  "nomina_periodo_fecha_inicio" => $OKPeriodoInicio ? $JwtAuth->convierteFechaEpoc($nomina_periodo_inicio) : NULL,
                  "nomina_periodo_fecha_fin" => $OKPeriodoFin ? $JwtAuth->convierteFechaEpoc($nomina_periodo_fin) : NULL,
                  "nomina_periodicidad" => $OKPeriodicidad ? $nomina_periodicidad : NULL,
                  "nomina_moneda" => $OKMoneda ? $nomina_moneda : NULL,
  
                  "dias_trabajados" => $nomina_dias_trabajados,
                  "sueldo" => $nomina_sueldo,
                  "otras_percepciones" => $nomina_otras_percepciones,
                  "otros_pagos" => $nomina_otros_pagos,
                  "total_percepciones" => $nomina_total_percepciones,
                  "neto_pagado" => $nomina_neto_pagado,
                  "total_en_especie" => $nomina_total_en_especie,
                  "salario_por_hora" => $nomina_salario_por_hora,
                  "total_imss" => $nomina_total_imss,
                  "horas_por_dia" => $nomina_horas_por_dia,
                  "total_isr" => $nomina_total_isr,
                  "subsidio_empleo" => $nomina_subsidio_empleo,
                  "otras_deducciones" => $nomina_otras_deducciones,
                  "total_deducciones" => $nomina_total_deducciones,
                  "total_efectivo" => $nomina_total_efectivo,
                  "salario_diario" => $nomina_salario_diario,
                  "salario_integrado" => $nomina_salario_integrado,
                  
                  "horas_extras_dobles" => $horas_extras_dobles,
                  "aguinaldo" => $aguinaldo,
                  "horas_extras_triples" => $horas_extras_triples,
                  "vacaciones" => $vacaciones,
                  "prima_vacacional" => $prima_vacacional,
                  "reparto_de_utilidades" => $reparto_de_utilidades,
                  "despensa" => $despensa,
                  "premios_de_asistencia" => $premios_de_asistencia,
                  "premios_de_puntualidad" => $premios_de_puntualidad,
                  "prima_dominical" => $prima_dominical,
                  "bno_extra_x_comision_otro_edo" => $bno_extra_x_comision_otro_edo,
                  "indemnizacion" => $indemnizacion,
                  "prima_de_antiguedad" => $prima_de_antiguedad,
                  "isr_ajustado_por_subsidio" => $isr_ajustado_por_subsidio,
                  "credito_fonacot" => $credito_fonacot,
                  "credito_infonavit" => $credito_infonavit,
                  //"subsidio_para_el_empleo_aplicado" => $subsidio_para_el_empleo_aplicado,
                  "faltas" => $nomina_faltas,
                ));
              }
            }
            
            $maxFolioOrdenPagoMain = DB::table('fnzs_pagos_orden')
            ->where('empresa',$vEmp->id)
            ->lockForUpdate() // <--- Esto evita que dos personas obtengan el mismo folio
            ->max('folio_ordenPago');
  
            $folioOrden = $maxFolioOrdenPagoMain ? $maxFolioOrdenPagoMain + 1 : 1;
  
            $tknOrder = Str::uuid()->toString();
            $orderpay = new OrdenPagoModelo();
            $orderpay->token_ordenPago = $tknOrder;
            $orderpay->folio_ordenPago = $folioOrden; //falta generar
            $orderpay->fecha_sistema_ordenp = $fechaSistema;
            $orderpay->nomina_main = $nomina_id;
            $orderpay->doc_anterior_fecha_contabilizacion = $JwtAuth->convierteFechaEpoc($fecha_contabilizacion);
            $orderpay->orden_bloqueada = FALSE;
            $orderpay->autorizacion_pay = FALSE;
            $orderpay->fecha_autorizacion_pay = NULL;
            $orderpay->tentativa_pago = NULL;
            $orderpay->orden_terminada_bool = FALSE;
            $orderpay->orden_terminada_fecha = NULL;
            $orderpay->status_ordenPago = TRUE;
            $orderpay->empresa = $vEmp->id;
            $orderpay->comprador = $vEmp->userr;
            $insertOrder = $orderpay->save();
  
            if ($OKNominaEspecie) {
              $folioEspecie = DB::select("SELECT espnom.nomina_esp_folio_interior+1 AS folio,nomina_esp_subfolio FROM vhum_nominas_especie AS espnom JOIN main_empresas AS emp JOIN main_empresa_usuario AS empuser 
                JOIN teci_usuarios_catalogo AS users WHERE espnom.nomina_esp_empresa = emp.id AND emp.empresa_token = ? AND emp.id = empuser.empresa AND empuser.usuario = users.id AND users.usuario_token = ? 
                ORDER BY espnom.nomina_esp_folio_interior DESC LIMIT 1",[$empresa,$usuario]);
              //return response()->json(['message' => $folioSistema[0]->folio,'code' => 200,'status' => 'error']);
              if (count($folioEspecie) == 1) {
                if ($folioEspecie[0]->folio == 1000000000) {
                    $post_folio_esp = DB::select("SELECT nomina_esp_subfolio FROM vhum_nominas_especie WHERE id = (SELECT Max(espnom.id) FROM vhum_nominas_especie AS espnom JOIN main_empresas AS emp 
                      JOIN main_empresa_usuario AS empuser JOIN teci_usuarios_catalogo AS users WHERE espnom.nomina_esp_empresa = emp.id AND emp.empresa_token = ?
                      AND emp.id = empuser.empresa AND empuser.usuario = users.id AND users.usuario_token = ?)",[$empresa,$usuario]);
                    
                    $esp_post_folio = $JwtAuth->generarPostFolio($post_folio_esp[0]->nomina_esp_subfolio);
                    $esp_folio_nuevo = 1;
                } else {
                    $esp_post_folio = NULL;
                    $esp_folio_nuevo = $folioEspecie[0]->folio;
                }
              } else {
                $esp_post_folio = NULL;
                $esp_folio_nuevo = 1;
              }
  
              $tokenEspecieNomina = $JwtAuth->encriptarToken($nomina_id.$numero_de_nomina.$fechaSistema.count($nomina_en_especie));
              
              DB::table("vhum_nominas_especie")
              ->insert(array(
                "token_nominas_especie" => $tokenEspecieNomina,
                "nomina_esp_folio_interior" => $esp_folio_nuevo,
                "nomina_esp_subfolio" => $esp_post_folio,
                "nomina_esp_fecha_contabilizacion" => $JwtAuth->convierteFechaEpoc($fecha_contabilizacion),
                "nomina_main" => $nomina_id,
                "nomina_esp_empresa" => $vEmp->id
              ));
              $id_nomina_en_especie = DB::table("vhum_nominas_especie")->where('token_nominas_especie',$tokenEspecieNomina)->value('id');
  
              foreach ($nomina_en_especie as $especie_v => $especie_d) {
                $espnom_empleado_token = $especie_d["nomina_empleado_token"];
                $espnom_trabajador = DB::table("vhum_empleados_catalogo")->where("empleado_token",$espnom_empleado_token)->value("id");
                $espnom_total_especie = $especie_d["nomina_total_en_especie"];
                $espnom_moneda = $especie_d['nomina_moneda'];
                
                $tokenEspNomDesg = $JwtAuth->encriptarToken($espnom_trabajador.$id_nomina_en_especie.$espnom_total_especie);
  
                DB::table("vhum_nominas_especie_desglose")
                ->insert(array(
                  "token_especie_desglose" => $tokenEspNomDesg,
                  "trabajador" => $espnom_trabajador,
                  "periodo_nomina" => $nomina_id,
                  "nomina_especie" => $id_nomina_en_especie,
                  "total_en_especie" => $espnom_total_especie,
                  "nomina_esp_moneda" => $espnom_moneda,
                ));
              }
              
              $maxFolioOrdenPagoEsp = DB::table('fnzs_pagos_orden')
              ->where('empresa',$vEmp->id)
              ->lockForUpdate() // <--- Esto evita que dos personas obtengan el mismo folio
              ->max('folio_ordenPago');
    
              $folioEspOrden = $maxFolioOrdenPagoEsp ? $maxFolioOrdenPagoEsp + 1 : 1;
  
              $espOrdenPago = Str::uuid()->toString();
              $ordEspPay = new OrdenPagoModelo();
              $ordEspPay->token_ordenPago = $espOrdenPago;
              $ordEspPay->folio_ordenPago = $folioEspOrden; //falta generar
              $ordEspPay->fecha_sistema_ordenp = $fechaSistema;
              $ordEspPay->nomina_main = $nomina_id;
              $ordEspPay->nomina_en_especie = $id_nomina_en_especie;
              $ordEspPay->doc_anterior_fecha_contabilizacion = $JwtAuth->convierteFechaEpoc($fecha_contabilizacion);
              $ordEspPay->orden_bloqueada = FALSE;
              $ordEspPay->autorizacion_pay = FALSE;
              $ordEspPay->fecha_autorizacion_pay = NULL;
              $ordEspPay->tentativa_pago = NULL;
              $ordEspPay->orden_terminada_bool = FALSE;
              $ordEspPay->orden_terminada_fecha = NULL;
              $ordEspPay->status_ordenPago = TRUE;  //cifrado
              $ordEspPay->empresa = $vEmp->id; //cifrado
              $ordEspPay->comprador = $vEmp->userr; //cifrado
              $insertOrder = $ordEspPay->save();
            }

            DB::commit();
            
            $mensaje_salida = "Nomina registrada satisfactoriamente con el folio $folio_nomina";
            return response()->json([
              'status'  => 'success',
              'code'    => 200,
              'message' => $mensaje_salida
            ]);
          }
        } catch (\Exception $e) {
          DB::rollBack();
          return response()->json([
            'status'  => 'error',
            'code'    => 500,
            'message' => 'Error interno al procesar la actualización: ' . $e->getMessage()
          ], 500);
        }
      } else {
        $mensaje_error = "";
        if (!$OKNominaNumero) $mensaje_error = "Error al registrar número de nómina, intentelo nuevamente o comuniquese a soporte";
        if (!$OKNominaFCont) $mensaje_error = "Error en fecha de contabilización de nómina, verifique su información";
        if (!$OKNominaObservacion) $mensaje_error = "Error al registrar observaciones de nómina, intentelo nuevamente o comuniquese a soporte";
        if (!$OKNominaReportada) $mensaje_error = "Error al registrar lista de nóminas, intentelo nuevamente o comuniquese a soporte";
        $dataMensaje = array('status' => 'error', 'code' => 200, 'message' => $mensaje_error);
      }
    }
    return response()->json($dataMensaje, $dataMensaje['code']);
  }

  public function eliminaNominaTrabajadores(Request $request){
    $empresa = $request->get('malchut_ctx')->malchut_hotam;
    $usuario = $request->get('user_auth')->keter_davidic;

    if (!$empresa) {
      return response()->json(['status' => 'error','message' => 'Usuario no autenticado, debe seleccionar una empresa'], 428);
    }

    if (!$usuario) {
      return response()->json(['status' => 'error','message' => 'Usuario no autenticado'], 401);
    }

    $validate = \Validator::make($request->all(),[
      'token_nominas_periodos' => 'required|string'
    ]);

    if ($validate->fails()) {
			$dataMensaje = array(
				'status' => 'error',
				'code' => 200,
				'message' => 'El rango de fechas es inválido',
				'errors' => $validate->errors()
			);
    } else {
      $token_nominas_periodos = $request->input('token_nominas_periodos');
      
      $OKNominaPeriodo = isset($token_nominas_periodos) && !empty($token_nominas_periodos);

      if ($OKNominaPeriodo) {
        $queryNominaMain = NominasModelo::join("main_empresas AS emp", "vhum_nominas_main.nomina_empresa", "=", "emp.id")
        ->join("main_empresa_usuario AS empuser", "emp.id", "=", "empuser.empresa")
        ->join("teci_usuarios_catalogo AS users", "empuser.usuario", "=", "users.id")
        ->where([
          'vhum_nominas_main.nomina_status' => TRUE,
          'vhum_nominas_main.token_nominas_periodos' => $token_nominas_periodos,
          'emp.empresa_token' => $empresa,
          'users.usuario_token' => $usuario,
        ])->get();
        
        foreach ($queryNominaMain as $vNom) {
          $queryNominaPago = DB::table("fnzs_pagos_pago AS pay")
          ->join("fnzs_pagos_pago_ordenes_vinculadas AS vinc", "pay.id", "=","vinc.pago_realizado")
          ->join("fnzs_pagos_orden AS order", "vinc.orden_pago_vinculada", "=", "order.id")
          ->join("vhum_nominas_main AS nmain", "order.nomina_main", "=", "nmain.id")
          ->whereNull("order.nomina_en_especie")
          ->where('nmain.token_nominas_periodos',$vNom->token_nominas_periodos)
          ->get();
          
          if (count($queryNominaPago) == 0) {
            $queryDeleteNomina = DB::table("vhum_nominas_main")
            ->where("token_nominas_periodos",$vNom->token_nominas_periodos)
            ->limit(1)->update(array(
              "nomina_status" => FALSE,
              "nomina_fecha_delete" => time()
            ));

            if ($queryDeleteNomina) {
              $dataMensaje = array('status' => 'success','code' => 200, 'message' => 'Esta nómina ha sido eliminada satisfactoriamente');
            } else {
              $dataMensaje = array('status' => 'error', 'code' => 200, 'message' => 'Esta nómina no se puede eliminar debido a errores internos, intentelo nuevamente o comuniquese a soporte');
            }
          } else {
            $dataMensaje = array('status' => 'error', 'code' => 200, 'message' => 'Esta nómina no se puede eliminar, se encuentra vinculada a pagos realizados, intentelo nuevamente o comuniquese a soporte');
          }
          
          
        }
      } else {
        $dataMensaje = array('status' => 'error', 'code' => 200, 'message' => 'Error al seleccionar nómina, intentelo nuevamente o comuniquese a soporte');
      }
    }
    return response()->json($dataMensaje, $dataMensaje['code']);
  }

  public function reportesDeletedNominaTrabajadores(Request $request){
    $empresa = $request->get('malchut_ctx')->malchut_hotam;
    $usuario = $request->get('user_auth')->keter_davidic;

    if (!$empresa) {
      return response()->json(['status' => 'error','message' => 'Usuario no autenticado, debe seleccionar una empresa'], 428);
    }

    if (!$usuario) {
      return response()->json(['status' => 'error','message' => 'Usuario no autenticado'], 401);
    }
    
    $nominas = array();
    $queryRepNomina = NominasModelo::join("main_empresas AS emp", "vhum_nominas_main.nomina_empresa", "emp.id")
    ->whereIn('vhum_nominas_main.id', function ($query) {
      $query->select('nomina_main')->from('vhum_nominas_recibos');
    })
    ->where([
      'vhum_nominas_main.nomina_status' => FALSE,
      'emp.empresa_token' => $empresa,
    ])
    ->orderBy('vhum_nominas_main.id', 'DESC')->get();

    if ($queryRepNomina->isEmpty()) {
      $dataMensaje = array(
        'code' => 200,
        'status' => 'error',
        'message' => 'No se encontraron nóminas registradas'
      );
    } else {
      $JwtAuth = new \App\Helpers\JwtAuth();
      
      foreach ($queryRepNomina as $vNomina) {
        //da_te_default_timezone_set('UTC');
        $totales_nomina_reporte_efectivo = DB::table("vhum_nominas_recibos AS nrec")
        ->join("vhum_nominas_main AS nmain", "nrec.nomina_main", "nmain.id")
        ->where('nmain.token_nominas_periodos',$vNomina->token_nominas_periodos)
        ->sum('nrec.total_efectivo');

        $moneda_nomina_recibos = DB::table("vhum_nominas_recibos AS nrec")
        ->join("vhum_nominas_main AS nmain", "nrec.nomina_main", "nmain.id")
        ->where('nmain.token_nominas_periodos',$vNomina->token_nominas_periodos)
        ->value('nrec.nomina_moneda');

        $totales_nomina_pago_efectivo = DB::table("fnzs_pagos_pago AS pay")
        ->join("fnzs_pagos_pago_ordenes_vinculadas AS vinc", "pay.id", "=","vinc.pago_realizado")
        ->join("fnzs_pagos_orden AS order", "vinc.orden_pago_vinculada", "=", "order.id")
        ->join("vhum_nominas_main AS nmain", "order.nomina_main", "=", "nmain.id")
        ->whereNull("order.nomina_en_especie")
        ->where('nmain.token_nominas_periodos',$vNomina->token_nominas_periodos)
        ->sum('pay.monto_pago');

        $totales_nomina_saldo_efectivo = $totales_nomina_reporte_efectivo - $totales_nomina_pago_efectivo;

        $queryNominaEfectOrdPago = DB::table("fnzs_pagos_orden AS order")
        ->join("vhum_nominas_main AS nmain", "order.nomina_main", "=", "nmain.id")
        ->whereNull("order.nomina_en_especie")
        ->where('nmain.token_nominas_periodos',$vNomina->token_nominas_periodos)
        ->select('order.token_ordenPago', 'order.folio_ordenPago')
        ->first();
        $nomina_efectivo_ord_pago_token = $queryNominaEfectOrdPago ? $queryNominaEfectOrdPago->token_ordenPago :'';
        $nomina_efectivo_ord_pago_folio = $queryNominaEfectOrdPago ? "ORDP-".$JwtAuth->generarFolio($queryNominaEfectOrdPago->folio_ordenPago) :'';

        $totales_nomina_reporte_especie = DB::table("vhum_nominas_recibos AS nrec")
        ->join("vhum_nominas_main AS nmain", "nrec.nomina_main", "nmain.id")
        ->where('nmain.token_nominas_periodos',$vNomina->token_nominas_periodos)
        ->sum('nrec.total_en_especie');

        $totales_nomina_pago_especie = DB::table("fnzs_pagos_pago AS pay")
        ->join("fnzs_pagos_pago_ordenes_vinculadas AS vinc", "pay.id", "=","vinc.pago_realizado")
        ->join("fnzs_pagos_orden AS order", "vinc.orden_pago_vinculada", "=", "order.id")
        ->join("vhum_nominas_main AS nmain", "order.nomina_main", "=", "nmain.id")
        ->whereNotNull("order.nomina_en_especie")
        ->where('nmain.token_nominas_periodos',$vNomina->token_nominas_periodos)
        ->sum('pay.monto_pago');

        $totales_nomina_saldo_especie = $totales_nomina_reporte_especie - $totales_nomina_pago_especie;

        $queryNominaEspeOrdPago = DB::table("fnzs_pagos_orden AS order")
        ->join("vhum_nominas_main AS nmain", "order.nomina_main", "=", "nmain.id")
        ->whereNotNull("order.nomina_en_especie")
        ->where('nmain.token_nominas_periodos',$vNomina->token_nominas_periodos)
        ->select('order.token_ordenPago', 'order.folio_ordenPago')
        ->first();
        $nomina_especie_ord_pago_token = $queryNominaEspeOrdPago ? $queryNominaEspeOrdPago->token_ordenPago :'';
        $nomina_especie_ord_pago_folio = $queryNominaEspeOrdPago ? "ORDP-".$JwtAuth->generarFolio($queryNominaEspeOrdPago->folio_ordenPago) :'';

        $nominas[] = array(
          'token_nominas_periodos' => $vNomina->token_nominas_periodos,
          'folio_interior' => 'NOM-EF-'.$JwtAuth->generarFolio($vNomina->nomina_folio_interior).(!is_null($vNomina->nomina_subfolio) ? '-'.$vNomina->nomina_subfolio : ''),
          'nomina_numero' => $vNomina->nomina_numero,
          'nomina_fecha_contabilizacion' => gmdate('Y-m-d H:i:s',$vNomina->nomina_fecha_contabilizacion),
          'nomina_fecha_delete' => gmdate('Y-m-d H:i:s',$vNomina->nomina_fecha_delete)
        );
      }

      $dataMensaje = array(
        'status' => 'success',
        'code' => 200,
        'nominas' => $nominas
      );
    }
    return response()->json($dataMensaje, $dataMensaje['code']);
  }

  public function restauraNominaTrabajadores(Request $request){
    $empresa = $request->get('malchut_ctx')->malchut_hotam;
    $usuario = $request->get('user_auth')->keter_davidic;

    if (!$empresa) {
      return response()->json(['status' => 'error','message' => 'Usuario no autenticado, debe seleccionar una empresa'], 428);
    }

    if (!$usuario) {
      return response()->json(['status' => 'error','message' => 'Usuario no autenticado'], 401);
    }

    $validate = \Validator::make($request->all(),[
      'token_nominas_periodos' => 'required|string'
    ]);

    if ($validate->fails()) {
			$dataMensaje = array(
				'status' => 'error',
				'code' => 200,
				'message' => 'El rango de fechas es inválido',
				'errors' => $validate->errors()
			);
    } else {
      $token_nominas_periodos = $request->input('token_nominas_periodos');
      
      $OKNominaPeriodo = isset($token_nominas_periodos) && !empty($token_nominas_periodos);

      if ($OKNominaPeriodo) {
        $queryNominaMain = NominasModelo::join("main_empresas AS emp", "vhum_nominas_main.nomina_empresa", "=", "emp.id")
        ->join("main_empresa_usuario AS empuser", "emp.id", "=", "empuser.empresa")
        ->join("teci_usuarios_catalogo AS users", "empuser.usuario", "=", "users.id")
        ->where([
          'vhum_nominas_main.nomina_status' => FALSE,
          'vhum_nominas_main.token_nominas_periodos' => $token_nominas_periodos,
          'emp.empresa_token' => $empresa,
          'users.usuario_token' => $usuario,
        ])->get();
        
        foreach ($queryNominaMain as $vNom) {
          $queryDeleteNomina = DB::table("vhum_nominas_main")
          ->where("token_nominas_periodos",$vNom->token_nominas_periodos)
          ->limit(1)->update(array(
            "nomina_status" => TRUE,
            "nomina_fecha_delete" => NULL
          ));

          if ($queryDeleteNomina) {
            $dataMensaje = array('status' => 'success','code' => 200, 'message' => 'Esta nómina ha sido restaurada satisfactoriamente');
          } else {
            $dataMensaje = array('status' => 'error', 'code' => 200, 'message' => 'Esta nómina no se puede restaurar debido a errores internos, intentelo nuevamente o comuniquese a soporte');
          }
        }
      } else {
        $dataMensaje = array('status' => 'error', 'code' => 200, 'message' => 'Error al seleccionar nómina, intentelo nuevamente o comuniquese a soporte');
      }
    }
    return response()->json($dataMensaje, $dataMensaje['code']);
  }

  public function eliminaPermanenteNominaTrabajadores(Request $request){
    $empresa = $request->get('malchut_ctx')->malchut_hotam;
    $usuario = $request->get('user_auth')->keter_davidic;

    if (!$empresa) {
      return response()->json(['status' => 'error','message' => 'Usuario no autenticado, debe seleccionar una empresa'], 428);
    }

    if (!$usuario) {
      return response()->json(['status' => 'error','message' => 'Usuario no autenticado'], 401);
    }

    $validate = \Validator::make($request->all(),[
      'token_nominas_periodos' => 'required|string'
    ]);

    if ($validate->fails()) {
			$dataMensaje = array(
				'status' => 'error',
				'code' => 200,
				'message' => 'El rango de fechas es inválido',
				'errors' => $validate->errors()
			);
    } else {
      $token_nominas_periodos = $request->input('token_nominas_periodos');
      
      $OKNominaPeriodo = isset($token_nominas_periodos) && !empty($token_nominas_periodos);

      if ($OKNominaPeriodo) {
        $queryNominaMain = NominasModelo::join("main_empresas AS emp", "vhum_nominas_main.nomina_empresa", "=", "emp.id")
        ->join("main_empresa_usuario AS empuser", "emp.id", "=", "empuser.empresa")
        ->join("teci_usuarios_catalogo AS users", "empuser.usuario", "=", "users.id")
        ->where([
          'vhum_nominas_main.nomina_status' => FALSE,
          'vhum_nominas_main.token_nominas_periodos' => $token_nominas_periodos,
          'emp.empresa_token' => $empresa,
          'users.usuario_token' => $usuario,
        ])->get();
        
        foreach ($queryNominaMain as $vNom) {
          $queryNominaPago = DB::table("fnzs_pagos_pago AS pay")
          ->join("fnzs_pagos_pago_ordenes_vinculadas AS vinc", "pay.id", "=","vinc.pago_realizado")
          ->join("fnzs_pagos_orden AS order", "vinc.orden_pago_vinculada", "=", "order.id")
          ->join("vhum_nominas_main AS nmain", "order.nomina_main", "=", "nmain.id")
          ->whereNull("order.nomina_en_especie")
          ->where('nmain.token_nominas_periodos',$vNom->token_nominas_periodos)
          ->get();
          
          if (count($queryNominaPago) == 0) {
            $queryNominaPago = DB::table("fnzs_pagos_orden AS order")
            ->join("vhum_nominas_main AS nmain", "order.nomina_main", "=", "nmain.id")
            ->whereNull("order.nomina_en_especie")
            ->where('nmain.token_nominas_periodos',$vNom->token_nominas_periodos)
            ->limit(1)->delete();
          }
          
          $queryNominaEspeciePago = DB::table("fnzs_pagos_pago AS pay")
          ->join("fnzs_pagos_pago_ordenes_vinculadas AS vinc", "pay.id", "=","vinc.pago_realizado")
          ->join("fnzs_pagos_orden AS order", "vinc.orden_pago_vinculada", "=", "order.id")
          ->join("vhum_nominas_main AS nmain", "order.nomina_main", "=", "nmain.id")
          ->join("vhum_nominas_especie AS n_espe", "order.nomina_en_especie", "=", "n_espe.id")
          ->where('nmain.token_nominas_periodos',$vNom->token_nominas_periodos)
          ->get();
          
          if (count($queryNominaEspeciePago) > 0) {
            $queryNominaPago = DB::table("fnzs_pagos_orden AS order")
            ->join("vhum_nominas_main AS nmain", "order.nomina_main", "=", "nmain.id")
            ->join("vhum_nominas_especie AS n_espe", "order.nomina_en_especie", "=", "n_espe.id")
            ->where('nmain.token_nominas_periodos',$vNom->token_nominas_periodos)
            ->limit(1)->delete();
          }

          $queryNominaEspecie = DB::table("vhum_nominas_especie AS n_espe")
          ->join("vhum_nominas_main AS nmain", "n_espe.nomina_main", "=", "nmain.id")
          ->where('nmain.token_nominas_periodos',$vNom->token_nominas_periodos)
          ->get();

          if (count($queryNominaEspecie) > 0) {
            $queryNominaEspecieDesglose = DB::table("vhum_nominas_especie_desglose AS desglo")
            ->join("vhum_nominas_especie AS n_espe", "desglo.nomina_especie", "=", "n_espe.id")
            ->join("vhum_nominas_main AS nmain", "n_espe.nomina_main", "=", "nmain.id")
            ->where('nmain.token_nominas_periodos',$vNom->token_nominas_periodos)
            ->get();

            foreach ($queryNominaEspecieDesglose as $dDesg) {
              $queryNominaEspecieDesglose = DB::table("vhum_nominas_especie_desglose")
              ->where('token_especie_desglose',$dDesg->token_especie_desglose)
              ->limit(1)->delete();
            }

            $queryNominaEspDesglosar = DB::table("vhum_nominas_especie AS n_espe")
            ->join("vhum_nominas_main AS nmain", "n_espe.nomina_main", "=", "nmain.id")
            ->where('nmain.token_nominas_periodos',$vNom->token_nominas_periodos)
            ->limit(1)->delete();
          }
          
          $queryNominaEspecieRecibos = DB::table("vhum_nominas_recibos AS recibos")
          ->join("vhum_nominas_main AS nmain", "recibos.nomina_main", "=", "nmain.id")
          ->where('nmain.token_nominas_periodos',$vNom->token_nominas_periodos)
          ->get();

          foreach ($queryNominaEspecieRecibos as $dnRec) {
            $queryNominaEspecieDesglose = DB::table("vhum_nominas_recibos")
            ->where('token_nomina_recibo',$dnRec->token_nomina_recibo)
            ->limit(1)->delete();
          }

          $queryDeleteNomina = DB::table("vhum_nominas_main")
          ->where("token_nominas_periodos",$vNom->token_nominas_periodos)
          ->limit(1)->delete();

          if ($queryDeleteNomina) {
            $dataMensaje = array('status' => 'success','code' => 200, 'message' => 'Esta nómina ha sido eliminada satisfactoriamente');
          } else {
            $dataMensaje = array('status' => 'error', 'code' => 200, 'message' => 'Esta nómina no se puede eliminar debido a errores internos, intentelo nuevamente o comuniquese a soporte');
          }
          
        }
      } else {
        $dataMensaje = array('status' => 'error', 'code' => 200, 'message' => 'Error al seleccionar nómina, intentelo nuevamente o comuniquese a soporte');
      }
    }
    return response()->json($dataMensaje, $dataMensaje['code']);
  }
}