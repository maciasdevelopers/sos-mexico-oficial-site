<?php

namespace App\Http\Controllers;

use Illuminate\Http\Request;
use Illuminate\Support\Str;
use Illuminate\Support\Facades\Storage;
use Illuminate\Support\Facades\DB;
use App\Models\ComprasModelo;
use App\Models\OrdenPagoModelo;
use App\Models\ActivosFijosModelo;
use App\Models\ActivosIntangiblesModelo;
use App\Models\RecepcionCompraModelo;
use App\Models\RechazoCompraModelo;
use App\Models\DevengacionCompraModelo;
use App\Models\OrdenRecepcionModelo;
use App\Services\UserConfigService;
use App\Services\ConfigServiceEgresos;

class EGRE_ComprasDescuentosController extends Controller{
  protected $userConfigService;
  protected $configServiceEgresos;
  
  public function __construct(UserConfigService $userConfigService,ConfigServiceEgresos $configServiceEgresos) {
    $this->userConfigService = $userConfigService;
    $this->configServiceEgresos = $configServiceEgresos;
  }

  //registro de solicitud de descuento
  private function registrarCompraValidaConceptos($cfdi_conceptos,$moneda_decimales,$JwtAuth){
    $detalleErrores = "";
    foreach ($cfdi_conceptos as $vDet) {
      //return response()->json(['status' => 'error','code' => 200,'message' => $cantidad]);
      $tokenPartida = $vDet['partida_homologada_token'];
      $concepto = $vDet['Descripcion'];
      $precioUnitario = $vDet['ValorUnitario'];
      $cantidad = $vDet['Cantidad'];
      $descuentoXUni = $vDet['Descuento'];
      $retenciones = $vDet['retenciones'];
      $traslados = $vDet['traslados'];
      $importe = $JwtAuth->rellenaImportesCompras($vDet['Importe']);
      
      $validateDescuentos = false;
      $validateDecimalesMoneda = false;
      $validateForImpuRetenciones = false;
      $validateForImpuTraslados = false;

      $vItem_tokenPartida = isset($tokenPartida) && !empty($tokenPartida);
      $vItem_precioUnitario = isset($precioUnitario) && !empty($precioUnitario) && preg_match($JwtAuth->filtroCostoPrecio(), $precioUnitario);
      $vItem_cantidad = isset($cantidad) && !empty($cantidad) && preg_match($JwtAuth->filtroCostoPrecio(), $cantidad);
      $vItem_importe = isset($importe) && !empty($importe) && preg_match($JwtAuth->filtroCostoPrecio(), $importe);

      if ($vItem_tokenPartida && $vItem_precioUnitario && $vItem_cantidad && $vItem_importe) {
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
        if (!$vItem_tokenPartida) {$detalleErrores = 'producto/servicio '.$concepto.' invalidado';}
        if (!$vItem_precioUnitario) {$detalleErrores = 'El precio unitario del producto/servicio '.$concepto.' es invalido o inexistente';}
        if (!$vItem_cantidad) {$detalleErrores = 'La cantidad del producto/servicio '.$concepto.' es invalida o inexistente';}
        if (!$vItem_importe) {$detalleErrores = 'El importe del producto/servicio '.$concepto.' es invalido o inexistente';}
        break;
      }
    }
    return $detalleErrores;
  }

  private function registraArticuloDescuento($solicitud_descuento,$detDesc,$emp_id,$cfdi_moneda,$cfdi_tipo_de_cambio,$uuid_cfdi_art,$JwtAuth){
    $partida_homologada = $detDesc['partida_homologada_token'];
    $partida_homologada_info = $detDesc['partida_homologada_info'];
    $compra_homologada = $detDesc['compra_homologada_token'];
    $concepto = $detDesc['Descripcion'];
    $precioUnitario = $detDesc['ValorUnitario'];
    $cantidad = $detDesc['Cantidad'];
    $unidad_medida = $detDesc['Unidad'];
    $descuentoXUni = $detDesc['Descuento'];
    $total_descuento = $descuentoXUni != '' && $descuentoXUni != '---' && $descuentoXUni != '0.00' ? $descuentoXUni : '0.00';
    $retenciones = $detDesc['retenciones'];
    $traslados = $detDesc['traslados'];
    $importe = $detDesc['Importe'];

    // 3. Obtención de IDs reales
    $idBuy = DB::table("eegr_compras")->where("token_compras", $compra_homologada)->value("id");
    $detBuy = DB::table("eegr_compras_detalle")->where("token_detcompra", $partida_homologada)->first();
  
    $tokenDescuentoDesglose = Str::uuid()->toString();
    $total_retenciones = collect($retenciones)->sum(function($r) { return ($r['TipoFactor'] != 'Exento') ? ($r['Importe'] ?? 0) : 0; });
    $total_traslados = collect($traslados)->sum(function($t) { return ($t['TipoFactor'] != 'Exento') ? ($t['Importe'] ?? 0) : 0; });
  
    $id_descu_desglose = DB::table('eegr_compras_solicitud_descuento_desglose')
    ->insertGetId([
      'token_descuento_desglose'          => $tokenDescuentoDesglose,
      'solicitud_descuento_relacionada'   => $solicitud_descuento,
      'compra_relacionada'                => $idBuy,
      'detalle_compra_relacionada'        => $detBuy->id,
      'concepto_cfdi'                     => $JwtAuth->encriptar($concepto),
      'uuid_cfdi_art'                     => $uuid_cfdi_art,
      'producto'                          => $detBuy->producto,
      'servicio'                          => $detBuy->servicio,
      'moneda_descuento'                  => $cfdi_moneda,
      'tipo_de_cambio_descuento'          => $cfdi_tipo_de_cambio,
      'precio_unitario'                   => $precioUnitario,
      'cantidad'                          => $cantidad,
      'unidad_medida'                     => $unidad_medida,
      'descuento'                         => $total_descuento,
      'retenciones_total'                 => $total_retenciones,
      'traslados_total'                   => $total_traslados,
      'empresa'                           => $emp_id
    ]);
    
    if (!$id_descu_desglose) {
      throw new \Exception("No se pudo generar el registro de detalle para: " . $detDesc['Descripcion']);
    }

    $this->procesarImpuestos($idBuy,$detBuy,$solicitud_descuento,$id_descu_desglose, $retenciones ?? [], 'rete');
    $this->procesarImpuestos($idBuy,$detBuy,$solicitud_descuento,$id_descu_desglose, $traslados ?? [], 'tras');
    
    return $id_descu_desglose;
  }

  private function procesarImpuestos($idBuy,$detBuy,$soliDescuento,$idDetalle, $impuestos, $tipo) {
    if (empty($impuestos)) return;
    $dataToInsert = [];
    foreach ($impuestos as $imp) {
      $impRelacionado = DB::table("eegr_compras_detalle_impuestos")->where([
        "detalle_compra" => $detBuy->id,
        "retencion_traslado" => $tipo
      ])
      ->first();
      $idDetImpuesto = null;
      $idHomonimo = null;

      if ($impRelacionado) {
        $idDetImpuesto = $impRelacionado->id;
        $idHomonimo = $impRelacionado->impuesto_relacionado;
      }

      // 2. Preparar el array para inserción masiva (Bulk Insert)
      $dataToInsert[] = [
        "token_imp_descuento"              => Str::uuid()->toString(),
        "solicitud_descuento_relacionada"  => $soliDescuento, 
        "desglose_descuento_relacionada"   => $idDetalle, // 'rete' o 'tras'
        "compra_relacionada"               => $idBuy,
        "detalle_compra_relacionada"       => $detBuy->id,
        "impuesto_compra_relacionado"      => $idDetImpuesto,
        "retencion_traslado"               => $tipo,

        "base"                             => $imp["Base"] ?? 0.00,
        "impuesto"                         => $imp["Impuesto"] ?? '000',
        "tipo_factor"                      => $imp["TipoFactor"] ?? null,
        "tasa_cuota"                       => $imp["TasaOCuota"] ?? null,
        "importe"                          => $imp["Importe"] ?? 0.00,
        "impuesto_relacionado"             => $idHomonimo,
        //"created_at"           => now() // Recomendado si usas timestamps
      ];
    }

    // 3. Inserción masiva: Una sola ejecución de SQL para todos los impuestos
    if (!empty($dataToInsert)) {
      $inserted = DB::table('eegr_compras_solicitud_descuento_impuestos')->insert($dataToInsert);

      if (!$inserted) {
        throw new \Exception("Error crítico al registrar el bloque de impuestos de tipo: " . $tipo);
      }
    }
  }

  private function registraArticuloCFDIDescuento($solicitud_descuento,$detBuy,$comprobante_fiscal_reg,$emp_id){
    $retenciones = $detBuy['retenciones'];
    $traslados = $detBuy['traslados'];
    
    $uuid_cfdi_detalle = Str::uuid()->toString();
    $insertDetCFDICompra = DB::table('cfdi_comprobantes_conceptos')
    ->insert(array(
      "uuid_cfdi_detalle" => $uuid_cfdi_detalle,
      "comprobante_fiscal" => $comprobante_fiscal_reg,
      "NoIdentificacion" => $detBuy['NoIdentificacion'],
      "ObjetoImp" => $detBuy['ObjetoImp'],
      "ClaveProdServ" => $detBuy['ClaveProdServ'],
      "Cantidad" => $detBuy['Cantidad'],
      "ClaveUnidad" => $detBuy['ClaveUnidad'],
      "Unidad" => $detBuy['Unidad'],
      "Descripcion" => $detBuy['Descripcion'],
      "ValorUnitario" => $detBuy['ValorUnitario'],
      "Descuento" => $detBuy['Descuento'],
      "Importe" => $detBuy['Importe'],
      "TotalRetenciones" => $detBuy['TotalRetenciones'],
      "TotalTraslados" => $detBuy['TotalTraslados'],
      "Subtotal" => $detBuy['Subtotal'],
      "empresa" => $emp_id
    ));

    if (!$insertDetCFDICompra) {
      throw new \Exception("No se pudo generar el registro de detalle de CFDI para: " . $detBuy['Descripcion']);
    }

    $this->insertarImpuestosCFDI($uuid_cfdi_detalle, $solicitud_descuento, $detBuy['retenciones'] ?? [], 'rete');
    $this->insertarImpuestosCFDI($uuid_cfdi_detalle, $solicitud_descuento, $detBuy['traslados'] ?? [], 'tras');

    return $uuid_cfdi_detalle;
  }

  private function insertarImpuestosCFDI($uuidDetalle, $numCompra, $impuestos, $tipo) {
    if (empty($impuestos)) return;
    $dataImpCFDIToInsert = [];
    foreach ($impuestos as $imp) {
      $dataImpCFDIToInsert[] = [
        'uuid_buydet_impuestos' => Str::uuid()->toString(),
        'solicitud_descuento'   => $numCompra,  
        'uuid_cfdi_detalle'     => $uuidDetalle,
        'retencion_traslado'    => $tipo,
        'base'                  => $imp["Base"] ?? 0.00,
        'impuesto'              => $imp["Impuesto"] ?? '000',
        'tipoFactor'            => $imp["TipoFactor"] ?? NULL,
        'tasaOCuota'            => $imp["TasaOCuota"] ?? NULL,
        'importe'               => $imp["Importe"] ?? 0.00,
        //"created_at"            => now()
      ];
    }

    // 3. Inserción masiva: Una sola ejecución de SQL para todos los impuestos
    if (!empty($dataImpCFDIToInsert)) {
      $inserted = DB::table('eegr_compras_cfdi_detalle_impuestos')->insert($dataImpCFDIToInsert);

      if (!$inserted) {
        throw new \Exception("No se pudo registrar los impuestos de CFDI.");
      }
    }
  }

