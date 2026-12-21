<?php

namespace App\Http\Controllers;

use Illuminate\Http\Request;
use Illuminate\Support\Facades\Storage;
use Illuminate\Support\Facades\DB;
use Illuminate\Http\Response;
use App\Models\UsoCFDIModelo;
use App\Models\CancelacionCFDIModelo;
use Illuminate\Support\Str;
use Carbon\Carbon;

class MAIN_CfdiController extends Controller{
  public function getListaUso(){
    return UsoCFDIModelo::all();
  }
    
  public function getMotivosCancelacion(){
    return CancelacionCFDIModelo::all();
  }

	public function catalogoGeneralCFDI(Request $request){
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
          $fechaInicio = Carbon::now()->startOfDay()->toDateTimeString();
          $fechaFin = Carbon::now()->endOfDay()->toDateTimeString();
          break;
        case 'esta_semana':
          $fechaInicio = Carbon::now()->startOfWeek()->startOfDay()->toDateTimeString();
          $fechaFin = Carbon::now()->endOfDay()->toDateTimeString();
          break;
        case 'este_mes':
          $fechaInicio = Carbon::now()->startOfMonth()->startOfDay()->toDateTimeString();
          $fechaFin = Carbon::now()->endOfMonth()->endOfDay()->toDateTimeString();
          break;
        case 'mes_anterior':
          $fechaInicio = Carbon::now()->subMonth()->startOfMonth()->startOfDay()->toDateTimeString();
          $fechaFin = Carbon::now()->subMonth()->endOfMonth()->endOfDay()->toDateTimeString();
          break;
        case 'otras_fechas':
          if ($request->filled('periodo_inicio') && $request->filled('periodo_fin')) {
            $fechaInicio = Carbon::parse($request->input('periodo_inicio'))->startOfDay()->toDateTimeString();
            $fechaFin = Carbon::parse($request->input('periodo_fin'))->endOfDay()->toDateTimeString();
          }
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
      
      $queryCFDI = DB::table('cfdi_comprobantes_fiscales AS cfdi')
      ->join('main_empresas as emp', 'cfdi.cfdi_empresa', '=', 'emp.id')
      ->where('emp.empresa_token',$empresa)
      ->when($periodo != 'all_partidas', function ($query) use ($fechaInicio, $fechaFin) {
        return $query->whereBetween("cfdi.cfdi_comprobante_fecha", [$fechaInicio, $fechaFin]);
      })
      ->orderBy('cfdi.id', 'desc')
      ->get();

      if ($queryCFDI->isEmpty()) {
        $dataMensaje = array(
          'code' => 200,
          'status' => 'error',
          'message' => 'No se encontraron CFDIS registrados'
        );
      } else {
        $lista_cfdis = [];
        
        foreach ($queryCFDI as $vCfdi) {
          $lista_cfdis[] = [
            "cfdi_comprobantes_token" => $vCfdi->cfdi_comprobantes_token,
            "origen_proceso" => $vCfdi->origen_proceso,
            "cfdi_comprobante_fecha_contabilizacion" => $vCfdi->cfdi_comprobante_fecha_contabilizacion,
            "cfdi_comprobante_version" => $vCfdi->cfdi_comprobante_version ? $vCfdi->cfdi_comprobante_version : '',
            "cfdi_comprobante_serie" => $vCfdi->cfdi_comprobante_serie ? $vCfdi->cfdi_comprobante_serie : '',
            "cfdi_comprobante_folio" => $vCfdi->cfdi_comprobante_folio ? $vCfdi->cfdi_comprobante_folio : '',
            "cfdi_comprobante_fecha" => $vCfdi->cfdi_comprobante_fecha ? $vCfdi->cfdi_comprobante_fecha : '',
            "cfdi_comprobante_forma_de_pago" => $vCfdi->cfdi_comprobante_forma_de_pago ? $vCfdi->cfdi_comprobante_forma_de_pago : '',
            "cfdi_comprobante_metodo_de_pago" => $vCfdi->cfdi_comprobante_metodo_de_pago ? $vCfdi->cfdi_comprobante_metodo_de_pago : '',
            "cfdi_comprobante_subtotal" => $vCfdi->cfdi_comprobante_subtotal ? $vCfdi->cfdi_comprobante_subtotal : '',
            "cfdi_comprobante_descuento" => $vCfdi->cfdi_comprobante_descuento ? $vCfdi->cfdi_comprobante_descuento : '',
            "cfdi_comprobante_moneda" => $vCfdi->cfdi_comprobante_moneda ? $vCfdi->cfdi_comprobante_moneda : '',
            "cfdi_comprobante_tipo_de_cambio" => $vCfdi->cfdi_comprobante_tipo_de_cambio ? $vCfdi->cfdi_comprobante_tipo_de_cambio : '',
            "cfdi_comprobante_total" => $vCfdi->cfdi_comprobante_total ? $vCfdi->cfdi_comprobante_total : '',
            "cfdi_comprobante_confirmacion" => $vCfdi->cfdi_comprobante_confirmacion ? $vCfdi->cfdi_comprobante_confirmacion : '',
            "cfdi_comprobante_tipo_de_comprobante" => $vCfdi->cfdi_comprobante_tipo_de_comprobante ? $vCfdi->cfdi_comprobante_tipo_de_comprobante : '',
            "cfdi_comprobante_lugar_de_expedicion" => $vCfdi->cfdi_comprobante_lugar_de_expedicion ? $vCfdi->cfdi_comprobante_lugar_de_expedicion : '',
            "cfdi_comprobante_no_de_certificado" => $vCfdi->cfdi_comprobante_no_de_certificado ? $vCfdi->cfdi_comprobante_no_de_certificado : '',
            "cfdi_comprobante_sello" => $vCfdi->cfdi_comprobante_sello ? $vCfdi->cfdi_comprobante_sello : '',
            "cfdi_comprobante_certificado" => $vCfdi->cfdi_comprobante_certificado ? $vCfdi->cfdi_comprobante_certificado : '',
            "cfdi_relacionados_tipo_de_relacion" => $vCfdi->cfdi_relacionados_tipo_de_relacion ? $vCfdi->cfdi_relacionados_tipo_de_relacion : '',
            "cfdi_relacionados_uuid" => $vCfdi->cfdi_relacionados_uuid ? $vCfdi->cfdi_relacionados_uuid : '',
            "cfdi_emisor_rfc" => $vCfdi->cfdi_emisor_rfc ? $vCfdi->cfdi_emisor_rfc : '',
            "cfdi_emisor_nombre" => $vCfdi->cfdi_emisor_nombre ? $vCfdi->cfdi_emisor_nombre : '',
            "cfdi_emisor_regimen_fiscal" => $vCfdi->cfdi_emisor_regimen_fiscal ? $vCfdi->cfdi_emisor_regimen_fiscal : '',
            "cfdi_receptor_rfc" => $vCfdi->cfdi_receptor_rfc ? $vCfdi->cfdi_receptor_rfc : '',
            "cfdi_receptor_uso_del_cfdi" => $vCfdi->cfdi_receptor_uso_del_cfdi ? $vCfdi->cfdi_receptor_uso_del_cfdi : '',
            "cfdi_receptor_regimen_fiscal" => $vCfdi->cfdi_receptor_regimen_fiscal ? $vCfdi->cfdi_receptor_regimen_fiscal : '',
            "cfdi_receptor_domicilio_fiscal" => $vCfdi->cfdi_receptor_domicilio_fiscal ? $vCfdi->cfdi_receptor_domicilio_fiscal : '',
            "cfdi_complementoUUID" => $vCfdi->cfdi_complementoUUID ? $vCfdi->cfdi_complementoUUID : '',
            "cfdi_complementoVersion" => $vCfdi->cfdi_complementoVersion ? $vCfdi->cfdi_complementoVersion : '',
            "cfdi_complementoFechaTimbrado" => $vCfdi->cfdi_complementoFechaTimbrado ? $vCfdi->cfdi_complementoFechaTimbrado : '',
            "cfdi_complementoRfcProvCertif" => $vCfdi->cfdi_complementoRfcProvCertif ? $vCfdi->cfdi_complementoRfcProvCertif : '',
            "cfdi_complementoNoCertificadoSAT" => $vCfdi->cfdi_complementoNoCertificadoSAT ? $vCfdi->cfdi_complementoNoCertificadoSAT : '',
            "cfdi_complementoSelloCFD" => $vCfdi->cfdi_complementoSelloCFD ? $vCfdi->cfdi_complementoSelloCFD : '',
            "cfdi_complementoSelloSAT" => $vCfdi->cfdi_complementoSelloSAT ? $vCfdi->cfdi_complementoSelloSAT : '',
            "cfdi_cancelado" => (bool)$vCfdi->cfdi_cancelado,
            "cfdi_cancel_user" => $vCfdi->cfdi_cancel_user ? $vCfdi->cfdi_cancel_user : '',
            "cfdi_cancel_fecha_cont" => $vCfdi->cfdi_cancel_fecha_cont ? $vCfdi->cfdi_cancel_fecha_cont : '',
            "cfdi_cancel_comentarios" => $vCfdi->cfdi_cancel_comentarios ? $vCfdi->cfdi_cancel_comentarios : '',
            "vinculado_conciliaciones" => (bool)$vCfdi->vinculado_conciliaciones,
            "estatus_conciliacion" => $vCfdi->estatus_conciliacion ? $vCfdi->estatus_conciliacion : '',
          ];
        }

        $dataMensaje = array(
          'status' => 'success',
          'code' => 200,
          'lista_cfdis' => $lista_cfdis
        );
      }
    }
    return response()->json($dataMensaje, $dataMensaje['code']);
	}

	public function catalogoCFDIConciliado(Request $request){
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
          $fechaInicio = Carbon::now()->startOfDay()->toDateTimeString();
          $fechaFin = Carbon::now()->endOfDay()->toDateTimeString();
          break;
        case 'esta_semana':
          $fechaInicio = Carbon::now()->startOfWeek()->startOfDay()->toDateTimeString();
          $fechaFin = Carbon::now()->endOfDay()->toDateTimeString();
          break;
        case 'este_mes':
          $fechaInicio = Carbon::now()->startOfMonth()->startOfDay()->toDateTimeString();
          $fechaFin = Carbon::now()->endOfMonth()->endOfDay()->toDateTimeString();
          break;
        case 'mes_anterior':
          $fechaInicio = Carbon::now()->subMonth()->startOfMonth()->startOfDay()->toDateTimeString();
          $fechaFin = Carbon::now()->subMonth()->endOfMonth()->endOfDay()->toDateTimeString();
          break;
        case 'otras_fechas':
          if ($request->filled('periodo_inicio') && $request->filled('periodo_fin')) {
            $fechaInicio = Carbon::parse($request->input('periodo_inicio'))->startOfDay()->toDateTimeString();
            $fechaFin = Carbon::parse($request->input('periodo_fin'))->endOfDay()->toDateTimeString();
          }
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
      
      $queryCFDI = DB::table('cfdi_comprobantes_fiscales AS cfdi')
      ->join('main_empresas as emp', 'cfdi.cfdi_empresa', '=', 'emp.id')
      ->where([
        'cfdi.vinculado_conciliaciones' => TRUE,
        'cfdi.estatus_conciliacion' => 'CONCILIADO',
        'emp.empresa_token' => $empresa
      ])
      ->when($periodo != 'all_partidas', function ($query) use ($fechaInicio, $fechaFin) {
        return $query->whereBetween("cfdi.cfdi_comprobante_fecha", [$fechaInicio, $fechaFin]);
      })
      ->orderBy('cfdi.id', 'desc')
      ->get();

      if ($queryCFDI->isEmpty()) {
        $dataMensaje = array(
          'code' => 200,
          'status' => 'error',
          'message' => 'No se encontraron CFDIS registrados'
        );
      } else {
        $lista_cfdis = [];
        
        foreach ($queryCFDI as $vCfdi) {
          $lista_cfdis[] = [
            "cfdi_comprobantes_token" => $vCfdi->cfdi_comprobantes_token,
            "origen_proceso" => $vCfdi->origen_proceso,
            "cfdi_comprobante_fecha_contabilizacion" => $vCfdi->cfdi_comprobante_fecha_contabilizacion,
            "cfdi_comprobante_version" => $vCfdi->cfdi_comprobante_version ? $vCfdi->cfdi_comprobante_version : '',
            "cfdi_comprobante_serie" => $vCfdi->cfdi_comprobante_serie ? $vCfdi->cfdi_comprobante_serie : '',
            "cfdi_comprobante_folio" => $vCfdi->cfdi_comprobante_folio ? $vCfdi->cfdi_comprobante_folio : '',
            "cfdi_comprobante_fecha" => $vCfdi->cfdi_comprobante_fecha ? $vCfdi->cfdi_comprobante_fecha : '',
            "cfdi_comprobante_forma_de_pago" => $vCfdi->cfdi_comprobante_forma_de_pago ? $vCfdi->cfdi_comprobante_forma_de_pago : '',
            "cfdi_comprobante_metodo_de_pago" => $vCfdi->cfdi_comprobante_metodo_de_pago ? $vCfdi->cfdi_comprobante_metodo_de_pago : '',
            "cfdi_comprobante_subtotal" => $vCfdi->cfdi_comprobante_subtotal ? $vCfdi->cfdi_comprobante_subtotal : '',
            "cfdi_comprobante_descuento" => $vCfdi->cfdi_comprobante_descuento ? $vCfdi->cfdi_comprobante_descuento : '',
            "cfdi_comprobante_moneda" => $vCfdi->cfdi_comprobante_moneda ? $vCfdi->cfdi_comprobante_moneda : '',
            "cfdi_comprobante_tipo_de_cambio" => $vCfdi->cfdi_comprobante_tipo_de_cambio ? $vCfdi->cfdi_comprobante_tipo_de_cambio : '',
            "cfdi_comprobante_total" => $vCfdi->cfdi_comprobante_total ? $vCfdi->cfdi_comprobante_total : '',
            "cfdi_comprobante_confirmacion" => $vCfdi->cfdi_comprobante_confirmacion ? $vCfdi->cfdi_comprobante_confirmacion : '',
            "cfdi_comprobante_tipo_de_comprobante" => $vCfdi->cfdi_comprobante_tipo_de_comprobante ? $vCfdi->cfdi_comprobante_tipo_de_comprobante : '',
            "cfdi_comprobante_lugar_de_expedicion" => $vCfdi->cfdi_comprobante_lugar_de_expedicion ? $vCfdi->cfdi_comprobante_lugar_de_expedicion : '',
            "cfdi_comprobante_no_de_certificado" => $vCfdi->cfdi_comprobante_no_de_certificado ? $vCfdi->cfdi_comprobante_no_de_certificado : '',
            "cfdi_comprobante_sello" => $vCfdi->cfdi_comprobante_sello ? $vCfdi->cfdi_comprobante_sello : '',
            "cfdi_comprobante_certificado" => $vCfdi->cfdi_comprobante_certificado ? $vCfdi->cfdi_comprobante_certificado : '',
            "cfdi_relacionados_tipo_de_relacion" => $vCfdi->cfdi_relacionados_tipo_de_relacion ? $vCfdi->cfdi_relacionados_tipo_de_relacion : '',
            "cfdi_relacionados_uuid" => $vCfdi->cfdi_relacionados_uuid ? $vCfdi->cfdi_relacionados_uuid : '',
            "cfdi_emisor_rfc" => $vCfdi->cfdi_emisor_rfc ? $vCfdi->cfdi_emisor_rfc : '',
            "cfdi_emisor_nombre" => $vCfdi->cfdi_emisor_nombre ? $vCfdi->cfdi_emisor_nombre : '',
            "cfdi_emisor_regimen_fiscal" => $vCfdi->cfdi_emisor_regimen_fiscal ? $vCfdi->cfdi_emisor_regimen_fiscal : '',
            "cfdi_receptor_rfc" => $vCfdi->cfdi_receptor_rfc ? $vCfdi->cfdi_receptor_rfc : '',
            "cfdi_receptor_uso_del_cfdi" => $vCfdi->cfdi_receptor_uso_del_cfdi ? $vCfdi->cfdi_receptor_uso_del_cfdi : '',
            "cfdi_receptor_regimen_fiscal" => $vCfdi->cfdi_receptor_regimen_fiscal ? $vCfdi->cfdi_receptor_regimen_fiscal : '',
            "cfdi_receptor_domicilio_fiscal" => $vCfdi->cfdi_receptor_domicilio_fiscal ? $vCfdi->cfdi_receptor_domicilio_fiscal : '',
            "cfdi_complementoUUID" => $vCfdi->cfdi_complementoUUID ? $vCfdi->cfdi_complementoUUID : '',
            "cfdi_complementoVersion" => $vCfdi->cfdi_complementoVersion ? $vCfdi->cfdi_complementoVersion : '',
            "cfdi_complementoFechaTimbrado" => $vCfdi->cfdi_complementoFechaTimbrado ? $vCfdi->cfdi_complementoFechaTimbrado : '',
            "cfdi_complementoRfcProvCertif" => $vCfdi->cfdi_complementoRfcProvCertif ? $vCfdi->cfdi_complementoRfcProvCertif : '',
            "cfdi_complementoNoCertificadoSAT" => $vCfdi->cfdi_complementoNoCertificadoSAT ? $vCfdi->cfdi_complementoNoCertificadoSAT : '',
            "cfdi_complementoSelloCFD" => $vCfdi->cfdi_complementoSelloCFD ? $vCfdi->cfdi_complementoSelloCFD : '',
            "cfdi_complementoSelloSAT" => $vCfdi->cfdi_complementoSelloSAT ? $vCfdi->cfdi_complementoSelloSAT : '',
            "cfdi_cancelado" => (bool)$vCfdi->cfdi_cancelado,
            "cfdi_cancel_user" => $vCfdi->cfdi_cancel_user ? $vCfdi->cfdi_cancel_user : '',
            "cfdi_cancel_fecha_cont" => $vCfdi->cfdi_cancel_fecha_cont ? $vCfdi->cfdi_cancel_fecha_cont : '',
            "cfdi_cancel_comentarios" => $vCfdi->cfdi_cancel_comentarios ? $vCfdi->cfdi_cancel_comentarios : '',
            "vinculado_conciliaciones" => (bool)$vCfdi->vinculado_conciliaciones,
            "estatus_conciliacion" => $vCfdi->estatus_conciliacion ? $vCfdi->estatus_conciliacion : '',
          ];
        }

        $dataMensaje = array(
          'status' => 'success',
          'code' => 200,
          'lista_cfdis' => $lista_cfdis
        );
      }
    }
    return response()->json($dataMensaje, $dataMensaje['code']);
	}

	public function catalogoCFDIConciliacionDiferencia(Request $request){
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
          $fechaInicio = Carbon::now()->startOfDay()->toDateTimeString();
          $fechaFin = Carbon::now()->endOfDay()->toDateTimeString();
          break;
        case 'esta_semana':
          $fechaInicio = Carbon::now()->startOfWeek()->startOfDay()->toDateTimeString();
          $fechaFin = Carbon::now()->endOfDay()->toDateTimeString();
          break;
        case 'este_mes':
          $fechaInicio = Carbon::now()->startOfMonth()->startOfDay()->toDateTimeString();
          $fechaFin = Carbon::now()->endOfMonth()->endOfDay()->toDateTimeString();
          break;
        case 'mes_anterior':
          $fechaInicio = Carbon::now()->subMonth()->startOfMonth()->startOfDay()->toDateTimeString();
          $fechaFin = Carbon::now()->subMonth()->endOfMonth()->endOfDay()->toDateTimeString();
          break;
        case 'otras_fechas':
          if ($request->filled('periodo_inicio') && $request->filled('periodo_fin')) {
            $fechaInicio = Carbon::parse($request->input('periodo_inicio'))->startOfDay()->toDateTimeString();
            $fechaFin = Carbon::parse($request->input('periodo_fin'))->endOfDay()->toDateTimeString();
          }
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
      
      $queryCFDI = DB::table('cfdi_comprobantes_fiscales AS cfdi')
      ->join('main_empresas as emp', 'cfdi.cfdi_empresa', '=', 'emp.id')
      ->where([
        'cfdi.vinculado_conciliaciones' => TRUE,
        'cfdi.estatus_conciliacion' => 'DIFERENCIA_MONTO',
        'emp.empresa_token' => $empresa
      ])
      ->when($periodo != 'all_partidas', function ($query) use ($fechaInicio, $fechaFin) {
        return $query->whereBetween("cfdi.cfdi_comprobante_fecha", [$fechaInicio, $fechaFin]);
      })
      ->orderBy('cfdi.id', 'desc')
      ->get();

      if ($queryCFDI->isEmpty()) {
        $dataMensaje = array(
          'code' => 200,
          'status' => 'error',
          'message' => 'No se encontraron CFDIS registrados'
        );
      } else {
        $lista_cfdis = [];
        
        foreach ($queryCFDI as $vCfdi) {
          $lista_cfdis[] = [
            "cfdi_comprobantes_token" => $vCfdi->cfdi_comprobantes_token,
            "origen_proceso" => $vCfdi->origen_proceso,
            "cfdi_comprobante_fecha_contabilizacion" => $vCfdi->cfdi_comprobante_fecha_contabilizacion,
            "cfdi_comprobante_version" => $vCfdi->cfdi_comprobante_version ? $vCfdi->cfdi_comprobante_version : '',
            "cfdi_comprobante_serie" => $vCfdi->cfdi_comprobante_serie ? $vCfdi->cfdi_comprobante_serie : '',
            "cfdi_comprobante_folio" => $vCfdi->cfdi_comprobante_folio ? $vCfdi->cfdi_comprobante_folio : '',
            "cfdi_comprobante_fecha" => $vCfdi->cfdi_comprobante_fecha ? $vCfdi->cfdi_comprobante_fecha : '',
            "cfdi_comprobante_forma_de_pago" => $vCfdi->cfdi_comprobante_forma_de_pago ? $vCfdi->cfdi_comprobante_forma_de_pago : '',
            "cfdi_comprobante_metodo_de_pago" => $vCfdi->cfdi_comprobante_metodo_de_pago ? $vCfdi->cfdi_comprobante_metodo_de_pago : '',
            "cfdi_comprobante_subtotal" => $vCfdi->cfdi_comprobante_subtotal ? $vCfdi->cfdi_comprobante_subtotal : '',
            "cfdi_comprobante_descuento" => $vCfdi->cfdi_comprobante_descuento ? $vCfdi->cfdi_comprobante_descuento : '',
            "cfdi_comprobante_moneda" => $vCfdi->cfdi_comprobante_moneda ? $vCfdi->cfdi_comprobante_moneda : '',
            "cfdi_comprobante_tipo_de_cambio" => $vCfdi->cfdi_comprobante_tipo_de_cambio ? $vCfdi->cfdi_comprobante_tipo_de_cambio : '',
            "cfdi_comprobante_total" => $vCfdi->cfdi_comprobante_total ? $vCfdi->cfdi_comprobante_total : '',
            "cfdi_comprobante_confirmacion" => $vCfdi->cfdi_comprobante_confirmacion ? $vCfdi->cfdi_comprobante_confirmacion : '',
            "cfdi_comprobante_tipo_de_comprobante" => $vCfdi->cfdi_comprobante_tipo_de_comprobante ? $vCfdi->cfdi_comprobante_tipo_de_comprobante : '',
            "cfdi_comprobante_lugar_de_expedicion" => $vCfdi->cfdi_comprobante_lugar_de_expedicion ? $vCfdi->cfdi_comprobante_lugar_de_expedicion : '',
            "cfdi_comprobante_no_de_certificado" => $vCfdi->cfdi_comprobante_no_de_certificado ? $vCfdi->cfdi_comprobante_no_de_certificado : '',
            "cfdi_comprobante_sello" => $vCfdi->cfdi_comprobante_sello ? $vCfdi->cfdi_comprobante_sello : '',
            "cfdi_comprobante_certificado" => $vCfdi->cfdi_comprobante_certificado ? $vCfdi->cfdi_comprobante_certificado : '',
            "cfdi_relacionados_tipo_de_relacion" => $vCfdi->cfdi_relacionados_tipo_de_relacion ? $vCfdi->cfdi_relacionados_tipo_de_relacion : '',
            "cfdi_relacionados_uuid" => $vCfdi->cfdi_relacionados_uuid ? $vCfdi->cfdi_relacionados_uuid : '',
            "cfdi_emisor_rfc" => $vCfdi->cfdi_emisor_rfc ? $vCfdi->cfdi_emisor_rfc : '',
            "cfdi_emisor_nombre" => $vCfdi->cfdi_emisor_nombre ? $vCfdi->cfdi_emisor_nombre : '',
            "cfdi_emisor_regimen_fiscal" => $vCfdi->cfdi_emisor_regimen_fiscal ? $vCfdi->cfdi_emisor_regimen_fiscal : '',
            "cfdi_receptor_rfc" => $vCfdi->cfdi_receptor_rfc ? $vCfdi->cfdi_receptor_rfc : '',
            "cfdi_receptor_uso_del_cfdi" => $vCfdi->cfdi_receptor_uso_del_cfdi ? $vCfdi->cfdi_receptor_uso_del_cfdi : '',
            "cfdi_receptor_regimen_fiscal" => $vCfdi->cfdi_receptor_regimen_fiscal ? $vCfdi->cfdi_receptor_regimen_fiscal : '',
            "cfdi_receptor_domicilio_fiscal" => $vCfdi->cfdi_receptor_domicilio_fiscal ? $vCfdi->cfdi_receptor_domicilio_fiscal : '',
            "cfdi_complementoUUID" => $vCfdi->cfdi_complementoUUID ? $vCfdi->cfdi_complementoUUID : '',
            "cfdi_complementoVersion" => $vCfdi->cfdi_complementoVersion ? $vCfdi->cfdi_complementoVersion : '',
            "cfdi_complementoFechaTimbrado" => $vCfdi->cfdi_complementoFechaTimbrado ? $vCfdi->cfdi_complementoFechaTimbrado : '',
            "cfdi_complementoRfcProvCertif" => $vCfdi->cfdi_complementoRfcProvCertif ? $vCfdi->cfdi_complementoRfcProvCertif : '',
            "cfdi_complementoNoCertificadoSAT" => $vCfdi->cfdi_complementoNoCertificadoSAT ? $vCfdi->cfdi_complementoNoCertificadoSAT : '',
            "cfdi_complementoSelloCFD" => $vCfdi->cfdi_complementoSelloCFD ? $vCfdi->cfdi_complementoSelloCFD : '',
            "cfdi_complementoSelloSAT" => $vCfdi->cfdi_complementoSelloSAT ? $vCfdi->cfdi_complementoSelloSAT : '',
            "cfdi_cancelado" => (bool)$vCfdi->cfdi_cancelado,
            "cfdi_cancel_user" => $vCfdi->cfdi_cancel_user ? $vCfdi->cfdi_cancel_user : '',
            "cfdi_cancel_fecha_cont" => $vCfdi->cfdi_cancel_fecha_cont ? $vCfdi->cfdi_cancel_fecha_cont : '',
            "cfdi_cancel_comentarios" => $vCfdi->cfdi_cancel_comentarios ? $vCfdi->cfdi_cancel_comentarios : '',
            "vinculado_conciliaciones" => (bool)$vCfdi->vinculado_conciliaciones,
            "estatus_conciliacion" => $vCfdi->estatus_conciliacion ? $vCfdi->estatus_conciliacion : '',
          ];
        }

        $dataMensaje = array(
          'status' => 'success',
          'code' => 200,
          'lista_cfdis' => $lista_cfdis
        );
      }
    }
    return response()->json($dataMensaje, $dataMensaje['code']);
	}

	public function catalogoCFDINoVinculadoConciliacion(Request $request){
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
          $fechaInicio = Carbon::now()->startOfDay()->toDateTimeString();
          $fechaFin = Carbon::now()->endOfDay()->toDateTimeString();
          break;
        case 'esta_semana':
          $fechaInicio = Carbon::now()->startOfWeek()->startOfDay()->toDateTimeString();
          $fechaFin = Carbon::now()->endOfDay()->toDateTimeString();
          break;
        case 'este_mes':
          $fechaInicio = Carbon::now()->startOfMonth()->startOfDay()->toDateTimeString();
          $fechaFin = Carbon::now()->endOfMonth()->endOfDay()->toDateTimeString();
          break;
        case 'mes_anterior':
          $fechaInicio = Carbon::now()->subMonth()->startOfMonth()->startOfDay()->toDateTimeString();
          $fechaFin = Carbon::now()->subMonth()->endOfMonth()->endOfDay()->toDateTimeString();
          break;
        case 'otras_fechas':
          if ($request->filled('periodo_inicio') && $request->filled('periodo_fin')) {
            $fechaInicio = Carbon::parse($request->input('periodo_inicio'))->startOfDay()->toDateTimeString();
            $fechaFin = Carbon::parse($request->input('periodo_fin'))->endOfDay()->toDateTimeString();
          }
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
      
      $queryCFDI = DB::table('cfdi_comprobantes_fiscales AS cfdi')
      ->join('main_empresas as emp', 'cfdi.cfdi_empresa', '=', 'emp.id')
      ->where([
        'cfdi.vinculado_conciliaciones' => FALSE,
        'emp.empresa_token' => $empresa
      ])
      ->when($periodo != 'all_partidas', function ($query) use ($fechaInicio, $fechaFin) {
        return $query->whereBetween("cfdi.cfdi_comprobante_fecha", [$fechaInicio, $fechaFin]);
      })
      ->orderBy('cfdi.id', 'desc')
      ->get();

      if ($queryCFDI->isEmpty()) {
        $dataMensaje = array(
          'code' => 200,
          'status' => 'error',
          'message' => 'No se encontraron CFDIS registrados'
        );
      } else {
        $lista_cfdis = [];
        
        foreach ($queryCFDI as $vCfdi) {
          $lista_cfdis[] = [
            "cfdi_comprobantes_token" => $vCfdi->cfdi_comprobantes_token,
            "origen_proceso" => $vCfdi->origen_proceso,
            "cfdi_comprobante_fecha_contabilizacion" => $vCfdi->cfdi_comprobante_fecha_contabilizacion,
            "cfdi_comprobante_version" => $vCfdi->cfdi_comprobante_version ? $vCfdi->cfdi_comprobante_version : '',
            "cfdi_comprobante_serie" => $vCfdi->cfdi_comprobante_serie ? $vCfdi->cfdi_comprobante_serie : '',
            "cfdi_comprobante_folio" => $vCfdi->cfdi_comprobante_folio ? $vCfdi->cfdi_comprobante_folio : '',
            "cfdi_comprobante_fecha" => $vCfdi->cfdi_comprobante_fecha ? $vCfdi->cfdi_comprobante_fecha : '',
            "cfdi_comprobante_forma_de_pago" => $vCfdi->cfdi_comprobante_forma_de_pago ? $vCfdi->cfdi_comprobante_forma_de_pago : '',
            "cfdi_comprobante_metodo_de_pago" => $vCfdi->cfdi_comprobante_metodo_de_pago ? $vCfdi->cfdi_comprobante_metodo_de_pago : '',
            "cfdi_comprobante_subtotal" => $vCfdi->cfdi_comprobante_subtotal ? $vCfdi->cfdi_comprobante_subtotal : '',
            "cfdi_comprobante_descuento" => $vCfdi->cfdi_comprobante_descuento ? $vCfdi->cfdi_comprobante_descuento : '',
            "cfdi_comprobante_moneda" => $vCfdi->cfdi_comprobante_moneda ? $vCfdi->cfdi_comprobante_moneda : '',
            "cfdi_comprobante_tipo_de_cambio" => $vCfdi->cfdi_comprobante_tipo_de_cambio ? $vCfdi->cfdi_comprobante_tipo_de_cambio : '',
            "cfdi_comprobante_total" => $vCfdi->cfdi_comprobante_total ? $vCfdi->cfdi_comprobante_total : '',
            "cfdi_comprobante_confirmacion" => $vCfdi->cfdi_comprobante_confirmacion ? $vCfdi->cfdi_comprobante_confirmacion : '',
            "cfdi_comprobante_tipo_de_comprobante" => $vCfdi->cfdi_comprobante_tipo_de_comprobante ? $vCfdi->cfdi_comprobante_tipo_de_comprobante : '',
            "cfdi_comprobante_lugar_de_expedicion" => $vCfdi->cfdi_comprobante_lugar_de_expedicion ? $vCfdi->cfdi_comprobante_lugar_de_expedicion : '',
            "cfdi_comprobante_no_de_certificado" => $vCfdi->cfdi_comprobante_no_de_certificado ? $vCfdi->cfdi_comprobante_no_de_certificado : '',
            "cfdi_comprobante_sello" => $vCfdi->cfdi_comprobante_sello ? $vCfdi->cfdi_comprobante_sello : '',
            "cfdi_comprobante_certificado" => $vCfdi->cfdi_comprobante_certificado ? $vCfdi->cfdi_comprobante_certificado : '',
            "cfdi_relacionados_tipo_de_relacion" => $vCfdi->cfdi_relacionados_tipo_de_relacion ? $vCfdi->cfdi_relacionados_tipo_de_relacion : '',
            "cfdi_relacionados_uuid" => $vCfdi->cfdi_relacionados_uuid ? $vCfdi->cfdi_relacionados_uuid : '',
            "cfdi_emisor_rfc" => $vCfdi->cfdi_emisor_rfc ? $vCfdi->cfdi_emisor_rfc : '',
            "cfdi_emisor_nombre" => $vCfdi->cfdi_emisor_nombre ? $vCfdi->cfdi_emisor_nombre : '',
            "cfdi_emisor_regimen_fiscal" => $vCfdi->cfdi_emisor_regimen_fiscal ? $vCfdi->cfdi_emisor_regimen_fiscal : '',
            "cfdi_receptor_rfc" => $vCfdi->cfdi_receptor_rfc ? $vCfdi->cfdi_receptor_rfc : '',
            "cfdi_receptor_uso_del_cfdi" => $vCfdi->cfdi_receptor_uso_del_cfdi ? $vCfdi->cfdi_receptor_uso_del_cfdi : '',
            "cfdi_receptor_regimen_fiscal" => $vCfdi->cfdi_receptor_regimen_fiscal ? $vCfdi->cfdi_receptor_regimen_fiscal : '',
            "cfdi_receptor_domicilio_fiscal" => $vCfdi->cfdi_receptor_domicilio_fiscal ? $vCfdi->cfdi_receptor_domicilio_fiscal : '',
            "cfdi_complementoUUID" => $vCfdi->cfdi_complementoUUID ? $vCfdi->cfdi_complementoUUID : '',
            "cfdi_complementoVersion" => $vCfdi->cfdi_complementoVersion ? $vCfdi->cfdi_complementoVersion : '',
            "cfdi_complementoFechaTimbrado" => $vCfdi->cfdi_complementoFechaTimbrado ? $vCfdi->cfdi_complementoFechaTimbrado : '',
            "cfdi_complementoRfcProvCertif" => $vCfdi->cfdi_complementoRfcProvCertif ? $vCfdi->cfdi_complementoRfcProvCertif : '',
            "cfdi_complementoNoCertificadoSAT" => $vCfdi->cfdi_complementoNoCertificadoSAT ? $vCfdi->cfdi_complementoNoCertificadoSAT : '',
            "cfdi_complementoSelloCFD" => $vCfdi->cfdi_complementoSelloCFD ? $vCfdi->cfdi_complementoSelloCFD : '',
            "cfdi_complementoSelloSAT" => $vCfdi->cfdi_complementoSelloSAT ? $vCfdi->cfdi_complementoSelloSAT : '',
            "cfdi_cancelado" => (bool)$vCfdi->cfdi_cancelado,
            "cfdi_cancel_user" => $vCfdi->cfdi_cancel_user ? $vCfdi->cfdi_cancel_user : '',
            "cfdi_cancel_fecha_cont" => $vCfdi->cfdi_cancel_fecha_cont ? $vCfdi->cfdi_cancel_fecha_cont : '',
            "cfdi_cancel_comentarios" => $vCfdi->cfdi_cancel_comentarios ? $vCfdi->cfdi_cancel_comentarios : '',
            "vinculado_conciliaciones" => (bool)$vCfdi->vinculado_conciliaciones,
            "estatus_conciliacion" => $vCfdi->estatus_conciliacion ? $vCfdi->estatus_conciliacion : '',
          ];
        }

        $dataMensaje = array(
          'status' => 'success',
          'code' => 200,
          'lista_cfdis' => $lista_cfdis
        );
      }
    }
    return response()->json($dataMensaje, $dataMensaje['code']);
	}

	public function historicoConcilacionesMain(Request $request){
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
          $fechaInicio = Carbon::now()->startOfDay()->toDateTimeString();
          $fechaFin = Carbon::now()->endOfDay()->toDateTimeString();
          break;
        case 'esta_semana':
          $fechaInicio = Carbon::now()->startOfWeek()->startOfDay()->toDateTimeString();
          $fechaFin = Carbon::now()->endOfDay()->toDateTimeString();
          break;
        case 'este_mes':
          $fechaInicio = Carbon::now()->startOfMonth()->startOfDay()->toDateTimeString();
          $fechaFin = Carbon::now()->endOfMonth()->endOfDay()->toDateTimeString();
          break;
        case 'mes_anterior':
          $fechaInicio = Carbon::now()->subMonth()->startOfMonth()->startOfDay()->toDateTimeString();
          $fechaFin = Carbon::now()->subMonth()->endOfMonth()->endOfDay()->toDateTimeString();
          break;
        case 'otras_fechas':
          if ($request->filled('periodo_inicio') && $request->filled('periodo_fin')) {
            $fechaInicio = Carbon::parse($request->input('periodo_inicio'))->startOfDay()->toDateTimeString();
            $fechaFin = Carbon::parse($request->input('periodo_fin'))->endOfDay()->toDateTimeString();
          }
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
      
      $queryConcil = DB::table('cfdi_conciliaciones AS concil')
      ->join("teci_usuarios_catalogo AS users", "concil.usuario_concilia", "=", "users.id")
      ->join("vhum_empleados_catalogo AS trab", "users.empleado", "=", "trab.id")
      ->join("sos_personas AS people", "trab.empleado_name", "=", "people.id")
      ->join('main_empresas as emp', 'concil.empresa_concilia', '=', 'emp.id')
      ->where([
        'emp.empresa_token' => $empresa
      ])
      ->when($periodo != 'all_partidas', function ($query) use ($fechaInicio, $fechaFin) {
        return $query->whereBetween("concil.fecha_ejecucion", [$fechaInicio, $fechaFin]);
      })
      ->select(
        'concil.*',
        'trab.empleado_token',
        'trab.folio_pers',
        'people.paterno',
        'people.materno',
        'people.nombre'
      )
      ->get();

      if ($queryConcil->isEmpty()) {
        $dataMensaje = array(
          'code' => 200,
          'status' => 'error',
          'message' => 'No se encontraron CFDIS registrados'
        );
      } else {
        $lista_concil = [];
        
        foreach ($queryConcil as $vCfdi) {
          $usuario_concilia_token = $vCfdi->empleado_token;
          $usuario_concilia_folio = "TRB-".$JwtAuth->generarFolio($vCfdi->folio_pers);
          $usuario_concilia_name = $JwtAuth->desencriptarNombres($vCfdi->paterno,$vCfdi->materno,$vCfdi->nombre);
          
          $lista_concil[] = [
            "token_conciliacion" => $vCfdi->token_conciliacion,
            "folio_conciliacion" => 'CONC-'.$JwtAuth->generarFolio($vCfdi->folio_conciliacion),
            "fecha_ejecucion" => $vCfdi->fecha_ejecucion,
            "total_procesados" => $vCfdi->total_procesados,
            "total_insertados" => $vCfdi->total_insertados,
            "total_conciliados" => $vCfdi->total_conciliados,
            "total_diferencias" => $vCfdi->total_diferencias,
            "usuario_concilia_token" => $usuario_concilia_token,
            "usuario_concilia_folio" => $usuario_concilia_folio,
            "usuario_concilia_name" => $usuario_concilia_name,
          ];
        }

        $dataMensaje = array(
          'status' => 'success',
          'code' => 200,
          'lista_concil' => $lista_concil
        );
      }
    }
    return response()->json($dataMensaje, $dataMensaje['code']);
	}

	public function historicoConcilacionesDesglose(Request $request){
    $empresa = $request->get('malchut_ctx')->malchut_hotam;
    $usuario = $request->get('user_auth')->keter_davidic;

    if (!$empresa) {
      return response()->json(['status' => 'error','message' => 'Usuario no autenticado, debe seleccionar una empresa'], 428);
    }

    if (!$usuario) {
      return response()->json(['status' => 'error','message' => 'Usuario no autenticado'], 401);
    }

    $validate = \Validator::make($request->all(),[
      'token_conciliacion' => 'required|string'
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
      $token_conciliacion = $request->input('token_conciliacion');
      
      $queryConcil = DB::table('cfdi_comprobantes_conciliacion AS cfdi_concil')
      ->join("cfdi_conciliaciones AS concil", "cfdi_concil.conciliacion_relacionada", "=", "concil.id")
      ->join('main_empresas as emp', 'concil.empresa_concilia', '=', 'emp.id')
      ->where([
        'concil.token_conciliacion' => $token_conciliacion,
        'emp.empresa_token' => $empresa
      ])
      ->select(
        'cfdi_concil.*'
      )
      ->get();

      if ($queryConcil->isEmpty()) {
        $dataMensaje = array(
          'code' => 200,
          'status' => 'error',
          'message' => 'No se encontraron CFDIS registrados'
        );
      } else {
        $desglose_concil = [];
        foreach ($queryConcil as $vCfdi) {
          
          $desglose_concil[] = [
            "origen_proceso" => $vCfdi->origen_proceso ? $vCfdi->origen_proceso : '',
            "cfdi_comprobante_fecha_contabilizacion" => $vCfdi->cfdi_comprobante_fecha_contabilizacion ? $vCfdi->cfdi_comprobante_fecha_contabilizacion : '',
            "cfdi_comprobante_version" => $vCfdi->cfdi_comprobante_version ? $vCfdi->cfdi_comprobante_version : '',
            "cfdi_comprobante_serie" => $vCfdi->cfdi_comprobante_serie ? $vCfdi->cfdi_comprobante_serie : '',
            "cfdi_comprobante_folio" => $vCfdi->cfdi_comprobante_folio ? $vCfdi->cfdi_comprobante_folio : '',
            "cfdi_comprobante_fecha" => $vCfdi->cfdi_comprobante_fecha ? $vCfdi->cfdi_comprobante_fecha : '',
            "cfdi_comprobante_forma_de_pago" => $vCfdi->cfdi_comprobante_forma_de_pago ? $vCfdi->cfdi_comprobante_forma_de_pago : '',
            "cfdi_comprobante_metodo_de_pago" => $vCfdi->cfdi_comprobante_metodo_de_pago ? $vCfdi->cfdi_comprobante_metodo_de_pago : '',
            "cfdi_comprobante_subtotal" => $vCfdi->cfdi_comprobante_subtotal ? $vCfdi->cfdi_comprobante_subtotal : '',
            "cfdi_comprobante_descuento" => $vCfdi->cfdi_comprobante_descuento ? $vCfdi->cfdi_comprobante_descuento : '',
            "cfdi_comprobante_moneda" => $vCfdi->cfdi_comprobante_moneda ? $vCfdi->cfdi_comprobante_moneda : '',
            "cfdi_comprobante_tipo_de_cambio" => $vCfdi->cfdi_comprobante_tipo_de_cambio ? $vCfdi->cfdi_comprobante_tipo_de_cambio : '',
            "cfdi_comprobante_total" => $vCfdi->cfdi_comprobante_total ? $vCfdi->cfdi_comprobante_total : '',
            "cfdi_comprobante_confirmacion" => $vCfdi->cfdi_comprobante_confirmacion ? $vCfdi->cfdi_comprobante_confirmacion : '',
            "cfdi_comprobante_tipo_de_comprobante" => $vCfdi->cfdi_comprobante_tipo_de_comprobante ? $vCfdi->cfdi_comprobante_tipo_de_comprobante : '',
            "cfdi_comprobante_lugar_de_expedicion" => $vCfdi->cfdi_comprobante_lugar_de_expedicion ? $vCfdi->cfdi_comprobante_lugar_de_expedicion : '',
            "cfdi_comprobante_no_de_certificado" => $vCfdi->cfdi_comprobante_no_de_certificado ? $vCfdi->cfdi_comprobante_no_de_certificado : '',
            "cfdi_comprobante_sello" => $vCfdi->cfdi_comprobante_sello ? $vCfdi->cfdi_comprobante_sello : '',
            "cfdi_comprobante_certificado" => $vCfdi->cfdi_comprobante_certificado ? $vCfdi->cfdi_comprobante_certificado : '',
            "cfdi_relacionados_tipo_de_relacion" => $vCfdi->cfdi_relacionados_tipo_de_relacion ? $vCfdi->cfdi_relacionados_tipo_de_relacion : '',
            "cfdi_relacionados_uuid" => $vCfdi->cfdi_relacionados_uuid ? $vCfdi->cfdi_relacionados_uuid : '',
            "cfdi_emisor_rfc" => $vCfdi->cfdi_emisor_rfc ? $vCfdi->cfdi_emisor_rfc : '',
            "cfdi_emisor_nombre" => $vCfdi->cfdi_emisor_nombre ? $vCfdi->cfdi_emisor_nombre : '',
            "cfdi_emisor_regimen_fiscal" => $vCfdi->cfdi_emisor_regimen_fiscal ? $vCfdi->cfdi_emisor_regimen_fiscal : '',
            "cfdi_receptor_rfc" => $vCfdi->cfdi_receptor_rfc ? $vCfdi->cfdi_receptor_rfc : '',
            "cfdi_receptor_uso_del_cfdi" => $vCfdi->cfdi_receptor_uso_del_cfdi ? $vCfdi->cfdi_receptor_uso_del_cfdi : '',
            "cfdi_receptor_regimen_fiscal" => $vCfdi->cfdi_receptor_regimen_fiscal ? $vCfdi->cfdi_receptor_regimen_fiscal : '',
            "cfdi_receptor_domicilio_fiscal" => $vCfdi->cfdi_receptor_domicilio_fiscal ? $vCfdi->cfdi_receptor_domicilio_fiscal : '',
            "cfdi_complementoUUID" => $vCfdi->cfdi_complementoUUID ? $vCfdi->cfdi_complementoUUID : '',
            "cfdi_complementoVersion" => $vCfdi->cfdi_complementoVersion ? $vCfdi->cfdi_complementoVersion : '',
            "cfdi_complementoFechaTimbrado" => $vCfdi->cfdi_complementoFechaTimbrado ? $vCfdi->cfdi_complementoFechaTimbrado : '',
            "cfdi_complementoRfcProvCertif" => $vCfdi->cfdi_complementoRfcProvCertif ? $vCfdi->cfdi_complementoRfcProvCertif : '',
            "cfdi_complementoNoCertificadoSAT" => $vCfdi->cfdi_complementoNoCertificadoSAT ? $vCfdi->cfdi_complementoNoCertificadoSAT : '',
            "cfdi_complementoSelloCFD" => $vCfdi->cfdi_complementoSelloCFD ? $vCfdi->cfdi_complementoSelloCFD : '',
            "cfdi_complementoSelloSAT" => $vCfdi->cfdi_complementoSelloSAT ? $vCfdi->cfdi_complementoSelloSAT : '',
            "estatus_conciliacion" => $vCfdi->estatus_conciliacion ? $vCfdi->estatus_conciliacion : '',
          ];
        }

        $dataMensaje = array(
          'status' => 'success',
          'code' => 200,
          'desglose_concil' => $desglose_concil
        );
      }
    }
    return response()->json($dataMensaje, $dataMensaje['code']);
	}

	public function procesarCargaMasivaCFDI(Request $request){
    $empresa = $request->get('malchut_ctx')->malchut_hotam;
    $usuario = $request->get('user_auth')->keter_davidic;

    if (!$empresa) {
      return response()->json(['status' => 'error','message' => 'Usuario no autenticado, debe seleccionar una empresa'], 428);
    }

    if (!$usuario) {
      return response()->json(['status' => 'error','message' => 'Usuario no autenticado'], 401);
    }

    $validate = \Validator::make($request->all(),[
      'origen_proceso'         => 'required|string',
      'cfdis'                  => 'required|array|min:1',
      'cfdis.*.complem_uuid'   => 'required|string',
      'cfdis.*.comprob_total'  => 'required|numeric'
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
      $cfdisInput = $request->input('cfdis');
      $origenProceso = $request->input('origen_proceso');

      $uuids = array_map(fn($item) => trim($item['complem_uuid']), $cfdisInput);
      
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
        // 1. Consultar existencias en la tabla maestra operativa
        $existentesFiscales = DB::table('cfdi_comprobantes_fiscales')
        ->select('id', 'cfdi_complementoUUID', 'cfdi_comprobante_total')
        ->whereIn('cfdi_complementoUUID', $uuids)
        ->where('cfdi.cfdi_empresa',$vEmp->id)
        ->get()
        ->keyBy('cfdi_complementoUUID');
  
        // 2. Consultar registros previos en cargos masivos con su estatus
        $existentesMasivos = DB::table('cfdi_comprobantes_conciliacion')
        ->select('cfdi_complementoUUID', 'estatus_conciliacion')
        ->whereIn('cfdi_complementoUUID', $uuids)
        ->get()
        ->keyBy('cfdi_complementoUUID');

        $conciliados = 0;
        $diferencias = 0;
        $omitidos = 0;
        $noEncontrados = 0;
        $detallesProcesados = [];

        DB::beginTransaction();
        try {
          $maxFolioConc = DB::table('cfdi_conciliaciones')->where('empresa_concilia',$vEmp->id)->lockForUpdate()->max('folio_conciliacion');
          $folioConc = $maxFolioConc ? $maxFolioConc + 1 : 1;

          $conciliacionId = DB::table('cfdi_conciliaciones')->insertGetId([
            'token_conciliacion' => Str::uuid()->toString(),
            'folio_conciliacion' => $folioConc,
            'fecha_ejecucion'    => now(),
            'total_procesados'   => count($cfdisInput),
            'empresa_concilia'   => $vEmp->id,
            'usuario_concilia'   => $vEmp->userr,
            'created_at'         => now(),
            'updated_at'         => now()
          ]);

          foreach ($cfdisInput as $item) {
            $uuid = trim($item['complem_uuid']);
            $totalXml = (float) $item['comprob_total'];
            $cfdiId = null;
            $masivoId = null;
            $debeInsertarHistorial = false;

            // EVALUACIÓN DE REGLAS
            if ($existentesFiscales->has($uuid)) {
              $dbRecord = $existentesFiscales->get($uuid);
              $cfdiId = $dbRecord->id;
              $totalDb = (float) $dbRecord->cfdi_comprobante_total;
              $montoCoincide = (abs($totalXml - $totalDb) < 0.01);
              
              if ($existentesMasivos->has($uuid)) {
                $registroPrevio = $existentesMasivos->get($uuid);

                // Si ya existía y no hay discrepancia de monto, SE OMITE la inserción
                if ($registroPrevio->estatus_conciliacion === 'CONCILIADO' && $montoCoincide) {
                  $estatus = 'OMITIDO_YA_CONCILIADO';
                  $omitidos++;
                  $debeInsertarHistorial = false;
                } else {
                  // Hubo un cambio o problema (ej. antes tenía diferencia y ahora se evalúa)
                  $estatus = $montoCoincide ? 'CONCILIADO' : 'DIFERENCIA_MONTO';
                  if ($montoCoincide) $conciliados++; else $diferencias++;
                  $debeInsertarHistorial = true;
                }
              } else {
                // Primera vez en carga masiva
                if ($montoCoincide) {
                  $estatus = 'CONCILIADO';
                  $conciliados++;
                } else {
                  $estatus = 'DIFERENCIA_MONTO';
                  $diferencias++;
                }
                $debeInsertarHistorial = true;
              }
            } else {
              // No existe en cfdi_comprobantes_fiscales
              $estatus = 'NO_ENCONTRADO';
              $noEncontrados++;
              $debeInsertarHistorial = true;
            }

            // Inserción condicional en la tabla de detalle
            if ($debeInsertarHistorial) {
              $cfdi_conciliacion_token = Str::uuid()->toString();
              $masivoId = DB::table('cfdi_comprobantes_conciliacion')->insertGetId([
                'cfdi_conciliacion_token'  => $cfdi_conciliacion_token, 
                'conciliacion_relacionada' => $conciliacionId,
                'cfdi_comprobante_fiscal'  => $cfdiId,
                'origen_proceso'           => $origenProceso,

                'cfdi_comprobante_version'              => $item['comprob_version'],
                'cfdi_comprobante_serie'                => $item['comprob_serie'],
                'cfdi_comprobante_folio'                => $item['comprob_folio'],
                'cfdi_comprobante_fecha'                => $item['comprob_fecha'],
                'cfdi_comprobante_forma_de_pago'        => $item['comprob_forma_pago'],
                'cfdi_comprobante_metodo_de_pago'       => $item['comprob_metodo_de_pago'],
                'cfdi_comprobante_subtotal'             => $item['comprob_subtotal'],
                'cfdi_comprobante_descuento'            => $item['comprob_descuento'],
                'cfdi_comprobante_moneda'               => $item['comprob_moneda'],
                'cfdi_comprobante_tipo_de_cambio'       => $item['comprob_tipo_de_cambio'],
                'cfdi_comprobante_total'                => $totalXml,
                'cfdi_comprobante_tipo_de_comprobante'  => $item['comprob_tipo_de_comprobante'],
                'cfdi_comprobante_lugar_de_expedicion'  => $item['comprob_lugar_de_expedicion'],
                'cfdi_comprobante_no_de_certificado'    => $item['comprob_no_de_certificado'],
                'cfdi_comprobante_sello'                => $item['comprob_sello'],
                'cfdi_comprobante_certificado'          => $item['comprob_certificado'],
                'cfdi_emisor_rfc'                       => $item['emisor_rfc'],
                'cfdi_emisor_nombre'                    => $item['emisor_nombre'],
                'cfdi_emisor_regimen_fiscal'            => $item['emisor_regimen_fiscal'],

                'cfdi_receptor_rfc'                     => $item['receptor_rfc'],
                'cfdi_receptor_uso_del_cfdi'            => $item['receptor_uso_del_cfdi'],
                'cfdi_receptor_regimen_fiscal'          => $item['receptor_regimen_fiscal'],
                'cfdi_receptor_domicilio_fiscal'        => $item['receptor_domicilio_fiscal'],
                'cfdi_complementoUUID'                  => $uuid,
                'cfdi_complementoVersion'               => $item['complem_version'],
                'cfdi_complementoFechaTimbrado'         => $item['complem_fecha_timbrado'],
                'cfdi_complementoRfcProvCertif'         => $item['complem_rfc_prov_certif'],
                'cfdi_complementoNoCertificadoSAT'      => $item['complem_no_certificado_sat'],
                'cfdi_complementoSelloCFD'              => $item['complem_sello_cfd'],
                'cfdi_complementoSelloSAT'              => $item['complem_sello_sat'],
                'estatus_conciliacion'                  => $estatus,
                'cfdi_empresa'                          => $vEmp->id,
                //'created_at'               => now(),
                //'updated_at'               => now()
              ]);

              $detalleId = DB::table('cfdi_conciliacion_detalles')->insertGetId([
                'conciliacion_relacionada'       => $conciliacionId,
                'uuid'                           => $uuid,
                'rfc_emisor'                     => $item['emisor_rfc'] ?? null,
                'total_xml'                      => $totalXml,
                'estatus'                        => $estatus,
                'cfdi_comprobante_conciliacion'  => $masivoId,
                'cfdi_comprobante_fiscal'        => $cfdiId,
                //'cfdi_ruta_location'             => $cfdiId,
              ]);
                        
              // Actualizar métricas finales del proceso
              DB::table('cfdi_comprobantes_fiscales')->where('id', $cfdiId)->update([
                'vinculado_conciliaciones' => TRUE,
                'estatus_conciliacion'     => $estatus
              ]);
            }

            $item['estatus'] = $estatus;
            $item['db_id'] = $cfdiId;
            $item['masivo_id'] = $masivoId;
            $detallesProcesados[] = $item;
          }
          
          // Actualizar métricas finales del proceso
          DB::table('cfdi_conciliaciones')->where('id', $conciliacionId)->update([
            'total_insertados'  => $noEncontrados,
            'total_conciliados' => $conciliados,
            'total_diferencias' => $diferencias,
            'updated_at'        => now()
          ]);

          DB::commit();
    
          
          $dataMensaje = array(
            'status' => 'success',
            'code' => 200,
            'message' => 'Lote procesado y conciliado exitosamente.',
            'conciliacion_id' => $conciliacionId,
            'resumen' => [
                'total'          => count($cfdisInput),
                'conciliados'    => $conciliados,
                'diferencias'    => $diferencias,
                'no_encontrados' => $noEncontrados,
                'omitidos'       => $omitidos
            ],
            'detalles' => $detallesProcesados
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
      }

    }
    return response()->json($dataMensaje, $dataMensaje['code']);
	}
}