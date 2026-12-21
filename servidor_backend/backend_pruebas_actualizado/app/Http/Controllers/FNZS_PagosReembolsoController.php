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

class FNZS_PagosReembolsoController extends Controller{
  protected $ordenPagoService;

  public function __construct(OrdenPagoService $ordenPagoService) {
    $this->ordenPagoService = $ordenPagoService;
  }

	public function reembolso_op_lista(Request $request){
    $empresa = $request->get('malchut_ctx')->malchut_hotam;
    $usuario = $request->get('user_auth')->keter_davidic;

    if (!$empresa) {
      return response()->json(['status' => 'error','message' => 'Usuario no autenticado, debe seleccionar una empresa'], 428);
    }

    if (!$usuario) {
      return response()->json(['status' => 'error','message' => 'Usuario no autenticado'], 401);
    }
    
    if (
      $usuario == "ZnRNZzFSSUQ1OE1VM0hYNkxZTjEyQT09OjoxMjM0NTY3ODEyMzQ1Njc4" ||
      $usuario == "WXJpMDJObHVlL1pYSS81RCttUk5SUGx6UWl1NjEvVG1YSlR1Y1puYWk5RFk1T3d3VjFMRExZN3hOTlBxcGE0U3p1ZUM2UTRHVWp4UkFuR241aUxKbHdLU1JLZmFMeXpvK1p3WmZRemkyendCZGY1M0UwM0h2OGhyclRDMytMMnJRRENUUXB4RlRpOWpZeEVpYVR6Nis4b01VaXV0WHpVZ3JzWGg1Q3pGa3lzY0E1VGE2MzM2TjdGU1U0azMvMXFwTVM3YmJMM3p3QTdvYlAxQ3FjUDJVWlRyd09xYWJhUFBLRm1BdXpaVVpXc1Z0UUcxVWtJNDVVTjBjcE1Lb2hIRGpMT2NjYTlNMEtyUW01ZkQ2ckEyWWJTaThxNTZYQkFVTGJVakFVWDFPdVk9OjoxMjM0NTY3ODEyMzQ1Njc4"
    ) {
      $list_reembolso = DB::select("SELECT reem_main.*,emp.zona_horaria FROM terc_reembolso_main AS reem_main  
      JOIN main_empresas AS emp WHERE reem_main.id IN (SELECT reembolso_main FROM fnzs_pagos_orden)
      AND reem_main.status_reem = TRUE AND reem_main.receptor = emp.id
      AND emp.empresa_token = ? ORDER BY reem_main.folio_reem DESC", [$empresa]);
    } else {
      $list_reembolso = DB::table("terc_reembolso_main AS reem_main")
      ->join("fnzs_pagos_orden AS op", "reem_main.id", "=", "op.reembolso_main")
      ->join("main_empresas AS emp", "reem_main.receptor", "=", "emp.id")
      ->join("vhum_empleados_catalogo AS pers", "reem_main.user_emisor", "=", "pers.id")
      ->join("teci_usuarios_catalogo AS users", "pers.id", "=", "users.empleado")
      ->where([
        "reem_main.status_reem" => TRUE,
        "emp.empresa_token" => $empresa,
        "users.usuario_token" => $usuario
      ])->orderBy('reem_main.folio_reem', 'DESC')->get();
    }

    if ($list_reembolso->isEmpty()) {
      $dataMensaje = array(
        'code' => 200,
        'status' => 'error',
        'message' => 'No se encontraron reembolsos registrados'
      );
    } else {
      $JwtAuth = new \App\Helpers\JwtAuth();
      $arrayReem = array();
      foreach ($list_reembolso as $vremb) {
        //da_te_default_timezone_set($vremb->zona_horaria);
        $token_reem = $vremb->token_reem;
        $fecha_solicitud = $vremb->fecha_sistema;
        $date_solicitud = $JwtAuth->mostrarUnixAFechaMexico($vremb->fecha_sistema);

        //$folio_reem = 'REEM-'.$JwtAuth->generarFolio($vremb->folio_reem).'-'.$vremb->post_folio_reem;
        $folio_reem = 'REEM-' . $JwtAuth->generarFolio($vremb->folio_reem);
        if ($vremb->post_folio_reem != NULL) $folio_reem = $folio_reem . '-' . $vremb->post_folio_reem;

        $selectNameEmpEmi = DB::table("terc_reembolso_main AS reem_main")
          ->join("main_empresas AS emp", "reem_main.receptor", "=", "emp.id")
          ->join("sos_personas AS people", "emp.persona", "=", "people.id")
          ->where(["reem_main.token_reem" => $token_reem])->get();

        foreach ($selectNameEmpEmi as $vEmisor) {
          $name_emisor = $vEmisor->abrev_nombre;
          $rfc_gen_emi = $vEmisor->rfc_generico;
          if ($vEmisor->rfc != NULL) {
            $rfc_emp_emi = $JwtAuth->desencriptar($vEmisor->rfc);
          } else {
            $rfc_emp_emi = "---";
          }
          if ($vEmisor->tax_id != NULL) {
            $taxid_emp_emi = $JwtAuth->desencriptar($vEmisor->tax_id);
          } else {
            $taxid_emp_emi = "---";
          }
        }

        $selectPersEmpEmi = DB::table("terc_reembolso_main AS reem_main")
          ->join("main_empresas AS emp", "reem_main.receptor", "=", "emp.id")
          ->join("vhum_empleados_catalogo AS pers", "reem_main.user_emisor", "=", "pers.id")
          ->join("sos_personas AS people", "pers.empleado_name", "=", "people.id")
          ->where(["reem_main.token_reem" => $token_reem])->get();

        foreach ($selectPersEmpEmi as $vPemi) {
          $nombreEmiPers = $JwtAuth->desencriptar($vPemi->paterno) . " " .
            $JwtAuth->desencriptar($vPemi->materno) . " " .
            $JwtAuth->desencriptar($vPemi->nombre);
        }

        $importe_final = 0;

        $ordenesTotal = 0;
        $ordenesVencidas = 0;
        $ordenesPorVencer = 0;
        $ordenesProximas = 0;
        $ordenesPagadas = 0;

        $total_tipo_cambio = 0;
        $moneda_entrante_tkn = "";
        $moneda_entrante_string = "";
        $moneda_entrante_decimales = 0;

        $saldo_total = 0;
        $saldo_total_conversion = 0;
        $saldo_pagado = 0;
        $saldo_pagado_conversion = 0;
        $saldo_por_pagar = 0;
        $saldo_por_pagar_conversion = 0;

        $moneda_saliente_tkn = "";
        $moneda_saliente_string = "";
        $moneda_saliente_decimales = 0;
        $total_reem_saliente = 0;

        $soli_reem = DB::table("terc_reembolso_main AS reem_main")
          ->join("terc_reembolso_solicitud AS reem_soli", "reem_main.id", "=", "reem_soli.reembolso_main")
          ->join("fnzs_pagos_orden AS op", "reem_soli.id", "=", "op.reembolso_solicitud")
          ->join("teci_forma_pago AS fpago", "reem_soli.forma_pago", "=", "fpago.id")
          ->where(["reem_main.token_reem" => $token_reem])
          ->orderBy('reem_soli.folio_solicitud', 'DESC')->get();
        //echo "soli_reem ".count($soli_reem);

        foreach ($soli_reem as $vSoliR) {
          if (($vSoliR->autorizacion_vh == "N" || $vSoliR->autorizacion_vh == "A") && $vSoliR->autorizacion_egr == "A") {
            $ordenesTotal++;
            $folio_solicitud = $vSoliR->folio_solicitud;
            if ($folio_solicitud + (73440) >= time()) {
              $ordenesProximas++;
            } else if (time() > ($folio_solicitud + (73440)) && time() < ($folio_solicitud + (86400))) {
              $ordenesPorVencer++;
            } else if (time() >= ($folio_solicitud + (86400))) {
              $ordenesVencidas++;
            }
            
            $moneda_entrante_tkn = $vSoliR->moneda_entrante;
            $moneda_entrante_string = $vSoliR->moneda_entrante;
            $moneda_entrante_decimales = $JwtAuth->getMonedaAPI($vSoliR->moneda_entrante);

            $saldo_total = $saldo_total + $vSoliR->importe_entrante;
            $saldo_total_conversion = $saldo_total * $vSoliR->tipo_cambio;
            //$saldo_pagar_soli = $vSoliR->importe_entrante;

            $totalPagadoFact = DB::table("fnzs_pagos_pago AS payment")
              ->join("fnzs_pagos_orden AS orden", "payment.orden_pago", "=", "orden.id")
              ->join("terc_reembolso_main AS reem_main", "orden.reembolso_main", "=", "reem_main.id")
              ->join("main_empresas AS emp", "orden.empresa", "=", "emp.id")
              ->where([
                "orden.token_ordenPago" => $vSoliR->token_ordenPago,
                "reem_main.token_reem" => $token_reem,
                "emp.empresa_token" => $empresa
              ])->get();

            if (count($totalPagadoFact) > 0) {
              foreach ($totalPagadoFact as $vPagado) {
                if ($moneda_entrante_tkn == $vPagado->p_moneda) {
                  $saldo_pagado = $saldo_pagado + $vPagado->monto_pago;
                } else {
                  $saldo_pagado = $saldo_pagado + ($vPagado->monto_pago / $vSoliR->tipo_cambio);
                }
                $saldo_pagado_conversion = $saldo_pagado * $vSoliR->tipo_cambio;
              }
            }

            $saldo_por_pagar = $saldo_total - $saldo_pagado;
            $saldo_por_pagar_conversion = $saldo_por_pagar * $vSoliR->tipo_cambio;
            
            $moneda_saliente_tkn = $vSoliR->moneda_saliente;
            $moneda_saliente_string = $vSoliR->moneda_saliente;
            $moneda_saliente_decimales = $JwtAuth->getMonedaAPI($vSoliR->moneda_saliente);
          }
        }

        $row = array(
          "token_reem" => $token_reem,
          "folio_reem" => $folio_reem,
          "fecha_solicitud" => $fecha_solicitud,
          "date_solicitud" => $date_solicitud,
          "name_emisor" => $name_emisor,
          "rfc_gen_emi" => $rfc_gen_emi,
          "rfc_emp_emi" => $rfc_emp_emi,
          "taxid_emp_emi" => $taxid_emp_emi,
          "nombreEmiPers" => $nombreEmiPers,

          "no_ordenes" => $ordenesTotal,
          "ordenesVencidas" => $ordenesVencidas,
          "ordenesPorVencer" => $ordenesPorVencer,
          "ordenesProximas" => $ordenesProximas,
          "ordenesPagadas" => $ordenesPagadas,

          "saldo_pagado" => "$" . number_format($saldo_pagado, $moneda_entrante_decimales, '.', ','),
          "saldo_por_pagar" => "$" . number_format($saldo_por_pagar, $moneda_entrante_decimales, '.', ','),
          "saldo_total" => "$" . number_format($saldo_total, $moneda_entrante_decimales, '.', ','),
          "moneda_entrante" => $moneda_entrante_string,

          "saldo_pagado_conversion" => "$" . number_format($saldo_pagado_conversion, $moneda_saliente_decimales, '.', ','),
          "saldo_por_pagar_conversion" => "$" . number_format($saldo_por_pagar_conversion, $moneda_saliente_decimales, '.', ','),
          "saldo_total_conversion" => "$" . number_format($saldo_total_conversion, $moneda_saliente_decimales, '.', ','),
          "moneda_saliente" => $moneda_saliente_string,
        );
        $arrayReem[] = $row;
      }

      $dataMensaje = array(
        'status' => 'success',
        'code' => 200,
        'list_reem' => $arrayReem,
      );
    }
    return response()->json($dataMensaje, $dataMensaje['code']);
	}

	public function reembolso_op_detalle(Request $request){
    $empresa = $request->get('malchut_ctx')->malchut_hotam;
    $usuario = $request->get('user_auth')->keter_davidic;

    if (!$empresa) {
      return response()->json(['status' => 'error','message' => 'Usuario no autenticado, debe seleccionar una empresa'], 428);
    }

    if (!$usuario) {
      return response()->json(['status' => 'error','message' => 'Usuario no autenticado'], 401);
    }

    $validate = \Validator::make($request->all(),[
      'token_reem' => 'required|string'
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
      $token_reem = $request->input('token_reem');
      
      if ($JwtAuth->usersAdmins($usuario)) {
        $reembolso_main_selected = DB::table("terc_reembolso_main AS reem_main")
        ->join("fnzs_pagos_orden AS pay_orden", "reem_main.id", "=", "pay_orden.reembolso_main")
        ->join("main_empresas AS emp", "reem_main.receptor", "=", "emp.id")
        ->where([
          "reem_main.token_reem" => $token_reem,
          "reem_main.status_reem" => TRUE,
          "emp.empresa_token" => $empresa
        ])->get();
      } else {
        $reembolso_main_selected = DB::table("terc_reembolso_main AS reem_main")
        ->join("fnzs_pagos_orden AS pay_orden", "reem_main.id", "=", "pay_orden.reembolso_main")
        ->join("main_empresas AS emp", "reem_main.receptor", "=", "emp.id")
        ->join("vhum_empleados_catalogo AS pers", "reem_main.user_receptor_fnzs", "=", "pers.id")
        ->join("teci_usuarios_catalogo AS users", "pers.id", "=", "users.empleado")
        ->where([
          "reem_main.token_reem" => $token_reem,
          "reem_main.status_reem" => TRUE,
          "emp.empresa_token" => $empresa,
          "users.usuario_token" => $usuario
        ])->get();
      }

      if ($reembolso_main_selected->isEmpty()) {
        $dataMensaje = array(
          'code' => 200,
          'status' => 'error',
          'message' => 'No se encontraron reembolsos registrados'
        );
      } else {
        $arrayReem = array();
				foreach ($reembolso_main_selected as $vremb) {
					$orden_pago_folio = "ORDP-" . $JwtAuth->generarFolio($vremb->folio_ordenPago);
					if ($vremb->fecha_sistema_ordenp + (73440) >= time()) {
						$modalidad = 'proximos';
					} else if (time() > ($vremb->fecha_sistema_ordenp + (73440)) && time() < ($vremb->fecha_sistema_ordenp + (86400))) {
						$modalidad = 'porvencer';
					} else if (time() >= ($vremb->fecha_sistema_ordenp + (86400))) {
						$modalidad = 'vencidos';
					}

					$selectEmp = DB::select("SELECT emp.id,emp.zona_horaria,emp.root_tkn,pers.id AS userr FROM main_empresas AS emp
				    	JOIN main_empresa_usuario AS empuser JOIN vhum_empleados_catalogo AS pers JOIN teci_usuarios_catalogo AS users WHERE emp.empresa_token = ?
				    	AND emp.id = empuser.empresa AND empuser.empleado = pers.id
				    	AND pers.id = users.empleado AND users.usuario_token = ?", [$empresa, $usuario]);
					//da_te_default_timezone_set($selectEmp[0]->zona_horaria);

					$fecha_solicitud = $JwtAuth->mostrarUnixAFechaMexico($vremb->fecha_sistema);
					$token_reem = $vremb->token_reem;

          $folio_reem = 'REEM-'.$JwtAuth->generarFolio($vremb->folio_reem).($vremb->post_folio_reem != NULL ? '-'.$vremb->post_folio_reem : '');

					//emisor
					$selectNameEmpEmi = DB::table("terc_reembolso_main AS reem_main")
						->join("main_empresas AS emp", "reem_main.receptor", "=", "emp.id")
						->join("sos_personas AS people", "emp.persona", "=", "people.id")
						->where(["reem_main.token_reem" => $vremb->token_reem])->get();

					foreach ($selectNameEmpEmi as $vEmisor) {
						$name_emisor = $vEmisor->abrev_nombre;
						$rfc_gen_emi = $vEmisor->rfc_generico;
            $rfc_emp_emi = $vEmisor->rfc != NULL ? $JwtAuth->desencriptar($vEmisor->rfc) : "---";
            $taxid_emp_emi = $vEmisor->tax_id != NULL ? $JwtAuth->desencriptar($vEmisor->tax_id) : "---";
					}

					$selectPersEmpEmi = DB::table("terc_reembolso_main AS reem_main")
						->join("vhum_empleados_catalogo AS pers", "reem_main.user_emisor", "=", "pers.id")
						->join("sos_personas AS people", "pers.empleado_name", "=", "people.id")
						->where(["reem_main.token_reem" => $vremb->token_reem])->get();

					foreach ($selectPersEmpEmi as $vPemi) {
						$name_pers_emisor = $JwtAuth->desencriptarNombres($vPemi->paterno,$vPemi->materno,$vPemi->nombre);
					}

					$array_solicitudes_general = array();
					$arraySoliPendientes = array();
					$arraySoliPagadas = array();
					$num_lista = 1;

					$importe_total = 0;
					$importe_total_conversion = 0;

					$total_reembolsado = 0;
					$total_reembolsado_conversion = 0;

					$moneda_entrante_string = "";
					$moneda_entrante_string_min = "";
					$moneda_entrante_decimales = 0;

					$moneda_saliente_string = "";
					$moneda_saliente_string_min = "";
					$moneda_saliente_decimales = 0;
					$total_restante = 0;
					$total_restante_conversion = 0;

					$soli_reem = DB::table("terc_reembolso_main AS reem_main")
						->join("terc_reembolso_solicitud AS reem_soli", "reem_main.id", "=", "reem_soli.reembolso_main")
						//->join("fnzs_pagos_orden AS pay_orden","reem_soli.id","=","pay_orden.reembolso_solicitud")
						->join("teci_forma_pago AS fpago", "reem_soli.forma_pago", "=", "fpago.id")
						->where("reem_soli.autorizacion_vh", "!=", NULL)
						->where("reem_soli.autorizacion_vh", "!=", "D")
						->where(["reem_soli.autorizacion_egr" => "A"])
						->where(["reem_main.token_reem" => $token_reem])
						->orderBy('reem_soli.folio_solicitud', 'DESC')->get();

					foreach ($soli_reem as $vSoliR) {
						$fecha_gasto = $JwtAuth->mostrarUnixAFechaMexico($vSoliR->fecha_gasto);
						$fecha_gasto_html = $JwtAuth->convierteEpocFechaHtml($vremb->zona_horaria, $vSoliR->fecha_gasto);

						$autorizacion_vh = $vSoliR->autorizacion_vh;

						$select_list_auth_vh = DB::select("SELECT r_auth.fecha_registro,r_auth.autorizacion_vh,r_auth.comentarios FROM terc_reembolso_autorizacion_vh AS r_auth JOIN terc_reembolso_main AS r_main 
              JOIN terc_reembolso_solicitud AS s_soli WHERE r_auth.reembolso_main = r_main.id AND r_main.token_reem = ? AND r_auth.reembolso_solicitud = s_soli.id 
              AND s_soli.token_solicitud_reem = ?", [$token_reem, $vSoliR->token_solicitud_reem]);

						$max_auth_vh = null;
						$fecha_registro_auth_vh = "";
						$hora_registro_auth_vh = "";
						$comments_auth_vh = "";
						$auth_vh_list_array = array();

						if (count($select_list_auth_vh) > 0) {
							foreach ($select_list_auth_vh as $l_auth) {
								$row_auth_vh = array(
									"autorizacion_vh" => $l_auth->autorizacion_vh,
									"registro_auth_vh" => $JwtAuth->mostrarUnixAFechaMexico($l_auth->fecha_registro),
									"comentarios" => $JwtAuth->desencriptar($l_auth->comentarios)
								);
								$auth_vh_list_array[] = $row_auth_vh;
							}
							if (end($select_list_auth_vh)->autorizacion_vh == "A" || end($select_list_auth_vh)->autorizacion_vh == "N") $max_auth_vh = true;
							if (end($select_list_auth_vh)->autorizacion_vh == "D") $max_auth_vh = false;
							$fecha_registro_auth_vh = $JwtAuth->mostrarUnixAFechaMexico(end($select_list_auth_vh)->fecha_registro);
							$hora_registro_auth_vh = $JwtAuth->mostrarUnixAFechaMexico(end($select_list_auth_vh)->fecha_registro);
							$comments_auth_vh = $JwtAuth->desencriptar(end($select_list_auth_vh)->comentarios);
						}

						$autorizacion_egr = null;
						if ($vSoliR->autorizacion_egr == "A") $autorizacion_egr = true;
						if ($vSoliR->autorizacion_egr == "D") $autorizacion_egr = false;

						$select_list_auth_egr = DB::select("SELECT r_auth.fecha_registro,r_auth.autorizacion_egr,r_auth.comentarios 
                            FROM terc_reembolso_autorizacion_egr AS r_auth JOIN terc_reembolso_main AS r_main JOIN terc_reembolso_solicitud AS s_soli
                            WHERE r_auth.reembolso_main = r_main.id AND r_main.token_reem = ? AND r_auth.reembolso_solicitud = s_soli.id 
                            AND s_soli.token_solicitud_reem = ?", [$token_reem, $vSoliR->token_solicitud_reem]);

						$max_auth_egr = null;
						$fecha_registro_auth_egr = "";
						$hora_registro_auth_egr = "";
						$comments_auth_egr = "";
						if (count($select_list_auth_egr) > 0) {
							if (end($select_list_auth_egr)->autorizacion_egr == "A") $max_auth_egr = true;
							if (end($select_list_auth_egr)->autorizacion_egr == "D") $max_auth_egr = false;
							$fecha_registro_auth_egr = $JwtAuth->mostrarUnixAFechaMexico(end($select_list_auth_egr)->fecha_registro);
							$hora_registro_auth_egr = $JwtAuth->mostrarUnixAFechaMexico(end($select_list_auth_egr)->fecha_registro);
							$comments_auth_egr = $JwtAuth->desencriptar(end($select_list_auth_egr)->comentarios);
						}

						$fecha_respuesta_autorizacion = $JwtAuth->mostrarUnixAFechaMexico($vSoliR->tiempo_respuesta_autorizacion);
						$time_respuesta_autorizacion = "";
						if ($vSoliR->tiempo_respuesta_autorizacion > time()) {
							$time_inicial_autorizacion = $vSoliR->tiempo_respuesta_autorizacion - time();
							$days_autorizacion = floor($time_inicial_autorizacion / (60 * 60 * 24));
							$time_inicial_autorizacion %= (60 * 60 * 24);
							$hours_autorizacion = floor($time_inicial_autorizacion / (60 * 60));
							$time_inicial_autorizacion %= (60 * 60);
							$min_autorizacion = floor($time_inicial_autorizacion / 60);
							$time_inicial_autorizacion %= 60;
							$sec_autorizacion = $time_inicial_autorizacion;
							$time_respuesta_autorizacion = $days_autorizacion . " días,$hours_autorizacion:$min_autorizacion:$sec_autorizacion"; // 
						} else {
							$time_respuesta_autorizacion = "tiempo de respuesta terminado";
						}

						$listAnexosSoli = array();
						$selectAnexosReem = DB::table("sos_documentos AS docs")
							->join("terc_reembolso_main AS main", "docs.reembolso_main", "=", "main.id")
							->join("terc_reembolso_solicitud AS reem_soli", "docs.reembolso_solicitud", "=", "reem_soli.id")
							->where([
								"docs.status_documento" => TRUE,
								"docs.tipo_documento" => "an",
								"main.token_reem" => $token_reem,
								"reem_soli.token_solicitud_reem" => $vSoliR->token_solicitud_reem,
							])->get();

						foreach ($selectAnexosReem as $vDoc) {
							$token_docs = $vDoc->token_documento;
							$tipo_doc = $vDoc->tipo_documento;
							$ext_doc = $vDoc->extension_documento;

							$filepath_old = $vremb->root_tkn . "/0010-reem/" . $folio_reem . "/anexos";
							$filepath_new = $vremb->root_tkn . "/0010-reem/" . $folio_reem . "/" . $JwtAuth->generarFolio($vSoliR->folio_solicitud) . "/anexos";
							$archivo_old = Storage::path('public/root/' . $filepath_old . '/' . $JwtAuth->desencriptar($vDoc->nombre_documento));
							$archivo_new = Storage::path('public/root/' . $filepath_new . '/' . $JwtAuth->desencriptar($vDoc->nombre_documento));

							if (file_exists($archivo_old)) {
								$extension = pathinfo($archivo_old, PATHINFO_EXTENSION);
								$name_documento = $JwtAuth->desencriptar($vDoc->nombre_documento);
								if ($extension == 'pdf') {
									$base64 = $JwtAuth->encriptaBase64Pdf($archivo_old);
									$html = '<iframe src="' . $base64 . '" style="border-radius:25px!important;" width="100%" height="100%"></iframe>';
								}

								if ($extension == 'xml') {
									$base64 = $JwtAuth->encriptaBase64Pdf($archivo_old);
									$html = file_get_contents($archivo_old);
								}

								if ($extension == 'jpg' || $extension == 'png') {
									$base64 = $JwtAuth->encriptaBase64($archivo_old);
									$html = '<img class="responsive-img materialboxed imag2" style="border-radius: 25px!important;" src="' . $base64 . '">';
								}
							} else if (file_exists($archivo_new)) {
								$extension = pathinfo($archivo_new, PATHINFO_EXTENSION);
								$name_documento = $JwtAuth->desencriptar($vDoc->nombre_documento);
								if ($extension == 'pdf') {
									$base64 = $JwtAuth->encriptaBase64Pdf($archivo_new);
									$html = '<iframe src="' . $base64 . '" style="border-radius:25px!important;" width="100%" height="100%"></iframe>';
								}

								if ($extension == 'xml') {
									$base64 = $JwtAuth->encriptaBase64Pdf($archivo_new);
									$html = file_get_contents($archivo_new);
								}

								if ($extension == 'jpg' || $extension == 'png') {
									$base64 = $JwtAuth->encriptaBase64($archivo_new);
									$html = '<img class="responsive-img materialboxed imag2" style="border-radius: 25px!important;" src="' . $base64 . '">';
								}
							} else {
								$name_documento = $JwtAuth->desencriptar($vDoc->nombre_documento) . " (inexistente)";
								$archivo = Storage::path('public/settings/dont_exist_evidencia.png');
								$extension = pathinfo($archivo, PATHINFO_EXTENSION);
								$base64 = $JwtAuth->encriptaBase64($archivo);
								$html = '<img class="responsive-img materialboxed imag2" style="border-radius: 25px!important;" src="' . $base64 . '">';
							}

							$rowDet = array(
								"token_docs" => $token_docs,
								"ext_doc" => $extension,
								"name_documento" => $name_documento,
								"html" => $html,
							);
							$listAnexosSoli[] = $rowDet;
						}
						//echo $vSoliR->proveedor;
						$tkn_prov = "";
						$name_prov = "";
						$rfc_generico_prov = "";
						$rfc_prov = "";
						$taxid_prov = "";
						if ($vSoliR->pagado_a == "prov" && $vSoliR->proveedor != NULL) {
							$soli_r_prov = DB::table("terc_reembolso_solicitud AS reem_soli")
								->join("terc_reembolso_main AS rmain", "reem_soli.reembolso_main", "=", "rmain.id")
								->join("eegr_catalogo_proveedores AS cprov", "reem_soli.proveedor", "=", "cprov.id")
								->join("sos_personas AS prov", "cprov.proveedor", "=", "prov.id")
								->join("teci_forma_pago AS fpago", "reem_soli.forma_pago", "=", "fpago.id")
								->where([
									"reem_soli.token_solicitud_reem" => $vSoliR->token_solicitud_reem,
									"rmain.token_reem" => $token_reem
								])->get();

							foreach ($soli_r_prov as $sr_prov) {
								$tkn_prov = $sr_prov->token_cat_proveedores;
								$name_prov = $JwtAuth->desencriptar($sr_prov->nombre_extendido);

								$rfc_generico_prov = $sr_prov->rfc_generico;

								if ($sr_prov->rfc != NULL) {
									$rfc_prov = $JwtAuth->desencriptar($sr_prov->rfc);
								} else {
									$rfc_prov = "---";
								}

								if ($sr_prov->tax_id != NULL) {
									$taxid_prov = $JwtAuth->desencriptar($sr_prov->tax_id);
								} else {
									$taxid_prov = "---";
								}
							}
						}

						$moneda_entrante_string = $vSoliR->moneda_entrante;
						$moneda_entrante_string_min = $vSoliR->moneda_entrante;
						$moneda_entrante_decimales = $JwtAuth->getMonedaAPI($vSoliR->moneda_entrante);

						$moneda_origen_tkn = $vSoliR->moneda_entrante;
						$moneda_origen_codigo = $vSoliR->moneda_entrante;
						$moneda_origen_name = $vSoliR->moneda_entrante;
						$moneda_origen_decimales = $JwtAuth->getMonedaAPI($vSoliR->moneda_entrante);

						$importe_total = $importe_total + $vSoliR->importe_entrante;
						$importe_total_conversion = $importe_total * $vSoliR->tipo_cambio;

						$moneda_saliente_string = $vSoliR->moneda_saliente;
						$moneda_saliente_string_min = $vSoliR->moneda_saliente;
						$moneda_saliente_decimales = $JwtAuth->getMonedaAPI($vSoliR->moneda_saliente);

						$moneda_final_tkn = $vSoliR->moneda_saliente;
						$moneda_final_codigo = $vSoliR->moneda_saliente;
						$moneda_final_name = $vSoliR->moneda_saliente;
						$moneda_final_decimales = $JwtAuth->getMonedaAPI($vSoliR->moneda_saliente);

						$saldototalPagadoFact = 0;
						$totalPagadoFact = DB::table("fnzs_pagos_pago AS payment")
						->join("fnzs_pagos_pago_ordenes_vinculadas AS vinc", "payment.id", "=", "vinc.pago_realizado")
						->join("fnzs_pagos_orden AS orden", "vinc.orden_pago_vinculada", "=", "orden.id")
						->join("terc_reembolso_main AS reem_main", "orden.reembolso_main", "=", "reem_main.id")
						->join("main_empresas AS emp", "orden.empresa", "=", "emp.id")
						->join("main_empresa_usuario AS empuser", "emp.id", "=", "empuser.empresa")
						->join("teci_usuarios_catalogo AS users", "empuser.usuario", "=", "users.id")
						->where([
							"orden.token_ordenPago" => $vremb->token_ordenPago,
							"reem_main.token_reem" => $token_reem,
							"emp.empresa_token" => $empresa,
							"users.usuario_token" => $usuario
						])->get();

						if (count($totalPagadoFact) > 0) {
							foreach ($totalPagadoFact as $vPagado) {
								if ($moneda_origen_tkn == $vPagado->p_moneda) {
									$total_reembolsado = $total_reembolsado + $vPagado->monto_pago;
									$saldototalPagadoFact = $saldototalPagadoFact + $vPagado->monto_pago;
								} else {
									$total_reembolsado = $total_reembolsado + ($vPagado->monto_pago / $vSoliR->tipo_cambio);
									$saldototalPagadoFact = $saldototalPagadoFact + ($vPagado->monto_pago / $vSoliR->tipo_cambio);
								}
								$total_reembolsado_conversion = $total_reembolsado * $vSoliR->tipo_cambio;
							}
						} else {
							$saldototalPagadoFact = round(0);
						}

						$positionResta = $vSoliR->importe_entrante - $saldototalPagadoFact;

						$arrayPagosRegistrados = array();
						$num_lista_pagos = 1;
						$listaPagos = DB::select("SELECT payment.token_pagos,payment.folio_pagos,payment.fecha_sistema,payment.fecha_pago,payment.cuenta_bancaria,payment.cuenta_monedero,payment.caja,payment.monto_pago,payment.tipo_cambio,
              payment.forma_pago,payment.metodo_pago,payment.p_moneda,payment.concepto,payment.almacen,payment.personal_pago,payment.personal_autoriza,payment.empresa,payment.status_pagos,payment.fecha_deletePagos,payment.pago_autorizado 
              FROM fnzs_pagos_pago AS payment JOIN fnzs_pagos_pago_ordenes_vinculadas AS vinc JOIN fnzs_pagos_orden AS ordenp WHERE payment.id = vinc.pago_realizado AND vinc.orden_pago_vinculada = ordenp.id AND ordenp.token_ordenPago = ?",
							[$vremb->token_ordenPago]
						);

						foreach ($listaPagos as $resListaPagos) {
							$orden_pago_fecha_registro = $resListaPagos->fecha_sistema;

							$token_forma_pago = null;
							$clave_forma_pago = null;
							$forma_pago = null;

							if ($resListaPagos->forma_pago != NULL) {
								$pagosformaPago = DB::select("SELECT token_formapago,clave,forma FROM teci_forma_pago WHERE id = ?", [$resListaPagos->forma_pago]);
								$token_forma_pago = end($pagosformaPago)->token_formapago;
								$clave_forma_pago = end($pagosformaPago)->clave;
								$forma_pago = end($pagosformaPago)->forma;
							}

							$token_metodopago = null;
							$abrev_metodo_pago = null;
							$metodo_pago_name = null;
							if ($resListaPagos->metodo_pago != NULL) {
								$pagosmetodoPago = DB::select("SELECT token_metodopago,abrev,metodo FROM teci_metodo_pago WHERE id = ?", [$resListaPagos->metodo_pago]);
								$token_metodopago = end($pagosmetodoPago)->token_metodopago;
								$abrev_metodo_pago = end($pagosmetodoPago)->abrev;
								$metodo_pago_name = end($pagosmetodoPago)->metodo;
							}

							$namePersonalPaga = DB::table("vhum_empleados_catalogo AS pers")
								->join("sos_personas AS people", "pers.empleado_name", "people.id")
								->where([
									'pers.id' => $resListaPagos->personal_pago,
								])->get();

							if ($JwtAuth->desencriptar($namePersonalPaga[0]->img_perfil) == 'default-profile.png') {
								$img_perfil_paga = $JwtAuth->encriptaBase64(Storage::path('public/settings/' . $JwtAuth->desencriptar($namePersonalPaga[0]->img_perfil)));
							} else {
								$img_perfil_paga = $JwtAuth->encriptaBase64(Storage::path('public/root/' . $selectEmp[0]->root_tkn . '/0004-vhm/catalogos/employees/' .
									$JwtAuth->desencriptar($namePersonalPaga[0]->img_perfil) . '/' . $JwtAuth->desencriptar($namePersonalPaga[0]->img_perfil) . '-profile.png'));
							}

							$nombre_completo_paga = $JwtAuth->desencriptar($namePersonalPaga[0]->paterno) . " " .
								$JwtAuth->desencriptar($namePersonalPaga[0]->materno) . " " . $JwtAuth->desencriptar($namePersonalPaga[0]->nombre);

							$namePersonalAutoriza = DB::table("vhum_empleados_catalogo AS pers")
								->join("sos_personas AS people", "pers.empleado_name", "people.id")
								->where([
									'pers.id' => $resListaPagos->personal_autoriza,
								])->get();

							if ($JwtAuth->desencriptar($namePersonalAutoriza[0]->img_perfil) == 'default-profile.png') {
								$img_perfil_autoriza = $JwtAuth->encriptaBase64(Storage::path('public/settings/' . $JwtAuth->desencriptar($namePersonalAutoriza[0]->img_perfil)));
							} else {
								$img_perfil_autoriza = $JwtAuth->encriptaBase64(Storage::path('public/root/' . $selectEmp[0]->root_tkn . '/0004-vhm/catalogos/employees/' .
									$JwtAuth->desencriptar($namePersonalAutoriza[0]->img_perfil) . '/' . $JwtAuth->desencriptar($namePersonalAutoriza[0]->img_perfil) . '-profile.png'));
							}

							$nombre_completo_autoriza = $JwtAuth->desencriptar($namePersonalAutoriza[0]->paterno) . " " .
								$JwtAuth->desencriptar($namePersonalAutoriza[0]->materno) . " " . $JwtAuth->desencriptar($namePersonalAutoriza[0]->nombre);

							$selectCuentas = array();
							$detalleMonedero = array();
							$cajacaja = array();
							$medio_pago = "";
							$medio_de_pago = "";
							$name_caja = "---";
							$name_cuenta_banc = "---";
							$name_cuenta_mone = "---";

							if ($resListaPagos->caja != NULL) {
								$medio_pago = "caja";
								$medio_de_pago = "caja";
								$tknCaja = DB::select("SELECT token_caja FROM fnzs_catalogos_caja WHERE id = ?", [$resListaPagos->caja]);

								$cajaPago = CajaModelo::join("in_egr_establecimientos_catalogo AS alm", "caja.almacen", "alm.id")
									->join("teci_direcciones AS dirubica", "alm.ubicacion", "dirubica.id")
									->join("in_egr_establecimientos_responsables AS respons", "caja.id", "respons.caja")
									->join("vhum_empleados_catalogo AS persnl", "respons.responsable", "persnl.id")
									->join("sos_personas AS people", "persnl.personal", "people.id")
									->join("teci_usuarios_catalogo AS users", "persnl.usuario", "users.id")
									//->where('respons.almacen','alm.id')
									->where([
										"caja.serv_ingresos" => TRUE,
										"caja.token_caja" => $tknCaja[0]->token_caja,
										"caja.empresa" => $selectEmp[0]->id,
										'users.usuario_token' => $usuario
									])->get();

								foreach ($cajaPago as $resultCaja) {
									$name_caja = $JwtAuth->generar($resultCaja->no_caja) . " (" . $JwtAuth->desencriptar($resultCaja->alias_caja) . ")";
									$arrayCaja = array(
										"token_caja" => $resultCaja->token_caja,
										"alias_caja" => $JwtAuth->desencriptar($resultCaja->alias_caja),
										"caja" => $JwtAuth->generar($resultCaja->no_caja),
									);

									$cajacaja[] = $arrayCaja;
								}
							}

							if ($resListaPagos->cuenta_bancaria != NULL) {
								$medio_pago = "cuenta_bancaria";
								$medio_de_pago = "cuenta bancaria";
								$tknCuenta = DB::select("SELECT token_cuenta FROM fnzs_catalogos_cuentas WHERE id = ?", [$resListaPagos->cuenta_bancaria]);

								$arrayContrato = array();
								$arrayCuenta = array();
								$arrayClabeInetr = array();
								$arraySucursal = array();
								$arrayTitular = array();
								$arrayOpcionAdicional = array();

								$respCuenta = CuentBancModelo::join("teci_bancos AS bank", "fnzs_catalogos_cuentas.banco", "bank.id")
									->join("vhum_empleados_catalogo AS pers", "fnzs_catalogos_cuentas.responsable", "pers.id")
									->join("teci_usuarios_catalogo AS users", "pers.id", "users.empleado")
									->where([
										'fnzs_catalogos_cuentas.status' => TRUE,
										'fnzs_catalogos_cuentas.egresos' => TRUE,
										'fnzs_catalogos_cuentas.token_cuenta' => $tknCuenta[0]->token_cuenta,
										'fnzs_catalogos_cuentas.empresa' => $selectEmp[0]->id,
										'users.usuario_token' => $usuario
									])
									->orwhere([
										'fnzs_catalogos_cuentas.status' => TRUE,
										'fnzs_catalogos_cuentas.v_humano' => TRUE,
										'fnzs_catalogos_cuentas.token_cuenta' => $tknCuenta[0]->token_cuenta,
										'fnzs_catalogos_cuentas.empresa' => $selectEmp[0]->id,
										'users.usuario_token' => $usuario
									])->get();

								if (count($respCuenta) != 0) {
									foreach ($respCuenta as $resCuentas) {
										//da_te_default_timezone_set($selectEmp[0]->zona_horaria);
										$claveBanco = $resCuentas->clave;
										$tknBancos = $resCuentas->token_bancos;

										$arrayStatusContrato = array(
											"status" => false,
											"no_contrato" => $resCuentas->contrato,
											"no_contrato_encrypt" => $resCuentas->contrato,
										);
										$arrayContrato[] = $arrayStatusContrato;

										$arrayStatusCuenta = array(
											"status" => false,
											"no_cuenta" => $resCuentas->cuenta,
											"no_cuenta_encrypt" => $resCuentas->cuenta,
										);
										$name_cuenta_banc = $JwtAuth->generar($resCuentas->folio_cuenta);
										$arrayCuenta[] = $arrayStatusCuenta;

										$arrayStatusClabInt = array(
											"status" => false,
											"clabe_inter" => $resCuentas->clabe_inter,
											"clabe_inter_encrypt" => $resCuentas->clabe_inter,
										);
										$arrayClabeInetr[] = $arrayStatusClabInt;

										if ($resCuentas->titular == '') {
											$titular = utf8_decode($JwtAuth->desencriptar('---'));
										} else {
											$titular = utf8_decode($JwtAuth->desencriptar($resCuentas->titular));
										}

										if ($resCuentas->opciones_adicionales != '-') {
											//echo $JwtAuth->desencriptar($resCuentas->opciones_adicionales);
											$optAdicional = json_decode($JwtAuth->desencriptar($resCuentas->opciones_adicionales));
											for ($i = 0; $i < count($optAdicional); $i++) {
												$optionAddc = array(
													"clave" => $optAdicional[$i]->clave,
													"valor" => $optAdicional[$i]->valor
												);
												$arrayOpcionAdicional[] = $optionAddc;
											}
										}

										if ($resCuentas->egresos == TRUE) {
											$egresos = true;
										} else {
											$egresos = false;
										}

										if ($resCuentas->v_humano == TRUE) {
											$v_humano = true;
										} else {
											$v_humano = false;
										}

										$sucursal = utf8_decode($JwtAuth->desencriptar($resCuentas->sucursal));

										$arrayCuentas = array(
											"token_cuenta" => $resCuentas->token_cuenta,
											"token_bancos" => $resCuentas->token_bancos,
											"nameBanco" => $resCuentas->clave . " - " . $resCuentas->nombre_comercial,
											"alta_cuenta" => $JwtAuth->mostrarUnixAFechaMexico($resCuentas->fecha_alta_cuenta),
											"folio" => $JwtAuth->generar($resCuentas->folio_cuenta),
											"contrato" => $arrayContrato,
											"cuenta" => $arrayCuenta,
											"clabe_inter" => $arrayClabeInetr,
											"sucursal" => $sucursal,
											"titular" => $titular,
											"moneda" =>  $resCuentas->moneda,
											"egresos" => $egresos,
											"v_humano" => $v_humano,
											"vigencia" => $JwtAuth->mostrarUnixAFechaMexico($resCuentas->vigencia),
											"opciones_adicionales" => $arrayOpcionAdicional,
										);

										$selectCuentas[] = $arrayCuentas;
									}
								}
							}

							if ($resListaPagos->cuenta_monedero != NULL) {
								$medio_pago = "cuenta_monedero_elect";
								$medio_de_pago = "cuenta de monedero electrónico";
								$arrayOpcionAdicionalMon = array();
								$idCuentaMonedero = DB::select("SELECT token_cuentamonedero FROM fnzs_catalogos_cuentas_monedero WHERE id = ?", [$resListaPagos->cuenta_monedero]);

								$respMonedero = CuentaMonederoModelo::join("vhum_empleados_catalogo AS pers", "fnzs_catalogos_cuentas_monedero.responsable", "pers.id")
                ->join("teci_usuarios_catalogo AS users", "pers.id", "users.empleado")
                ->where([
                  'fnzs_catalogos_cuentas_monedero.status' => TRUE,
                  'fnzs_catalogos_cuentas_monedero.token_cuentamonedero' => $idCuentaMonedero[0]->token_cuentamonedero,
                  'fnzs_catalogos_cuentas_monedero.empresa' => $selectEmp[0]->id,
                  'users.usuario_token' => $usuario
                ])
                ->where([
                  'fnzs_catalogos_cuentas_monedero.egresos' => TRUE
                ])
                ->orwhere([
                  'fnzs_catalogos_cuentas_monedero.v_humano' => TRUE
                ])->get();

								foreach ($respMonedero as $resMonedero) {
									$cuenta_bancaria = '';
									$name_cuenta = '';
									$token_caja = '';
									$folio_caja = '';
									$alias_caja = '';

									//da_te_default_timezone_set($selectEmp[0]->zona_horaria);

									if ($resMonedero->cuenta_banco != '') {
										$tknCount = DB::select("SELECT token_cuenta FROM cuenta WHERE id = ? ", [$resMonedero->cuenta_banco]);
										$cuentaBancoMon = CuentBancModelo::join("main_empresas AS emp", "cuenta.empresa", "emp.id")
											->join("main_empresa_usuario AS empuser", "emp.id", "empuser.empresa")
											->join("teci_usuarios_catalogo AS users", "empuser.usuario", "users.id")
											->where([
												'cuenta.status' => TRUE,
												'cuenta.token_cuenta' => $tknCount[0]->token_cuenta,
												'emp.empresa_token' => $empresa,
												'users.usuario_token' => $usuario
											])->get();
										foreach ($cuentaBancoMon as $resCuentaMon) {
											$cuenta_bancaria = $resCuentaMon->token_cuenta;
											$name_cuenta = $JwtAuth->desencriptar($resCuentaMon->cuenta);
										}
									}

									if ($resMonedero->caja != '') {
										$tokenCaja = DB::select("SELECT token_caja FROM caja WHERE id = ? ", [$resMonedero->caja]);
										$cajaMonedero = CajaModelo::join("main_empresas AS emp", "caja.empresa", "emp.id")
											->join("main_empresa_usuario AS empuser", "emp.id", "empuser.empresa")
											->join("teci_usuarios_catalogo AS users", "empuser.usuario", "users.id")
											->where([
												'caja.status' => TRUE,
												'caja.token_caja' => $tokenCaja[0]->token_caja,
												'emp.empresa_token' => $empresa,
												'users.usuario_token' => $usuario
											])->get();

										foreach ($cajaMonedero as $resCajaMon) {
											$token_caja = $resCajaMon->token_caja;
											$folio_caja = $JwtAuth->generar($resCajaMon->no_caja);
											$alias_caja = $JwtAuth->desencriptar($resCajaMon->alias_caja);
										}
									}

									$referencia = $resMonedero->referencia;
									$cuenta_monedero = $resMonedero->cuenta;
									$clabeInter = $resMonedero->clabe_inter;
									$titular = $JwtAuth->desencriptar($resMonedero->titular);

									if ($resMonedero->egresos == TRUE) {
										$egresos = true;
									} else {
										$egresos = false;
									}

									if ($resMonedero->v_humano == TRUE) {
										$v_humano = true;
									} else {
										$v_humano = false;
									}

									$selectManejCuenta = DB::table('fnzs_catalogos_cuentas_manejo AS man_count')
										->join("fnzs_catalogos_cuentas_monedero AS countMon", "man_count.cuenta_monedero", "countMon.id")
										->join("main_empresas AS emp", "man_count.empresa", "emp.id")
										->join("main_empresa_usuario AS empuser", "emp.id", "empuser.empresa")
										->join("vhum_empleados_catalogo AS pers", "empuser.empleado", "pers.id")
										->join("sos_personas AS people", "pers.empleado_name", "people.id")
										->join("teci_usuarios_catalogo AS users", "pers.id", "users.empleado")
										->where([
											'man_count.cuenta_bancaria' => NULL,
											'countMon.token_cuentamonedero' => $resMonedero->token_cuentamonedero,
											'emp.empresa_token' => $empresa,
											'users.usuario_token' => $usuario
										])->get();

									foreach ($selectManejCuenta as $resOpciones) {
										if ($resOpciones->chequera == TRUE) {
											$chequera = true;
										} else {
											$chequera = false;
										}

										if ($resOpciones->credito == TRUE) {
											$credito = true;
										} else {
											$credito = false;
										}

										if ($resOpciones->debito == TRUE) {
											$debito = true;
										} else {
											$debito = false;
										}

										$arrayOptions = array(
											"token_manejocuentas" => $resOpciones->token_manejocuentas,
											"chequera" => $chequera,
											"credito" => $credito,
											"debito" => $debito,
											"valorManejo" => $resOpciones->clave_referencia,
											"token_personal" => $resOpciones->pers_token,
											"nombre_completo" => $JwtAuth->desencriptar($resOpciones->paterno)
												. " " . $JwtAuth->desencriptar($resOpciones->materno)
												. " " . $JwtAuth->desencriptar($resOpciones->nombre),
										);
										$arrayOpcionAdicional[] = $arrayOptions;
									}

									$arrayMonedero = array(
										'token_cuentaMon' => $resMonedero->token_cuentamonedero,
										'fecha_alta_cuentamoned' => $JwtAuth->mostrarUnixAFechaMexico($resMonedero->fecha_alta_cuentamoned),
										'folio' => $JwtAuth->generar($resMonedero->folio_cuentmon),

										'cuenta_bancaria' =>  $cuenta_bancaria,
										'name_cuenta_bancaria' =>  $name_cuenta,

										'token_caja' => $token_caja,
										'folio_caja' => $folio_caja,
										'alias_caja' => $alias_caja,

										'referencia' => $referencia,
										'cuenta_monedero' => $cuenta_monedero,
										'cuenta_monedero_encrypt' => $cuenta_monedero,
										'clabe_inter' => $clabeInter,
										'titular' => $titular,
										'moneda' => $resMonedero->moneda,
										'egresos' => $egresos,
										'v_humano' => $v_humano,
										'vigencia' => $JwtAuth->mostrarUnixAFechaMexico($resMonedero->vigencia),
										'opciones_adicionales' => $arrayOpcionAdicionalMon,
									);
									$name_cuenta_mone = $JwtAuth->generar($resMonedero->folio_cuentmon);
									$detalleMonedero[] = $arrayMonedero;
								}
							}

							$arrayEvidencias = array();
							$rutaDocsPay = $selectEmp[0]->root_tkn . "/0003-fnzs/ordenes_pagos/" . $orden_pago_fecha_registro . "-" . $orden_pago_folio . "/" .
								$orden_pago_fecha_registro . "-" . $orden_pago_folio . "-PAY-" . $JwtAuth->generarFolio($resListaPagos->folio_pagos) . '-';
							//echo $rutaDocsPay; 	
							/*$evidenciasPagos = DB::select("SELECT evidence.nombre_documento FROM sos_documentos AS evidence JOIN fnzs_pagos_pago AS payment 
				    		    WHERE evidence.pago = payment.id AND payment.token_pagos = ?",[$resListaPagos->token_pagos]);*/

							$evidenciasPagos = DB::table("sos_documentos AS evidence")
								->join("fnzs_pagos_pago AS payment", "evidence.pago", "=", "payment.id")
								->where(["payment.token_pagos" => $resListaPagos->token_pagos])
								->get();

							foreach ($evidenciasPagos as $evidFor) {
								if (file_exists(Storage::path('public/root/' . $rutaDocsPay . $JwtAuth->desencriptar($evidFor->nombre_documento)))) {
									$fiscalB64 = $JwtAuth->encriptaBase64Pdf(Storage::path('public/root/' . $rutaDocsPay . $JwtAuth->desencriptar($evidFor->nombre_documento)));
									$evidDoc = '<iframe src="' . $fiscalB64 . '" width="100%" height="400px"></iframe>';
									$evidName = $JwtAuth->desencriptar($evidFor->nombre_documento);
									$arrayEach = array(
										"evidDoc" => $evidDoc,
										"evidName" => $evidName,
									);
									$arrayEvidencias[] = $arrayEach;
								}
							}

							//$saldo_tipo_cambio = DB::select("SELECT FORMAT(?,?) AS saldoFormat",[$resListaPagos->tipo_cambio,$decimalesMoneda[0]->decimales]);

							$pago_autorizado = null;
							if ($resListaPagos->pago_autorizado == "F") $pago_autorizado = false;
							if ($resListaPagos->pago_autorizado == "V") $pago_autorizado = true;

							if ($resListaPagos->token_monedas == $moneda_origen_tkn) {
								$monto_formato = "$" . number_format($resListaPagos->monto_pago, $moneda_origen_decimales, '.', ',') . " " . $moneda_origen_codigo;
								$monto_formato_conversion = "$" . number_format($resListaPagos->monto_pago * $resListaPagos->tipo_cambio, $moneda_final_decimales, '.', ',') . " " . $moneda_final_codigo;

								$monto_simple = number_format($resListaPagos->monto_pago, $moneda_origen_decimales, '.', '') . " " . $moneda_origen_codigo;
								$monto_simple_conversion = number_format($resListaPagos->monto_pago * $resListaPagos->tipo_cambio, $moneda_final_decimales, '.', '') . " " . $moneda_final_codigo;
							} else {
								$monto_formato_conversion = "$" . number_format($resListaPagos->monto_pago, $moneda_final_decimales, '.', ',') . " " . $moneda_final_codigo;
								$monto_formato = "$" . number_format($resListaPagos->monto_pago / $vSoliR->tipo_cambio, $moneda_origen_decimales, '.', ',') . " " . $moneda_origen_codigo;

								$monto_simple_conversion = number_format($resListaPagos->monto_pago, $moneda_final_decimales, '.', '') . " " . $moneda_final_codigo;
								//$monto_simple = floatval($resListaPagos->monto_pago / $vSoliR->tipo_cambio)." ".$moneda_origen_codigo;
								$monto_simple = number_format($resListaPagos->monto_pago / $vSoliR->tipo_cambio, $moneda_final_decimales, '.', '') . " " . $moneda_origen_codigo;
							}

							$arrayEachPagohs = array(
								"num_lista" => $num_lista_pagos,
								//"nombre_documento" => $JwtAuth->desencriptar($resListaPagos->nombre_documento),
								"token_pagos" => $resListaPagos->token_pagos,
								"folio_pagos" => $JwtAuth->generar($resListaPagos->folio_pagos),
								"fecha_sistema" => $JwtAuth->mostrarUnixAFechaMexico($resListaPagos->fecha_sistema),
								"fecha_pago" => $JwtAuth->mostrarUnixAFechaMexico($resListaPagos->fecha_pago),
								"medio_pago" => $medio_pago,
								"medio_de_pago" => $medio_de_pago,
								"name_caja" => $name_caja,
								"name_cuenta_banc" => $name_cuenta_banc,
								"name_cuenta_mone" => $name_cuenta_mone,
								"caja" => $cajacaja,
								"cuenta_bancaria" => $selectCuentas,
								"cuenta_monedero" => $detalleMonedero,

								"formatMonto" => $monto_formato,
								"formatMonto_conversion" => $monto_formato_conversion,
								"monto_pago" => $monto_simple,
								"monto_pago_conversion" => $monto_simple_conversion,

								"tipo_cambio" => number_format($resListaPagos->tipo_cambio, $moneda_entrante_decimales, '.', ''),
								"token_forma_pago" => $token_forma_pago,
								"clave_forma_pago" => $clave_forma_pago,
								"forma_pago" => $forma_pago,
								"token_metodopago" => $token_metodopago,
								"abrev_metodo_pago" => $abrev_metodo_pago,
								"metodo_pago" => $metodo_pago_name,
								"moneda_token_monedas" => $resListaPagos->p_moneda,
								"moneda_codigo" => $resListaPagos->p_moneda,
								"moneda" => $JwtAuth->getMonedaAPI($resListaPagos->p_moneda),
								//"img_perfil_paga" => $img_perfil_paga,
								"nombre_completo_paga" => $nombre_completo_paga,
								"personal_autoriza" => $img_perfil_autoriza,
								"pago_autorizado" => $pago_autorizado,
								"personal_autoriza" => $nombre_completo_autoriza,
								"evidencias" => $arrayEvidencias,
							);

							$arrayPagosRegistrados[] = $arrayEachPagohs;
							++$num_lista_pagos;
						}

						$terminado = false;
						if ($vSoliR->terminado == TRUE) {
							$terminado = true;
						} else {
							if ($saldototalPagadoFact != 0 && round($saldototalPagadoFact) == $importe_total) {
								$update_auth_true = DB::table("terc_reembolso_solicitud AS reem_soli")
									->join("terc_reembolso_main AS reem_main", "reem_soli.reembolso_main", "=", "reem_main.id")
									->where(["reem_main.token_reem" => $token_reem, "reem_soli.token_solicitud_reem" => $vSoliR->token_solicitud_reem])
									->limit(1)->update(array("reem_soli.terminado" => TRUE));
								$terminado = true;
							}
						}

						$row_soli = array(
							"num_lista" => $num_lista,
							"token_solicitud_reem" => $vSoliR->token_solicitud_reem,
							"folio_solicitud" => $JwtAuth->generarFolio($vSoliR->folio_solicitud),
							"fecha_solicitud" => $JwtAuth->mostrarUnixAFechaMexico($vSoliR->fecha_solicitud),
							"fecha_gasto" => $fecha_gasto,
							"fecha_gasto_html" => $fecha_gasto_html,
							"ticket_gasto" => $JwtAuth->desencriptar($vSoliR->ticket_gasto),

							"pagado_a" => $vSoliR->pagado_a,
							//proveedor
							"tkn_prov" => $tkn_prov,
							"name_prov" => $name_prov,
							"rfc_generico_prov" => $rfc_generico_prov,
							"rfc_prov" => $rfc_prov,
							"taxid_prov" => $taxid_prov,

							//forma de pago
							"forma_pago_token" => $vSoliR->token_formapago,
							"forma_pago_clave" => $vSoliR->clave,
							"forma_pago_forma" => $vSoliR->forma,
							"forma_pago_extend" => $vSoliR->clave . " - " . $vSoliR->forma,

							"moneda_origen_tkn" => $moneda_origen_tkn,
							"moneda_origen_codigo" => $moneda_origen_codigo,
							"moneda_origen_name" => $moneda_origen_name,
							"tipo_cambio" => $vSoliR->tipo_cambio,

							"importe_requerido" => floatval($vSoliR->importe_entrante),
							"importe_requerido_conversion" => floatval($vSoliR->importe_entrante * $vSoliR->tipo_cambio) . "",

							"importe_requerido_info" => "$" . number_format($vSoliR->importe_entrante, $moneda_origen_decimales, '.', ','),
							"importe_requerido_info_conversion" => "$" . number_format($vSoliR->importe_entrante * $vSoliR->tipo_cambio, $moneda_final_decimales, '.', ','),

							"new_pago" => number_format(0, $moneda_saliente_decimales, '.'),
							"format_new_pago" => "$" . number_format(0, $moneda_origen_decimales, '.', ','),
							"format_new_pago_conversion" => "$" . number_format(0 * $vSoliR->tipo_cambio, $moneda_final_decimales, '.', ','),

							"saldototalPagadoFact" => $saldototalPagadoFact,
							"pagado" => number_format($saldototalPagadoFact, $moneda_origen_decimales, '.', ''),
							"pagado_conversion" => number_format($saldototalPagadoFact * $vSoliR->tipo_cambio, $moneda_final_decimales, '.', ''),
							"formatPagado" => "$" . number_format($saldototalPagadoFact, $moneda_origen_decimales, '.', ','),
							"formatPagado_respaldo" => "$" . number_format($saldototalPagadoFact, $moneda_origen_decimales, '.', ','),
							"formatPagado_conversion" => "$" . number_format($saldototalPagadoFact * $vSoliR->tipo_cambio, $moneda_final_decimales, '.', ','),
							"formatPagado_respaldo_conversion" => "$" . number_format($saldototalPagadoFact * $vSoliR->tipo_cambio, $moneda_final_decimales, '.', ','),

							"resta" => number_format($positionResta, $moneda_origen_decimales, '.', ''),
							"resta_conversion" => number_format($positionResta * $vSoliR->tipo_cambio, $moneda_final_decimales, '.', ''),
							"formatResta" => "$" . number_format($positionResta, $moneda_origen_decimales, '.', ','),
							"formatResta_conversion" => "$" . number_format($positionResta * $vSoliR->tipo_cambio, $moneda_final_decimales, '.', ','),
							"formatResta_respaldo" => "$" . number_format($positionResta, $moneda_origen_decimales, '.', ','),
							"formatResta_respaldo_conversion" => "$" . number_format($positionResta * $vSoliR->tipo_cambio, $moneda_final_decimales, '.', ','),

							"pagoCaja" => "0.00",
							"pagoCuenta" => "0.00",
							"pagoMonedero" => "0.00",
							"fondosaldo" => "",

							"moneda_final_tkn" => $moneda_final_tkn,
							"moneda_final_codigo" => $moneda_final_codigo,
							"moneda_final_name" => $moneda_final_name,

							"observaciones" => $JwtAuth->desencriptar($vSoliR->motivo_reem),
							//
							"autorizacion_vh" => $autorizacion_vh,
							"max_auth_vh" => $max_auth_vh,
							"comments_auth_vh" => $comments_auth_vh,
							"comments_auth_vh_back" => $comments_auth_vh,
							"fecha_registro_auth_vh" => $fecha_registro_auth_vh,
							"hora_registro_auth_vh" => $hora_registro_auth_vh,
							//
							"autorizacion_egr" => $autorizacion_egr,
							"max_auth_egr" => $max_auth_egr,
							"comments_auth_egr" => $comments_auth_egr,
							"comments_auth_egr_back" => $comments_auth_egr,
							"fecha_registro_auth_egr" => $fecha_registro_auth_egr,
							"hora_registro_auth_egr" => $hora_registro_auth_egr,
							//
							"terminado" => $terminado,
							//
							"fecha_respuesta_autorizacion" => $fecha_respuesta_autorizacion,
							"time_respuesta_autorizacion" => $time_respuesta_autorizacion,
							"anexos" => $listAnexosSoli,
							//
							"numEvidencias" => 0,
							"selected" => false,
							"pagosRegistrados" => $arrayPagosRegistrados,
							"pagosParaRealizar" => [],
							"sistemasContables" => [],
							"observacionesPago" => "",
							"diferencia_por_ajustes" => "$" . number_format($positionResta, $moneda_origen_decimales, '.', ','),
							"diferencia_por_ajustes_conversion" => "$" . number_format($positionResta * $vSoliR->tipo_cambio, $moneda_final_decimales, '.', ','),
						);

						$array_solicitudes_general[] = $row_soli;
						++$num_lista;
						if ($saldototalPagadoFact != 0 && round($saldototalPagadoFact) == $importe_total) {
							$arraySoliPagadas[] = $row_soli;
						} else {
							$arraySoliPendientes[] = $row_soli;
						}
					}

					$autorized_pago_class = "disabledView";
					$autorized_pago_bool = false;
					$fecha_autorized_pago = "";
					if ($vremb->autorizacion_pay == TRUE) {
						$autorized_pago_class = "";
						$autorized_pago_bool = true;
						$fecha_autorized_pago = $JwtAuth->mostrarUnixAFechaMexico($vremb->fecha_autorizacion_pay);
					}

					$total_restante = $importe_total - $total_reembolsado;
					$total_restante_conversion = $importe_total_conversion - $total_reembolsado_conversion;

					$row = array(
						"token_reem" => $token_reem,
						"folio_reem" => $folio_reem,
						"fecha_solicitud" => $fecha_solicitud,
						//emisor
						"emisor_company" => $name_emisor,
						"nombreEmiPers" => $name_pers_emisor,

						//"comienzaCredito" => $comienzaCredito,
						"saldototalNotFormat" => $importe_total,
						//"saldoPagadoNotFormat" => $saldoPagado,//"resultPagarNotFormat" => $saldoPagar,
						"moneda_entrante" => $moneda_entrante_string,
						"moneda_entrante_min" => $moneda_entrante_string_min,
						"saldototal" => "$" . number_format($importe_total, $moneda_entrante_decimales, '.', ','),
						"saldoPagado" => "$" . number_format($total_reembolsado, $moneda_entrante_decimales, '.', ','),
						"saldoPagar" => "$" . number_format($total_restante, $moneda_entrante_decimales, '.', ','),
						"moneda_saliente" => $moneda_saliente_string,
						"moneda_saliente_min" => $moneda_saliente_string_min,
						"saldototal_conversion" => "$" . number_format($importe_total_conversion, $moneda_saliente_decimales, '.', ','),
						"saldoPagado_conversion" => "$" . number_format($total_reembolsado_conversion, $moneda_entrante_decimales, '.', ','),
						"saldoPagar_conversion" => "$" . number_format($total_restante_conversion, $moneda_entrante_decimales, '.', ','),
						"solicitudes_general" => $array_solicitudes_general,
						"solicitudes_pendientes" => $arraySoliPendientes,
						"solicitudes_pagadas" => $arraySoliPagadas,
						"token_ordenPago" => $vremb->token_ordenPago,
						"foliOrdenPago" => "ORDP-" . $JwtAuth->generarFolio($vremb->folio_ordenPago),
						"modalidad" => $modalidad,
						"autorized_pago_class" => $autorized_pago_class,
						"autorized_pago_bool" => $autorized_pago_bool,
						"fecha_autorized_pago" => $fecha_autorized_pago,
					);

					$arrayReem[] = $row;
				}

				$dataMensaje = array(
					'status' => 'success',
					'code' => 200,
					'reem_det' => $arrayReem,
				);
      }
    }
    return response()->json($dataMensaje, $dataMensaje['code']);
	}
}