  public function compraSolicitarDescuento(Request $request){
    $empresa = $request->get('malchut_ctx')->malchut_hotam;
    $usuario = $request->get('user_auth')->keter_davidic;

    if (!$empresa) {
      return response()->json(['status' => 'error','message' => 'Usuario no autenticado, debe seleccionar una empresa'], 428);
    }

    if (!$usuario) {
      return response()->json(['status' => 'error','message' => 'Usuario no autenticado'], 401);
    }

    $validate = \Validator::make($request->all(),[
      'fechaContabilizacion' => 'required|string',
      'cfdiComprobante' => 'required|json',//* 
      'descuentoTotal' => 'required|string', 
      'cfdiRelacionados' => 'nullable|json',
      'cfdiEmisor' => 'required|json',//*  
      'cfdiReceptor' => 'required|json',//*
      'comprasVinculadas' => 'required|json',//*
      'cfdiConceptos' => 'required|json',//*
      'cfdiImpuestosRetenidos' => 'nullable|json',
      'cfdiImpuestosTrasladados' => 'nullable|json',
      'cfdiComplemento' => 'required|json',//*
      'descuentoObservaciones' => 'nullable|string'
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
      $fechaContabilizacion = $request->input('fechaContabilizacion');
      $cfdiComprobante = json_decode($request->input('cfdiComprobante'), true);
      $descuentoTotal = $request->input('descuentoTotal');
      $cfdiRelacionados = json_decode($request->input('cfdiRelacionados'), true);
      $cfdiEmisor = json_decode($request->input('cfdiEmisor'), true);
      $cfdiReceptor = json_decode($request->input('cfdiReceptor'), true);
      $comprasVinculadas = json_decode($request->input('comprasVinculadas'), true);
      $cfdiConceptos = json_decode($request->input('cfdiConceptos'), true);
      $cfdiImpuestosRetenidos = json_decode($request->input('cfdiImpuestosRetenidos'), true);
      $cfdiImpuestosTrasladados = json_decode($request->input('cfdiImpuestosTrasladados'), true);
      $cfdiComplemento = json_decode($request->input('cfdiComplemento'), true);
      $descuentoObservaciones = $request->input('descuentoObservaciones');

      $permisosCreacion = $this->configServiceEgresos->permisosCreacionEgresos($empresa,$usuario);
      $okFechaContabilizacion = isset($fechaContabilizacion) && !empty($fechaContabilizacion) && preg_match($JwtAuth->filtroFecha(),$fechaContabilizacion);
      $okCfdiComprobante = isset($cfdiComprobante) && !empty($cfdiComprobante) && is_array($cfdiComprobante);
      $okTotal = isset($descuentoTotal) && !empty($descuentoTotal);
      $okCfdiRelacionados = isset($cfdiRelacionados) && !empty($cfdiRelacionados) && is_array($cfdiRelacionados);
      $okCfdiEmisor = isset($cfdiEmisor) && !empty($cfdiEmisor) && is_array($cfdiEmisor);
      $okCfdiReceptor = isset($cfdiReceptor) && !empty($cfdiReceptor) && is_array($cfdiReceptor);
      $okComprasVinculadas = isset($comprasVinculadas) && !empty($comprasVinculadas) && is_array($comprasVinculadas);
      $okCfdiConceptos = isset($cfdiConceptos) && !empty($cfdiConceptos) && is_array($cfdiConceptos);
      $okCfdiImpuestosRetenidos = isset($cfdiImpuestosRetenidos) && is_array($cfdiImpuestosRetenidos);
      $okCfdiImpuestosTrasladados = isset($cfdiImpuestosTrasladados) && is_array($cfdiImpuestosTrasladados);
      $okCfdiComplemento = isset($cfdiComplemento) && !empty($cfdiComplemento) && is_array($cfdiComplemento);
      $okDescuentoObservaciones = isset($descuentoObservaciones) && !empty($descuentoObservaciones) && preg_match($JwtAuth->filtroAlfaNumerico(),$descuentoObservaciones);
      $okDocumentos = file_exists($request->file('documentoCFDIXml')) && file_exists($request->file('documentoCFDIPdf')) && file_exists($request->file('documentoCFDISATPdf'));

      if (
        $permisosCreacion && 
        $okFechaContabilizacion && 
        $okCfdiComprobante && 
        $okTotal && 
        $okCfdiRelacionados && 
        $okCfdiEmisor && 
        $okCfdiReceptor && 
        $okCfdiConceptos && 
        $okCfdiImpuestosRetenidos && 
        $okCfdiImpuestosTrasladados && 
        $okCfdiComplemento && 
        $okDescuentoObservaciones &&
        $okDocumentos
      ) {
        $cfdi_comprobante_moneda = $cfdiComprobante['moneda'] ?? '---';
        $cfdi_comprobante_tipo_de_cambio = $cfdiComprobante['tipo_de_cambio'] ?? '1.00';
        $moneda_decimales = $JwtAuth->getMonedaAPI($cfdiComprobante['moneda'] ?? 'MXN') || 2;

        $detalleErrores = $this->registrarCompraValidaConceptos($cfdiConceptos,$moneda_decimales,$JwtAuth);
        if ($detalleErrores != "") {
          return response()->json([
            'status' => 'error',
            'code' => 400,
            'message' => $detalleErrores
          ], 400);
        }
        //return response()->json(['status' => 'error','code' => 200,'message' => $detalleErrores.$cfdi_comprobante['moneda']]);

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
          $fecha_contabilizacion_solicitud = $JwtAuth->convierteFechaEpoc($fechaContabilizacion);
          
          $fechaSistema = time();

          $maxFolioSoliDesc = DB::table('eegr_compras_solicitud_descuento')
          ->where('empresa',$vEmp->id)->lockForUpdate()
          ->max('folio_solicitud_descuento');
          $folioSoliDesc = $maxFolioSoliDesc ? $maxFolioSoliDesc + 1 : 1;
          $token_solicitud_descuento = Str::uuid()->toString();
          $desc_buy_folio = 'COMPDESC-'.$JwtAuth->generarFolio($folioSoliDesc);
          
          $nombreDocs = $fechaSistema."-".$desc_buy_folio;
          $soli_descuent_factura_xml = null;
          $soli_descuent_factura_pdf = null;
          $soli_descuent_factura_sat = null;
          
          if ($request->hasFile('documentoCFDIXml') && $request->file('documentoCFDIXml')->isValid()) {
            $xmlFile = $request->file('documentoCFDIXml');
            $nombreFisicoXML = str_replace([' ', '#'], '_', $xmlFile->getClientOriginalName());
            $soli_descuent_factura_xml = $JwtAuth->encriptar($nombreFisicoXML);
          }

          //Storage::putFileAs("/public/root/" . $filepath,$request->file('documentoCFDIPdf'),$request->file('documentoCFDIPdf')->getClientOriginalName()); 
          if ($request->hasFile('documentoCFDIPdf') && $request->file('documentoCFDIPdf')->isValid()) {
            $pdfFile = $request->file('documentoCFDIPdf');
            $nombreFisicoPDF = str_replace([' ', '#'], '_', $pdfFile->getClientOriginalName());
            $soli_descuent_factura_pdf = $JwtAuth->encriptar($nombreFisicoPDF);
          }

          //Storage::putFileAs("/public/root/" . $filepath,$request->file('documentoCFDISATPdf'),$request->file('documentoCFDISATPdf')->getClientOriginalName()) : NULL;
          if ($request->hasFile('documentoCFDISATPdf') && $request->file('documentoCFDISATPdf')->isValid()) {
            $verifFile = $request->file('documentoCFDISATPdf');
            $nombreFisicoVerif = str_replace([' ', '#'], '_', $verifFile->getClientOriginalName());
            $soli_descuent_factura_sat = $JwtAuth->encriptar($nombreFisicoVerif);
          }

          $id_solicitud_descuento = DB::table('eegr_compras_solicitud_descuento')
          ->insertGetId([
            'token_solicitud_descuento'        => $token_solicitud_descuento,
            'folio_solicitud_descuento'        => $folioSoliDesc,
            'fecha_contabilizacion_solicitud'  => $fecha_contabilizacion_solicitud,
            'descuento_moneda'                 => $cfdi_comprobante_moneda,
            'descuento_tipo_cambio'            => $cfdi_comprobante_tipo_de_cambio,
            //'monto_original'                   => $descuentoTotal,
            'monto_solicitado'                 => $descuentoTotal,
            //'porcentaje_solicitado'            => $descuentoTotal,
            'monto_final'                      => $descuentoTotal,
            'usuario_solicitante'              => $vEmp->userr,
            'motivo'                           => $JwtAuth->encriptar($descuentoObservaciones),
            'facturaXml'                       => $soli_descuent_factura_xml,
            'facturaPdf'                       => $soli_descuent_factura_pdf,
            'evidenciaSAT'                     => $soli_descuent_factura_sat,
            //'estado'                           => 'pendiente',
            'empresa'                          => $vEmp->id,
            'fecha_registro'                   => $fechaSistema,
          ]);
          if (!$id_solicitud_descuento) {
            throw new \Exception("No se pudo generar el registro de solicitud de descuento");
          }
          $filepath = $vEmp->root_tkn . "/0002-cpp/compras/descuentos/$nombreDocs/";
          
          $cfdi_comprobantes_token = Str::uuid()->toString();
          $comprobante_fiscal_id = DB::table('cfdi_comprobantes_fiscales')//cfdi__estructura
          ->insertGetId([
            "cfdi_comprobantes_token" => $cfdi_comprobantes_token,
            "origen_proceso" => "compra",
            "cfdi_comprobante_version" => $cfdiComprobante['version'] ?? '---',
            "cfdi_comprobante_serie" => $cfdiComprobante['serie'] ?? '---',
            "cfdi_comprobante_folio" => $cfdiComprobante['folio'] ?? '---',
            "cfdi_comprobante_fecha" => $cfdiComprobante['fecha'] ?? '---',
            "cfdi_comprobante_forma_de_pago" => $cfdiComprobante['forma_de_pago'] ?? '---',
            "cfdi_comprobante_metodo_de_pago" => $cfdiComprobante['metodo_de_pago'] ?? '---',
            "cfdi_comprobante_subtotal" => $cfdiComprobante['subtotal'] ?? '---',
            "cfdi_comprobante_descuento" => $cfdiComprobante['descuento'] ?? '0.00',
            "cfdi_comprobante_moneda" => $cfdiComprobante['moneda'] ?? '---',
            "cfdi_comprobante_tipo_de_cambio" => $cfdiComprobante['tipo_de_cambio'] ?? '1.00',
            "cfdi_comprobante_total" => $cfdiComprobante['total'] ?? '---',
            "cfdi_comprobante_confirmacion" => $cfdiComprobante['confirmacion'] ?? '---',
            "cfdi_comprobante_tipo_de_comprobante" => $cfdiComprobante['tipo_de_comprobante'] ?? '---',
            "cfdi_comprobante_lugar_de_expedicion" => $cfdiComprobante['lugar_de_expedicion'] ?? '---',
            "cfdi_comprobante_no_de_certificado" => $cfdiComprobante['no_de_certificado'] ?? '---',
            "cfdi_comprobante_sello" => $cfdiComprobante['sello'] ?? '---',
            "cfdi_comprobante_certificado" => $cfdiComprobante['certificado'] ?? '---',
            "cfdi_relacionados_tipo_de_relacion" => $cfdiRelacionados['tipo_de_relacion'] ?? '---',
            "cfdi_relacionados_uuid" => NULL,
            "cfdi_emisor_rfc" => $cfdiEmisor['rfc_del_emisor'] ?? '---',
            "cfdi_emisor_nombre" => $cfdiEmisor['nombre_del_emisor'] ?? '---',
            "cfdi_emisor_regimen_fiscal" => $cfdiEmisor['regimen_fiscal_del_emisor'] ?? '---',
            "cfdi_receptor_rfc" => $cfdiReceptor['rfc_del_receptor'] ?? '---',
            "cfdi_receptor_uso_del_cfdi" => $cfdiReceptor['uso_del_cfdi'] ?? '---',
            "cfdi_complementoUUID" => $cfdiComplemento['UUID'] ?? '---',
            "cfdi_complementoVersion" => $cfdiComplemento['Version'] ?? '---',
            "cfdi_complementoFechaTimbrado" => $cfdiComplemento['FechaTimbrado'] ?? '---',
            "cfdi_complementoRfcProvCertif" => $cfdiComplemento['RfcProvCertif'] ?? '---',
            "cfdi_complementoNoCertificadoSAT" => $cfdiComplemento['NoCertificadoSAT'] ?? '---',
            "cfdi_complementoSelloCFD" => $cfdiComplemento['SelloCFD'] ?? '---',
            "cfdi_complementoSelloSAT" => $cfdiComplemento['SelloSAT'] ?? '---',
            "cfdi_empresa" => $vEmp->id,
          ]);
          if (!$comprobante_fiscal_id) {
            throw new \Exception("Error al guardar comprobante fiscal.");
          }
          
          //$uuids_cfd_relacionados = json_decode($cfdiRelacionados['UUIDS'], true);
          foreach ($cfdiRelacionados['UUIDS'] as $uuidsRel) {
            //$uuid_relacionado = $uuidsRel->UUID;
            $uuid_relacionado = $uuidsRel['UUID'];
            //return response()->json(['status' => 'error','code' => 200,'message' => $uuid_relacionado]);
            $comprobante_relacionado = DB::table("cfdi_comprobantes_fiscales")->where("cfdi_complementoUUID",$uuid_relacionado)->value("id");
            DB::table('cfdi_comprobantes_relacionados_facts')//cfdi__estructura
            ->insertGetId([
              "comprobante_fiscal" => $comprobante_fiscal_id,
              "uuid_relacionado" => $uuid_relacionado,
              "comprobante_relacionado" => $comprobante_relacionado,
            ]);
          }
          
          DB::table('cfdi_vinculacion_descuentos_compras')
          ->insert(array(
            "comprobante_fiscal" => $comprobante_fiscal_id,
            "descuento_vinculado" => $id_solicitud_descuento,
          ));

          foreach ($comprasVinculadas as $buyVinc) {
            //return response()->json(['status' => 'error','code' => 200,'message' => $buyVinc['token_compras']]);
            $compra_id = DB::table('eegr_compras')->where("token_compras",$buyVinc['token_compras'])->value("id");
            
            DB::table('cfdi_vinculacion_descuentos_compras')
            ->insert(array(
              "comprobante_fiscal" => $comprobante_fiscal_id,
              "compra_vinculada" => $compra_id,
              "descuento_vinculado" => $id_solicitud_descuento,
            ));

            DB::table('eegr_compras_solicitud_descuento_compras_vinc')
            ->insert(array(
              "solicitud_descuento_relacionada" => $id_solicitud_descuento,
              "compra_relacionada" => $compra_id
            ));
          }
          
          $contadorDetallecompra = 0;
          foreach ($cfdiConceptos as $vDet) {
            //$tokenArticulo = $vDet['articulo_homologado_token'];
            //$identificador = $vDet['articulo_homologado_identificador'];
            //$precioUnitario = $vDet['ValorUnitario'];
            //$cantidad = $vDet['Cantidad'];
            //$usoArticulo = $vDet['articulo_homologado_uso'];
            //$prorratea = $vDet['articulo_homologado_prorratea'];

            //return response()->json(['status' => 'error','code' => 200,'message' => "det compra serve"]);
            $uuid_cfdi_art = $this->registraArticuloCFDIDescuento($id_solicitud_descuento,$vDet,$comprobante_fiscal_id,$vEmp->id);
            $this->registraArticuloDescuento($id_solicitud_descuento,$vDet,$vEmp->id,$cfdi_comprobante_moneda,$cfdi_comprobante_tipo_de_cambio,$uuid_cfdi_art,$JwtAuth);
            ++$contadorDetallecompra;
          }

          if ($request->hasFile('descuentoAnexos')) {
            $anexos = $request->file('descuentoAnexos');
          
            // 1. Rendimiento: Consultamos el folio una sola vez fuera del ciclo
            $conteoActual = DB::table("sos_documentos")->where('folio_modulo', 'LIKE', 'BUY-ANEX%')->count();
            $folioSiguiente = $conteoActual + 1;
            
            foreach ($anexos as $archivo) {
              if ($archivo && $archivo->isValid()) {
                // 2. Definición de nombre original
                $nombreOriginal = $archivo->getClientOriginalName();
                  
                // Usamos el nombre original directamente ya que $filepath es único por compra
                $nombreFisico = $nombreOriginal;
      
                // 3. Guardado físico en el storage
                $storagePath = "/public/root/" . $filepath;
                $saveFile = Storage::putFileAs($storagePath, $archivo, $nombreFisico);
      
                if (!$saveFile) {
                  throw new \Exception("Error al guardar el archivo físico: $nombreOriginal");
                }
      
                // 4. Preparar datos y generar Token
                $folioModulo = "BUY-ANEX" . $folioSiguiente;
                // 5. Inserción en base de datos
                $insertDoc = DB::table("sos_documentos")->insert([
                  "token_documento"       => Str::uuid()->toString(),
                  "fecha_carga"           => time(),
                  "modulo"                => "pagos",
                  "folio_modulo"          => $folioModulo,
                  "tipo_documento"        => "an",
                  "nombre_documento"      => $JwtAuth->encriptar($nombreOriginal),
                  "solicitud_descuento"   => $id_solicitud_descuento,
                  "status_documento"      => true,
                ]);
      
                if (!$insertDoc) {
                  throw new \Exception("Error al registrar el anexo $nombreOriginal en la base de datos.");
                }
    
                // Incrementamos para el siguiente archivo
                $folioSiguiente++;
              }
            }
          }

          if (isset($xmlFile)) Storage::putFileAs("/public/root/" . $filepath,$xmlFile,$nombreFisicoXML);
          if (isset($pdfFile)) Storage::putFileAs("/public/root/" . $filepath, $pdfFile, $nombreFisicoPDF);
          if (isset($verifFile)) Storage::putFileAs("/public/root/" . $filepath, $verifFile, $nombreFisicoVerif);
          DB::commit();
          
          $dataMensaje = array(
            'message' => 'Solicitud de descuento para compras ha sido registrada con el folio '.$desc_buy_folio,
            'code' => 200,
            'status' => 'success',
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
        if (!$permisosCreacion) {$mensaje_error_main = 'No tiene permisos para registrar esta solicitud de descuento';}
        if (!$okFechaContabilizacion) {$mensaje_error_main = 'Error en fecha de contabilización, verifique su información o comuniquese a soporte';}
        if (!$okCfdiComprobante) {$mensaje_error_main = 'Error en nodo comprobante de su CFDI, verifique su información o comuniquese a soporte';}
        if (!$okTotal) {$mensaje_error_main = 'Error en total de su CFDI, verifique su información o comuniquese a soporte';}
        if (!$okCfdiRelacionados) {$mensaje_error_main = 'Error en nodo CfdiRelacionados de su CFDI, verifique su información o comuniquese a soporte';}
        if (!$okCfdiEmisor) {$mensaje_error_main = 'Error en nodo emisor de su CFDI, verifique su información o comuniquese a soporte';}
        if (!$okCfdiReceptor) {$mensaje_error_main = 'Error en nodo receptor de su CFDI, verifique su información o comuniquese a soporte';}
        if (!$okCfdiConceptos) {$mensaje_error_main = 'No se encontro listado de productos y/o servicios sobre esta solicitud de descuento, verifique su información o comuniquese a soporte';}
        if (!$okCfdiImpuestosRetenidos) {$mensaje_error_main = 'Error en impuestos retenidos de su CFDI, verifique su información o comuniquese a soporte';}
        if (!$okCfdiImpuestosTrasladados) {$mensaje_error_main = 'Error en impuestos trasladados de su CFDI, verifique su información o comuniquese a soporte';}
        if (!$okCfdiComplemento) {$mensaje_error_main = 'Error en nodo complemento de su CFDI, verifique su información o comuniquese a soporte';}
        if (!$okDescuentoObservaciones) {$mensaje_error_main = 'Error en las observaciones acerca de la solicitud de descuento que desea registrar, verifique su información o comuniquese a soporte';}
        if (!file_exists($request->file('documentoCFDIXml'))) {$mensaje_error_main = 'Debe cargar la factura en formato xml correspondiente a esta solicitud de descuento';}
        if (!file_exists($request->file('documentoCFDIPdf'))) {$mensaje_error_main = 'Debe cargar la factura en formato pdf correspondiente a esta solicitud de descuento';}
        if (!file_exists($request->file('documentoCFDISATPdf'))) {$mensaje_error_main = 'Debe cargar el documento de verificación de comprobante fiscal degital correspondiente a esta solicitud de descuento';}
        $dataMensaje = array('status' => 'error','code' => 200,'message' => $mensaje_error_main);
      }
    }
    return response()->json($dataMensaje, $dataMensaje['code']);
  }

  //funciones especiales para obtener productos y servicios
  private function obtenerProductoNombre($id_producto,$JwtAuth){
    $producto_found = "";
    //$vProd = DB::table("in_egr_catalogo_productos as catprod")
    //->join('sos_ps_genero as gen', 'catprod.genero', '=', 'gen.id')
    //->where('catprod.id',$id_producto)
    //->first();

    $vProd = DB::table("in_egr_catalogo_productos")
    ->where('id',$id_producto)
    ->first();

    if ($vProd) {
      $folio_real = 'PROD-' . ($vProd->post_folio == NULL ? $JwtAuth->generarFolio($vProd->folio_sistema) : $JwtAuth->generarFolio($vProd->folio_sistema) . '-' . $vProd->post_folio);
      $folio_temporal = 'PROD-TEMP-' . $JwtAuth->generarFolio($vProd->temps_folio);
      $prod_folio = $vProd->folio_sistema != NULL && $vProd->folio_sistema != "" ? $folio_real : $folio_temporal;
      $prod_nombre = $JwtAuth->desencriptar($vProd->producto);
      $producto_found = "$prod_folio $prod_nombre";
    }
    return $producto_found;
  }

  private function obtenerServicioNombre($id_servicio,$JwtAuth){
    $servicio_found = "";
    $vServ = DB::table("in_egr_catalogo_servicios")
    ->where('id',$id_servicio)
    ->first();

    if ($vServ) {
      $folio_real = 'SERV-'.($vServ->post_folio == NULL ? $JwtAuth->generarFolio($vServ->folio_sistema) : $JwtAuth->generarFolio($vServ->folio_sistema).'-'.$vServ->post_folio);
      $folio_temporal = 'SERV-TEMP-'.$JwtAuth->generarFolio($vServ->temps_folio);

      $serv_folio = $vServ->folio_sistema != NULL && $vServ->folio_sistema != "" ? $folio_real : $folio_temporal;
      $serv_nombre = $JwtAuth->desencriptar($vServ->servicio);

      $servicio_found = "$serv_folio $serv_nombre";
    }
    return $servicio_found;
  }

  //solicitudes registradas
  private function eachListaSoliDescuentos($soliDesc,$JwtAuth){
    $solicitudes = [];
    foreach ($soliDesc as $vSoli) {
      $desc_buy_folio = 'COMPDESC-'.$JwtAuth->generarFolio($vSoli->folio_solicitud_descuento);

      $userSolicita = DB::table("teci_usuarios_catalogo")->where("id",$vSoli->usuario_solicitante)->value("usuario_alias");
      $aliasSolicita = $JwtAuth->desencriptar($userSolicita);

      $aliasAutoriza = '';
      if ($vSoli->usuario_autoriza) {
        $userAutoriza = DB::table("teci_usuarios_catalogo")->where("id",$vSoli->usuario_autoriza)->value("usuario_alias");
        $aliasAutoriza = $JwtAuth->desencriptar($userAutoriza);
      }
      $comentarios_autorizacion = $JwtAuth->desencriptar($vSoli->comentarios_autorizacion) ?? '';

      $facturaXml = $JwtAuth->desencriptar($vSoli->facturaXml) ?? '';
      $facturaPdf = $JwtAuth->desencriptar($vSoli->facturaPdf) ?? '';
      $evidenciaSAT = $JwtAuth->desencriptar($vSoli->evidenciaSAT) ?? ''; 

      $moneda_code = $vSoli->descuento_moneda;
      $moneda_decimales = $JwtAuth->getMonedaAPI($vSoli->descuento_moneda);

      $monto_solicitado = $vSoli->monto_solicitado * $vSoli->descuento_tipo_cambio;
      $monto_final = $vSoli->monto_final * $vSoli->descuento_tipo_cambio;

      $solicitudes[] = [
        "token_solicitud_descuento" => $vSoli->token_solicitud_descuento,
        "folio_solicitud_descuento" => $desc_buy_folio,
        "fecha_contabilizacion_solicitud" => $JwtAuth->mostrarUnixAFechaMexico($vSoli->fecha_contabilizacion_solicitud),
        //"monto_original" => $vSoli->monto_original,
        "monto_solicitado" => "$" . number_format($monto_solicitado, $moneda_decimales, '.', ',')." $moneda_code",
        //"porcentaje_solicitado" => $vSoli->porcentaje_solicitado,
        "monto_final" => "$" . number_format($monto_final, $moneda_decimales, '.', ',')." $moneda_code",
        "usuario_solicitante" => $aliasSolicita,
        "motivo" => $JwtAuth->desencriptar($vSoli->motivo),
        "estado" => $vSoli->estado,
        "usuario_autoriza" => $aliasAutoriza,
        "comentarios_autorizacion" => $comentarios_autorizacion,
        "facturaXml" => $facturaXml,
        "facturaPdf" => $facturaPdf,
        "evidenciaSAT" => $evidenciaSAT,
        "root_tkn" => $vSoli->root_tkn,
      ]; 
    }
    return $solicitudes;
  }

  public function listaSoliDescuentosGeneral(Request $request){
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

      $querySoliDesc = DB::table("eegr_compras_solicitud_descuento AS descu")
      ->join("main_empresas AS emp", "descu.empresa", "=", "emp.id")
      ->join("main_empresa_usuario AS empuser", "emp.id", "=", "empuser.empresa")
      ->join("teci_usuarios_catalogo AS users", "empuser.usuario", "=", "users.id")
      ->where([
        //"buy.status_compra" => TRUE, 
        "emp.empresa_token" => $empresa, 
        "users.usuario_token" => $usuario
      ])
      ->when($periodo != 'all_partidas', function ($query) use ($fechaInicio, $fechaFin) {
        return $query->whereBetween("descu.fecha_contabilizacion_solicitud", [$fechaInicio, $fechaFin]);
      })
      ->select(
        //"buy.status_cancelacion AS cancel_buy",
        "descu.*",
        "emp.*"
      )
      ->orderBy("descu.id","DESC")
      ->get();

      if ($querySoliDesc->isEmpty()) {
        $dataMensaje = array(
          'code' => 200,
          'status' => 'error',
          'message' => 'No se encontraron solicitudes de descuento registradas'
        );
      } else {
        $dataMensaje = array(
          'code' => 200,
          'status' => 'success',
          'descuentos' => $this->eachListaSoliDescuentos($querySoliDesc,$JwtAuth)
        );
      }
    }
    return response()->json($dataMensaje, $dataMensaje['code']);
  }

  private function desglosePartidaSoliDescuento($soli_desc,$uuid_cfdi_art,$JwtAuth){
    $descuentoArtDesglose = [];
    $vDesg = DB::table('eegr_compras_solicitud_descuento_desglose AS descDesg')
    ->join("eegr_compras AS buy", "descDesg.compra_relacionada", "=", "buy.id")
    ->where([
      'solicitud_descuento_relacionada' => $soli_desc,
      'uuid_cfdi_art' => $uuid_cfdi_art
    ])
    ->select("descDesg.id AS id_desc_desg","descDesg.*","buy.*")
    ->first();

    if ($vDesg) {
      $descuentoRetenciones = [];
      $queryRetencDesc = DB::table("eegr_compras_solicitud_descuento_impuestos AS ret_desc")
      ->join("cont_impuestos_catalogo AS impcat", "ret_desc.impuesto_relacionado", "=", "impcat.id")
      ->where([
        'ret_desc.desglose_descuento_relacionada' => $vDesg->id_desc_desg,
        'ret_desc.solicitud_descuento_relacionada' => $soli_desc,
        'ret_desc.retencion_traslado' => 'rete'
      ])
      ->select(
        'impcat.token_catalogo_impuesto',
        'impcat.folio_impuesto',
        'impcat.post_folio',
        'impcat.abreviacion_impuesto',
        'ret_desc.token_imp_descuento',
        'ret_desc.base',
        'ret_desc.impuesto',
        'ret_desc.tipo_factor',
        'ret_desc.tasa_cuota',
        'ret_desc.importe'
      )
      ->first();

      if ($queryRetencDesc) {
        $folio_ret_imp_cat = 'IMP-'.$JwtAuth->generarFolio($queryRetencDesc->folio_impuesto).(!empty($queryRetencDesc->post_folio) && !is_null($queryRetencDesc->post_folio) ? '-'.$queryRetencDesc->post_folio : '');
        $descuentoRetenciones[] = [
          "token_imp_descuento" => $queryRetencDesc->token_imp_descuento,
          "Base" => $queryRetencDesc->base,
          "Impuesto" => $queryRetencDesc->impuesto,
          "TipoFactor" => $queryRetencDesc->tipo_factor,
          "TasaOCuota" => $queryRetencDesc->tasa_cuota,
          "Importe" => $queryRetencDesc->importe,
          "impuesto_relacionado_token" => $queryRetencDesc->token_catalogo_impuesto,
          "impuesto_relacionado_folio" => $folio_ret_imp_cat,
          "impuesto_relacionado_abreviacion" => $JwtAuth->desencriptar($queryRetencDesc->abreviacion_impuesto),
        ]; 
      }

      $descuentoTraslados = [];
      $queryTrasDesc = DB::table("eegr_compras_solicitud_descuento_impuestos AS ret_desc")
      ->join("cont_impuestos_catalogo AS impcat", "ret_desc.impuesto_relacionado", "=", "impcat.id")
      ->where([
        'ret_desc.desglose_descuento_relacionada' => $vDesg->id_desc_desg,
        'ret_desc.solicitud_descuento_relacionada' => $soli_desc,
        'ret_desc.retencion_traslado' => 'tras'
      ])
      ->select(
        'impcat.token_catalogo_impuesto',
        'impcat.folio_impuesto',
        'impcat.post_folio',
        'impcat.abreviacion_impuesto',
        'ret_desc.token_imp_descuento',
        'ret_desc.base',
        'ret_desc.impuesto',
        'ret_desc.tipo_factor',
        'ret_desc.tasa_cuota',
        'ret_desc.importe'
      )
      ->first();

      if ($queryTrasDesc) {
        $folio_tras_imp_cat = 'IMP-'.$JwtAuth->generarFolio($queryTrasDesc->folio_impuesto).(!empty($queryTrasDesc->post_folio) && !is_null($queryTrasDesc->post_folio) ? '-'.$queryTrasDesc->post_folio : '');
        $descuentoTraslados[] = [
          "token_imp_descuento" => $queryTrasDesc->token_imp_descuento,
          "Base" => $queryTrasDesc->base,
          "Impuesto" => $queryTrasDesc->impuesto,
          "TipoFactor" => $queryTrasDesc->tipo_factor,
          "TasaOCuota" => $queryTrasDesc->tasa_cuota,
          "Importe" => $queryTrasDesc->importe,
          "impuesto_relacionado_token" => $queryTrasDesc->token_catalogo_impuesto,
          "impuesto_relacionado_folio" => $folio_tras_imp_cat,
          "impuesto_relacionado_abreviacion" => $JwtAuth->desencriptar($queryTrasDesc->abreviacion_impuesto),
        ]; 
      }

      $compra_relacionada = "COMP-".$JwtAuth->generarFolio($vDesg->folio_compra).($vDesg->post_folio != NULL ? '-'.$vDesg->post_folio : '');

      $producto = '';
      if ($vDesg->producto) {
        $producto = $this->obtenerProductoNombre($vDesg->producto,$JwtAuth);
      }

      $servicio = '';
      if ($vDesg->servicio) {
        $servicio = $this->obtenerServicioNombre($vDesg->servicio,$JwtAuth);
      }

      $moneda_code = $vDesg->moneda_descuento;
      $moneda_decimales = $JwtAuth->getMonedaAPI($vDesg->moneda_descuento);

      $precio_unitario = $vDesg->precio_unitario * $vDesg->tipo_de_cambio_descuento;
      $descuento = $vDesg->descuento * $vDesg->tipo_de_cambio_descuento;
      $retenciones_total = $vDesg->retenciones_total * $vDesg->tipo_de_cambio_descuento;
      $traslados_total = $vDesg->traslados_total * $vDesg->tipo_de_cambio_descuento;

      $descuentoArtDesglose[] = [
        "token_descuento_desglose"         => $vDesg->token_descuento_desglose,
        "solicitud_descuento_relacionada"  => $vDesg->solicitud_descuento_relacionada,
        "compra_relacionada"               => $compra_relacionada,
        "detalle_compra_relacionada"       => $vDesg->detalle_compra_relacionada,
        "concepto_cfdi"                    => $JwtAuth->desencriptar($vDesg->concepto_cfdi),
        "producto"                         => $producto,
        "servicio"                         => $servicio,
        "moneda_descuento"                 => $vDesg->moneda_descuento,
        "tipo_de_cambio_descuento"         => $vDesg->tipo_de_cambio_descuento,
        "precio_unitario"                  => "$" . number_format($precio_unitario, $moneda_decimales, '.', ',')." $moneda_code",
        "cantidad"                         => $vDesg->cantidad,
        "unidad_medida"                    => $vDesg->unidad_medida,
        "descuento"                        => "$" . number_format($descuento, $moneda_decimales, '.', ',')." $moneda_code",
        "retenciones_total"                => "$" . number_format($retenciones_total, $moneda_decimales, '.', ',')." $moneda_code",
        "retenciones"                      => $descuentoRetenciones,
        "traslados_total"                  => "$" . number_format($traslados_total, $moneda_decimales, '.', ',')." $moneda_code",
        "traslados"                        => $descuentoTraslados
      ]; 
    }
    return $descuentoArtDesglose;
  }

  private function desgSoliDescEachBuy($queryCompras,$JwtAuth){
    $listaCompras = [];
    $idCompra = $queryCompras->pluck('token_compras')->filter()->unique()->toArray();
    $idProveedor = $queryCompras->pluck('proveedor')->filter()->unique()->toArray();
    $idUsuarioComprador = $queryCompras->pluck('usuario_comprador')->filter()->unique()->toArray();
    $idAutoriza = $queryCompras->pluck('autoriza')->filter()->unique()->toArray();
    $idCancela = $queryCompras->pluck('cancela')->filter()->unique()->toArray();
    
    $compraProveedorMap = DB::table("eegr_catalogo_proveedores AS catprov")
    ->join("sos_personas AS people", "catprov.proveedor", "=", "people.id")
    ->whereIn("catprov.id",$idProveedor)
    ->select(
      'catprov.id AS id_catalogo',
      'catprov.token_cat_proveedores',
      'catprov.folio','catprov.post_folio',
      'people.nombre_extendido',
      'people.nombre_com'
    )
    ->get()->keyBy('id_catalogo');
    
    $detailsTotalMap = DB::table("eegr_compras AS buy")
    ->join("eegr_compras_detalle AS detBuy", "buy.id", "=", "detBuy.numero_compra")
    ->whereIn('buy.token_compras',$idCompra)
    ->select(
      'buy.token_compras AS id_compras',
      'detBuy.*'
    )
    ->get()->groupBy('id_compras');

    $usuarioCompradorMap = DB::table("teci_usuarios_catalogo AS users")
    ->join("vhum_empleados_catalogo AS pers", "users.empleado", "=", "pers.id")
    ->join("sos_personas AS people", "pers.empleado_name", "=", "people.id")
    ->whereIn("users.id",$idUsuarioComprador)
    ->select(
      'users.id AS id_user',
      'people.paterno',
      'people.materno',
      'people.nombre'
    )
    ->get()->keyBy('id_user');

    $UsuarioAuthorizaMap = DB::table("teci_usuarios_catalogo AS users")
    ->join("vhum_empleados_catalogo AS pers", "users.empleado", "=", "pers.id")
    ->join("sos_personas AS people", "pers.empleado_name", "=", "people.id")
    ->whereIn("users.id",$idAutoriza)
    ->select(
      'users.id AS auth_user',
      'people.paterno',
      'people.materno',
      'people.nombre'
    )
    ->get()->keyBy('auth_user');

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
    
    $mapCFDIEstructura = DB::table("cfdi_comprobantes_fiscales AS cfdi")
    ->join("cfdi_vinculacion_compras AS vinc_buy", "cfdi.id", "=", "vinc_buy.comprobante_fiscal")
    ->join("eegr_compras AS buy", "vinc_buy.compra_vinculada", "=", "buy.id")
    ->whereIn('buy.token_compras',$idCompra)
    ->select(
      'buy.token_compras AS id_compras',
      'cfdi.cfdi_comprobante_version',
      'cfdi.cfdi_comprobante_serie',
      'cfdi.cfdi_comprobante_folio',
      'cfdi.cfdi_comprobante_fecha',
      'cfdi.cfdi_comprobante_forma_de_pago',
      'cfdi.cfdi_comprobante_metodo_de_pago',
      'cfdi.cfdi_comprobante_subtotal',
      'cfdi.cfdi_comprobante_moneda',
      'cfdi.cfdi_comprobante_tipo_de_cambio',
      'cfdi.cfdi_comprobante_total',
      'cfdi.cfdi_comprobante_confirmacion',
      'cfdi.cfdi_comprobante_tipo_de_comprobante',
      'cfdi.cfdi_comprobante_lugar_de_expedicion',
      'cfdi.cfdi_comprobante_no_de_certificado',
      'cfdi.cfdi_comprobante_sello',
      'cfdi.cfdi_comprobante_certificado',
      'cfdi.cfdi_complementoFechaTimbrado',
      'cfdi.cfdi_complementoUUID',
    )
    ->get()->keyBy('id_compras');
    
    $mapDirSalidaProveedor = DB::table("eegr_compras AS buy")
    ->join("teci_direcciones AS ubica", "buy.direccion_salida_prov", "ubica.id")
    ->join("eegr_catalogo_proveedores AS catprov", "ubica.proveedor", "catprov.id")
    ->join("teci_pais AS detpais", "ubica.pais", "detpais.id")
    ->whereIn("buy.token_compras",$idCompra)
    ->whereIn("catprov.token_cat_proveedores",$compraProveedorMap->pluck('token_cat_proveedores')->unique())
    ->select(
      'buy.token_compras AS id_compras',
      'ubica.token_direccion','ubica.pais_code','ubica.colonia_edit','ubica.c_postal_edit',
      'ubica.municipio_edit','ubica.estado_edit','ubica.cod_postalext',
      'catprov.token_cat_proveedores AS token_catalogo',
    )
    ->get()
    ->groupBy(function ($item) {
      return $item->id_compras.'_'.$item->token_catalogo;
    });
    
    $mapDirOurEstab = DB::table("in_egr_establecimientos_catalogo AS estab")
    ->join("eegr_compras AS buy", "estab.id", "buy.recepcion_estab")
    ->join('teci_direcciones AS dirAlm', 'estab.id', 'dirAlm.establecimiento')
    ->where("estab.status_establecimiento",TRUE)
    ->whereIn("buy.token_compras",$idCompra)
    ->select(
      'buy.token_compras AS id_compras',
      'estab.token_establecimiento','estab.folio_establecimiento','estab.post_folio','estab.alias_establecimiento'
    )
    ->get()->groupBy('id_compras');
    
    $mapRecepcionExists = DB::table("eegr_compras_orden_recepcion AS ordRec")
    ->join("eegr_compras AS buy", "ordRec.orden_compra", "=", "buy.id")
    ->whereIn("buy.token_compras",$idCompra)
    ->select(
      'buy.token_compras AS id_compras',
      'ordRec.folio_recepcion','ordRec.orden_bloqueada','ordRec.fecha_desbloqueo','ordRec.uuid_orden_recepcion'
    )
    ->get()->groupBy('id_compras');
    
    $mapPagoExists = DB::table("fnzs_pagos_orden AS orden")
    ->join("eegr_compras AS buy", "orden.factura_compra", "=", "buy.id")
    ->where("orden.status_ordenPago",TRUE)
    ->whereIn("buy.token_compras",$idCompra)
    ->select(
      'buy.token_compras AS id_compras',
      'orden.token_ordenPago','orden.folio_ordenPago','orden.fecha_contabilizacion_ordenPago',
      'orden.orden_bloqueada','orden.fecha_desbloqueo'
    )
    ->get()->groupBy('id_compras');

    $tokensOrdenesPago = $mapPagoExists->collapse()->pluck('token_ordenPago')->unique()->toArray();
    
    $mapPagosDone = DB::table("fnzs_pagos_pago AS pay")
    ->join("fnzs_pagos_pago_ordenes_vinculadas AS vinc", "pay.id", "=","vinc.pago_realizado")
    ->join("fnzs_pagos_orden AS order", "vinc.orden_pago_vinculada", "=", "order.id")
    ->where("vinc.vinculo_cancelado",FALSE)
    ->whereIn("order.token_ordenPago",$tokensOrdenesPago)
    ->select(
      'order.token_ordenPago AS ref_token_orden', // Llave para agrupar
      'pay.folio_pagos',
      'pay.fecha_contabilizacion',
      'vinc.orden_pago_monto'
    )
    ->get()
    ->groupBy('ref_token_orden');

    foreach ($queryCompras as $vBuy) {
      //da_te_default_timezone_set('UTC');
      $moneda_decimales = $JwtAuth->getMonedaAPI($vBuy->moneda);
    
      $queryBuyProv = $compraProveedorMap->get($vBuy->proveedor);
      $proveedor_token = $queryBuyProv ? $queryBuyProv->token_cat_proveedores : '';
      $proveedor_folio = $queryBuyProv ? 'PRV-'.$JwtAuth->generarFolio($queryBuyProv->folio).($queryBuyProv->post_folio != NULL ? '-' . $queryBuyProv->post_folio : '') : '';
      $proveedor_nombre = $queryBuyProv ? $JwtAuth->desencriptar($queryBuyProv->nombre_extendido) : '';
      $proveedor_nombre_comercial = $queryBuyProv && !is_null($queryBuyProv->nombre_com) ? $JwtAuth->desencriptar($queryBuyProv->nombre_com) : '';
    
      $totales_compra_subtotal = 0;
      $totales_compra_descuento = 0;
      $totales_compra_retenciones = 0;
      $totales_compra_traslados = 0;
      $totales_compra_importe = 0;
      $total_art_recibidos = 0;
    
      $queryDetailsTotal = $detailsTotalMap->get($vBuy->token_compras) ?? collect([]);
      //$queryPagosDone = $pagosDoneMap->get($key_pag_done) ?? collect([]);
      //var_dump($queryDetailsTotal);
      foreach ($queryDetailsTotal as $vDet) {
        $resultante = 0;
        $det_subtotal = ($vDet->precio_unitario * $vDet->cantidad) - $vDet->descuento;
        $totales_compra_subtotal = $totales_compra_subtotal + $det_subtotal;
        $totales_compra_descuento = $totales_compra_descuento + $vDet->descuento;
        $totales_compra_retenciones = $totales_compra_retenciones + $vDet->retenciones_total;
        $totales_compra_traslados = $totales_compra_traslados + $vDet->traslados_total;
        $resultante = $det_subtotal + $vDet->traslados_total - $vDet->retenciones_total;
        $totales_compra_importe = $totales_compra_importe + $resultante;
        
        if($vDet->producto){
          $queryRecepcionPRD = DB::table("eegr_compras_recepcion AS rec")
          ->join("eegr_compras_detalle AS detBuy", "rec.detalle_compra","=","detBuy.id")
          ->where(["rec.producto" => $vDet->producto])->get();
          if (count($queryRecepcionPRD) > 0) {
            ++$total_art_recibidos;
          }
        }
        if($vDet->servicio){
          $queryRecepcionSERV = DB::table("eegr_compras_devengacion AS dev")
          ->join("eegr_compras_detalle AS detBuy", "dev.detalle_compra","=","detBuy.id")
          ->where(["dev.servicio" => $vDet->servicio])->get();
          //echo "count(queryRecepcionSERV) ".count($queryRecepcionSERV);
          if (count($queryRecepcionSERV) > 0) {
            ++$total_art_recibidos;
          }
        }
      }

      $queryUserCompra = $usuarioCompradorMap->get($vBuy->usuario_comprador);
      $user_compra = $queryUserCompra ? $JwtAuth->desencriptarNombres($queryUserCompra->paterno, $queryUserCompra->materno, $queryUserCompra->nombre) : '';
    
      $queryUserAuth = $UsuarioAuthorizaMap->get($vBuy->autoriza);
      $user_autoriza = $vBuy->status_autorizacion && $queryUserAuth ? $JwtAuth->desencriptarNombres($queryUserAuth->paterno, $queryUserAuth->materno, $queryUserAuth->nombre) : '';
          
      $queryCFDIEstructura = $mapCFDIEstructura->get($vBuy->token_compras);
      $cfdi_comprobante_version = $queryCFDIEstructura ? $queryCFDIEstructura->cfdi_comprobante_version : "---"; 
      $cfdi_comprobante_serie = $queryCFDIEstructura ? $queryCFDIEstructura->cfdi_comprobante_serie : "---"; 
      $cfdi_comprobante_folio = $queryCFDIEstructura ? $queryCFDIEstructura->cfdi_comprobante_folio : "---"; 
      $cfdi_comprobante_fecha = $queryCFDIEstructura ? $queryCFDIEstructura->cfdi_comprobante_fecha : "---"; 
      $cfdi_comprobante_forma_de_pago = $queryCFDIEstructura ? $queryCFDIEstructura->cfdi_comprobante_forma_de_pago : "---"; 
      $cfdi_comprobante_metodo_de_pago = $queryCFDIEstructura ? $queryCFDIEstructura->cfdi_comprobante_metodo_de_pago : "---"; 
      $cfdi_comprobante_subtotal = $queryCFDIEstructura ? $queryCFDIEstructura->cfdi_comprobante_subtotal : "---"; 
      $cfdi_comprobante_moneda = $queryCFDIEstructura ? $queryCFDIEstructura->cfdi_comprobante_moneda : "---"; 
      $cfdi_comprobante_tipo_de_cambio = $queryCFDIEstructura ? $queryCFDIEstructura->cfdi_comprobante_tipo_de_cambio : "---"; 
      $cfdi_comprobante_total = $queryCFDIEstructura ? $queryCFDIEstructura->cfdi_comprobante_total : "---"; 
      $cfdi_comprobante_confirmacion = $queryCFDIEstructura ? $queryCFDIEstructura->cfdi_comprobante_confirmacion : "---"; 
      $cfdi_comprobante_tipo_de_comprobante = $queryCFDIEstructura ? $queryCFDIEstructura->cfdi_comprobante_tipo_de_comprobante : "---"; 
      $cfdi_complementoFechaTimbrado = $queryCFDIEstructura ? $queryCFDIEstructura->cfdi_complementoFechaTimbrado : "---"; 
      $cfdi_complementoUUID = $queryCFDIEstructura ? $queryCFDIEstructura->cfdi_complementoUUID : "---"; 

      //Punto de entrega o recepción
      $lugarSalidaTipo = "N/A";
      $lugar_salida_prov_token = "";
      $lugar_salida_prov_direccion = "";

      if (!is_null($vBuy->direccion_salida_prov)) {
        $lugarSalidaTipo = "proveedor";
        $keyKompraProv = $vBuy->token_compras.'_'.$proveedor_token;
        $listaDirProvEstab = $mapDirSalidaProveedor->get($keyKompraProv) ?? collect([]);
        foreach ($listaDirProvEstab as $vUbica) {
          $lugar_salida_prov_token = $vUbica->token_direccion;
          $lugar_salida_prov_direccion = $vUbica->pais_code == "MEX" ? "Colonia ".$JwtAuth->desencriptar($vUbica->colonia_edit).", CP: ".$vUbica->c_postal_edit.", ".
            $JwtAuth->desencriptar($vUbica->municipio_edit).", ".$JwtAuth->desencriptar($vUbica->estado_edit) : $JwtAuth->desencriptar($vUbica->cod_postalext);
        }
      }
      $fecha_tentativa_salida = !is_null($vBuy->fecha_tentativa_salida) ? $JwtAuth->mostrarUnixAFechaMexico($vBuy->fecha_tentativa_salida) : '';
      $fecha_real_salida = !is_null($vBuy->fecha_real_salida) ? $JwtAuth->mostrarUnixAFechaMexico($vBuy->fecha_real_salida) : '';
      
      $lugarRecepcionTipo = "N/A";
      $recepcion_estab_token = "";
      $recepcion_estab_direccion = "";
      if (!is_null($vBuy->recepcion_estab)) {
        $lugarRecepcionTipo = "Establecimiento";
        $listaDirOurEstab = $mapDirOurEstab->get($vBuy->token_compras) ?? collect([]);
        foreach ($listaDirOurEstab as $vEstab) {
          $recepcion_estab_token = $vEstab->token_establecimiento;
          $recepcion_estab_direccion = 'ESTAB-'.$JwtAuth->generarFolio($vEstab->folio_establecimiento).($vEstab->post_folio != NULL ? '-'.$vEstab->post_folio : '')." ".$JwtAuth->desencriptar($vEstab->alias_establecimiento);
        }
      }
      $fecha_tentativa_recepcion = !is_null($vBuy->fecha_tentativa_recepcion) ? $JwtAuth->mostrarUnixAFechaMexico($vBuy->fecha_tentativa_recepcion) : '';
      $fecha_real_recepcion = !is_null($vBuy->fecha_real_recepcion) ? $JwtAuth->mostrarUnixAFechaMexico($vBuy->fecha_real_recepcion) : '';

      $uuid_orden_recepcion = "";
      $folio_orden_recepcion = "";
      $bloqueo_orden_recepcion = false;
      $desbloqueo_fecha_orden_recepcion = "";
      $folio_orden_recepcion = "";
      $ordRecepcionExists = $mapRecepcionExists->get($vBuy->token_compras);
      if ($ordRecepcionExists) {
        foreach ($ordRecepcionExists as $vOrdRec) {
          $folio_orden_recepcion = "ORDREC-".$JwtAuth->generarFolio($vOrdRec->folio_recepcion);
          $bloqueo_orden_recepcion = $vOrdRec->orden_bloqueada ? true : false;
          $desbloqueo_fecha_orden_recepcion = !$vOrdRec->orden_bloqueada ? $JwtAuth->mostrarUnixAFechaMexico($vOrdRec->fecha_desbloqueo) : '';
          $uuid_orden_recepcion = $vOrdRec->uuid_orden_recepcion;
        }
      }
    
      $orden_pago_token = "---";
      $orden_pago_folio = "---";
      $orden_pago_fecha_contabilizacion = "---";
      $orden_pago_bloqueo = false;
      $orden_pago_desbloqueo_fecha = "";
      $pagos_realizados_folio = "---";
      $pagos_realizados_fecha_contabilizacion = "---";
      $pagos_realizados_total = 0;
      $ordPagoExists = $mapPagoExists->get($vBuy->token_compras);
      //echo "ordPagoExists $ordPagoExists ";
      foreach ($ordPagoExists as $vOrdp) {
        $orden_pago_token = $vOrdp->token_ordenPago;
        $orden_pago_folio = "ORDP-".$JwtAuth->generarFolio($vOrdp->folio_ordenPago);
        $orden_pago_fecha_contabilizacion = !is_null($vOrdp->fecha_contabilizacion_ordenPago) && $vOrdp->fecha_contabilizacion_ordenPago != '' ? $JwtAuth->mostrarUnixAFechaMexico($vOrdp->fecha_contabilizacion_ordenPago) : "---";
        $orden_pago_bloqueo = $vOrdp->orden_bloqueada ? true : false;
        $orden_pago_desbloqueo_fecha = !$vOrdp->orden_bloqueada ? $JwtAuth->mostrarUnixAFechaMexico($vOrdp->fecha_desbloqueo) : '';
      
        $queryPagosDone = $mapPagosDone->get($vOrdp->token_ordenPago) ?? collect([]);
        foreach ($queryPagosDone as $vPayDone) {
          $pagos_realizados_folio = "PAGO-".$JwtAuth->generarFolio($vPayDone->folio_pagos);
          $pagos_realizados_fecha_contabilizacion = $JwtAuth->mostrarUnixAFechaMexico($vPayDone->fecha_contabilizacion);
          $pagos_realizados_total += $vPayDone->orden_pago_monto;
        }
      }

      $user_cancela = "";
      if ($vBuy->cancel_buy) {
        $queryUserCancel = $UsuarioCancelaMap->get($vBuy->cancela);
        $user_cancela = $vBuy->cancel_buy && $queryUserCancel ? $JwtAuth->desencriptarNombres($queryUserCancel->paterno, $queryUserCancel->materno, $queryUserCancel->nombre) : '';
      }

      //$fecha_contabilizacion_olduy->fecha_contabilizacion_old)." H:i:s ".date('Y-m-d H:i:s', $vBuy->fecha_contabilizacion_old)." gmdate ".gmdate('Y-m-d H:i:s', $vBuy->fecha_contabilizacion_old);
      //$fecha_contabilizacion = " date ".date('Y-m-d H:i:s', $vBuy->fecha_contabilizacion)." gmdate ".gmdate('Y-m-d H:i:s', $vBuy->fecha_contabilizacion);
      //$correct_fecha_cont = $JwtAuth->corregirTimestampUnixHistorico($vBuy->fecha_contabilizacion);
      //proveedor = date('d-m-Y', $vB

      $listaCompras[] = [
        "cfdi_complementoUUID" => $vBuy->cfdi_complementoUUID,
        //"cfdi_complementoUUID" => $cfdi_complementoUUID,
        "token_compras" => $vBuy->token_compras,
        "folio_compra" => "COMP-".$JwtAuth->generarFolio($vBuy->folio_compra).($vBuy->post_folio != NULL ? '-'.$vBuy->post_folio : ''),
        "fecha_registro" => $JwtAuth->mostrarUnixAFechaMexico($vBuy->fecha_sistemaCompras),
        "fecha_contabilizacion" => $JwtAuth->mostrarUnixAFechaMexico($vBuy->fecha_contabilizacion),//$fecha_contabilizacion." corregida ".$correct_fecha_cont,//date('d-m-Y', $vBuy->fecha_contabilizacion),
        //"fecha_contabilizacion_old" => $fecha_contabilizacion_old,
        //proveedor
        "proveedor_token" => $proveedor_token,
        "proveedor_folio" => $proveedor_folio,
        "proveedor_nombre" => $proveedor_nombre,
        "proveedor_nombre_comercial" => $proveedor_nombre_comercial,
        //credito
        "compra_a_credito" => !empty($vBuy->compra_a_credito) ? ($vBuy->compra_a_credito == "cred" ? "Crédito" : "contado") : "",
        "fecha_vencimiento" => $JwtAuth->mostrarUnixAFechaMexico($vBuy->fecha_vencimiento),//date('d-m-Y', $vBuy->fecha_vencimiento),
        //moneda
        "compra_moneda" => $vBuy->moneda,
        "compra_moneda_decimales" => $moneda_decimales,
        //importes
        "compra_subtotal" => "$" . number_format($totales_compra_subtotal, $moneda_decimales, '.', ','),
        "compra_descuento" => "$" . number_format($totales_compra_descuento, $moneda_decimales, '.', ','),
        "compra_retenciones" => "$" . number_format($totales_compra_retenciones, $moneda_decimales, '.', ','),
        "compra_traslados" => "$" . number_format($totales_compra_traslados, $moneda_decimales, '.', ','),
        "importe_total_compra" => "$" . number_format($totales_compra_importe, $moneda_decimales, '.', ','),
        //facturas
        "cfdi_reporte" => $vBuy->reporte,
        "cfdi_comprobante_version" => $cfdi_comprobante_version,
        "cfdi_comprobante_serie" => $cfdi_comprobante_serie,
        "cfdi_comprobante_folio" => $cfdi_comprobante_folio,
        "cfdi_comprobante_fecha" => $cfdi_comprobante_fecha,
        "forma_pago" => $vBuy->forma_pago ? $vBuy->forma_pago : "---",
        "cfdi_comprobante_forma_de_pago" => $cfdi_comprobante_forma_de_pago,
        "metodo_pago" => $vBuy->metodo_pago ? $vBuy->metodo_pago : "---",
        "cfdi_comprobante_metodo_de_pago" => $cfdi_comprobante_metodo_de_pago,
        "cfdi_comprobante_subtotal" => $cfdi_comprobante_subtotal,
        "cfdi_comprobante_moneda" => $cfdi_comprobante_moneda,
        "cfdi_comprobante_tipo_de_cambio" => $cfdi_comprobante_tipo_de_cambio,
        "cfdi_comprobante_total" => $cfdi_comprobante_total,
        "cfdi_comprobante_confirmacion" => $cfdi_comprobante_confirmacion,
        "cfdi_comprobante_tipo_de_comprobante" => $cfdi_comprobante_tipo_de_comprobante,
        "cfdi_complementoFechaTimbrado" => $cfdi_complementoFechaTimbrado,
        "aplica_recepcion_facturas" => $vBuy->aplica_recepcion_facturas,
        "recibeFactura" => $vBuy->recibeFactura ? true : false,
        "facturaXml" => !empty($vBuy->facturaXml) ? $JwtAuth->desencriptar($vBuy->facturaXml) : '',
        "urlFactXml" => !empty($vBuy->facturaXml) ? "https://downloads.sos-mexico.com.mx/compras/" . "COMP-" . $JwtAuth->generarFolio($vBuy->folio_compra) . "/factura_xml" : '',
        "facturaPdf" => !empty($vBuy->facturaPdf) ? $JwtAuth->desencriptar($vBuy->facturaPdf) : '',
        "urlFactPdf" => !empty($vBuy->facturaPdf) ? "https://downloads.sos-mexico.com.mx/compras/" . "COMP-" . $JwtAuth->generarFolio($vBuy->folio_compra) . "/factura_pdf" : '',
        "evidenciaSAT" => !empty($vBuy->evidenciaSAT) ? $JwtAuth->desencriptar($vBuy->evidenciaSAT) : '',
        "urlEvdSAT" => !empty($vBuy->evidenciaSAT) ? "https://downloads.sos-mexico.com.mx/compras/" . "COMP-" . $JwtAuth->generarFolio($vBuy->folio_compra) . "/evidencia_sat" : '',
        //"cfdi_documentos" => $vBuy->documentos,
        //recepcion
        "articulos_recibidos" => $total_art_recibidos,
        "total_articulos" => count($queryDetailsTotal),
        "articulos_recibidos_comparativa" => "$total_art_recibidos / ".count($queryDetailsTotal),
        "recepcionCollapsed" => true,
        
        "lugarSalidaTipo" => $lugarSalidaTipo,
        "lugar_salida_prov_token" => $lugar_salida_prov_token,
        "lugar_salida_prov_direccion" => $lugar_salida_prov_direccion,
        "fecha_tentativa_salida" => $fecha_tentativa_salida,
        "fecha_real_salida" => $fecha_real_salida,

        "lugarRecepcionTipo" => $lugarRecepcionTipo,
        "recepcion_estab_token" => $recepcion_estab_token,
        "recepcion_estab_direccion" => $recepcion_estab_direccion,
        "fecha_tentativa_recepcion" => $fecha_tentativa_recepcion,
        "fecha_real_recepcion" => $fecha_real_recepcion,

        "existe_orden_recepcion" => $ordRecepcionExists ? true : false,
        "folio_orden_recepcion" => $folio_orden_recepcion,
        "bloqueo_orden_recepcion" => $bloqueo_orden_recepcion,
        "desbloqueo_fecha_orden_recepcion" => $desbloqueo_fecha_orden_recepcion,
        "uuid_orden_recepcion" => $uuid_orden_recepcion,
        //orden de pago 
        "existe_orden_pago" => count($ordPagoExists) > 0 ? true : false,
        "token_orden_pago" => $orden_pago_token,
        "folio_orden_pago" => $orden_pago_folio,
        "fecha_contabilizacion_orden_pago" => $orden_pago_fecha_contabilizacion,
        "orden_pago_complete" => $orden_pago_folio == '---' ? '---' : "$orden_pago_folio $orden_pago_fecha_contabilizacion",
        "bloqueo_orden_pago" => $orden_pago_bloqueo,
        "desbloqueo_fecha_orden_pago" => $orden_pago_desbloqueo_fecha,
        "pagos_realizados_folio" => $pagos_realizados_folio,
        "pagos_realizados_fecha_contabilizacion" => $pagos_realizados_fecha_contabilizacion,
        "pagos_realizados_total" => $pagos_realizados_total,
        "pagos_realizados_complete" => $pagos_realizados_folio == '---' ? '---' : "$pagos_realizados_folio $pagos_realizados_fecha_contabilizacion",
        //autorizacion 
        "status_autorizacion" => $vBuy->status_autorizacion ? true : false,
        "user_autoriza" => $user_autoriza,
        //cancelacion cancel_buy
        "cancel_buy" => (bool)$vBuy->cancel_buy,
        "cancela" => $vBuy->cancel_buy ? $user_cancela : '',
        "fecha_cont_cancelacion" => $vBuy->cancel_buy ? $JwtAuth->mostrarUnixAFechaMexico($vBuy->fecha_cont_cancelacion) : '',
        "compra_comentarios_cancelacion" => $vBuy->cancel_buy ? $JwtAuth->desencriptar($vBuy->compra_comentarios_cancelacion) : '',
        //periodicidad de compra
        //"periodicidadCompra" => $vBuy->periodicidadCompra,
        //"repeticionPeriodo" => $vBuy->repeticionPeriodo,
        //"tipoPeriodo" => $vBuy->tipoPeriodo,
        //"fechaFinPeriodo" => $vBuy->fechaFinPeriodo,
        //"varImporte" => $vBuy->varImporte,
        //desglose
        "ver_seccion_compra" => false,
        "desglose_compra" => [],
        //otros
        "recepcionPago" => $vBuy->recepcionPago,
        "recibeProducto" => $vBuy->recibeProducto ? true : false,// si es TRUE genera orden de pago, si es FALSE no
        "usuario_comprador" => $user_compra,
      ];
    }

    return $listaCompras;
  }

  public function desgloseSoliDescuento(Request $request){
    $empresa = $request->get('malchut_ctx')->malchut_hotam;
    $usuario = $request->get('user_auth')->keter_davidic;

    if (!$empresa) {
      return response()->json(['status' => 'error','message' => 'Usuario no autenticado, debe seleccionar una empresa'], 428);
    }

    if (!$usuario) {
      return response()->json(['status' => 'error','message' => 'Usuario no autenticado'], 401);
    }

    $validate = \Validator::make($request->all(),[
      'token_solicitud_descuento' => 'required|string'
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
      $solicitud_descuento = $request->input('token_solicitud_descuento');

      $dSoli = DB::table("eegr_compras_solicitud_descuento AS descu")
      ->join("main_empresas AS emp", "descu.empresa", "=", "emp.id")
      ->join("main_empresa_usuario AS empuser", "emp.id", "=", "empuser.empresa")
      ->join("teci_usuarios_catalogo AS users", "empuser.usuario", "=", "users.id")
      ->where([
        "descu.token_solicitud_descuento" => $solicitud_descuento, 
        "emp.empresa_token" => $empresa, 
        "users.usuario_token" => $usuario
      ])
      ->select(
        "descu.id AS id_soli_desc",
        "descu.*",
        "emp.*"
      )
      ->first();

      if (!$dSoli) {
        $dataMensaje = array(
          'code' => 200,
          'status' => 'error',
          'message' => 'No se encontraron solicitudes de descuento registradas'
        );
      } else {
        $descuento_desglose = [];
        
        $desc_buy_folio = 'COMPDESC-'.$JwtAuth->generarFolio($dSoli->folio_solicitud_descuento);
  
        $userSolicita = DB::table("teci_usuarios_catalogo")->where("id",$dSoli->usuario_solicitante)->value("usuario_alias");
        $aliasSolicita = $JwtAuth->desencriptar($userSolicita);
  
        $aliasAutoriza = '';
        if ($dSoli->usuario_autoriza) {
          $userAutoriza = DB::table("teci_usuarios_catalogo")->where("id",$dSoli->usuario_autoriza)->value("usuario_alias");
          $aliasAutoriza = $JwtAuth->desencriptar($userAutoriza);
        }
        $comentarios_autorizacion = $JwtAuth->desencriptar($dSoli->comentarios_autorizacion) ?? '';
  
        $facturaXml = $JwtAuth->desencriptar($dSoli->facturaXml) ?? '';
        $urlFactXml = !empty($dSoli->facturaXml) ? "https://downloads.sos-mexico.com.mx/solicitud_descuento/$dSoli->token_solicitud_descuento/factura_xml" : '';
        $facturaPdf = $JwtAuth->desencriptar($dSoli->facturaPdf) ?? '';
        $urlFactPdf = !empty($dSoli->facturaPdf) ? "https://downloads.sos-mexico.com.mx/solicitud_descuento/$dSoli->token_solicitud_descuento/factura_pdf" : '';
        $evidenciaSAT = $JwtAuth->desencriptar($dSoli->evidenciaSAT) ?? ''; 
        $urlEvdSAT = !empty($dSoli->evidenciaSAT) ? "https://downloads.sos-mexico.com.mx/solicitud_descuento/$dSoli->token_solicitud_descuento/evidencia_sat" : '';

        $dataCFDIComprobante = [];
        $dataCFDIRelacionados = [];
        $dataCFDIEmisor = [];
        $dataCFDIReceptor = [];
        $dataCFDIConceptos = [];
        $dataCFDIImpuestosRetenidosLista = [];
        $dataCFDIImpuestosTrasladadosLista = [];
        $dataCFDIComplemento = [];

        $vCFDI = DB::table('cfdi_comprobantes_fiscales AS cfd')
        ->join("cfdi_vinculacion_descuentos_compras AS vinc_desc", "cfd.id", "=", "vinc_desc.comprobante_fiscal")
        ->whereNull("vinc_desc.compra_vinculada")
        ->where("vinc_desc.descuento_vinculado",$dSoli->id_soli_desc)
        ->select("cfd.*")
        ->first();
        
        if ($vCFDI) {
          $dataCFDIComprobante[] = array("title" => 'Versión',"content" => $vCFDI->cfdi_comprobante_version);
          $dataCFDIComprobante[] = array("title" => 'Serie',"content" => $vCFDI->cfdi_comprobante_serie);
          $dataCFDIComprobante[] = array("title" => 'Folio',"content" => $vCFDI->cfdi_comprobante_folio);
          $dataCFDIComprobante[] = array("title" => 'Fecha',"content" => $vCFDI->cfdi_comprobante_fecha);
          $dataCFDIComprobante[] = array("title" => 'Forma de pago',"content" => $vCFDI->cfdi_comprobante_forma_de_pago);
          $dataCFDIComprobante[] = array("title" => 'Método de Pago',"content" => $vCFDI->cfdi_comprobante_metodo_de_pago);
          $dataCFDIComprobante[] = array("title" => 'Subtotal',"content" => $vCFDI->cfdi_comprobante_subtotal);
          $dataCFDIComprobante[] = array("title" => 'Descuento',"content" => $vCFDI->cfdi_comprobante_descuento);
          $dataCFDIComprobante[] = array("title" => 'Moneda',"content" => $vCFDI->cfdi_comprobante_moneda);
          $dataCFDIComprobante[] = array("title" => 'Tipo de cambio',"content" => $vCFDI->cfdi_comprobante_tipo_de_cambio);
          $dataCFDIComprobante[] = array("title" => 'Total',"content" => $vCFDI->cfdi_comprobante_total);
          $dataCFDIComprobante[] = array("title" => 'Confirmación',"content" => $vCFDI->cfdi_comprobante_confirmacion);
          $dataCFDIComprobante[] = array("title" => 'Tipo de comprobante',"content" => $vCFDI->cfdi_comprobante_tipo_de_comprobante);
          $dataCFDIComprobante[] = array("title" => 'Lugar de Expedición',"content" => $vCFDI->cfdi_comprobante_lugar_de_expedicion);
          $dataCFDIComprobante[] = array("title" => 'No de certificado',"content" => $vCFDI->cfdi_comprobante_no_de_certificado);
          $dataCFDIComprobante[] = array("title" => 'Sello',"content" => $vCFDI->cfdi_comprobante_sello);
          $dataCFDIComprobante[] = array("title" => 'Certificado',"content" => $vCFDI->cfdi_comprobante_certificado);
          
          $dataCFDIRelacionados[] = array("title" => 'Tipo de relación',"content" => $vCFDI->cfdi_relacionados_tipo_de_relacion);
          
          $dataUUIDsRelacionados = [];
          $cfdiQueryRelacionadosUUIDS = DB::table('cfdi_comprobantes_relacionados_facts')
          ->where("comprobante_fiscal",$vCFDI->id)
          ->get();

          foreach ($cfdiQueryRelacionadosUUIDS as $uuidsRel) {
            $dataUUIDsRelacionados[] = [
              'UUID' => $uuidsRel->uuid_relacionado
            ];
          }
          $dataCFDIRelacionados[] = array("title" => 'UUIDS',"content" => $dataUUIDsRelacionados);

          $dataCFDIEmisor[] = array("title" => 'Rfc del emisor',"content" => $vCFDI->cfdi_emisor_rfc);
          $dataCFDIEmisor[] = array("title" => 'Nombre del emisor',"content" => $vCFDI->cfdi_emisor_nombre);
          $dataCFDIEmisor[] = array("title" => 'Regimen fiscal del emisor',"content" => $vCFDI->cfdi_emisor_regimen_fiscal);

          $dataCFDIReceptor[] = array("title" => 'Rfc del receptor',"content" => $vCFDI->cfdi_receptor_rfc);
          $dataCFDIReceptor[] = array("title" => 'Uso del CFDI',"content" => $vCFDI->cfdi_receptor_uso_del_cfdi);

          $num_lista = 1;
          $conceptsCFDI = DB::table('cfdi_comprobantes_conceptos')
          ->where("comprobante_fiscal",$vCFDI->id)
          ->get();

          foreach ($conceptsCFDI as $vCFDcl) {
            //eegr_compras_cfdi_detalle_impuestos
            $impRetenciones = [];
            $impCFDRete = DB::table('eegr_compras_cfdi_detalle_impuestos')
            ->where([
              "retencion_traslado" => "rete",
              "uuid_cfdi_detalle" => $vCFDcl->uuid_cfdi_detalle,
              "solicitud_descuento" => $dSoli->id_soli_desc
            ])
            ->get();

            foreach ($impCFDRete as $cfdReteImp) {
              $impRetenciones[] = [
                'uuid_buydet_impuestos' => $cfdReteImp->uuid_buydet_impuestos,
                'solicitud_descuento' => $cfdReteImp->solicitud_descuento,
                'uuid_cfdi_detalle' => $cfdReteImp->uuid_cfdi_detalle,
                'base' => $cfdReteImp->base,
                'impuesto' => $cfdReteImp->impuesto,
                'tipoFactor' => $cfdReteImp->tipoFactor,
                'tasaOCuota' => $cfdReteImp->tasaOCuota,
                'importe' => $cfdReteImp->importe,
              ];
            }

            $impTraslados = [];
            $impCFDRete = DB::table('eegr_compras_cfdi_detalle_impuestos')
            ->where([
              "retencion_traslado" => "tras",
              "uuid_cfdi_detalle" => $vCFDcl->uuid_cfdi_detalle,
              "solicitud_descuento" => $dSoli->id_soli_desc
            ])
            ->get();

            foreach ($impCFDRete as $cfdReteImp) {
              $impTraslados[] = [
                'uuid_buydet_impuestos' => $cfdReteImp->uuid_buydet_impuestos,
                'solicitud_descuento' => $cfdReteImp->solicitud_descuento,
                'uuid_cfdi_detalle' => $cfdReteImp->uuid_cfdi_detalle,
                'base' => $cfdReteImp->base,
                'impuesto' => $cfdReteImp->impuesto,
                'tipoFactor' => $cfdReteImp->tipoFactor,
                'tasaOCuota' => $cfdReteImp->tasaOCuota,
                'importe' => $cfdReteImp->importe,
              ];
            }

            $dataCFDIConceptos[] = [
              "num_lista" => $num_lista,
              "uuid_cfdi_detalle" => $vCFDcl->uuid_cfdi_detalle,
              "NoIdentificacion" => $vCFDcl->NoIdentificacion,
              "ObjetoImp" => $vCFDcl->ObjetoImp,
              "ClaveProdServ" => $vCFDcl->ClaveProdServ,
              "Cantidad" => $vCFDcl->Cantidad,
              "ClaveUnidad" => $vCFDcl->ClaveUnidad,
              "Unidad" => $vCFDcl->Unidad,
              "Descripcion" => $vCFDcl->Descripcion,
              "ValorUnitario" => $vCFDcl->ValorUnitario,
              "Descuento" => $vCFDcl->Descuento,
              "Importe" => $vCFDcl->Importe,
              "TotalRetenciones" => $vCFDcl->TotalRetenciones,
              "retenciones" => $impRetenciones,
              "TotalTraslados" => $vCFDcl->TotalTraslados,
              "traslados" => $impTraslados,
              "Subtotal" => $vCFDcl->Subtotal,
              "partida_relacionada" => $this->desglosePartidaSoliDescuento($dSoli->id_soli_desc,$vCFDcl->uuid_cfdi_detalle,$JwtAuth)
            ]; 
            ++$num_lista;
          }

          $dataCFDIComplemento[] = array("title" => 'UUID',"content" => $vCFDI->cfdi_complementoUUID);
          $dataCFDIComplemento[] = array("title" => 'Versión',"content" => $vCFDI->cfdi_complementoVersion);
          $dataCFDIComplemento[] = array("title" => 'FechaTimbrado',"content" => $vCFDI->cfdi_complementoFechaTimbrado);
          $dataCFDIComplemento[] = array("title" => 'RfcProvCertif',"content" => $vCFDI->cfdi_complementoRfcProvCertif);
          $dataCFDIComplemento[] = array("title" => 'NoCertificadoSAT',"content" => $vCFDI->cfdi_complementoNoCertificadoSAT);
          $dataCFDIComplemento[] = array("title" => 'SelloCFD',"content" => $vCFDI->cfdi_complementoSelloCFD);
          $dataCFDIComplemento[] = array("title" => 'SelloSAT',"content" => $vCFDI->cfdi_complementoSelloSAT);
        }
  
        $descBuyVinc = DB::table('eegr_compras_solicitud_descuento_compras_vinc AS descVincBuy')
        ->join("eegr_compras AS buy", "descVincBuy.compra_relacionada", "=", "buy.id")
        ->join("cfdi_vinculacion_compras AS vinc_buy", "buy.id", "=", "vinc_buy.compra_vinculada")
        ->join("cfdi_comprobantes_fiscales AS cfd", "vinc_buy.comprobante_fiscal", "=", "cfd.id")
        ->where("descVincBuy.solicitud_descuento_relacionada",$dSoli->id_soli_desc)
        ->select("cfd.cfdi_complementoUUID","buy.status_cancelacion AS cancel_buy","buy.*")
        ->get();

        $comprasVinculadas = $this->desgSoliDescEachBuy($descBuyVinc,$JwtAuth);
        
        $descuentoDesglose = [];
        $descDesData = DB::table("eegr_compras_solicitud_descuento_desglose AS descDesg")
        ->join("eegr_compras AS buy", "descDesg.compra_relacionada", "=", "buy.id")
        ->where("solicitud_descuento_relacionada",$dSoli->id_soli_desc)
        ->select("descDesg.id AS id_desc_desg","descDesg.*","buy.*")
        ->get();

        foreach ($descDesData as $vDesg) {
          $descuentoRetenciones = [];
          $queryRetencDesc = DB::table("eegr_compras_solicitud_descuento_impuestos AS ret_desc")
          ->join("cont_impuestos_catalogo AS impcat", "ret_desc.impuesto_relacionado", "=", "impcat.id")
          ->where([
            'ret_desc.desglose_descuento_relacionada' => $vDesg->id_desc_desg,
            'ret_desc.solicitud_descuento_relacionada' => $dSoli->id_soli_desc,
            'ret_desc.retencion_traslado' => 'rete'
          ])
          ->select(
            'impcat.token_catalogo_impuesto',
            'impcat.folio_impuesto',
            'impcat.post_folio',
            'impcat.abreviacion_impuesto',
            'ret_desc.token_imp_descuento',
            'ret_desc.base',
            'ret_desc.impuesto',
            'ret_desc.tipo_factor',
            'ret_desc.tasa_cuota',
            'ret_desc.importe'
          )
          ->first();

          if ($queryRetencDesc) {
            $folio_ret_imp_cat = 'IMP-'.$JwtAuth->generarFolio($queryRetencDesc->folio_impuesto).(!empty($queryRetencDesc->post_folio) && !is_null($queryRetencDesc->post_folio) ? '-'.$queryRetencDesc->post_folio : '');
            $descuentoRetenciones[] = [
              "token_imp_descuento" => $queryRetencDesc->token_imp_descuento,
              "Base" => $queryRetencDesc->base,
              "Impuesto" => $queryRetencDesc->impuesto,
              "TipoFactor" => $queryRetencDesc->tipo_factor,
              "TasaOCuota" => $queryRetencDesc->tasa_cuota,
              "Importe" => $queryRetencDesc->importe,
              "impuesto_relacionado_token" => $queryRetencDesc->token_catalogo_impuesto,
              "impuesto_relacionado_folio" => $folio_ret_imp_cat,
              "impuesto_relacionado_abreviacion" => $JwtAuth->desencriptar($queryRetencDesc->abreviacion_impuesto),
            ]; 
          }

          $descuentoTraslados = [];
          $queryTrasDesc = DB::table("eegr_compras_solicitud_descuento_impuestos AS ret_desc")
          ->join("cont_impuestos_catalogo AS impcat", "ret_desc.impuesto_relacionado", "=", "impcat.id")
          ->where([
            'ret_desc.desglose_descuento_relacionada' => $vDesg->id_desc_desg,
            'ret_desc.solicitud_descuento_relacionada' => $dSoli->id_soli_desc,
            'ret_desc.retencion_traslado' => 'tras'
          ])
          ->select(
            'impcat.token_catalogo_impuesto',
            'impcat.folio_impuesto',
            'impcat.post_folio',
            'impcat.abreviacion_impuesto',
            'ret_desc.token_imp_descuento',
            'ret_desc.base',
            'ret_desc.impuesto',
            'ret_desc.tipo_factor',
            'ret_desc.tasa_cuota',
            'ret_desc.importe'
          )
          ->first();

          if ($queryTrasDesc) {
            $folio_tras_imp_cat = 'IMP-'.$JwtAuth->generarFolio($queryTrasDesc->folio_impuesto).(!empty($queryTrasDesc->post_folio) && !is_null($queryTrasDesc->post_folio) ? '-'.$queryTrasDesc->post_folio : '');
            $descuentoTraslados[] = [
              "token_imp_descuento" => $queryTrasDesc->token_imp_descuento,
              "Base" => $queryTrasDesc->base,
              "Impuesto" => $queryTrasDesc->impuesto,
              "TipoFactor" => $queryTrasDesc->tipo_factor,
              "TasaOCuota" => $queryTrasDesc->tasa_cuota,
              "Importe" => $queryTrasDesc->importe,
              "impuesto_relacionado_token" => $queryTrasDesc->token_catalogo_impuesto,
              "impuesto_relacionado_folio" => $folio_tras_imp_cat,
              "impuesto_relacionado_abreviacion" => $JwtAuth->desencriptar($queryTrasDesc->abreviacion_impuesto),
            ]; 
          }

          $compra_relacionada = "COMP-".$JwtAuth->generarFolio($vDesg->folio_compra).($vDesg->post_folio != NULL ? '-'.$vDesg->post_folio : '');
    
          $producto = '';
          if ($vDesg->producto) {
            $producto = $this->obtenerProductoNombre($vDesg->producto,$JwtAuth);
          }
    
          $servicio = '';
          if ($vDesg->servicio) {
            $servicio = $this->obtenerServicioNombre($vDesg->servicio,$JwtAuth);
          }
    
          $moneda_code = $vDesg->moneda_descuento;
          $moneda_decimales = $JwtAuth->getMonedaAPI($vDesg->moneda_descuento);
    
          $precio_unitario = $vDesg->precio_unitario * $vDesg->tipo_de_cambio_descuento;
          $descuento = $vDesg->descuento * $vDesg->tipo_de_cambio_descuento;
          $retenciones_total = $vDesg->retenciones_total * $vDesg->tipo_de_cambio_descuento;
          $traslados_total = $vDesg->traslados_total * $vDesg->tipo_de_cambio_descuento;

          $descuentoDesglose[] = [
            "token_descuento_desglose"         => $vDesg->token_descuento_desglose,
            "solicitud_descuento_relacionada"  => $vDesg->solicitud_descuento_relacionada,
            "compra_relacionada"               => $compra_relacionada,
            "detalle_compra_relacionada"       => $vDesg->detalle_compra_relacionada,
            "concepto_cfdi"                    => $JwtAuth->desencriptar($vDesg->concepto_cfdi),
            "producto"                         => $producto,
            "servicio"                         => $servicio,
            "moneda_descuento"                 => $vDesg->moneda_descuento,
            "tipo_de_cambio_descuento"         => $vDesg->tipo_de_cambio_descuento,
            "precio_unitario"                  => "$" . number_format($precio_unitario, $moneda_decimales, '.', ',')." $moneda_code",
            "cantidad"                         => $vDesg->cantidad,
            "unidad_medida"                    => $vDesg->unidad_medida,
            "descuento"                        => "$" . number_format($descuento, $moneda_decimales, '.', ',')." $moneda_code",
            "retenciones_total"                => "$" . number_format($retenciones_total, $moneda_decimales, '.', ',')." $moneda_code",
            "retenciones"                      => $descuentoRetenciones,
            "traslados_total"                  => "$" . number_format($traslados_total, $moneda_decimales, '.', ',')." $moneda_code",
            "traslados"                        => $descuentoTraslados
          ]; 
        }

        $descAnexos = [];
        $queryDocsIMSSAport = DB::table("sos_documentos")
        ->where([
          "solicitud_descuento" => $dSoli->id_soli_desc,
          "status_documento" => TRUE,
        ])
        ->get();

        foreach ($queryDocsIMSSAport as $xDoc) {
          $nombre = $JwtAuth->desencriptar($xDoc->nombre_documento);
          $extension = strtolower(pathinfo($nombre, PATHINFO_EXTENSION));

          $descAnexos[] = [
            "token_documento" => $xDoc->token_documento,
            "tipo_documental" => $xDoc->tipo_documento,
            "extension" => $extension,
            "name_documento" => $nombre,
            "url" => "https://downloads.sos-mexico.com.mx/compras_solicitudes_descuento/$desc_buy_folio/$xDoc->token_documento",
            "eliminacion_proceso" => false
          ];
        }
        
        $moneda_code = $dSoli->descuento_moneda;
        $moneda_decimales = $JwtAuth->getMonedaAPI($dSoli->descuento_moneda);
  
        $monto_solicitado = $dSoli->monto_solicitado * $dSoli->descuento_tipo_cambio;
        $monto_final = $dSoli->monto_final * $dSoli->descuento_tipo_cambio;

        $descuento_desglose[] = [
          "token_solicitud_descuento" => $dSoli->token_solicitud_descuento,
          "folio_solicitud_descuento" => $desc_buy_folio,
          "fecha_contabilizacion_solicitud" => $JwtAuth->mostrarUnixAFechaMexico($dSoli->fecha_contabilizacion_solicitud),
          //"monto_original" => $dSoli->monto_original,
          "monto_solicitado" => "$" . number_format($monto_solicitado, $moneda_decimales, '.', ',')." $moneda_code",
          //"porcentaje_solicitado" => $dSoli->porcentaje_solicitado,
          "monto_final" => "$" . number_format($monto_final, $moneda_decimales, '.', ',')." $moneda_code",
          "usuario_solicitante" => $aliasSolicita,
          "motivo" => $JwtAuth->desencriptar($dSoli->motivo),
          
          "estado" => $dSoli->estado,
          "usuario_autoriza" => $aliasAutoriza,
          "comentarios_autorizacion" => $comentarios_autorizacion,
          "fecha_contabilizacion_mov_aprobacion" => $JwtAuth->mostrarUnixAFechaMexico($dSoli->fecha_contabilizacion_mov_aprobacion),
          
          "facturaXml" => $facturaXml,
          "urlFactXml" => $urlFactXml,
          "facturaPdf" => $facturaPdf,
          "urlFactPdf" => $urlFactPdf,
          "evidenciaSAT" => $evidenciaSAT,
          "urlEvdSAT" => $urlEvdSAT,
          "root_tkn" => $dSoli->root_tkn,
          "comprasVinculadas" => $comprasVinculadas,
          "anexos" => $descAnexos,
          //cfdi
          "dataCFDIComprobante" => $dataCFDIComprobante,
          "dataCFDIRelacionados" => $dataCFDIRelacionados,
          "dataCFDIEmisor" => $dataCFDIEmisor,
          "dataCFDIReceptor" => $dataCFDIReceptor,
          "dataCFDIConceptos" => $dataCFDIConceptos, 
          "dataCFDIImpuestosRetenidosLista" => $dataCFDIImpuestosRetenidosLista,
          "dataCFDIImpuestosTrasladadosLista" => $dataCFDIImpuestosTrasladadosLista,
          "dataCFDIComplemento" => $dataCFDIComplemento,
          //desglose
          "descuentoDesglose" => $descuentoDesglose
        ]; 

        $dataMensaje = array(
          'code' => 200,
          'status' => 'success',
          'descuento_desglose' => $descuento_desglose,
        );
      }
    }
    return response()->json($dataMensaje, $dataMensaje['code']);
  }

  //procesos previos para registro 
  private function cfdiConceptosCompra($id_cfdi,$concepto_cfdi){
    $cfdiConceptoQuery = DB::table("cfdi_comprobantes_conceptos")
    ->where([
      'comprobante_fiscal' => $id_cfdi,
      'Descripcion' => $concepto_cfdi
    ])
    ->first();
  
    return $cfdiConceptoQuery;
  }

  private function desgloseCompletoCompra($partidasCompras,$JwtAuth){
    $dataPartidas = array();
    $num_lista = 1;
    foreach ($partidasCompras as $vDet) {
      $moneda_decimales = $JwtAuth->getMonedaAPI($vDet->moneda_buy);
      $subtotal = (floatval($vDet->precio_unitario) * floatval($vDet->tipo_de_cambio_detalle_compra)) * $vDet->cantidad;
      //echo floatval($vDet->descuento);
      $importe_total = $subtotal - $vDet->descuento + floatval($vDet->traslados_total) - floatval($vDet->retenciones_total);

      $totalDetComp = number_format($subtotal,$moneda_decimales,'.', ',');
      $totalDetCompFormat = number_format($subtotal - $vDet->descuento,$moneda_decimales,'.', ',');

      $format_precio_unitario = number_format($vDet->precio_unitario,$moneda_decimales,'.', ',');
      $format_descuento = number_format($vDet->descuento,$moneda_decimales,'.', ',');
      $format_retenciones = number_format($vDet->retenciones_total,$moneda_decimales,'.', ',');
      $format_traslados = number_format($vDet->traslados_total,$moneda_decimales,'.', ',');
      $format_total = number_format($importe_total,$moneda_decimales,'.', ',');

      $articulo_homologado_token = "";
      $articulo_homologado_folio = "";
      $articulo_homologado_nombre = "";
      $identificador = "";
      $imgArticulo = "";
      $clasificacion = "";

      if (!is_null($vDet->producto)) {
        $identificador = "Producto";
        $imgArticulo = "./assets/images/catalogos/default_producto.jpg";
        $vProd = DB::table("in_egr_catalogo_productos as catprod")
        ->join('sos_ps_genero as gen', 'catprod.genero', '=', 'gen.id')
        ->where('catprod.id',$vDet->producto)
        ->first();

        if ($vProd) {
          $articulo_homologado_token = $vProd->token_cat_productos;
          $articulo_homologado_folio = $vProd->folio_sistema != NULL && $vProd->folio_sistema != "" ? ('PROD-' . ($vProd->post_folio == NULL ? $JwtAuth->generarFolio($vProd->folio_sistema) : $JwtAuth->generarFolio($vProd->folio_sistema) . '-' . $vProd->post_folio)) : 'PROD-TEMP-' . $JwtAuth->generarFolio($vProd->temps_folio);
          $articulo_homologado_nombre = $JwtAuth->desencriptar($vProd->producto);
          $clasificacion = $JwtAuth->generar($vProd->clasificacion) . '-' . $JwtAuth->generar($vProd->folio_genero) . '-' . $JwtAuth->generar($vProd->folio_sistema);
        }
      } 
      
      if (!is_null($vDet->servicio)) {
        $identificador = "Servicio";
        $imgArticulo = "./assets/images/catalogos/default_servicio.jpg";
        $vServ = DB::table("in_egr_catalogo_servicios as catserv")
        ->join('sos_ps_genero as gen', 'catserv.genero', '=', 'gen.id')
        ->where('catserv.id',$vDet->servicio)
        ->first();

        if ($vServ) {
          $articulo_homologado_token = $vServ->token_cat_servicios;
          $articulo_homologado_folio = $vServ->folio_sistema != NULL && $vServ->folio_sistema != "" ? ('SERV-'.($vServ->post_folio == NULL ? $JwtAuth->generarFolio($vServ->folio_sistema) : $JwtAuth->generarFolio($vServ->folio_sistema).'-'.$vServ->post_folio)):
          'SERV-TEMP-'.$JwtAuth->generarFolio($vServ->temps_folio);
          $articulo_homologado_nombre = $JwtAuth->desencriptar($vServ->servicio);
          $clasificacion = $JwtAuth->generar($vServ->clasificacion) . '-' . $JwtAuth->generar($vServ->folio_genero) . '-' . $JwtAuth->generar($vServ->folio_sistema);
        }
      }
      
      $detail_retenciones = array();
      $queryRetencBuy = DB::table("eegr_compras_detalle_impuestos AS ret_buy")
      ->join("cont_impuestos_catalogo AS impcat", "ret_buy.impuesto_relacionado", "=", "impcat.id")
      ->where("ret_buy.retencion_traslado","rete")
      ->where('ret_buy.detalle_compra',$vDet->id_partida)
      ->select('impcat.token_catalogo_impuesto','impcat.folio_impuesto','impcat.post_folio','impcat.abreviacion_impuesto','ret_buy.token_imp_det_buy','ret_buy.base','ret_buy.impuesto','ret_buy.tipo_factor','ret_buy.tasa_cuota','ret_buy.importe')
      ->first();
      if ($queryRetencBuy) {
        $folio_impuesto = 'IMP-'.$JwtAuth->generarFolio($queryRetencBuy->folio_impuesto).(!empty($queryRetencBuy->post_folio) && !is_null($queryRetencBuy->post_folio) ? '-'.$queryRetencBuy->post_folio : '');
        $row_ret = array(
          "token_imp_det_buy" => $queryRetencBuy->token_imp_det_buy,
          "Base" => $queryRetencBuy->base,
          "Impuesto" => $queryRetencBuy->impuesto,
          "TipoFactor" => $queryRetencBuy->tipo_factor,
          "TasaOCuota" => $queryRetencBuy->tasa_cuota,
          "Importe" => $queryRetencBuy->importe,
          "impuesto_relacionado_token" => $queryRetencBuy->token_catalogo_impuesto,
          "impuesto_relacionado_folio" => $folio_impuesto,
          "impuesto_relacionado_abreviacion" => $JwtAuth->desencriptar($queryRetencBuy->abreviacion_impuesto),
        );
        $detail_retenciones[] = $row_ret;
      }

      $detail_traslados = array();
      $queryTrasBuy = DB::table("eegr_compras_detalle_impuestos AS tras_buy")
      ->join("cont_impuestos_catalogo AS impcat", "tras_buy.impuesto_relacionado", "=", "impcat.id")
      ->where("tras_buy.retencion_traslado","tras")
      ->where('tras_buy.detalle_compra',$vDet->id_partida)
      ->select('impcat.token_catalogo_impuesto','impcat.folio_impuesto','impcat.post_folio','impcat.abreviacion_impuesto','tras_buy.token_imp_det_buy','tras_buy.base','tras_buy.impuesto','tras_buy.tipo_factor','tras_buy.tasa_cuota','tras_buy.importe')
      ->first();
      if ($queryTrasBuy) {
        $folio_impuesto_tras = 'IMP-'.$JwtAuth->generarFolio($queryTrasBuy->folio_impuesto).(!empty($queryTrasBuy->post_folio) && !is_null($queryTrasBuy->post_folio) ? '-'.$queryTrasBuy->post_folio : '');
        $row_tras = array(
          "token_imp_det_buy" => $queryTrasBuy->token_imp_det_buy,
          "Base" => $queryTrasBuy->base,
          "Impuesto" => $queryTrasBuy->impuesto,
          "TipoFactor" => $queryTrasBuy->tipo_factor,
          "TasaOCuota" => $queryTrasBuy->tasa_cuota,
          "Importe" => $queryTrasBuy->importe,
          "impuesto_relacionado_token" => $queryTrasBuy->token_catalogo_impuesto,
          "impuesto_relacionado_folio" => $folio_impuesto_tras,
          "impuesto_relacionado_abreviacion" => $JwtAuth->desencriptar($queryTrasBuy->abreviacion_impuesto),
        );
        $detail_traslados[] = $row_tras;
      }

      $listActivosFijos = ActivosFijosModelo::join("eegr_compras_detalle AS detbuy", "eegr_activos_fijos_catalogo.id", "=", "detbuy.activo_fijo")
      ->where('eegr_activos_fijos_catalogo.activo_status',TRUE)
      ->where('detbuy.token_detcompra',$vDet->token_detcompra)
      ->select('eegr_activos_fijos_catalogo.token_act_fijos','eegr_activos_fijos_catalogo.folio_activo','eegr_activos_fijos_catalogo.categoria')
      ->first();
      $activos_fijos_token = $listActivosFijos ? $listActivosFijos->token_act_fijos : '';
      $activos_fijos_folio = $listActivosFijos ? "ACTF-".$JwtAuth->generarFolio($listActivosFijos->folio_activo) : '';

      if ($listActivosFijos) {
        switch ($listActivosFijos->categoria) {
          case 'act_cat_1':
            $activos_fijos_categoria = 'Terrenos y edificios industriales';
            break;
          case 'act_cat_2':
            $activos_fijos_categoria = 'Maquinaria y equipo de producción';
            break;
          case 'act_cat_3':
            $activos_fijos_categoria = 'Vehículos de transporte y distribución';
            break;
          case 'act_cat_4':
            $activos_fijos_categoria = 'Mobiliario y enseres industriales';
            break;
          case 'act_cat_5':
            $activos_fijos_categoria = 'Equipos de control de calidad y laboratorio';
            break;
          case 'act_cat_6':
            $activos_fijos_categoria = 'Sistemas de energía y utilidades';
            break;
          case 'act_cat_7':
            $activos_fijos_categoria = 'Activos intangibles relacionados con la producción';
            break;
          default:
            $activos_fijos_categoria = null;
            break;
        }
      } else {
        $activos_fijos_categoria = null;
      }

      $listActivosIntang = ActivosIntangiblesModelo::join("eegr_compras_detalle AS detbuy", "eegr_activos_intangibles_catalogo.id", "=", "detbuy.activo_intangible")
      ->where('eegr_activos_intangibles_catalogo.status',TRUE)
      ->where('detbuy.token_detcompra',$vDet->token_detcompra)
      ->select('eegr_activos_intangibles_catalogo.token_act_intang','eegr_activos_intangibles_catalogo.folio_activo','eegr_activos_intangibles_catalogo.categoria')
      ->first();
      $activos_intang_token = $listActivosIntang ? $listActivosIntang->token_act_intang : '';
      $activos_intang_folio = $listActivosIntang ? "ACTI-".$JwtAuth->generarFolio($listActivosIntang->folio_activo) : '';

      if ($listActivosIntang) {
        switch ($listActivosIntang->categoria) {
          case 'act_cat_1':
            $activos_intang_categoria = 'Marcas comerciales y nombres de dominio';
            break;
          case 'act_cat_2':
            $activos_intang_categoria = 'Patentes, derechos de autor y secretos comerciales';
            break;
          case 'act_cat_3':
            $activos_intang_categoria = 'Software y tecnología';
            break;
          case 'act_cat_4':
            $activos_intang_categoria = 'Contratos y acuerdos comerciales';
            break;
          case 'act_cat_5':
            $activos_intang_categoria = 'Relaciones con clientes y proveedores';
            break;
          case 'act_cat_6':
            $activos_intang_categoria = 'Conocimiento y habilidades especializadas de los empleados';
            break;
          case 'act_cat_7':
            $activos_intang_categoria = 'Reputación de la marca y prestigio de la empresa';
            break;
          case 'act_cat_8':
            $activos_intang_categoria = 'Derechos de explotación de franquicias y licencias';
            break;
          default:
            $activos_intang_categoria = null;
            break;
        }
      } else {
        $activos_intang_categoria = null;
      }

      $data_cfdi = null;
      $concepto_cfdi = "";
      if (isset($vDet->concepto_cfdi) && !is_null($vDet->concepto_cfdi)) {
        $concepto_cfdi = $JwtAuth->desencriptar($vDet->concepto_cfdi); 
        # code...
        $data_cfdi = $this->cfdiConceptosCompra($vDet->id_cfdi,$concepto_cfdi);
      }
      
      $proveedor_folio = 'PRV-' . $JwtAuth->generarFolio($vDet->folio) . ($vDet->post_folio != NULL ? '-' . $vDet->post_folio : '');
      $proveedor_nombre = $JwtAuth->desencriptar($vDet->nombre_extendido);
      $proveedor_rfc = $JwtAuth->desencriptar($vDet->rfc);

      $row_det = array(
        //compra
        "token_compras" => $vDet->token_compras,
        //proveedores
        "proveedor_token" => $vDet->token_cat_proveedores,
        "proveedor_folio" => $proveedor_folio,
        "proveedor_nombre" => $proveedor_nombre,
        "proveedor_rfc" => $proveedor_rfc,
        "cfdi_complementoUUID" => $vDet->cfdi_complementoUUID,
        "identificador" => $identificador,
        "imagen" => $imgArticulo,
        "clasificacion" => $clasificacion,
        "token_detcompra" => $vDet->token_detcompra,
        "num_lista" => $num_lista,
        "Cantidad" => $vDet->cantidad,
        "SatUnidad" => $data_cfdi ? $data_cfdi->Unidad : '',
        "SatCatalogo" => $data_cfdi ? $data_cfdi->ClaveProdServ : '',
        "Descripcion" => isset($vDet->concepto_cfdi) && !is_null($vDet->concepto_cfdi) ? $JwtAuth->desencriptar($vDet->concepto_cfdi) : "",
        "ValorUnitario" => "$$format_precio_unitario",
        "ValorUnitario_class" => "",
        "Descuento" => "$$format_descuento",
        "Descuento_class" => "",
        "Importe" => "$$totalDetCompFormat",
        "Importe_class" => "",
        "TotalRetenciones" => "$$format_retenciones",
        "Retenciones_class" => "",
        "retenciones" => $detail_retenciones,
        "TotalTraslados" => "$$format_traslados",
        "Traslados_class" => "",
        "traslados" => $detail_traslados,
        "Subtotal" => "$$format_total",
        "Subtotal_class" => "",
        //Articulo a homologar generales
        "articulo_homologado_token" => $articulo_homologado_token,
        "articulo_homologado_folio" => $articulo_homologado_folio,
        "articulo_homologado_nombre" => $articulo_homologado_nombre,
        //Articulo a homologar series
        "articulo_homologado_serie_token" => "",
        "articulo_homologado_serie_numero" => "",
        //Articulo a homologar lotes
        "articulo_homologado_lote_token" => "",
        "articulo_homologado_lote_numero" => "",
        //Articulo a homologar pedimentos
        "articulo_homologado_pedimento_token" => "",
        "articulo_homologado_pedimento_numero" => "",
        //Articulo a homologar uso
        "articulo_homologado_view_uso" => false,
        "articulo_homologado_uso" => $vDet->destino,
        //Articulo a homologar uso
        "articulo_homologado_activoFijo_token" => $activos_fijos_token,
        "articulo_homologado_activoFijo_folio" => $activos_fijos_folio,
        "articulo_homologado_activoFijo_categoria" => $activos_fijos_categoria,

        "articulo_homologado_activoIntangible_token" => $activos_intang_token,
        "articulo_homologado_activoIntangible_folio" => $activos_intang_folio,
        "articulo_homologado_activoIntangible_categoria" => $activos_intang_categoria,
        //prorrateos
        "articulo_homologado_prorratea" => $vDet->prorrateo,
        //desglose
        "activa_desglose" => false,
        "conceptoCFDI_listas" => [],
        "conceptoCFDI_referido" => [],
      );
      $dataPartidas[] = $row_det; 
      ++$num_lista;
    }
  
    return $dataPartidas;
  }

  public function listaComprasPartidasByCFDRelacionados(Request $request){
    $empresa = $request->get('malchut_ctx')->malchut_hotam;
    $usuario = $request->get('user_auth')->keter_davidic;

    if (!$empresa) {
      return response()->json(['status' => 'error','message' => 'Usuario no autenticado, debe seleccionar una empresa'], 428);
    }

    if (!$usuario) {
      return response()->json(['status' => 'error','message' => 'Usuario no autenticado'], 401);
    }

    $validate = \Validator::make($request->all(),[
      'cfdi_relacionados_uuids' => 'required|array',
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
      $cfdi_relacionados_uuids = $request->input('cfdi_relacionados_uuids');
      $uuids = collect($cfdi_relacionados_uuids)->pluck('UUID')->toArray();

      $queryCompras = DB::table("eegr_compras AS buy")
      ->join("cfdi_vinculacion_compras AS vinc_buy", "buy.id", "=", "vinc_buy.compra_vinculada")
      ->join("cfdi_comprobantes_fiscales AS cfd", "vinc_buy.comprobante_fiscal", "=", "cfd.id")
      ->join("main_empresas AS emp", "buy.comprador", "=", "emp.id")
      ->join("main_empresa_usuario AS empuser", "emp.id", "=", "empuser.empresa")
      ->join("teci_usuarios_catalogo AS users", "empuser.usuario", "=", "users.id")
      ->where([
        "buy.status_compra" => TRUE, 
        "emp.empresa_token" => $empresa, 
        "users.usuario_token" => $usuario
      ])
      ->whereIn('cfd.cfdi_complementoUUID', $uuids)
      ->select(
        "cfd.cfdi_complementoUUID",
        "buy.token_compras",
        "buy.folio_compra",
        "buy.post_folio"
      )
      ->get();

      $queryPartidas = DB::table("eegr_compras AS buy")
      ->join("eegr_catalogo_proveedores AS catprov", "buy.proveedor", "=", "catprov.id")
      ->join("sos_personas AS people", "catprov.proveedor", "=", "people.id")

      ->join("cfdi_vinculacion_compras AS vinc_buy", "buy.id", "=", "vinc_buy.compra_vinculada")
      ->join("cfdi_comprobantes_fiscales AS cfd", "vinc_buy.comprobante_fiscal", "=", "cfd.id")
      ->join("eegr_compras_detalle AS det", "buy.id", "=", "det.numero_compra")
      ->join("main_empresas AS emp", "buy.comprador", "=", "emp.id")
      ->join("main_empresa_usuario AS empuser", "emp.id", "=", "empuser.empresa")
      ->join("teci_usuarios_catalogo AS users", "empuser.usuario", "=", "users.id")
      ->where([
        "buy.status_compra" => TRUE, 
        "emp.empresa_token" => $empresa, 
        "users.usuario_token" => $usuario
      ])
      ->whereIn('cfd.cfdi_complementoUUID', $uuids)
      ->select(
        //cfdi
        "cfd.id AS id_cfdi",
        "cfd.cfdi_complementoUUID",
        //compra
        "buy.status_cancelacion AS cancel_buy",
        "buy.*",
        "buy.moneda AS moneda_buy",
        //proveedor
        "catprov.folio AS prov_folio",
        "catprov.post_folio AS prov_post_folio",
        "catprov.*",
        "people.*",
        //partidas
        "det.id AS id_partida",
        "det.*",
        //empresa
        "emp.*"
      )
      ->orderBy("buy.id","DESC")
      ->get();

      if ($queryPartidas->isEmpty()) {
        $dataMensaje = array(
          'code' => 200,
          'status' => 'error',
          'message' => 'No se encontraron compras registradas'
        );
      } else {
        $compras_vinculadas = [];
        foreach ($queryCompras as $vBuy) {
          $compras_vinculadas[] = [
            "cfdi_complementoUUID" => $vBuy->cfdi_complementoUUID,
            "token_compras" => $vBuy->token_compras,
            "folio_compra" => "COMP-".$JwtAuth->generarFolio($vBuy->folio_compra).($vBuy->post_folio != NULL ? '-'.$vBuy->post_folio : ''),
          ]; 
        }

        $dataMensaje = array(
          'code' => 200,
          'status' => 'success',
          'partidas' => $this->desgloseCompletoCompra($queryPartidas,$JwtAuth),
          'compras_vinculadas' => $compras_vinculadas
        );
      }
    }
    return response()->json($dataMensaje, $dataMensaje['code']);
  }

  //procesos para aprobación de solicitudes
  public function aprobacionSolicitudDescuento(Request $request){
    $empresa = $request->get('malchut_ctx')->malchut_hotam;
    $usuario = $request->get('user_auth')->keter_davidic;

    if (!$empresa) {
      return response()->json(['status' => 'error','message' => 'Usuario no autenticado, debe seleccionar una empresa'], 428);
    }

    if (!$usuario) {
      return response()->json(['status' => 'error','message' => 'Usuario no autenticado'], 401);
    }

    $validate = \Validator::make($request->all(),[
      'soliDescToken' => 'required|string',
      'soliDescDateCont' => 'required|string',
      'soliDescAccion' => 'required|string',
      'soliDescObserv' => 'required|string',
      'soliDescComprasVinculadas' => 'required|array',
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
      $soliDescToken = $request->input('soliDescToken');
      $soliDescDateCont = $request->input('soliDescDateCont');
      $soliDescAccion = $request->input('soliDescAccion');
      $soliDescObserv = $request->input('soliDescObserv');
      $soliDescComprasVinculadas = $request->input('soliDescComprasVinculadas');

      $permisosCreacion = $this->configServiceEgresos->permisosCreacionEgresos($empresa,$usuario);
      $okDescSoliToken = isset($soliDescToken) && !empty($soliDescToken);
      $okDescSoliDateCont = isset($soliDescDateCont) && !empty($soliDescDateCont) && preg_match($JwtAuth->filtroFecha(),$soliDescDateCont);
      $okDescSoliAccion = isset($soliDescAccion) && !empty($soliDescAccion) && preg_match($JwtAuth->filtroAlfaNumerico(),$soliDescAccion);
      $okDescSoliObserv = isset($soliDescObserv) && !empty($soliDescObserv) && preg_match($JwtAuth->filtroAlfaNumerico(),$soliDescObserv);
      $okDescSoliBuyVinc = isset($soliDescComprasVinculadas) && is_array($soliDescComprasVinculadas);
      
      $jerarquiaMain = $vEmp->jerarquia_main ?? null;
      $userAutorizado = $this->userConfigService->puedeAutorizar($jerarquiaMain);

      if ($permisosCreacion && $okDescSoliToken && $okDescSoliDateCont && $okDescSoliAccion && $okDescSoliObserv && $okDescSoliBuyVinc) {
        $vEmp = DB::table("main_empresas AS emp")
        ->join("main_empresa_usuario AS empuser", "emp.id", "empuser.empresa")
        ->join("teci_usuarios_catalogo AS users", "empuser.usuario", "users.id")
        ->where([
          'emp.empresa_token' => $empresa,
          'users.usuario_token' => $usuario
        ])
        ->select('emp.id','emp.zona_horaria','emp.root_tkn','users.id AS userr','users.jerarquia_main')
        ->first();

        $dSoli = DB::table("eegr_compras_solicitud_descuento")
        ->where([
          "token_solicitud_descuento" => $soliDescToken, 
          "empresa" => $vEmp->id
        ])
        ->first();
        
        if (!$dSoli) {
          return response()->json(['status' => 'error', 'code' => 404, 'message' => 'No se encontró la solicitud de descuento'], 404);
        }
    
        if ($dSoli->estado !== 'pendiente') {
          return response()->json(['status' => 'error', 'code' => 422, 'message' => 'La solicitud ya fue procesada anteriormente (' . $dSoli->estado . ')'], 422);
        }

        $user_jerarquia = $userAutorizado ? $vEmp->userr : NULL;

        DB::beginTransaction();
        try {
          $desc_buy_folio = 'COMPDESC-'.$JwtAuth->generarFolio($dSoli->folio_solicitud_descuento);
          $fechaContabilizacion = $JwtAuth->convierteFechaEpoc($soliDescDateCont);
          $comentarios_autorizacion = $JwtAuth->encriptar($soliDescObserv);
          $fechaSistema = time();

          // SI LA ACCIÓN ES RECHAZAR
          if ($soliDescAccion === 'rechazado') {
            DB::table('eegr_compras_solicitud_descuento')
              ->where('id', $dSoli->id)
              ->update([
                'estado'                                 => 'rechazado',
                'usuario_autoriza'                       => $vEmp->userr,
                'comentarios_autorizacion'               => $comentarios_autorizacion,
                'fecha_contabilizacion_mov_aprobacion'   => $fechaContabilizacion
              ]);
    
            DB::commit();
    
            return response()->json([
              'status'  => 'success',
              'code'    => 200,
              'message' => 'La solicitud de descuento fue rechazada correctamente.'
            ], 200);
          }
          
          // SI LA ACCIÓN ES APROBAR
          DB::table('eegr_compras_solicitud_descuento')
          ->where('id', $dSoli->id)
          ->update([
            'estado'                                 => 'aprobado',
            'usuario_autoriza'                       => $vEmp->userr,
            'comentarios_autorizacion'               => $comentarios_autorizacion,
            'fecha_contabilizacion_mov_aprobacion'   => $fechaContabilizacion
          ]);

          foreach ($soliDescComprasVinculadas as $itemBuy) {
            $compraToken = $itemBuy['token_compras'] ?? null;
            if (!$compraToken) continue;
            
            $compra = DB::table('eegr_compras')->where('token_compras', $compraToken)->first();
            if (!$compra) continue;
            
            $compra_subtotal = 0;
            $compra_descuento = 0;
            $compra_retenciones = 0;
            $compra_traslados = 0;
            $compra_importe_total = 0;
            $queryDetailsTotal = DB::table("eegr_compras_detalle")
            ->where('numero_compra',$compra->id)
            ->get();

            foreach ($queryDetailsTotal as $vBuyDet) {
              $resultante = 0;
              $det_buy_sub_total = ($vBuyDet->precio_unitario * $vBuyDet->cantidad) - $vBuyDet->descuento;

              $compra_subtotal += $det_buy_sub_total;
              $compra_descuento += $vBuyDet->descuento;
              $compra_retenciones += $vBuyDet->retenciones_total;
              $compra_traslados += $vBuyDet->traslados_total;
              $resultante = $det_buy_sub_total + $vBuyDet->traslados_total - $vBuyDet->retenciones_total;
              $compra_importe_total += $resultante;
            }
            
            //CREATE TABLE eegr_compras_descuentos_aplicados (
            //  id INT(10) PRIMARY KEY NOT NULL AUTO_INCREMENT,
            //  compra_relacionada INT(10) DEFAULT NULL COMMENT 'ID de la orden de compra o gasto asociado, si ya existe',
            //  solicitud_descuento_relacionada int(10) DEFAULT NULL,
            //  descuento_aplicado DECIMAL(12,2) NOT NULL COMMENT 'Descuento monetario solicitado',
            //  moneda_descuento char(3) NOT NULL,
            //  fecha_aplicacion int(10) unsigned NOT NULL,
            //  foreign key (compra_relacionada) references eegr_compras (id),
            //  foreign key (solicitud_descuento_relacionada) references eegr_compras_solicitud_descuento (id)
            //) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
            
            DB::table('eegr_compras_descuentos_aplicados')
            ->insert([
              "compra_relacionada" => $compra->id,
              "solicitud_descuento_relacionada" => $dSoli->id,
              "descuento_aplicado" => $dSoli->monto_solicitado,
              "moneda_descuento" => $dSoli->descuento_moneda,
              "fecha_aplicacion" => $fechaContabilizacion
            ]);

            $descuento_aplicar_subtotal = 0;
            $descuento_aplicar_descuento = 0;
            $descuento_aplicar_retenciones = 0;
            $descuento_aplicar_traslados = 0;
            $descuento_aplicar_importe = 0;
            
            $querySoliDesg = DB::table('eegr_compras_solicitud_descuento_desglose')
            ->where('solicitud_descuento_relacionada', $dSoli->id)
            ->where('compra_relacionada', $compra->id)
            ->get();
    
            foreach ($querySoliDesg as $vDescDesg) {
              $det_desc_sub_total = ($vDescDesg->precio_unitario * $vDescDesg->cantidad) - $vDescDesg->descuento;
              $descuento_aplicar_subtotal += $det_desc_sub_total;
              
              $descuento_aplicar_descuento += $vDescDesg->descuento;
              $descuento_aplicar_retenciones += $vDescDesg->retenciones_total;
              $descuento_aplicar_traslados += $vDescDesg->traslados_total;
              $resultante = $det_desc_sub_total + $vDescDesg->traslados_total - $vDescDesg->retenciones_total;
              $descuento_aplicar_importe += $resultante;
            }

            $ordenPago = DB::table('fnzs_pagos_orden')
            ->where('factura_compra', $compra->id)
            ->where([
              'pago_orden_cancelada' => FALSE,
              'status_ordenPago' => TRUE
            ])
            ->first();
            
            if ($ordenPago) {
              $maxFolioAnticipo = DB::table('eegr_catalogo_proveedores_anticipo')->max('folio_anticipo');
              $newFolioAnticipo = $maxFolioAnticipo ? $maxFolioAnticipo + 1 : 1;
              $moneda_decimales = $JwtAuth->getMonedaAPI($compra->moneda);

              $montoPagado = DB::table('fnzs_pagos_pago AS pay')
              ->join('fnzs_pagos_pago_ordenes_vinculadas AS vinc', 'pay.id', '=', 'vinc.pago_realizado')
              ->where('vinc.orden_pago_vinculada', $ordenPago->id)
              ->where('vinc.vinculo_cancelado', FALSE)
              ->sum('vinc.orden_pago_monto');
              
              $montoOrdenPagoTotal = $compra_importe_total;//$ordenPago->monto_total ?? $compra->importe_total;
              $saldoPendienteOrden = $montoOrdenPagoTotal - $montoPagado;
              
              // ESCENARIO 1: Hay Orden de Pago pero NO hay pagos (montoPagado == 0)
              // Se cancela la orden actual y se genera una nueva orden por el saldo restante
              if ($montoPagado == 0) {
                // 1. Cancelar Orden de Pago anterior
                DB::table("fnzs_pagos_orden")->where("id",$ordenPago->id)
                ->update(array(
                  "orden_bloqueada" => TRUE,
                  "autorizacion_pay" => FALSE,
                  "fecha_autorizacion_pay" => NULL,
                  "tentativa_pago" => NULL,	
                  "orden_terminada_bool" => FALSE,	
                  "orden_terminada_fecha" => NULL,
                  "fecha_contabilizacion_ordenPago" => NULL,
                  "pago_orden_cancelada" => TRUE,
                  "pago_orden_cancel_user" => $user_jerarquia,
                  "pago_orden_cancel_fecha_cont" => $fechaContabilizacion,
                  "pago_orden_cancel_comentarios" => $comentarios_autorizacion,
                  'observaciones_ajuste' => "Cancelada por aplicación de descuento folio $desc_buy_folio"
                ));
  
                // 2. Calcular nuevo monto de la orden
                $nuevoMontoOrden = max(0, $montoOrdenPagoTotal - $descuento_aplicar_importe);
    
                // 3. Generar nueva Orden de Pago
                $maxFolioOrden = DB::table('fnzs_pagos_orden')->max('folio_ordenPago');
                $siguienteFolioOrden = $maxFolioOrden ? $maxFolioOrden + 1 : 1;
    
                $orderpay = new OrdenPagoModelo();
                $orderpay->token_ordenPago = Str::uuid()->toString();
                $orderpay->folio_ordenPago = $siguienteFolioOrden; //falta generar
                $orderpay->fecha_sistema_ordenp = $fechaSistema;
                //$orderpay->fecha_contabilizacion_ordenPago = $JwtAuth->convierteFechaEpoc($fecha_contabilizacion);
                $orderpay->factura_compra = $compra->id;
                $orderpay->ord_proveedor = $compra->proveedor;
                $orderpay->doc_anterior_fecha_contabilizacion = $compra->fecha_contabilizacion;
                $orderpay->orden_bloqueada = $ordenPago->orden_bloqueada;
                $orderpay->autorizacion_pay = FALSE;
                $orderpay->fecha_autorizacion_pay = NULL;
                $orderpay->tentativa_pago = NULL;
                $orderpay->orden_terminada_bool = FALSE;
                $orderpay->orden_terminada_fecha = NULL;
                $orderpay->status_ordenPago = TRUE;  //cifrado
                $orderpay->empresa = $vEmp->id; //cifrado
                $orderpay->comprador = $vEmp->userr; //cifrado
                $insertOrder = $orderpay->save();
              }               
              // ESCENARIO 2: Hay Orden de Pago y se pagó TOTALMENTE (saldoPendienteOrden <= 0)
              // Se genera un Anticipo al Proveedor por el monto del descuento
              else if ($saldoPendienteOrden <= 0){                
                //DB::table('eegr_proveedores_anticipos_saldos')->insert([
                //  'token_anticipo'      => Str::uuid()->toString(),
                //  'proveedor'           => $compra->proveedor,
                //  'compra_origen'       => $compra->id,
                //  'solicitud_descuento' => $dSoli->id,
                //  'monto_anticipo'      => $montoDescuentoCompra,
                //  'monto_disponible'    => $montoDescuentoCompra,
                //  'origen'              => 'descuento_compra_pagada',
                //  'estatus'             => 'activo',
                //  'empresa'             => $vEmp->empresa_id,
                //  'fecha_registro'      => $fechaSistema
                //]);
                //moneda 	tipo_de_cambio 	anticipo 	forma_pago 	metodo_pago

                DB::table('eegr_catalogo_proveedores_anticipo')
                ->insert([
                  "uuid_anticipo" => Str::uuid()->toString(),
                  "fecha_registro" => $fechaSistema,
                  "ant_fecha_contabilizacion" => $fechaContabilizacion,
                  "folio_anticipo" => $newFolioAnticipo,
                  "proveedor" => $compra->proveedor,
                  //"fpago_clave" => $vremb->forma_pago,
                  "forma_pago_anticipo" => $JwtAuth->getFormasPagoAPI($compra->forma_pago),
                  "moneda_code" => $compra->moneda,
                  "moneda_decimales" => $moneda_decimales,
                  "tipo_cambio" => $compra->tipo_de_cambio,
                  "monto_total" => $dSoli->monto_solicitado,
                  "observaciones" => $comentarios_autorizacion,
                  "estatus_anticipo" => TRUE,
                  "empresa" => $vEmp->id,
                  "usuario" => $vEmp->userr
                ]);
              } else {
                if ($descuento_aplicar_importe <= $saldoPendienteOrden) {
                  $nuevoMontoOrden = $montoOrdenPagoTotal - $descuento_aplicar_importe;
    
                  DB::table('fnzs_pagos_orden')
                  ->where('id', $ordenPago->id)
                  ->update([
                    //'monto_total' => $nuevoMontoOrden,
                    'observaciones_ajuste' => "Descuento parcial aplicado por folio $desc_buy_folio"
                  ]);
                } else {
                  $excedenteAnticipo = $descuento_aplicar_importe - $saldoPendienteOrden;
                  $nuevoMontoOrden = $montoPagado; 
    
                  DB::table('fnzs_pagos_orden')
                  ->where('id', $ordenPago->id)
                  ->update([
                    //'monto_total' => $nuevoMontoOrden,
                    'observaciones_ajuste' => "Descuento aplicado dejando saldo en 0 por folio $desc_buy_folio"
                  ]);
  
                  DB::table('eegr_catalogo_proveedores_anticipo')
                  ->insert([
                    "uuid_anticipo" => Str::uuid()->toString(),
                    "fecha_registro" => $fechaSistema,
                    "ant_fecha_contabilizacion" => $fechaContabilizacion,
                    "folio_anticipo" => $newFolioAnticipo,
                    "proveedor" => $compra->proveedor,
                    //"fpago_clave" => $vremb->forma_pago,
                    "forma_pago_anticipo" => $JwtAuth->getFormasPagoAPI($compra->forma_pago),
                    "moneda_code" => $compra->moneda,
                    "moneda_decimales" => $moneda_decimales,
                    "tipo_cambio" => $compra->tipo_de_cambio,
                    "monto_total" => $excedenteAnticipo,
                    "observaciones" => $comentarios_autorizacion,
                    "estatus_anticipo" => TRUE,
                    "empresa" => $vEmp->id,
                    "usuario" => $vEmp->userr
                  ]);
                }
              }
              
            } 
            //else {
            //  DB::table('eegr_compras')
            //  ->where('id', $compra->id)
            //  ->decrement('monto_total', $descuento_aplicar_importe);
            //}
            
            DB::commit();
      
            return response()->json([
              'status'  => 'success',
              'code'    => 200,
              'message' => "La solicitud de descuento $desc_buy_folio fue aprobada correctamente."
            ], 200);
          }
          //DB::commit();
          //$dataMensaje = array(
          //  'status' => 'success',
          //  'code' => 200,
          //  'message' => 'Error al procesar el lote en el servidor.'
          //);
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
        if (!$permisosCreacion) {$mensaje_error_main = 'No tiene permisos para registrar esta solicitud de descuento';}
        if (!$okDescSoliToken) {$mensaje_error_main = 'Error en solicitud de descuento seleccionada, verifique su información o comuniquese a soporte';}
        if (!$okDescSoliDateCont) {$mensaje_error_main = 'Error en fecha de contabilización, verifique su información o comuniquese a soporte';}
        if (!$okDescSoliAccion) {$mensaje_error_main = 'Error en desición sobre la aprobación de esta solicitud de descuento, verifique su información o comuniquese a soporte';}
        if (!$okDescSoliObserv) {$mensaje_error_main = 'Error en las observaciones acerca de esta solicitud de descuento, verifique su información o comuniquese a soporte';}
        if (!$okDescSoliBuyVinc) {$mensaje_error_main = 'No se encontro listado compras vinculadas a esta solicitud de descuento, verifique su información o comuniquese a soporte';}
        $dataMensaje = array('status' => 'error','code' => 200,'message' => $mensaje_error_main);
      }
      
    }
    return response()->json($dataMensaje, $dataMensaje['code']);
  }
}