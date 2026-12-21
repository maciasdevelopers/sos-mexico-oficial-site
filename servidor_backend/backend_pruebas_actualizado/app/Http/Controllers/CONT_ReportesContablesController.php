<?php

namespace App\Http\Controllers;

use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;
use App\Models\CuentasContablesModelo;
use App\Services\OrdenPagoService;
use Carbon\Carbon;

class CONT_ReportesContablesController extends Controller{
  protected $ordenPagoService;

  public function __construct(OrdenPagoService $ordenPagoService) {
    $this->ordenPagoService = $ordenPagoService;
  }

  private function detCompraImpuestoHomologado($impuesto_id,$JwtAuth){
    $impuesto_relacionado = '';
    $catImp = DB::table("cont_impuestos_catalogo")
    ->where("id",$impuesto_id)
    ->first();

    if ($catImp) {
      # code...
      $folio_impuesto = 'IMP-'.$JwtAuth->generarFolio($catImp->folio_impuesto).(!is_null($catImp->post_folio) ? '-' . $catImp->post_folio : '');
      $impuesto_relacionado = $folio_impuesto." ".$JwtAuth->desencriptar($catImp->abreviacion_impuesto);
      //"concepto_impuesto" => $JwtAuth->desencriptar($catImp->concepto_impuesto),
    }

    return $impuesto_relacionado;
  }

  //Compras relacionadas a CFDI
  private function eachGeneralcontabilidadReportes($reportesContabilidad,$empresa,$usuario,$JwtAuth){
    $idProveedor = $reportesContabilidad->pluck('proveedor')->filter()->unique()->toArray();
    $idUsuarioComprador = $reportesContabilidad->pluck('usuario_comprador')->filter()->unique()->toArray();
    $idAutoriza = $reportesContabilidad->pluck('autoriza')->filter()->unique()->toArray();
    $idCancela = $reportesContabilidad->pluck('cancela')->filter()->unique()->toArray();
    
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
    
    $detProductoId = $reportesContabilidad->pluck('producto')->filter()->unique()->toArray();
    $detProductoMap = DB::table('in_egr_catalogo_productos')->whereIn('id', $detProductoId)->get()->keyBy('id');
    
    $detServicioId = $reportesContabilidad->pluck('servicio')->filter()->unique()->toArray();
    $detServicioMap = DB::table('in_egr_catalogo_servicios')->whereIn('id', $detServicioId)->get()->keyBy('id');

    $detActivoFijoId = $reportesContabilidad->pluck('activo_fijo')->filter()->unique()->toArray();
    $detActivoFijoMap = DB::table('eegr_activos_fijos_catalogo')->whereIn('id', $detActivoFijoId)->get()->keyBy('id');

    $detActivoIntangibleId = $reportesContabilidad->pluck('activo_intangible')->filter()->unique()->toArray();
    $detActivoIntangibleMap = DB::table('eegr_activos_intangibles_catalogo')->whereIn('id', $detActivoIntangibleId)->get()->keyBy('id');

    $detCompraId = $reportesContabilidad->pluck('detalle_compra')->filter()->unique()->toArray();
    $detImpRetencionesMap = DB::table('eegr_compras_detalle_impuestos')->where('retencion_traslado', 'rete')->whereIn('detalle_compra', $detCompraId)->get()->keyBy('detalle_compra');
    $detImpTrasladosMap = DB::table('eegr_compras_detalle_impuestos')->where('retencion_traslado', 'tras')->whereIn('detalle_compra', $detCompraId)->get()->keyBy('detalle_compra');

    $list_reportes = [];
    $id_list = 1;
    foreach ($reportesContabilidad as $vContRep) {
      $folio_compra = "COMP-".$JwtAuth->generarFolio($vContRep->folio_compra).($vContRep->post_folio_compra != NULL ? '-'.$vContRep->post_folio_compra : '');

      $queryBuyProv = $compraProveedorMap->get($vContRep->proveedor);
      $proveedor_token = $queryBuyProv ? $queryBuyProv->token_cat_proveedores : '';
      $proveedor_folio = $queryBuyProv ? 'PRV-'.$JwtAuth->generarFolio($queryBuyProv->folio).($queryBuyProv->post_folio != NULL ? '-' . $queryBuyProv->post_folio : '') : '';
      $proveedor_nombre = $queryBuyProv ? $JwtAuth->desencriptar($queryBuyProv->nombre_extendido) : '';
      $proveedor_nombre_comercial = $queryBuyProv && !is_null($queryBuyProv->nombre_com) ? $JwtAuth->desencriptar($queryBuyProv->nombre_com) : '';
      
      $queryUserCompra = $usuarioCompradorMap->get($vContRep->usuario_comprador);
      $user_compra = $queryUserCompra ? $JwtAuth->desencriptarNombres($queryUserCompra->paterno, $queryUserCompra->materno, $queryUserCompra->nombre) : '';
      
      $queryUserAuth = $UsuarioAuthorizaMap->get($vContRep->autoriza);
      $user_autoriza = $vContRep->status_autorizacion && $queryUserAuth ? $JwtAuth->desencriptarNombres($queryUserAuth->paterno, $queryUserAuth->materno, $queryUserAuth->nombre) : '';

      $queryUserCancel = $UsuarioCancelaMap->get($vContRep->cancela);
      $user_cancela = $vContRep->cancel_buy && $queryUserCancel ? $JwtAuth->desencriptarNombres($queryUserCancel->paterno, $queryUserCancel->materno, $queryUserCancel->nombre) : '';

      $moneda_decimales = $JwtAuth->getMonedaAPI($vContRep->moneda_detalle_compra);

      $producto = '';
      $dProd = $detProductoMap->get($vContRep->producto);
      if ($dProd) {
        if ($dProd->folio_sistema != NULL && $dProd->folio_sistema != "") {
          $folio_prod = 'PROD-'.$JwtAuth->generarFolio($dProd->folio_sistema). (!is_null($dProd->post_folio) ? '-'.$dProd->post_folio : '');
        } else {
          $folio_prod = 'PROD-TEMP-' . $JwtAuth->generarFolio($dProd->temps_folio);
        }
        $producto = $folio_prod." - ".$JwtAuth->desencriptar($dProd->producto);
      }

      $producto = '';
      $dProd = $detProductoMap->get($vContRep->producto);
      if ($dProd) {
        if ($dProd->folio_sistema != NULL && $dProd->folio_sistema != "") {
          $folio_prod = 'PROD-'.$JwtAuth->generarFolio($dProd->folio_sistema). (!is_null($dProd->post_folio) ? '-'.$dProd->post_folio : '');
        } else {
          $folio_prod = 'PROD-TEMP-' . $JwtAuth->generarFolio($dProd->temps_folio);
        }
        $producto = $folio_prod." - ".$JwtAuth->desencriptar($dProd->producto);
      }

      $servicio = '';
      $dServ = $detServicioMap->get($vContRep->servicio);
      if ($dServ) {
        if ($dServ->folio_sistema != NULL && $dServ->folio_sistema != "") {
          $folio_serv = 'SERV-'.$JwtAuth->generarFolio($dServ->folio_sistema). (!is_null($dServ->post_folio) ? '-'.$dServ->post_folio : '');
        } else {
          $folio_serv = 'SERV-TEMP-' . $JwtAuth->generarFolio($dServ->temps_folio);
        }
        $servicio = $folio_serv." - ".$JwtAuth->desencriptar($dServ->servicio);
      }

      $dActFijo = $detActivoFijoMap->get($vContRep->activo_fijo);
      $activo_fijo = $dActFijo ? "ACTF-".$JwtAuth->generarFolio($dActFijo->folio_activo).(!is_null($dActFijo->subfolio_activo) ? '-'.$dActFijo->subfolio_activo : '')." - ".$JwtAuth->desencriptar($dActFijo->categoria) : '';

      $dActIntan = $detActivoIntangibleMap->get($vContRep->activo_intangible);
      $activo_intangible = $dActIntan ?"ACTD-".$JwtAuth->generarFolio($dActIntan->folio_activo).(!is_null($dActIntan->subfolio_activo) ? '-'.$dActIntan->subfolio_activo : '')." - ".$JwtAuth->desencriptar($dActIntan->categoria) : '';

      $retencion_homologada_base = '';
      $retencion_homologada_impuesto = '';
      $retencion_homologada_tipo_factor = '';
      $retencion_homologada_tasa_cuota = '';
      $retencion_homologada_importe = '';
      $retencion_homologada_impuesto_relacionado = '';
      $dImpReten = $detImpRetencionesMap->get($vContRep->detalle_compra);
      if ($dImpReten) {
        $retencion_homologada_base = $dImpReten->base;
        $retencion_homologada_impuesto = $dImpReten->impuesto;
        $retencion_homologada_tipo_factor = $dImpReten->tipo_factor;
        $retencion_homologada_tasa_cuota = $dImpReten->tasa_cuota;
        $retencion_homologada_importe = $dImpReten->importe;
        $retencion_homologada_impuesto_relacionado = $this->detCompraImpuestoHomologado($dImpReten->impuesto_relacionado,$JwtAuth);
      }

      $traslado_homologado_base = '';
      $traslado_homologado_impuesto = '';
      $traslado_homologado_tipo_factor = '';
      $traslado_homologado_tasa_cuota = '';
      $traslado_homologado_importe = '';
      $traslado_homologado_impuesto_relacionado = '';
      $dImpTras = $detImpTrasladosMap->get($vContRep->detalle_compra);
      if ($dImpTras) {
        $traslado_homologado_base = $dImpTras->base;
        $traslado_homologado_impuesto = $dImpTras->impuesto;
        $traslado_homologado_tipo_factor = $dImpTras->tipo_factor;
        $traslado_homologado_tasa_cuota = $dImpTras->tasa_cuota;
        $traslado_homologado_importe = $dImpTras->importe;
        $traslado_homologado_impuesto_relacionado = $this->detCompraImpuestoHomologado($dImpTras->impuesto_relacionado,$JwtAuth);
      }

      $orden_pago_relacionada = $this->ordenPagoService->eachOrdenePagoCompra($vContRep->factura_compra,$empresa,$usuario,$JwtAuth);
      //var_dump($orden_pago_relacionada);

      $list_reportes[] = [
        "id" => $id_list,
        //cfdi_comprobante
        "cfdi_comprobantes_token" => $vContRep->cfdi_comprobantes_token,
        "origen_proceso" => $vContRep->origen_proceso,
        "cfdi_comprobante_fecha_contabilizacion" => $vContRep->cfdi_comprobante_fecha_contabilizacion ? $vContRep->cfdi_comprobante_fecha_contabilizacion : '',
        "cfdi_comprobante_version" => $vContRep->cfdi_comprobante_version ? $vContRep->cfdi_comprobante_version : '',
        "cfdi_comprobante_serie" => $vContRep->cfdi_comprobante_serie ? $vContRep->cfdi_comprobante_serie : '',
        "cfdi_comprobante_folio" => $vContRep->cfdi_comprobante_folio ? $vContRep->cfdi_comprobante_folio : '',
        "cfdi_comprobante_fecha" => $vContRep->cfdi_comprobante_fecha ? $vContRep->cfdi_comprobante_fecha : '',
        "cfdi_comprobante_forma_de_pago" => $vContRep->cfdi_comprobante_forma_de_pago ? $vContRep->cfdi_comprobante_forma_de_pago : '',
        "cfdi_comprobante_metodo_de_pago" => $vContRep->cfdi_comprobante_metodo_de_pago ? $vContRep->cfdi_comprobante_metodo_de_pago : '',
        "cfdi_comprobante_subtotal" => $vContRep->cfdi_comprobante_subtotal ? $vContRep->cfdi_comprobante_subtotal : '',
        "cfdi_comprobante_descuento" => $vContRep->cfdi_comprobante_descuento ? $vContRep->cfdi_comprobante_descuento : '',
        "cfdi_comprobante_moneda" => $vContRep->cfdi_comprobante_moneda ? $vContRep->cfdi_comprobante_moneda : '',
        "cfdi_comprobante_tipo_de_cambio" => $vContRep->cfdi_comprobante_tipo_de_cambio ? $vContRep->cfdi_comprobante_tipo_de_cambio : '',
        "cfdi_comprobante_total" => $vContRep->cfdi_comprobante_total ? $vContRep->cfdi_comprobante_total : '',
        "cfdi_comprobante_confirmacion" => $vContRep->cfdi_comprobante_confirmacion ? $vContRep->cfdi_comprobante_confirmacion : '',
        "cfdi_comprobante_tipo_de_comprobante" => $vContRep->cfdi_comprobante_tipo_de_comprobante ? $vContRep->cfdi_comprobante_tipo_de_comprobante : '',
        "cfdi_comprobante_lugar_de_expedicion" => $vContRep->cfdi_comprobante_lugar_de_expedicion ? $vContRep->cfdi_comprobante_lugar_de_expedicion : '',
        "cfdi_comprobante_no_de_certificado" => $vContRep->cfdi_comprobante_no_de_certificado ? $vContRep->cfdi_comprobante_no_de_certificado : '',
        "cfdi_comprobante_sello" => $vContRep->cfdi_comprobante_sello ? $vContRep->cfdi_comprobante_sello : '',
        "cfdi_comprobante_certificado" => $vContRep->cfdi_comprobante_certificado ? $vContRep->cfdi_comprobante_certificado : '',
        "cfdi_relacionados_tipo_de_relacion" => $vContRep->cfdi_relacionados_tipo_de_relacion ? $vContRep->cfdi_relacionados_tipo_de_relacion : '',
        "cfdi_relacionados_uuid" => $vContRep->cfdi_relacionados_uuid ? $vContRep->cfdi_relacionados_uuid : '',
        "cfdi_emisor_rfc" => $vContRep->cfdi_emisor_rfc ? $vContRep->cfdi_emisor_rfc : '',
        "cfdi_emisor_nombre" => $vContRep->cfdi_emisor_nombre ? $vContRep->cfdi_emisor_nombre : '',
        "cfdi_emisor_regimen_fiscal" => $vContRep->cfdi_emisor_regimen_fiscal ? $vContRep->cfdi_emisor_regimen_fiscal : '',
        "cfdi_receptor_rfc" => $vContRep->cfdi_receptor_rfc ? $vContRep->cfdi_receptor_rfc : '',
        "cfdi_receptor_uso_del_cfdi" => $vContRep->cfdi_receptor_uso_del_cfdi ? $vContRep->cfdi_receptor_uso_del_cfdi : '',
        "cfdi_receptor_regimen_fiscal" => $vContRep->cfdi_receptor_regimen_fiscal ? $vContRep->cfdi_receptor_regimen_fiscal : '',
        "cfdi_receptor_domicilio_fiscal" => $vContRep->cfdi_receptor_domicilio_fiscal ? $vContRep->cfdi_receptor_domicilio_fiscal : '',
        "cfdi_complementoUUID" => $vContRep->cfdi_complementoUUID ? $vContRep->cfdi_complementoUUID : '',
        "cfdi_complementoVersion" => $vContRep->cfdi_complementoVersion ? $vContRep->cfdi_complementoVersion : '',
        "cfdi_complementoFechaTimbrado" => $vContRep->cfdi_complementoFechaTimbrado ? $vContRep->cfdi_complementoFechaTimbrado : '',
        "cfdi_complementoRfcProvCertif" => $vContRep->cfdi_complementoRfcProvCertif ? $vContRep->cfdi_complementoRfcProvCertif : '',
        "cfdi_complementoNoCertificadoSAT" => $vContRep->cfdi_complementoNoCertificadoSAT ? $vContRep->cfdi_complementoNoCertificadoSAT : '',
        "cfdi_complementoSelloCFD" => $vContRep->cfdi_complementoSelloCFD ? $vContRep->cfdi_complementoSelloCFD : '',
        "cfdi_complementoSelloSAT" => $vContRep->cfdi_complementoSelloSAT ? $vContRep->cfdi_complementoSelloSAT : '',
        "cfdi_cancelado" => (bool)$vContRep->cfdi_cancelado,
        "cfdi_cancel_user" => $vContRep->cfdi_cancelado && $vContRep->cfdi_cancel_user ? $vContRep->cfdi_cancel_user : '',
        "cfdi_cancel_fecha_cont" => $vContRep->cfdi_cancelado && $vContRep->cfdi_cancel_fecha_cont ? $JwtAuth->mostrarUnixAFechaMexico($vContRep->cfdi_cancel_fecha_cont) : '',
        "cfdi_cancel_comentarios" => $vContRep->cfdi_cancelado && $vContRep->cfdi_cancel_comentarios ? $JwtAuth->desencriptar($vContRep->cfdi_cancel_comentarios) : '',

        //compra
        "token_compras" => $vContRep->token_compras,
        "folio_compra" => $folio_compra,
        "fecha_sistemaCompras" => $vContRep->fecha_sistemaCompras ? $JwtAuth->mostrarUnixAFechaMexico($vContRep->fecha_sistemaCompras) : '',
        "fecha_altaCompra" => $vContRep->fecha_altaCompra ? $JwtAuth->mostrarUnixAFechaMexico($vContRep->fecha_altaCompra) : '',
        "fecha_contabilizacion" => $vContRep->fecha_contabilizacion ? $JwtAuth->mostrarUnixAFechaMexico($vContRep->fecha_contabilizacion) : '',
        "fecha_vencimiento" => $vContRep->fecha_vencimiento ? $JwtAuth->mostrarUnixAFechaMexico($vContRep->fecha_vencimiento) : '',

        "proveedor_token" => $proveedor_token,
        "proveedor_folio" => $proveedor_folio,
        "proveedor_nombre" => $proveedor_nombre,
        "proveedor_nombre_comercial" => $proveedor_nombre_comercial,

        "reembolso_vinculado_main" => $vContRep->reembolso_vinculado_main,
        "reembolso_vinculado_soli" => $vContRep->reembolso_vinculado_soli,
        "compra_a_credito" => $vContRep->compra_a_credito  == 'cont' ? 'Contado' : 'Crédito',
        "recibeFactura" => (bool)$vContRep->recibeFactura,
        "aplica_recepcion_facturas" => $vContRep->aplica_recepcion_facturas,
        "facturaXml" => $vContRep->facturaXml ? $JwtAuth->desencriptar($vContRep->facturaXml) : '',
        "facturaPdf" => $vContRep->facturaPdf ? $JwtAuth->desencriptar($vContRep->facturaPdf) : '',
        "uuid_factura" => $vContRep->uuid_factura,
        "recepcionPago" => $vContRep->recepcionPago,
        "evidenciaSAT" => $vContRep->evidenciaSAT ? $JwtAuth->desencriptar($vContRep->evidenciaSAT) : '',
        "anexos" => $vContRep->anexos ? $JwtAuth->desencriptar($vContRep->anexos) : '',
        "reporte" => $vContRep->reporte ? $JwtAuth->desencriptar($vContRep->reporte) : '',
        "moneda" => $vContRep->moneda,
        "tipo_de_cambio" => $vContRep->tipo_de_cambio,
        "anticipo" => $vContRep->anticipo,
        "forma_pago" => $vContRep->forma_pago,
        "metodo_pago" => $vContRep->metodo_pago,
        "uso_cfdi" => $vContRep->uso_cfdi,
        "recibeProducto" => (bool)$vContRep->recibeProducto,
        //"pago_caja_tesoreria" => $vContRep->pago_caja_tesoreria,
        //"caja_paga" => $vContRep->caja_paga,

        //logistica
        "fecha_tentativa_salida" => $vContRep->fecha_tentativa_salida ? $JwtAuth->mostrarUnixAFechaMexico($vContRep->fecha_tentativa_salida) : '',
        "fecha_real_salida" => $vContRep->fecha_real_salida ? $JwtAuth->mostrarUnixAFechaMexico($vContRep->fecha_real_salida) : '',
        "direccion_salida_prov" => $vContRep->direccion_salida_prov ? $vContRep->direccion_salida_prov : '',
        "recepcion_estab" => $vContRep->recepcion_estab ? $vContRep->recepcion_estab : '',
        "fecha_tentativa_recepcion" => $vContRep->fecha_tentativa_recepcion ? $JwtAuth->mostrarUnixAFechaMexico($vContRep->fecha_tentativa_recepcion) : '',
        "fecha_real_recepcion" => $vContRep->fecha_real_recepcion ? $JwtAuth->mostrarUnixAFechaMexico($vContRep->fecha_real_recepcion) : '',

        "usuario_registra_compra" => $user_compra,
        "status_autorizacion" => (bool)$vContRep->status_autorizacion,
        "autoriza" => $vContRep->status_autorizacion ? $user_autoriza : '',
        "fecha_cont_autorizacion" => $vContRep->fecha_cont_autorizacion ? $JwtAuth->mostrarUnixAFechaMexico($vContRep->fecha_cont_autorizacion) : '',
        //cancelacion
        "status_cancelacion" => (bool)$vContRep->status_cancelacion,
        "cancela" => $vContRep->status_cancelacion && $user_cancela ? $vContRep->cancela : '',
        "fecha_cont_cancelacion" => $vContRep->status_cancelacion && $vContRep->fecha_cont_cancelacion ? $JwtAuth->mostrarUnixAFechaMexico($vContRep->fecha_cont_cancelacion) : '',
        "compra_comentarios_cancelacion" => $vContRep->status_cancelacion && $vContRep->compra_comentarios_cancelacion ? $JwtAuth->desencriptar($vContRep->compra_comentarios_cancelacion) : '',
        
        "status_recepcion" => (bool)$vContRep->status_recepcion,
        "recibe" => $vContRep->recibe,
        "observaciones_compra" => $vContRep->observaciones_compra ? $JwtAuth->desencriptar($vContRep->observaciones_compra) : '',

        //detalle de compra
        "comp_det_concepto_cfdi" => $vContRep->concepto_cfdi ? $JwtAuth->desencriptar($vContRep->concepto_cfdi) : '',
        "comp_det_producto" => $producto,
        "comp_det_servicio" => $servicio,
        "comp_det_moneda_detalle_compra" => $vContRep->moneda_detalle_compra,
        "comp_det_tipo_de_cambio_detalle_compra" => $vContRep->tipo_de_cambio_detalle_compra,
        "comp_det_precio_unitario" => "$".number_format($vContRep->precio_unitario, $moneda_decimales, '.', ','),
        "comp_det_cantidad" => $vContRep->cantidad,
        "comp_det_unidad_medida" => $vContRep->unidad_medida,
        "comp_det_descuento" => "$".number_format($vContRep->descuento, $moneda_decimales, '.', ','),
        "comp_det_retenciones_total" => "$".number_format($vContRep->retenciones_total, $moneda_decimales, '.', ','),
        //"comp_det_retencion_homologada" => $vContRep->retencion_homologada,
        "retencion_homologada_base" => $retencion_homologada_base,
        "retencion_homologada_impuesto" => $retencion_homologada_impuesto,
        "retencion_homologada_tipo_factor" => $retencion_homologada_tipo_factor,
        "retencion_homologada_tasa_cuota" => $retencion_homologada_tasa_cuota,
        "retencion_homologada_importe" => $retencion_homologada_importe,
        "retencion_homologada_impuesto_relacionado" => $retencion_homologada_impuesto_relacionado,

        "comp_det_traslados_total" => "$".number_format($vContRep->traslados_total, $moneda_decimales, '.', ','),
        //"comp_det_traslado_homologado" => $vContRep->traslado_homologado,
        "traslado_homologado_base" => $traslado_homologado_base,
        "traslado_homologado_impuesto" => $traslado_homologado_impuesto,
        "traslado_homologado_tipo_factor" => $traslado_homologado_tipo_factor,
        "traslado_homologado_tasa_cuota" => $traslado_homologado_tasa_cuota,
        "traslado_homologado_importe" => $traslado_homologado_importe,
        "traslado_homologado_impuesto_relacionado" => $traslado_homologado_impuesto_relacionado,

        "comp_det_destino" => $vContRep->destino ? $vContRep->destino : '',
        "comp_det_efecto_fiscal" => $vContRep->efecto_fiscal ? $vContRep->efecto_fiscal : '',
        "comp_det_activo_fijo" => $activo_fijo,
        "comp_det_activo_intangible" => $activo_intangible,
        "comp_det_serie" => $vContRep->serie,
        "comp_det_lote" => $vContRep->lote,
        "comp_det_pedimento_aduanal" => $vContRep->pedimento_aduanal,
        "comp_det_prorrateo" => (bool)$vContRep->prorrateo,
        //ordenPago
        "ordenPago" => $orden_pago_relacionada,
      ];
      ++$id_list;
    }
    return $list_reportes;
  }

