  public function reembolso_registro_fase_dos(Request $request){
    $empresa = $request->get('malchut_ctx')->malchut_hotam;
    $usuario = $request->get('user_auth')->keter_davidic;

    if (!$empresa) {
      return response()->json(['status' => 'error','message' => 'Usuario no autenticado, debe seleccionar una empresa'], 428);
    }

    if (!$usuario) {
      return response()->json(['status' => 'error','message' => 'Usuario no autenticado'], 401);
    }

    $validate = \Validator::make($request->all(),[
      'token_reembolso_main' => 'required|string',
      'autorizacion_vh' => 'nullable|string',
      'autorizacion_egr' => 'nullable|string',
      'tiempo_respuesta_autorizacion' => 'required|numeric',
			'reem_fecha' => 'required|string',
			'reem_folio_ticket' => 'required|string',
			'reem_pagado_a' => 'required|string',
			'proveedor_tkn' => 'required|string',
			'tkn_forma_pago' => 'required|string',
			'reem_importe_total' => 'required|string',
			'reem_tipo_cambio' => 'required|string',
			'reem_moneda_nombre' => 'required|string',

			'dataCFDI_comprobante' => 'nullable|json',
			'dataCFDIRelacionados' => 'nullable|json',
			'dataCFDIEmisor' => 'nullable|json',
			'dataCFDIReceptor' => 'nullable|json',
			'dataCFDI_conceptos' => 'nullable|json',
			'dataCFDI_impuestos_retenidos_lista' => 'nullable|json',
			'dataCFDI_impuestos_trasladados_lista' => 'nullable|json',
			'dataCFDIComplemento' => 'nullable|json',

			'reem_observacion' => 'required|string',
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
      $token_reembolso_main = $request->input('token_reembolso_main');
      $autorizacion_vh = $request->input('autorizacion_vh');
      $autorizacion_egr = $request->input('autorizacion_egr');
      $tiempo_respuesta_autorizacion = $request->input('tiempo_respuesta_autorizacion');
      $reem_fecha = $request->input('reem_fecha');
      $reem_folio_ticket = $request->input('reem_folio_ticket');
      $reem_pagado_a = $request->input('reem_pagado_a');
      $proveedor_tkn = $request->input('proveedor_tkn');
      $tkn_forma_pago = $request->input('tkn_forma_pago');
      $reem_importe_total = $request->input('reem_importe_total');
      $reem_tipo_cambio = $request->input('reem_tipo_cambio');
      $reem_moneda_nombre = $request->input('reem_moneda_nombre');
      $cfdi_comprobante = json_decode($request->input('dataCFDI_comprobante'), true);
      $cfdi_relacionados = json_decode($request->input('dataCFDIRelacionados'), true);
      $cfdi_emisor = json_decode($request->input('dataCFDIEmisor'), true);
      $cfdi_receptor = json_decode($request->input('dataCFDIReceptor'), true);
      $cfdi_conceptos = json_decode($request->input('dataCFDI_conceptos'), true);
      $dataCFDI_impuestos_retenidos_lista = json_decode($request->input('dataCFDI_impuestos_retenidos_lista'), true);
      $dataCFDI_impuestos_trasladados_lista = json_decode($request->input('dataCFDI_impuestos_trasladados_lista'), true);
      $cfdi_complemento = json_decode($request->input('dataCFDIComplemento'), true);
      $reem_observacion = $request->input('reem_observacion');
      
      $valida_reem_fecha = isset($reem_fecha) && !empty($reem_fecha) && preg_match($JwtAuth->filtroFecha(), $reem_fecha);
      $valida_reem_folio_ticket = isset($reem_folio_ticket) && !empty($reem_folio_ticket) && preg_match($JwtAuth->filtroAlfaNumerico(), $reem_folio_ticket);
      $valida_reem_pagado_a = isset($reem_pagado_a) && !empty($reem_pagado_a) && preg_match($JwtAuth->filtroAlfaNumerico(), $reem_pagado_a) && ($reem_pagado_a != "prov" || ($reem_pagado_a == "prov" && $proveedor_tkn != ""));
      $valida_reem_forma_pago = isset($tkn_forma_pago) && !empty($tkn_forma_pago);
      $valida_reem_importe_total = isset($reem_importe_total) && !empty($reem_importe_total) && preg_match($JwtAuth->filtroCostoPrecio(), $reem_importe_total);
      $valida_reem_tipo_cambio = isset($reem_tipo_cambio) && !empty($reem_tipo_cambio) && preg_match($JwtAuth->filtroCostoPrecio(), $reem_tipo_cambio);
      $valida_reem_moneda_entrante = isset($reem_moneda_nombre) && !empty($reem_moneda_nombre) && preg_match($JwtAuth->filtroAlfaNumerico(), $reem_moneda_nombre);
      $valida_reem_observacion = isset($reem_observacion) && !empty($reem_observacion) && preg_match($JwtAuth->filtroAlfaNumerico(), $reem_observacion);

      if ($valida_reem_fecha && $valida_reem_folio_ticket && $valida_reem_pagado_a && $valida_reem_forma_pago && $valida_reem_importe_total && $valida_reem_tipo_cambio && $valida_reem_moneda_entrante && $valida_reem_observacion) {
        $reembolso_main_selected = DB::table("terc_reembolso_main AS reem_main")
          ->join("main_empresas AS emp", "reem_main.emisor", "=", "emp.id")
          ->where([
            "reem_main.token_reem" => $token_reembolso_main,
            "emp.empresa_token" => $empresa
          ])->get();

        foreach ($reembolso_main_selected as $vremb) {
          $folio_reem = 'REEM-' . $JwtAuth->generarFolio($vremb->folio_reem) . (!is_null($vremb->post_folio_reem) ? '-' . $vremb->post_folio_reem : '');
          $tiempo_respuesta = time() + (86400 * ($tiempo_respuesta_autorizacion / 24));
          $reembolso_main_id = DB::table("terc_reembolso_main")->where("token_reem", $vremb->token_reem)->value("id");
          $main_empresa_id = DB::table("main_empresas")->where("empresa_token", $empresa)->value("id");

          $soli_registradas = DB::table("terc_reembolso_solicitud AS reem_soli")
            ->join("terc_reembolso_main AS reem_main", "reem_soli.reembolso_main", "=", "reem_main.id")
            ->where("reem_main.token_reem", $vremb->token_reem)
            ->orderBy('reem_soli.folio_solicitud', 'DESC')->count();
          $new_folio_solicitud = $soli_registradas + 1;

          $new_folio_all_solicitud = $JwtAuth->generarFolio($soli_registradas + 1);
          $proveedor_id = $proveedor_tkn != "" ? DB::table("eegr_catalogo_proveedores")->where("token_cat_proveedores", $proveedor_tkn)->value("id") : NULL;
          $token_reem_soli = $JwtAuth->encriptarToken($reembolso_main_id . $new_folio_solicitud . $reem_fecha . $reem_folio_ticket . $reem_pagado_a . $tkn_forma_pago . $reem_importe_total . $reem_observacion);

          $insert_reem_soli = DB::table('terc_reembolso_solicitud')->insert(
            array(
              "token_solicitud_reem" => $token_reem_soli,
              "folio_solicitud" => $new_folio_solicitud,
              "fecha_solicitud" => time(),
              "reembolso_main" => $reembolso_main_id,
              "fecha_gasto" => $JwtAuth->convierteFechaEpoc($reem_fecha),
              "ticket_gasto" => $JwtAuth->encriptar($reem_folio_ticket),
              "pagado_a" => $reem_pagado_a,
              "proveedor" => $proveedor_id,
              "forma_pago" => $tkn_forma_pago,
              "importe_entrante" => $reem_importe_total,
              "moneda_entrante" => $reem_moneda_nombre,
              "tipo_cambio" => $reem_tipo_cambio,
              "motivo_reem" => $JwtAuth->encriptar($reem_observacion),
              "autorizacion_vh" => $autorizacion_vh,
              "autorizacion_egr" => $autorizacion_egr,
              "tiempo_respuesta_autorizacion" => $tiempo_respuesta,
              "version" => TRUE,
            )
          );

          if ($insert_reem_soli) {
            $filepath = "$vremb->root_tkn/0010-reem/$folio_reem/" . $JwtAuth->generarFolio($new_folio_solicitud) . "/anexos";

            if (!file_exists(storage_path("/root/" . $filepath))) {
              Storage::disk('root')->makeDirectory($filepath, 0777, true, true);
            }

            $reembolso_soli_list = DB::table('terc_reembolso_solicitud')->where("token_solicitud_reem", $token_reem_soli)->value("id");
            if (is_array($cfdi_comprobante)) {
              $cfdi_comprobante_version = '';
              $cfdi_comprobante_serie = '';
              $cfdi_comprobante_folio = '';
              $cfdi_comprobante_fecha = '';
              $cfdi_comprobante_forma_de_pago = '';
              $cfdi_comprobante_metodo_de_pago = '';
              $cfdi_comprobante_subtotal = '';
              $cfdi_comprobante_moneda = '';
              $cfdi_comprobante_tipo_de_cambio = '';
              $cfdi_comprobante_total = '';
              $cfdi_comprobante_confirmacion = '';
              $cfdi_comprobante_tipo_de_comprobante = '';
              $cfdi_comprobante_lugar_de_expedicion = '';
              $cfdi_comprobante_no_de_certificado = '';
              $cfdi_comprobante_sello = '';
              $cfdi_comprobante_certificado = '';

              foreach ($cfdi_comprobante as $vComp) {
                switch ($vComp["title"]) {
                  case 'Versión':
                    $cfdi_comprobante_version = $vComp["content"];
                    break;

                  case 'Serie':
                    $cfdi_comprobante_serie = $vComp["content"];
                    break;

                  case 'Folio':
                    $cfdi_comprobante_folio = $vComp["content"];
                    break;

                  case 'Fecha':
                    $cfdi_comprobante_fecha = $vComp["content"];
                    break;

                  case 'Forma de pago':
                    $cfdi_comprobante_forma_de_pago = $vComp["content"];
                    break;

                  case 'Subtotal':
                    $cfdi_comprobante_subtotal = $vComp["content"];
                    break;

                  case 'Moneda':
                    $cfdi_comprobante_moneda = $vComp["content"];
                    break;

                  case 'Tipo de cambio':
                    $cfdi_comprobante_tipo_de_cambio = $vComp["content"];
                    break;

                  case 'Total':
                    $cfdi_comprobante_total = $vComp["content"];
                    break;

                  case 'Confirmación':
                    $cfdi_comprobante_confirmacion = $vComp["content"];
                    break;

                  case 'Tipo de comprobante':
                    $cfdi_comprobante_tipo_de_comprobante = $vComp["content"];
                    break;

                  case 'Método de Pago':
                    $cfdi_comprobante_metodo_de_pago = $vComp["content"];
                    break;

                  case 'Lugar de Expedición':
                    $cfdi_comprobante_lugar_de_expedicion = $vComp["content"];
                    break;

                  case 'No de certificado':
                    $cfdi_comprobante_no_de_certificado = $vComp["content"];
                    break;

                  case 'Sello':
                    $cfdi_comprobante_sello = $vComp["content"];
                    break;

                  case 'Certificado':
                    $cfdi_comprobante_certificado = $vComp["content"];
                    break;

                  default:
                    # code...
                    break;
                }
              }

              $cfdi_relacionados_tipo_de_relacion = '';
              $cfdi_relacionados_uuid = '';
              foreach ($cfdi_relacionados as $CFDIr) {
                switch ($CFDIr["title"]) {
                  case 'Tipo de relación':
                    $cfdi_relacionados_tipo_de_relacion = $CFDIr["content"];
                    break;
                  case 'UUID':
                    $cfdi_relacionados_uuid = $CFDIr["content"];
                    break;

                  default:
                    //--
                    break;
                }
              }
              //return response()->json(['status' => 'error','code' => 200,'message' => 'reem true5.CFDI2']);
              $cfdi_emisor_rfc = '';
              $cfdi_emisor_nombre = '';
              $cfdi_emisor_regimen_fiscal = '';
              foreach ($cfdi_emisor as $CFDIe) {
                switch ($CFDIe["title"]) {
                  case 'Rfc del emisor':
                    $cfdi_emisor_rfc = $CFDIe["content"];
                    break;
                  case 'Nombre del emisor':
                    $cfdi_emisor_nombre = $CFDIe["content"];
                    break;
                  case 'Regimen fiscal del emisor':
                    $cfdi_emisor_regimen_fiscal = $CFDIe["content"];
                    break;
                  default:
                    //--
                    break;
                }
              }

              $cfdi_receptor_rfc = '';
              $cfdi_receptor_uso_del_cfdi = '';
              foreach ($cfdi_receptor as $CFDIReceptor) {
                switch ($CFDIReceptor["title"]) {
                  case 'Rfc del receptor':
                    $cfdi_receptor_rfc = $CFDIReceptor["content"];
                    break;
                  case 'Uso del CFDI':
                    $cfdi_receptor_uso_del_cfdi = $CFDIReceptor["content"];
                    break;
                  default:
                    //--
                    break;
                }
              }

              //foreach ($cfdi_impuestos_retenidos as $vComp) {}
              //foreach ($cfdi_impuestos_trasladados as $vComp) {}

              $cfdi_complementoUUID = '';
              $cfdi_complementoFechaTimbrado = '';
              $cfdi_complementoRfcProvCertif = '';
              $cfdi_complementoNoCertificadoSAT = '';
              $cfdi_complementoSelloCFD = '';
              $cfdi_complementoSelloSAT = '';
              foreach ($cfdi_complemento as $vComplemento) {
                switch ($vComplemento["title"]) {
                  case 'UUID':
                    $cfdi_complementoUUID = $vComplemento["content"];
                    break;
                  case 'FechaTimbrado':
                    $cfdi_complementoFechaTimbrado = $vComplemento["content"];
                    break;
                  case 'RfcProvCertif':
                    $cfdi_complementoRfcProvCertif = $vComplemento["content"];
                    break;
                  case 'NoCertificadoSAT':
                    $cfdi_complementoNoCertificadoSAT = $vComplemento["content"];
                    break;
                  case 'SelloCFD':
                    $cfdi_complementoSelloCFD = $vComplemento["content"];
                    break;
                  case 'SelloSAT':
                    $cfdi_complementoSelloSAT = $vComplemento["content"];
                    break;
                  default:
                    //--
                    break;
                }
              }

              //return response()->json(['status' => 'error','code' => 200,'message' => 'reem '.$cfdi_comprobante_version]);
              if ($cfdi_comprobante_version != '') {
                  $cfdi_comprobantes_token = $JwtAuth->encriptarToken(time(),$reembolso_main_id.$reembolso_soli_list.$cfdi_complementoUUID.$cfdi_comprobante_folio.time() - 500);
                  $insertCFDIEstructura = DB::table('cfdi_comprobantes_fiscales')
                  ->insert(array(
                    "cfdi_comprobantes_token" => $cfdi_comprobantes_token,
                    "origen_proceso" => "reembolso",
                    //"reembolso_vinculado_main" => $reembolso_main_id,
                    //"reembolso_vinculado_soli" => $reembolso_soli_list,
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
                  ));
                  
                  $comprobante_fiscal_reem = DB::table("cfdi_comprobantes_fiscales")->where("cfdi_comprobantes_token",$cfdi_comprobantes_token)->value("id");
                  $insertCFDIVincReem = DB::table('cfdi_vinculacion_reembolsos')
                  ->insert(array(
                    "comprobante_fiscal" => $comprobante_fiscal_reem,
                    "reembolso_vinculado_main" => $reembolso_main_id,
                    "reembolso_vinculado_soli" => $reembolso_soli_list,
                  ));

                for ($lrdc = 0; $lrdc < count($cfdi_conceptos); $lrdc++) {
                  $NoIdentificacion = $cfdi_conceptos[$lrdc]['NoIdentificacion'];
                  $ObjetoImp = $cfdi_conceptos[$lrdc]['ObjetoImp'];
                  $ClaveProdServ = $cfdi_conceptos[$lrdc]['ClaveProdServ'];
                  $cantidad = $cfdi_conceptos[$lrdc]['Cantidad'];
                  $ClaveUnidad = $cfdi_conceptos[$lrdc]['ClaveUnidad'];
                  $Unidad = $cfdi_conceptos[$lrdc]['Unidad'];
                  $concepto = $cfdi_conceptos[$lrdc]['Descripcion'];
                  //return response()->json(['status' => 'error','code' => 200,'message' => $concepto.' reem true5.3 '.$cfdi_comprobante_version]);
                  $precioUnitario = $cfdi_conceptos[$lrdc]['ValorUnitario'];
                  $descuentoXUni = $cfdi_conceptos[$lrdc]['Descuento'];
                  $importe = $cfdi_conceptos[$lrdc]['Importe'];
                  $retenciones = $cfdi_conceptos[$lrdc]['retenciones'];
                  $TotalRetenciones = $cfdi_conceptos[$lrdc]['TotalRetenciones'];
                  $traslados = $cfdi_conceptos[$lrdc]['traslados'];
                  $TotalTraslados = $cfdi_conceptos[$lrdc]['TotalTraslados'];
                  $Subtotal = $cfdi_conceptos[$lrdc]['Subtotal'];

                  $uuid_cfdi_detalle = Str::uuid()->toString();
                  $insertDetCFDICompra = DB::table('cfdi_comprobantes_conceptos')
                    ->insert(array(
                      "uuid_cfdi_detalle" => $uuid_cfdi_detalle,
                      "comprobante_fiscal" => $comprobante_fiscal_reem,
                      //"reembolso_vinculado_main" => $reembolso_main_id,
                      //"reembolso_vinculado_soli" => $reembolso_soli_list,
                      "NoIdentificacion" => $NoIdentificacion,
                      "ObjetoImp" => $ObjetoImp,
                      "ClaveProdServ" => $ClaveProdServ,
                      "Cantidad" => $cantidad,
                      "ClaveUnidad" => $ClaveUnidad,
                      "Unidad" => $Unidad,
                      "Descripcion" => $concepto,
                      "ValorUnitario" => $precioUnitario,
                      "Descuento" => $descuentoXUni,
                      "Importe" => $importe,
                      "TotalRetenciones" => $TotalRetenciones,
                      "TotalTraslados" => $TotalTraslados,
                      "Subtotal" => $Subtotal,
                      "empresa" => $main_empresa_id
                    ));

                  if (count($retenciones) != 0) {
                    for ($rreten = 0; $rreten < count($retenciones); $rreten++) {
                      $retencion_traslado = "rete";
                      $Base = $retenciones[$rreten]["Base"] ? $retenciones[$rreten]["Base"] : 0.00;
                      $Impuesto = $retenciones[$rreten]["Impuesto"] ? $retenciones[$rreten]["Impuesto"] : 000;
                      $TipoFactor = $retenciones[$rreten]["TipoFactor"] ? $retenciones[$rreten]["TipoFactor"] : NULL;
                      $TasaOCuota = $retenciones[$rreten]["TasaOCuota"] ? $retenciones[$rreten]["TasaOCuota"] : NULL;
                      $importe = $retenciones[$rreten]["Importe"] ? $retenciones[$rreten]["Importe"] : 0.00;
                      $impuesto_relacionado = $retenciones[$rreten]["impuesto_relacionado"];
                      $rete_homologada = $impuesto_relacionado != "" ? DB::table("cont_impuestos_catalogo")->where("token_catalogo_impuesto", $impuesto_relacionado)->value("id") : NULL;

                      $insertDetCFDIImpuestoCompra = DB::table('eegr_compras_cfdi_detalle_impuestos')
                        ->insert(array(
                          "uuid_buydet_impuestos" => Str::uuid()->toString(),
                          "reembolso_vinculado_main" => $reembolso_main_id,
                          "reembolso_vinculado_soli" => $reembolso_soli_list,
                          "uuid_cfdi_detalle" => $uuid_cfdi_detalle,
                          "retencion_traslado" => $retencion_traslado,
                          "base" => $Base,
                          "impuesto" => $Impuesto,
                          "tipoFactor" => $TipoFactor,
                          "tasaOCuota" => $TasaOCuota,
                          "importe" => $importe
                        ));
                    }
                  }

                  if (count($traslados) != 0) {
                    for ($rtras = 0; $rtras < count($traslados); $rtras++) {
                      $retencion_traslado = "tras";
                      $Base = $traslados[$rtras]["Base"] ? $traslados[$rtras]["Base"] : 0.00;
                      $Impuesto = $traslados[$rtras]["Impuesto"] ? $traslados[$rtras]["Impuesto"] : 000;
                      $TipoFactor = $traslados[$rtras]["TipoFactor"] ? $traslados[$rtras]["TipoFactor"] : NULL;
                      $TasaOCuota = $traslados[$rtras]["TasaOCuota"] ? $traslados[$rtras]["TasaOCuota"] : NULL;
                      $importe = $traslados[$rtras]["Importe"] ? $traslados[$rtras]["Importe"] : 0.00;
                      $impuesto_relacionado = $traslados[$rtras]["impuesto_relacionado"];
                      $tras_homologado = $impuesto_relacionado != "" ? DB::table("cont_impuestos_catalogo")->where("token_catalogo_impuesto", $impuesto_relacionado)->value("id") : NULL;

                      $insertDetCFDIImpuestoCompra = DB::table('eegr_compras_cfdi_detalle_impuestos')
                        ->insert(array(
                          "uuid_buydet_impuestos" => Str::uuid()->toString(),
                          "reembolso_vinculado_main" => $reembolso_main_id,
                          "reembolso_vinculado_soli" => $reembolso_soli_list,
                          "uuid_cfdi_detalle" => $uuid_cfdi_detalle,
                          "retencion_traslado" => $retencion_traslado,
                          "base" => $Base,
                          "impuesto" => $Impuesto,
                          "tipoFactor" => $TipoFactor,
                          "tasaOCuota" => $TasaOCuota,
                          "importe" => $importe
                        ));
                    }
                  }
                }
              }
              //return response()->json(['status' => 'error','code' => 200,'message' => 'reem true5.3 '.$cfdi_comprobante_version]);
            }

            if ($request->file('factura_xml')) {
              $xmlFile = $request->file('factura_xml');
              $xmlName = $xmlFile->getClientOriginalName();
              $xmlExt = $xmlFile->getClientOriginalExtension();
              $xmlTmpPath = $xmlFile->getPathname();
              Storage::putFileAs("/public/root/" . $filepath, $xmlTmpPath, $xmlName);
              $select_folio_xml = DB::select("SELECT COUNT(id)+1 AS folio FROM sos_documentos WHERE folio_modulo LIKE '%REEM-CFDI-XML%'");
              $token_documento = $JwtAuth->encriptarToken($reembolso_soli_list, $xmlExt, $xmlName);
              $insertXMLFact = DB::table("sos_documentos")->insert([
                "token_documento" => $token_documento,
                "fecha_carga" => time(),
                "modulo" => "reembolsos",
                "folio_modulo" => "REEM-CFDI-XML" . $select_folio_xml[0]->folio,
                "tipo_documento" => "xml",
                "nombre_documento" => $JwtAuth->encriptar($xmlName),
                "extension_documento" => $xmlExt,
                "reembolso_main" => $reembolso_main_id,
                "reembolso_solicitud" => $reembolso_soli_list,
                "status_documento" => true,
              ]);
            }

            if ($request->file('factura_pdf')) {
              $pdfFile = $request->file('factura_pdf');
              $pdfName = $pdfFile->getClientOriginalName();
              $pdfExt  = $pdfFile->getClientOriginalExtension();
              $pdfTmpPath = $pdfFile->getPathname();

              Storage::putFileAs("/public/root/" . $filepath, $pdfTmpPath, $pdfName);
              $select_folio_pdf = DB::select("SELECT COUNT(id)+1 AS folio FROM sos_documentos WHERE folio_modulo LIKE '%REEM-CFDI-PDF%'");
              $token_documento = $JwtAuth->encriptarToken($reembolso_soli_list, $pdfExt, $pdfName);

              $insertPDFFact = DB::table("sos_documentos")->insert([
                "token_documento" => $token_documento,
                "fecha_carga" => time(),
                "modulo" => "reembolsos",
                "folio_modulo" => "REEM-CFDI-PDF" . $select_folio_pdf[0]->folio,
                "tipo_documento" => "pdf",
                "nombre_documento" => $JwtAuth->encriptar($pdfName),
                "extension_documento" => $pdfExt,
                "reembolso_main" => $reembolso_main_id,
                "reembolso_solicitud" => $reembolso_soli_list,
                "status_documento" => true,
              ]);
              //return response()->json(['status' => 'error','code' => 200,'message' => 'test de PDF2']);
            }

            /*if (!empty($_FILES['reembolsos_anexos'])) {
              $doc_ads = $_FILES["reembolsos_anexos"];
              $string_ads_evid = json_encode($_FILES["reembolsos_anexos"]["name"]);
              if (count(json_decode($string_ads_evid)) != 0) {
                $ads_nombre = json_decode($string_ads_evid);
                for ($docADS = 0; $docADS < count($ads_nombre); $docADS++) {
                  $ads_temporal = $doc_ads["tmp_name"][$docADS];
                  $ads_name = $doc_ads["name"][$docADS];
                  $ads_ext = $doc_ads["type"][$docADS];
                  Storage::putFileAs("/public/root/" . $filepath, $ads_temporal, $ads_nombre[$docADS]);
                  $select_folio_doc = DB::select("SELECT COUNT(id)+1 AS folio FROM sos_documentos WHERE folio_modulo LIKE '%PAY-EVID%'");
                  $token_documento = $JwtAuth->encriptarToken($reembolso_soli_list, $ads_ext, $ads_name);

                  $insertXMLFact = DB::table("sos_documentos")->insert([
                    "token_documento" => $token_documento,
                    "fecha_carga" => time(),
                    "modulo" => "reembolsos",
                    "folio_modulo" => "REEM-CFDI-PDF",
                    "tipo_documento" => "pdf",
                    "nombre_documento" => $JwtAuth->encriptar($ads_name),
                    "extension_documento" => $ads_ext,
                    "reembolso_main" => $reembolso_main_id,
                    "reembolso_solicitud" => $reembolso_soli_list,
                    "status_documento" => true,
                  ]);
                }
              }
              //foreach ($anexos as $anexDoc) {
              //  $originalName = $anexDoc->getClientOriginalName();
              //  $ext_doc = $anexDoc->getClientOriginalExtension();
              //  $documento_crypt = $JwtAuth->encriptar($originalName);
              //  $temporal = $anexDoc->getPathname();
              //  $token_documento = $JwtAuth->encriptarToken($reembolso_main_id . $reembolso_soli_list . $ext_doc . $originalName);
              //  $select_folio_doc = DB::select("SELECT COUNT(id)+1 AS folio FROM sos_documentos WHERE folio_modulo LIKE '%REEM-EVID%'");
              //  $insertAdsFact = DB::table("sos_documentos")->insert(
              //    array(
              //      "token_documento" => $token_documento,
              //      "fecha_carga" => time(),
              //      "modulo" => "reembolsos",
              //      "folio_modulo" => "REEM-EVID" . end($select_folio_doc)->folio,
              //      "tipo_documento" => "an",
              //      "nombre_documento" => $documento_crypt,
              //      "extension_documento" => $ext_doc,
              //      "reembolso_main" => $reembolso_main_id,
              //      "reembolso_solicitud" => $reembolso_soli_list,
              //      "status_documento" => TRUE,
              //    )
              //  );
              //  if ($insertAdsFact) {
              //    Storage::putFileAs("/public/root/" . $filepath, $temporal, $originalName);
              //  }
              //}
            }*/

            if (!empty($_FILES['reembolsos_anexos'])) {
              $doc_ads = $_FILES["reembolsos_anexos"];
              $string_ads_evid = json_encode($_FILES["reembolsos_anexos"]["name"]);
              if (count(json_decode($string_ads_evid)) != 0) {
                $ads_nombre = json_decode($string_ads_evid);
                for ($docADS = 0; $docADS < count($ads_nombre); $docADS++) {
                  $ads_temporal = $doc_ads["tmp_name"][$docADS];
                  $ads_name = $doc_ads["name"][$docADS];
                  $ads_ext = $doc_ads["type"][$docADS];
                  Storage::putFileAs("/public/root/" . $filepath, $ads_temporal, $ads_nombre[$docADS]);
                  $select_folio_ads = DB::select("SELECT COUNT(id)+1 AS folio FROM sos_documentos WHERE folio_modulo LIKE '%REEM-CFDI-ADS%'");
                  $token_documento = $JwtAuth->encriptarToken($reembolso_soli_list, $ads_ext, $ads_name);

                  $insertXMLFact = DB::table("sos_documentos")->insert([
                    "token_documento" => $token_documento,
                    "fecha_carga" => time(),
                    "modulo" => "reembolsos",
                    "folio_modulo" => "REEM-CFDI-ADS" . $select_folio_ads[0]->folio,
                    "tipo_documento" => "an",
                    "nombre_documento" => $JwtAuth->encriptar($ads_name),
                    "extension_documento" => $ads_ext,
                    "reembolso_main" => $reembolso_main_id,
                    "reembolso_solicitud" => $reembolso_soli_list,
                    "status_documento" => true,
                  ]);
                }
              }
            }

            $dataMensaje = array(
              'status' => 'success',
              'code' => 200,
              'message' => 'Factura registrada',
              "token_solicitud_reem" => $token_reem_soli
            );
          }
        }
      } else {
        $mensaje_error = '';
        if (!$valida_reem_fecha) { $mensaje_error = 'Fecha de gasto incorrecta'; }
        if (!$valida_reem_folio_ticket) { $mensaje_error = 'Error en ticket de comprobación de gasto'; }
        if (!$valida_reem_pagado_a) { $mensaje_error = 'Error en pagado a'; }
        if (!$valida_reem_forma_pago) { $mensaje_error = 'Error en forma de pago'; }
        if (!$valida_reem_importe_total) { $mensaje_error = 'Error en importe total de reembolso'; }
        if (!$valida_reem_tipo_cambio) { $mensaje_error = 'Error en tipo de cambio'; }
        if (!$valida_reem_moneda_entrante) { $mensaje_error = 'Error en moneda'; }
        if (!$valida_reem_observacion) { $mensaje_error = 'Error en observaciones del reembolso'; }
        $dataMensaje = array('status' => 'error', 'code' => 200, 'message' => $mensaje_error);
      }
    }
    return response()->json($dataMensaje, $dataMensaje['code']);
  }