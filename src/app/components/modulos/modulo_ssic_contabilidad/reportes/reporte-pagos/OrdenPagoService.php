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
      $fecha_autorizacion_pay = $rOrdPag->autorizacion_pay ? $JwtAuth->mostrarUnixAFechaMexico($rOrdPag->fecha_autorizacion_pay) : "---";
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
          $fecha_contabilizacion_doc_anterior = $oBuy->fecha_contabilizacion;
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
          $fecha_contabilizacion_doc_anterior = $oSell->fecha_contabilizacion;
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
          //$fecha_contabilizacion_doc_anterior = $JwtAuth->mostrarUnixAFechaMexico($rReem->fecha_contabilizacion);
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
          $fecha_contabilizacion_doc_anterior = $oAnt->ant_fecha_contabilizacion;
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
          $fecha_contabilizacion_doc_anterior = $ordAnt->ant_fecha_contabilizacion;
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
  
            $fecha_contabilizacion_doc_anterior = $vEspNom->nomina_esp_fecha_contabilizacion;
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
            
            $fecha_contabilizacion_doc_anterior = $vNom->nomina_fecha_contabilizacion;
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
          $fecha_contabilizacion_doc_anterior = $oIsn->nomi_imp_fecha_contabilizacion;
          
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
          $fecha_contabilizacion_doc_anterior = $oIMMS->aport_ssocial_fecha_contabilizacion;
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
          $fecha_contabilizacion_doc_anterior = $oDecFed->declaracion_fecha_contabilizacion;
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
          $fecha_contabilizacion_doc_anterior = $oAsim->asim_fecha_contabilizacion;
  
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
      $status_pay_date = $rOrdPag->autorizacion_pay && $rOrdPag->orden_terminada_bool ? $JwtAuth->mostrarUnixAFechaMexico($rOrdPag->orden_terminada_fecha) : "---";
      $pagos_realizados = DB::table("fnzs_pagos_pago AS pay")
      ->join("fnzs_pagos_pago_ordenes_vinculadas AS vinc", "pay.id", "=", "vinc.pago_realizado")
      ->where([
        "vinc.vinculo_cancelado" => FALSE,
        "vinc.orden_pago_vinculada" => $rOrdPag->orden_pago_id
      ])
      ->sum('vinc.orden_pago_monto');
  
      $lista_pagos_realizados = $JwtAuth->pagosDoneBYOrden($rOrdPag->token_ordenPago);
      $numero_pagos_realizados = count($lista_pagos_realizados);
      $pago_restante = $numero_pagos_realizados > 0 ? $importe_autorizado_final - $pagos_realizados : $importe_autorizado_final;
  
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
          "fecha_contabilizacion_doc_anterior" => $JwtAuth->mostrarUnixAFechaMexico($fecha_contabilizacion_doc_anterior),//$fecha_contabilizacion_doc_anterior,
          "fecha_contabilizacion_orden_pago" => $rOrdPag->fecha_contabilizacion_ordenPago ? $JwtAuth->mostrarUnixAFechaMexico($rOrdPag->fecha_contabilizacion_ordenPago) : '',
          "fecha_registro" => $JwtAuth->mostrarUnixAFechaMexico($rOrdPag->fecha_sistema_ordenp),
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
          "pagos_realizados" => number_format($pagos_realizados, $orden_moneda_autorizado_final_decimales, '.', ''),
          "pagos_realizados_format" => number_format($pagos_realizados, $orden_moneda_autorizado_final_decimales, '.', ',')." $orden_moneda_autorizado_final_name",
          "importe_restante" => number_format($pago_restante, $orden_moneda_autorizado_final_decimales, '.', ''),
          "importe_restante_format" => number_format($pago_restante, $orden_moneda_autorizado_final_decimales, '.', ',')." $orden_moneda_autorizado_final_name",
          "importe_por_pagar" => "0.00",
          "importe_por_pagar_format" => "$".number_format(0, $orden_moneda_autorizado_final_decimales, '.', ',')." $orden_moneda_autorizado_final_name",
          "debe_simple" => number_format($pago_restante, $orden_moneda_autorizado_final_decimales, '.', ''),
          "debe_format" => "$".number_format($pago_restante, $orden_moneda_autorizado_final_decimales, '.', ',')." $orden_moneda_autorizado_final_name",
          "pago_anticipado" => "$".number_format($importe_total_anticipo, $orden_moneda_autorizado_final_decimales, '.', ',')." $orden_moneda_autorizado_final_name",
          //$orden_moneda_final_decimales /= 0;
          "status_pago" => $status_pay_bool,
          "status_pago_date" => $status_pay_date,
          "empresa" => "", //empresa
          "comprador" => "", //comprador
          "open_inside" => false, //comprador
          "detail_orden" => [], //comprador
          "autorizacion_proceso" => false, //comprador
          //pagos_realizados
          "orden_pagos_realizados_view_list" => false,
          "numero_pagos_realizados" => $numero_pagos_realizados,
          "lista_pagos_realizados" => $lista_pagos_realizados,
          "pago_realizado_token" => $numero_pagos_realizados == 1 ? $lista_pagos_realizados[0]['token_pagos'] : '---',
          "pago_realizado_folio" => $numero_pagos_realizados == 1 ? $lista_pagos_realizados[0]['folio_pagos'] : '---',
          "pago_realizado_status" => $numero_pagos_realizados == 1 ? $lista_pagos_realizados[0]['status_pago'] : '---',
          "pago_realizado_folio_operacion" => $numero_pagos_realizados == 1 ? $lista_pagos_realizados[0]['folio_operacion'] : '---',
          "pago_realizado_fecha_pago" => $numero_pagos_realizados == 1 ? $lista_pagos_realizados[0]['fecha_pago'] : '---',
          "pago_realizado_fecha_contabilizacion" => $numero_pagos_realizados == 1 ? $lista_pagos_realizados[0]['fecha_contabilizacion'] : '',
          "pago_realizado_monto" => $numero_pagos_realizados == 1 ? $lista_pagos_realizados[0]['monto_pago'] : '---',
          "pago_realizado_observaciones" => $numero_pagos_realizados == 1 ? $lista_pagos_realizados[0]['observacionesPago'] : '---',
          "pago_realizado_tipo_cambio" => $numero_pagos_realizados == 1 ? $lista_pagos_realizados[0]['tipo_cambio'] : '---',
          "pago_realizado_moneda" => $numero_pagos_realizados == 1 ? $lista_pagos_realizados[0]['p_moneda'] : '---',
          "pago_realizado_destino" => $numero_pagos_realizados == 1 ? $lista_pagos_realizados[0]['destino'] : '---',
          "pago_realizado_concepto" => $numero_pagos_realizados == 1 ? $lista_pagos_realizados[0]['concepto'] : '---',
          //forma_pago
          "pago_realizado_forma_pago_vinculada" => $numero_pagos_realizados == 1 ? ($lista_pagos_realizados[0]['acreedor_name'] == '' ? $lista_pagos_realizados[0]['forma_pago_vinculada'] : '') : '---',
          "pago_realizado_forma_pago_cfdi" => $numero_pagos_realizados == 1 ? $lista_pagos_realizados[0]['forma_pago_cfdi'] : '---',
          "pago_realizado_metodo_pago_cfdi" => $numero_pagos_realizados == 1 ? $lista_pagos_realizados[0]['metodo_pago_cfdi'] : '---',
          "pago_realizado_forma_metodo_pago_cfdi" => $pago_rr_forma_metodo_pago_cfdi,
          //proveedor
          "pago_realizado_proveedor_token" => $numero_pagos_realizados == 1 ? $lista_pagos_realizados[0]['proveedor_token'] : '---',
          "pago_realizado_proveedor_name" => $numero_pagos_realizados == 1 ? $lista_pagos_realizados[0]['proveedor_name'] : '---',
          //cliente
          "pago_realizado_cliente_token" => $numero_pagos_realizados == 1 ? $lista_pagos_realizados[0]['cliente_token'] : '---',
          "pago_realizado_cliente_name" => $numero_pagos_realizados == 1 ? $lista_pagos_realizados[0]['cliente_name'] : '---',
          //empleado
          "pago_realizado_empleado_token" => $numero_pagos_realizados == 1 ? $lista_pagos_realizados[0]['empleado_token'] : '---',
          "pago_realizado_empleado_name" => $numero_pagos_realizados == 1 ? $lista_pagos_realizados[0]['empleado_name'] : '---',
          //acreedor
          "pago_realizado_acreedor_token" => $numero_pagos_realizados == 1 ? $lista_pagos_realizados[0]['acreedor_token'] : '---',
          "pago_realizado_acreedor_name" => $numero_pagos_realizados == 1 ? $lista_pagos_realizados[0]['acreedor_name'] : '---',
          //personal_pago
          "pago_realizado_personal_pago_token" => $numero_pagos_realizados == 1 ? $lista_pagos_realizados[0]['personal_pago_token'] : '---',
          "pago_realizado_personal_pago_folio" => $numero_pagos_realizados == 1 ? $lista_pagos_realizados[0]['personal_pago_folio'] : '---',
          "pago_realizado_personal_pago_name" => $numero_pagos_realizados == 1 ? $lista_pagos_realizados[0]['personal_pago_name'] : '---',
          "pago_realizado_pago_autorizado" => $numero_pagos_realizados == 1 ? $lista_pagos_realizados[0]['pago_autorizado'] : '---',
          "pago_realizado_fecha_pago_auth" => $numero_pagos_realizados == 1 ? $lista_pagos_realizados[0]['fecha_pago_auth'] : '---',
          //personal_autoriza
          "pago_realizado_personal_autoriza_token" => $numero_pagos_realizados == 1 ? $lista_pagos_realizados[0]['personal_autoriza_token'] : '---',
          "pago_realizado_personal_autoriza_folio" => $numero_pagos_realizados == 1 ? $lista_pagos_realizados[0]['personal_autoriza_folio'] : '---',
          "pago_realizado_personal_autoriza_name" => $numero_pagos_realizados == 1 ? $lista_pagos_realizados[0]['personal_autoriza_name'] : '---',
          //cancelacion op_cancel
          "op_cancel" => (bool)$rOrdPag->op_cancel,
          "pago_orden_cancel_user" => $rOrdPag->op_cancel ? $pago_orden_cancel_user : '',
          "pago_orden_cancel_fecha_cont" => $rOrdPag->op_cancel ? $JwtAuth->mostrarUnixAFechaMexico($rOrdPag->pago_orden_cancel_fecha_cont) : '',
          "pago_orden_cancel_comentarios" => $rOrdPag->op_cancel ? $JwtAuth->desencriptar($rOrdPag->pago_orden_cancel_comentarios) : ''
        );
        $ordenes_pago[] = $row_ordenPay;
        ++$id_list;
      }
    }
    return $ordenes_pago;
  }