  public function reporteContabilidadComprasCFDI(Request $request){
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

      $queryRepContabilidad = DB::table("cfdi_comprobantes_fiscales AS cfdiMain")
      ->join("cfdi_vinculacion_compras AS cfdiVincBuy", "cfdiMain.id", "=", "cfdiVincBuy.comprobante_fiscal")
      ->join("eegr_compras AS buy", "cfdiVincBuy.compra_vinculada", "=", "buy.id")
      ->join("eegr_compras_detalle AS detBuy", "buy.id", "=", "detBuy.numero_compra")
      ->join("main_empresas AS emp", "buy.comprador", "=", "emp.id")
      ->join("main_empresa_usuario AS empuser", "emp.id", "=", "empuser.empresa")
      ->join("teci_usuarios_catalogo AS users", "empuser.usuario", "=", "users.id")
      ->where([
        "buy.status_compra" => TRUE, 
        "emp.empresa_token" => $empresa, 
        "users.usuario_token" => $usuario
      ])
      ->when($periodo != 'all_partidas', function ($query) use ($fechaInicio, $fechaFin) {
        return $query->whereBetween("buy.fecha_contabilizacion", [$fechaInicio, $fechaFin]);
      })
      ->select(
        "cfdiMain.*",
        "buy.id AS factura_compra",
        "buy.folio_compra",
        "buy.post_folio AS post_folio_compra",
        "buy.status_cancelacion AS cancel_buy",
        "buy.*",
        "detBuy.id AS detalle_compra",
        "detBuy.*",
        "emp.*"
      )
      ->orderBy('cfdiMain.id', 'DESC')
      ->get();
      
      if ($queryRepContabilidad->isEmpty()) {
        $dataMensaje = array(
          'code' => 200,
          'status' => 'error',
          'message' => 'No se encontraron reportes registrados'
        );
      } else {
        $JwtAuth = new \App\Helpers\JwtAuth();
        $reporte_general = $this->eachGeneralcontabilidadReportes($queryRepContabilidad,$empresa,$usuario,$JwtAuth);

        $dataMensaje = array(
          'reporte_general' => collect($reporte_general)->sortBy('id')->values(),
          'code' => 200,
          'status' => 'success'
        );
      }
    }
    return response()->json($dataMensaje, $dataMensaje['code']);
  }

  public function reporteDeContabilidadByCFDI(Request $request){
    $empresa = $request->get('malchut_ctx')->malchut_hotam;
    $usuario = $request->get('user_auth')->keter_davidic;

    if (!$empresa) {
      return response()->json(['status' => 'error','message' => 'Usuario no autenticado, debe seleccionar una empresa'], 428);
    }

    if (!$usuario) {
      return response()->json(['status' => 'error','message' => 'Usuario no autenticado'], 401);
    }

    $validate = \Validator::make($request->all(),[
      'cfdi_complemento_uuid' => 'required|string'
    ]);

    if ($validate->fails()) {
			$dataMensaje = array(
				'status' => 'error',
				'code' => 200,
				'message' => 'El rango de fechas es inválido',
				'errors' => $validate->errors()
			);
    } else {
      $cfdi_complemento_uuid = $request->input('cfdi_complemento_uuid');

      $queryRepContabilidad = DB::table("cfdi_comprobantes_fiscales AS cfdiMain")
      ->join("cfdi_vinculacion_compras AS cfdiVincBuy", "cfdiMain.id", "=", "cfdiVincBuy.comprobante_fiscal")
      ->join("eegr_compras AS buy", "cfdiVincBuy.compra_vinculada", "=", "buy.id")
      ->join("eegr_compras_detalle AS detBuy", "buy.id", "=", "detBuy.numero_compra")

      ->join("main_empresas AS emp", "buy.comprador", "=", "emp.id")
      ->join("main_empresa_usuario AS empuser", "emp.id", "=", "empuser.empresa")
      ->join("teci_usuarios_catalogo AS users", "empuser.usuario", "=", "users.id")
      ->where([
        'cfdiMain.cfdi_complementoUUID' => $cfdi_complemento_uuid,
        //'emp.empresa_token' => $empresa,
        "buy.status_compra" => TRUE, 
        "emp.empresa_token" => $empresa, 
        "users.usuario_token" => $usuario
      ])
      //->when($periodo != 'all_partidas', function ($query) use ($fechaInicio, $fechaFin) {
      //  return $query->whereBetween("buy.fecha_contabilizacion", [$fechaInicio, $fechaFin]);
      //})
      ->select(
        "cfdiMain.*",
        "buy.id AS factura_compra",
        "buy.folio_compra",
        "buy.post_folio AS post_folio_compra",
        "buy.status_cancelacion AS cancel_buy",
        "buy.*",
        "detBuy.id AS detalle_compra",
        "detBuy.*",
        "emp.*"
      )
      ->orderBy('cfdiMain.id', 'DESC')
      ->get();
      
      if ($queryRepContabilidad->isEmpty()) {
        $dataMensaje = array(
          'code' => 200,
          'status' => 'error',
          'message' => 'No se encontraron reportes registrados'
        );
      } else {
        $JwtAuth = new \App\Helpers\JwtAuth();
        $reporte_general = $this->eachGeneralcontabilidadReportes($queryRepContabilidad,$empresa,$usuario,$JwtAuth);

        $dataMensaje = array(
          'reporte_general' => collect($reporte_general)->sortBy('id')->values(),
          'code' => 200,
          'status' => 'success'
        );
      }
    }
    return response()->json($dataMensaje, $dataMensaje['code']);
  }

  //Compras no relacionadas a CFDI
  private function eachGeneralcontabilidadNoCFDIReportes($reportesContabilidad,$empresa,$usuario,$JwtAuth){
    $idProveedor = $reportesContabilidad->pluck('proveedor')->filter()->unique()->toArray();
    $idUsuarioComprador = $reportesContabilidad->pluck('usuario_comprador')->filter()->unique()->toArray();
    $idAutoriza = $reportesContabilidad->pluck('autoriza')->filter()->unique()->toArray();
    $idCancela = $reportesContabilidad->pluck('cancela')->filter()->unique()->toArray();
    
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
    
    $detProductoId = $reportesContabilidad->pluck('producto')->filter()->unique()->toArray();
    $detProductoMap = DB::table('in_egr_catalogo_productos')->whereIn('id', $detProductoId)->get()->keyBy('id');
    
    $detServicioId = $reportesContabilidad->pluck('servicio')->filter()->unique()->toArray();
    $detServicioMap = DB::table('in_egr_catalogo_servicios')->whereIn('id', $detServicioId)->get()->keyBy('id');

    $detActivoFijoId = $reportesContabilidad->pluck('activo_fijo')->filter()->unique()->toArray();
    $detActivoFijoMap = DB::table('eegr_activos_fijos_catalogo')->whereIn('id', $detActivoFijoId)->get()->keyBy('id');

    $detActivoIntangibleId = $reportesContabilidad->pluck('activo_intangible')->filter()->unique()->toArray();
    $detActivoIntangibleMap = DB::table('eegr_activos_intangibles_catalogo')->whereIn('id', $detActivoIntangibleId)->get()->keyBy('id');

    $detCompraId = $reportesContabilidad->pluck('detalle_compra')->filter()->unique()->toArray();
    $detImpRetencionesMap = DB::table('eegr_compras_detalle_impuestos')->where('retencion_traslado', 'rete')->whereIn('detalle_compra', $detCompraId)->get()->keyBy('detalle_compra');
    $detImpTrasladosMap = DB::table('eegr_compras_detalle_impuestos')->where('retencion_traslado', 'tras')->whereIn('detalle_compra', $detCompraId)->get()->keyBy('detalle_compra');

    $list_reportes = [];
    $id_list = 1;
    foreach ($reportesContabilidad as $vContRep) {
      $folio_compra = "COMP-".$JwtAuth->generarFolio($vContRep->folio_compra).($vContRep->post_folio_compra != NULL ? '-'.$vContRep->post_folio_compra : '');

      $queryBuyProv = $compraProveedorMap->get($vContRep->proveedor);
      $proveedor_token = $queryBuyProv ? $queryBuyProv->token_cat_proveedores : '';
      $proveedor_folio = $queryBuyProv ? 'PRV-'.$JwtAuth->generarFolio($queryBuyProv->folio).($queryBuyProv->post_folio != NULL ? '-' . $queryBuyProv->post_folio : '') : '';
      $proveedor_nombre = $queryBuyProv ? $JwtAuth->desencriptar($queryBuyProv->nombre_extendido) : '';
      $proveedor_nombre_comercial = $queryBuyProv && !is_null($queryBuyProv->nombre_com) ? $JwtAuth->desencriptar($queryBuyProv->nombre_com) : '';
      
      $queryUserCompra = $usuarioCompradorMap->get($vContRep->usuario_comprador);
      $user_compra = $queryUserCompra ? $JwtAuth->desencriptarNombres($queryUserCompra->paterno, $queryUserCompra->materno, $queryUserCompra->nombre) : '';
      
      $queryUserAuth = $UsuarioAuthorizaMap->get($vContRep->autoriza);
      $user_autoriza = $vContRep->status_autorizacion && $queryUserAuth ? $JwtAuth->desencriptarNombres($queryUserAuth->paterno, $queryUserAuth->materno, $queryUserAuth->nombre) : '';

      $queryUserCancel = $UsuarioCancelaMap->get($vContRep->cancela);
      $user_cancela = $vContRep->cancel_buy && $queryUserCancel ? $JwtAuth->desencriptarNombres($queryUserCancel->paterno, $queryUserCancel->materno, $queryUserCancel->nombre) : '';

      $moneda_decimales = $JwtAuth->getMonedaAPI($vContRep->moneda_detalle_compra);

      $producto = '';
      $dProd = $detProductoMap->get($vContRep->producto);
      if ($dProd) {
        if ($dProd->folio_sistema != NULL && $dProd->folio_sistema != "") {
          $folio_prod = 'PROD-'.$JwtAuth->generarFolio($dProd->folio_sistema). (!is_null($dProd->post_folio) ? '-'.$dProd->post_folio : '');
        } else {
          $folio_prod = 'PROD-TEMP-' . $JwtAuth->generarFolio($dProd->temps_folio);
        }
        $producto = $folio_prod." - ".$JwtAuth->desencriptar($dProd->producto);
      }

      $producto = '';
      $dProd = $detProductoMap->get($vContRep->producto);
      if ($dProd) {
        if ($dProd->folio_sistema != NULL && $dProd->folio_sistema != "") {
          $folio_prod = 'PROD-'.$JwtAuth->generarFolio($dProd->folio_sistema). (!is_null($dProd->post_folio) ? '-'.$dProd->post_folio : '');
        } else {
          $folio_prod = 'PROD-TEMP-' . $JwtAuth->generarFolio($dProd->temps_folio);
        }
        $producto = $folio_prod." - ".$JwtAuth->desencriptar($dProd->producto);
      }

      $servicio = '';
      $dServ = $detServicioMap->get($vContRep->servicio);
      if ($dServ) {
        if ($dServ->folio_sistema != NULL && $dServ->folio_sistema != "") {
          $folio_serv = 'SERV-'.$JwtAuth->generarFolio($dServ->folio_sistema). (!is_null($dServ->post_folio) ? '-'.$dServ->post_folio : '');
        } else {
          $folio_serv = 'SERV-TEMP-' . $JwtAuth->generarFolio($dServ->temps_folio);
        }
        $servicio = $folio_serv." - ".$JwtAuth->desencriptar($dServ->servicio);
      }

      $dActFijo = $detActivoFijoMap->get($vContRep->activo_fijo);
      $activo_fijo = $dActFijo ? "ACTF-".$JwtAuth->generarFolio($dActFijo->folio_activo).(!is_null($dActFijo->subfolio_activo) ? '-'.$dActFijo->subfolio_activo : '')." - ".$JwtAuth->desencriptar($dActFijo->categoria) : '';

      $dActIntan = $detActivoIntangibleMap->get($vContRep->activo_intangible);
      $activo_intangible = $dActIntan ?"ACTD-".$JwtAuth->generarFolio($dActIntan->folio_activo).(!is_null($dActIntan->subfolio_activo) ? '-'.$dActIntan->subfolio_activo : '')." - ".$JwtAuth->desencriptar($dActIntan->categoria) : '';

      $retencion_homologada_base = '';
      $retencion_homologada_impuesto = '';
      $retencion_homologada_tipo_factor = '';
      $retencion_homologada_tasa_cuota = '';
      $retencion_homologada_importe = '';
      $retencion_homologada_impuesto_relacionado = '';
      $dImpReten = $detImpRetencionesMap->get($vContRep->detalle_compra);
      if ($dImpReten) {
        $retencion_homologada_base = $dImpReten->base;
        $retencion_homologada_impuesto = $dImpReten->impuesto;
        $retencion_homologada_tipo_factor = $dImpReten->tipo_factor;
        $retencion_homologada_tasa_cuota = $dImpReten->tasa_cuota;
        $retencion_homologada_importe = $dImpReten->importe;
        $retencion_homologada_impuesto_relacionado = $this->detCompraImpuestoHomologado($dImpReten->impuesto_relacionado,$JwtAuth);
      }

      $traslado_homologado_base = '';
      $traslado_homologado_impuesto = '';
      $traslado_homologado_tipo_factor = '';
      $traslado_homologado_tasa_cuota = '';
      $traslado_homologado_importe = '';
      $traslado_homologado_impuesto_relacionado = '';
      $dImpTras = $detImpTrasladosMap->get($vContRep->detalle_compra);
      if ($dImpTras) {
        $traslado_homologado_base = $dImpTras->base;
        $traslado_homologado_impuesto = $dImpTras->impuesto;
        $traslado_homologado_tipo_factor = $dImpTras->tipo_factor;
        $traslado_homologado_tasa_cuota = $dImpTras->tasa_cuota;
        $traslado_homologado_importe = $dImpTras->importe;
        $traslado_homologado_impuesto_relacionado = $this->detCompraImpuestoHomologado($dImpTras->impuesto_relacionado,$JwtAuth);
      }

      $orden_pago_relacionada = $this->ordenPagoService->eachOrdenePagoCompra($vContRep->factura_compra,$empresa,$usuario,$JwtAuth);
      //var_dump($orden_pago_relacionada);

      $list_reportes[] = [
        "id" => $id_list,
        //compra
        "token_compras" => $vContRep->token_compras,
        "folio_compra" => $folio_compra,
        "fecha_sistemaCompras" => $vContRep->fecha_sistemaCompras ? $JwtAuth->mostrarUnixAFechaMexico($vContRep->fecha_sistemaCompras) : '',
        "fecha_altaCompra" => $vContRep->fecha_altaCompra ? $JwtAuth->mostrarUnixAFechaMexico($vContRep->fecha_altaCompra) : '',
        "fecha_contabilizacion" => $vContRep->fecha_contabilizacion ? $JwtAuth->mostrarUnixAFechaMexico($vContRep->fecha_contabilizacion) : '',
        "fecha_vencimiento" => $vContRep->fecha_vencimiento ? $JwtAuth->mostrarUnixAFechaMexico($vContRep->fecha_vencimiento) : '',

        "proveedor_token" => $proveedor_token,
        "proveedor_folio" => $proveedor_folio,
        "proveedor_nombre" => $proveedor_nombre,
        "proveedor_nombre_comercial" => $proveedor_nombre_comercial,

        "reembolso_vinculado_main" => $vContRep->reembolso_vinculado_main,
        "reembolso_vinculado_soli" => $vContRep->reembolso_vinculado_soli,
        "compra_a_credito" => $vContRep->compra_a_credito  == 'cont' ? 'Contado' : 'Crédito',
        "recibeFactura" => (bool)$vContRep->recibeFactura,
        "aplica_recepcion_facturas" => $vContRep->aplica_recepcion_facturas,
        "facturaXml" => $vContRep->facturaXml ? $JwtAuth->desencriptar($vContRep->facturaXml) : '',
        "facturaPdf" => $vContRep->facturaPdf ? $JwtAuth->desencriptar($vContRep->facturaPdf) : '',
        "uuid_factura" => $vContRep->uuid_factura,
        "recepcionPago" => $vContRep->recepcionPago,
        "evidenciaSAT" => $vContRep->evidenciaSAT ? $JwtAuth->desencriptar($vContRep->evidenciaSAT) : '',
        "anexos" => $vContRep->anexos ? $JwtAuth->desencriptar($vContRep->anexos) : '',
        "reporte" => $vContRep->reporte ? $JwtAuth->desencriptar($vContRep->reporte) : '',
        "moneda" => $vContRep->moneda,
        "tipo_de_cambio" => $vContRep->tipo_de_cambio,
        "anticipo" => $vContRep->anticipo,
        "forma_pago" => $vContRep->forma_pago,
        "metodo_pago" => $vContRep->metodo_pago,
        "uso_cfdi" => $vContRep->uso_cfdi,
        "recibeProducto" => (bool)$vContRep->recibeProducto,
        //"pago_caja_tesoreria" => $vContRep->pago_caja_tesoreria,
        //"caja_paga" => $vContRep->caja_paga,

        //logistica
        "fecha_tentativa_salida" => $vContRep->fecha_tentativa_salida ? $JwtAuth->mostrarUnixAFechaMexico($vContRep->fecha_tentativa_salida) : '',
        "fecha_real_salida" => $vContRep->fecha_real_salida ? $JwtAuth->mostrarUnixAFechaMexico($vContRep->fecha_real_salida) : '',
        "direccion_salida_prov" => $vContRep->direccion_salida_prov ? $vContRep->direccion_salida_prov : '',
        "recepcion_estab" => $vContRep->recepcion_estab ? $vContRep->recepcion_estab : '',
        "fecha_tentativa_recepcion" => $vContRep->fecha_tentativa_recepcion ? $JwtAuth->mostrarUnixAFechaMexico($vContRep->fecha_tentativa_recepcion) : '',
        "fecha_real_recepcion" => $vContRep->fecha_real_recepcion ? $JwtAuth->mostrarUnixAFechaMexico($vContRep->fecha_real_recepcion) : '',

        "usuario_registra_compra" => $user_compra,
        "status_autorizacion" => (bool)$vContRep->status_autorizacion,
        "autoriza" => $vContRep->status_autorizacion ? $user_autoriza : '',
        "fecha_cont_autorizacion" => $vContRep->fecha_cont_autorizacion ? $JwtAuth->mostrarUnixAFechaMexico($vContRep->fecha_cont_autorizacion) : '',
        //cancelacion
        "status_cancelacion" => (bool)$vContRep->status_cancelacion,
        "cancela" => $vContRep->status_cancelacion && $user_cancela ? $vContRep->cancela : '',
        "fecha_cont_cancelacion" => $vContRep->status_cancelacion && $vContRep->fecha_cont_cancelacion ? $JwtAuth->mostrarUnixAFechaMexico($vContRep->fecha_cont_cancelacion) : '',
        "compra_comentarios_cancelacion" => $vContRep->status_cancelacion && $vContRep->compra_comentarios_cancelacion ? $JwtAuth->desencriptar($vContRep->compra_comentarios_cancelacion) : '',
        
        "status_recepcion" => (bool)$vContRep->status_recepcion,
        "recibe" => $vContRep->recibe,
        "observaciones_compra" => $vContRep->observaciones_compra ? $JwtAuth->desencriptar($vContRep->observaciones_compra) : '',

        //detalle de compra
        "comp_det_concepto_cfdi" => $vContRep->concepto_cfdi ? $JwtAuth->desencriptar($vContRep->concepto_cfdi) : '',
        "comp_det_producto" => $producto,
        "comp_det_servicio" => $servicio,
        "comp_det_moneda_detalle_compra" => $vContRep->moneda_detalle_compra,
        "comp_det_tipo_de_cambio_detalle_compra" => $vContRep->tipo_de_cambio_detalle_compra,
        "comp_det_precio_unitario" => "$".number_format($vContRep->precio_unitario, $moneda_decimales, '.', ','),
        "comp_det_cantidad" => $vContRep->cantidad,
        "comp_det_unidad_medida" => $vContRep->unidad_medida,
        "comp_det_descuento" => "$".number_format($vContRep->descuento, $moneda_decimales, '.', ','),
        "comp_det_retenciones_total" => "$".number_format($vContRep->retenciones_total, $moneda_decimales, '.', ','),
        //"comp_det_retencion_homologada" => $vContRep->retencion_homologada,
        "retencion_homologada_base" => $retencion_homologada_base,
        "retencion_homologada_impuesto" => $retencion_homologada_impuesto,
        "retencion_homologada_tipo_factor" => $retencion_homologada_tipo_factor,
        "retencion_homologada_tasa_cuota" => $retencion_homologada_tasa_cuota,
        "retencion_homologada_importe" => $retencion_homologada_importe,
        "retencion_homologada_impuesto_relacionado" => $retencion_homologada_impuesto_relacionado,

        "comp_det_traslados_total" => "$".number_format($vContRep->traslados_total, $moneda_decimales, '.', ','),
        //"comp_det_traslado_homologado" => $vContRep->traslado_homologado,
        "traslado_homologado_base" => $traslado_homologado_base,
        "traslado_homologado_impuesto" => $traslado_homologado_impuesto,
        "traslado_homologado_tipo_factor" => $traslado_homologado_tipo_factor,
        "traslado_homologado_tasa_cuota" => $traslado_homologado_tasa_cuota,
        "traslado_homologado_importe" => $traslado_homologado_importe,
        "traslado_homologado_impuesto_relacionado" => $traslado_homologado_impuesto_relacionado,

        "comp_det_destino" => $vContRep->destino ? $vContRep->destino : '',
        "comp_det_efecto_fiscal" => $vContRep->efecto_fiscal ? $vContRep->efecto_fiscal : '',
        "comp_det_activo_fijo" => $activo_fijo,
        "comp_det_activo_intangible" => $activo_intangible,
        "comp_det_serie" => $vContRep->serie,
        "comp_det_lote" => $vContRep->lote,
        "comp_det_pedimento_aduanal" => $vContRep->pedimento_aduanal,
        "comp_det_prorrateo" => (bool)$vContRep->prorrateo,
        //ordenPago
        "ordenPago" => $orden_pago_relacionada,
      ];
      ++$id_list;
    }
    return $list_reportes;
  }

  public function reporteContabilidadComprasNoCFDI(Request $request){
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

      $queryRepContabilidad = DB::table("eegr_compras AS buy")
      ->join("eegr_compras_detalle AS detBuy", "buy.id", "=", "detBuy.numero_compra")
      ->join("main_empresas AS emp", "buy.comprador", "=", "emp.id")
      ->join("main_empresa_usuario AS empuser", "emp.id", "=", "empuser.empresa")
      ->join("teci_usuarios_catalogo AS users", "empuser.usuario", "=", "users.id")
      ->whereIn('buy.id', function ($query) {
        $query->select('compra_vinculada')->from('cfdi_vinculacion_compras');
      })
      ->where([
        "buy.status_compra" => TRUE, 
        "emp.empresa_token" => $empresa, 
        "users.usuario_token" => $usuario
      ])
      ->when($periodo != 'all_partidas', function ($query) use ($fechaInicio, $fechaFin) {
        return $query->whereBetween("buy.fecha_contabilizacion", [$fechaInicio, $fechaFin]);
      })
      ->select(
        "buy.id AS factura_compra",
        "buy.folio_compra",
        "buy.post_folio AS post_folio_compra",
        "buy.status_cancelacion AS cancel_buy",
        "buy.*",
        "detBuy.id AS detalle_compra",
        "detBuy.*",
        "emp.*"
      )
      ->orderBy('buy.id', 'DESC')
      ->get();
      
      if ($queryRepContabilidad->isEmpty()) {
        $dataMensaje = array(
          'code' => 200,
          'status' => 'error',
          'message' => 'No se encontraron reportes registrados'
        );
      } else {
        $JwtAuth = new \App\Helpers\JwtAuth();
        $reporte_general = $this->eachGeneralcontabilidadNoCFDIReportes($queryRepContabilidad,$empresa,$usuario,$JwtAuth);

        $dataMensaje = array(
          'reporte_general' => collect($reporte_general)->sortBy('id')->values(),
          'code' => 200,
          'status' => 'success'
        );
      }
    }
    return response()->json($dataMensaje, $dataMensaje['code']);
  }

  //Nóminas
  private function eachGeneralcontabilidadNominaReportes($reportesContabilidad,$empresa,$usuario,$JwtAuth){
    // 1. Obtener los tokens de períodos únicos de la lista
    $nominaID = $reportesContabilidad->pluck('factura_nomina')->filter()->unique()->toArray();
    $pagoReferenciaDispID = $reportesContabilidad->pluck('disp_pago_referenciado')->filter()->unique()->toArray();
    
    // 2. Consultar y mapear los totales agrupados por período
    $totalesEfectivoMap = DB::table("vhum_nominas_recibos")
    ->whereIn('nomina_main', $nominaID)
    ->select(
      'nomina_main AS token_periodo',
      DB::raw('SUM(total_efectivo) AS total_efectivo')
    )
    ->groupBy('nomina_main')
    ->get()
    ->keyBy('token_periodo');
    
    $ordPagoEfectivoNominaMap = DB::table("fnzs_pagos_orden")
    ->whereNull("nomina_en_especie")
    ->whereIn('nomina_main', $nominaID)
    ->get()->keyBy('nomina_main');
    
    $pagoEfectivoMap = DB::table("fnzs_pagos_pago AS pay")
    ->join("fnzs_pagos_pago_ordenes_vinculadas AS vinc", "pay.id", "=","vinc.pago_realizado")
    ->join("fnzs_pagos_orden AS order", "vinc.orden_pago_vinculada", "=", "order.id")
    ->whereNull("order.nomina_en_especie")
    ->whereIn('order.nomina_main', $nominaID)
    ->select(
      'order.nomina_main AS token_periodo',
      DB::raw('SUM(pay.monto_pago) AS monto_pago')
    )
    ->groupBy('order.nomina_main')
    ->get()
    ->keyBy('token_periodo');

    $totalesEspecieMap = DB::table("vhum_nominas_recibos")
    ->whereIn('nomina_main', $nominaID)
    ->select(
      'nomina_main AS token_periodo',
      DB::raw('SUM(total_en_especie) AS total_en_especie')
    )
    ->groupBy('nomina_main')
    ->get()
    ->keyBy('token_periodo');
    
    $ordPagoEspecieNominaMap = DB::table("fnzs_pagos_orden")
    ->whereNotNull("nomina_en_especie")
    ->whereIn('nomina_main', $nominaID)
    ->get()->keyBy('nomina_main');

    $pagoEspecieMap = DB::table("fnzs_pagos_pago AS pay")
    ->join("fnzs_pagos_pago_ordenes_vinculadas AS vinc", "pay.id", "=","vinc.pago_realizado")
    ->join("fnzs_pagos_orden AS order", "vinc.orden_pago_vinculada", "=", "order.id")
    ->whereNotNull("order.nomina_en_especie")
    ->whereIn('order.nomina_main', $nominaID)
    ->select(
      'order.nomina_main AS token_periodo',
      DB::raw('SUM(pay.monto_pago) AS monto_pago')
    )
    ->groupBy('order.nomina_main')
    ->get()
    ->keyBy('token_periodo');
    
    $idCancela = $reportesContabilidad->pluck('nomina_cancelado_user')->filter()->unique()->toArray();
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
    
    $pagosDispMap = DB::table("fnzs_pagos_pago")
    ->whereIn("id",$pagoReferenciaDispID)
    ->get()->keyBy('id');

    $list_reportes = [];
    $id_list = 1;
    foreach ($reportesContabilidad as $vContRep) {
      $folio_nomina = "NOM-EF-".$JwtAuth->generarFolio($vContRep->nomina_folio_interior).($vContRep->nomina_subfolio != NULL ? '-'.$vContRep->nomina_subfolio : '');

      $nomina_moneda_name = $vContRep->nomina_moneda;
      $nomina_moneda_decimales = $JwtAuth->getMonedaAPI($vContRep->nomina_moneda);
      
      $totales_nomina_reporte_efectivo = $totalesEfectivoMap->get($vContRep->factura_nomina)->total_efectivo ?? 0;
      $queryNominaEfectOrdPago = $ordPagoEfectivoNominaMap->get($vContRep->factura_nomina);
      $nomina_efectivo_ord_pago_folio = $queryNominaEfectOrdPago ? "ORDP-".$JwtAuth->generarFolio($queryNominaEfectOrdPago->folio_ordenPago) : '';
      $totales_nomina_pago_efectivo = $pagoEfectivoMap->get($vContRep->factura_nomina)->monto_pago ?? 0;
      $totales_nomina_saldo_efectivo = $totales_nomina_reporte_efectivo - $totales_nomina_pago_efectivo;

      $totales_nomina_reporte_especie = $totalesEspecieMap->get($vContRep->factura_nomina)->total_en_especie ?? 0;
      $queryNominaEspeOrdPago = $ordPagoEspecieNominaMap->get($vContRep->factura_nomina);
			$nomina_especie_ord_pago_folio = $queryNominaEspeOrdPago ? "ORDP-".$JwtAuth->generarFolio($queryNominaEspeOrdPago->folio_ordenPago) :'';
      $totales_nomina_pago_especie = $pagoEspecieMap->get($vContRep->factura_nomina)->monto_pago ?? 0;
      $totales_nomina_saldo_especie = $totales_nomina_reporte_especie - $totales_nomina_pago_especie;
      
      $nomina_cancel_user = "";
      if ($vContRep->nomina_cancelada) {
        $queryUserCancel = $UsuarioCancelaMap->get($vContRep->nomina_cancelado_user);
        $nomina_cancel_user = $queryUserCancel ? $JwtAuth->desencriptarNombres($queryUserCancel->paterno, $queryUserCancel->materno, $queryUserCancel->nombre) : '';
      }
      
      $folio_empleado = 'TRAB-'.$JwtAuth->generarFolio($vContRep->folio_pers).(!is_null($vContRep->post_folio_pers) ? '-'.$vContRep->post_folio_pers : '');
      $trabajador_name_paterno = ucwords($JwtAuth->desencriptar($vContRep->paterno));
      $trabajador_name_materno = ucwords($JwtAuth->desencriptar($vContRep->materno));
      $trabajador_name_nombre = ucwords($JwtAuth->desencriptar($vContRep->nombre));
      $trabajador_nombre = "$trabajador_name_paterno $trabajador_name_materno $trabajador_name_nombre";
      $numero_de_seguridad_social = !is_null($vContRep->numero_de_seguridad_social) && $vContRep->numero_de_seguridad_social != '' ? $vContRep->numero_de_seguridad_social : '';
      $rfc = !is_null($vContRep->rfc) && $vContRep->rfc != '' ? $JwtAuth->desencriptar($vContRep->rfc) : '';
      $curp = !is_null($vContRep->curp) && $vContRep->curp != '' ? $JwtAuth->desencriptar($vContRep->curp) : '';
      $fecha_alta_en_empresa = !is_null($vContRep->fecha_alta_en_empresa) && $vContRep->fecha_alta_en_empresa != '' ? gmdate('Y-m-d H:i:s', $vContRep->fecha_alta_en_empresa) : '';
      $salario_tipo = !is_null($vContRep->salario_tipo) && $vContRep->salario_tipo != '' ? $vContRep->salario_tipo : '';

      $cuenta_descifrada = '';
      $cuenta_descifrada_last_digitos = '';
      if (!is_null($vContRep->trabcuentabanc_cuenta) && $vContRep->trabcuentabanc_cuenta != '') {
        $cuenta_descifrada = $JwtAuth->decryptBankAccount($vContRep->trabcuentabanc_cuenta);
        $cuenta_descifrada_substr = substr($JwtAuth->decryptBankAccount($vContRep->trabcuentabanc_cuenta), -4);
        $cuenta_descifrada_last_digitos = "**** **** **** $cuenta_descifrada_substr";
      }
      
      $clabe_descifrada = '';
      $clabe_descifrada_last_digitos = '';
      if (!is_null($vContRep->trabcuentabanc_clabe) && $vContRep->trabcuentabanc_clabe != '') {
        $clabe_descifrada = $JwtAuth->decryptBankAccount($vContRep->trabcuentabanc_clabe);
        $clabe_descifrada_substr = substr($JwtAuth->decryptBankAccount($vContRep->trabcuentabanc_clabe), -4);
        $clabe_descifrada_last_digitos = "**** **** **** $clabe_descifrada_substr";
      }
      
      $pay = $pagosDispMap->get($vContRep->disp_pago_referenciado);
      $disp_pago_referenciado = !is_null($vContRep->disp_pago_referenciado) && $pay ? "PAGO-".$JwtAuth->generarFolio($pay->folio_pagos) : '';

      $list_reportes[] = [
        "id" => $id_list,
        //cfdi_comprobante
        "cfdi_comprobantes_token" => $vContRep->cfdi_comprobantes_token,
        "origen_proceso" => $vContRep->origen_proceso,
        "cfdi_comprobante_fecha_contabilizacion" => $vContRep->cfdi_comprobante_fecha_contabilizacion ? $vContRep->cfdi_comprobante_fecha_contabilizacion : '',
        "cfdi_comprobante_version" => $vContRep->cfdi_comprobante_version ? $vContRep->cfdi_comprobante_version : '',
        "cfdi_comprobante_serie" => $vContRep->cfdi_comprobante_serie ? $vContRep->cfdi_comprobante_serie : '',
        "cfdi_comprobante_folio" => $vContRep->cfdi_comprobante_folio ? $vContRep->cfdi_comprobante_folio : '',
        "cfdi_comprobante_fecha" => $vContRep->cfdi_comprobante_fecha ? $vContRep->cfdi_comprobante_fecha : '',
        "cfdi_comprobante_forma_de_pago" => $vContRep->cfdi_comprobante_forma_de_pago ? $vContRep->cfdi_comprobante_forma_de_pago : '',
        "cfdi_comprobante_metodo_de_pago" => $vContRep->cfdi_comprobante_metodo_de_pago ? $vContRep->cfdi_comprobante_metodo_de_pago : '',
        "cfdi_comprobante_subtotal" => $vContRep->cfdi_comprobante_subtotal ? $vContRep->cfdi_comprobante_subtotal : '',
        "cfdi_comprobante_descuento" => $vContRep->cfdi_comprobante_descuento ? $vContRep->cfdi_comprobante_descuento : '',
        "cfdi_comprobante_moneda" => $vContRep->cfdi_comprobante_moneda ? $vContRep->cfdi_comprobante_moneda : '',
        "cfdi_comprobante_tipo_de_cambio" => $vContRep->cfdi_comprobante_tipo_de_cambio ? $vContRep->cfdi_comprobante_tipo_de_cambio : '',
        "cfdi_comprobante_total" => $vContRep->cfdi_comprobante_total ? $vContRep->cfdi_comprobante_total : '',
        "cfdi_comprobante_confirmacion" => $vContRep->cfdi_comprobante_confirmacion ? $vContRep->cfdi_comprobante_confirmacion : '',
        "cfdi_comprobante_tipo_de_comprobante" => $vContRep->cfdi_comprobante_tipo_de_comprobante ? $vContRep->cfdi_comprobante_tipo_de_comprobante : '',
        "cfdi_comprobante_lugar_de_expedicion" => $vContRep->cfdi_comprobante_lugar_de_expedicion ? $vContRep->cfdi_comprobante_lugar_de_expedicion : '',
        "cfdi_comprobante_no_de_certificado" => $vContRep->cfdi_comprobante_no_de_certificado ? $vContRep->cfdi_comprobante_no_de_certificado : '',
        "cfdi_comprobante_sello" => $vContRep->cfdi_comprobante_sello ? $vContRep->cfdi_comprobante_sello : '',
        "cfdi_comprobante_certificado" => $vContRep->cfdi_comprobante_certificado ? $vContRep->cfdi_comprobante_certificado : '',
        "cfdi_relacionados_tipo_de_relacion" => $vContRep->cfdi_relacionados_tipo_de_relacion ? $vContRep->cfdi_relacionados_tipo_de_relacion : '',
        "cfdi_relacionados_uuid" => $vContRep->cfdi_relacionados_uuid ? $vContRep->cfdi_relacionados_uuid : '',
        "cfdi_emisor_rfc" => $vContRep->cfdi_emisor_rfc ? $vContRep->cfdi_emisor_rfc : '',
        "cfdi_emisor_nombre" => $vContRep->cfdi_emisor_nombre ? $vContRep->cfdi_emisor_nombre : '',
        "cfdi_emisor_regimen_fiscal" => $vContRep->cfdi_emisor_regimen_fiscal ? $vContRep->cfdi_emisor_regimen_fiscal : '',
        "cfdi_receptor_rfc" => $vContRep->cfdi_receptor_rfc ? $vContRep->cfdi_receptor_rfc : '',
        "cfdi_receptor_uso_del_cfdi" => $vContRep->cfdi_receptor_uso_del_cfdi ? $vContRep->cfdi_receptor_uso_del_cfdi : '',
        "cfdi_receptor_regimen_fiscal" => $vContRep->cfdi_receptor_regimen_fiscal ? $vContRep->cfdi_receptor_regimen_fiscal : '',
        "cfdi_receptor_domicilio_fiscal" => $vContRep->cfdi_receptor_domicilio_fiscal ? $vContRep->cfdi_receptor_domicilio_fiscal : '',
        "cfdi_complementoUUID" => $vContRep->cfdi_complementoUUID ? $vContRep->cfdi_complementoUUID : '',
        "cfdi_complementoVersion" => $vContRep->cfdi_complementoVersion ? $vContRep->cfdi_complementoVersion : '',
        "cfdi_complementoFechaTimbrado" => $vContRep->cfdi_complementoFechaTimbrado ? $vContRep->cfdi_complementoFechaTimbrado : '',
        "cfdi_complementoRfcProvCertif" => $vContRep->cfdi_complementoRfcProvCertif ? $vContRep->cfdi_complementoRfcProvCertif : '',
        "cfdi_complementoNoCertificadoSAT" => $vContRep->cfdi_complementoNoCertificadoSAT ? $vContRep->cfdi_complementoNoCertificadoSAT : '',
        "cfdi_complementoSelloCFD" => $vContRep->cfdi_complementoSelloCFD ? $vContRep->cfdi_complementoSelloCFD : '',
        "cfdi_complementoSelloSAT" => $vContRep->cfdi_complementoSelloSAT ? $vContRep->cfdi_complementoSelloSAT : '',
        "cfdi_cancelado" => (bool)$vContRep->cfdi_cancelado,
        "cfdi_cancel_user" => $vContRep->cfdi_cancelado && $vContRep->cfdi_cancel_user ? $vContRep->cfdi_cancel_user : '',
        "cfdi_cancel_fecha_cont" => $vContRep->cfdi_cancelado && $vContRep->cfdi_cancel_fecha_cont ? $JwtAuth->mostrarUnixAFechaMexico($vContRep->cfdi_cancel_fecha_cont) : '',
        "cfdi_cancel_comentarios" => $vContRep->cfdi_cancelado && $vContRep->cfdi_cancel_comentarios ? $JwtAuth->desencriptar($vContRep->cfdi_cancel_comentarios) : '',

        //compra
        "token_nominas_periodos" => $vContRep->token_nominas_periodos,
        "folio_nomina" => $folio_nomina,
        "nomina_numero" => $vContRep->nomina_numero,
        "nomina_fecha_contabilizacion" => $vContRep->nomina_fecha_contabilizacion ? $JwtAuth->mostrarUnixAFechaMexico($vContRep->nomina_fecha_contabilizacion) : '',
        "nomina_observaciones" => !is_null($vContRep->nomina_observaciones) ? $JwtAuth->desencriptar($vContRep->nomina_observaciones) : '',
        //cancelacion nomina_cancel
        "nomina_cancel" => (bool)$vContRep->nomina_cancelada,
        "nomina_cancel_user" => $vContRep->nomina_cancelada ? $nomina_cancel_user : '',
        "nomina_cancel_folio" => $vContRep->nomina_cancelada ? "NOMCAN-".$JwtAuth->generarFolio($vContRep->nomina_cancelacion_folio) : "",
        "nomina_cancel_fecha_cont" => $vContRep->nomina_cancelada ? $JwtAuth->mostrarUnixAFechaMexico($vContRep->nomina_fecha_contabilizacion_cancelacion) : '',
        "nomina_cancel_comentarios" => $vContRep->nomina_cancelada ? $JwtAuth->desencriptar($vContRep->nomina_cancelacion_observaciones) : '',
        //desglose
        "token_nomina_recibo" => $vContRep->token_nomina_recibo,
        //nomina_registro_patronal
        "centrotrab_uuid" => $vContRep->centrotrab_uuid,
        "centrotrab_registro_patronal_imss" => $vContRep->centrotrab_clave_registro_patronal_imss,
        
        //nomina_empleado_nombre
        "nomina_empleado_token" => $vContRep->empleado_token,
        "nomina_empleado_folio" => $folio_empleado,
        "nomina_empleado_nombre" => $trabajador_nombre,
        //nomina_periodicidad
        "nomina_periodicidad" => $vContRep->nomina_periodicidad,
        //nomina_periodo_inicio
        "nomina_periodo_pago" => date('d/m/Y',$vContRep->nomina_periodo_fecha_inicio)." - ".date('d/m/Y',$vContRep->nomina_periodo_fecha_fin),
        "nomina_periodo_fecha_inicio" => date('Y-m-d',$vContRep->nomina_periodo_fecha_inicio),
        "nomina_periodo_fecha_fin" => date('Y-m-d',$vContRep->nomina_periodo_fecha_fin),
        //nomina_moneda
        "nomina_moneda" => $vContRep->nomina_moneda,
        //nomina_empleado_cbankBanco
        "nomina_empleado_cbankBancoToken" => $vContRep->token_bancos,
        "nomina_empleado_cbankBancoNombre" => $vContRep->clave." ".$vContRep->nombre_comercial,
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
        "nomina_empleado_departamento" => !is_null($vContRep->departamento) ? $JwtAuth->desencriptar($vContRep->departamento) : '',
        //nomina_empleado_puesto
        "nomina_empleado_puesto" => !is_null($vContRep->puesto) ? $JwtAuth->desencriptar($vContRep->puesto) : '',
        //nomina_empleado_tipo_salario
        "nomina_empleado_tipo_salario" => $salario_tipo,
        //nomina_salario_diario
        "nomina_salario_diario" => number_format($vContRep->salario_diario,$nomina_moneda_decimales,'.',''),
        "nomina_salario_diario_format" => "$".number_format($vContRep->salario_diario,$nomina_moneda_decimales,'.',',')." $nomina_moneda_name",
        //nomina_salario_integrado
        "nomina_salario_integrado" => number_format($vContRep->salario_integrado,$nomina_moneda_decimales,'.',''),
        "nomina_salario_integrado_format" => "$".number_format($vContRep->salario_integrado,$nomina_moneda_decimales,'.',',')." $nomina_moneda_name",
        //nomina_dias_trabajados
        "nomina_dias_trabajados" => $vContRep->dias_trabajados,
        //nomina_faltas
        "nomina_faltas" => intval($vContRep->faltas),
        //nomina_sueldo
        "nomina_sueldo" => number_format($vContRep->sueldo,$nomina_moneda_decimales,'.',''),
        "nomina_sueldo_format" => "$".number_format($vContRep->sueldo,$nomina_moneda_decimales,'.',',')." $nomina_moneda_name",
        //nomina_horas_extras_dobles
        "nomina_horas_extras_dobles" => number_format($vContRep->horas_extras_dobles,$nomina_moneda_decimales,'.',''),
        "nomina_horas_extras_dobles_format" => "$".number_format($vContRep->horas_extras_dobles,$nomina_moneda_decimales,'.',',')." $nomina_moneda_name",
        //nomina_aguinaldo
        "nomina_aguinaldo" => number_format($vContRep->aguinaldo,$nomina_moneda_decimales,'.',''),
        "nomina_aguinaldo_format" => "$".number_format($vContRep->aguinaldo,$nomina_moneda_decimales,'.',',')." $nomina_moneda_name",
        //nomina_horas_extras_triples
        "nomina_horas_extras_triples" => number_format($vContRep->horas_extras_triples,$nomina_moneda_decimales,'.',''),
        "nomina_horas_extras_triples_format" => "$".number_format($vContRep->horas_extras_triples,$nomina_moneda_decimales,'.',',')." $nomina_moneda_name",
        //nomina_vacaciones
        "nomina_vacaciones" => number_format($vContRep->vacaciones,$nomina_moneda_decimales,'.',''),
        "nomina_vacaciones_format" => "$".number_format($vContRep->vacaciones,$nomina_moneda_decimales,'.',',')." $nomina_moneda_name",
        //nomina_prima_vacacional
        "nomina_prima_vacacional" => number_format($vContRep->prima_vacacional,$nomina_moneda_decimales,'.',''),
        "nomina_prima_vacacional_format" => "$".number_format($vContRep->prima_vacacional,$nomina_moneda_decimales,'.',',')." $nomina_moneda_name",
        //nomina_reparto_de_utilidades
        "nomina_reparto_de_utilidades" => number_format($vContRep->reparto_de_utilidades,$nomina_moneda_decimales,'.',''),
        "nomina_reparto_de_utilidades_format" => "$".number_format($vContRep->reparto_de_utilidades,$nomina_moneda_decimales,'.',',')." $nomina_moneda_name",
        //nomina_despensa
        "nomina_despensa" => number_format($vContRep->despensa,$nomina_moneda_decimales,'.',''),
        "nomina_despensa_format" => "$".number_format($vContRep->despensa,$nomina_moneda_decimales,'.',',')." $nomina_moneda_name",
        //nomina_premios_de_asistencia
        "nomina_premios_de_asistencia" => number_format($vContRep->premios_de_asistencia,$nomina_moneda_decimales,'.',''),
        "nomina_premios_de_asistencia_format" => "$".number_format($vContRep->premios_de_asistencia,$nomina_moneda_decimales,'.',',')." $nomina_moneda_name",
        //nomina_premios_de_puntualidad
        "nomina_premios_de_puntualidad" => number_format($vContRep->premios_de_puntualidad,$nomina_moneda_decimales,'.',''),
        "nomina_premios_de_puntualidad_format" => "$".number_format($vContRep->premios_de_puntualidad,$nomina_moneda_decimales,'.',',')." $nomina_moneda_name",
        //nomina_prima_dominical
        "nomina_prima_dominical" => number_format($vContRep->prima_dominical,$nomina_moneda_decimales,'.',''),
        "nomina_prima_dominical_format" => "$".number_format($vContRep->prima_dominical,$nomina_moneda_decimales,'.',',')." $nomina_moneda_name",
        //nomina_bno_extra_x_comision_otro_edo
        "nomina_bno_extra_x_comision_otro_edo" => number_format($vContRep->bno_extra_x_comision_otro_edo,$nomina_moneda_decimales,'.',''),
        "nomina_bno_extra_x_comision_otro_edo_format" => "$".number_format($vContRep->bno_extra_x_comision_otro_edo,$nomina_moneda_decimales,'.',',')." $nomina_moneda_name",
        //nomina_indemnizacion
        "nomina_indemnizacion" => number_format($vContRep->indemnizacion,$nomina_moneda_decimales,'.',''),
        "nomina_indemnizacion_format" => "$".number_format($vContRep->indemnizacion,$nomina_moneda_decimales,'.',',')." $nomina_moneda_name",
        //nomina_prima_de_antiguedad
        "nomina_prima_de_antiguedad" => number_format($vContRep->prima_de_antiguedad,$nomina_moneda_decimales,'.',''),
        "nomina_prima_de_antiguedad_format" => "$".number_format($vContRep->prima_de_antiguedad,$nomina_moneda_decimales,'.',',')." $nomina_moneda_name",
        //nomina_otras_percepciones
        "nomina_otras_percepciones" => number_format($vContRep->otras_percepciones,$nomina_moneda_decimales,'.',''),
        "nomina_otras_percepciones_format" => "$".number_format($vContRep->otras_percepciones,$nomina_moneda_decimales,'.',',')." $nomina_moneda_name",
        //nomina_otros_pagos
        "nomina_otros_pagos" => number_format($vContRep->otros_pagos,$nomina_moneda_decimales,'.',''),
        "nomina_otros_pagos_format" => "$".number_format($vContRep->otros_pagos,$nomina_moneda_decimales,'.',',')." $nomina_moneda_name",
        //nomina_total_percepciones
        "nomina_total_percepciones" => number_format($vContRep->total_percepciones,$nomina_moneda_decimales,'.',''),
        "nomina_total_percepciones_format" => "$".number_format($vContRep->total_percepciones,$nomina_moneda_decimales,'.',',')." $nomina_moneda_name",
        //nomina_isr_ajustado_por_subsidio
        "nomina_isr_ajustado_por_subsidio" => number_format($vContRep->isr_ajustado_por_subsidio,$nomina_moneda_decimales,'.',''),
        "nomina_isr_ajustado_por_subsidio_format" => "$".number_format($vContRep->isr_ajustado_por_subsidio,$nomina_moneda_decimales,'.',',')." $nomina_moneda_name",
        //nomina_total_isr
        "nomina_total_isr" => number_format($vContRep->total_isr,$nomina_moneda_decimales,'.',''),
        "nomina_total_isr_format" => "$".number_format($vContRep->total_isr,$nomina_moneda_decimales,'.',',')." $nomina_moneda_name",
        //nomina_total_imss
        "nomina_total_imss" => number_format($vContRep->total_imss,$nomina_moneda_decimales,'.',''),
        "nomina_total_imss_format" => "$".number_format($vContRep->total_imss,$nomina_moneda_decimales,'.',',')." $nomina_moneda_name",
        //nomina_credito_fonacot
        "nomina_credito_fonacot" => number_format($vContRep->credito_fonacot,$nomina_moneda_decimales,'.',''),
        "nomina_credito_fonacot_format" => "$".number_format($vContRep->credito_fonacot,$nomina_moneda_decimales,'.',',')." $nomina_moneda_name",
        //nomina_credito_infonavit
        "nomina_credito_infonavit" => number_format($vContRep->credito_infonavit,$nomina_moneda_decimales,'.',''),
        "nomina_credito_infonavit_format" => "$".number_format($vContRep->credito_infonavit,$nomina_moneda_decimales,'.',',')." $nomina_moneda_name",
        //nomina_subsidio_empleo
        "nomina_subsidio_empleo" => number_format($vContRep->subsidio_empleo,$nomina_moneda_decimales,'.',''),
        "nomina_subsidio_empleo_format" => "$".number_format($vContRep->subsidio_empleo,$nomina_moneda_decimales,'.',',')." $nomina_moneda_name",
        //nomina_otras_deducciones
        "nomina_otras_deducciones" => number_format($vContRep->otras_deducciones,$nomina_moneda_decimales,'.',''),
        "nomina_otras_deducciones_format" => "$".number_format($vContRep->otras_deducciones,$nomina_moneda_decimales,'.',',')." $nomina_moneda_name",
        //nomina_total_deducciones
        "nomina_total_deducciones" => number_format($vContRep->total_deducciones,$nomina_moneda_decimales,'.',''),
        "nomina_total_deducciones_format" => "$".number_format($vContRep->total_deducciones,$nomina_moneda_decimales,'.',',')." $nomina_moneda_name",
        //nomina_total_efectivo
        "nomina_total_efectivo" => number_format($vContRep->total_efectivo,$nomina_moneda_decimales,'.',''),
        "nomina_total_efectivo_format" => "$".number_format($vContRep->total_efectivo,$nomina_moneda_decimales,'.',',')." $nomina_moneda_name",
        //nomina_total_en_especie
        "nomina_total_en_especie" => number_format($vContRep->total_en_especie,$nomina_moneda_decimales,'.',''),
        "nomina_total_en_especie_format" => "$".number_format($vContRep->total_en_especie,$nomina_moneda_decimales,'.',',')." $nomina_moneda_name",
        //nomina_neto_pagado
        "nomina_neto_pagado" => number_format($vContRep->neto_pagado,$nomina_moneda_decimales,'.',''),
        "nomina_neto_pagado_format" => "$".number_format($vContRep->neto_pagado,$nomina_moneda_decimales,'.',',')." $nomina_moneda_name",
        //nomina_horas_por_dia
        "nomina_horas_por_dia" => intval($vContRep->horas_por_dia),
        //nomina_salario_por_hora
        "nomina_salario_por_hora" => number_format($vContRep->salario_por_hora,$nomina_moneda_decimales,'.',''),
        "nomina_salario_por_hora_format" => "$".number_format($vContRep->salario_por_hora,$nomina_moneda_decimales,'.',',')." $nomina_moneda_name",
        //nomina_dias_jornada
        "nomina_dias_jornada" => !is_null($vContRep->nomina_jornada) && $vContRep->nomina_jornada != '' ? $vContRep->nomina_jornada : '',
        //efectivo
        'nomina_reporte_efectivo' => "$".number_format($totales_nomina_reporte_efectivo,$nomina_moneda_decimales,'.', ',')." $nomina_moneda_name",
        'nomina_pago_efectivo' => "$".number_format($totales_nomina_pago_efectivo,$nomina_moneda_decimales,'.', ',')." $nomina_moneda_name",
        'nomina_saldo_efectivo' => "$".number_format($totales_nomina_saldo_efectivo,$nomina_moneda_decimales,'.', ',')." $nomina_moneda_name",
        //'nomina_efectivo_ord_pago_token' => $nomina_efectivo_ord_pago_token,
        'nomina_efectivo_ord_pago_folio' => $nomina_efectivo_ord_pago_folio,

        //especie
        'nomina_reporte_especie' => "$".number_format($totales_nomina_reporte_especie,$nomina_moneda_decimales,'.', ',')." $nomina_moneda_name",
        'nomina_pago_especie' => "$".number_format($totales_nomina_pago_especie,$nomina_moneda_decimales,'.', ',')." $nomina_moneda_name",
        'nomina_saldo_especie' => "$".number_format($totales_nomina_saldo_especie,$nomina_moneda_decimales,'.', ',')." $nomina_moneda_name",
        //'nomina_especie_ord_pago_token' => $nomina_especie_ord_pago_token,
        'nomina_especie_ord_pago_folio' => $nomina_especie_ord_pago_folio,

        "tipo_dispersion" => !is_null($vContRep->disp_pago_referenciado) ? $vContRep->tipo_dispersion : '',
        "disp_pago_referenciado" => $disp_pago_referenciado,
        "disp_monto" => !is_null($vContRep->disp_monto) ? $vContRep->disp_monto : '',
        "disp_moneda" => !is_null($vContRep->disp_moneda) ? $vContRep->disp_moneda : '',
      ];
      ++$id_list;
    }
    return $list_reportes;
  }

  public function reporteContabilidadNominasCFDI(Request $request){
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

      $queryRepContabilidad_ = DB::table("cfdi_comprobantes_fiscales AS cfdiMain")
      ->join("cfdi_vinculacion_nomina AS cfdiVincNomi", "cfdiMain.id", "=", "cfdiVincNomi.comprobante_fiscal")
      ->join("vhum_nominas_main AS nomiMain", "cfdiVincNomi.nomina_main", "=", "nomiMain.id")
      ->join("vhum_nominas_recibos AS nomiRecibo", "cfdiVincNomi.nomina_recibo", "=", "nomiRecibo.id")
      ->join("vhum_centros_de_trabajo_catalogo AS c_trab", "nomiRecibo.nomina_registro_patronal", "c_trab.id")
      ->join("vhum_empleados_catalogo AS nomi_trab", "cfdiVincNomi.empleado_referenciado", "=", "nomi_trab.id")
      ->join("teci_bancos AS bank", "nomi_trab.trabcuentabanc_banco", "=", "bank.id")
      ->join("sos_personas AS people", "nomi_trab.empleado_name", "=", "people.id")
      //efectivo_dispersion
      ->leftJoin("fnzs_pagos_nomina_empleado_dispersion AS pay_nomi_disp", function ($join) {
        $join->on("nomiRecibo.id", "=", "pay_nomi_disp.nomina_recibo")
        ->on("cfdiVincNomi.empleado_referenciado", "=", "pay_nomi_disp.empleado_referenciado");
      })

      //especie_dispersion
      ->leftJoin("vhum_nominas_especie AS n_espe", "nomiMain.id", "=", "n_espe.nomina_main")
      ->leftJoin("vhum_nominas_especie_desglose AS desg_nesp", "n_espe.id", "=", "desg_nesp.nomina_especie")
      ->leftJoin("fnzs_pagos_nomina_empleado_especie AS pay_nomi_espe", function ($join) {
        $join->on("desg_nesp.id", "=", "pay_nomi_espe.nomina_especie")
        ->on("cfdiVincNomi.empleado_referenciado", "=", "pay_nomi_espe.empleado_referenciado");
      })

      ->join("main_empresas AS emp", "nomiMain.nomina_empresa", "=", "emp.id")
      ->join("main_empresa_usuario AS empuser", "emp.id", "=", "empuser.empresa")
      ->join("teci_usuarios_catalogo AS users", "empuser.usuario", "=", "users.id")
      ->where([
        "nomiMain.nomina_status" => TRUE, 
        "emp.empresa_token" => $empresa, 
        "users.usuario_token" => $usuario
      ])
      ->when($periodo != 'all_partidas', function ($query) use ($fechaInicio, $fechaFin) {
        return $query->whereBetween("nomiMain.nomina_fecha_contabilizacion", [$fechaInicio, $fechaFin]);
      })
      ->select(
        "cfdiMain.*",
        "nomiMain.id AS factura_nomina",
        "nomiMain.nomina_folio_interior",
        "nomiMain.nomina_subfolio",
        "nomiMain.nomina_cancelada",
        "nomiMain.*",
        "nomiRecibo.id AS recibo_nomina",
        "nomiRecibo.nomina_moneda AS recibo_nomina_moneda",
        "nomiRecibo.*",
        "nomi_trab.*",
        "people.*",
        "c_trab.*",
        "bank.*",
        "emp.*",
        "pay_nomi_disp.pago_referenciado AS disp_efect_pago",
        "pay_nomi_disp.monto AS disp_efect_monto",
        "pay_nomi_disp.moneda AS disp_efect_moneda",
        "desg_nesp.id AS desglose_especie_id",
        "pay_nomi_espe.pago_referenciado AS disp_especie_pago",
        "pay_nomi_espe.monto AS disp_especie_monto",
        "pay_nomi_espe.moneda AS disp_especie_moneda"
      )
      ->orderBy('nomiMain.id', 'DESC')
      ->get();

      $queryRepContabilidad__ = DB::table("cfdi_comprobantes_fiscales AS cfdiMain")
      ->join("cfdi_vinculacion_nomina AS cfdiVincNomi", "cfdiMain.id", "=", "cfdiVincNomi.comprobante_fiscal")
      ->join("vhum_nominas_main AS nomiMain", "cfdiVincNomi.nomina_main", "=", "nomiMain.id")
      ->join("vhum_nominas_recibos AS nomiRecibo", "cfdiVincNomi.nomina_recibo", "=", "nomiRecibo.id")
      ->join("vhum_centros_de_trabajo_catalogo AS c_trab", "nomiRecibo.nomina_registro_patronal", "c_trab.id")
      ->join("vhum_empleados_catalogo AS nomi_trab", "cfdiVincNomi.empleado_referenciado", "=", "nomi_trab.id")
      ->join("teci_bancos AS bank", "nomi_trab.trabcuentabanc_banco", "=", "bank.id")
      ->join("sos_personas AS people", "nomi_trab.empleado_name", "=", "people.id")
      //especie
      ->leftJoin("vhum_nominas_especie AS n_espe", "nomiMain.id", "=", "n_espe.nomina_main")
      ->leftJoin("vhum_nominas_especie_desglose AS desg_nesp", "n_espe.id", "=", "desg_nesp.nomina_especie")

      ->join("main_empresas AS emp", "nomiMain.nomina_empresa", "=", "emp.id")
      ->join("main_empresa_usuario AS empuser", "emp.id", "=", "empuser.empresa")
      ->join("teci_usuarios_catalogo AS users", "empuser.usuario", "=", "users.id")
      ->where([
        "nomiMain.nomina_status" => TRUE, 
        "emp.empresa_token" => $empresa, 
        "users.usuario_token" => $usuario
      ])
      ->when($periodo != 'all_partidas', function ($query) use ($fechaInicio, $fechaFin) {
        return $query->whereBetween("nomiMain.nomina_fecha_contabilizacion", [$fechaInicio, $fechaFin]);
      })
      ->select(
        "cfdiMain.*",
        "cfdiVincNomi.empleado_referenciado",
        "nomiMain.id AS factura_nomina",
        "nomiMain.nomina_folio_interior",
        "nomiMain.nomina_subfolio",
        "nomiMain.nomina_cancelada",
        "nomiMain.*",
        "nomiRecibo.id AS recibo_nomina",
        "nomiRecibo.nomina_moneda AS recibo_nomina_moneda",
        "nomiRecibo.*",
        "nomi_trab.*",
        "people.*",
        "c_trab.*",
        "bank.*",
        "emp.*",
        "desg_nesp.id AS desglose_especie_id"
      )
      ->orderBy('nomiMain.id', 'DESC')
      ->get();
      
      // 1. Consulta para Dispersiones en EFECTIVO
      $queryEfectivo = DB::table("cfdi_comprobantes_fiscales AS cfdiMain")
      ->join("cfdi_vinculacion_nomina AS cfdiVincNomi", "cfdiMain.id", "=", "cfdiVincNomi.comprobante_fiscal")
      ->join("vhum_nominas_main AS nomiMain", "cfdiVincNomi.nomina_main", "=", "nomiMain.id")
      ->join("vhum_nominas_recibos AS nomiRecibo", "cfdiVincNomi.nomina_recibo", "=", "nomiRecibo.id")
      ->join("vhum_centros_de_trabajo_catalogo AS c_trab", "nomiRecibo.nomina_registro_patronal", "=", "c_trab.id")
      ->join("vhum_empleados_catalogo AS nomi_trab", "cfdiVincNomi.empleado_referenciado", "=", "nomi_trab.id")
      ->join("teci_bancos AS bank", "nomi_trab.trabcuentabanc_banco", "=", "bank.id")
      ->join("sos_personas AS people", "nomi_trab.empleado_name", "=", "people.id")
      
      //// JOIN directo al pago en efectivo filtrado por empleado
      //->join("fnzs_pagos_nomina_empleado_dispersion AS pay_nomi_disp", function ($join) {
      //  $join->on("nomiRecibo.id", "=", "pay_nomi_disp.nomina_recibo")
      //  ->on("cfdiVincNomi.empleado_referenciado", "=", "pay_nomi_disp.empleado_referenciado");
      //})
  
      ->leftJoin("fnzs_pagos_nomina_empleado_dispersion AS pay_nomi_disp", function ($join) {
        $join->on("nomiRecibo.id", "=", "pay_nomi_disp.nomina_recibo")
        ->on("cfdiVincNomi.empleado_referenciado", "=", "pay_nomi_disp.empleado_referenciado");
      })
  
      ->join("main_empresas AS emp", "nomiMain.nomina_empresa", "=", "emp.id")
      ->join("main_empresa_usuario AS empuser", "emp.id", "=", "empuser.empresa")
      ->join("teci_usuarios_catalogo AS users", "empuser.usuario", "=", "users.id")
      ->where([
        "nomiMain.nomina_status" => TRUE, 
        "emp.empresa_token" => $empresa, 
        "users.usuario_token" => $usuario
      ])
      ->when($periodo != 'all_partidas', function ($query) use ($fechaInicio, $fechaFin) {
        return $query->whereBetween("nomiMain.nomina_fecha_contabilizacion", [$fechaInicio, $fechaFin]);
      })
      ->select(
        "cfdiMain.*",
        "nomiMain.id AS factura_nomina",
        "nomiMain.nomina_folio_interior",
        "nomiMain.nomina_subfolio",
        "nomiMain.nomina_cancelada",
        "nomiMain.*",
        "nomiRecibo.id AS recibo_nomina",
        "nomiRecibo.nomina_moneda AS recibo_nomina_moneda",
        "nomiRecibo.*",
        "nomi_trab.*",
        "people.*",
        "c_trab.*",
        "bank.*",
        "emp.*",
          
        // Identificador y campos específicos de pago
        DB::raw("'EFECTIVO' AS tipo_dispersion"),
        "pay_nomi_disp.pago_referenciado AS disp_pago_referenciado",
        "pay_nomi_disp.monto AS disp_monto",
        "pay_nomi_disp.moneda AS disp_moneda"
      );
      
      // 2. Consulta para Dispersiones en ESPECIE
      $queryEspecie = DB::table("cfdi_comprobantes_fiscales AS cfdiMain")
      ->join("cfdi_vinculacion_nomina AS cfdiVincNomi", "cfdiMain.id", "=", "cfdiVincNomi.comprobante_fiscal")
      ->join("vhum_nominas_main AS nomiMain", "cfdiVincNomi.nomina_main", "=", "nomiMain.id")
      ->join("vhum_nominas_recibos AS nomiRecibo", "cfdiVincNomi.nomina_recibo", "=", "nomiRecibo.id")
      ->join("vhum_centros_de_trabajo_catalogo AS c_trab", "nomiRecibo.nomina_registro_patronal", "=", "c_trab.id")
      ->join("vhum_empleados_catalogo AS nomi_trab", "cfdiVincNomi.empleado_referenciado", "=", "nomi_trab.id")
      ->join("teci_bancos AS bank", "nomi_trab.trabcuentabanc_banco", "=", "bank.id")
      ->join("sos_personas AS people", "nomi_trab.empleado_name", "=", "people.id")
      
      // JOIN directo a especie filtrado por empleado
      ->join("vhum_nominas_especie AS n_espe", "nomiMain.id", "=", "n_espe.nomina_main")
      ->join("vhum_nominas_especie_desglose AS desg_nesp", "n_espe.id", "=", "desg_nesp.nomina_especie")
      ->join("fnzs_pagos_nomina_empleado_especie AS pay_nomi_espe", function ($join) {
        $join->on("desg_nesp.id", "=", "pay_nomi_espe.nomina_especie")
        ->on("cfdiVincNomi.empleado_referenciado", "=", "pay_nomi_espe.empleado_referenciado");
      })
  
      ->join("main_empresas AS emp", "nomiMain.nomina_empresa", "=", "emp.id")
      ->join("main_empresa_usuario AS empuser", "emp.id", "=", "empuser.empresa")
      ->join("teci_usuarios_catalogo AS users", "empuser.usuario", "=", "users.id")
      ->where([
        "nomiMain.nomina_status" => TRUE, 
        "emp.empresa_token" => $empresa, 
        "users.usuario_token" => $usuario
      ])
      ->when($periodo != 'all_partidas', function ($query) use ($fechaInicio, $fechaFin) {
        return $query->whereBetween("nomiMain.nomina_fecha_contabilizacion", [$fechaInicio, $fechaFin]);
      })
      ->select(
        "cfdiMain.*",
        "nomiMain.id AS factura_nomina",
        "nomiMain.nomina_folio_interior",
        "nomiMain.nomina_subfolio",
        "nomiMain.nomina_cancelada",
        "nomiMain.*",
        "nomiRecibo.id AS recibo_nomina",
        "nomiRecibo.nomina_moneda AS recibo_nomina_moneda",
        "nomiRecibo.*",
        "nomi_trab.*",
        "people.*",
        "c_trab.*",
        "bank.*",
        "emp.*",
          
        // Mismas columnas aliases para empatar el UNION
        DB::raw("'ESPECIE' AS tipo_dispersion"),
        "pay_nomi_espe.pago_referenciado AS disp_pago_referenciado",
        "pay_nomi_espe.monto AS disp_monto",
        "pay_nomi_espe.moneda AS disp_moneda"
      );
  
      // 3. Ejecutar UNION ALL
      $queryRepContabilidad = $queryEfectivo
      ->unionAll($queryEspecie)
      ->get();

      if ($queryRepContabilidad->isEmpty()) {
        $dataMensaje = array(
          'code' => 200,
          'status' => 'error',
          'message' => 'No se encontraron reportes registrados'
        );
      } else {
        $JwtAuth = new \App\Helpers\JwtAuth();
        $reporte_general = $this->eachGeneralcontabilidadNominaReportes($queryRepContabilidad,$empresa,$usuario,$JwtAuth);

        $dataMensaje = array(
          'reporte_general' => collect($reporte_general)->sortBy('id')->values(),
          'code' => 200,
          'status' => 'success'
        );
      }
    }
    return response()->json($dataMensaje, $dataMensaje['code']);
  }

  //Impuestos Sobre nómina
  private function eachGeneralcontabilidadISNReportes($reportesContabilidad,$empresa,$usuario,$JwtAuth){
    //$idProveedor = $reportesContabilidad->pluck('proveedor')->filter()->unique()->toArray();
    $idImpEstado = $reportesContabilidad->pluck('nomi_imp_estado')->filter()->unique()->toArray();
    $impEstadoMap = DB::table('fnzs_catalogos_fed_estados_municipios')->whereIn('id', $idImpEstado)->get()->keyBy('id');

    $nomiIDImpToken = $reportesContabilidad->pluck('id_isn')->filter()->unique()->toArray();

    $list_reportes = [];
    $id_list = 1;
    foreach ($reportesContabilidad as $vContRep) {
      $folio_nomina = $vContRep->nomi_imp_folio_interior;
      $post_folio_nomina = $vContRep->nomi_imp_subfolio;
      $nomi_imp_folio = 'NOM-IMP-'.$JwtAuth->generarFolio($folio_nomina).(!is_null($post_folio_nomina) ? '-'.$post_folio_nomina : '');
      
      $nomi_imp_moneda = $vContRep->nomi_imp_moneda;
      $nomi_imp_moneda_decimales = $JwtAuth->getMonedaAPI($vContRep->nomi_imp_moneda);
      $ejercicio = $vContRep->nomi_imp_ejercicio;
      $periodo_inicio = $vContRep->nomi_imp_periodo_inicio;
      $periodo_fin = $vContRep->nomi_imp_periodo_fin;
      
      $queryImpEstado = $impEstadoMap->get($vContRep->nomi_imp_estado);
      $estado_rfc = $queryImpEstado ? $queryImpEstado->fed_est_mun_rfc : '';
      $estado_entidad = $queryImpEstado ? $JwtAuth->desencriptar($queryImpEstado->fed_est_mun_entidad) : '';
      $estado_all_info = $queryImpEstado ? $queryImpEstado->fed_est_mun_rfc.' '.$JwtAuth->desencriptar($queryImpEstado->fed_est_mun_entidad) : '';

      $queryIMPNominaPagoDone = DB::table("fnzs_pagos_pago AS pay")
      ->join("fnzs_pagos_pago_ordenes_vinculadas AS vinc", "pay.id", "=","vinc.pago_realizado")
      ->join("fnzs_pagos_orden AS order", "vinc.orden_pago_vinculada", "=", "order.id")
      ->join("vhum_nominas_impuestos AS nomImp", "order.impuesto_sobre_nomina", "=", "nomImp.id")
      ->where('nomImp.nomi_imp_token',$vContRep->nomi_imp_token)
      ->select('order.token_ordenPago', 'order.folio_ordenPago')
      ->first();

      $totales_isn_pago = DB::table("fnzs_pagos_pago AS pay")
      ->join("fnzs_pagos_pago_ordenes_vinculadas AS vinc", "pay.id", "=","vinc.pago_realizado")
      ->join("fnzs_pagos_orden AS order", "vinc.orden_pago_vinculada", "=", "order.id")
      ->join("vhum_nominas_impuestos AS nomImp", "order.impuesto_sobre_nomina", "=", "nomImp.id")
      ->where('nomImp.nomi_imp_token',$vContRep->nomi_imp_token)
      ->sum('pay.monto_pago');

      $totales_isn_saldo = $vContRep->nomi_imp_impuesto_total_a_pagar - $totales_isn_pago;

      $isn_ord_pago_token = $vContRep->token_ordenPago;
      $isn_ord_pago_folio = "ORDP-".$JwtAuth->generarFolio($vContRep->folio_ordenPago);

      $list_reportes[] = [
        "id" => $id_list,
        //cfdi_comprobante
        "cfdi_comprobantes_token" => $vContRep->cfdi_comprobantes_token,
        "origen_proceso" => $vContRep->origen_proceso,
        "cfdi_comprobante_fecha_contabilizacion" => $vContRep->cfdi_comprobante_fecha_contabilizacion ? $vContRep->cfdi_comprobante_fecha_contabilizacion : '',
        "cfdi_comprobante_version" => $vContRep->cfdi_comprobante_version ? $vContRep->cfdi_comprobante_version : '',
        "cfdi_comprobante_serie" => $vContRep->cfdi_comprobante_serie ? $vContRep->cfdi_comprobante_serie : '',
        "cfdi_comprobante_folio" => $vContRep->cfdi_comprobante_folio ? $vContRep->cfdi_comprobante_folio : '',
        "cfdi_comprobante_fecha" => $vContRep->cfdi_comprobante_fecha ? $vContRep->cfdi_comprobante_fecha : '',
        "cfdi_comprobante_forma_de_pago" => $vContRep->cfdi_comprobante_forma_de_pago ? $vContRep->cfdi_comprobante_forma_de_pago : '',
        "cfdi_comprobante_metodo_de_pago" => $vContRep->cfdi_comprobante_metodo_de_pago ? $vContRep->cfdi_comprobante_metodo_de_pago : '',
        "cfdi_comprobante_subtotal" => $vContRep->cfdi_comprobante_subtotal ? $vContRep->cfdi_comprobante_subtotal : '',
        "cfdi_comprobante_descuento" => $vContRep->cfdi_comprobante_descuento ? $vContRep->cfdi_comprobante_descuento : '',
        "cfdi_comprobante_moneda" => $vContRep->cfdi_comprobante_moneda ? $vContRep->cfdi_comprobante_moneda : '',
        "cfdi_comprobante_tipo_de_cambio" => $vContRep->cfdi_comprobante_tipo_de_cambio ? $vContRep->cfdi_comprobante_tipo_de_cambio : '',
        "cfdi_comprobante_total" => $vContRep->cfdi_comprobante_total ? $vContRep->cfdi_comprobante_total : '',
        "cfdi_comprobante_confirmacion" => $vContRep->cfdi_comprobante_confirmacion ? $vContRep->cfdi_comprobante_confirmacion : '',
        "cfdi_comprobante_tipo_de_comprobante" => $vContRep->cfdi_comprobante_tipo_de_comprobante ? $vContRep->cfdi_comprobante_tipo_de_comprobante : '',
        "cfdi_comprobante_lugar_de_expedicion" => $vContRep->cfdi_comprobante_lugar_de_expedicion ? $vContRep->cfdi_comprobante_lugar_de_expedicion : '',
        "cfdi_comprobante_no_de_certificado" => $vContRep->cfdi_comprobante_no_de_certificado ? $vContRep->cfdi_comprobante_no_de_certificado : '',
        "cfdi_comprobante_sello" => $vContRep->cfdi_comprobante_sello ? $vContRep->cfdi_comprobante_sello : '',
        "cfdi_comprobante_certificado" => $vContRep->cfdi_comprobante_certificado ? $vContRep->cfdi_comprobante_certificado : '',
        "cfdi_relacionados_tipo_de_relacion" => $vContRep->cfdi_relacionados_tipo_de_relacion ? $vContRep->cfdi_relacionados_tipo_de_relacion : '',
        "cfdi_relacionados_uuid" => $vContRep->cfdi_relacionados_uuid ? $vContRep->cfdi_relacionados_uuid : '',
        "cfdi_emisor_rfc" => $vContRep->cfdi_emisor_rfc ? $vContRep->cfdi_emisor_rfc : '',
        "cfdi_emisor_nombre" => $vContRep->cfdi_emisor_nombre ? $vContRep->cfdi_emisor_nombre : '',
        "cfdi_emisor_regimen_fiscal" => $vContRep->cfdi_emisor_regimen_fiscal ? $vContRep->cfdi_emisor_regimen_fiscal : '',
        "cfdi_receptor_rfc" => $vContRep->cfdi_receptor_rfc ? $vContRep->cfdi_receptor_rfc : '',
        "cfdi_receptor_uso_del_cfdi" => $vContRep->cfdi_receptor_uso_del_cfdi ? $vContRep->cfdi_receptor_uso_del_cfdi : '',
        "cfdi_receptor_regimen_fiscal" => $vContRep->cfdi_receptor_regimen_fiscal ? $vContRep->cfdi_receptor_regimen_fiscal : '',
        "cfdi_receptor_domicilio_fiscal" => $vContRep->cfdi_receptor_domicilio_fiscal ? $vContRep->cfdi_receptor_domicilio_fiscal : '',
        "cfdi_complementoUUID" => $vContRep->cfdi_complementoUUID ? $vContRep->cfdi_complementoUUID : '',
        "cfdi_complementoVersion" => $vContRep->cfdi_complementoVersion ? $vContRep->cfdi_complementoVersion : '',
        "cfdi_complementoFechaTimbrado" => $vContRep->cfdi_complementoFechaTimbrado ? $vContRep->cfdi_complementoFechaTimbrado : '',
        "cfdi_complementoRfcProvCertif" => $vContRep->cfdi_complementoRfcProvCertif ? $vContRep->cfdi_complementoRfcProvCertif : '',
        "cfdi_complementoNoCertificadoSAT" => $vContRep->cfdi_complementoNoCertificadoSAT ? $vContRep->cfdi_complementoNoCertificadoSAT : '',
        "cfdi_complementoSelloCFD" => $vContRep->cfdi_complementoSelloCFD ? $vContRep->cfdi_complementoSelloCFD : '',
        "cfdi_complementoSelloSAT" => $vContRep->cfdi_complementoSelloSAT ? $vContRep->cfdi_complementoSelloSAT : '',
        "cfdi_cancelado" => (bool)$vContRep->cfdi_cancelado,
        "cfdi_cancel_user" => $vContRep->cfdi_cancelado && $vContRep->cfdi_cancel_user ? $vContRep->cfdi_cancel_user : '',
        "cfdi_cancel_fecha_cont" => $vContRep->cfdi_cancelado && $vContRep->cfdi_cancel_fecha_cont ? $JwtAuth->mostrarUnixAFechaMexico($vContRep->cfdi_cancel_fecha_cont) : '',
        "cfdi_cancel_comentarios" => $vContRep->cfdi_cancelado && $vContRep->cfdi_cancel_comentarios ? $JwtAuth->desencriptar($vContRep->cfdi_cancel_comentarios) : '',
        
        "nomi_imp_folio" => $nomi_imp_folio,
        "nomi_imp_fecha_contabilizacion" => $JwtAuth->mostrarUnixAFechaMexico($vContRep->nomi_imp_fecha_contabilizacion),
        "nomi_imp_estado_rfc" => $estado_rfc,
        "nomi_imp_estado_entidad" => $estado_entidad,
        "nomi_imp_estado_all_info" => $estado_all_info,
        "nomi_imp_ejercicio" => $ejercicio,
        "nomi_imp_periodo_inicio" => ucfirst(Carbon::createFromTimestamp($vContRep->nomi_imp_periodo_inicio)->locale('es')->translatedFormat('F')),
        "nomi_imp_periodo_fin" => ucfirst(Carbon::createFromTimestamp($vContRep->nomi_imp_periodo_fin)->locale('es')->translatedFormat('F')),
        "nomi_imp_fecha_vencimiento" => $JwtAuth->mostrarUnixAFechaMexico($vContRep->nomi_imp_fecha_vencimiento),
        "nomi_imp_fecha_presentacion" => $JwtAuth->mostrarUnixAFechaMexico($vContRep->nomi_imp_fecha_presentacion),
        "nomi_imp_tipo_declaracion" => $vContRep->nomi_imp_tipo_declaracion == 'comple' ? "complementaria" : "normal",
        "nomi_imp_moneda" => "MXN",
        "nomi_imp_impuesto_total_a_pagar" => "$".number_format($vContRep->nomi_imp_impuesto_total_a_pagar,$nomi_imp_moneda_decimales,'.',',')." $nomi_imp_moneda",
        'nomi_imp_pago' => "$".number_format($totales_isn_pago,$nomi_imp_moneda_decimales,'.', ',')." $nomi_imp_moneda",
        'nomi_imp_saldo' => "$".number_format($totales_isn_saldo,$nomi_imp_moneda_decimales,'.', ',')." $nomi_imp_moneda",
        'nomi_imp_ord_pago_token' => $isn_ord_pago_token,
        'nomi_imp_ord_pago_folio' => $isn_ord_pago_folio,
        "folio_pagos" => $vContRep->folio_pagos ? "PAGO-".$JwtAuth->generarFolio($vContRep->folio_pagos) : '',
        "pago_monto" => $vContRep->folio_pagos ? "$".number_format($vContRep->orden_pago_monto,$nomi_imp_moneda_decimales,'.', ',')." $nomi_imp_moneda" : '',
      ];
      ++$id_list;
    }
    return $list_reportes;
  }

  public function reporteContabilidadISNCFDI(Request $request){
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

      $queryRepContabilidad = DB::table("cfdi_comprobantes_fiscales AS cfdiMain")
      ->join("cfdi_vinculacion_isn AS cfdiVincISN", "cfdiMain.id", "=", "cfdiVincISN.comprobante_fiscal")
      ->join("vhum_nominas_impuestos AS nomImp", "cfdiVincISN.isn_vinculado", "=", "nomImp.id")
      ->join("fnzs_pagos_orden AS order", "nomImp.id", "=", "order.impuesto_sobre_nomina")

      ->leftJoin("fnzs_pagos_pago_ordenes_vinculadas AS vinc", "order.id", "=", "vinc.orden_pago_vinculada")
      ->leftJoin("fnzs_pagos_pago AS pay", "vinc.pago_realizado", "=","pay.id")

      ->join("main_empresas AS emp", "nomImp.nomina_empresa", "=", "emp.id")
      ->join("main_empresa_usuario AS empuser", "emp.id", "=", "empuser.empresa")
      ->join("teci_usuarios_catalogo AS users", "empuser.usuario", "=", "users.id")
      ->where([
        "nomImp.nomi_imp_status" => TRUE, 
        "emp.empresa_token" => $empresa, 
        "users.usuario_token" => $usuario
      ])
      ->when($periodo != 'all_partidas', function ($query) use ($fechaInicio, $fechaFin) {
        return $query->whereBetween("nomImp.nomi_imp_fecha_contabilizacion", [$fechaInicio, $fechaFin]);
      })
      ->select(
        "emp.*",
        "cfdiMain.*",
        "nomImp.id AS id_isn",
        "nomImp.nomi_imp_folio_interior",
        "nomImp.nomi_imp_subfolio",
        //"nomImp.status_cancelacion AS cancel_buy",
        "nomImp.*",
        "order.*",

        "vinc.orden_pago_monto",
        "pay.folio_pagos"
      )
      ->orderBy('cfdiMain.id', 'DESC')
      ->get();
      
      if ($queryRepContabilidad->isEmpty()) {
        $dataMensaje = array(
          'code' => 200,
          'status' => 'error',
          'message' => 'No se encontraron reportes registrados'
        );
      } else {
        $JwtAuth = new \App\Helpers\JwtAuth();
        $reporte_general = $this->eachGeneralcontabilidadISNReportes($queryRepContabilidad,$empresa,$usuario,$JwtAuth);

        $dataMensaje = array(
          'reporte_general' => collect($reporte_general)->sortBy('id')->values(),
          'code' => 200,
          'status' => 'success'
        );
      }
    }
    return response()->json($dataMensaje, $dataMensaje['code']);
  }

  //Aportaciones de seguridad social
  private function eachGeneralcontabilidadIMSSReportes($reportesContabilidad,$empresa,$usuario,$JwtAuth){
    $idAportacion = $reportesContabilidad->pluck('factura_aportacion_imss')->filter()->unique()->toArray();
    $idImssProveedor = $reportesContabilidad->pluck('proveedor_imss')->filter()->unique()->toArray();
    $idInfonavitProveedor = $reportesContabilidad->pluck('proveedor_infonavit')->filter()->unique()->toArray();
    
    $cuotasPatronalesMap = DB::table("imss_cuotas_detalle")
    //->join("vhum_aportaciones_seguridad_social_main AS social_main", "imsDet.aportaciones_main", "social_main.id")
    ->whereIn('aportaciones_main',$idAportacion)
    ->whereNotIn('label', ['SUBTOTAL', 'SUBTOTAL SEGUROS IMSS', 'SUBTOTAL RCV','SUBTOTAL VIVIENDA Y ACV'])
    ->select(
      'aportaciones_main AS aportacion',
      DB::raw('SUM(patronal) AS patronal')
    )
    ->groupBy('aportaciones_main')
    ->get()
    ->keyBy('aportacion');

    $cuotasObrerasMap = DB::table("imss_cuotas_detalle")
    ->whereIn('aportaciones_main',$idAportacion)
    ->whereNotIn('label', ['SUBTOTAL', 'SUBTOTAL SEGUROS IMSS', 'SUBTOTAL RCV','SUBTOTAL VIVIENDA Y ACV'])
    ->select(
      'aportaciones_main AS aportacion',
      DB::raw('SUM(obrera) AS obrera')
    )
    ->groupBy('aportaciones_main')
    ->get()
    ->keyBy('aportacion');

    $cuotasTotalesMap = DB::table("imss_cuotas_detalle")
    ->whereIn('aportaciones_main',$idAportacion)
    ->whereNotIn('label', ['SUBTOTAL', 'SUBTOTAL SEGUROS IMSS', 'SUBTOTAL RCV','SUBTOTAL VIVIENDA Y ACV'])
    ->select(
      'aportaciones_main AS aportacion',
      DB::raw('SUM(total) AS total')
    )
    ->groupBy('aportaciones_main')
    ->get()
    ->keyBy('aportacion');

    $aportSegSocialTotalesPagoMap = DB::table("fnzs_pagos_pago AS pay")
    ->join("fnzs_pagos_pago_ordenes_vinculadas AS vinc", "pay.id", "=","vinc.pago_realizado")
    ->join("fnzs_pagos_orden AS order", "vinc.orden_pago_vinculada", "=", "order.id")
    ->whereIn('order.aportacion_seguridad_social',$idAportacion)
    ->select(
      'order.aportacion_seguridad_social AS aportacion',
      DB::raw('SUM(pay.monto_pago) AS monto_pago')
    )
    ->groupBy('order.aportacion_seguridad_social')
    ->get()
    ->keyBy('aportacion');

    $prvSocialImssMap = DB::table("fnzs_catalogos_fed_estados_municipios")->whereIn('id',$idImssProveedor)->get()->keyBy('id');

    $prvSocialInfonavitMap = DB::table("fnzs_catalogos_fed_estados_municipios")->whereIn('id',$idInfonavitProveedor)->get()->keyBy('id');

    $list_reportes = [];
    $id_list = 1;
    foreach ($reportesContabilidad as $vContRep) {
      $folio_interior = $vContRep->aport_ssocial_folio_interior;
      $post_folio = $vContRep->aport_ssocial_subfolio;
      $folio_aport = 'APORT-IMSS-'.$JwtAuth->generarFolio($folio_interior).(!is_null($post_folio) ? '-'.$post_folio : '');

      $aport_ssocial_moneda = $vContRep->aport_ssocial_moneda;
      $aport_ssocial_moneda_decimales = $JwtAuth->getMonedaAPI($vContRep->aport_ssocial_moneda);

      $totales_cuotas_patronales = $cuotasPatronalesMap->get($vContRep->factura_aportacion_imss)->patronal ?? 0;
      $totales_cuotas_obreras = $cuotasObrerasMap->get($vContRep->factura_aportacion_imss)->obrera ?? 0;
      $totales_cuotas_totales = $cuotasTotalesMap->get($vContRep->factura_aportacion_imss)->total ?? 0;

      $totalesAportSegSocialPago = $aportSegSocialTotalesPagoMap->get($vContRep->factura_aportacion_imss)->monto_pago ?? 0;
      $totalesAportSegSocialSaldo = $totales_cuotas_totales - $totalesAportSegSocialPago;

      $periodo_pago_seguros_imss = !is_null($vContRep->periodo_pago_seguros_imss_anio) && !is_null($vContRep->periodo_pago_seguros_imss_mes) ? ucfirst(Carbon::create($vContRep->periodo_pago_seguros_imss_anio, $vContRep->periodo_pago_seguros_imss_mes, 1)->locale('es')->isoFormat('MMMM YYYY')) : '';
      $pago_rcv_infonavit_inicio = !is_null($vContRep->pago_rcv_infonavit_inicio) ? ucfirst(Carbon::createFromTimestamp($vContRep->pago_rcv_infonavit_inicio)->locale('es')->translatedFormat('F')) : '';
      $pago_rcv_infonavit_fin = !is_null($vContRep->pago_rcv_infonavit_fin) ? ucfirst(Carbon::createFromTimestamp($vContRep->pago_rcv_infonavit_fin)->locale('es')->translatedFormat('F')) : '';
      $pago_rcv_infonavit = $pago_rcv_infonavit_inicio != '' && $pago_rcv_infonavit_fin != '' ? "$pago_rcv_infonavit_inicio - $pago_rcv_infonavit_fin" : '';
      
      $socialImssPrv = $prvSocialImssMap->get($vContRep->proveedor_imss);
      $prv_imss_token = $vContRep->proveedor_imss && $socialImssPrv ? $socialImssPrv->fed_est_mun_token : '';
      $prv_imss_folio = $vContRep->proveedor_imss && $socialImssPrv ? 'FEM-'.$JwtAuth->generarFolio($socialImssPrv->fed_est_mun_folio).(!is_null($socialImssPrv->fed_est_mun_subfolio) ? '-'.$socialImssPrv->fed_est_mun_subfolio : '') : '';
      $prv_imss_entidad = $vContRep->proveedor_imss && $socialImssPrv ? $JwtAuth->desencriptar($socialImssPrv->fed_est_mun_entidad) : '';
      $prv_imss_rfc = $vContRep->proveedor_imss && $socialImssPrv ? $socialImssPrv->fed_est_mun_rfc : '';
      
      $socialInfonavitPrv = $prvSocialInfonavitMap->get($vContRep->proveedor_infonavit);
      $prv_infonavit_token = $pago_rcv_infonavit_inicio != '' && $pago_rcv_infonavit_fin != '' && $socialInfonavitPrv ? $socialInfonavitPrv->fed_est_mun_token : '';
      $fed_est_mun_folio_infnt = 'FEM-'.$JwtAuth->generarFolio($socialInfonavitPrv->fed_est_mun_folio).(!is_null($socialInfonavitPrv->fed_est_mun_subfolio) ? '-'.$socialInfonavitPrv->fed_est_mun_subfolio : '');
      $prv_infonavit_folio = $pago_rcv_infonavit_inicio != '' && $pago_rcv_infonavit_fin != '' && $socialInfonavitPrv ? $fed_est_mun_folio_infnt : '';
      $prv_infonavit_entidad = $pago_rcv_infonavit_inicio != '' && $pago_rcv_infonavit_fin != '' && $socialInfonavitPrv ? $JwtAuth->desencriptar($socialInfonavitPrv->fed_est_mun_entidad) : '';
      $prv_infonavit_rfc = $pago_rcv_infonavit_inicio != '' && $pago_rcv_infonavit_fin != '' && $socialInfonavitPrv ? $socialInfonavitPrv->fed_est_mun_rfc : '';

      $list_reportes[] = [
        "id" => $id_list,
        //cfdi_comprobante
        "cfdi_comprobantes_token" => $vContRep->cfdi_comprobantes_token,
        "origen_proceso" => $vContRep->origen_proceso." (".$vContRep->comprobante_tipo.")",
        "cfdi_comprobante_fecha_contabilizacion" => $vContRep->cfdi_comprobante_fecha_contabilizacion ? $vContRep->cfdi_comprobante_fecha_contabilizacion : '',
        "cfdi_comprobante_version" => $vContRep->cfdi_comprobante_version ? $vContRep->cfdi_comprobante_version : '',
        "cfdi_comprobante_serie" => $vContRep->cfdi_comprobante_serie ? $vContRep->cfdi_comprobante_serie : '',
        "cfdi_comprobante_folio" => $vContRep->cfdi_comprobante_folio ? $vContRep->cfdi_comprobante_folio : '',
        "cfdi_comprobante_fecha" => $vContRep->cfdi_comprobante_fecha ? $vContRep->cfdi_comprobante_fecha : '',
        "cfdi_comprobante_forma_de_pago" => $vContRep->cfdi_comprobante_forma_de_pago ? $vContRep->cfdi_comprobante_forma_de_pago : '',
        "cfdi_comprobante_metodo_de_pago" => $vContRep->cfdi_comprobante_metodo_de_pago ? $vContRep->cfdi_comprobante_metodo_de_pago : '',
        "cfdi_comprobante_subtotal" => $vContRep->cfdi_comprobante_subtotal ? $vContRep->cfdi_comprobante_subtotal : '',
        "cfdi_comprobante_descuento" => $vContRep->cfdi_comprobante_descuento ? $vContRep->cfdi_comprobante_descuento : '',
        "cfdi_comprobante_moneda" => $vContRep->cfdi_comprobante_moneda ? $vContRep->cfdi_comprobante_moneda : '',
        "cfdi_comprobante_tipo_de_cambio" => $vContRep->cfdi_comprobante_tipo_de_cambio ? $vContRep->cfdi_comprobante_tipo_de_cambio : '',
        "cfdi_comprobante_total" => $vContRep->cfdi_comprobante_total ? $vContRep->cfdi_comprobante_total : '',
        "cfdi_comprobante_confirmacion" => $vContRep->cfdi_comprobante_confirmacion ? $vContRep->cfdi_comprobante_confirmacion : '',
        "cfdi_comprobante_tipo_de_comprobante" => $vContRep->cfdi_comprobante_tipo_de_comprobante ? $vContRep->cfdi_comprobante_tipo_de_comprobante : '',
        "cfdi_comprobante_lugar_de_expedicion" => $vContRep->cfdi_comprobante_lugar_de_expedicion ? $vContRep->cfdi_comprobante_lugar_de_expedicion : '',
        "cfdi_comprobante_no_de_certificado" => $vContRep->cfdi_comprobante_no_de_certificado ? $vContRep->cfdi_comprobante_no_de_certificado : '',
        "cfdi_comprobante_sello" => $vContRep->cfdi_comprobante_sello ? $vContRep->cfdi_comprobante_sello : '',
        "cfdi_comprobante_certificado" => $vContRep->cfdi_comprobante_certificado ? $vContRep->cfdi_comprobante_certificado : '',
        "cfdi_relacionados_tipo_de_relacion" => $vContRep->cfdi_relacionados_tipo_de_relacion ? $vContRep->cfdi_relacionados_tipo_de_relacion : '',
        "cfdi_relacionados_uuid" => $vContRep->cfdi_relacionados_uuid ? $vContRep->cfdi_relacionados_uuid : '',
        "cfdi_emisor_rfc" => $vContRep->cfdi_emisor_rfc ? $vContRep->cfdi_emisor_rfc : '',
        "cfdi_emisor_nombre" => $vContRep->cfdi_emisor_nombre ? $vContRep->cfdi_emisor_nombre : '',
        "cfdi_emisor_regimen_fiscal" => $vContRep->cfdi_emisor_regimen_fiscal ? $vContRep->cfdi_emisor_regimen_fiscal : '',
        "cfdi_receptor_rfc" => $vContRep->cfdi_receptor_rfc ? $vContRep->cfdi_receptor_rfc : '',
        "cfdi_receptor_uso_del_cfdi" => $vContRep->cfdi_receptor_uso_del_cfdi ? $vContRep->cfdi_receptor_uso_del_cfdi : '',
        "cfdi_receptor_regimen_fiscal" => $vContRep->cfdi_receptor_regimen_fiscal ? $vContRep->cfdi_receptor_regimen_fiscal : '',
        "cfdi_receptor_domicilio_fiscal" => $vContRep->cfdi_receptor_domicilio_fiscal ? $vContRep->cfdi_receptor_domicilio_fiscal : '',
        "cfdi_complementoUUID" => $vContRep->cfdi_complementoUUID ? $vContRep->cfdi_complementoUUID : '',
        "cfdi_complementoVersion" => $vContRep->cfdi_complementoVersion ? $vContRep->cfdi_complementoVersion : '',
        "cfdi_complementoFechaTimbrado" => $vContRep->cfdi_complementoFechaTimbrado ? $vContRep->cfdi_complementoFechaTimbrado : '',
        "cfdi_complementoRfcProvCertif" => $vContRep->cfdi_complementoRfcProvCertif ? $vContRep->cfdi_complementoRfcProvCertif : '',
        "cfdi_complementoNoCertificadoSAT" => $vContRep->cfdi_complementoNoCertificadoSAT ? $vContRep->cfdi_complementoNoCertificadoSAT : '',
        "cfdi_complementoSelloCFD" => $vContRep->cfdi_complementoSelloCFD ? $vContRep->cfdi_complementoSelloCFD : '',
        "cfdi_complementoSelloSAT" => $vContRep->cfdi_complementoSelloSAT ? $vContRep->cfdi_complementoSelloSAT : '',
        "cfdi_cancelado" => (bool)$vContRep->cfdi_cancelado,
        "cfdi_cancel_user" => $vContRep->cfdi_cancelado && $vContRep->cfdi_cancel_user ? $vContRep->cfdi_cancel_user : '',
        "cfdi_cancel_fecha_cont" => $vContRep->cfdi_cancelado && $vContRep->cfdi_cancel_fecha_cont ? $JwtAuth->mostrarUnixAFechaMexico($vContRep->cfdi_cancel_fecha_cont) : '',
        "cfdi_cancel_comentarios" => $vContRep->cfdi_cancelado && $vContRep->cfdi_cancel_comentarios ? $JwtAuth->desencriptar($vContRep->cfdi_cancel_comentarios) : '',

        //compra
        "aport_ssocial_folio" => $folio_aport,
        "aport_ssocial_fecha_contabilizacion" => $JwtAuth->mostrarUnixAFechaMexico($vContRep->aport_ssocial_fecha_contabilizacion),
        "aport_ssocial_fecha_presentacion" => $JwtAuth->mostrarUnixAFechaMexico($vContRep->aport_ssocial_fecha_presentacion),
        "aport_ssocial_registro_patronal_uuid" => $vContRep->centrotrab_uuid,
        "aport_ssocial_registro_patronal_serie" => $vContRep->centrotrab_clave_registro_patronal_imss,
        "periodo_pago_seguros_imss" => $periodo_pago_seguros_imss,
        "pago_rcv_infonavit" => $pago_rcv_infonavit,
        "folio_sua" => $vContRep->folio_sua,
        "clave_recepcion_archivo_pago" => $vContRep->clave_recepcion_archivo_pago,
        "propuesta_fecha_limite_pago" => $JwtAuth->mostrarUnixAFechaMexico($vContRep->propuesta_fecha_limite_pago),
        "linea_captura_sipare" => $vContRep->linea_captura_sipare,
        "propuesta_s_m_g_d_f" => "$ ".number_format($vContRep->propuesta_s_m_g_d_f,$aport_ssocial_moneda_decimales,'.',',')." $aport_ssocial_moneda",
        "propuesta_fecha_salario_minimo_pago" => $JwtAuth->mostrarUnixAFechaMexico($vContRep->propuesta_fecha_salario_minimo_pago),
        "propuesta_valor_uma" => "$ ".number_format($vContRep->propuesta_valor_uma,$aport_ssocial_moneda_decimales,'.',',')." $aport_ssocial_moneda",
        "propuesta_num_de_cotizantes" => $vContRep->propuesta_num_de_cotizantes,
        "propuesta_num_dias_a_cotizar" => $vContRep->propuesta_num_dias_a_cotizar,
        "propuesta_num_de_acreditados" => $vContRep->propuesta_num_de_acreditados,
        "cuotas_patronales" => "$ ".number_format($totales_cuotas_patronales,$aport_ssocial_moneda_decimales,'.',',')." $aport_ssocial_moneda",
        "cuotas_obreras" => "$ ".number_format($totales_cuotas_obreras,$aport_ssocial_moneda_decimales,'.',',')." $aport_ssocial_moneda",
        "cuotas_totales" => "$ ".number_format($totales_cuotas_totales,$aport_ssocial_moneda_decimales,'.',',')." $aport_ssocial_moneda",
        'aport_ssocial_pago' => "$".number_format($totalesAportSegSocialPago,$aport_ssocial_moneda_decimales,'.', ',')." $aport_ssocial_moneda",
        'aport_ssocial_saldo' => "$".number_format($totalesAportSegSocialSaldo,$aport_ssocial_moneda_decimales,'.', ',')." $aport_ssocial_moneda",
        'aport_ssocial_ord_pago_token' => $vContRep->token_ordenPago,
        'aport_ssocial_ord_pago_folio' => "ORDP-".$JwtAuth->generarFolio($vContRep->folio_ordenPago),

        "observaciones" => $JwtAuth->desencriptar($vContRep->observaciones),

        "prv_imss_token" => $prv_imss_token,
        "prv_imss_folio" => $prv_imss_folio,
        "prv_imss_entidad" => $prv_imss_entidad,
        "prv_imss_rfc" => $prv_imss_rfc,

        "prv_infonavit_token" => $prv_infonavit_token,
        "prv_infonavit_folio" => $prv_infonavit_folio,
        "prv_infonavit_entidad" => $prv_infonavit_entidad,
        "prv_infonavit_rfc" => $prv_infonavit_rfc,
        "folio_pagos" => $vContRep->folio_pagos ? "PAGO-".$JwtAuth->generarFolio($vContRep->folio_pagos) : '',
        "pago_monto" => $vContRep->folio_pagos ? "$".number_format($vContRep->orden_pago_monto,$aport_ssocial_moneda_decimales,'.', ',')." $aport_ssocial_moneda" : '',
      ];
      ++$id_list;
    }
    return $list_reportes;
  }

  public function reporteContabilidadIMSSCFDI(Request $request){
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

      $queryRepContabilidad = DB::table("cfdi_comprobantes_fiscales AS cfdiMain")
      ->join("cfdi_vinculacion_aport_seg_social_imss AS cfdiVincIMSS", "cfdiMain.id", "=", "cfdiVincIMSS.comprobante_fiscal")
      ->join("vhum_aportaciones_seguridad_social_main AS social_main", "cfdiVincIMSS.aport_seg_social_vinculado", "=", "social_main.id")
      ->join("vhum_centros_de_trabajo_catalogo AS c_trab", "social_main.aport_ssocial_registro_patronal", "c_trab.id")
      ->join("fnzs_pagos_orden AS order_pag", "social_main.id", "order_pag.aportacion_seguridad_social")

      ->leftJoin("fnzs_pagos_pago_ordenes_vinculadas AS vinc", "order_pag.id", "=", "vinc.orden_pago_vinculada")
      ->leftJoin("fnzs_pagos_pago AS pay", "vinc.pago_realizado", "=","pay.id")

      ->join("main_empresas AS emp", "social_main.aport_ssocial_empresa", "=", "emp.id")
      ->join("main_empresa_usuario AS empuser", "emp.id", "=", "empuser.empresa")
      ->join("teci_usuarios_catalogo AS users", "empuser.usuario", "=", "users.id")
      ->where([
        "social_main.aport_ssocial_status" => TRUE, 
        "emp.empresa_token" => $empresa, 
        "users.usuario_token" => $usuario
      ])
      ->when($periodo != 'all_partidas', function ($query) use ($fechaInicio, $fechaFin) {
        return $query->whereBetween("social_main.aport_ssocial_fecha_contabilizacion", [$fechaInicio, $fechaFin]);
      })
      ->select(
        "cfdiMain.*",
        "cfdiVincIMSS.comprobante_tipo",
        "social_main.id AS factura_aportacion_imss",
        "social_main.aport_ssocial_folio_interior",
        "social_main.aport_ssocial_subfolio",
        //"social_main.status_cancelacion AS cancel_buy",
        "social_main.*",
        "c_trab.*",

        "order_pag.*",
        "vinc.orden_pago_monto",
        "pay.folio_pagos",
        "emp.*"
      )
      ->orderBy('cfdiMain.id', 'DESC')
      ->get();
      
      if ($queryRepContabilidad->isEmpty()) {
        $dataMensaje = array(
          'code' => 200,
          'status' => 'error',
          'message' => 'No se encontraron reportes registrados'
        );
      } else {
        $JwtAuth = new \App\Helpers\JwtAuth();
        $reporte_general = $this->eachGeneralcontabilidadIMSSReportes($queryRepContabilidad,$empresa,$usuario,$JwtAuth);

        $dataMensaje = array(
          'reporte_general' => collect($reporte_general)->sortBy('id')->values(),
          'code' => 200,
          'status' => 'success'
        );
      }
    }
    return response()->json($dataMensaje, $dataMensaje['code']);
  }

  //Depreciaciones
  public function reporteContabilidadDepreciaciones(Request $request){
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

      $queryRepContabilidad = DB::table("cfdi_comprobantes_fiscales AS cfdiMain")
      ->join("cfdi_vinculacion_compras AS cfdiVincBuy", "cfdiMain.id", "=", "cfdiVincBuy.comprobante_fiscal")
      ->join("eegr_compras AS buy", "cfdiVincBuy.compra_vinculada", "=", "buy.id")
      ->join("eegr_compras_detalle AS detBuy", "buy.id", "=", "detBuy.numero_compra")

      ->join("main_empresas AS emp", "buy.comprador", "=", "emp.id")
      ->join("main_empresa_usuario AS empuser", "emp.id", "=", "empuser.empresa")
      ->join("teci_usuarios_catalogo AS users", "empuser.usuario", "=", "users.id")
      ->where([
        "buy.status_compra" => TRUE, 
        "emp.empresa_token" => $empresa, 
        "users.usuario_token" => $usuario
      ])
      ->when($periodo != 'all_partidas', function ($query) use ($fechaInicio, $fechaFin) {
        return $query->whereBetween("buy.fecha_contabilizacion", [$fechaInicio, $fechaFin]);
      })
      ->select(
        "cfdiMain.*",
        "buy.id AS factura_compra",
        "buy.folio_compra",
        "buy.post_folio AS post_folio_compra",
        "buy.status_cancelacion AS cancel_buy",
        "buy.*",
        "detBuy.id AS detalle_compra",
        "detBuy.*",
        "emp.*"
      )
      ->orderBy('cfdiMain.id', 'DESC')
      ->get();
      
      if ($queryRepContabilidad->isEmpty()) {
        $dataMensaje = array(
          'code' => 200,
          'status' => 'error',
          'message' => 'No se encontraron reportes registrados'
        );
      } else {
        $JwtAuth = new \App\Helpers\JwtAuth();
        $reporte_general = $this->eachGeneralcontabilidadReportes($queryRepContabilidad,$empresa,$usuario,$JwtAuth);

        $dataMensaje = array(
          'reporte_general' => collect($reporte_general)->sortBy('id')->values(),
          'code' => 200,
          'status' => 'success'
        );
      }
    }
    return response()->json($dataMensaje, $dataMensaje['code']);
  }

  //Amortizaciones
  public function reporteContabilidadAmortizaciones(Request $request){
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

      $queryRepContabilidad = DB::table("cfdi_comprobantes_fiscales AS cfdiMain")
      ->join("cfdi_vinculacion_compras AS cfdiVincBuy", "cfdiMain.id", "=", "cfdiVincBuy.comprobante_fiscal")
      ->join("eegr_compras AS buy", "cfdiVincBuy.compra_vinculada", "=", "buy.id")
      ->join("eegr_compras_detalle AS detBuy", "buy.id", "=", "detBuy.numero_compra")

      ->join("main_empresas AS emp", "buy.comprador", "=", "emp.id")
      ->join("main_empresa_usuario AS empuser", "emp.id", "=", "empuser.empresa")
      ->join("teci_usuarios_catalogo AS users", "empuser.usuario", "=", "users.id")
      ->where([
        "buy.status_compra" => TRUE, 
        "emp.empresa_token" => $empresa, 
        "users.usuario_token" => $usuario
      ])
      ->when($periodo != 'all_partidas', function ($query) use ($fechaInicio, $fechaFin) {
        return $query->whereBetween("buy.fecha_contabilizacion", [$fechaInicio, $fechaFin]);
      })
      ->select(
        "cfdiMain.*",
        "buy.id AS factura_compra",
        "buy.folio_compra",
        "buy.post_folio AS post_folio_compra",
        "buy.status_cancelacion AS cancel_buy",
        "buy.*",
        "detBuy.id AS detalle_compra",
        "detBuy.*",
        "emp.*"
      )
      ->orderBy('cfdiMain.id', 'DESC')
      ->get();
      
      if ($queryRepContabilidad->isEmpty()) {
        $dataMensaje = array(
          'code' => 200,
          'status' => 'error',
          'message' => 'No se encontraron reportes registrados'
        );
      } else {
        $JwtAuth = new \App\Helpers\JwtAuth();
        $reporte_general = $this->eachGeneralcontabilidadReportes($queryRepContabilidad,$empresa,$usuario,$JwtAuth);

        $dataMensaje = array(
          'reporte_general' => collect($reporte_general)->sortBy('id')->values(),
          'code' => 200,
          'status' => 'success'
        );
      }
    }
    return response()->json($dataMensaje, $dataMensaje['code']);
  }

  //Pagos
  private function eachGeneralcontabilidadPagosReportes($reportesContabilidad,$empresa,$usuario,$JwtAuth){
    //$idProveedor = $reportesContabilidad->pluck('proveedor')->filter()->unique()->toArray();
    $idCancela = $reportesContabilidad->pluck('pago_orden_cancel_user')->filter()->unique()->toArray();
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

    $list_reportes = [];
    $id_list = 1;
    foreach ($reportesContabilidad as $vContRep) {
      $folio_pagos = "PAGO-".$JwtAuth->generarFolio($vContRep->folio_pagos);

      $autorizacion_pay = $vContRep->autorizacion_pay ? true : false;
      $fecha_autorizacion_pay = $vContRep->autorizacion_pay ? $JwtAuth->mostrarUnixAFechaMexico($vContRep->fecha_autorizacion_pay) : "---";
      $status_pay_bool = $vContRep->autorizacion_pay && $vContRep->orden_terminada_bool ? true : false;
      $status_pay_date = $vContRep->autorizacion_pay && $vContRep->orden_terminada_bool ? $JwtAuth->mostrarUnixAFechaMexico($vContRep->orden_terminada_fecha) : "---";

      $pago_orden_cancel_user = "";
      if ($vContRep->pago_orden_cancelada) {
        $queryUserCancel = $UsuarioCancelaMap->get($vContRep->pago_orden_cancel_user);
        $pago_orden_cancel_user = $queryUserCancel ? $JwtAuth->desencriptarNombres($queryUserCancel->paterno, $queryUserCancel->materno, $queryUserCancel->nombre) : '';
      }

      $fecha_contabilizacion_doc_anterior = "";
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
      $oBuy = $this->ordenPagoService->eachOrdenPagoCompra($vContRep->factura_compra,$empresa,$usuario,$JwtAuth);
      if ($vContRep->factura_compra && $oBuy) {
        //echo $vContRep->factura_compra." ";
        $factura_relacionada_typo = $oBuy['factura_relacionada_typo']; //exit;//var_dump($compra);
        $fecha_contabilizacion_doc_anterior = $oBuy['fecha_contabilizacion_doc_anterior']; //exit;//var_dump($compra);
        $orden_emisor_personal_token = $oBuy['orden_emisor_personal_token']; //exit;//var_dump($compra);
        $orden_emisor_personal_folio = $oBuy['orden_emisor_personal_folio']; //exit;//var_dump($compra);
        $orden_emisor_personal_nombre = $oBuy['orden_emisor_personal_nombre']; //exit;//var_dump($compra);
        $orden_emisor_personal_nombre_comercial = $oBuy['orden_emisor_personal_nombre_comercial']; //exit;//var_dump($compra);
        $orden_moneda_inicial_name = $oBuy['orden_moneda_inicial_name']; //exit;//var_dump($compra);
        $orden_moneda_inicial_decimales = $oBuy['orden_moneda_inicial_decimales']; //exit;//var_dump($compra);
        $orden_moneda_autorizado_inicial_name = $oBuy['orden_moneda_autorizado_inicial_name']; //exit;//var_dump($compra);
        $orden_moneda_autorizado_inicial_decimales = $oBuy['orden_moneda_autorizado_inicial_decimales']; //exit;//var_dump($compra);
        $orden_moneda_autorizado_final_name = $oBuy['orden_moneda_autorizado_final_name']; //exit;//var_dump($compra);
        $orden_moneda_autorizado_final_decimales = $oBuy['orden_moneda_autorizado_final_decimales']; //exit;//var_dump($compra);
        $factura_relacionada_token = $oBuy['factura_relacionada_token']; //exit;//var_dump($compra);
        $factura_relacionada_string = $oBuy['factura_relacionada_string']; //exit;//var_dump($compra);
        $factura_relacionada_link = $oBuy['factura_relacionada_link']; //exit;//var_dump($compra);
        $orden_emisor_emp = $oBuy['orden_emisor_emp']; //exit;//var_dump($compra);
        $importe_total_inicial = $oBuy['importe_total_inicial']; //exit;//var_dump($compra);
        $importe_autorizado_inicial = $oBuy['importe_autorizado_inicial']; //exit;//var_dump($compra);
        $importe_autorizado_final = $oBuy['importe_autorizado_final']; //exit;//var_dump($compra);
        $importe_total_anticipo = $oBuy['importe_total_anticipo']; //exit;//var_dump($compra);
      }

      $list_reportes[] = [
        "id" => $id_list,
        //cfdi_comprobante
        "token_pagos" => $vContRep->token_pagos,
        "folio_pagos" => $folio_pagos,
        //"folio_operacion" => $vContRep->folio_operacion,
        "fecha_pago" => $JwtAuth->mostrarUnixAFechaMexico($vContRep->fecha_pago),
        "fecha_contabilizacion" => !empty($vContRep->fecha_contabilizacion) ? $JwtAuth->mostrarUnixAFechaMexico($vContRep->fecha_contabilizacion) : "",
        //cancelado
        "pago_cancelado" => $vContRep->pago_cancelado ? true : false,	
        "pago_cancelado_translate" => $vContRep->pago_cancelado ? 'canceled_reg' : 'approved_reg',
        "pago_folio_cancelacion" => $vContRep->pago_cancelado ? "PCAN-".$JwtAuth->generarFolio($vContRep->pago_folio_cancelacion) : "",
        "pago_fecha_cancelacion" => $vContRep->pago_cancelado ? $JwtAuth->mostrarUnixAFechaMexico($vContRep->pago_fecha_cancelacion) : "",
        "pago_fecha_contabilizacion_cancelacion" => $vContRep->pago_cancelado ? $JwtAuth->mostrarUnixAFechaMexico($vContRep->pago_fecha_contabilizacion_cancelacion) : "",
        "monto_pago" => $vContRep->monto_pago,
        "monto_pago_format" => "$".number_format($vContRep->monto_pago,$JwtAuth->getMonedaAPI($vContRep->p_moneda),'.', ',')." $vContRep->p_moneda",
        "monto_pago_resultant" => "$".number_format($vContRep->monto_pago * $vContRep->tipo_cambio,$JwtAuth->getMonedaAPI($vContRep->p_moneda),'.', ',')." $vContRep->p_moneda",
        "observacionesPago" => !is_null($vContRep->observacionesPago) ? $JwtAuth->desencriptar($vContRep->observacionesPago) : '',
        "tipo_cambio" => $vContRep->tipo_cambio,
        "tipo_cambio_format" => "$".number_format($vContRep->tipo_cambio,$JwtAuth->getMonedaAPI($vContRep->p_moneda),'.',',')." $vContRep->p_moneda",
        "p_moneda" => $vContRep->p_moneda,
        //forma_pago
        "forma_pago_pago" => !is_null($vContRep->forma_pago_pago) ? $vContRep->forma_pago_pago." - ".$JwtAuth->getFormasPagoAPI($vContRep->forma_pago_pago) : '',
        //"forma_metodo_pago_cfdi" => $pago_rr_forma_metodo_pago_cfdi,

        //orden de pago
        "token_ordenPago" => $vContRep->token_ordenPago,
        "folio_ordenPago" => "ORDP-".$JwtAuth->generarFolio($vContRep->folio_ordenPago),//folio_ordenPago
        "fecha_contabilizacion_doc_anterior" => $JwtAuth->mostrarUnixAFechaMexico($fecha_contabilizacion_doc_anterior),
        "fecha_contabilizacion_orden_pago" => $vContRep->fecha_contabilizacion_ordenPago ? $JwtAuth->mostrarUnixAFechaMexico($vContRep->fecha_contabilizacion_ordenPago) : '',//fecha_contabilizacion_ordenPago
        "fecha_registro" => $JwtAuth->mostrarUnixAFechaMexico($vContRep->fecha_sistema_ordenp),//fecha_sistema_ordenp
        "autorizacion_pay" => $autorizacion_pay,
        "autorizacion_pay_translate" => $autorizacion_pay ? 'yes_auth' : 'not_auth',
        "autorizacion_pay_text" => "",
        "fecha_autorizacion_pay" => $fecha_autorizacion_pay,
        "orden_bloqueada" => $vContRep->orden_bloqueada ? true : false,//orden_bloqueada
        "status_pago" => $status_pay_bool,//orden_terminada_bool
        "status_pago_date" => $status_pay_date,//orden_terminada_fecha
        "factura_relacionada_tipo_" => $this->ordenPagoService->factura_relacionada_orden_pago($vContRep),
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
        "importe_total_inicial" => $this->ordenPagoService->muestraCantidadesConMoneda($importe_total_inicial,$orden_moneda_inicial_name,$orden_moneda_inicial_decimales),
        "importe_autorizado_inicial_simple" => number_format($importe_autorizado_inicial, $orden_moneda_autorizado_inicial_decimales, '.', ''),
        "orden_moneda_inicial_autorizada_tkn" => $orden_moneda_autorizado_inicial_tkn,
        "orden_moneda_inicial_autorizada_name" => $orden_moneda_autorizado_inicial_name,
        "importe_autorizado_inicial_format" => $this->ordenPagoService->muestraCantidadesConMoneda($importe_autorizado_inicial,$orden_moneda_autorizado_inicial_name,$orden_moneda_autorizado_inicial_decimales),
        //$orden_moneda_inicial_decimales = 0;
        "importe_autorizado_final_simple" => number_format($importe_autorizado_final, $orden_moneda_autorizado_final_decimales, '.', ''),
        "importe_autorizado_final" => $this->ordenPagoService->muestraCantidadesConMoneda($importe_autorizado_final,$orden_moneda_autorizado_final_name,$orden_moneda_autorizado_final_decimales),
        "orden_moneda_final_autorizada_name" => $orden_moneda_autorizado_final_name,

        //"pagos_realizados" => number_format($pagos_realizados, $orden_moneda_autorizado_final_decimales, '.', ''),
        //"pagos_realizados_format" => number_format($pagos_realizados, $orden_moneda_autorizado_final_decimales, '.', ',')." $orden_moneda_autorizado_final_name",
        //"importe_restante" => number_format($pago_restante, $orden_moneda_autorizado_final_decimales, '.', ''),
        //"importe_restante_format" => number_format($pago_restante, $orden_moneda_autorizado_final_decimales, '.', ',')." $orden_moneda_autorizado_final_name",
        //"importe_por_pagar" => "0.00",
        //"importe_por_pagar_format" => "$".number_format(0, $orden_moneda_autorizado_final_decimales, '.', ',')." $orden_moneda_autorizado_final_name",
        //"debe_simple" => number_format($pago_restante, $orden_moneda_autorizado_final_decimales, '.', ''),
        //"debe_format" => "$".number_format($pago_restante, $orden_moneda_autorizado_final_decimales, '.', ',')." $orden_moneda_autorizado_final_name",
        "pago_anticipado" => "$".number_format($importe_total_anticipo, $orden_moneda_autorizado_final_decimales, '.', ',')." $orden_moneda_autorizado_final_name",


        //fecha_desbloqueo
        //tentativa_pago
        
        //factura_compra
        //anticipo_proveedor
        //ord_proveedor
        //factura_venta
        //ord_cliente
        //ord_deudor
        //ord_anticipo
        //reembolso_main
        //reembolso_solicitud
        //nomina_main
        //nomina_en_especie
        //impuesto_sobre_nomina
        //aportacion_seguridad_social
        //declaracion_imp_federales
        //asimilados_reporte
        //doc_anterior_fecha_contabilizacion
        
        "pago_orden_cancelada" => (bool)$vContRep->pago_orden_cancelada,//pago_orden_cancelada
        "pago_orden_cancel_user" => $vContRep->pago_orden_cancelada ? $pago_orden_cancel_user : '',//pago_orden_cancel_user
        "pago_orden_cancel_fecha_cont" => $vContRep->pago_orden_cancelada ? $JwtAuth->mostrarUnixAFechaMexico($vContRep->pago_orden_cancel_fecha_cont) : '',//pago_orden_cancel_fecha_cont
        "pago_orden_cancel_comentarios" => $vContRep->pago_orden_cancelada ? $JwtAuth->desencriptar($vContRep->pago_orden_cancel_comentarios) : ''//pago_orden_cancel_comentarios
      ];
      ++$id_list;
    }
    return $list_reportes;
  }

  public function reporteContabilidadPagosCFDI(Request $request){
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

      $queryRepContabilidad = DB::table("fnzs_pagos_pago AS payment")
      //->join("cfdi_vinculacion_compras AS cfdiVincBuy", "cfdiMain.id", "=", "cfdiVincBuy.comprobante_fiscal")
      //->join("eegr_compras AS buy", "cfdiVincBuy.compra_vinculada", "=", "buy.id")
      //->join("eegr_compras_detalle AS detBuy", "buy.id", "=", "detBuy.numero_compra")

      ->join("fnzs_pagos_pago_ordenes_vinculadas AS vinc", "payment.id", "=", "vinc.pago_realizado")
      ->join("fnzs_pagos_orden AS order_pag", "vinc.orden_pago_vinculada", "order_pag.id")

      ->join("main_empresas AS emp", "payment.empresa", "=", "emp.id")
      ->join("main_empresa_usuario AS empuser", "emp.id", "=", "empuser.empresa")
      ->join("teci_usuarios_catalogo AS users", "empuser.usuario", "=", "users.id")
      ->where([
        "payment.status_pagos" => TRUE, 
        "emp.empresa_token" => $empresa, 
        "users.usuario_token" => $usuario
      ])
      ->when($periodo != 'all_partidas', function ($query) use ($fechaInicio, $fechaFin) {
        return $query->whereBetween("buy.fecha_contabilizacion", [$fechaInicio, $fechaFin]);
      })
      ->select(
        //"cfdiMain.*",
        "payment.id AS id_pago",
        "payment.folio_pagos",
        "payment.pago_cancelado",
        "payment.*",
        
        "vinc.orden_pago_monto",
        "order_pag.*",

        "emp.*"
      )
      ->orderBy('payment.id', 'DESC')
      ->get();
      
      if ($queryRepContabilidad->isEmpty()) {
        $dataMensaje = array(
          'code' => 200,
          'status' => 'error',
          'message' => 'No se encontraron reportes registrados'
        );
      } else {
        $JwtAuth = new \App\Helpers\JwtAuth();
        $reporte_general = $this->eachGeneralcontabilidadPagosReportes($queryRepContabilidad,$empresa,$usuario,$JwtAuth);

        $dataMensaje = array(
          'reporte_general' => collect($reporte_general)->sortBy('id')->values(),
          'code' => 200,
          'status' => 'success'
        );
      }
    }
    return response()->json($dataMensaje, $dataMensaje['code']);
  }
}