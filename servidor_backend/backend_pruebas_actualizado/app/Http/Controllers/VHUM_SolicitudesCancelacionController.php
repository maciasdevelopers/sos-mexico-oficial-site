<?php

namespace App\Http\Controllers;

use Illuminate\Http\Request;
use Illuminate\Support\Str;
use Illuminate\Support\Facades\Storage;
use Illuminate\Support\Facades\DB;
use App\Models\CuentaMonederoModelo;
use App\Models\CuentBancModelo;
use App\Models\CajaModelo;
use Carbon\Carbon;
use App\Services\UserConfigService;

class VHUM_SolicitudesCancelacionController extends Controller{
  protected $userConfigService;
  
  public function __construct(UserConfigService $userConfigService) {
    $this->userConfigService = $userConfigService;
  }

  public function solicitudesCancelacion(Request $request){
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
      //da_te_default_timezone_set('America/Mexico_City');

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
      
      $soliCancelVHUM = DB::table("vhum_solicitudes_cancelacion AS vhSCanc")
      ->join("main_empresas AS emp","vhSCanc.vhum_empresa","emp.id")
      ->join("main_empresa_usuario AS empusers","emp.id","empusers.empresa")
      ->join("teci_usuarios_catalogo AS users","empusers.usuario","users.id")
      ->when($periodo != 'all_partidas', function ($query) use ($fechaInicio, $fechaFin) {
        return $query->whereBetween("vhSCanc.vhum_movimiento_fecha_cont", [$fechaInicio, $fechaFin]);
      })
      ->where([
        "vhSCanc.vhum_cancel_status" => TRUE,
        "emp.empresa_token" => $empresa,
        "users.usuario_token" => $usuario
      ])
      ->select([
        "vhSCanc.token_soli_cancel AS token_soli",
        "vhSCanc.folio_soli_cancel AS folio_soli",
        "vhSCanc.vhum_movimiento_tipo AS tipo_solicitud",
        "vhSCanc.vhum_movimiento_id AS doc_anterior",
        "vhSCanc.vhum_movimiento_fecha_cont AS fecha_contabilizacion",
        "vhSCanc.vhum_observaciones_mov AS observaciones",
        "vhSCanc.vhum_cancel_realizada AS cancel_realizada"
      ])
      ->orderBy("vhSCanc.fecha_soli_cancel", "desc")
      ->get();

      if ($soliCancelVHUM->isEmpty()) {
        $dataMensaje = array(
          'code' => 200,
          'status' => 'error',
          'message' => 'No se encontraron solicitudes de cancelación registradas'
        );
      } else {
        $JwtAuth = new \App\Helpers\JwtAuth();
        $lista_solicitudes = array();
        
        $idDocAnterior = $soliCancelVHUM->pluck('doc_anterior')->filter()->unique()->toArray();
        $nominasMainMap = DB::table('vhum_nominas_main')->whereIn('id',$idDocAnterior)->get()->keyBy('id');
        $nominasImpuestosMap = DB::table('vhum_nominas_impuestos')->whereIn('id',$idDocAnterior)->get()->keyBy('id');
        $socialMainMap = DB::table("vhum_aportaciones_seguridad_social_main")->whereIn('id',$idDocAnterior)->get()->keyBy('id');
        $empleadosMap = DB::table("vhum_empleados_catalogo")->whereIn('id',$idDocAnterior)->get()->keyBy('id');
        $asimiladosMap = DB::table("vhum_reporte_asimilados_main")->whereIn('id',$idDocAnterior)->get()->keyBy('id');

        foreach ($soliCancelVHUM as $cSoli) {
          $solicitud_folio = 'VHUM-SOLI-CANC-'.$JwtAuth->generarFolio($cSoli->folio_soli);

          $nomina = $nominasMainMap->get($cSoli->doc_anterior);
          $isn = $nominasImpuestosMap->get($cSoli->doc_anterior);
          $imss = $socialMainMap->get($cSoli->doc_anterior);
          $empleados = $empleadosMap->get($cSoli->doc_anterior);
          $asimilados = $asimiladosMap->get($cSoli->doc_anterior);
          
          $doc_anterior_token = match ($cSoli->tipo_solicitud) {
            'nomina' => $nomina->token_nominas_periodos,
            'isn' => $isn->nomi_imp_token,
            'imss' => $imss->aport_ssocial_token,
            'trabajadores' => $empleados->empleado_token,
            'asimilados' => $asimilados->token_reporte_asim,
            default => "",
          };

          $doc_anterior_folio = match ($cSoli->tipo_solicitud) {
            'nomina' => 'NOM-EF-'.$JwtAuth->generarFolio($nomina->nomina_folio_interior).(!is_null($nomina->nomina_subfolio) ? '-'.$nomina->nomina_subfolio : ''),
            'isn' => 'NOM-IMP-'.$JwtAuth->generarFolio($isn->nomi_imp_folio_interior).(!is_null($isn->nomi_imp_subfolio)? '-'.$isn->nomi_imp_subfolio : ''),
            'imss' => 'APORT-IMSS-'.$JwtAuth->generarFolio($imss->aport_ssocial_folio_interior).(!is_null($imss->aport_ssocial_subfolio) ? '-'.$imss->aport_ssocial_subfolio : ''),
            'trabajadores' => 'TRAB-'.$JwtAuth->generarFolio($empleados->folio_pers).(!is_null($empleados->post_folio_pers) ? '-'.$empleados->post_folio_pers : ''),
            'asimilados' => 'ASIM-'.$JwtAuth->generarFolio($asimilados->asim_folio_interior).(!is_null($asimilados->asim_subfolio) ? '-'.$asimilados->asim_subfolio : ''),
            default => "",
          };

          $fecha_contabilizacion = Carbon::createFromTimestamp($cSoli->fecha_contabilizacion)->toDateString();//, 'America/Mexico_City'
          $row_pay = array(
            "cancel_soli_token" => $cSoli->token_soli,
            "tipo_solicitud" => $cSoli->tipo_solicitud,
            "cancel_soli_folio" => $solicitud_folio,
            "doc_anterior_token" => $doc_anterior_token,
            "doc_anterior_folio" => $doc_anterior_folio,
            "fecha_contabilizacion" => gmdate('Y-m-d H:i:s', $cSoli->fecha_contabilizacion)." ".$fecha_contabilizacion,
            "fecha_contabilizacion_date" => date('Y-m-d H:i:s', $cSoli->fecha_contabilizacion),
            "fecha_contabilizacion_gmdate" => gmdate('Y-m-d H:i:s', $cSoli->fecha_contabilizacion),
            "cancel_soli_observaciones" => $JwtAuth->desencriptar($cSoli->observaciones),
            "cancel_soli_cancel_realizada" => (bool)$cSoli->cancel_realizada,
            "comentarios_confirma_cancelacion" => "",
            "f_contab_confirma_cancelacion" => ""
          );
          $lista_solicitudes[] = $row_pay;
        }
        $dataMensaje = array("status" => "success", "code" => 200, "solicitudes" => $lista_solicitudes);
      }
    }
    return response()->json($dataMensaje, $dataMensaje['code']);
	}
  
	public function recargaSolicitudCancelacion(Request $request){
    $empresa = $request->get('malchut_ctx')->malchut_hotam;
    $usuario = $request->get('user_auth')->keter_davidic;

    if (!$empresa) {
      return response()->json(['status' => 'error','message' => 'Usuario no autenticado, debe seleccionar una empresa'], 428);
    }

    if (!$usuario) {
      return response()->json(['status' => 'error','message' => 'Usuario no autenticado'], 401);
    }

    $validate = \Validator::make($request->all(),[
      'cancel_soli_token' => 'required|string'
    ]);

    if ($validate->fails()) {
			$dataMensaje = array(
				'status' => 'error',
				'code' => 200,
				'message' => 'El rango de fechas es inválido',
				'errors' => $validate->errors()
			);
    } else {
      $cancel_soli_token = $request->input('cancel_soli_token');
      
      $soliCancelPago = DB::table("fnzs_pagos_soli_cancelacion AS pcanc")
      ->join("main_empresas AS emp","pcanc.pago_cancel_empresa","emp.id")
      ->join("main_empresa_usuario AS empusers","emp.id","empusers.empresa")
      ->join("teci_usuarios_catalogo AS users","empusers.usuario","users.id")
      ->whereIn('pcanc.pago_cancel', function ($query) {
        $query->select('pay.id')->from('fnzs_pagos_pago AS pay')
        ->join("fnzs_pagos_pago_ordenes_vinculadas AS ord_vinc", "pay.id", "=","ord_vinc.pago_realizado")
        ->join("fnzs_pagos_orden AS ord_pag", "ord_vinc.orden_pago_vinculada", "=","ord_pag.id")
        ->whereNull('ord_pag.nomina_main');
      })
      ->where([
        "pcanc.token_cancel_solip" => $cancel_soli_token,
        "pcanc.pago_cancel_status" => TRUE,
        "emp.empresa_token" => $empresa,
        "users.usuario_token" => $usuario
      ])
      ->select([
        DB::raw("'PAGO' AS tipo_solicitud"),
        "pcanc.token_cancel_solip AS token_soli",
        "pcanc.folio_cancel_solip AS folio_soli",
        "pcanc.pago_cancel AS doc_anterior",
        "pcanc.fecha_cont_cancel_solip AS fecha_contabilizacion",
        "pcanc.pago_cancel_observaciones_mov AS observaciones",
        "pcanc.pago_cancel_realizada AS cancel_realizada"
      ]);
      
      $soliCancelNominaPago = DB::table("fnzs_pagos_soli_cancelacion AS pcanc")
      ->join("main_empresas AS emp","pcanc.pago_cancel_empresa","emp.id")
      ->join("main_empresa_usuario AS empusers","emp.id","empusers.empresa")
      ->join("teci_usuarios_catalogo AS users","empusers.usuario","users.id")
      ->whereIn('pcanc.pago_cancel', function ($query) {
        $query->select('pay.id')->from('fnzs_pagos_pago AS pay')
        ->join("fnzs_pagos_pago_ordenes_vinculadas AS ord_vinc", "pay.id", "=","ord_vinc.pago_realizado")
        ->join("fnzs_pagos_orden AS ord_pag", "ord_vinc.orden_pago_vinculada", "=","ord_pag.id")
        ->whereNotNull('ord_pag.nomina_main');
      })
      ->where([
        "pcanc.token_cancel_solip" => $cancel_soli_token,
        "pcanc.pago_cancel_status" => TRUE,
        "emp.empresa_token" => $empresa,
        "users.usuario_token" => $usuario
      ])
      ->select([
        DB::raw("'PAGO-NOMINA' AS tipo_solicitud"),
        "pcanc.token_cancel_solip AS token_soli",
        "pcanc.folio_cancel_solip AS folio_soli",
        "pcanc.pago_cancel AS doc_anterior",
        "pcanc.fecha_cont_cancel_solip AS fecha_contabilizacion",
        "pcanc.pago_cancel_observaciones_mov AS observaciones",
        "pcanc.pago_cancel_realizada AS cancel_realizada"
      ]);
  
      $soliCancelOrdenPago = DB::table("fnzs_orden_pagos_soli_cancelacion AS ordcanc")
      //->join("fnzs_pagos_pago AS pago","ordcanc.pago_cancel","pago.id")
      ->join("main_empresas AS emp","ordcanc.orden_pago_cancel_empresa","emp.id")
      ->join("main_empresa_usuario AS empusers","emp.id","empusers.empresa")
      ->join("teci_usuarios_catalogo AS users","empusers.usuario","users.id")
      ->whereIn('ordcanc.orden_pago_cancel', function ($query) {
        $query->select('id')->from('fnzs_pagos_orden')->whereNull('nomina_main');
      })
      ->where([
        "ordcanc.token_cancel_soliordp" => $cancel_soli_token,
        "ordcanc.orden_pago_cancel_status" => TRUE,
        "emp.empresa_token" => $empresa,
        "users.usuario_token" => $usuario
      ])
      ->select([
        DB::raw("'ORDEN DE PAGO' AS tipo_solicitud"),
        "ordcanc.token_cancel_soliordp AS token_soli",
        "ordcanc.folio_cancel_soliordp AS folio_soli",
        "ordcanc.orden_pago_cancel AS doc_anterior",
        "ordcanc.fecha_cont_cancel_soliordp AS fecha_contabilizacion",
        "ordcanc.orden_pago_cancel_observaciones_mov AS observaciones",
        "ordcanc.orden_pago_cancel_realizada AS cancel_realizada"
      ]);

      $soliCancelOrdenDisperNominaEfectivo = DB::table("fnzs_orden_pagos_soli_cancelacion AS ordcanc")
      //->join("fnzs_pagos_pago AS pago","ordcanc.pago_cancel","pago.id")
      ->join("main_empresas AS emp","ordcanc.orden_pago_cancel_empresa","emp.id")
      ->join("main_empresa_usuario AS empusers","emp.id","empusers.empresa")
      ->join("teci_usuarios_catalogo AS users","empusers.usuario","users.id")
      //->whereNotNull('nomina_main')
      //->whereNull('nomina_en_especie')
      ->whereIn('ordcanc.orden_pago_cancel', function ($query) {
        $query->select('id')
        ->from('fnzs_pagos_orden')
        ->whereNotNull('nomina_main')
        ->whereNull('nomina_en_especie');
      })
      ->where([
        "ordcanc.token_cancel_soliordp" => $cancel_soli_token,
        "ordcanc.orden_pago_cancel_status" => TRUE,
        "emp.empresa_token" => $empresa,
        "users.usuario_token" => $usuario
      ])
      ->select([
        DB::raw("'ORDEN DE DISPERSION DE NOMINA EN EFECTIVO' AS tipo_solicitud"),
        "ordcanc.token_cancel_soliordp AS token_soli",
        "ordcanc.folio_cancel_soliordp AS folio_soli",
        "ordcanc.orden_pago_cancel AS doc_anterior",
        "ordcanc.fecha_cont_cancel_soliordp AS fecha_contabilizacion",
        "ordcanc.orden_pago_cancel_observaciones_mov AS observaciones",
        "ordcanc.orden_pago_cancel_realizada AS cancel_realizada"
      ]);

      $soliCancelOrdenDisperNominaEspecie = DB::table("fnzs_orden_pagos_soli_cancelacion AS ordcanc")
      ->join("main_empresas AS emp","ordcanc.orden_pago_cancel_empresa","emp.id")
      ->join("main_empresa_usuario AS empusers","emp.id","empusers.empresa")
      ->join("teci_usuarios_catalogo AS users","empusers.usuario","users.id")
      ->whereIn('ordcanc.orden_pago_cancel', function ($query) {
        $query->select('id')
        ->from('fnzs_pagos_orden')
        ->whereNotNull('nomina_main')
        ->whereNotNull('nomina_en_especie');
      })
      ->where([
        "ordcanc.token_cancel_soliordp" => $cancel_soli_token,
        "ordcanc.orden_pago_cancel_status" => TRUE,
        "emp.empresa_token" => $empresa,
        "users.usuario_token" => $usuario
      ])
      ->select([
        DB::raw("'ORDEN DE DISPERSION DE NOMINA EN ESPECIE' AS tipo_solicitud"),
        "ordcanc.token_cancel_soliordp AS token_soli",
        "ordcanc.folio_cancel_soliordp AS folio_soli",
        "ordcanc.orden_pago_cancel AS doc_anterior",
        "ordcanc.fecha_cont_cancel_soliordp AS fecha_contabilizacion",
        "ordcanc.orden_pago_cancel_observaciones_mov AS observaciones",
        "ordcanc.orden_pago_cancel_realizada AS cancel_realizada"
      ]);

      $soliCancelReemPago = DB::table("terc_reembolsos_cancelaciones AS rcanc")
      ->join("main_empresas AS emp","rcanc.reem_cancel_empresa","emp.id")
      ->join("main_empresa_usuario AS empusers","emp.id","empusers.empresa")
      ->join("teci_usuarios_catalogo AS users","empusers.usuario","users.id")
      ->where([
        "rcanc.token_cancel_reem" => $cancel_soli_token,
        "rcanc.reem_cancel_status" => TRUE,
        "emp.empresa_token" => $empresa,
        "users.usuario_token" => $usuario
      ])
      ->select([
        DB::raw("'REEMBOLSO' AS tipo_solicitud"),
        "rcanc.token_cancel_reem AS token_soli",
        "rcanc.folio_cancel_reem AS folio_soli",
        "rcanc.reem_cancel_main AS doc_anterior",
        "rcanc.fecha_cancel_reem AS fecha_contabilizacion",
        "rcanc.reem_cancel_observaciones_mov AS observaciones",
        "rcanc.reem_cancel_realizada AS cancel_realizada"
      ]);
      
      $soliCancelMCP = DB::table("fnzs_mov_cuent_propias_cancelacion AS mcpCanc")
      ->join("main_empresas AS emp","mcpCanc.mcp_cancel_empresa","emp.id")
      ->join("main_empresa_usuario AS empusers","emp.id","empusers.empresa")
      ->join("teci_usuarios_catalogo AS users","empusers.usuario","users.id")
      ->where([
        "mcpCanc.token_cancel_mcp" => $cancel_soli_token,
        "mcpCanc.mcp_cancel_status" => TRUE,
        "emp.empresa_token" => $empresa,
        "users.usuario_token" => $usuario
      ])
      ->select([
        DB::raw("'CUENTAS PROPIAS' AS tipo_solicitud"),
        "mcpCanc.token_cancel_mcp AS token_soli",
        "mcpCanc.folio_cancel_mcp AS folio_soli",
        "mcpCanc.mcp_cancel AS doc_anterior",
        "mcpCanc.fecha_cont_cancel_mcp AS fecha_contabilizacion",
        "mcpCanc.mcp_cancel_observaciones_mov AS observaciones",
        "mcpCanc.mcp_cancel_realizada AS cancel_realizada"
      ]);
  
      $soliCancelAnticipo = DB::table("fnzs_anticipos_soli_cancelacion AS antcanc")
      ->join("main_empresas AS emp","antcanc.anticipo_cancel_empresa","emp.id")
      ->join("main_empresa_usuario AS empusers","emp.id","empusers.empresa")
      ->join("teci_usuarios_catalogo AS users","empusers.usuario","users.id")
      ->whereIn('antcanc.anticipo_cancel_uuid', function ($query) {
        $query->select('uuid_anticipo')->from('eegr_catalogo_proveedores_anticipo');
      })
      ->where([
        "antcanc.token_cancel_soliant" => $cancel_soli_token,
        "antcanc.anticipo_cancel_status" => TRUE,
        "emp.empresa_token" => $empresa,
        "users.usuario_token" => $usuario
      ])
      ->select([
        DB::raw("'ANTICIPO' AS tipo_solicitud"),
        "antcanc.token_cancel_soliant AS token_soli",
        "antcanc.folio_cancel_soliant AS folio_soli",
        "antcanc.anticipo_cancel_uuid AS doc_anterior",
        "antcanc.fecha_cont_cancel_soliant AS fecha_contabilizacion",
        "antcanc.anticipo_cancel_observaciones_mov AS observaciones",
        "antcanc.anticipo_cancel_realizada AS cancel_realizada"
      ]);

      $unionCancelSoli = $soliCancelPago
      ->unionAll($soliCancelNominaPago)
      ->unionAll($soliCancelOrdenPago)
      ->unionAll($soliCancelOrdenDisperNominaEfectivo)
      ->unionAll($soliCancelOrdenDisperNominaEspecie)
      //->unionAll($soliCancelReemPago)
      ->unionAll($soliCancelMCP)
      ->unionAll($soliCancelAnticipo);
  
      $cSoli = DB::table(DB::raw("({$unionCancelSoli->toSql()}) as cancelacion_soli"))
      ->mergeBindings($unionCancelSoli)
      //->where("token_soli",$cancel_soli_token)
      ->first();

      if (!$cSoli) {
        $dataMensaje = array(
          'code' => 200,
          'status' => 'error',
          'message' => 'No se encontraron solicitudes de cancelación registradas'
        );
      } else {
        $JwtAuth = new \App\Helpers\JwtAuth();
        $idDocAnterior = $cSoli->doc_anterior;
  
        $pay = DB::table('fnzs_pagos_pago')->where('id',$idDocAnterior)->first();
        $ordPag = DB::table('fnzs_pagos_orden')->where('id',$idDocAnterior)->first();
        $reem_data = DB::table("terc_reembolso_main")->where('id',$idDocAnterior)->first();

        $reem_soli_data = DB::table("terc_reembolso_solicitud AS reem_soli")
        ->join("terc_reembolsos_cancelaciones AS canc", "reem_soli.id", "=", "canc.reem_cancel_soli")
        ->where("canc.token_cancel_reem",$cSoli->token_soli)
        ->select('canc.token_cancel_reem AS token_soli','reem_soli.token_solicitud_reem','reem_soli.folio_solicitud')
        ->first();

        $mcp_data = DB::table("fnzs_movimientos_cuentas_propias")->where('id',$idDocAnterior)->first();
        $ant_data = DB::table("eegr_catalogo_proveedores_anticipo")->where('uuid_anticipo',$idDocAnterior)->first();
        $solicitud_folio = "";
        $doc_anterior_token = "";
        $doc_anterior_folio = "";

        $soli_reem_token_ = "";
        $soli_reem_folio_ = "";

        $compras_token_ = "";
        $compras_folio_ = "";

        switch ($cSoli->tipo_solicitud) {
          case 'PAGO':
            $solicitud_folio = 'PAG-SOLI-CANC-'.$JwtAuth->generarFolio($cSoli->folio_soli);
            $doc_anterior_token = $pay->token_pagos;
            $doc_anterior_folio = "PAGO-".$JwtAuth->generarFolio($pay->folio_pagos);
            $soli_reem_token_ = "";
            $soli_reem_folio_ = "";
            $compras_token_ = "";
            $compras_folio_ = "";
            break;
          case 'PAGO-NOMINA':
            $solicitud_folio = 'PAG-DISP-SOLI-CANC-'.$JwtAuth->generarFolio($cSoli->folio_soli);
            $doc_anterior_token = $pay->token_pagos;
            $doc_anterior_folio = "PAGO-".$JwtAuth->generarFolio($pay->folio_pagos);
            $soli_reem_token_ = "";
            $soli_reem_folio_ = "";
            $compras_token_ = "";
            $compras_folio_ = "";
            break;
          case 'ORDEN DE PAGO':
            $solicitud_folio = 'ORDPAG-SOLI-CANC-'.$JwtAuth->generarFolio($cSoli->folio_soli);
            $doc_anterior_token = $ordPag->token_ordenPago;
            $doc_anterior_folio = "ORDP-".$JwtAuth->generarFolio($ordPag->folio_ordenPago);
            $soli_reem_token_ = "";
            $soli_reem_folio_ = "";
            $compras_token_ = "";
            $compras_folio_ = "";
            break;
          case 'ORDEN DE DISPERSION DE NOMINA EN EFECTIVO':
            $solicitud_folio = 'ORD-DISPER-EF-SOLI-CANC-'.$JwtAuth->generarFolio($cSoli->folio_soli);
            $doc_anterior_token = $ordPag->token_ordenPago;
            $doc_anterior_folio = "ORDP-".$JwtAuth->generarFolio($ordPag->folio_ordenPago);
            $soli_reem_token_ = "";
            $soli_reem_folio_ = "";
            $compras_token_ = "";
            $compras_folio_ = "";
            break;
          case 'ORDEN DE DISPERSION DE NOMINA EN ESPECIE':
            $solicitud_folio = 'ORD-DISPER-ES-SOLI-CANC-'.$JwtAuth->generarFolio($cSoli->folio_soli);
            $doc_anterior_token = $ordPag->token_ordenPago;
            $doc_anterior_folio = "ORDP-".$JwtAuth->generarFolio($ordPag->folio_ordenPago);
            $soli_reem_token_ = "";
            $soli_reem_folio_ = "";
            $compras_token_ = "";
            $compras_folio_ = "";
            break;
          case 'REEMBOLSO':
            $compras_data = DB::table("eegr_compras AS comp")
            ->join("terc_reembolsos_cancelaciones AS canc", "comp.id", "=", "canc.reem_cancel_compra_vinc")
            ->where("canc.token_cancel_reem",$cSoli->token_soli)
            ->select('canc.token_cancel_reem AS token_soli','comp.token_compras','comp.folio_compra','comp.post_folio')
            ->first();

            $solicitud_folio = 'REEM-SOLI-CANC-'.$JwtAuth->generarFolio($cSoli->folio_soli);
            $doc_anterior_token = $reem_data->token_reem;
            $doc_anterior_folio = 'REEM-'.$JwtAuth->generarFolio($reem_data->folio_reem).(!is_null($reem_data->post_folio_reem) ? '-'.$reem_data->post_folio_reem : '');
            $soli_reem_token_ = $reem_soli_data->token_solicitud_reem;
            $soli_reem_folio_ = $JwtAuth->generarFolio($reem_soli_data->folio_solicitud);
            $compras_token_ = $compras_data->token_compras;
            $compras_folio_ = 'COMP-'.$JwtAuth->generarFolio($compras_data->folio_compra).(!is_null($compras_data->post_folio) ? '-'.$compras_data->post_folio : '');
            break;
          case 'CUENTAS PROPIAS':
            $solicitud_folio = 'MCP-SOLI-CANC-'.$JwtAuth->generarFolio($cSoli->folio_soli);
            $doc_anterior_token = $mcp_data->movimiento_cp_token;
            $doc_anterior_folio = 'MCP-'.$JwtAuth->generarFolio($mcp_data->movimiento_cp_folio);
            $soli_reem_token_ = "";
            $soli_reem_folio_ = "";
            $compras_token_ = "";
            $compras_folio_ = "";
            break;
          case 'ANTICIPO':
            $solicitud_folio = 'ANT-SOLI-CANC-'.$JwtAuth->generarFolio($cSoli->folio_soli);
            $doc_anterior_token = $ant_data->uuid_anticipo;
            $doc_anterior_folio = 'ANT-'.$JwtAuth->generarFolio($ant_data->folio_anticipo);
            $soli_reem_token_ = "";
            $soli_reem_folio_ = "";
            $compras_token_ = "";
            $compras_folio_ = "";
            break;
          default:
            $solicitud_folio = "";
            $doc_anterior_token = "";
            $doc_anterior_folio = "";
            $soli_reem_token_ = "";
            $soli_reem_folio_ = "";
            $compras_token_ = "";
            $compras_folio_ = "";
            break;
        }

        $fecha_contabilizacion = Carbon::createFromTimestamp($cSoli->fecha_contabilizacion)->toDateString();//, 'America/Mexico_City'
        
        $dataMensaje = array(
          "status" => "success", 
          "code" => 200, 
          "cancel_soli_token" => $cSoli->token_soli,
          "tipo_solicitud" => $cSoli->tipo_solicitud,
          "cancel_soli_folio" => $solicitud_folio,
          "doc_anterior_token" => $doc_anterior_token,
          "doc_anterior_folio" => $doc_anterior_folio,
          "soli_reem_token" => $soli_reem_token_,
          "soli_reem_folio" => $soli_reem_folio_,
          "compras_token" => $compras_token_,
          "compras_folio" => $compras_folio_,
          "fecha_contabilizacion" => gmdate('Y-m-d H:i:s', $cSoli->fecha_contabilizacion)." ".$fecha_contabilizacion,
          "fecha_contabilizacion_date" => date('Y-m-d H:i:s', $cSoli->fecha_contabilizacion),
          "fecha_contabilizacion_gmdate" => gmdate('Y-m-d H:i:s', $cSoli->fecha_contabilizacion),
          "cancel_soli_observaciones" => $JwtAuth->desencriptar($cSoli->observaciones),
          "cancel_soli_cancel_realizada" => (bool)$cSoli->cancel_realizada,
          "comentarios_confirma_cancelacion" => "",
          "f_contab_confirma_cancelacion" => ""
        );
      }
    }
    return response()->json($dataMensaje, $dataMensaje['code']);
	}

  //nomina
	public function nominaSolicitarCancelacion(Request $request){
    $empresa = $request->get('malchut_ctx')->malchut_hotam;
    $usuario = $request->get('user_auth')->keter_davidic;

    if (!$empresa) {
      return response()->json(['status' => 'error','message' => 'Usuario no autenticado, debe seleccionar una empresa'], 428);
    }

    if (!$usuario) {
      return response()->json(['status' => 'error','message' => 'Usuario no autenticado'], 401);
    }

    $validate = \Validator::make($request->all(),[
      'nomina' => 'required|string',
      'solicitud_fecha_contabilizacion' => 'required|string',
      'solicitud_observaciones' => 'required|string'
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
      $nomina = $request->input('nomina');
      $solicitud_fecha_contabilizacion = $request->input('solicitud_fecha_contabilizacion');
      $solicitud_observaciones = $request->input('solicitud_observaciones');
      
      $OKNomina = isset($nomina) && !empty($nomina);
			$OKFechaContabilizacion = isset($solicitud_fecha_contabilizacion) && !empty($solicitud_fecha_contabilizacion) && preg_match($JwtAuth->filtroFecha(), $solicitud_fecha_contabilizacion);
			$OKObservacionesSolicitud = isset($solicitud_observaciones) && !empty($solicitud_observaciones) && preg_match($JwtAuth->filtroAlfaNumerico(), $solicitud_observaciones);

      if ($OKNomina && $OKFechaContabilizacion && $OKObservacionesSolicitud) {
        $vEmp = DB::table("main_empresas AS emp")
        ->join("main_empresa_usuario AS empuser", "emp.id", "empuser.empresa")
        ->join("teci_usuarios_catalogo AS users", "empuser.usuario", "users.id")
        ->where([
          'emp.empresa_token' => $empresa,
          'users.usuario_token' => $usuario
        ])
        ->select('emp.id','emp.zona_horaria','emp.root_tkn','users.id AS userr')
        ->first();
        if ($vEmp) {
          DB::beginTransaction();
          try {
            $id_nomina = DB::table('vhum_nominas_main')->where('token_nominas_periodos',$nomina)->value('id');
            $id_orden_pago_nomina = DB::table('fnzs_pagos_orden')->where('nomina_main',$id_nomina)->value('id');

            $maxFolio = DB::table('vhum_solicitudes_cancelacion')
            ->where([
              'vhum_movimiento_tipo' => 'nomina',
              'vhum_empresa' => $vEmp->id
            ])
            ->whereIn('vhum_movimiento_id', function ($query) {
              $query->select('id')->from('vhum_nominas_main');
            })
            ->lockForUpdate() // <--- Esto evita que dos personas obtengan el mismo folio
            ->max('fecha_soli_cancel');

            $folioSoliNuevo = $maxFolio ? $maxFolio + 1 : 1;
            $folioSoliCan = 'NOM-SOLI-CANC-'.$JwtAuth->generarFolio($folioSoliNuevo);
            
            DB::table("vhum_solicitudes_cancelacion")
            ->insert(
              array(
                "token_soli_cancel"          => Str::uuid()->toString(),
                "folio_soli_cancel"          => $folioSoliNuevo,
                "fecha_soli_cancel"          => time(),
                "vhum_movimiento_fecha_cont" => $JwtAuth->convierteFechaEpoc($solicitud_fecha_contabilizacion),
                "vhum_movimiento_tipo"       => 'nomina',
                "vhum_movimiento_id"         => $id_nomina,
                "vhum_observaciones_mov"     => $JwtAuth->encriptar($solicitud_observaciones),
                "vhum_empresa"               => $vEmp->id,
                "vhum_cancel_realizada"      => FALSE,
                "vhum_cancel_status"         => TRUE
              )
            );

            //orden de pago 
            if ($id_orden_pago_nomina) {
              # code...
              $maxFolioCancNomiOrdp = DB::table('fnzs_orden_pagos_soli_cancelacion')
              ->where('orden_pago_cancel_empresa', $vEmp->id)
              ->lockForUpdate() // <--- Esto evita que dos personas obtengan el mismo folio
              ->max('folio_cancel_soliordp');
  
              $folioSoliCancelNomiOrdpNuevo = $maxFolioCancNomiOrdp ? $maxFolioCancNomiOrdp + 1 : 1;
              
              DB::table("fnzs_orden_pagos_soli_cancelacion")
              ->insert(
                array(
                  "token_cancel_soliordp" => Str::uuid()->toString(),
                  "folio_cancel_soliordp" => $folioSoliCancelNomiOrdpNuevo,
                  "fecha_cancel_soliordp" => time(),
                  "fecha_cont_cancel_soliordp" => $JwtAuth->convierteFechaEpoc($solicitud_fecha_contabilizacion),
                  "orden_pago_cancel" => $id_orden_pago_nomina,
                  "orden_pago_cancel_observaciones_mov" => $JwtAuth->encriptar($solicitud_observaciones),
                  "orden_pago_cancel_realizada" => FALSE,
                  "orden_pago_cancel_empresa" => $vEmp->id,
                  "orden_pago_cancel_status" => TRUE
                )
              );
            }

            $queryBuscaNominaEspecie = DB::table("vhum_nominas_especie")
            ->where('nomina_main',$id_nomina)
            ->select("id")
            ->first();

            $id_orden_pago_especie = DB::table('fnzs_pagos_orden')->where('nomina_en_especie',$queryBuscaNominaEspecie->id)->value('id');

            if ($queryBuscaNominaEspecie && $id_orden_pago_especie) {

              $maxFolioCancEspNominaOrdp = DB::table('fnzs_orden_pagos_soli_cancelacion')
              ->where('orden_pago_cancel_empresa', $vEmp->id)
              ->lockForUpdate() // <--- Esto evita que dos personas obtengan el mismo folio
              ->max('folio_cancel_soliordp');

              $folioSoliCancelEspNomiOrdpNuevo = $maxFolioCancEspNominaOrdp ? $maxFolioCancEspNominaOrdp + 1 : 1;

              DB::table("fnzs_orden_pagos_soli_cancelacion")
              ->insert(
                array(
                  "token_cancel_soliordp" => Str::uuid()->toString(),
                  "folio_cancel_soliordp" => $folioSoliCancelEspNomiOrdpNuevo,
                  "fecha_cancel_soliordp" => time(),
                  "fecha_cont_cancel_soliordp" => $JwtAuth->convierteFechaEpoc($solicitud_fecha_contabilizacion),
                  "orden_pago_cancel" => $id_orden_pago_especie,
                  "orden_pago_cancel_observaciones_mov" => $JwtAuth->encriptar($solicitud_observaciones),
                  "orden_pago_cancel_realizada" => FALSE,
                  "orden_pago_cancel_empresa" => $vEmp->id,
                  "orden_pago_cancel_status" => TRUE
                )
              );
            }

            DB::commit();
      
            return response()->json([
              'status'  => 'success',
              'code'    => 200,
              'message' => 'Solicitud de cancelación de nómina ha sido registrada con el folio '.$folioSoliCan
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
      } else {
        $mensaje_error = '';
				if (!$OKNomina) $mensaje_error = 'Error en nómina seleccionada, verifique su información';
        if (!$OKFechaContabilizacion) $mensaje_error = "Error en fecha de contabilización de pago, verifique su información";
				if (!$OKObservacionesSolicitud) $mensaje_error = 'Error en observaciones finales, verifique su información';
        $dataMensaje = array('status' => 'error', 'code' => 200, 'message' => $mensaje_error);
      }
    }
    return response()->json($dataMensaje, $dataMensaje['code']);
	}

	public function solicitudCancelacionNomina(Request $request){
    $empresa = $request->get('malchut_ctx')->malchut_hotam;
    $usuario = $request->get('user_auth')->keter_davidic;

    if (!$empresa) {
      return response()->json(['status' => 'error','message' => 'Usuario no autenticado, debe seleccionar una empresa'], 428);
    }

    if (!$usuario) {
      return response()->json(['status' => 'error','message' => 'Usuario no autenticado'], 401);
    }

    $validate = \Validator::make($request->all(),[
      'token_soli_cancel' => 'required|string',
      'nomina' => 'required|string'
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
      $token_soli_cancel = $request->input('token_soli_cancel');
      $nomina = $request->input('nomina');
      
			$vNomCanc = DB::table("vhum_nominas_main AS nomiMain")
      ->join("vhum_solicitudes_cancelacion AS nomCanc", "nomiMain.id", "=","nomCanc.vhum_movimiento_id")
			->join("main_empresas AS emp", "nomiMain.nomina_empresa", "emp.id")
			->join("main_empresa_usuario AS empusers", "emp.id", "empusers.empresa")
			->join("teci_usuarios_catalogo AS users", "empusers.usuario", "users.id")
      //->whereIn('nomiMain.id', function ($query) {
      //  $query->select('nomina_main')->from('fnzs_pagos_orden');
      //})
      ->where([
        "nomCanc.vhum_movimiento_tipo" => 'nomina',
				"nomCanc.token_soli_cancel" => $token_soli_cancel,
				"nomiMain.token_nominas_periodos" => $nomina,
				"nomiMain.nomina_status" => TRUE,
				"emp.empresa_token" => $empresa,
				"users.usuario_token" => $usuario
			])
      ->select(
        'nomCanc.token_soli_cancel',
        'nomCanc.folio_soli_cancel',
        'nomCanc.vhum_movimiento_fecha_cont',
        'nomCanc.vhum_observaciones_mov',

        'nomiMain.id AS nomina_id',
        'nomiMain.token_nominas_periodos',
        'nomiMain.nomina_folio_interior',
        'nomiMain.nomina_subfolio',
        'nomiMain.nomina_numero',
        'nomiMain.nomina_fecha_contabilizacion',
        'nomiMain.nomina_observaciones',

        'nomiMain.nomina_cancelada',
        'nomiMain.nomina_cancelado_user',
        'nomiMain.nomina_cancelacion_folio',
        'nomiMain.nomina_fecha_contabilizacion_cancelacion',
        'nomiMain.nomina_cancelacion_observaciones',
        
        'emp.empresa_token', 
        'emp.zona_horaria'
      )
      ->first();

      if (!$vNomCanc) {
        $dataMensaje = array(
          'code' => 200,
          'status' => 'error',
          'message' => 'No se encontraron nóminas registradas'
        );
      } else {
        $nomina_vinculada = [];
        if ($vNomCanc) {
          $solicitud_folio = 'VHUM-SOLI-CANC-'.$JwtAuth->generarFolio($vNomCanc->folio_soli_cancel);
          $nomina_folio_interior = 'NOM-EF-'.$JwtAuth->generarFolio($vNomCanc->nomina_folio_interior).(!is_null($vNomCanc->nomina_subfolio) ? '-'.$vNomCanc->nomina_subfolio : '');

          $totales_nomina_reporte_efectivo = DB::table("vhum_nominas_recibos AS nrec")
          ->join("vhum_nominas_main AS nmain", "nrec.nomina_main", "nmain.id")
          ->where('nmain.token_nominas_periodos',$vNomCanc->token_nominas_periodos)
          ->sum('nrec.total_efectivo');

          $moneda_nomina_recibos = DB::table("vhum_nominas_recibos AS nrec")
          ->join("vhum_nominas_main AS nmain", "nrec.nomina_main", "nmain.id")
          ->where('nmain.token_nominas_periodos',$vNomCanc->token_nominas_periodos)
          ->value('nrec.nomina_moneda');

          $totales_nomina_pago_efectivo = DB::table("fnzs_pagos_pago AS pay")
          ->join("fnzs_pagos_pago_ordenes_vinculadas AS vinc", "pay.id", "=","vinc.pago_realizado")
          ->join("fnzs_pagos_orden AS order", "vinc.orden_pago_vinculada", "=", "order.id")
          ->join("vhum_nominas_main AS nmain", "order.nomina_main", "=", "nmain.id")
          ->whereNull("order.nomina_en_especie")
          ->where('nmain.token_nominas_periodos',$vNomCanc->token_nominas_periodos)
          ->sum('pay.monto_pago');

					$totales_nomina_saldo_efectivo = $totales_nomina_reporte_efectivo - $totales_nomina_pago_efectivo;

          $queryNominaEfectOrdPago = DB::table("fnzs_pagos_orden AS order")
          ->join("vhum_nominas_main AS nmain", "order.nomina_main", "=", "nmain.id")
          ->whereNull("order.nomina_en_especie")
          ->where('nmain.token_nominas_periodos',$vNomCanc->token_nominas_periodos)
          ->select('order.token_ordenPago', 'order.folio_ordenPago')
          ->first();
					$nomina_efectivo_ord_pago_token = $queryNominaEfectOrdPago ? $queryNominaEfectOrdPago->token_ordenPago :'';
					$nomina_efectivo_ord_pago_folio = $queryNominaEfectOrdPago ? "ORDP-".$JwtAuth->generarFolio($queryNominaEfectOrdPago->folio_ordenPago) :'';

          $totales_nomina_reporte_especie = DB::table("vhum_nominas_recibos AS nrec")
          ->join("vhum_nominas_main AS nmain", "nrec.nomina_main", "nmain.id")
          ->where('nmain.token_nominas_periodos',$vNomCanc->token_nominas_periodos)
          ->sum('nrec.total_en_especie');

          $totales_nomina_pago_especie = DB::table("fnzs_pagos_pago AS pay")
          ->join("fnzs_pagos_pago_ordenes_vinculadas AS vinc", "pay.id", "=","vinc.pago_realizado")
          ->join("fnzs_pagos_orden AS order", "vinc.orden_pago_vinculada", "=", "order.id")
          ->join("vhum_nominas_main AS nmain", "order.nomina_main", "=", "nmain.id")
          ->whereNotNull("order.nomina_en_especie")
          ->where('nmain.token_nominas_periodos',$vNomCanc->token_nominas_periodos)
          ->sum('pay.monto_pago');

          $totales_nomina_saldo_especie = $totales_nomina_reporte_especie - $totales_nomina_pago_especie;

          $queryNominaEspeOrdPago = DB::table("fnzs_pagos_orden AS order")
          ->join("vhum_nominas_main AS nmain", "order.nomina_main", "=", "nmain.id")
          ->whereNotNull("order.nomina_en_especie")
          ->where('nmain.token_nominas_periodos',$vNomCanc->token_nominas_periodos)
          ->select('order.token_ordenPago', 'order.folio_ordenPago')
          ->first();
					$nomina_especie_ord_pago_token = $queryNominaEspeOrdPago ? $queryNominaEspeOrdPago->token_ordenPago :'';
					$nomina_especie_ord_pago_folio = $queryNominaEspeOrdPago ? "ORDP-".$JwtAuth->generarFolio($queryNominaEspeOrdPago->folio_ordenPago) :'';

          $queryNominaPago = DB::table("fnzs_pagos_pago AS pay")
          ->join("fnzs_pagos_pago_ordenes_vinculadas AS vinc", "pay.id", "=","vinc.pago_realizado")
          ->join("fnzs_pagos_orden AS order", "vinc.orden_pago_vinculada", "=", "order.id")
          ->join("vhum_nominas_main AS nmain", "order.nomina_main", "=", "nmain.id")
          ->whereNull("order.nomina_en_especie")
          ->where('nmain.token_nominas_periodos',$vNomCanc->token_nominas_periodos)
          ->count();

          $nomina_vinculada[] = [
            "token_soli_cancel" => $vNomCanc->token_soli_cancel,
            "folio_soli_cancel" => $solicitud_folio,
            "vhum_observaciones_mov" => $JwtAuth->desencriptar($vNomCanc->vhum_observaciones_mov),
            //
            "token_nominas_periodos" => $vNomCanc->token_nominas_periodos,
            "nomina_folio_interior" => $nomina_folio_interior,
            "nomina_numero" => $vNomCanc->nomina_numero,
            "nomina_fecha_contabilizacion" => $JwtAuth->mostrarUnixAFechaMexico($vNomCanc->nomina_fecha_contabilizacion),
            //efectivo
            'nomina_reporte_efectivo' => "$".number_format($totales_nomina_reporte_efectivo,$JwtAuth->getMonedaAPI($moneda_nomina_recibos),'.', ',')." $moneda_nomina_recibos",
            'nomina_pago_efectivo' => "$".number_format($totales_nomina_pago_efectivo,$JwtAuth->getMonedaAPI($moneda_nomina_recibos),'.', ',')." $moneda_nomina_recibos",
            'nomina_saldo_efectivo' => "$".number_format($totales_nomina_saldo_efectivo,$JwtAuth->getMonedaAPI($moneda_nomina_recibos),'.', ',')." $moneda_nomina_recibos",
            'nomina_efectivo_ord_pago_token' => $nomina_efectivo_ord_pago_token,
            'nomina_efectivo_ord_pago_folio' => $nomina_efectivo_ord_pago_folio,
            //especie
            'nomina_reporte_especie' => "$".number_format($totales_nomina_reporte_especie,$JwtAuth->getMonedaAPI($moneda_nomina_recibos),'.', ',')." $moneda_nomina_recibos",
            'nomina_pago_especie' => "$".number_format($totales_nomina_pago_especie,$JwtAuth->getMonedaAPI($moneda_nomina_recibos),'.', ',')." $moneda_nomina_recibos",
            'nomina_saldo_especie' => "$".number_format($totales_nomina_saldo_especie,$JwtAuth->getMonedaAPI($moneda_nomina_recibos),'.', ',')." $moneda_nomina_recibos",
            'nomina_especie_ord_pago_token' => $nomina_especie_ord_pago_token,
            'nomina_especie_ord_pago_folio' => $nomina_especie_ord_pago_folio,
            'vinculacion_a_pagos' => $queryNominaPago > 0 ? true : false,
            "nomina_observaciones" => !is_null($vNomCanc->nomina_observaciones) ? $JwtAuth->desencriptar($vNomCanc->nomina_observaciones) : '',
          ];
        }
        
        $queryNominaEfectOrdPago = DB::table("fnzs_pagos_pago AS pay")
        ->join("fnzs_pagos_pago_ordenes_vinculadas AS vinc", "pay.id", "=","vinc.pago_realizado")
        ->join("fnzs_pagos_orden AS order", "vinc.orden_pago_vinculada", "=", "order.id")
        ->join("vhum_nominas_main AS nmain", "order.nomina_main", "=", "nmain.id")
        ->whereNull("order.nomina_en_especie")
        ->where('nmain.token_nominas_periodos',$nomina)
        ->select('order.token_ordenPago', 'order.folio_ordenPago')
        ->first();

        $desglose_nomina = [];
        $detalleNominaQuery = DB::table("vhum_nominas_recibos AS recibos")
        ->join("vhum_empleados_catalogo AS nomi_trab", "recibos.trabajador", "=", "nomi_trab.id")
        ->join("sos_personas AS people", "nomi_trab.empleado_name", "=", "people.id")
        ->join("teci_bancos AS bank", "nomi_trab.trabcuentabanc_banco", "=", "bank.id")
        ->join("vhum_nominas_main AS nomi", "recibos.nomina_main", "=", "nomi.id")
        ->join("vhum_centros_de_trabajo_catalogo AS c_trab", "recibos.nomina_registro_patronal", "c_trab.id")
        ->where('nomi.token_nominas_periodos',$nomina)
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

          $desglose_nomina[] = [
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
            "nomina_cfdi_comprobante" => [],
            "nomina_cfdi_emisor" => [],
            "nomina_cfdi_receptor" => [],
            "nomina_cfdi_conceptos" => [],
            "nomina_cfdi_complemento" => [],
            "nomina_cfdi_nomina" => []
          ];
          $contador++;
        }
        
        $queryPagoOrden = DB::table("fnzs_pagos_orden AS order")
        ->join("main_empresas AS emp", "order.empresa", "emp.id")
        ->join("main_empresa_usuario AS empusers", "emp.id", "empusers.empresa")
        ->join("teci_usuarios_catalogo AS users", "empusers.usuario", "users.id")
        ->whereIn('order.nomina_main', function ($query) use ($nomina) {
          $query->select('id')->from('vhum_nominas_main')
          ->where('token_nominas_periodos',$nomina);
        })
        ->where([
          "order.status_ordenPago" => TRUE,
          "emp.empresa_token" => $empresa,
          "users.usuario_token" => $usuario
        ])
        ->select(
          'order.id As id_orden_pago',
          'order.pago_orden_cancelada As op_cancel',
          'order.*',
          'emp.empresa_token', 
          'emp.zona_horaria'
        )
        ->orderBy("order.folio_ordenPago", "DESC")
        ->get();

        $ordenes_de_pago = $this->eachGeneralOrdenesPago($queryPagoOrden,$empresa,$usuario,$JwtAuth);
        // Función auxiliar rápida para transformar el resultado sin perder el estado 'null'
        $permite_cancelar = true;

        if (count($ordenes_de_pago) > 0) {
          // 1. Obtener estado de orden en efectivo
          $canceladaEfectivo = DB::table("fnzs_pagos_orden")
          ->where("nomina_main", $vNomCanc->nomina_id)
          ->whereNull("nomina_en_especie")
          ->value("pago_orden_cancelada");
        
          // 2. Obtener estado de orden en especie (en una sola consulta)
          $canceladaEspecie = DB::table("fnzs_pagos_orden")
          ->where("nomina_main", $vNomCanc->nomina_id)
          ->whereNotNull("nomina_en_especie")
          ->value("pago_orden_cancelada");
        
          // Regla: Si existe la orden ( no es null ) y su estado es 0 (no cancelada), BLOQUEA la cancelación.
          $efectivoBloquea = !is_null($canceladaEfectivo) && (int)$canceladaEfectivo === 0;
          $especieBloquea  = !is_null($canceladaEspecie)  && (int)$canceladaEspecie === 0;
        
          // Se permite cancelar solo si NINGUNA orden activa está bloqueando
          $permite_cancelar = !$efectivoBloquea && !$especieBloquea;
        }

        $dataMensaje = array(
          "status" => "success", 
          "code" => 200, 
          "nomina_vinculada"        => $nomina_vinculada,
          "desglose_nomina"         => $desglose_nomina,
          "ordenes_de_pago"         => $ordenes_de_pago,
          "cancelacion_habilitada"  => (bool)$permite_cancelar,
        );
      }
    }
    return response()->json($dataMensaje, $dataMensaje['code']);
	}

	public function confirmarCancelacionNomina(Request $request){
    $empresa = $request->get('malchut_ctx')->malchut_hotam;
    $usuario = $request->get('user_auth')->keter_davidic;

    if (!$empresa) {
      return response()->json(['status' => 'error','message' => 'Usuario no autenticado, debe seleccionar una empresa'], 428);
    }

    if (!$usuario) {
      return response()->json(['status' => 'error','message' => 'Usuario no autenticado'], 401);
    }

    $validate = \Validator::make($request->all(),[
      'token_soli_cancel' => 'required|string',
			'fecha_contabilizacion' => 'required|string',
      'comentarios_confirma_cancelacion' => 'required|string'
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
			$token_soli_cancel = $request->input('token_soli_cancel');
			$fecha_contabilizacion = $request->input("fecha_contabilizacion");
			$comentarios_confi = $request->input('comentarios_confirma_cancelacion');

			$OKTokenSoliCancel = isset($token_soli_cancel) && !empty($token_soli_cancel);
			$OKFechaContab = isset($fecha_contabilizacion) && !empty($fecha_contabilizacion) && preg_match($JwtAuth->filtroFecha(),$fecha_contabilizacion);
			$OKComentarios = isset($comentarios_confi) && !empty($comentarios_confi) && preg_match($JwtAuth->filtroAlfaNumerico(), $comentarios_confi);

			if ($OKTokenSoliCancel && $OKFechaContab && $OKComentarios) {
				$vEmp = DB::table("main_empresas AS emp")
				->join("main_empresa_usuario AS empuser", "emp.id", "=", "empuser.empresa")
				->join("vhum_empleados_catalogo AS trab", "empuser.empleado", "=", "trab.id")
				->join("teci_usuarios_catalogo AS users", "trab.id", "=", "users.empleado")
				->where('emp.empresa_token',$empresa)
				->where('users.usuario_token',$usuario)
				->select('emp.id','emp.zona_horaria','emp.root_tkn','users.id AS userr','users.id AS userr','users.jerarquia_main')
				->first();
				
				if (!$vEmp) return response()->json(['status' => 'error', 'message' => 'Entorno contable no encontrado'], 404);

				//da_te_default_timezone_set($vEmp->zona_horaria);
				$fechaContabilizacionUnix = $JwtAuth->convierteFechaEpoc($fecha_contabilizacion);
				$comentarios_encriptados = $JwtAuth->encriptar($comentarios_confi);
				$ahora = time();

				DB::beginTransaction();
				try {
					$nominaData = DB::table("vhum_nominas_main AS nomiMain")
          ->join("vhum_solicitudes_cancelacion AS nomCanc", "nomiMain.id", "=","nomCanc.vhum_movimiento_id")
          ->join("main_empresas AS emp", "nomiMain.nomina_empresa", "emp.id")
          ->join("main_empresa_usuario AS empusers", "emp.id", "empusers.empresa")
          ->join("teci_usuarios_catalogo AS users", "empusers.usuario", "users.id")
          ->where([
            "nomCanc.vhum_movimiento_tipo" => 'nomina',
            "nomCanc.token_soli_cancel" => $token_soli_cancel,
            "nomiMain.nomina_status" => TRUE,
            "emp.empresa_token" => $empresa,
            "users.usuario_token" => $usuario
          ])
          ->select('nomiMain.id AS nomina_id','nomiMain.token_nominas_periodos')
          ->lockForUpdate()->first();

          if (!$nominaData) {
            return response()->json([
              'status' => 'error', 
              'message' => 'No se encontraron nóminas registradas'
            ], 200);
          }

					$nominaSoliCancelDone = DB::table("vhum_solicitudes_cancelacion")
          ->where(['vhum_movimiento_tipo' => 'nomina','token_soli_cancel' => $token_soli_cancel,'vhum_cancel_realizada' => TRUE])
          ->first();

					$nominaCancelada = DB::table("vhum_nominas_main")
          ->where(['id' => $nominaData->nomina_id,'nomina_cancelada' => TRUE])
          ->first();

          if ($nominaSoliCancelDone && $nominaCancelada) {
            return response()->json([
              'status' => 'error', 
              'message' => 'Esta nómina ya está cancelada'
            ], 200);
          }

          $ordesPagoNominaExists = DB::table("fnzs_pagos_orden")
          ->where([
            "nomina_main" => $nominaData->nomina_id
          ])
          ->exists();

          $ordesPagoNominaCanceladas = DB::table("fnzs_pagos_orden")
          ->where([
            "nomina_main" => $nominaData->nomina_id,
            "pago_orden_cancelada" => FALSE
          ])
          ->get();

          if ($ordesPagoNominaExists && $ordesPagoNominaCanceladas->isEmpty()) {
            return response()->json([
              'status' => 'error', 
              'message' => 'Esta nómina no se puede cancelar ya que las ordenes de dispersión vinculadas no estan canceladas'
            ], 200);
          }

          $jerarquiaMain = $vEmp->jerarquia_main ?? null;
          $userAutorizado = $this->userConfigService->puedeAutorizar($jerarquiaMain);
          $user_jerarquia = $userAutorizado ? $vEmp->userr : NULL;

					$nominaEspecie = DB::table("vhum_nominas_especie")
          ->where(['nomina_main' => $nominaData->nomina_id])
          ->first();

          if ($nominaEspecie) {
            $maxFolioNomiEspCancel = DB::table('vhum_nominas_especie')->where('nomina_esp_empresa', $vEmp->id)->lockForUpdate()->max('nomina_esp_cancelacion_folio');
            $folioCancelNomiEspecie = $maxFolioNomiEspCancel ? $maxFolioNomiEspCancel + 1 : 1;
            DB::table("vhum_nominas_especie")->where("id",$nominaEspecie->id)
            ->update(array(
              "nomina_esp_cancelada" => TRUE,
              "nomina_esp_cancelado_user" => $user_jerarquia,
              "nomina_esp_cancelacion_folio" => $folioCancelNomiEspecie,
              "nomina_esp_fecha_contabilizacion_cancelacion" => $fechaContabilizacionUnix,
              "nomina_esp_cancelacion_observaciones" => $comentarios_encriptados
            ));
          }

          $maxFolioNomiMainCancel = DB::table('vhum_nominas_main')->where('nomina_empresa', $vEmp->id)->lockForUpdate()->max('nomina_cancelacion_folio');
          $folioCancelNomiMain = $maxFolioNomiMainCancel ? $maxFolioNomiMainCancel + 1 : 1;
          DB::table("vhum_nominas_main")->where("id",$nominaData->nomina_id)
          ->update(array(
            "nomina_cancelada" => TRUE,
            "nomina_cancelado_user" => $user_jerarquia,
            "nomina_cancelacion_folio" => $folioCancelNomiMain,
            "nomina_fecha_contabilizacion_cancelacion" => $fechaContabilizacionUnix,
            "nomina_cancelacion_observaciones" => $comentarios_encriptados
          ));

					DB::table("vhum_solicitudes_cancelacion")
          ->where([
            'vhum_movimiento_tipo' => 'nomina',
            'token_soli_cancel' => $token_soli_cancel
          ])
          ->limit(1)->update(array("vhum_cancel_realizada" => TRUE));
	
					DB::commit();
					return response()->json(['status' => 'success', 'message' => 'Cancelación y reversión contable finalizada con éxito'], 200);
				} catch (\Exception $e) {
          DB::rollBack();
          \Log::error("Error al recibir activo: " . $e->getMessage());
          return response()->json(['status' => 'error', 'message' => 'Ocurrió un error interno al procesar la solicitud. Contacte a soporte.' . $e->getMessage()], 500);
				}
			} else {
				$mensaje_error = '';
				if (!$OKTokenSoliCancel) $mensaje_error = 'Error en facturas seleccionadas, verifique su información o comuníquese a soporte';
				if (!$OKFechaContab) $mensaje_error = "Error en fecha de contabilización de pago, verifique su información";
				if (!$OKComentarios) $mensaje_error = 'Error en observaciones finales, verifique su información o comuníquese a soporte';
				$dataMensaje = array('status' => 'error', 'code' => 200, 'message' => $mensaje_error);
			}
    }
    return response()->json($dataMensaje, $dataMensaje['code']);
	}

  //funciones para solicitar cancelación
	public function eachGeneralOrdenesPago($listOrdenes,$empresa,$usuario,$JwtAuth){
		//factura_compra
    $idCompras = $listOrdenes->pluck('factura_compra')->filter()->unique()->toArray();
    $comprasMap = DB::table('eegr_compras')->whereIn('id', $idCompras)->get()->keyBy('id');
    
    $compraProveedorMap = DB::table("eegr_catalogo_proveedores AS catprov")
    ->join("sos_personas AS people", "catprov.proveedor", "=", "people.id")
    ->whereIn('catprov.id', $comprasMap->pluck('proveedor')->unique())
    ->select('catprov.*', 'people.nombre_extendido', 'people.nombre_com')
    ->get()->keyBy('id');
    
    $compraCompradorEmpMap = DB::table("main_empresas AS emp")
    ->join("sos_personas AS people", "emp.persona", "=", "people.id")
    ->whereIn('emp.id', $comprasMap->pluck('comprador')->unique())
    ->get()->keyBy('id');
    
    $detalleCompraMap = DB::table("eegr_compras_detalle AS detcomp")
    ->join("eegr_compras AS comp", "detcomp.numero_compra", "=", "comp.id")
    ->join("main_empresas AS emp", "comp.comprador", "=", "emp.id")
    ->join("main_empresa_usuario AS empuser", "emp.id", "=", "empuser.empresa")
    ->join("teci_usuarios_catalogo AS users", "empuser.usuario", "=", "users.id")
    ->whereIn('comp.token_compras', $comprasMap->pluck('token_compras')->unique())
    ->where([
      'emp.empresa_token' => $empresa,
      'users.usuario_token' => $usuario,
    ])
    ->select(
      'comp.token_compras AS id_compras',
      'detcomp.precio_unitario','detcomp.cantidad','detcomp.descuento','detcomp.traslados_total','detcomp.retenciones_total',
      'detcomp.tipo_de_cambio_detalle_compra'
    )
    ->get()->groupBy('id_compras');

		//factura_venta
    $idVentas = $listOrdenes->pluck('factura_venta')->filter()->unique()->toArray();
    $ventasMap = DB::table("ingr_ventas")->whereIn('id', $idVentas)->get()->keyBy('id');

    $ventasVendedorEmpMap = DB::table("main_empresas AS emp")
    ->join("sos_personas AS people", "emp.persona", "=", "people.id")
    ->whereIn('emp.id', $ventasMap->pluck('vendedor')->unique())
    ->get()->keyBy('id');

    $ventasVendedorPersMap = DB::table("vhum_empleados_catalogo AS vhum_pers")
    ->join("sos_personas AS people", "vhum_pers.empleado_name", "=", "people.id")
    ->whereIn('vhum_pers.id', $ventasMap->pluck('user_vendedor')->unique())
    ->get()->keyBy('id');

    //reembolso_main
    $idReembolsoMain = $listOrdenes->pluck('reembolso_main')->filter()->unique()->toArray();
    $reembolsosMap = DB::table("terc_reembolso_main AS reem_main")
    ->join("main_empresas AS emp", "reem_main.emisor", "=", "emp.id")
    //->join("terc_reembolso_solicitud AS reem_soli","order.reembolso_solicitud","=","reem_soli.id")
    ->where("emp.empresa_token",$empresa)
    ->whereIn('reem_main.id', function ($query) {
      $query->select('reembolso_main')->from('terc_reembolso_solicitud');
    })
		->whereIn('reem_main.id', $idReembolsoMain)
		->get()->keyBy('id');

    $reembolsoEmisorEmpMap = DB::table("main_empresas AS emp")
    ->join("sos_personas AS people", "emp.persona", "=", "people.id")
    ->whereIn('emp.id', $reembolsosMap->pluck('emisor')->unique())
    ->get()->keyBy('id');

    $reembolsoEmisorPersMap = DB::table("fnzs_catalogo_acreedores")->whereIn('id', $reembolsosMap->pluck('user_acreedor')->unique())->get()->keyBy('id');

    $reembolsoSoliMap = DB::table("terc_reembolso_solicitud AS reem_soli")
    ->join("teci_forma_pago AS fpago", "reem_soli.forma_pago", "=", "fpago.id")
    ->whereIn('reem_soli.reembolso_main', $idReembolsoMain)
		->orderBy('reem_soli.folio_solicitud', 'DESC')
    ->select(
      'reem_soli.reembolso_main AS id_reem_main',
      'reem_soli.moneda_entrante','reem_soli.importe_entrante'
    )
    ->get()->groupBy('id_reem_main');

    $reembolsoSoliAuthMap = DB::table("terc_reembolso_solicitud AS reem_soli")
    ->join("teci_forma_pago AS fpago", "reem_soli.forma_pago", "=", "fpago.id")
    ->where("reem_soli.autorizacion_egr","A")
    ->whereIn('reem_soli.reembolso_main', $idReembolsoMain)
		->orderBy('reem_soli.folio_solicitud', 'DESC')
    ->select(
      'reem_soli.reembolso_main AS id_reem_main',
      'reem_soli.moneda_entrante','reem_soli.importe_entrante','reem_soli.tipo_cambio'
    )
    ->get()->groupBy('id_reem_main');

    //anticipo_proveedor
    $idAnticipoProveedor = $listOrdenes->pluck('anticipo_proveedor')->filter()->unique()->toArray();
    $anticiposMap = DB::table("eegr_catalogo_proveedores_anticipo AS ant")
    ->join("main_empresas AS emp", "ant.empresa", "=", "emp.id")
    ->join("sos_personas AS people", "emp.persona", "=", "people.id")
    ->where("emp.empresa_token",$empresa)
		->whereIn('ant.uuid_anticipo', $idAnticipoProveedor)
		->get()->keyBy('id');

    $anticiposProveedorMap = DB::table("eegr_catalogo_proveedores_anticipo AS ant")
    ->join("eegr_catalogo_proveedores AS catprov", "ant.proveedor", "=", "catprov.id")
    ->join("sos_personas AS people", "catprov.proveedor", "=", "people.id")
    ->whereIn('ant.uuid_anticipo', $anticiposMap->pluck('uuid_anticipo')->unique())
    ->get()->keyBy('id');

    //$rOrdPag->ord_anticipo
    $idAnticipoORD = $listOrdenes->pluck('ord_anticipo')->filter()->unique()->toArray();
    $anticiposORDMap = DB::table("eegr_catalogo_proveedores_anticipo")->whereIn('uuid_anticipo', $idAnticipoORD)->get()->keyBy('uuid_anticipo');

    $anticiposORDEmpMap = DB::table("main_empresas AS emp")
    ->join("sos_personas AS people", "emp.persona", "=", "people.id")
    ->whereIn("emp.id", $anticiposORDMap->pluck('empresa')->unique())
    ->get()->keyBy('id');

    $anticiposORDDeudorMap = DB::table("fnzs_catalogo_deudores")
    ->whereIn("id", $anticiposORDMap->pluck('ant_deudor_vinculado')->unique())
    ->get()->keyBy('id');

    //$rOrdPag->nomina_main $rOrdPag->nomina_en_especie
    $idNominaEspecie = $listOrdenes->pluck('nomina_en_especie')->filter()->unique()->toArray();
    $nominaEspecieMap = DB::table("vhum_nominas_especie")
		->whereIn('id', function ($query) {
			$query->select('nomina_especie')->from('vhum_nominas_especie_desglose');
		})
		->whereIn('id', $idNominaEspecie)->get()->keyBy('id');

    $empEnviaEspecieNominaMap = DB::table("main_empresas AS emp")
    ->join("sos_personas AS people", "emp.persona", "=", "people.id")
    ->whereIn("emp.id", $nominaEspecieMap->pluck('nomina_esp_empresa')->unique())
		->get()->keyBy('id');

    $detailEspNominaMap = DB::table("vhum_nominas_especie_desglose AS desg_esp")
    ->join("vhum_nominas_especie AS nomi_esp", "desg_esp.nomina_especie", "=", "nomi_esp.id")
    ->whereIn("nomi_esp.token_nominas_especie", $nominaEspecieMap->pluck('token_nominas_especie')->unique())
    ->select(
      'nomi_esp.token_nominas_especie AS esp_tkn',
      'desg_esp.nomina_esp_moneda',
      'desg_esp.total_en_especie'
    )
    ->get()->groupBy('esp_tkn');

    //$rOrdPag->nomina_main
    $idNominaMain = $listOrdenes->pluck('nomina_main')->filter()->unique()->toArray();
		$nominaMainMap = DB::table("vhum_nominas_main")
		->whereIn('id', function ($query) {
			$query->select('nomina_main')->from('vhum_nominas_recibos');
		})
		->whereIn('id', $idNominaMain)->get()->keyBy('id');
		
		$empEnviaNominaMainMap = DB::table("main_empresas AS emp")
		->join("sos_personas AS people", "emp.persona", "=", "people.id")
		->whereIn("emp.id", $nominaMainMap->pluck('nomina_empresa')->unique())
		->get()->keyBy('id');
		
		$detalleNominaListaMap = DB::table("vhum_nominas_recibos AS recibos")
    ->join("vhum_nominas_main AS nomi_main", "recibos.nomina_main", "=", "nomi_main.id")
    ->whereIn("nomi_main.token_nominas_periodos", $nominaMainMap->pluck('token_nominas_periodos')->unique())
    ->select(
      'nomi_main.token_nominas_periodos AS nomi_tkn',
      'recibos.nomina_moneda',
      'recibos.total_efectivo'
    )
    ->get()->groupBy('nomi_tkn');

    //$rOrdPag->impuesto_sobre_nomina
    $idISNomina = $listOrdenes->pluck('impuesto_sobre_nomina')->filter()->unique()->toArray();
		$isNominaMap = DB::table("vhum_nominas_impuestos")->whereIn('id', $idISNomina)->get()->keyBy('id');
		
		$isNominaEstadoMap = DB::table("fnzs_catalogos_fed_estados_municipios")
		->whereIn("id", $isNominaMap->pluck('nomi_imp_estado')->unique())
		->get()->keyBy('id');
		
		$isNominaEmpMap = DB::table("main_empresas AS emp")
		->join("sos_personas AS people", "emp.persona", "=", "people.id")
		->whereIn("emp.id", $isNominaMap->pluck('nomina_empresa')->unique())
		->get()->keyBy('id');

    //$rOrdPag->aportacion_seguridad_social
    $idAportacionesSSOCIAL = $listOrdenes->pluck('aportacion_seguridad_social')->filter()->unique()->toArray();
    $aportSSocialMap = DB::table("vhum_aportaciones_seguridad_social_main")->whereIn("id", $idAportacionesSSOCIAL)->get()->keyBy('id');
		
		$ssocialEstMuniMap = DB::table("fnzs_catalogos_fed_estados_municipios")
		->whereIn("id", $aportSSocialMap->pluck('proveedor_imss')->unique())
		->get()->keyBy('id');
		
		$ssocialEmpMap = DB::table("main_empresas AS emp")
		->join("sos_personas AS people", "emp.persona", "=", "people.id")
		->whereIn("emp.id", $aportSSocialMap->pluck('aport_ssocial_empresa')->unique())
		->get()->keyBy('id');

    //$rOrdPag->declaracion_imp_federales
    $idDeclaImpFed = $listOrdenes->pluck('declaracion_imp_federales')->filter()->unique()->toArray();
    $declaracionesImpFederalesMap = DB::table("cont_reg_fisc_declaraciones_imp_federales")->whereIn("id", $idDeclaImpFed)->get()->keyBy('id');

    $decFedEstMuniMap = DB::table("fnzs_catalogos_fed_estados_municipios")
		->whereIn("id", $declaracionesImpFederalesMap->pluck('proveedor_sat')->unique())
		->get()->keyBy('id');

    $decFedEmpMap = DB::table("main_empresas AS emp")
    ->join("sos_personas AS people", "emp.persona", "=", "people.id")
		->whereIn("emp.id", $declaracionesImpFederalesMap->pluck('declaracion_empresa')->unique())
		->get()->keyBy('id');

    //$asimilados_reporte
    $idAsimiladosMain = $listOrdenes->pluck('asimilados_reporte')->filter()->unique()->toArray();
		$asimiladosMainMap = DB::table("vhum_reporte_asimilados_main")
		->whereIn('id', function ($query) {
			$query->select('asim_reporte')->from('vhum_reporte_asimilados_desglose');
		})
		->whereIn('id', $idAsimiladosMain)->get()->keyBy('id');

    $asimiladosReceptorMap = DB::table("sos_personas AS prov")
    ->join("eegr_catalogo_proveedores AS catprov", "prov.id", "catprov.proveedor")
    ->join("vhum_reporte_asimilados_desglose AS asim_desg", "catprov.id", "asim_desg.desglose_asim_receptor")
    ->join("vhum_reporte_asimilados_main AS asim_main", "asim_desg.asim_reporte", "=", "asim_main.id")
		->whereIn('asim_main.token_reporte_asim', $asimiladosMainMap->pluck('token_reporte_asim')->unique())
    ->select(
      'catprov.*', 
      'prov.nombre_extendido',
      'prov.nombre_com',
      'asim_main.token_reporte_asim'
    )
    ->get()->keyBy('token_reporte_asim');

		$asimEmpMap = DB::table("main_empresas AS emp")
		->join("sos_personas AS people", "emp.persona", "=", "people.id")
		->whereIn("emp.id", $asimiladosMainMap->pluck('asim_empresa')->unique())
		->get()->keyBy('id');

		$asimiladosTotalMap = DB::table("cfdi_comprobantes_fiscales AS cfd_info")
    ->join("cfdi_vinculacion_asimilados_reporte AS vinc_asim", "cfd_info.id", "=", "vinc_asim.comprobante_fiscal")
    ->join("vhum_reporte_asimilados_main AS asim_main", "vinc_asim.asimilados_reporte_vinculado", "=", "asim_main.id")
		->whereIn('asim_main.token_reporte_asim', $asimiladosMainMap->pluck('token_reporte_asim')->unique())
    ->select(
      'cfd_info.id AS cfdi_id', 
      'cfd_info.cfdi_comprobante_total', // O idealmente, solo los campos que necesites
      'asim_main.token_reporte_asim'
    )
    ->get()->keyBy('token_reporte_asim');
		
		$detalleAsimiladosListaMap = DB::table("vhum_reporte_asimilados_desglose AS desg")
    ->join("vhum_reporte_asimilados_main AS asim_main", "desg.asim_reporte", "=", "asim_main.id")
    ->whereIn("asim_main.token_reporte_asim", $nominaMainMap->pluck('token_reporte_asim')->unique())
    ->select(
      'asim_main.token_reporte_asim AS asim_tkn',
      'desg.desglose_asim_moneda',
      'desg.total_deducciones',
      'desg.total_percepciones'
    )
    ->get()->groupBy('nomi_tkn');

    $idCancela = $listOrdenes->pluck('pago_orden_cancel_user')->filter()->unique()->toArray();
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

		$ordenes_pago = array();
    $id_list = 1;
    foreach ($listOrdenes as $rOrdPag) {
      //da_te_default_timezone_set($rOrdPag->zona_horaria);
      $fecha_contabilizacion_doc_anterior = "";
      $autorizacion_pay = $rOrdPag->autorizacion_pay ? true : false;
      $fecha_autorizacion_pay = $rOrdPag->autorizacion_pay ? gmdate('Y-m-d H:i:s', $rOrdPag->fecha_autorizacion_pay) : "---";
      $status_pay_bool = $rOrdPag->autorizacion_pay && $rOrdPag->orden_terminada_bool ? true : false;

      $factura_relacionada_typo = "---";
      $factura_relacionada_link = "";
      $factura_relacionada_token = "---";
      $factura_relacionada_string = "---";

      $orden_emisor_emp = "---";

      $orden_emisor_personal_token = "";
      $orden_emisor_personal_folio = "";
      $orden_emisor_personal_nombre = "";
      $orden_emisor_personal_nombre_comercial = "";

      $importe_total_anticipo = 0;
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
      if (!is_null($rOrdPag->factura_compra)) {
        $factura_relacionada_typo = "compras";
        $oBuy = $comprasMap->get($rOrdPag->factura_compra);
        $mostrar_partida = $oBuy ? true : false;
        if ($oBuy) {
          $fecha_contabilizacion_doc_anterior = date('Y-m-d',$oBuy->fecha_contabilizacion);
          $vpComp = $compraProveedorMap->get($oBuy->proveedor);
  
          if ($vpComp) {
            $orden_emisor_personal_token = $vpComp->token_cat_proveedores;
            $orden_emisor_personal_folio = 'PRV-'.$JwtAuth->generarFolio($vpComp->folio) . ($vpComp->post_folio != NULL ? '-'.$vpComp->post_folio : '');
            $orden_emisor_personal_nombre = $JwtAuth->desencriptar($vpComp->nombre_extendido);
            $orden_emisor_personal_nombre_comercial = !is_null($vpComp->nombre_com) ? $JwtAuth->desencriptar($vpComp->nombre_com) : '';
          }
  
          $orden_moneda_inicial_name = $oBuy->moneda;
          $orden_moneda_inicial_decimales = $JwtAuth->getMonedaAPI($oBuy->moneda);
          $orden_moneda_autorizado_inicial_name = $oBuy->moneda;
          $orden_moneda_autorizado_inicial_decimales = $JwtAuth->getMonedaAPI($oBuy->moneda);
          $orden_moneda_autorizado_final_name = $oBuy->moneda;
          $orden_moneda_autorizado_final_decimales = $JwtAuth->getMonedaAPI($oBuy->moneda);
  
          $factura_relacionada_token = $oBuy->token_compras;
          $factura_relacionada_string = "COMP-" . $JwtAuth->generarFolio($oBuy->folio_compra);
          $factura_relacionada_link = "https://downloads.sos-mexico.com.mx/compras_pdf/".$factura_relacionada_token;
  
          $vpComp = $compraCompradorEmpMap->get($oBuy->comprador);
          if ($vpComp) {
            $orden_emisor_emp = $vpComp->abrev_nombre;
          }
  
          $detalleCompraLista = $detalleCompraMap->get($oBuy->token_compras) ?? collect([]);
          //var_dump($detalleCompraLista);
          foreach ($detalleCompraLista as $vDetBuy) {
            $subtotal_simple = floatval($vDetBuy->precio_unitario) * $vDetBuy->cantidad;
            
            $importe_concepto_simple = $subtotal_simple - floatval($vDetBuy->descuento) + floatval($vDetBuy->traslados_total) - floatval($vDetBuy->retenciones_total);
            $importe_total_inicial += $importe_concepto_simple;
            $importe_autorizado_inicial += $importe_concepto_simple;
  
            $subtotal_convert = (floatval($vDetBuy->precio_unitario) * floatval($vDetBuy->tipo_de_cambio_detalle_compra)) * $vDetBuy->cantidad;
            $importe_concepto_convert = $subtotal_convert - floatval($vDetBuy->descuento) + floatval($vDetBuy->traslados_total) - floatval($vDetBuy->retenciones_total);
            $importe_autorizado_final += $importe_concepto_convert;
  
            //$totalDetComp = number_format($subtotal,$moneda_decimales,'.', ',');
            //$totalDetCompFormat = number_format($subtotal,$moneda_decimales,'.', ',');
            //$format_precio_unitario = number_format($vDetBuy->precio_unitario,$moneda_decimales,'.', ',');
            //$format_descuento = number_format($vDetBuy->descuento,$moneda_decimales,'.', ',');
            //$format_retenciones = number_format($vDetBuy->retenciones_total,$moneda_decimales,'.', ',');
            //$format_traslados = number_format($vDetBuy->traslados_total,$moneda_decimales,'.', ',');
          }

          $importe_total_anticipo += $oBuy->anticipo;
          $importe_total_inicial -= $oBuy->anticipo;
          $importe_autorizado_inicial -= $oBuy->anticipo;
          $importe_autorizado_final -= $oBuy->anticipo;
        }
      }

      if (!is_null($rOrdPag->factura_venta)) {
        $factura_relacionada_typo = "ventas";
				$oSell = $ventasMap->get($rOrdPag->factura_venta);
				$mostrar_partida = $oSell ? true : false;

        if ($oSell) {
          $fecha_contabilizacion_doc_anterior = date('Y-m-d',$oSell->fecha_contabilizacion);
          $factura_relacionada_token = $oSell->token_ventas;
          $factura_relacionada_string = "VENT-" . $JwtAuth->generarFolio($oSell->numero_venta);
          $factura_relacionada_link = "https://downloads.sos-mexico.com.mx/ventas_pdf/".$factura_relacionada_token;

					$empVend = $ventasVendedorEmpMap->get($oSell->vendedor);
          if ($empVend) {
            $orden_emisor_emp = $empVend->abrev_nombre;
          }

					$persVend = $ventasVendedorPersMap->get($oSell->vendedor);
          if ($persVend) {
            $orden_emisor_personal_nombre = $JwtAuth->desencriptarNombres($persVend->paterno,$persVend->materno,$persVend->nombre);
          }
        }
      }

      if (!is_null($rOrdPag->reembolso_main)) {
        $factura_relacionada_typo = "reembolsos";
				$rReem = $reembolsosMap->get($rOrdPag->reembolso_main);
        $mostrar_partida = $rReem ? true : false;

        if ($rReem) {
          //$fecha_contabilizacion_doc_anterior = gmdate('Y-m-d H:i:s',$rReem->fecha_contabilizacion);
          $factura_relacionada_token = $rReem->token_reem;
          $factura_relacionada_string = 'REEM-'.$JwtAuth->generarFolio($rReem->folio_reem).(!is_null($rReem->post_folio_reem) ? '-'.$rReem->post_folio_reem : '');
          $factura_relacionada_link = "https://downloads.sos-mexico.com.mx/reembolso_pdf/".$factura_relacionada_token;

					$vEmi = $reembolsoEmisorEmpMap->get($rReem->emisor);
          if ($vEmi) {
            $orden_emisor_emp = $vEmi->abrev_nombre;
          }

          $vpEmi = $reembolsoEmisorPersMap->get($rReem->user_acreedor);
          if ($vpEmi) {
            $orden_emisor_personal_token = $vpEmi->token_cat_acreedores;
            $orden_emisor_personal_folio = 'ACREE-'.$JwtAuth->generarFolio($vpEmi->acr_folio).(!is_null($vpEmi->acr_post_folio) ? '-'.$vpEmi->acr_post_folio : '');
            $orden_emisor_personal_nombre = $JwtAuth->desencriptar($vpEmi->acr_titular);
            $orden_emisor_personal_nombre_comercial = !is_null($vpEmi->acr_nombre_comercial) ? $JwtAuth->desencriptar($vpEmi->acr_nombre_comercial) : '';
          }

          $soli_reem = $reembolsoSoliMap->get($rOrdPag->reembolso_main) ?? collect([]);
          foreach ($soli_reem as $vSoliR) {
            $orden_moneda_inicial_name = $vSoliR->moneda_entrante;
            $orden_moneda_inicial_decimales = $JwtAuth->getMonedaAPI($vSoliR->moneda_entrante);
            $importe_total_inicial += $vSoliR->importe_entrante;
          }

          $soli_reem_auth = $reembolsoSoliAuthMap->get($rOrdPag->reembolso_main) ?? collect([]);
          foreach ($soli_reem_auth as $vSoliA) {
            $orden_moneda_autorizado_inicial_tkn = $vSoliA->moneda_entrante;
            $orden_moneda_autorizado_inicial_name = $vSoliA->moneda_entrante;
            $orden_moneda_autorizado_inicial_decimales = $JwtAuth->getMonedaAPI($vSoliA->moneda_entrante);

            $importe_autorizado_inicial = $importe_autorizado_inicial + $vSoliA->importe_entrante;
            $importe_autorizado_final = $importe_autorizado_inicial * $vSoliA->tipo_cambio;

            $orden_moneda_autorizado_final_name = $vSoliA->moneda_entrante;
            $orden_moneda_autorizado_final_decimales = $JwtAuth->getMonedaAPI($vSoliA->moneda_entrante);
          }
        }
      }

      if (!is_null($rOrdPag->anticipo_proveedor)) {
				$factura_relacionada_typo = "anticipos";
				$oAnt = $anticiposMap->get($rOrdPag->anticipo_proveedor);
        $mostrar_partida = $oAnt ? true : false;

        if ($oAnt) {
          $fecha_contabilizacion_doc_anterior = date('Y-m-d',$oAnt->ant_fecha_contabilizacion);
          $factura_relacionada_token = $oAnt->uuid_anticipo;
          $factura_relacionada_string = 'ANT-'.$JwtAuth->generarFolio($oAnt->folio_anticipo);
          $factura_relacionada_link = "https://downloads.sos-mexico.com.mx/anticipo_pdf/".$factura_relacionada_token;

          $vopAnt = $anticiposProveedorMap->get($oAnt->uuid_anticipo);
          if ($vopAnt) {
            $orden_emisor_personal_folio = 'PRV-'.$JwtAuth->generarFolio($vopAnt->folio) . ($vopAnt->post_folio != NULL ? '-'.$vopAnt->post_folio : '');
            $orden_emisor_personal_nombre = $JwtAuth->desencriptar($vopAnt->nombre_extendido);
            $orden_emisor_personal_nombre_comercial = !is_null($vopAnt->nombre_com) ? $JwtAuth->desencriptar($vopAnt->nombre_com) : '';
          }

          $orden_moneda_inicial_name = $oAnt->moneda_code;
          $orden_moneda_inicial_decimales = $oAnt->moneda_decimales;
          $importe_total_inicial += ($oAnt->monto_total * $oAnt->tipo_cambio);

          $orden_moneda_autorizado_inicial_tkn = $oAnt->moneda_code;
          $orden_moneda_autorizado_inicial_name = $oAnt->moneda_code;
          $orden_moneda_autorizado_inicial_decimales = $oAnt->moneda_decimales;

          $importe_autorizado_inicial += $oAnt->monto_total;
          $importe_autorizado_final = $importe_autorizado_inicial * $oAnt->tipo_cambio;

          $orden_moneda_autorizado_final_name = $oAnt->moneda_code;
          $orden_moneda_autorizado_final_decimales = $oAnt->moneda_decimales;
        }
      }
      //$rOrdPag->ord_deudor
      if (!is_null($rOrdPag->ord_anticipo)) {
        $factura_relacionada_typo = "anticipos";
        $ordAnt = $anticiposORDMap->get($rOrdPag->ord_anticipo);
        $mostrar_partida = $ordAnt ? true : false;

        if ($ordAnt) {
          $fecha_contabilizacion_doc_anterior = date('Y-m-d',$ordAnt->ant_fecha_contabilizacion);
          $factura_relacionada_token = $ordAnt->uuid_anticipo;
          $factura_relacionada_link = "https://downloads.sos-mexico.com.mx/anticipo_pdf/".$factura_relacionada_token;
          $factura_relacionada_string = 'ANT-'.$JwtAuth->generarFolio($ordAnt->folio_anticipo);

          $vEmpAnt = $anticiposORDEmpMap->get($ordAnt->empresa);
          if ($vEmpAnt) {
            $orden_emisor_emp = $vEmpAnt->abrev_nombre;
          }

          $oDeu = $anticiposORDDeudorMap->get($ordAnt->ant_deudor_vinculado);
          if ($oDeu) {
            $orden_emisor_personal_token = $oDeu->token_cat_deudores;
            $folio_deu = 'DEU-'.$JwtAuth->generarFolio($oDeu->deu_folio).(!is_null($oDeu->deu_post_folio) ? '-'.$oDeu->deu_post_folio : '');
            $orden_emisor_personal_folio = $folio_deu;
            $orden_emisor_personal_nombre = !is_null($oDeu->deu_titular) && $oDeu->deu_titular != '' ? $JwtAuth->desencriptar($oDeu->deu_titular) : 'N/A';
          }

          $orden_moneda_inicial_name = $ordAnt->moneda_code;
          $orden_moneda_inicial_decimales = $ordAnt->moneda_decimales;
          $importe_total_inicial += ($ordAnt->monto_total * $ordAnt->tipo_cambio);

          $orden_moneda_autorizado_inicial_tkn = $ordAnt->moneda_code;
          $orden_moneda_autorizado_inicial_name = $ordAnt->moneda_code;
          $orden_moneda_autorizado_inicial_decimales = $ordAnt->moneda_decimales;

          $importe_autorizado_inicial += $ordAnt->monto_total;
          $importe_autorizado_final = $importe_autorizado_inicial * $ordAnt->tipo_cambio;

          $orden_moneda_autorizado_final_name = $ordAnt->moneda_code;
          $orden_moneda_autorizado_final_decimales = $ordAnt->moneda_decimales;
        }
      }

      if (!is_null($rOrdPag->nomina_main)) {
        if (!is_null($rOrdPag->nomina_en_especie)) {
          $factura_relacionada_typo = "nominas_especie";
          $vEspNom = $nominaEspecieMap->get($rOrdPag->nomina_en_especie);
          $mostrar_partida = $vEspNom ? true : false;
          if ($vEspNom) {
						$vEspEmpNom = $empEnviaEspecieNominaMap->get($vEspNom->nomina_esp_empresa);
            if ($vEspEmpNom) {
              $orden_emisor_emp = $vEspEmpNom->abrev_nombre;
            }

            $fecha_contabilizacion_doc_anterior = date('Y-m-d',$vEspNom->nomina_esp_fecha_contabilizacion);
            $factura_relacionada_token = $vEspNom->token_nominas_especie;
            $factura_relacionada_string = 'NOM-ES-'.$JwtAuth->generarFolio($vEspNom->nomina_esp_folio_interior).(!is_null($vEspNom->nomina_esp_subfolio) ? '-'.$vEspNom->nomina_esp_subfolio : '');
            $factura_relacionada_link = "https://downloads.sos-mexico.com.mx/nomina_en_especie_pdf/".$factura_relacionada_token;
            
						$detailEspNominaLista = $detailEspNominaMap->get($vEspNom->token_nominas_especie) ?? collect([]);
            foreach ($detailEspNominaLista as $vNomDetEsp) {
              $orden_moneda_inicial_name = $vNomDetEsp->nomina_esp_moneda;
              $orden_moneda_inicial_decimales = $JwtAuth->getMonedaAPI($vNomDetEsp->nomina_esp_moneda);
              $orden_moneda_autorizado_inicial_name = $vNomDetEsp->nomina_esp_moneda;
              $orden_moneda_autorizado_inicial_decimales = $JwtAuth->getMonedaAPI($vNomDetEsp->nomina_esp_moneda);
              $orden_moneda_autorizado_final_name = $vNomDetEsp->nomina_esp_moneda;
              $orden_moneda_autorizado_final_decimales = $JwtAuth->getMonedaAPI($vNomDetEsp->nomina_esp_moneda);
              $importe_concepto_simple = floatval($vNomDetEsp->total_en_especie);
              $importe_total_inicial += $importe_concepto_simple;
              $importe_autorizado_inicial += $importe_concepto_simple;

              $importe_autorizado_final += floatval($vNomDetEsp->total_en_especie);
            }
          }
        } else {
          $factura_relacionada_typo = "nominas";
					$vNom = $nominaMainMap->get($rOrdPag->nomina_main);

          $mostrar_partida = $vNom ? true : false;
          if ($vNom) {
						$vEmpNom = $empEnviaNominaMainMap->get($vNom->nomina_empresa);
            if ($vEmpNom) {
              $orden_emisor_emp = $vEmpNom->abrev_nombre;
            }
            
            $fecha_contabilizacion_doc_anterior = date('Y-m-d',$vNom->nomina_fecha_contabilizacion);
            $factura_relacionada_token = $vNom->token_nominas_periodos;
            $factura_relacionada_string = 'NOM-EF-'.$JwtAuth->generarFolio($vNom->nomina_folio_interior).(!is_null($vNom->nomina_subfolio) ? '-'.$vNom->nomina_subfolio : '');
            $factura_relacionada_link = "https://downloads.sos-mexico.com.mx/nomina_en_efectivo_pdf/".$factura_relacionada_token;
            
						$detalleNominaLista = $detalleNominaListaMap->get($vNom->token_nominas_periodos);
            foreach ($detalleNominaLista as $vNomDetMain) {
              $orden_moneda_inicial_name = $vNomDetMain->nomina_moneda;
              $orden_moneda_inicial_decimales = $JwtAuth->getMonedaAPI($vNomDetMain->nomina_moneda);
              $orden_moneda_autorizado_inicial_name = $vNomDetMain->nomina_moneda;
              $orden_moneda_autorizado_inicial_decimales = $JwtAuth->getMonedaAPI($vNomDetMain->nomina_moneda);
              $orden_moneda_autorizado_final_name = $vNomDetMain->nomina_moneda;
              $orden_moneda_autorizado_final_decimales = $JwtAuth->getMonedaAPI($vNomDetMain->nomina_moneda);

              $importe_concepto_simple = floatval($vNomDetMain->total_efectivo);
              $importe_total_inicial += $importe_concepto_simple;
              $importe_autorizado_inicial += $importe_concepto_simple;

              $importe_autorizado_final += floatval($vNomDetMain->total_efectivo);
            }
          }
        }
      }

      if (!is_null($rOrdPag->impuesto_sobre_nomina)) {
        $factura_relacionada_typo = "impuestos sobre nómina";
				$oIsn = $isNominaMap->get($rOrdPag->impuesto_sobre_nomina);
        $mostrar_partida = $oIsn ? true : false;

        if ($oIsn) {
          $fecha_contabilizacion_doc_anterior = date('Y-m-d',$oIsn->nomi_imp_fecha_contabilizacion);
					
					$vIsnEst = $isNominaEstadoMap->get($oIsn->nomi_imp_estado);
          if ($vIsnEst) {
            $orden_emisor_personal_token = $vIsnEst->fed_est_mun_token;
            $orden_emisor_personal_folio = 'FEM-'.$JwtAuth->generarFolio($vIsnEst->fed_est_mun_folio).(!is_null($vIsnEst->fed_est_mun_subfolio) ? '-'.$vIsnEst->fed_est_mun_subfolio : '');
            $orden_emisor_personal_nombre = $JwtAuth->desencriptar($vIsnEst->fed_est_mun_entidad);
          }

          $orden_moneda_inicial_name = $oIsn->nomi_imp_moneda;
          $orden_moneda_inicial_decimales = $JwtAuth->getMonedaAPI($oIsn->nomi_imp_moneda);
          $orden_moneda_autorizado_inicial_name = $oIsn->nomi_imp_moneda;
          $orden_moneda_autorizado_inicial_decimales = $JwtAuth->getMonedaAPI($oIsn->nomi_imp_moneda);
          $orden_moneda_autorizado_final_name = $oIsn->nomi_imp_moneda;
          $orden_moneda_autorizado_final_decimales = $JwtAuth->getMonedaAPI($oIsn->nomi_imp_moneda);

          $factura_relacionada_token = $oIsn->nomi_imp_token;
          $folio_nomina = $oIsn->nomi_imp_folio_interior;
          $post_folio_nomina = $oIsn->nomi_imp_subfolio;
          $factura_relacionada_string = 'NOM-IMP-'.$JwtAuth->generarFolio($folio_nomina).(!is_null($post_folio_nomina) ? '-'.$post_folio_nomina : '');
          $factura_relacionada_link = "https://downloads.sos-mexico.com.mx/impuestos_sobre_nomina_pdf/".$factura_relacionada_token;

					$vIsnEmp = $isNominaEmpMap->get($oIsn->nomina_empresa);
          if ($vIsnEmp) {
            $orden_emisor_emp = $vIsnEmp->abrev_nombre;
          }

          $importe_total_inicial = $oIsn->nomi_imp_impuesto_total_a_pagar;
          $importe_autorizado_inicial = $oIsn->nomi_imp_impuesto_total_a_pagar;
          $importe_autorizado_final = $oIsn->nomi_imp_impuesto_total_a_pagar;
        }
      }

      if (!is_null($rOrdPag->aportacion_seguridad_social)) {
        $factura_relacionada_typo = "aportaciones de seguridad social";
				$oIMMS = $aportSSocialMap->get($rOrdPag->aportacion_seguridad_social);
        $mostrar_partida = $oIMMS ? true : false;

        if ($oIMMS) {
          $fecha_contabilizacion_doc_anterior = date('Y-m-d',$oIMMS->aport_ssocial_fecha_contabilizacion);
					$vFed = $ssocialEstMuniMap->get($oIMMS->proveedor_imss);
          if ($vFed) {
            $orden_emisor_personal_token = $vFed->fed_est_mun_token;
            $orden_emisor_personal_folio = 'FEM-'.$JwtAuth->generarFolio($vFed->fed_est_mun_folio).(!is_null($vFed->fed_est_mun_subfolio) ? '-'.$vFed->fed_est_mun_subfolio : '');
            $orden_emisor_personal_nombre = $JwtAuth->desencriptar($vFed->fed_est_mun_entidad);
          }

          $orden_moneda_inicial_name = $oIMMS->aport_ssocial_moneda;
          $orden_moneda_inicial_decimales = $JwtAuth->getMonedaAPI($oIMMS->aport_ssocial_moneda);
          $orden_moneda_autorizado_inicial_name = $oIMMS->aport_ssocial_moneda;
          $orden_moneda_autorizado_inicial_decimales = $JwtAuth->getMonedaAPI($oIMMS->aport_ssocial_moneda);
          $orden_moneda_autorizado_final_name = $oIMMS->aport_ssocial_moneda;
          $orden_moneda_autorizado_final_decimales = $JwtAuth->getMonedaAPI($oIMMS->aport_ssocial_moneda);

          $factura_relacionada_token = $oIMMS->aport_ssocial_token;
          $aport_ssocial_folio = $oIMMS->aport_ssocial_folio_interior;
          $aport_ssocial_post_folio = $oIMMS->aport_ssocial_subfolio;
          $factura_relacionada_string = 'APORT-IMSS-'.$JwtAuth->generarFolio($aport_ssocial_folio).(!is_null($aport_ssocial_post_folio) ? '-'.$aport_ssocial_post_folio : '');
          $factura_relacionada_link = "https://downloads.sos-mexico.com.mx/aportaciones_de_seguridad_social_pdf/".$factura_relacionada_token;
					
					$vSocialEmp = $ssocialEmpMap->get($oIMMS->aport_ssocial_empresa);
          if ($vSocialEmp) {
            $orden_emisor_emp = $vSocialEmp->abrev_nombre;
          }
					
					$ssocialTotales = DB::table("imss_cuotas_detalle")
					->where("aportaciones_main", $oIMMS->id)
					->whereNotIn('label', ['SUBTOTAL', 'SUBTOTAL SEGUROS IMSS', 'SUBTOTAL RCV','SUBTOTAL VIVIENDA Y ACV'])
					->sum('total');
					if ($ssocialTotales) {
						$importe_total_inicial = $ssocialTotales;
						$importe_autorizado_inicial = $ssocialTotales;
						$importe_autorizado_final = $ssocialTotales;
					}
        }
      }

      if (!is_null($rOrdPag->declaracion_imp_federales)) {
        $factura_relacionada_typo = "declaraciones de impuestos federales";
				$oDecFed = $declaracionesImpFederalesMap->get($rOrdPag->declaracion_imp_federales);
        $mostrar_partida = $oDecFed ? true : false;

        if ($oDecFed) {
          $fecha_contabilizacion_doc_anterior = date('Y-m-d',$oDecFed->declaracion_fecha_contabilizacion);
					$vDecEstMuni = $decFedEstMuniMap->get($oDecFed->proveedor_sat);
          if ($vDecEstMuni) {
            $orden_emisor_personal_token = $vDecEstMuni->fed_est_mun_token;
            $orden_emisor_personal_folio = 'FEM-'.$JwtAuth->generarFolio($vDecEstMuni->fed_est_mun_folio).(!is_null($vDecEstMuni->fed_est_mun_subfolio) ? '-'.$vDecEstMuni->fed_est_mun_subfolio : '');
            $orden_emisor_personal_nombre = $JwtAuth->desencriptar($vDecEstMuni->fed_est_mun_entidad);
          }

          $orden_moneda_inicial_name = $oDecFed->declaracion_moneda;
          $orden_moneda_inicial_decimales = $JwtAuth->getMonedaAPI($oDecFed->declaracion_moneda);
          $orden_moneda_autorizado_inicial_name = $oDecFed->declaracion_moneda;
          $orden_moneda_autorizado_inicial_decimales = $JwtAuth->getMonedaAPI($oDecFed->declaracion_moneda);
          $orden_moneda_autorizado_final_name = $oDecFed->declaracion_moneda;
          $orden_moneda_autorizado_final_decimales = $JwtAuth->getMonedaAPI($oDecFed->declaracion_moneda);

          $factura_relacionada_token = $oDecFed->declaracion_token;
          $factura_relacionada_string = 'DEC-IMPFED-'.$JwtAuth->generarFolio($oDecFed->declaracion_folio_interior).(!is_null($oDecFed->declaracion_subfolio) ? '-'.$oDecFed->declaracion_subfolio : '');
          $factura_relacionada_link = "https://downloads.sos-mexico.com.mx/declaraciones_de_impuestos_federales_pdf/".$factura_relacionada_token;

					$vDecEmp = $decFedEmpMap->get($oDecFed->declaracion_empresa);
          if ($vDecEmp) {
            $orden_emisor_emp = $vDecEmp->abrev_nombre;
          }
					
					$decFedCantidadAPagar = DB::table("cont_reg_fisc_declaraciones_imp_federales_desglose")
					->where("declaracion", $oDecFed->id)
					->sum('dec_desglose_impuesto_cantidad_a_pagar');
					if ($decFedCantidadAPagar) {
						$importe_total_inicial = $decFedCantidadAPagar;
						$importe_autorizado_inicial = $decFedCantidadAPagar;
						$importe_autorizado_final = $decFedCantidadAPagar;
					}
        }
      }
      
      if (!is_null($rOrdPag->asimilados_reporte)) {
        $factura_relacionada_typo = "reporte de asimilados";
				$oAsim = $asimiladosMainMap->get($rOrdPag->asimilados_reporte);
        $mostrar_partida = $oAsim ? true : false;

        if ($oAsim) {
          $fecha_contabilizacion_doc_anterior = date('Y-m-d',$oAsim->asim_fecha_contabilizacion);

          $orden_moneda_inicial_name = $oAsim->asim_main_moneda;
          $orden_moneda_inicial_decimales = $JwtAuth->getMonedaAPI($oAsim->asim_main_moneda);
          $orden_moneda_autorizado_inicial_name = $oAsim->asim_main_moneda;
          $orden_moneda_autorizado_inicial_decimales = $JwtAuth->getMonedaAPI($oAsim->asim_main_moneda);
          $orden_moneda_autorizado_final_name = $oAsim->asim_main_moneda;
          $orden_moneda_autorizado_final_decimales = $JwtAuth->getMonedaAPI($oAsim->asim_main_moneda);

          $factura_relacionada_token = $oAsim->token_reporte_asim;
          $factura_relacionada_string = 'ASIM-'.$JwtAuth->generarFolio($oAsim->asim_folio_interior).(!is_null($oAsim->asim_subfolio) ? '-'.$oAsim->asim_subfolio : '');
          $factura_relacionada_link = "https://downloads.sos-mexico.com.mx/reporte_de_asimilados_pdf/".$factura_relacionada_token;

          $asRecept = $asimiladosReceptorMap->get($oAsim->token_reporte_asim);
          if ($asRecept) {
            $orden_emisor_personal_token = $asRecept->token_cat_proveedores;
            $orden_emisor_personal_folio = 'PRV-'.$JwtAuth->generarFolio($asRecept->folio) . ($asRecept->post_folio != NULL ? '-'.$asRecept->post_folio : '');
            $orden_emisor_personal_nombre = $JwtAuth->desencriptar($asRecept->nombre_extendido);
            $orden_emisor_personal_nombre_comercial = !is_null($asRecept->nombre_com) ? $JwtAuth->desencriptar($asRecept->nombre_com) : '';
          }

					$vAsimEmp = $asimEmpMap->get($oAsim->asim_empresa);
          if ($vAsimEmp) {
            $orden_emisor_emp = $vAsimEmp->abrev_nombre;
          }
					
          $vAsmTotal = $asimiladosTotalMap->get($oAsim->token_reporte_asim);
          //echo $rOrdPag->asimilados_reporte;
          //var_dump($vAsmTotal);
          //cfdi_comprobante_total" => $cfdi_comprobante_total,
					$decFedCantidadAPagar = DB::table("cont_reg_fisc_declaraciones_imp_federales_desglose")
					->where("declaracion", $oAsim->id)
					->sum('dec_desglose_impuesto_cantidad_a_pagar');
					if ($vAsmTotal) {
						$importe_total_inicial = $vAsmTotal->cfdi_comprobante_total;
						$importe_autorizado_inicial = $vAsmTotal->cfdi_comprobante_total;
						$importe_autorizado_final = $vAsmTotal->cfdi_comprobante_total;
					}
        }
      }
      //pagos_realizados
      $status_pay_date = $rOrdPag->autorizacion_pay && $rOrdPag->orden_terminada_bool ? gmdate('Y-m-d H:i:s', $rOrdPag->orden_terminada_fecha) : "---";
      $pagos_realizados = DB::table("fnzs_pagos_pago AS pay")
      ->join("fnzs_pagos_pago_ordenes_vinculadas AS vinc", "pay.id", "=", "vinc.pago_realizado")
      ->join("fnzs_pagos_orden AS order", "vinc.orden_pago_vinculada", "=", "order.id")
      ->where([
				"vinc.vinculo_cancelado" => FALSE,
				"order.token_ordenPago" => $rOrdPag->token_ordenPago
			])
      ->where(["order.token_ordenPago" => $rOrdPag->token_ordenPago])
      ->sum('vinc.orden_pago_monto');

      $lista_pagos_realizados = $this->pagosDoneBYOrden($rOrdPag->token_ordenPago,$JwtAuth);

      $pago_restante = count($lista_pagos_realizados) > 0 ? $importe_autorizado_final - $pagos_realizados : $importe_autorizado_final;

      $pago_orden_cancel_user = "";
      if ($rOrdPag->op_cancel) {
        $queryUserCancel = $UsuarioCancelaMap->get($rOrdPag->pago_orden_cancel_user);
        $pago_orden_cancel_user = $queryUserCancel ? $JwtAuth->desencriptarNombres($queryUserCancel->paterno, $queryUserCancel->materno, $queryUserCancel->nombre) : '';
      }

      if ($mostrar_partida) {
        $lpr = $lista_pagos_realizados;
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
          "id" => $id_list,
          "token_ordenPago" => $rOrdPag->token_ordenPago,
          "folio_ordenPago" => "ORDP-".$JwtAuth->generarFolio($rOrdPag->folio_ordenPago),
          "fecha_contabilizacion_doc_anterior" => $fecha_contabilizacion_doc_anterior,
          "fecha_contabilizacion_orden_pago" => $rOrdPag->fecha_contabilizacion_ordenPago ? date('Y-m-d',$rOrdPag->fecha_contabilizacion_ordenPago) : '',
          "fecha_registro" => gmdate('Y-m-d H:i:s', $rOrdPag->fecha_sistema_ordenp),
          "orden_bloqueada" => $rOrdPag->orden_bloqueada ? true : false,
          "autorizacion_pay" => $autorizacion_pay,
          "autorizacion_pay_translate" => $autorizacion_pay ? 'yes_auth' : 'not_auth',
          "autorizacion_pay_text" => "",
          "fecha_autorizacion_pay" => $fecha_autorizacion_pay,
          "factura_relacionada_typo" => $factura_relacionada_typo,
          "factura_relacionada_token" => $factura_relacionada_token,
          "factura_relacionada_string" => $factura_relacionada_string,
          "factura_relacionada_link" => $factura_relacionada_link,
          "orden_emisor_emp" => $orden_emisor_emp,

          "orden_emisor_personal_token" => $orden_emisor_personal_token,
          "orden_emisor_personal_folio" => $orden_emisor_personal_folio,
          "orden_emisor_personal_nombre" => $orden_emisor_personal_nombre,
          "orden_emisor_personal_nombre_comercial" => $orden_emisor_personal_nombre_comercial,

          "importe_total_inicial_simple" => $importe_total_inicial,
          "orden_moneda_inicial_name" => $orden_moneda_inicial_name,
          "importe_total_inicial" => $this->muestraCantidadesConMoneda($importe_total_inicial,$orden_moneda_inicial_name,$orden_moneda_inicial_decimales),
          "importe_autorizado_inicial_simple" => number_format($importe_autorizado_inicial, $orden_moneda_autorizado_inicial_decimales, '.', ''),
          "orden_moneda_inicial_autorizada_tkn" => $orden_moneda_autorizado_inicial_tkn,
          "orden_moneda_inicial_autorizada_name" => $orden_moneda_autorizado_inicial_name,
          "importe_autorizado_inicial_format" => $this->muestraCantidadesConMoneda($importe_autorizado_inicial,$orden_moneda_autorizado_inicial_name,$orden_moneda_autorizado_inicial_decimales),
          //$orden_moneda_inicial_decimales = 0;
          "importe_autorizado_final_simple" => number_format($importe_autorizado_final, $orden_moneda_autorizado_final_decimales, '.', ''),
          "importe_autorizado_final" => $this->muestraCantidadesConMoneda($importe_autorizado_final,$orden_moneda_autorizado_final_name,$orden_moneda_autorizado_final_decimales),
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
          "lista_pagos_realizados" => $lista_pagos_realizados,
          "pago_realizado_token" => count($lista_pagos_realizados) > 0 ? $lista_pagos_realizados[0]['token_pagos'] : '',
          "pago_realizado_folio" => count($lista_pagos_realizados) > 0 ? $lista_pagos_realizados[0]['folio_pagos'] : '',
          "pago_realizado_status" => count($lista_pagos_realizados) > 0 ? $lista_pagos_realizados[0]['status_pago'] : '',
          "pago_realizado_folio_operacion" => count($lista_pagos_realizados) > 0 ? $lista_pagos_realizados[0]['folio_operacion'] : '',
          "pago_realizado_fecha_pago" => count($lista_pagos_realizados) > 0 ? $lista_pagos_realizados[0]['fecha_pago'] : '',
          "pago_realizado_fecha_contabilizacion" => count($lista_pagos_realizados) > 0 ? $lista_pagos_realizados[0]['fecha_contabilizacion'] : '',
          "pago_realizado_monto" => count($lista_pagos_realizados) > 0 ? $lista_pagos_realizados[0]['monto_pago'] : '',
          "pago_realizado_observaciones" => count($lista_pagos_realizados) > 0 ? $lista_pagos_realizados[0]['observacionesPago'] : '',
          "pago_realizado_tipo_cambio" => count($lista_pagos_realizados) > 0 ? $lista_pagos_realizados[0]['tipo_cambio'] : '',
          "pago_realizado_moneda" => count($lista_pagos_realizados) > 0 ? $lista_pagos_realizados[0]['p_moneda'] : '',
          "pago_realizado_destino" => count($lista_pagos_realizados) > 0 ? $lista_pagos_realizados[0]['destino'] : '',
          "pago_realizado_concepto" => count($lista_pagos_realizados) > 0 ? $lista_pagos_realizados[0]['concepto'] : '',
          //forma_pago
          "pago_realizado_forma_pago_vinculada" => count($lista_pagos_realizados) > 0 ? ($lista_pagos_realizados[0]['acreedor_name'] == '' ? $lista_pagos_realizados[0]['forma_pago_vinculada'] : '') : '',
          "pago_realizado_forma_pago_cfdi" => count($lista_pagos_realizados) > 0 ? $lista_pagos_realizados[0]['forma_pago_cfdi'] : '',
          "pago_realizado_metodo_pago_cfdi" => count($lista_pagos_realizados) > 0 ? $lista_pagos_realizados[0]['metodo_pago_cfdi'] : '',
          "pago_realizado_forma_metodo_pago_cfdi" => $pago_rr_forma_metodo_pago_cfdi,
          //proveedor
          "pago_realizado_proveedor_token" => count($lista_pagos_realizados) > 0 ? $lista_pagos_realizados[0]['proveedor_token'] : '',
          "pago_realizado_proveedor_name" => count($lista_pagos_realizados) > 0 ? $lista_pagos_realizados[0]['proveedor_name'] : '',
          //cliente
          "pago_realizado_cliente_token" => count($lista_pagos_realizados) > 0 ? $lista_pagos_realizados[0]['cliente_token'] : '',
          "pago_realizado_cliente_name" => count($lista_pagos_realizados) > 0 ? $lista_pagos_realizados[0]['cliente_name'] : '',
          //empleado
          "pago_realizado_empleado_token" => count($lista_pagos_realizados) > 0 ? $lista_pagos_realizados[0]['empleado_token'] : '',
          "pago_realizado_empleado_name" => count($lista_pagos_realizados) > 0 ? $lista_pagos_realizados[0]['empleado_name'] : '',
          //acreedor
          "pago_realizado_acreedor_token" => count($lista_pagos_realizados) > 0 ? $lista_pagos_realizados[0]['acreedor_token'] : '',
          "pago_realizado_acreedor_name" => count($lista_pagos_realizados) > 0 ? $lista_pagos_realizados[0]['acreedor_name'] : '',
          //personal_pago
          "pago_realizado_personal_pago_token" => count($lista_pagos_realizados) > 0 ? $lista_pagos_realizados[0]['personal_pago_token'] : '',
          "pago_realizado_personal_pago_folio" => count($lista_pagos_realizados) > 0 ? $lista_pagos_realizados[0]['personal_pago_folio'] : '',
          "pago_realizado_personal_pago_name" => count($lista_pagos_realizados) > 0 ? $lista_pagos_realizados[0]['personal_pago_name'] : '',
          "pago_realizado_pago_autorizado" => count($lista_pagos_realizados) > 0 ? $lista_pagos_realizados[0]['pago_autorizado'] : '',
          "pago_realizado_fecha_pago_auth" => count($lista_pagos_realizados) > 0 ? $lista_pagos_realizados[0]['fecha_pago_auth'] : '',
          //personal_autoriza
          "pago_realizado_personal_autoriza_token" => count($lista_pagos_realizados) > 0 ? $lista_pagos_realizados[0]['personal_autoriza_token'] : '',
          "pago_realizado_personal_autoriza_folio" => count($lista_pagos_realizados) > 0 ? $lista_pagos_realizados[0]['personal_autoriza_folio'] : '',
          "pago_realizado_personal_autoriza_name" => count($lista_pagos_realizados) > 0 ? $lista_pagos_realizados[0]['personal_autoriza_name'] : '',
          //cancelacion op_cancel
          "op_cancel" => (bool)$rOrdPag->op_cancel,
          "pago_orden_cancel_user" => $rOrdPag->op_cancel ? $pago_orden_cancel_user : '',
          "pago_orden_cancel_fecha_cont" => $rOrdPag->op_cancel ? date('Y-m-d', $rOrdPag->pago_orden_cancel_fecha_cont) : '',
          "pago_orden_cancel_comentarios" => $rOrdPag->op_cancel ? $JwtAuth->desencriptar($rOrdPag->pago_orden_cancel_comentarios) : ''
        );
        $ordenes_pago[] = $row_ordenPay;
        ++$id_list;
      }
    }
    return $ordenes_pago;
	}

  public function pagosDoneBYOrden($orden_de_pago,$JwtAuth){
    $lista_pagos_realizados = array();
    $queryPagosDone = DB::table("fnzs_pagos_pago AS pay")
    ->join("fnzs_pagos_pago_ordenes_vinculadas AS vinc", "pay.id", "=", "vinc.pago_realizado")
    ->join("fnzs_pagos_orden AS order", "vinc.orden_pago_vinculada", "=", "order.id")
    ->where([
      "vinc.vinculo_cancelado" => FALSE,
      "order.token_ordenPago" => $orden_de_pago
    ])->get();

    foreach ($queryPagosDone as $vPayDone) {
      $payment_observaciones = !is_null($vPayDone->observacionesPago) ? $JwtAuth->desencriptar($vPayDone->observacionesPago) : '';

      if (!is_null($vPayDone->vinc_proveedor)) {
        $destino = "proveedor";
      } elseif (!is_null($vPayDone->vinc_cliente)) {
        $destino = "cliente";
      } elseif (!is_null($vPayDone->vinc_empleado)) {
        $destino = "empleado";
      } elseif (!is_null($vPayDone->vinc_acreedor)) {
        $destino = "acreedor";
      } elseif (!is_null($vPayDone->vinc_deudor)) {
        $destino = "deudor";
      } elseif (!is_null($vPayDone->vinc_nomina)) {
        $destino = "nómina en efectivo";
      } elseif (!is_null($vPayDone->vinc_nomina_especie)) {
        $destino = "nómina en especie";
      } elseif (!is_null($vPayDone->impuesto_sobre_nomina)) {
        $destino = "impuestos sobre nómina";
      } elseif (!is_null($vPayDone->aportacion_seguridad_social)) {
        $destino = "aportaciones de seguridad social";
      } elseif (!is_null($vPayDone->declaracion_imp_federales)) {
        $destino = "declaraciones de impuestos federales";
      }

      $forma_pago_registrada = $vPayDone->forma_pago_pago;

      $queryOrvVincReembolsosPago = DB::table("fnzs_pagos_pago AS payment")
        ->join("fnzs_pagos_pago_ordenes_vinculadas AS vinc", "payment.id", "vinc.pago_realizado")
        ->join("fnzs_pagos_orden AS order", "vinc.orden_pago_vinculada", "order.id")
        ->join("eegr_compras AS buy", "order.factura_compra", "=", "buy.id")
        ->join("terc_reembolso_main AS reem", "buy.reembolso_vinculado_main", "=", "reem.id")
        ->join("terc_reembolso_solicitud AS soli", "buy.reembolso_vinculado_soli", "=", "soli.id")
        ->join("eegr_catalogo_proveedores AS catprov", "soli.proveedor", "catprov.id")
        ->where("payment.token_pagos", $vPayDone->token_pagos)
        ->get();
      //echo count($queryOrvVincReembolsosPago);
      if (count($queryOrvVincReembolsosPago) > 0) {
        $forma_pago_registrada = $vPayDone->forma_pago_pago;
        $queryProveedor = DB::table("fnzs_pagos_pago AS payment")
          ->join("fnzs_pagos_pago_ordenes_vinculadas AS vinc", "payment.id", "vinc.pago_realizado")
          ->join("fnzs_pagos_orden AS order", "vinc.orden_pago_vinculada", "order.id")
          ->join("eegr_compras AS buy", "order.factura_compra", "=", "buy.id")
          ->join("terc_reembolso_main AS reem", "buy.reembolso_vinculado_main", "=", "reem.id")
          ->join("terc_reembolso_solicitud AS soli", "buy.reembolso_vinculado_soli", "=", "soli.id")
          ->join("eegr_catalogo_proveedores AS catprov", "soli.proveedor", "catprov.id")
          ->join("sos_personas AS people", "catprov.proveedor", "people.id")
          ->where(["payment.token_pagos" => $vPayDone->token_pagos])
          ->select('catprov.token_cat_proveedores', 'catprov.folio', 'catprov.post_folio', 'people.nombre_extendido')
          ->first();
        $proveedor_token = $queryProveedor ? $queryProveedor->token_cat_proveedores : "";
        $proveedor_folio = $queryProveedor ? ('PRV-' . $JwtAuth->generarFolio($queryProveedor->folio) . (!is_null($queryProveedor->post_folio) ? '-' . $queryProveedor->post_folio : '')) : "";
        $proveedor_name = $queryProveedor ? $JwtAuth->desencriptar($queryProveedor->nombre_extendido) : "";
      } else {
        $queryProveedor = DB::table("fnzs_pagos_pago AS payment")
          ->join("eegr_catalogo_proveedores AS catprov", "payment.vinc_proveedor", "catprov.id")
          ->join("sos_personas AS people", "catprov.proveedor", "people.id")
          ->where(["payment.token_pagos" => $vPayDone->token_pagos])
          ->select('catprov.token_cat_proveedores', 'catprov.folio', 'catprov.post_folio', 'people.nombre_extendido')
          ->first();
        $proveedor_token = $queryProveedor ? $queryProveedor->token_cat_proveedores : "";
        $proveedor_folio = $queryProveedor ? ('PRV-' . $JwtAuth->generarFolio($queryProveedor->folio) . (!is_null($queryProveedor->post_folio) ? '-' . $queryProveedor->post_folio : '')) : "";
        $proveedor_name = $queryProveedor ? $JwtAuth->desencriptar($queryProveedor->nombre_extendido) : "";
      }

      //cliente
      $queryCliente = DB::table("fnzs_pagos_pago AS payment")
        ->join("ingr_catalogo_clientes AS catclient", "payment.vinc_cliente", "catclient.id")
        ->join("sos_personas AS people", "catclient.cliente", "people.id")
        ->where(["payment.token_pagos" => $vPayDone->token_pagos])
        ->select('catclient.token_cat_clientes', 'catclient.folio', 'catclient.post_folio', 'people.nombre_extendido')
        ->first();
      $cliente_token = $queryCliente ? $queryCliente->token_cat_clientes : "";
      $cliente_folio = $queryCliente ? ('CLI-' . $JwtAuth->generarFolio($queryCliente->folio) . (!is_null($queryCliente->post_folio) ? '-' . $queryCliente->post_folio : '')) : "";
      $cliente_name = $queryCliente ? $JwtAuth->desencriptar($queryCliente->nombre_extendido) : "";
      //empleado
      $queryEmpleado = DB::table("fnzs_pagos_pago AS payment")
        ->join("vhum_empleados_catalogo AS pers", "payment.vinc_empleado", "pers.id")
        ->join("sos_personas AS people", "pers.empleado_name", "people.id")
        ->where(["payment.token_pagos" => $vPayDone->token_pagos])
        ->select('pers.empleado_token', 'pers.folio_pers', 'people.paterno', 'people.materno', 'people.nombre')
        ->first();
      $empleado_token = $queryEmpleado ? $queryEmpleado->empleado_token : "";
      $empleado_folio = $queryEmpleado ? "TRB-" . $JwtAuth->generarFolio($queryEmpleado->folio_pers) : "";
      $empleado_name = $queryEmpleado ? $JwtAuth->desencriptarNombres($queryEmpleado->paterno, $queryEmpleado->materno, $queryEmpleado->nombre) : "";
      //acreedor
      $queryAcreedor = DB::table("fnzs_pagos_pago AS payment")
        ->join("fnzs_catalogo_acreedores AS acr", "payment.vinc_acreedor", "acr.id")
        //->join("sos_personas AS people", "acr.acreedor", "people.id")
        ->where(["payment.token_pagos" => $vPayDone->token_pagos])
        ->select('acr.token_cat_acreedores', 'acr.acr_folio', 'acr.acr_post_folio', 'acr.acr_titular')
        ->first();
      $acreedor_token = $queryAcreedor ? $queryAcreedor->token_cat_acreedores : "";
      $acreedor_folio = $queryAcreedor ? ('ACREE-' . $JwtAuth->generarFolio($queryAcreedor->acr_folio) . (!is_null($queryAcreedor->acr_post_folio) ? '-' . $queryAcreedor->acr_post_folio : '')) : "";
      $acreedor_name = $queryAcreedor ? $JwtAuth->desencriptar($queryAcreedor->acr_titular) : "";

      //personal_pago
      $queryPersPaga = DB::table("fnzs_pagos_pago AS payment")
        ->join("vhum_empleados_catalogo AS pers", "payment.personal_pago", "pers.id")
        ->join("sos_personas AS people", "pers.empleado_name", "people.id")
        ->where('payment.token_pagos', $vPayDone->token_pagos)
        ->select('pers.empleado_token', 'pers.folio_pers', 'people.paterno', 'people.materno', 'people.nombre')
        ->first();
      $p_paga_token = $queryPersPaga ? $queryPersPaga->empleado_token : "";
      $p_paga_folio = $queryPersPaga ? "TRB-" . $JwtAuth->generarFolio($queryPersPaga->folio_pers) : "";
      $p_paga_paterno = $queryPersPaga ? ucwords($JwtAuth->desencriptar($queryPersPaga->paterno)) : "";
      $p_paga_materno = $queryPersPaga ? ucwords($JwtAuth->desencriptar($queryPersPaga->materno)) : "";
      $p_paga_nombre = $queryPersPaga ? ucwords($JwtAuth->desencriptar($queryPersPaga->nombre)) : "";
      $p_paga_name = $queryPersPaga ? "$p_paga_paterno $p_paga_materno $p_paga_nombre" : "";

      $queryPersAuth = DB::table("fnzs_pagos_pago AS payment")
        ->join("vhum_empleados_catalogo AS pers", "payment.personal_autoriza", "pers.id")
        ->join("sos_personas AS people", "pers.empleado_name", "people.id")
        ->where('payment.token_pagos', $vPayDone->token_pagos)
        ->select('pers.empleado_token', 'pers.folio_pers', 'people.paterno', 'people.materno', 'people.nombre')
        ->first();
      $p_autoriza_token = $queryPersAuth ? $queryPersAuth->empleado_token : "";
      $p_autoriza_folio = $queryPersAuth ? "TRB-" . $JwtAuth->generarFolio($queryPersAuth->folio_pers) : "";
      $p_autoriza_paterno = $queryPersAuth ? ucwords($JwtAuth->desencriptar($queryPersAuth->paterno)) : "";
      $p_autoriza_materno = $queryPersAuth ? ucwords($JwtAuth->desencriptar($queryPersAuth->materno)) : "";
      $p_autoriza_nombre = $queryPersAuth ? ucwords($JwtAuth->desencriptar($queryPersAuth->nombre)) : "";
      $p_autoriza_name = $queryPersAuth ? "$p_autoriza_paterno $p_autoriza_materno $p_autoriza_nombre" : "";

      $forma_pago_vinculada = "";
      $queryFormasDePago = DB::table("fnzs_pagos_pago AS payment")
        ->leftJoin("fnzs_pagos_cajas_pago AS p_caj", "payment.id", "=", "p_caj.pago_realizado")
        ->leftJoin("fnzs_catalogos_caja AS r_caj", "p_caj.caja_relacionada", "=", "r_caj.id")
        ->leftJoin("fnzs_pagos_cuentas_pago AS p_cuent", "payment.id", "=", "p_cuent.pago_realizado")
        ->leftJoin("fnzs_catalogos_cuentas AS r_cuent", "p_cuent.cuenta_relacionada", "=", "r_cuent.id")
        ->leftJoin("fnzs_pagos_monederos_pago AS p_moned", "payment.id", "=", "p_moned.pago_realizado")
        ->leftJoin("fnzs_catalogos_cuentas_monedero AS r_moned", "p_moned.cuenta_relacionada", "=", "r_moned.id")
        ->where("payment.token_pagos", $vPayDone->token_pagos)
        ->select("r_caj.*", "r_cuent.*", "r_moned.*")->get();
      //->select("r_caj.token_caja","r_cuent.token_cuenta","r_moned.token_cuentamonedero")->get();

      foreach ($queryFormasDePago as $vFPagoVinc) {
        if ($vFPagoVinc->token_caja !== null) {
          $forma_pago_vinculada = "Caja CAJ-" . $JwtAuth->generarFolio($vFPagoVinc->no_caja);
        } elseif ($vFPagoVinc->token_cuenta !== null) {
          $forma_pago_vinculada = "Banco CUENT-" . $JwtAuth->generarFolio($vFPagoVinc->folio_cuenta);
        } elseif ($vFPagoVinc->token_cuentamonedero !== null) {
          $forma_pago_vinculada = "Monedero CUENTM-" . $JwtAuth->generarFolio($vFPagoVinc->folio_cuentmon);
        }
      }

      $cfdi_comprobante_metodo_de_pago = "";
      $queryMetodoPago = DB::table("cfdi_comprobantes_fiscales AS cfdi")
        ->join("cfdi_vinculacion_compras AS vinc_buy", "cfdi.id", "vinc_buy.comprobante_fiscal")
        ->join("eegr_compras AS buy", "vinc_buy.compra_vinculada", "buy.id")
        ->join("fnzs_pagos_orden AS order", "buy.id", "order.factura_compra")
        ->join("fnzs_pagos_pago_ordenes_vinculadas AS vinc", "order.id", "=", "vinc.orden_pago_vinculada")
        ->join("fnzs_pagos_pago AS payment", "vinc.pago_realizado", "=", "payment.id")
        ->where("payment.token_pagos", $vPayDone->token_pagos)
        ->select("cfdi.cfdi_comprobante_metodo_de_pago")->first();

      $cfdi_comprobante_metodo_de_pago = $queryMetodoPago ? $queryMetodoPago->cfdi_comprobante_metodo_de_pago : "";
      $lista_actividad_movim = $this->movimientos_realizados_by_pago($vPayDone->token_pagos,$vPayDone->p_moneda,$JwtAuth);

      $row_pagos_realizados = array(
        "token_pagos" => $vPayDone->token_pagos,
        "folio_pagos" => "PAGO-" . $JwtAuth->generarFolio($vPayDone->folio_pagos),
        "status_pago" => $vPayDone->status_pagos ? true : false,
        "folio_operacion" => $vPayDone->folio_operacion,
        "fecha_pago" => gmdate('Y-m-d H:i:s', $vPayDone->fecha_pago),
        "fecha_contabilizacion" => !empty($vPayDone->fecha_contabilizacion) ? date('Y-m-d', $vPayDone->fecha_contabilizacion) : "",
        "monto_pago" => "$" . number_format($vPayDone->monto_pago, $JwtAuth->getMonedaAPI($vPayDone->p_moneda), '.', ',') . " $vPayDone->p_moneda",
        "observacionesPago" => $payment_observaciones,
        "tipo_cambio" => "$" . number_format($vPayDone->tipo_cambio, $JwtAuth->getMonedaAPI($vPayDone->p_moneda), '.', ',') . " $vPayDone->p_moneda",
        "p_moneda" => $vPayDone->p_moneda,
        "destino" => $destino,
        "concepto" => !empty($vPayDone->concepto) ? $JwtAuth->desencriptar($vPayDone->concepto) : '',
        //forma_pago
        "forma_pago_vinculada" => $forma_pago_vinculada,
        "forma_pago_cfdi" => !is_null($forma_pago_registrada) && $forma_pago_registrada != '' ? $forma_pago_registrada . " - " . $JwtAuth->getFormasPagoAPI($forma_pago_registrada) : '',
        "metodo_pago_cfdi" => $cfdi_comprobante_metodo_de_pago,
        //proveedor
        "proveedor_token" => $proveedor_token != '' ? $proveedor_token : '',
        "proveedor_name" => $proveedor_folio != '' && $proveedor_name ? "$proveedor_folio - $proveedor_name" : '',
        //cliente
        "cliente_token" => $cliente_token != '' ? $cliente_token : '',
        "cliente_name" => $cliente_folio != '' && $cliente_folio != '' ? "$cliente_folio - $cliente_name" : '',
        //empleado
        "empleado_token" => $empleado_token != '' ? $empleado_token : '',
        "empleado_name" => $empleado_folio != '' && $acreedor_name != '' ? "$empleado_folio - $empleado_name" : '',
        //acreedor
        "acreedor_token" => $acreedor_token != '' ? $acreedor_token : '',
        "acreedor_name" => $acreedor_folio != '' && $acreedor_name != '' ? "PXT $acreedor_folio - $acreedor_name" : '',
        //personal_pago
        "personal_pago_token" => $p_paga_token,
        "personal_pago_folio" => $p_paga_folio,
        "personal_pago_name" => $p_paga_name,
        "pago_autorizado" => $vPayDone->pago_autorizado ? true : false,
        "fecha_pago_auth" => gmdate('Y-m-d H:i:s', $vPayDone->fecha_pago_auth),
        //personal_autoriza
        "personal_autoriza_token" => $p_autoriza_token,
        "personal_autoriza_folio" => $p_autoriza_folio,
        "personal_autoriza_name" => $p_autoriza_name,
        "lista_actividad_movim" => $lista_actividad_movim,
      );
      $lista_pagos_realizados[] = $row_pagos_realizados;
    }

    return $lista_pagos_realizados;
  }

	private function movimientos_realizados_by_pago($token_pagos,$p_moneda,$JwtAuth){
    $lista_actividad_movim = [];
    $queryActivMovimDone = DB::table("fnzs_actividad_movimientos AS mov")
    ->join("fnzs_pagos_pago AS pay", "mov.pago", "=", "pay.id")
    ->where("pay.status_pagos",TRUE)
    ->where("pay.token_pagos",$token_pagos)
    ->get();
    //echo count($queryActivMovimDone);

    foreach ($queryActivMovimDone as $vActMov) {
      $token_movimiento = $vActMov->token_movimiento;
      $folio_movimiento = 'MOV-'.$JwtAuth->generarFolio($vActMov->folio_movimiento);
      $concepto_movimiento = !is_null($vActMov->concepto_movimiento) && $vActMov->concepto_movimiento != '' ? $JwtAuth->desencriptar($vActMov->concepto_movimiento) : '';
      $mov_f_cont = $vActMov->fecha_contabilizacion_movimiento;
      $fecha_movimiento = !is_null($mov_f_cont) && $mov_f_cont != '' ? date('Y-m-d',$mov_f_cont) : '';
      $fecha_movimiento_excel = !is_null($mov_f_cont) && $mov_f_cont != '' ? date('d/m/Y',$mov_f_cont) : '';
      $monto_applc = (float)$vActMov->monto_aplicado;

      $queryCaja = DB::table("fnzs_catalogos_caja AS caj")
      ->join("fnzs_actividad_movimientos AS mov", "caj.id", "mov.caja")
      ->where('mov.token_movimiento',$token_movimiento)
      ->select('caj.token_caja','caj.no_caja','caj.alias_caja')
      ->first();

      $queryCuenta = DB::table("fnzs_catalogos_cuentas AS cuent")
      ->join("teci_bancos AS bank", "cuent.banco", "bank.id")
      ->join("fnzs_actividad_movimientos AS mov", "cuent.id", "mov.cuenta_bancaria")
      ->where('mov.token_movimiento',$token_movimiento)
      ->select('cuent.token_cuenta','cuent.folio_cuenta','cuent.cuenta')
      ->first();

      $queryMonedero = DB::table("fnzs_catalogos_cuentas_monedero AS moned")
      ->join("fnzs_actividad_movimientos AS mov", "moned.id", "mov.cuenta_monedero")
      ->where('mov.token_movimiento',$token_movimiento)
      ->select('moned.token_cuentamonedero','moned.folio_cuentmon','moned.cuenta')
      ->first();

      if ($queryCaja) {
        $movimiento_tipo = "caja";
        $movimiento_token = $queryCaja->token_caja;
        $movimiento_folio = "CAJ-" . $JwtAuth->generarFolio($queryCaja->no_caja);
        $movimiento_name = $JwtAuth->desencriptar($queryCaja->alias_caja);
      } elseif ($queryCuenta) {
        $movimiento_tipo = "banco";
        $movimiento_token = $queryCuenta->token_cuenta;
        $movimiento_folio = 'CUENT-'.$JwtAuth->generarFolio($queryCuenta->folio_cuenta);
        $cuenta_descifrada = $JwtAuth->decryptBankAccount($queryCuenta->cuenta);
        $cuenta_descifrada_substr = substr($cuenta_descifrada, -4);
        $movimiento_name = "**** **** **** $cuenta_descifrada_substr";
      } elseif ($queryMonedero) {
        $movimiento_tipo = "monedero";
        $movimiento_token = $queryMonedero->token_cuentamonedero;
        $movimiento_folio = "CUENTM-" . $JwtAuth->generarFolio($queryMonedero->folio_cuentmon);
        $movimiento_name = $queryMonedero->cuenta;
      } else {
        $movimiento_tipo = "N/A";
        $movimiento_token = "N/A";
        $movimiento_folio = "N/A";
        $movimiento_name = "N/A";
      }

      $lista_actividad_movim[] = [
        "token_movimiento" => $vActMov->token_movimiento,
        "folio_movimiento" => $folio_movimiento,
        "fecha_contabilizacion_movimiento" => date('Y-m-d', $vActMov->fecha_contabilizacion_movimiento),

        "concepto_movimiento" => $concepto_movimiento,
        "fecha_movimiento" => $fecha_movimiento,
        "fecha_movimiento_excel" => $fecha_movimiento_excel,
        "tipo_movimiento" => $vActMov->tipo_movimiento,
        //"cuenta_monedero" => $sql_cuenta_monedero,
        "movimiento_tipo" => $movimiento_tipo,
        "movimiento_token" => $movimiento_token,
        "movimiento_folio" => $movimiento_folio,
        "movimiento_name" => $movimiento_name,
        "monto_aplicado" => "$".number_format($monto_applc,$JwtAuth->getMonedaAPI($p_moneda),'.', ',')." $p_moneda",
      ];
    }
    return $lista_actividad_movim;
	}

  public function muestraCantidadesConMoneda($orden_importe,$orden_moneda_code,$orden_moneda_decimales){
		return $orden_importe > 0 && $orden_moneda_code != '---' ? "$".number_format($orden_importe, $orden_moneda_decimales, '.', ',')." $orden_moneda_code" : '$0.00 MXN';
	}
}