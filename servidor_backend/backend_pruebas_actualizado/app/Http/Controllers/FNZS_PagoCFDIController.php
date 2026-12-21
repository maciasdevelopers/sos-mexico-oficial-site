<?php

namespace App\Http\Controllers;

use Illuminate\Http\Request;
use Illuminate\Support\Str;
use Illuminate\Support\Facades\Storage;
use Illuminate\Support\Facades\DB;
use App\Services\UserConfigService;

class FNZS_PagoCFDIController extends Controller{
  protected $userConfigService;
  
  public function __construct(UserConfigService $userConfigService) {
    $this->userConfigService = $userConfigService;
  }

	public function buscarYConciliarDoctos(Request $request){
    $empresa = $request->get('malchut_ctx')->malchut_hotam;
    $usuario = $request->get('user_auth')->keter_davidic;

    if (!$empresa) {
      return response()->json(['status' => 'error','message' => 'Usuario no autenticado, debe seleccionar una empresa'], 428);
    }

    if (!$usuario) {
      return response()->json(['status' => 'error','message' => 'Usuario no autenticado'], 401);
    }

    $validate = \Validator::make($request->all(),[
      'rfc_emisor' => 'required|string',
      'rfc_receptor' => 'required|string',
      'documentos' => 'required|array|min:1',
      'documentos.*.id_documento' => 'required|string',
      'documentos.*.imp_saldo_ant' => 'required|numeric',
      'documentos.*.imp_pagado' => 'required|numeric',
      'documentos.*.imp_saldo_insoluto' => 'required|numeric',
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
      $rfcEmisor = $request->input('rfc_emisor');
      $rfcReceptor = $request->input('rfc_receptor');
      $documentosInput = $request->input('documentos');
      //return response()->json(['status' => 'error','code' => 200,'message' => 'true5.1r'.$rfcEmisor]);

      $uuids = array_column($documentosInput, 'id_documento');
      
      $listCFDI = DB::table('cfdi_comprobantes_fiscales AS CFDIMain')
      ->join("cfdi_vinculacion_compras AS vinc_buy", "CFDIMain.id", "=", "vinc_buy.comprobante_fiscal")
      ->join("eegr_compras AS buy", "vinc_buy.compra_vinculada", "=", "buy.id")
      ->join("fnzs_pagos_orden as orden", "buy.id", "=", "orden.factura_compra")
      ->join("fnzs_pagos_pago_ordenes_vinculadas AS vinc", "orden.id", "=", "vinc.orden_pago_vinculada")
      ->join("fnzs_pagos_pago AS pay", "vinc.pago_realizado", "=", "pay.id")
      ->join("main_empresas AS emp", "buy.comprador", "=", "emp.id")
      ->whereIn('CFDIMain.cfdi_complementoUUID', $uuids)
      ->whereNotIn('pay.id', function($queryCFDIMain) {
        $queryCFDIMain->select('pago_vinculado')->from('cfdi_vinculacion_pagos');//cfdi__estructura cfdi_comprobantes_fiscales
      })
      ->whereNotIn('pay.id', function($queryCFDIDocto) {
        $queryCFDIDocto->select('pago_relacionado_id')->from('cfdi_complem_pago_doctos_relacionados');
      })
      ->where([
        'cfdi_emisor_rfc' => $rfcEmisor,
        'cfdi_receptor_rfc' => $rfcReceptor,
        'emp.empresa_token' => $empresa
      ])
      ->select(
        'CFDIMain.cfdi_comprobantes_token AS cfdi_id',
        'CFDIMain.cfdi_complementoUUID AS uuid',
        'CFDIMain.cfdi_comprobante_serie AS cfdi_serie',
        'CFDIMain.cfdi_comprobante_folio AS cfdi_folio',
        'CFDIMain.cfdi_comprobante_moneda AS cfdi_moneda',
        'CFDIMain.cfdi_comprobante_total AS cfdi_total',
        'vinc.orden_pago_monto',
        'buy.folio_compra AS compra_folio',
        'buy.post_folio AS compra_post_folio',
        'orden.folio_ordenPago',
        'pay.token_pagos AS id_pago',
        'pay.folio_pagos',
        'pay.p_moneda',
      )
      ->get()
      ->groupBy('uuid');

      $coincidencias = [];
      
      // 3. Evaluar y comparar cada documento recibido contra la BD
      foreach ($documentosInput as $doc) {
        $uuid = $doc['id_documento'];
        $impSaldoAntXML = (float) $doc['imp_saldo_ant'];
        $impPagadoXML = (float) $doc['imp_pagado'];
        $impSaldoInsolutoXML = (float) $doc['imp_saldo_insoluto'];
        
        if ($listCFDI->has($uuid)) {
          $pagos_vinculados_bd = $listCFDI->get($uuid);
          $primerRegistro = $pagos_vinculados_bd->first();
          
          $saldoSistema = (float) $primerRegistro->cfdi_total;
          $saldoCoincide = abs($saldoSistema - $impSaldoAntXML) <= 0.05;
          // Margen de tolerancia por redondeo de centavos
          $pagos_vinculados = $pagos_vinculados_bd->map(function ($item) use ($JwtAuth) {
            return [
              'pago_id'          => $item->id_pago,
              'pago_folio'       => "PAGO-" . $JwtAuth->generarFolio($item->folio_pagos),
              'pago_monto'       => $item->orden_pago_monto." ".$item->p_moneda,
              'folio_orden_pago' => "ORDP-" . $JwtAuth->generarFolio($item->folio_ordenPago),
              'folio_compra'     => "COMP-" . $JwtAuth->generarFolio($item->compra_folio) . (!is_null($item->compra_post_folio) ? '-' . $item->compra_post_folio : ''),
            ];
          })->toArray();

          $coincidencias[] = [
            'encontrado'          => true,
            'id_documento'        => $uuid,
            'cfdi_id'             => $primerRegistro->cfdi_id,
            'cfdi_serie'          => $primerRegistro->cfdi_serie,
            'cfdi_folio'          => $primerRegistro->cfdi_folio,
            'cfdi_moneda'         => $primerRegistro->cfdi_moneda,
            'saldo_sistema'       => $saldoSistema,
            'imp_saldo_ant_xml'   => $impSaldoAntXML,
            'imp_pagado_xml'      => $impPagadoXML,
            'imp_saldo_insoluto'  => $impSaldoInsolutoXML,
            'saldo_coincide'      => $saldoCoincide,
            'estatus'             => $saldoCoincide ? 'valido' : 'advertencia_saldo',
            'pagos_vinculados'    => $pagos_vinculados,
            'mensaje'             => $saldoCoincide 
                                     ? 'Coincidencia exacta con el sistema.' 
                                     : 'Alerta: El saldo anterior en el XML ($' . number_format($impSaldoAntXML, 2) . ') difiere del saldo en sistema ($' . number_format($saldoSistema, 2) . ').'
          ];
        } else {
          $coincidencias[] = [
            'id_documento' => $uuid,
            'encontrado'   => false,
            'estatus'      => 'no_encontrado',
            'mensaje'      => 'No se encontró ninguna factura registrada con este UUID para el emisor/receptor especificado.'
          ];
        }
      }

      return response()->json([
        'status' => 'success',
        'coincidencias' => $coincidencias
      ]);
    }
    return response()->json($dataMensaje, $dataMensaje['code']);
	}

  private function registrarCompraValidaConceptos($cfdi_conceptos,$JwtAuth){
    $detalleErrores = "";
    foreach ($cfdi_conceptos as $vDet) {
      $concepto = $vDet['Descripcion'];
      $precioUnitario = $vDet['ValorUnitario'];
      $cantidad = $vDet['Cantidad'];
      $descuentoXUni = $vDet['Descuento'];
      $importe = $JwtAuth->rellenaImportesCompras($vDet['Importe']);

      $vItem_precioUnitario = isset($precioUnitario) && preg_match($JwtAuth->filtroCostoPrecio(), $precioUnitario) && $precioUnitario == 0;
      $vItem_cantidad = isset($cantidad) && !empty($cantidad) && preg_match($JwtAuth->filtroCostoPrecio(), $cantidad);
      $vItem_descuento = isset($descuentoXUni) && preg_match($JwtAuth->filtroCostoPrecio(), $descuentoXUni) && $descuentoXUni == 0;
      $vItem_importe = isset($importe) && !empty($importe) && preg_match($JwtAuth->filtroCostoPrecio(), $importe);

      if ($vItem_precioUnitario && $vItem_cantidad && $vItem_importe) {
        if ($vItem_descuento) {
          if ($descuentoXUni != '---') {
            if (preg_match($JwtAuth->filtroCostoPrecio(), $descuentoXUni)) {
              $strPosdescuentoXUni = strpos($descuentoXUni, '.');
            } else {
              $validateDescuentos = false;
              $detalleErrores = 'Descuento invalido';
            }
          } else {
            $validateDescuentos = true;
          }
        } else {
          $validateDescuentos = false;
          $detalleErrores = 'La cantidad de descuento es invalida o inexistente';
        }
      } else {
        if (!$vItem_precioUnitario) {$detalleErrores = 'El precio unitario del producto/servicio '.$concepto.' es invalido o inexistente';}
        if (!$vItem_cantidad) {$detalleErrores = 'La cantidad del producto/servicio '.$concepto.' es invalida o inexistente';}
        if (!$vItem_importe) {$detalleErrores = 'El importe del producto/servicio '.$concepto.' es invalido o inexistente';}
        break;
      }
    }
    return $detalleErrores;
  }

  public function cargarCFDIPagos(Request $request){
    $empresa = $request->get('malchut_ctx')->malchut_hotam;
    $usuario = $request->get('user_auth')->keter_davidic;

    if (!$empresa) {
      return response()->json(['status' => 'error','message' => 'Usuario no autenticado, debe seleccionar una empresa'], 428);
    }

    if (!$usuario) {
      return response()->json(['status' => 'error','message' => 'Usuario no autenticado'], 401);
    }

    $validate = \Validator::make($request->all(),[
      'fecha_contabilizacion' => 'required|string',
      //'total' => 'required|string', 
      'cfdi_comprobante' => 'required|json',
      'cfdi_relacionados' => 'nullable|json',
      'cfdi_emisor' => 'required|json',
      'cfdi_receptor' => 'required|json',//*
      'cfdi_conceptos' => 'required|json',//*
      'cfdi_impuestos_retenidos' => 'nullable|json',
      'cfdi_impuestos_trasladados' => 'nullable|json',
      'cfdi_complemento' => 'required|json',//*
      'cfdi_complemento_pagos' => 'nullable|json',//
      'observaciones_vinculacion' => 'required|string'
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
      $fecha_contabilizacion = $request->input('fecha_contabilizacion');
      //$fecha_vencimiento = $request->input('fecha_vencimiento');
      $cfdi_comprobante = json_decode($request->input('cfdi_comprobante'), true);
      $cfdi_relacionados = json_decode($request->input('cfdi_relacionados'), true);
      $cfdi_emisor = json_decode($request->input('cfdi_emisor'), true);
      $cfdi_receptor = json_decode($request->input('cfdi_receptor'), true);
      $cfdi_conceptos = json_decode($request->input('cfdi_conceptos'), true);
      $cfdi_impuestos_retenidos = json_decode($request->input('cfdi_impuestos_retenidos'), true);
      $cfdi_impuestos_trasladados = json_decode($request->input('cfdi_impuestos_trasladados'), true);
      $cfdi_complemento = json_decode($request->input('cfdi_complemento'), true);
      $cfdi_complemento_pagos = json_decode($request->input('cfdi_complemento_pagos'), true);
      $observaciones_vinculacion = $request->input('observaciones_vinculacion');

      //echo $empresa;exit;
      $mi_llave_secreta = env('JWT_BUY_ID_SECRET');
      $permisosCreacion = $JwtAuth->permisosCreacion($mi_llave_secreta,$empresa,$usuario);
      //return response()->json(['status' => 'error','code' => 200,'message' => "fecha_contabilizacion $fecha_contabilizacion"]);

      $OKFechaContab = isset($fecha_contabilizacion) && !empty($fecha_contabilizacion) && preg_match($JwtAuth->filtroFecha(),$fecha_contabilizacion);
      $OKCfdiComprobante = isset($cfdi_comprobante) && !empty($cfdi_comprobante) && is_array($cfdi_comprobante);
      $OKCfdiEmisor = isset($cfdi_emisor) && !empty($cfdi_emisor) && is_array($cfdi_emisor);
      $OKCfdiReceptor = isset($cfdi_receptor) && !empty($cfdi_receptor) && is_array($cfdi_receptor);
      $OKCfdiConceptos = isset($cfdi_conceptos) && !empty($cfdi_conceptos) && is_array($cfdi_conceptos);
      $OKCfdiImpuestosRetenidos = isset($cfdi_impuestos_retenidos) && is_array($cfdi_impuestos_retenidos);
      $OKCfdiImpuestosTrasladados = isset($cfdi_impuestos_trasladados) && is_array($cfdi_impuestos_trasladados);
      $OKCfdiComplemento = isset($cfdi_complemento) && !empty($cfdi_complemento) && is_array($cfdi_complemento);
      $OKCfdiComplementoPagos = isset($cfdi_complemento_pagos) && !empty($cfdi_complemento_pagos) && is_array($cfdi_complemento_pagos);
      $OKObservaciones = isset($observaciones_vinculacion) && !empty($observaciones_vinculacion) && preg_match($JwtAuth->filtroAlfaNumerico(),$observaciones_vinculacion);
      
      if ($OKFechaContab && $permisosCreacion && $OKCfdiComprobante && $OKCfdiEmisor && $OKCfdiReceptor && $OKCfdiConceptos && $OKCfdiImpuestosRetenidos && $OKCfdiImpuestosTrasladados && $OKCfdiComplemento && $OKCfdiComplementoPagos && $OKObservaciones) {
          // && file_exists($request->file('documentoCFDIXml')) && file_exists($request->file('documentoCFDISATPdf'))

        $detalleErrores = $this->registrarCompraValidaConceptos($cfdi_conceptos,$JwtAuth);
        
        if ($detalleErrores == "") {
          $queryEmp = DB::select("SELECT emp.id,emp.zona_horaria,emp.root_tkn,users.id AS userr,users.jerarquia_main FROM main_empresas AS emp JOIN main_empresa_usuario AS empuser JOIN teci_usuarios_catalogo AS users 
          WHERE emp.empresa_token = ? AND emp.id = empuser.empresa AND empuser.usuario = users.id AND users.usuario_token = ?", [$empresa, $usuario]);

          foreach ($queryEmp as $vEmp) {
            DB::beginTransaction();
            try {
              $fechaSistema = time();

              $jerarquiaMain = $vEmp->jerarquia_main ?? null;
              $userAutorizado = $this->userConfigService->puedeAutorizar($jerarquiaMain);
              
              $user_jerarquia = $userAutorizado ? $vEmp->userr : NULL;
              $status_autorizacion = $userAutorizado ? TRUE : FALSE;
              
              if ($status_autorizacion) {
                if ($request->hasFile('documentoCFDIXml') && $request->file('documentoCFDIXml')->isValid()) {
                  $xmlFile = $request->file('documentoCFDIXml');
                  $nombreFisicoXML = $fechaSistema . "_" . str_replace([' ', '#'], '_', $xmlFile->getClientOriginalName());
                  $nombreDBXML = $JwtAuth->encriptar($nombreFisicoXML);
                }
  
                //Storage::putFileAs("/public/root/" . $filepath,$request->file('documentoCFDIPdf'),$request->file('documentoCFDIPdf')->getClientOriginalName()); 
                if ($request->hasFile('documentoCFDIPdf') && $request->file('documentoCFDIPdf')->isValid()) {
                  $pdfFile = $request->file('documentoCFDIPdf');
                  $nombreFisicoPDF = $fechaSistema . "_" . str_replace([' ', '#'], '_', $pdfFile->getClientOriginalName());
                  $nombreDBPDF = $JwtAuth->encriptar($nombreFisicoPDF);
                }
  
                //Storage::putFileAs("/public/root/" . $filepath,$request->file('documentoCFDISATPdf'),$request->file('documentoCFDISATPdf')->getClientOriginalName()) : NULL;
                if ($request->hasFile('documentoCFDISATPdf') && $request->file('documentoCFDISATPdf')->isValid()) {
                  $verifFile = $request->file('documentoCFDISATPdf');
                  $nombreFisicoVerif = $fechaSistema . "_" . str_replace([' ', '#'], '_', $verifFile->getClientOriginalName());
                  $nombreDBVerif = $JwtAuth->encriptar($nombreFisicoVerif);
                }
  
                $cfdi_comprobante_version = $cfdi_comprobante['version'] ?? '---';
                $cfdi_comprobante_serie = $cfdi_comprobante['serie'] ?? '---';
                $cfdi_comprobante_folio = $cfdi_comprobante['folio'] ?? '---';
                $cfdi_comprobante_fecha = $cfdi_comprobante['fecha'] ?? '---';
                $cfdi_comprobante_forma_de_pago = $cfdi_comprobante['forma_de_pago'] ?? '---';
                $cfdi_comprobante_subtotal = $cfdi_comprobante['subtotal'] ?? '---';
                $cfdi_comprobante_moneda = $cfdi_comprobante['moneda'] ?? '---';
                $cfdi_comprobante_tipo_de_cambio = $cfdi_comprobante['tipo_de_cambio'] ?? '1.00';
                $cfdi_comprobante_total = $cfdi_comprobante['total'] ?? '---';
                $cfdi_comprobante_confirmacion = $cfdi_comprobante['confirmacion'] ?? '---';
                $cfdi_comprobante_tipo_de_comprobante = $cfdi_comprobante['tipo_de_comprobante'] ?? '---';
                $cfdi_comprobante_metodo_de_pago = $cfdi_comprobante['metodo_de_pago'] ?? '---';
                $cfdi_comprobante_lugar_de_expedicion = $cfdi_comprobante['lugar_de_expedicion'] ?? '---';
                $cfdi_comprobante_no_de_certificado = $cfdi_comprobante['no_de_certificado'] ?? '---';
                $cfdi_comprobante_sello = $cfdi_comprobante['sello'] ?? '---';
                $cfdi_comprobante_certificado = $cfdi_comprobante['certificado'] ?? '---';
  
                $cfdi_relacionados_tipo_de_relacion = $cfdi_relacionados['tipo_de_relacion'] ?? '---';
                $cfdi_relacionados_uuid = $cfdi_relacionados['UUID'] ?? '---';
  
                $cfdi_emisor_rfc = $cfdi_emisor['rfc_del_emisor'] ?? '---';
                $cfdi_emisor_nombre = $cfdi_emisor['nombre_del_emisor'] ?? '---';
                $cfdi_emisor_regimen_fiscal = $cfdi_emisor['regimen_fiscal_del_emisor'] ?? '---';
                
                $cfdi_receptor_rfc = $cfdi_receptor['rfc_del_receptor'] ?? '---';
                $cfdi_receptor_uso_del_cfdi = $cfdi_receptor['uso_del_cfdi'] ?? '---';
  
                $cfdi_complementoUUID = $cfdi_complemento['UUID'] ?? '---';
                $cfdi_complementoFechaTimbrado = $cfdi_complemento['FechaTimbrado'] ?? '---';
                $cfdi_complementoRfcProvCertif = $cfdi_complemento['RfcProvCertif'] ?? '---';
                $cfdi_complementoNoCertificadoSAT = $cfdi_complemento['NoCertificadoSAT'] ?? '---';
                $cfdi_complementoSelloCFD = $cfdi_complemento['SelloCFD'] ?? '---';
                $cfdi_complementoSelloSAT = $cfdi_complemento['SelloSAT'] ?? '---';
                $cfdi_comprobantes_token = Str::uuid()->toString();
                $id_comprobante_fiscal_cfdi = DB::table('cfdi_comprobantes_fiscales')//cfdi__estructura
                ->insertGetId([
                  "cfdi_comprobantes_token" => $cfdi_comprobantes_token,
                  "origen_proceso" => "pagos",
                  "cfdi_comprobante_version" => $cfdi_comprobante_version,
                  "cfdi_comprobante_serie" => $cfdi_comprobante_serie,
                  "cfdi_comprobante_folio" => $cfdi_comprobante_folio,
                  "cfdi_comprobante_fecha" => $cfdi_comprobante_fecha,
                  "cfdi_comprobante_forma_de_pago" => $cfdi_comprobante_forma_de_pago,
                  "cfdi_comprobante_metodo_de_pago" => $cfdi_comprobante_metodo_de_pago,
                  "cfdi_comprobante_subtotal" => $cfdi_comprobante_subtotal,
                  "cfdi_comprobante_moneda" => $cfdi_comprobante_moneda,
                  "cfdi_comprobante_tipo_de_cambio" => $cfdi_comprobante_tipo_de_cambio,
                  "cfdi_comprobante_total" => $cfdi_comprobante_total,
                  "cfdi_comprobante_confirmacion" => $cfdi_comprobante_confirmacion,
                  "cfdi_comprobante_tipo_de_comprobante" => $cfdi_comprobante_tipo_de_comprobante,
                  "cfdi_comprobante_lugar_de_expedicion" => $cfdi_comprobante_lugar_de_expedicion,
                  "cfdi_comprobante_no_de_certificado" => $cfdi_comprobante_no_de_certificado,
                  "cfdi_comprobante_sello" => $cfdi_comprobante_sello,
                  "cfdi_comprobante_certificado" => $cfdi_comprobante_certificado,
                  "cfdi_relacionados_tipo_de_relacion" => $cfdi_relacionados_tipo_de_relacion,
                  "cfdi_relacionados_uuid" => $cfdi_relacionados_uuid,
                  "cfdi_emisor_rfc" => $cfdi_emisor_rfc,
                  "cfdi_emisor_nombre" => $cfdi_emisor_nombre,
                  "cfdi_emisor_regimen_fiscal" => $cfdi_emisor_regimen_fiscal,
                  "cfdi_receptor_rfc" => $cfdi_receptor_rfc,
                  "cfdi_receptor_uso_del_cfdi" => $cfdi_receptor_uso_del_cfdi,
                  "cfdi_complementoUUID" => $cfdi_complementoUUID,
                  "cfdi_complementoFechaTimbrado" => $cfdi_complementoFechaTimbrado,
                  "cfdi_complementoRfcProvCertif" => $cfdi_complementoRfcProvCertif,
                  "cfdi_complementoNoCertificadoSAT" => $cfdi_complementoNoCertificadoSAT,
                  "cfdi_complementoSelloCFD" => $cfdi_complementoSelloCFD,
                  "cfdi_complementoSelloSAT" => $cfdi_complementoSelloSAT,
                  "cfdi_empresa" => $vEmp->id,
                ]);

                if (!$id_comprobante_fiscal_cfdi) {
                  throw new \Exception("Error al guardar comprobante fiscal.");
                }
                
                //$obtenCompra = $compras->id;
                $filepath = $vEmp->root_tkn . "/0003-fnzs/cfdi_pagos/$fechaSistema/";
                if (!file_exists(storage_path("/root/" . $filepath))) {
                  Storage::disk('root')->makeDirectory($filepath, 0777, true, true);
                }

                if ($cfdi_complemento_pagos) {
                  $cfdi_emisor_nombre = $cfdi_emisor['nombre_del_emisor'] ?? '---';
                  $total_retenciones_iva = 0;
                  $total_retenciones_isr = 0;
                  $total_retenciones_ieps = 0;
                  $total_traslados_base_iva16 = 0;
                  $total_traslados_impuesto_iva16 = 0;
                  $total_traslados_base_iva8 = 0;
                  $total_traslados_impuesto_iva8 = 0;
                  $total_traslados_base_iva0 = 0;
                  $total_traslados_impuesto_iva0 = 0;
                  $total_traslados_base_iva_exento = 0;
                  $monto_total_pagos = 0;

                  foreach ($cfdi_complemento_pagos['Totales'] as $cpagTotales) {
                    $total_retenciones_iva = $cpagTotales['TotalRetencionesIVA'] ?? 0;
                    $total_retenciones_isr = $cpagTotales['TotalRetencionesISR'] ?? 0;
                    $total_retenciones_ieps = $cpagTotales['TotalRetencionesIEPS'] ?? 0;
                    $total_traslados_base_iva16 = $cpagTotales['TotalTrasladosBaseIVA16'] ?? 0;
                    $total_traslados_impuesto_iva16 = $cpagTotales['TotalTrasladosImpuestoIVA16'] ?? 0;
                    $total_traslados_base_iva8 = $cpagTotales['TotalTrasladosBaseIVA8'] ?? 0;
                    $total_traslados_impuesto_iva8 = $cpagTotales['TotalTrasladosImpuestoIVA8'] ?? 0;
                    $total_traslados_base_iva0 = $cpagTotales['TotalTrasladosBaseIVA0'] ?? 0;
                    $total_traslados_impuesto_iva0 = $cpagTotales['TotalTrasladosImpuestoIVA0'] ?? 0;
                    $total_traslados_base_iva_exento = $cpagTotales['TotalTrasladosBaseIVAExento'] ?? 0;
                    $monto_total_pagos = $cpagTotales['MontoTotalPagos'] ?? 0;
                  }

                  $carta_porte_token = Str::uuid()->toString();
                  $complem_pago_main = DB::table('cfdi_complem_pago_main')
                  ->insertGetId([
                    //"carta_porte_token" => $carta_porte_token,
                    "comprobante_fiscal" => $id_comprobante_fiscal_cfdi,
                    "version" => $cfdi_complemento_pagos['Version'],
                    "total_retenciones_iva" => (int)$total_retenciones_iva,
                    "total_retenciones_isr" => (int)$total_retenciones_isr,
                    "total_retenciones_ieps" => (int)$total_retenciones_ieps,
                    "total_traslados_base_iva16" => (int)$total_traslados_base_iva16,
                    "total_traslados_impuesto_iva16" => (int)$total_traslados_impuesto_iva16,
                    "total_traslados_base_iva8" => (int)$total_traslados_base_iva8,
                    "total_traslados_impuesto_iva8" => (int)$total_traslados_impuesto_iva8,
                    "total_traslados_base_iva0" => (int)$total_traslados_base_iva0,
                    "total_traslados_impuesto_iva0" => (int)$total_traslados_impuesto_iva0,
                    "total_traslados_base_iva_exento" => (int)$total_traslados_base_iva_exento,
                    "monto_total_pagos" => (int)$monto_total_pagos,
                  ]);

                  /*-- 1. ENCABEZADO Y TOTALES DEL COMPLEMENTO (<pago20:Pagos> y <pago20:Totales>)
                  CREATE TABLE `cfdi_complem_pago_main` (
                    `id` int(10) primary key not null auto_increment,
                    `comprobante_fiscal` int(10) NOT NULL COMMENT 'FK a la tabla principal de CFDI',
                    `version` VARCHAR(5) NOT NULL DEFAULT '2.0',-- NODO: Totales (Faltaba TotalTrasladosBaseIVAExento y Retenciones en la BD previa)
                    `monto_total_pagos` DECIMAL(18,4) NOT NULL,
                    `total_retenciones_iva` DECIMAL(18,4) DEFAULT 0.0000,
                    `total_retenciones_isr` DECIMAL(18,4) DEFAULT 0.0000,
                    `total_retenciones_ieps` DECIMAL(18,4) DEFAULT 0.0000,
                    `total_traslados_base_iva16` DECIMAL(18,4) DEFAULT 0.0000,
                    `total_traslados_impuesto_iva16` DECIMAL(18,4) DEFAULT 0.0000,
                    `total_traslados_base_iva8` DECIMAL(18,4) DEFAULT 0.0000,
                    `total_traslados_impuesto_iva8` DECIMAL(18,4) DEFAULT 0.0000,
                    `total_traslados_base_iva0` DECIMAL(18,4) DEFAULT 0.0000,
                    `total_traslados_impuesto_iva0` DECIMAL(18,4) DEFAULT 0.0000,
                    `total_traslados_base_iva_exento` DECIMAL(18,4) DEFAULT 0.0000,
                    FOREIGN KEY (`comprobante_fiscal`) REFERENCES `cfdi_comprobantes_fiscales`(`id`) ON DELETE CASCADE
                  );*/

                  foreach ($cfdi_complemento_pagos['Pago'] as $cpagPago) {
                    $complem_pago_pagos = DB::table('cfdi_complem_pago_pagos')
                    ->insertGetId([
                      "complemento_id" => $complem_pago_main,
                      "fecha_pago" => $cpagPago['FechaPago'],//TipoUbicacion
                      "forma_de_pago_p" => $cpagPago['FormaDePagoP'],//IdUbicacion
                      "moneda_p" => $cpagPago['MonedaP'],//RFCRemitenteDestinatario
                      "tipo_cambio_p" => $cpagPago['TipoCambioP'],//NombreRemitenteDestinatario
                      "monto" => $cpagPago['Monto'],//NumRegIdTrib
                      "num_operacion" => $cpagPago['NumOperacion'],//ResidenciaFiscal
                      "rfc_emisor_cta_ord" => $cpagPago['RfcEmisorCtaOrd'],//NumEstacion
                      "nom_banco_ord_ext" => $cpagPago['NomBancoOrdExt'],//NombreEstacion
                      "cta_ordenante" => $cpagPago['CtaOrdenante'],//NavegacionTrafico
                      "rfc_emisor_cta_ben" => $cpagPago['RfcEmisorCtaBen'],//FechaHoraSalidaLlegada
                      "cta_beneficiario" => $cpagPago['CtaBeneficiario'],//TipoEstacion
                      "tipo_cad_pago" => $cpagPago['TipoCadPago'],//DistanciaRecorrida
                      "cert_pago" => $cpagPago['CertPago'],
                      "cad_pago" => $cpagPago['CadPago'],
                      "sello_pago" => $cpagPago['SelloPago'],
                    ]);
                    
                    /*-- 2. DETALLE DE PAGOS REALIZADOS (<pago20:Pago>)
                    CREATE TABLE `cfdi_complem_pago_pagos` (
                      `id` int(10) primary key not null auto_increment,
                      `complemento_id` int(10) NOT NULL,
                      `fecha_pago` DATETIME NOT NULL,
                      `forma_de_pago_p` VARCHAR(5) NOT NULL,
                      `moneda_p` VARCHAR(5) NOT NULL DEFAULT 'MXN',
                      `tipo_cambio_p` DECIMAL(18,6) NOT NULL DEFAULT 1.000000,
                      `monto` DECIMAL(18,4) NOT NULL,
                      `num_operacion` VARCHAR(100) DEFAULT NULL,-- Campos Bancarios (extraídos en tu función TS)
                      `rfc_emisor_cta_ord` VARCHAR(13) DEFAULT NULL,
                      `nom_banco_ord_ext` VARCHAR(150) DEFAULT NULL,
                      `cta_ordenante` VARCHAR(50) DEFAULT NULL,
                      `rfc_emisor_cta_ben` VARCHAR(13) DEFAULT NULL,
                      `cta_beneficiario` VARCHAR(50) DEFAULT NULL,
                      `tipo_cad_pago` VARCHAR(5) DEFAULT NULL,
                      `cert_pago` TEXT DEFAULT NULL,
                      `cad_pago` TEXT DEFAULT NULL,
                      `sello_pago` TEXT DEFAULT NULL,
                      `created_at` TIMESTAMP NULL DEFAULT CURRENT_TIMESTAMP,
                      `updated_at` TIMESTAMP NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
                      FOREIGN KEY (`complemento_id`) REFERENCES `cfdi_complem_pago_main`(`id`) ON DELETE CASCADE
                    ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;*/

                    $impuestos_p = $cpagPago['ImpuestosP'];
                    foreach ($impuestos_p as $cpagImpP) {
                      DB::table('cfdi_complem_pago_impuestos_p')//cfdi__estructura
                      ->insert(array(
                        "complem_pago_pagos_id" => $complem_pago_pagos,
                        "tipo_concepto" => $cpagImpP['Concepto'],//TipoUbicacion
                        "base_p" => $cpagImpP['BaseP'],//IdUbicacion
                        "impuesto_p" => $cpagImpP['ImpuestoP'],//RFCRemitenteDestinatario
                        "tipo_factor_p" => $cpagImpP['TipoFactorP'],//NombreRemitenteDestinatario
                        "tasa_o_cuota_p" => $cpagImpP['TasaOCuotaP'],//NumRegIdTrib
                        "importe_p" => $cpagImpP['ImporteP'],//ResidenciaFiscal
                      ));
                      
                      /*-- 3. IMPUESTOS GLOBALES DEL PAGO (<pago20:ImpuestosP>)
                      CREATE TABLE `cfdi_complem_pago_impuestos_p` (
                        `id` int(10) primary key not null auto_increment,
                        `complem_pago_pagos_id` int(10) NOT NULL,
                        `tipo_concepto` ENUM('Traslado', 'Retención') NOT NULL,
                        `base_p` DECIMAL(18,4) DEFAULT NULL COMMENT 'Solo aplica a TrasladosP',
                        `impuesto_p` VARCHAR(5) NOT NULL COMMENT '001=ISR, 002=IVA, 003=IEPS',
                        `tipo_factor_p` VARCHAR(10) DEFAULT NULL COMMENT 'Tasa, Cuota, Exento',
                        `tasa_o_cuota_p` DECIMAL(10,6) DEFAULT NULL,
                        `importe_p` DECIMAL(18,4) NOT NULL,
                        `created_at` TIMESTAMP NULL DEFAULT CURRENT_TIMESTAMP,
                        `updated_at` TIMESTAMP NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
                        FOREIGN KEY (`complem_pago_pagos_id`) REFERENCES `cfdi_complem_pago_pagos`(`id`) ON DELETE CASCADE
                      ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;*/
                    }

                    $doctoRelacionado = $cpagPago['DoctoRelacionado'];
                    foreach ($doctoRelacionado as $cpagDoctoRel) {
                      $pagoSeleccionado = $cpagDoctoRel['pagoSeleccionado'] ?? null;
                      $pago_relacionado_id = DB::table('fnzs_pagos_pago')->where('token_pagos', $pagoSeleccionado)->value('id');

                      DB::table("fnzs_pagos_pago")
                      ->where('id',$pago_relacionado_id)
                      ->limit(1)->update(array(
                        "cfdi_vinculado_xml" => $nombreDBXML,
                        "cfdi_vinculado_pdf" => $nombreDBPDF,
                        "cfdi_vinculado_sat" => $nombreDBVerif,
                        "observaciones_vinculacion" => $JwtAuth->encriptar($observaciones_vinculacion), 
                        "cfdi_vinculado_fecha_contabilizacion" => $JwtAuth->convierteFechaEpoc($fecha_contabilizacion),
                        "cfdi_vinculado_registro_interna" => $fechaSistema
                      ));

                      ////$info_sistema = json_encode($cpagDoctoRel['infoSistema'], true);
                      //$info_sistema = $cpagDoctoRel['infoSistema'] ?? null;
                      //// Validar que exista infoSistema y que sea un objeto/arreglo válido
                      //if ($info_sistema && is_object($info_sistema) && isset($info_sistema->id_pago)) {
                      //  $pago_relacionado_id = DB::table('fnzs_pagos_pago')->where('token_pagos', $info_sistema->id_pago)->value('id');
                      //} elseif ($info_sistema && is_array($info_sistema) && isset($info_sistema['id_pago'])) {
                      //  // Soporte en caso de que lo recibas como arreglo asociativo
                      //  $pago_relacionado_id = DB::table('fnzs_pagos_pago')->where('token_pagos', $info_sistema['id_pago'])->value('id');
                      //} else {
                      //  // Si infoSistema es boolean (false), null o no tiene id_pago
                      //  $pago_relacionado_id = null;
                      //}
                      ////return response()->json(['status' => 'error','code' => 200,'message' => $pago_relacionado_id]);

                      $complem_pago_docto_relacionado = DB::table('cfdi_complem_pago_doctos_relacionados')
                      ->insertGetId([
                        "complem_pago_pagos_id" => $complem_pago_pagos,
                        "pago_relacionado_id" => $pago_relacionado_id,//TipoUbicacion
                        "id_documento" => $cpagDoctoRel['IdDocumento'],//IdUbicacion
                        "serie" => $cpagDoctoRel['Serie'],//RFCRemitenteDestinatario
                        "folio" => $cpagDoctoRel['Folio'],//NombreRemitenteDestinatario
                        "moneda_dr" => $cpagDoctoRel['MonedaDR'],//NumRegIdTrib
                        "equivalencia_dr" => $cpagDoctoRel['EquivalenciaDR'],//ResidenciaFiscal
                        "num_parcialidad" => $cpagDoctoRel['NumParcialidad'],//IdUbicacion
                        "imp_saldo_ant" => $cpagDoctoRel['ImpSaldoAnt'],//RFCRemitenteDestinatario
                        "imp_pagado" => $cpagDoctoRel['ImpPagado'],//NombreRemitenteDestinatario
                        "imp_saldo_insoluto" => $cpagDoctoRel['ImpSaldoInsoluto'],//NumRegIdTrib
                        "objeto_imp_dr" => $cpagDoctoRel['ObjetoImpDR'],//ResidenciaFiscal
                      ]);
                      /*-- 4. DOCUMENTOS RELACIONADOS AL PAGO (<pago20:DoctoRelacionado>)
                      CREATE TABLE `cfdi_complem_pago_doctos_relacionados` (
                        `id` int(10) primary key not null auto_increment,
                        `complem_pago_pagos_id` int(10) NOT NULL,
                        `pago_relacionado_id` int(10) NOT NULL,
                        `id_documento` VARCHAR(36) NOT NULL COMMENT 'UUID Factura Relacionada',
                        `serie` VARCHAR(25) DEFAULT NULL,
                        `folio` VARCHAR(40) DEFAULT NULL,
                        `moneda_dr` VARCHAR(5) NOT NULL DEFAULT 'MXN',
                        `equivalencia_dr` DECIMAL(18,6) NOT NULL DEFAULT 1.000000,
                        `num_parcialidad` INT UNSIGNED NOT NULL,
                        `imp_saldo_ant` DECIMAL(18,4) NOT NULL,
                        `imp_pagado` DECIMAL(18,4) NOT NULL,
                        `imp_saldo_insoluto` DECIMAL(18,4) NOT NULL,
                        `objeto_imp_dr` VARCHAR(5) NOT NULL DEFAULT '02',
                        `created_at` TIMESTAMP NULL DEFAULT CURRENT_TIMESTAMP,
                        `updated_at` TIMESTAMP NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
                        INDEX `idx_uuid_relacionado` (`id_documento`),
                        FOREIGN KEY (`complem_pago_pagos_id`) REFERENCES `cfdi_complem_pago_pagos`(`id`) ON DELETE CASCADE,
                        FOREIGN KEY (`pago_relacionado_id`) REFERENCES `fnzs_pagos_pago`(`id`) ON DELETE CASCADE
                      );*/

                      $doctoRetencionesDR = $cpagDoctoRel['RetencionesDR'];
                      foreach ($doctoRetencionesDR as $doctoDRReten) {
                        DB::table('cfdi_complem_pago_doctos_impuestos_dr')//cfdi__estructura
                        ->insert(array(
                          "docto_relacionado_id" => $complem_pago_docto_relacionado,
                          "tipo_impuesto" => 'RETENCION',//TipoUbicacion
                          "base_dr" => $doctoDRReten['BaseDR'],//IdUbicacion
                          "impuesto_dr" => $doctoDRReten['ImpuestoDR'],//RFCRemitenteDestinatario
                          "tipo_factor_dr" => $doctoDRReten['TipoFactorDR'],//NombreRemitenteDestinatario
                          "tasa_o_cuota_dr" => $doctoDRReten['TasaOCuotaDR'],//NumRegIdTrib
                          "importe_dr" => $doctoDRReten['ImporteDR'],//ResidenciaFiscal
                        ));
                      }

                      $doctoTrasladosDR = $cpagDoctoRel['TrasladosDR'];
                      foreach ($doctoTrasladosDR as $doctoDRTras) {
                        DB::table('cfdi_complem_pago_doctos_impuestos_dr')//cfdi__estructura
                        ->insert(array(
                          "docto_relacionado_id" => $complem_pago_docto_relacionado,
                          "tipo_impuesto" => 'TRASLADO',//TipoUbicacion
                          "base_dr" => $doctoDRTras['BaseDR'],//IdUbicacion
                          "impuesto_dr" => $doctoDRTras['ImpuestoDR'],//RFCRemitenteDestinatario
                          "tipo_factor_dr" => $doctoDRTras['TipoFactorDR'],//NombreRemitenteDestinatario
                          "tasa_o_cuota_dr" => $doctoDRTras['TasaOCuotaDR'],//NumRegIdTrib
                          "importe_dr" => $doctoDRTras['ImporteDR'],//ResidenciaFiscal
                        ));
                      }
                      /*-- 5. IMPUESTOS POR DOCUMENTO RELACIONADO (<pago20:ImpuestosDR>)
                      CREATE TABLE `cfdi_complem_pago_doctos_impuestos_dr` (
                        `id` int(10) primary key not null auto_increment,
                        `docto_relacionado_id` int(10) NOT NULL,
                        `tipo_impuesto` ENUM('TRASLADO', 'RETENCION') NOT NULL,
                        `base_dr` DECIMAL(18,4) NOT NULL,
                        `impuesto_dr` VARCHAR(5) NOT NULL COMMENT '001=ISR, 002=IVA, 003=IEPS',
                        `tipo_factor_dr` VARCHAR(10) NOT NULL COMMENT 'Tasa, Cuota, Exento',
                        `tasa_o_cuota_dr` DECIMAL(10,6) NOT NULL,
                        `importe_dr` DECIMAL(18,4) NOT NULL,
                        `created_at` TIMESTAMP NULL DEFAULT CURRENT_TIMESTAMP,
                        `updated_at` TIMESTAMP NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
                        FOREIGN KEY (`docto_relacionado_id`) REFERENCES `cfdi_complem_pago_doctos_relacionados`(`id`) ON DELETE CASCADE
                      ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;*/
                      
                      //$comprobante_fiscal_reg = DB::table("cfdi_comprobantes_fiscales")->where("cfdi_comprobantes_token",$cfdi_comprobantes_token)->value("id");
                      DB::table('cfdi_vinculacion_pagos')//cfdi__estructura
                      ->insert(array(
                        "comprobante_fiscal" => $id_comprobante_fiscal_cfdi,
                        "pago_vinculado" => $pago_relacionado_id,
                        "observaciones_vinculacion" => $JwtAuth->encriptar($observaciones_vinculacion),
                      ));
                      /*-- 5. IMPUESTOS POR DOCUMENTO RELACIONADO (<pago20:ImpuestosDR>)
                      CREATE TABLE `cfdi_vinculacion_pagos` (
                        `id` int(10) primary key not null auto_increment,
                        `comprobante_fiscal` int(10) NOT NULL,
                        `pago_vinculado` int(10) NOT NULL,
                        `observaciones_vinculacion` text,
                        FOREIGN KEY (`comprobante_fiscal`) REFERENCES `cfdi_comprobantes_fiscales`(`id`) ON DELETE CASCADE,
                        FOREIGN KEY (`pago_vinculado`) REFERENCES `fnzs_pagos_pago`(`id`) ON DELETE CASCADE
                      ) ENGINE=InnoDB DEFAULT CHARSET=latin1 COLLATE=latin1_swedish_ci;*/
                    }
                  }
                }

                //if (!$insertCFDIVincBuy) {
                //  throw new \Exception("Error al guardar vinculación de comprobante fiscal a compra.");
                //}
                
                if (isset($xmlFile)) Storage::putFileAs("/public/root/" . $filepath,$xmlFile,$nombreFisicoXML);
                if (isset($pdfFile)) Storage::putFileAs("/public/root/" . $filepath, $pdfFile, $nombreFisicoPDF);
                if (isset($verifFile)) Storage::putFileAs("/public/root/" . $filepath, $verifFile, $nombreFisicoVerif);
                // 6. Si llegamos aquí, todo es correcto
                DB::commit();

                $dataMensaje = array(
                  'message' => 'CFDI de pagos registrado y vinculado exitosamente',
                  'code' => 200,
                  'status' => 'success',
                );
              } else {
                $dataMensaje = array(
                  'status' => 'error',
                  'code' => 422,
                  'message' => 'Esta compra no fue terminada debido a errores internos'
                );
              }

            } catch (\Exception $e) {
              // 7. Si algo falla, revertimos TODO en la BD
              DB::rollBack();
              Storage::disk('root')->deleteDirectory($filepath);
              $dataMensaje = array(
                'status' => 'error',
                'code' => 200,
                'message' => 'Error en el registro: ' . $e->getMessage(),
                'line' => $e->getLine()
              );
            }
          }
        } else {
          $dataMensaje = array(
            'status' => 'error',
            'code' => 200,
            'message' => $detalleErrores
          );
        }
        //$dataMensaje = array('status' => 'error','code' => 200,'message' => 'mensaje_error_main'.$receptFactura);
      } else {
        $mensaje_error_main = '';
        if (!$permisosCreacion) {$mensaje_error_main = 'No tiene permisos para registrar esta compra';}
        if (!$OKFechaContab) {$mensaje_error_main = 'Error en fecha de contabilización, verifique su información o comuniquese a soporte';}
        //if (!$validate_fecha_vencimiento) {$mensaje_error_main = 'Error en fecha de vencimiento, verifique su información o comuniquese a soporte';}
        //if (!$validate_total) {$mensaje_error_main = 'Error en total de su CFDI, verifique su información o comuniquese a soporte';}
        if (!$OKCfdiComprobante) {$mensaje_error_main = 'Error en nodo comprobante de su CFDI, verifique su información o comuniquese a soporte';}
        if (!$OKCfdiEmisor) {$mensaje_error_main = 'Error en nodo emisor de su CFDI, verifique su información o comuniquese a soporte';}
        if (!$OKCfdiReceptor) {$mensaje_error_main = 'Error en nodo receptor de su CFDI, verifique su información o comuniquese a soporte';}
        if (!$OKCfdiConceptos) {$mensaje_error_main = 'No se encontro listado de productos y/o servicios sobre esta compra, verifique su información o comuniquese a soporte';}
        if (!$OKCfdiImpuestosRetenidos) {$mensaje_error_main = 'Error en impuestos retenidos de su CFDI, verifique su información o comuniquese a soporte';}
        if (!$OKCfdiImpuestosTrasladados) {$mensaje_error_main = 'Error en impuestos trasladados de su CFDI, verifique su información o comuniquese a soporte';}
        if (!$OKCfdiComplemento) {$mensaje_error_main = 'Error en nodo complemento de su CFDI, verifique su información o comuniquese a soporte';}
        if (!$OKCfdiComplementoPagos) {$mensaje_error_main = 'Error en seleccion de compra a crédito o contado, verifique su información o comuniquese a soporte';}
        if (!$OKObservaciones) {$mensaje_error_main = 'No se encontro respuesta a recepcion de articulos antes o despues de pago sobre esta compra, verifique su información o comuniquese a soporte';}
        //if (!$validate_tipoLugarEntrega) {$mensaje_error_main = 'No se encontro respuesta a seleccion de lugar de entrega sobre esta compra, verifique su información o comuniquese a soporte';}
        if (!file_exists($request->file('documentoCFDIXml'))) {$mensaje_error_main = 'Debe cargar la factura en formato xml correspondiente a esta compra';}
        if (!file_exists($request->file('documentoCFDISATPdf'))) {$mensaje_error_main = 'Debe cargar el documento de verificación de comprobante fiscal degital correspondiente a esta compra';}
        $dataMensaje = array('status' => 'error','code' => 200,'message' => $mensaje_error_main);
      }
    }
    return response()->json($dataMensaje, $dataMensaje['code']);
  }
}