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
        'buy.folio_compra AS compra_folio',
        'buy.post_folio AS compra_post_folio',
        'orden.folio_ordenPago',
        'pay.token_pagos AS id_pago',
        'pay.folio_pagos',
      )
      ->get()
      ->keyBy('uuid');

      $coincidencias = [];
      
      // 3. Evaluar y comparar cada documento recibido contra la BD
      foreach ($documentosInput as $doc) {
        $uuid = $doc['id_documento'];
        $impSaldoAntXML = (float) $doc['imp_saldo_ant'];
        $impPagadoXML = (float) $doc['imp_pagado'];
        $impSaldoInsolutoXML = (float) $doc['imp_saldo_insoluto'];
        
        if ($listCFDI->has($uuid)) {
          $cfdi_rel = $listCFDI->get($uuid);
          $saldoSistema = (float) $cfdi_rel->cfdi_total;
          
          // Margen de tolerancia por redondeo de centavos
          $saldoCoincide = abs($saldoSistema - $impSaldoAntXML) <= 0.05;
          $folio_compra = "COMP-".$JwtAuth->generarFolio($cfdi_rel->compra_folio).(!is_null($cfdi_rel->compra_post_folio) ? '-'.$cfdi_rel->compra_post_folio : '');
          $folio_orden_pago = "ORDP-".$JwtAuth->generarFolio($cfdi_rel->folio_ordenPago);
          $pago_folio = "PAGO-".$JwtAuth->generarFolio($cfdi_rel->folio_pagos);

          $coincidencias[] = [
            'encontrado'          => true,
            'id_documento'        => $uuid,
            'cfdi_id'             => $cfdi_rel->cfdi_id,
            'cfdi_serie'          => $cfdi_rel->cfdi_serie,
            'cfdi_folio'          => $cfdi_rel->cfdi_folio,
            'cfdi_moneda'         => $cfdi_rel->cfdi_moneda,
            'saldo_sistema'       => $saldoSistema,
            'imp_saldo_ant_xml'   => $impSaldoAntXML,
            'imp_pagado_xml'      => $impPagadoXML,
            'imp_saldo_insoluto'  => $impSaldoInsolutoXML,
            'saldo_coincide'      => $saldoCoincide,
            'estatus'             => $saldoCoincide ? 'valido' : 'advertencia_saldo',
            'folio_compra'        => $folio_compra,
            'folio_orden_pago'    => $folio_orden_pago,
            'id_pago'             => $cfdi_rel->id_pago,
            'folio_pagos'         => $pago_folio,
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

  private function registrarCompraValidaConceptos($cfdi_conceptos,$moneda_decimales,$JwtAuth){
    $detalleErrores = "";
    foreach ($cfdi_conceptos as $vDet) {
      $tokenArticulo = $vDet['articulo_homologado_token'];
      $identificador = $vDet['articulo_homologado_identificador'];
      $concepto = $vDet['Descripcion'];
      $precioUnitario = $vDet['ValorUnitario'];
      $cantidad = $vDet['Cantidad'];
      //return response()->json(['status' => 'error','code' => 200,'message' => $cantidad]);
      $descuentoXUni = $vDet['Descuento'];
      $iva = $vDet['articulo_homologado_iva'];
      $retenciones = $vDet['retenciones'];
      $traslados = $vDet['traslados'];
      $usoArticulo = $vDet['articulo_homologado_uso'];
      $efectoFiscalArticulo = $vDet['articulo_homologado_efecto_fiscal'];
      $activoFijo = $vDet['articulo_homologado_activoFijo'];
      $activoIntangible = $vDet['articulo_homologado_activoDiferido'];
      $prorratea = $vDet['articulo_homologado_prorratea'];

      $importe = $JwtAuth->rellenaImportesCompras($vDet['Importe']);
      $validateActivos = false;
      $validatePeriodicidad = false;
      $validateDescuentos = false;
      $validateDecimalesMoneda = false;
      $validateForImpuRetenciones = false;
      $validateForImpuTraslados = false;

      $vItem_tokenArticulo = isset($tokenArticulo) && !empty($tokenArticulo);
      $vItem_identificador = isset($identificador) && !empty($identificador) && preg_match($JwtAuth->filtroAlfaNumerico(), $identificador);//$JwtAuth->filtroFecha()
      $vItem_precioUnitario = isset($precioUnitario) && !empty($precioUnitario) && preg_match($JwtAuth->filtroCostoPrecio(), $precioUnitario);
      $vItem_cantidad = isset($cantidad) && !empty($cantidad) && preg_match($JwtAuth->filtroCostoPrecio(), $cantidad);
      //&& isset($iva) && !empty($iva) && preg_match($patrónNumCosto,$iva)
      $vItem_usoArticulo = isset($usoArticulo) && !empty($usoArticulo) && preg_match($JwtAuth->filtroAlfaNumerico(), $usoArticulo);
      $vItem_efectoFiscalArticulo = isset($efectoFiscalArticulo) && !empty($efectoFiscalArticulo) && preg_match($JwtAuth->filtroAlfaNumerico(), $efectoFiscalArticulo);
      //$vItem_periodicidadPc = isset($periodicidadPc) && !empty($periodicidadPc) && preg_match($JwtAuth->filtroAlfaNumerico(), $periodicidadPc);
      $vItem_importe = isset($importe) && !empty($importe) && preg_match($JwtAuth->filtroCostoPrecio(), $importe);

      if ($vItem_tokenArticulo && $vItem_identificador && $vItem_precioUnitario && $vItem_cantidad && $vItem_usoArticulo /*&& $vItem_periodicidadPc*/ && $vItem_importe) {
        if (isset($descuentoXUni) && !empty($descuentoXUni)) {
          if ($descuentoXUni != '---') {
            if (preg_match($JwtAuth->filtroCostoPrecio(), $descuentoXUni)) {
              $strPosdescuentoXUni = strpos($descuentoXUni, '.');
              if ($strPosdescuentoXUni !== FALSE) {
                $expdescuentoXUni = explode('.', $descuentoXUni);
                if ($moneda_decimales == strlen($expdescuentoXUni[1])) {
                  $validateDescuentos = true;
                } else {
                  $validateDescuentos = false;
                  $detalleErrores = 'La cantidad de decimales del descuento no coincide con los decimales que soporta la moneda seleccionada';
                }
              } else {
                $validateDescuentos = false;
                $detalleErrores = 'La cantidad de decimales se encuentra precio unitario, descuento, importe no coincide con los decimales que soporta la moneda seleccionada';
              }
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

        if ($moneda_decimales != 0) {
          $strPosPrecioUnit = strpos($precioUnitario, '.');
          $strPosimporte = strpos($importe, '.');

          if ($strPosPrecioUnit !== FALSE && $strPosimporte !== FALSE) {
            $expUnitPrecio = explode('.', $precioUnitario);
            $expimporte = explode('.', $importe);

            if ((strlen($expUnitPrecio[1]) == 6 || strlen($expUnitPrecio[1]) == $moneda_decimales) &&
              (strlen($expimporte[1]) == 6 || strlen($expimporte[1]) == $moneda_decimales)
            ) {
              $validateDecimalesMoneda = true;
            } else {
              $validateDecimalesMoneda = false;
              $detalleErrores = 'La cantidad de decimales se encuentra precio unitario, descuento, importeno coincide con los decimales que soporta la moneda seleccionada';
            }
          } else {
            $validateDecimalesMoneda = false;
            $detalleErrores = 'La cantidad de decimales se encuentra precio unitario, descuento, importe no coincide con los decimales que soporta la moneda seleccionada';
          }
        }

        if ($moneda_decimales == 0) {
          $strPosPrecioUnit = strpos($precioUnitario, '.');
          $strPosimporte = strpos($importe, '.');
          if ($strPosPrecioUnit !== FALSE && $strPosimporte !== FALSE) {
            $validateDecimalesMoneda = false;
            $detalleErrores = 'El precio unitario del producto/servicio no tiene decimales';
          } else {
            $validateDecimalesMoneda = true;
          }
        }

        if ($usoArticulo == 'activo_fijo') {
          if (isset($activoFijo) && !empty($activoFijo) && preg_match($JwtAuth->filtroAlfaNumerico(), $activoFijo)) {
            $validateActivos = true;
          } else {
            $validateActivos = false;
            $detalleErrores = 'El activo del producto/servicio '.$concepto.' es invalido o inexistente';
            break;
          }
        } else if ($usoArticulo == 'activo_diferido') {
          if (isset($activoIntangible) && !empty($activoIntangible) && preg_match($JwtAuth->filtroAlfaNumerico(), $activoIntangible)) {
            $validateActivos = true;
          } else {
            $validateActivos = false;
            $detalleErrores = 'El descuento del producto/servicio '.$concepto.' es invalido o inexistente';
            break;
          }
        } else {
          $validateActivos = true;
        }

        if (count($retenciones) != 0) {
          $countValidateRetencionesConcept = 0;
          for ($t = 0; $t < count($retenciones); $t++) {
            $base = $JwtAuth->rellenaImportesCompras($retenciones[$t]["Base"]);
            $explodeBase = explode('.', $base);
            $impuesto = $retenciones[$t]["Impuesto"];
            $tipoFactor = $retenciones[$t]["TipoFactor"];
            $TasaOCuota = $retenciones[$t]["TasaOCuota"] ?? null;
            $importe = $JwtAuth->rellenaImportesCompras($retenciones[$t]["Importe"]);
            $importe = $retenciones[$t]["TipoFactor"] != "Exento" || (isset($retenciones[$t]["Importe"]) && $retenciones[$t]["Importe"] != 0) ? $JwtAuth->rellenaImportesCompras($retenciones[$t]["Importe"]) : "0.00";
            //return response()->json(['message' => $retenciones[$t]["Importe"],'codigo' => 200,'status' => 'error']);
            $explodeImporte = explode('.', $importe);

            $OKRetImpuesto = isset($impuesto) && !empty($impuesto) && strlen($impuesto) == 3;
            $OKRetTipoFactor = isset($tipoFactor) && !empty($tipoFactor);
            $OKRetTasaOCuota = ($tipoFactor === "Exento") ? true : (isset($TasaOCuota) && !empty($TasaOCuota));
            $OKRetImporte = isset($importe) && !empty($importe) && (strlen($explodeImporte[1]) == 6 || strlen($explodeImporte[1]) == $moneda_decimales);
            if ($OKRetImpuesto && $OKRetTipoFactor && $OKRetTasaOCuota && $OKRetImporte) {
              if (isset($base)) {
                if (!empty($base) && (strlen($explodeBase[1]) == 6 || strlen($explodeBase[1]) == $moneda_decimales)) {
                  ++$countValidateRetencionesConcept;
                } else {
                  $detalleErrores = 'Base de retención del producto/servicio '.$concepto.' no existe, esta vacio o sus decimales no son iguales a loa que permite la moneda establecida';
                  break;
                }
              } else {
                ++$countValidateRetencionesConcept;
              }
              //return response()->json(['message' => $base,'codigo' => 200,'status' => 'error']);
            } else {
              if (!$OKRetImpuesto) {
                $detalleErrores = 'Impuesto de retención del producto/servicio '.$concepto.' no existe, esta vacio o sobrepasa el limite de caracteres permitidos (max. 3)';
                break;
              }
              if (!$OKRetTipoFactor) {
                $detalleErrores = 'TipoFactor de retención del producto/servicio '.$concepto.' no existe o esta vacio';
                break;
              }
              if (!$OKRetTasaOCuota) {
                $detalleErrores = 'TasaOCuota de retención del producto/servicio '.$concepto.' no existe o esta vacio';
                break;
              }
              if (!$OKRetImporte) {
                $detalleErrores = 'Importe de retención del producto/servicio '.$concepto.' no existe, esta vacio o sus decimales no son iguales a loa que permite la moneda establecida';
                break;
              }
            }
          }

          if ($countValidateRetencionesConcept == count($retenciones)) {
            $validateForImpuRetenciones = true;
          }
        } else {
          $validateForImpuRetenciones = true;
        }

        if (count($traslados) != 0) {
          $countValidateTrasladosConcept = 0;
          for ($t = 0; $t < count($traslados); $t++) {
            $base = $JwtAuth->rellenaImportesCompras($traslados[$t]["Base"]);
            $explodeBase = explode('.', $base);
            $impuesto = $traslados[$t]["Impuesto"];
            //return response()->json(['message' => $impuesto,'codigo' => 200,'status' => 'error']);
            $tipoFactor = $traslados[$t]["TipoFactor"];
            $TasaOCuota = $traslados[$t]["TasaOCuota"] ?? null;
            $importe = $traslados[$t]["TipoFactor"] != "Exento" || (isset($traslados[$t]["Importe"]) && $traslados[$t]["Importe"] != 0) ? $JwtAuth->rellenaImportesCompras($traslados[$t]["Importe"]) : "0.00";
            $explodeImporte = explode('.', $importe);

            $OKTrasImpuesto = isset($impuesto) && !empty($impuesto) && strlen($impuesto) == 3;
            $OKTrasTipoFactor = isset($tipoFactor) && !empty($tipoFactor);
            $OKTrasTasaOCuota = ($tipoFactor === "Exento") ? true : (isset($TasaOCuota) && !empty($TasaOCuota));
            $OKTrasImporte = isset($importe) && !empty($importe) && (strlen($explodeImporte[1]) == 6 || strlen($explodeImporte[1]) == $moneda_decimales);
            if ($OKTrasImpuesto && $OKTrasTipoFactor && $OKTrasTasaOCuota && $OKTrasImporte) {
              if (isset($base)) {
                //return response()->json(['message' => strlen($explodeBase[1]).' == '.$moneda_decimales,'codigo' => 200,'status' => 'error']);
                if (!empty($base) && (strlen($explodeBase[1]) == 6 || strlen($explodeBase[1]) == $moneda_decimales)) {
                  ++$countValidateTrasladosConcept;
                } else {
                  $detalleErrores = 'Base de traslado del producto/servicio '.$concepto.' no existe, esta vacio o sus decimales no son iguales a loa que permite la moneda establecida';
                  break;
                }
              } else {
                ++$countValidateTrasladosConcept;
              }
            } else {
              if (!$OKTrasImpuesto) {
                $detalleErrores = 'Impuesto de traslado del producto/servicio '.$concepto.' no existe, esta vacio o sobrepasa el limite de caracteres permitidos (max. 3)';
                break;
              }
              if (!$OKTrasTipoFactor) {
                $detalleErrores = 'TipoFactor de traslado del producto/servicio '.$concepto.' no existe o esta vacio';
                break;
              }
              if (!$OKTrasTasaOCuota) {
                $detalleErrores = 'TasaOCuota de traslado del producto/servicio '.$concepto.' no existe o esta vacio';
                break;
              }
              if (!$OKTrasImporte) {
                $detalleErrores = 'Importe de traslado del producto/servicio '.$concepto.' no existe, esta vacio o sus decimales no son iguales a loa que permite la moneda establecida (' . $moneda_decimales . ')';
                break;
              }
            }
          }
          if ($countValidateTrasladosConcept == count($traslados)) {
            $validateForImpuTraslados = true;
          }
        } else {
          $validateForImpuTraslados = true;
        }
      } else {
        if (!$vItem_tokenArticulo) {$detalleErrores = 'producto/servicio '.$concepto.' invalidado';}
        if (!$vItem_identificador) {$detalleErrores = 'identificador del producto/servicio '.$concepto.' es incorrecto o inexistente';}
        if (!$vItem_precioUnitario) {$detalleErrores = 'El precio unitario del producto/servicio '.$concepto.' es invalido o inexistente';}
        if (!$vItem_cantidad) {$detalleErrores = 'La cantidad del producto/servicio '.$concepto.' es invalida o inexistente';}
        if (!$vItem_usoArticulo) {$detalleErrores = 'El uso del producto/servicio '.$concepto.' es invalido o inexistente';}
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
      //'fecha_contabilizacion' => 'required|string',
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
      $moneda_decimales = 0;
      //$fecha_contabilizacion = $request->input('fecha_contabilizacion');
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

      //$validate_fecha_contabilizacion = isset($fecha_contabilizacion) && !empty($fecha_contabilizacion) && preg_match($JwtAuth->filtroFecha(),$fecha_contabilizacion);
      //$validate_fecha_vencimiento = isset($fecha_vencimiento) && !empty($fecha_vencimiento) && preg_match($JwtAuth->filtroFecha(),$fecha_vencimiento);
      //$validate_total = isset($total) && !empty($total);
      $OKCfdiComprobante = isset($cfdi_comprobante) && !empty($cfdi_comprobante) && is_array($cfdi_comprobante);
      $OKCfdiEmisor = isset($cfdi_emisor) && !empty($cfdi_emisor) && is_array($cfdi_emisor);
      $OKCfdiReceptor = isset($cfdi_receptor) && !empty($cfdi_receptor) && is_array($cfdi_receptor);
      $OKCfdiConceptos = isset($cfdi_conceptos) && !empty($cfdi_conceptos) && is_array($cfdi_conceptos);
      $OKCfdiImpuestosRetenidos = isset($cfdi_impuestos_retenidos) && is_array($cfdi_impuestos_retenidos);
      $OKCfdiImpuestosTrasladados = isset($cfdi_impuestos_trasladados) && is_array($cfdi_impuestos_trasladados);
      $OKCfdiComplemento = isset($cfdi_complemento) && !empty($cfdi_complemento) && is_array($cfdi_complemento);
      $OKCfdiComplementoPagos = isset($cfdi_complemento_pagos) && !empty($cfdi_complemento_pagos) && is_array($cfdi_complemento_pagos);
      $OKObservaciones = isset($observaciones_vinculacion) && !empty($observaciones_vinculacion) && preg_match($JwtAuth->filtroAlfaNumerico(),$observaciones_vinculacion);
      
      if ($permisosCreacion && $OKCfdiComprobante && $OKCfdiEmisor && $OKCfdiReceptor && $OKCfdiConceptos && $OKCfdiImpuestosRetenidos && $OKCfdiImpuestosTrasladados && $OKCfdiComplemento && $OKCfdiComplementoPagos && $OKObservaciones) {
          // && file_exists($request->file('imagenEvidenciaXMl')) && file_exists($request->file('imagenEvidenciaVerificacion'))

        $moneda_decimales = $JwtAuth->getMonedaAPI($cfdi_comprobante['moneda'] ?? 'MXN') || 2;

        $detalleErrores = $this->registrarCompraValidaConceptos($cfdi_conceptos,$moneda_decimales,$JwtAuth);
        //return response()->json(['status' => 'error','code' => 200,'message' => $detalleErrores.$cfdi_comprobante['moneda']]);
        
        if ($detalleErrores == "") {
          $queryEmp = DB::select("SELECT emp.id,emp.zona_horaria,emp.root_tkn,users.id AS userr,users.jerarquia_main FROM main_empresas AS emp JOIN main_empresa_usuario AS empuser JOIN teci_usuarios_catalogo AS users 
          WHERE emp.empresa_token = ? AND emp.id = empuser.empresa AND empuser.usuario = users.id AND users.usuario_token = ?", [$empresa, $usuario]);

          foreach ($queryEmp as $vEmp) {
            $folioSistema = DB::select("SELECT fold.folder+1 AS folio,post_folder FROM sos_last_folders AS fold JOIN main_empresas AS emp JOIN main_empresa_usuario AS empuser JOIN teci_usuarios_catalogo AS users 
              WHERE fold.egr_compras = TRUE AND fold.empresa = emp.id AND emp.empresa_token = ? AND emp.id = empuser.empresa AND empuser.usuario = users.id AND users.usuario_token = ?",[$empresa, $usuario]);

            $post_folio_db = DB::select("SELECT post_folio FROM eegr_compras WHERE id = (SELECT Max(catbuy.id) FROM eegr_compras AS catbuy JOIN main_empresas AS emp JOIN main_empresa_usuario AS empuser JOIN teci_usuarios_catalogo AS users
              WHERE catbuy.comprador = emp.id AND emp.empresa_token = ? AND emp.id = empuser.empresa AND empuser.usuario = users.id AND users.usuario_token = ?)",[$empresa, $usuario]);

            $folio_nuevo = count($folioSistema) != 1 || $folioSistema[0]->folio == 1000000000 ? 1 : $folioSistema[0]->folio;
            $post_folio = count($folioSistema) != 1 || (count($folioSistema) == 1 && $folioSistema[0]->folio != 1000000000) ? NULL : $JwtAuth->generarPostFolio($post_folio_db[0]->post_folio);
            $folio_buy = 'COMP-'.$JwtAuth->generarFolio($folio_nuevo).($post_folio != NULL ? '-'.$post_folio:'');
            //return response()->json(['message' => $folio_buy,'codigo' => 200,'status' => 'error']);
            $nombreRecePago = '';
            
            DB::beginTransaction();
            try {
              $fechaSistema = time();

              //if ($request->hasFile('imagenEvidenciaXMl') && $request->file('imagenEvidenciaXMl')->isValid()) {
              //  $xmlFile = $request->file('imagenEvidenciaXMl');
              //  $nombreFisicoXML = $fechaSistema . "-" . $folio_buy . "_" . str_replace([' ', '#'], '_', $xmlFile->getClientOriginalName());
              //  $compras->facturaXml = $JwtAuth->encriptar($nombreFisicoXML);
              //}

              ////Storage::putFileAs("/public/root/" . $filepath,$request->file('imagenEvidenciaPdf'),$request->file('imagenEvidenciaPdf')->getClientOriginalName()); 
              //if ($request->hasFile('imagenEvidenciaPdf') && $request->file('imagenEvidenciaPdf')->isValid()) {
              //  $pdfFile = $request->file('imagenEvidenciaPdf');
              //  $nombreFisicoPDF = $fechaSistema . "-" . $folio_buy . "_" . str_replace([' ', '#'], '_', $pdfFile->getClientOriginalName());
              //  $compras->facturaPdf = $JwtAuth->encriptar($nombreFisicoPDF);
              //}

              ////Storage::putFileAs("/public/root/" . $filepath,$request->file('imagenEvidenciaVerificacion'),$request->file('imagenEvidenciaVerificacion')->getClientOriginalName()) : NULL;
              //if ($request->hasFile('imagenEvidenciaVerificacion') && $request->file('imagenEvidenciaVerificacion')->isValid()) {
              //  $verifFile = $request->file('imagenEvidenciaVerificacion');
              //  $nombreFisicoVerif = $fechaSistema . "-" . $folio_buy . "_" . str_replace([' ', '#'], '_', $verifFile->getClientOriginalName());
              //  $compras->evidenciaSAT = $JwtAuth->encriptar($nombreFisicoVerif);
              //}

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

              $jerarquiaMain = $vEmp->jerarquia_main ?? null;
              $userAutorizado = $this->userConfigService->puedeAutorizar($jerarquiaMain);
              
              $user_jerarquia = $userAutorizado ? $vEmp->userr : NULL;
              $status_autorizacion = $userAutorizado ? TRUE : FALSE;
              
              if ($status_autorizacion) {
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
                  "cfdi_complementoSelloSAT" => $cfdi_complementoSelloSAT
                ]);

                if (!$id_comprobante_fiscal_cfdi) {
                  throw new \Exception("Error al guardar comprobante fiscal.");
                }
                
                //$obtenCompra = $compras->id;
                //$filepath = $vEmp->root_tkn . "/0002-cpp/compras/compras/$nombreDocs/";
                //if (!file_exists(storage_path("/root/" . $filepath))) {
                //  Storage::disk('root')->makeDirectory($filepath, 0777, true, true);
                //}

                if ($cfdi_complemento_pagos) {
                  $cfdi_emisor_nombre = $cfdi_emisor['nombre_del_emisor'] ?? '---';
                  $total_retenciones_iva = '';
                  $total_retenciones_isr = '';
                  $total_retenciones_ieps = '';
                  $total_traslados_base_iva16 = '';
                  $total_traslados_impuesto_iva16 = '';
                  $total_traslados_base_iva8 = '';
                  $total_traslados_impuesto_iva8 = '';
                  $total_traslados_base_iva0 = '';
                  $total_traslados_impuesto_iva0 = '';
                  $total_traslados_base_iva_exento = '';
                  $monto_total_pagos = '';

                  foreach ($cfdi_complemento_pagos['Totales'] as $cpagTotales) {
                    $total_retenciones_iva = $cpagTotales['TotalRetencionesIVA'];
                    $total_retenciones_isr = $cpagTotales['TotalRetencionesISR'];
                    $total_retenciones_ieps = $cpagTotales['TotalRetencionesIEPS'];
                    $total_traslados_base_iva16 = $cpagTotales['TotalTrasladosBaseIVA16'];
                    $total_traslados_impuesto_iva16 = $cpagTotales['TotalTrasladosImpuestoIVA16'];
                    $total_traslados_base_iva8 = $cpagTotales['TotalTrasladosBaseIVA8'];
                    $total_traslados_impuesto_iva8 = $cpagTotales['TotalTrasladosImpuestoIVA8'];
                    $total_traslados_base_iva0 = $cpagTotales['TotalTrasladosBaseIVA0'];
                    $total_traslados_impuesto_iva0 = $cpagTotales['TotalTrasladosImpuestoIVA0'];
                    $total_traslados_base_iva_exento = $cpagTotales['TotalTrasladosBaseIVAExento'];
                    $monto_total_pagos = $cpagTotales['MontoTotalPagos'];
                  }

                  $carta_porte_token = Str::uuid()->toString();
                  $complem_pago_main = DB::table('cfdi_complem_pago_main')
                  ->insertGetId([
                    //"carta_porte_token" => $carta_porte_token,
                    "comprobante_fiscal" => $carta_porte_token,
                    "version" => $id_comprobante_fiscal_cfdi,
                    "total_retenciones_iva" => $total_retenciones_iva,
                    "total_retenciones_isr" => $total_retenciones_isr,
                    "total_retenciones_ieps" => $total_retenciones_ieps,
                    "total_traslados_base_iva16" => $total_traslados_base_iva16,
                    "total_traslados_impuesto_iva16" => $total_traslados_impuesto_iva16,
                    "total_traslados_base_iva8" => $total_traslados_base_iva8,
                    "total_traslados_impuesto_iva8" => $total_traslados_impuesto_iva8,
                    "total_traslados_base_iva0" => $total_traslados_base_iva0,
                    "total_traslados_impuesto_iva0" => $total_traslados_impuesto_iva0,
                    "total_traslados_base_iva_exento" => $total_traslados_base_iva_exento,
                    "monto_total_pagos" => $monto_total_pagos,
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
                      $pago_relacionado_id = $cpagDoctoRel['Concepto'];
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
                        DB::table('cfdi_complem_pago_doctos_relacionados')//cfdi__estructura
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
                        DB::table('cfdi_complem_pago_doctos_relacionados')//cfdi__estructura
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
                
                //if (isset($xmlFile)) Storage::putFileAs("/public/root/" . $filepath,$xmlFile,$nombreFisicoXML);
                //if (isset($pdfFile)) Storage::putFileAs("/public/root/" . $filepath, $pdfFile, $nombreFisicoPDF);
                //if (isset($verifFile)) Storage::putFileAs("/public/root/" . $filepath, $verifFile, $nombreFisicoVerif);
                // 6. Si llegamos aquí, todo es correcto
                DB::commit();

                $dataMensaje = array(
                  'message' => 'Compra registrada y autorizada con el folio '.$folio_buy,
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
              // Opcional: Borrar carpetas físicas creadas en este intento
              // Storage::disk('root')->deleteDirectory($filepath);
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
        //if (!$validate_fecha_contabilizacion) {$mensaje_error_main = 'Error en fecha de contabilización, verifique su información o comuniquese a soporte';}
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
        if (!file_exists($request->file('imagenEvidenciaXMl'))) {$mensaje_error_main = 'Debe cargar la factura en formato xml correspondiente a esta compra';}
        if (!file_exists($request->file('imagenEvidenciaVerificacion'))) {$mensaje_error_main = 'Debe cargar el documento de verificación de comprobante fiscal degital correspondiente a esta compra';}
        $dataMensaje = array('status' => 'error','code' => 200,'message' => $mensaje_error_main);
      }
    }
    return response()->json($dataMensaje, $dataMensaje['code']);
  }
}