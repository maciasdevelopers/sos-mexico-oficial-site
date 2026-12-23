<!DOCTYPE html>
<html lang="en">
  <head>
    <meta charset="UTF-8">
    <meta name="viewport" content="width=device-width, initial-scale=1.0">
    <title>{{ $folio_nomina }}</title>
    <style>
      /* Base de página */
      @page { 
        margin: 20px 30px 65px 30px;
      }

      body {
        font-family: 'Helvetica', 'Arial', sans-serif;
        color: #1e293b; /* Un gris muy oscuro para mejor contraste */
        line-height: 1.5;
        margin: 0;
      }

      /* Títulos de sección (ej. Fecha Contabilización) */
      .title { 
        font-size: 13px; /* Aumentado ligeramente */
        text-transform: uppercase; 
        color: #475569; /* Gris medio para que el dato resalte más */
        margin-bottom: 4px; 
        font-weight: bold;
        letter-spacing: 0.3px;
        font-family: 'Helvetica Neue', Helvetica, Arial, sans-serif;
      }
      .title_th { 
        text-align:left;
        font-size: 13px; /* Aumentado ligeramente */
        text-transform: uppercase; 
        color: white; /* Gris medio para que el dato resalte más */
        margin-bottom: 0!important; 
        width:max-content;
        font-weight: bold;
        letter-spacing: 0.3px;
        font-family: 'Helvetica Neue', Helvetica, Arial, sans-serif;
      }
      
      .border_title { 
        border-bottom: 2px solid #cbd5e1; /* Gris medio para que el dato resalte más */
      }

      header table tr td img{border-radius: 50%;border: 1px ouset #353535;margin-right:10px!important;}

      /* Contenido de los datos (ej. 21-04-2026) */
      .content { 
        font-size: 12px; /* Tamaño mucho más legible para PDF */
        color: #000000;
        margin: 0; 
        font-family: 'Helvetica Neue', Helvetica, Arial, sans-serif;
      }

      /* Tabla de Información General */
      .info-table { 
        width: 100%; 
        margin-bottom: 20px; 
        border-collapse: collapse;
      }

      .info-table td,
      .info-table tbody tr td { 
        padding: 10px 8px; /* Más aire entre datos */
        border-bottom: 1px solid #cbd5e1; 
        vertical-align: middle; 
      }

      /* Tabla de Impuestos (Cuerpo) */
      .main-table { 
        width: 100%; 
        border-collapse: collapse; 
        margin-top: 10px;
      }

      .main-table thead th {
        background-color: #334155 !important;
        color: #ffffff !important;
        font-size: 13px;
        padding: 8px 4px;
        text-align: center;
        border: 1px solid #1e293b;
        font-family: 'Helvetica Neue', Helvetica, Arial, sans-serif;
      }

      .main-table td { 
        font-size: 12px;
        padding: 7px 5px; 
        border: 1px solid #e2e8f0; 
        font-size: 11px; /* Letra legible para el desglose */
        font-family: 'Helvetica Neue', Helvetica, Arial, sans-serif;
      }

      /* Clases de texto específicas */
      .determ_imp_title { 
        text-align: left; 
        color: #1e293b;
      }
      
      .text-break {
        word-wrap: break-word;
        word-break: break-all;
        white-space: normal;
        max-width: 100%;
      }
      
      table thead tr th.ultimo{
        width: 40px;
      }

      .amount { 
        font-size: 12px;
        text-align: right; 
        font-family: 'Helvetica Neue', Helvetica, Arial, sans-serif;
      }
      .determ_imp_totales { 
        text-align: right; 
        font-weight: bold;
        font-size: 11px;
        background-color: #f8fafc;
      }

      /* Footer de la página */
      footer {
        position: fixed;
        font-size: 9px;
        color: #64748b;
        bottom: -60px; 
        left: 0px; 
        right: 0px; 
        height: 50px;
      }

      .page-number:before {
        content: counter(page);
      }
      .page-count:before {
        content: counter(pages);
      }

      .page-break {
        page-break-before: always;
      }
    </style>
  </head>
  <body>
    <header>
      <table width="100%" style="border-bottom: 2px solid #1a202c; padding-bottom: 10px;">
        <tr>
          <td width="65%" style="vertical-align: middle;">
            <table>
              <tr>
                <td><img src="{{ $logo_emp }}" height="50"> </td>
                <td style="padding-left: 15px; border-left: 1px solid #e2e8f0;">
                  <div style="font-size: 14pt; font-weight: bold; color: #1a202c;">SOLUCIONES OPORTUNAS SIMPLES G&A</div>
                  <div style="font-size: 8pt; color: #64748b; margin-top: 2px;">Sinergia Administrativa y Protecci&oacute;n Patrimonial</div>
                </td>
              </tr>
            </table>
          </td>
          <td width="35%" align="right" style="vertical-align: middle;">
            <div style="padding: 10px; border-radius: 4px;">
              <div style="font-size: 8pt; color: #64748b; text-transform: uppercase; letter-spacing: 1px;">REPORTE DE N&Oacute;MINA </div>
              <div style="font-size: 14pt; font-weight: bold; color: #1a202c; margin-top: 2px;">{{ $folio_nomina }} </div>
              <div style="font-size: 7pt; color: #94a3b8; margin-top: 5px;">EMITIDO EL: {{ date('d M, Y H:i') }}</div>
            </div>
          </td>
        </tr>
      </table>
    </header>
    <footer>
      <table width="100%" style="border-top: 1px solid #e2e8f0; padding-top: 10px;">
        <tr>
          <td width="33%" style="font-size: 8pt; color: #94a3b8;">sos-mexico.com.mx </td>
          <td width="33%" align="center" style="font-size: 8pt; color: #64748b; font-weight: bold;">CONFIDENCIAL </td>
          <td width="33%" align="right" style="font-size: 8pt; color: #94a3b8;">
          </td>
        </tr>
      </table>
    </footer>
    <br>
    <main>
      <table class="info-table">
    		<tr>
          <td>
            <div class="title">Fecha de contabilizaci&oacute;n</div>
            <div class="content">{{$nomina_fecha_contabilizacion}}</div>
          </td>
          <td>
            <div class="title">N&uacute;mero de n&oacute;mina</div>
            <div class="content">{{$nomina_numero}}</div>
          </td>
          <td>
            <div class="title">Observaciones</div>
            <div class="content">{{$nomina_observaciones}}</div>
          </td>
          <td>
            <div class="title">Moneda</div>
            <div class="content">{{$moneda_nomina}}</div>
          </td>
        </tr>
      </table>

      <div class="title">Orden de pago (Efectivo)</div>
      <table class="info-table">
    		<tr>
          <td>
            <div class="title">Reporte total</div>
            <div class="content">{{$nomina_reporte_efectivo}}</div>
          </td>
          <td>
            <div class="title">Pagado</div>
            <div class="content">{{$nomina_pago_efectivo}}</div>
          </td>
          <td>
            <div class="title">Saldo</div>
            <div class="content">{{$nomina_saldo_efectivo}}</div>
          </td>
          <td>
            <div class="title">Orden de pago</div>
            <div class="content">{{$nomina_efectivo_ord_pago_folio}}</div>
          </td>
        </tr>
      </table>

      <div class="title">Orden de pago (Especie)</div>
      <table class="info-table">
    		<tr>
          <td>
            <div class="title">Reporte total</div>
            <div class="content">{{$nomina_reporte_especie}}</div>
          </td>
          <td>
            <div class="title">Pagado</div>
            <div class="content">{{$nomina_pago_especie}}</div>
          </td>
          <td>
            <div class="title">Saldo</div>
            <div class="content">{{$nomina_saldo_especie}}</div>
          </td>
          <td>
            <div class="title">Orden de pago</div>
            <div class="content">{{$nomina_especie_ord_pago_folio}}</div>
          </td>
        </tr>
      </table>

      <div class="title">Desglose</div>

    	<table class="main-table info-table">
    		<thead>
    			<tr>
            <th>
              <div class="title_th" style="border-bottom: 1px solid white;">CLAVE</div>
              <div class="title_th" style="border-bottom: 1px solid white;">TOTAL PERCEPCIONES</div>
              <div class="title_th" style="border-bottom: 1px solid white;">TOTAL EFECTIVO</div>
              <div class="title_th" style="border-bottom: 1px solid white;">HORAS EXTRAS DOBLES</div>
              <div class="title_th">BNO EXTRA X COMISION OTRO EDO</div>
            </th>
            <th>
              <div class="title_th" style="border-bottom: 1px solid white;">REGISTRO PATRONAL DEL IMSS</div>
              <div class="title_th" style="border-bottom: 1px solid white;">NETO PAGADO</div>
              <div class="title_th" style="border-bottom: 1px solid white;">NSS</div>
              <div class="title_th" style="border-bottom: 1px solid white;">AGUINALDO</div>
              <div class="title_th">INDEMNIZACION</div>
            </th>
            <th>
              <div class="title_th" style="border-bottom: 1px solid white;">PERIODICIDAD</div>
              <div class="title_th" style="border-bottom: 1px solid white;">TOTAL EN ESPECIE</div>
              <div class="title_th" style="border-bottom: 1px solid white;">RFC</div>
              <div class="title_th" style="border-bottom: 1px solid white;">HORAS EXTRAS TRIPLES</div>
              <div class="title_th">PRIMA DE ANTIGUEDAD</div>
            </th>
            <th>
              <div class="title_th" style="border-bottom: 1px solid white;">NOMBRE DEL TRABAJADOR</div>
              <div class="title_th" style="border-bottom: 1px solid white;">SALARIO POR HORA</div>
              <div class="title_th" style="border-bottom: 1px solid white;">CURP</div>
              <div class="title_th" style="border-bottom: 1px solid white;">VACACIONES</div>
              <div class="title_th">OTROS PAGOS</div>
            </th>
            <th>
              <div class="title_th" style="border-bottom: 1px solid white;">No. de cuenta</div>
              <div class="title_th" style="border-bottom: 1px solid white;">IMSS</div>
              <div class="title_th" style="border-bottom: 1px solid white;">SALARIO DIARIO</div>
              <div class="title_th" style="border-bottom: 1px solid white;">PRIMA VACACIONAL</div>
              <div class="title_th">ISR AJUSTADO POR SUBSIDIO</div>
            </th>
            <th>
              <div class="title_th" style="border-bottom: 1px solid white;">PERIODO DE PAGO</div>
              <div class="title_th" style="border-bottom: 1px solid white;">HORAS POR DIA</div>
              <div class="title_th" style="border-bottom: 1px solid white;">S.D.I</div>
              <div class="title_th" style="border-bottom: 1px solid white;">REPARTO DE UTILIDADES</div>
              <div class="title_th">CREDITO FONACOT</div>
            </th>
            <th>
              <div class="title_th" style="border-bottom: 1px solid white;">D&Iacute;AS TRABAJADOS</div>
              <div class="title_th" style="border-bottom: 1px solid white;">ISR</div>
              <div class="title_th" style="border-bottom: 1px solid white;">JORNADA</div>
              <div class="title_th" style="border-bottom: 1px solid white;">DESPENSA</div>
              <div class="title_th">CREDITO INFONAVIT</div>
            </th>
            <th>
              <div class="title_th" style="border-bottom: 1px solid white;">Moneda</div>
              <div class="title_th" style="border-bottom: 1px solid white;">SUBSIDIO PARA EL EMPLEO</div>
              <div class="title_th" style="border-bottom: 1px solid white;">FECHA DE ALTA</div>
              <div class="title_th" style="border-bottom: 1px solid white;">PREMIOS DE ASISTENCIA</div>
              <div class="title_th">DEPARTAMENTO</div>
            </th>
            <th>
              <div class="title_th" style="border-bottom: 1px solid white;">SUELDO</div>
              <div class="title_th" style="border-bottom: 1px solid white;">OTRAS DEDUCCIONES</div>
              <div class="title_th" style="border-bottom: 1px solid white;">TIPO DE SALARIO</div>
              <div class="title_th" style="border-bottom: 1px solid white;">PREMIOS DE PUNTUALIDAD</div>
              <div class="title_th">PUESTO</div>
            </th>
            <th>
              <div class="title_th" style="border-bottom: 1px solid white;">OTRAS PERCEPCIONES</div>
              <div class="title_th" style="border-bottom: 1px solid white;">TOTAL DEDUCCIONES</div>
              <div class="title_th" style="border-bottom: 1px solid white;">FALTAS</div>
              <div class="title_th">PRIMA DOMINICAL</div>
              <div class="title_th">---</div>
            </th>
          </tr>
    		</thead>
    		<tbody>
          @foreach($desglose as $item)
            <tr class="bg-gray" style="border-bottom: 2px solid #1a202c; padding-bottom: 10px;">
              <td>
                <div class="observaciones">{{$item['nomina_clave']}}</div>
                <div class="observaciones">{{$item['nomina_total_percepciones_format']}}</div>
                <div class="observaciones">{{$item['nomina_total_efectivo_format']}}</div>
                <div class="observaciones">{{$item['nomina_horas_extras_dobles_format']}}</div>
                <div class="observaciones">{{$item['nomina_bno_extra_x_comision_otro_edo_format']}}</div>
              </td>
              <td>
                <div class="observaciones">{{$item['centrotrab_registro_patronal_imss']}}</div>
                <div class="observaciones">{{$item['nomina_neto_pagado_format']}}</div>
                <div class="observaciones">{{$item['nomina_empleado_nss']}}</div>
                <div class="observaciones">{{$item['nomina_aguinaldo_format']}}</div>
                <div class="observaciones">{{$item['nomina_indemnizacion_format']}}</div>
              </td>
              <td>
                <div class="observaciones">{{$item['nomina_periodicidad']}}</div>
                <div class="observaciones">{{$item['nomina_total_en_especie_format']}}</div>
                <div class="observaciones">{{$item['nomina_empleado_rfc']}}</div>
                <div class="observaciones">{{$item['nomina_horas_extras_triples_format']}}</div>
                <div class="observaciones">{{$item['nomina_prima_de_antiguedad_format']}}</div>
              </td>
              <td>
                <div class="observaciones">{{$item['nomina_empleado_nombre']}}</div>
                <div class="observaciones">{{$item['nomina_salario_por_hora_format']}}</div>
                <div class="observaciones">{{$item['nomina_empleado_curp']}}</div>
                <div class="observaciones">{{$item['nomina_vacaciones_format']}}</div>
                <div class="observaciones">{{$item['nomina_otros_pagos_format']}}</div>
              </td>
              <td>
                <div class="observaciones">{{$item['nomina_empleado_cbankBancoNombre']." ".$item['nomina_empleado_cbankCuenta']}}</div>
                <div class="observaciones">{{$item['nomina_total_imss_format']}}</div>
                <div class="observaciones">{{$item['nomina_salario_diario_format']}}</div>
                <div class="observaciones">{{$item['nomina_prima_vacacional_format']}}</div>
                <div class="observaciones">{{$item['nomina_isr_ajustado_por_subsidio_format']}}</div>
              </td>
              <td>
                <div class="observaciones">{{$item['nomina_periodo_pago']}}</div>
                <div class="observaciones">{{$item['nomina_horas_por_dia']}}</div>
                <div class="observaciones">{{$item['nomina_salario_integrado_format']}}</div>
                <div class="observaciones">{{$item['nomina_reparto_de_utilidades_format']}}</div>
                <div class="observaciones">{{$item['nomina_credito_fonacot_format']}}</div>
              </td>
              <td>
                <div class="observaciones">{{$item['nomina_dias_trabajados']}}</div>
                <div class="observaciones">{{$item['nomina_total_isr_format']}}</div>
                <div class="observaciones">Completa</div>
                <div class="observaciones">{{$item['nomina_despensa_format']}}</div>
                <div class="observaciones">{{$item['nomina_credito_infonavit_format']}}</div>
              </td>
              <td>
                <div class="observaciones">{{$item['nomina_moneda']}}</div>
                <div class="observaciones">{{$item['nomina_subsidio_empleo_format']}}</div>
                <div class="observaciones">{{$item['nomina_empleado_fecha_alta']}}</div>
                <div class="observaciones">{{$item['nomina_premios_de_asistencia_format']}}</div>
                <div class="observaciones">{{$item['nomina_empleado_departamento']}}</div>
              </td>
              <td>
                <div class="observaciones">{{$item['nomina_sueldo_format']}}</div>
                <div class="observaciones">{{$item['nomina_otras_deducciones_format']}}</div>
                <div class="observaciones">{{$item['nomina_empleado_tipo_salario']}}</div>
                <div class="observaciones">{{$item['nomina_premios_de_puntualidad_format']}}</div>
                <div class="observaciones">{{$item['nomina_empleado_puesto']}}</div>
              </td>
              <td>                
                <div class="observaciones">{{$item['nomina_otras_percepciones_format']}}</div>
                <div class="observaciones">{{$item['nomina_total_deducciones_format']}}</div>
                <div class="observaciones">{{$item['nomina_faltas']}}</div>
                <div class="observaciones" style="margin_bottom:15px;">{{$item['nomina_prima_dominical_format']}}</div>
                <div class="observaciones">     </div>
              </td>
            </tr>
          @endforeach
    		</tbody>
    	</table>
      
      <!-- Inicio de la segunda página -->
      <div class="page-break"></div>

    	<table class="main-table info-table" style="width:700px;">
    		<thead>
    			<tr>
            <th colspan="3">Percepciones</th>
          </tr>
    		</thead>
    		<tbody>
          <tr class="bg-gray">
            <td style="width:300px;"></td>
            <td style="width:300px;">SUELDO</td>
            <td class="amount" style="width:100px;">{{$nomina_totales_sueldo}}</td>
          </tr>
          <tr class="bg-gray">
            <td style="width:300px;"></td>
            <td style="width:300px;">DESPENSA</td>
            <td class="amount" style="width:100px;">{{$nomina_totales_despensa}}</td>
          </tr>
          <tr class="bg-gray">
            <td style="width:300px;"></td>
            <td class="amount" style="width:300px;">Total de percepciones</td>
            <td class="amount" style="width:100px;">{{$nomina_totales_total_percepciones}}</td>
          </tr>
    		</tbody>
    	</table>

    	<table class="main-table info-table" style="width:700px;">
    		<thead>
    			<tr>
            <th colspan="3">Deducciones</th>
          </tr>
    		</thead>
    		<tbody>
          <tr class="bg-gray">
            <td style="width:300px;"></td>
            <td style="width:300px;">ISR</td>
            <td class="amount" style="width:100px;">{{$nomina_totales_total_isr}}</td>
          </tr>
          <tr class="bg-gray">
            <td style="width:300px;"></td>
            <td style="width:300px;">IMSS</td>
            <td class="amount" style="width:100px;">{{$nomina_totales_total_imss}}</td>
          </tr>
          <tr class="bg-gray">
            <td style="width:300px;"></td>
            <td class="amount" style="width:300px;">Total de deducciones</td>
            <td class="amount" style="width:100px;">{{$nomina_totales_total_deducciones}}</td>
          </tr>
    		</tbody>
    	</table>

      <div class="title">TOTALES</div>
      <table class="info-table" style="width:600px;">
    		<tr>
          <td>TOTAL EN EFECTIVO</td>
          <td>{{$nomina_totales_total_efectivo}}</td>
        </tr>
    		<tr>
          <td>NETO PAGADO</td>
          <td>{{$nomina_totales_neto_pagado}}</td>
        </tr>
    		<tr>
          <td>Total gravable</td>
          <td>{{$nomina_pago_especie}}</td>
        </tr>
    		<tr>
          <td>Subs. Empleo</td>
          <td>{{$nomina_totales_subsidio_empleo}}</td>
        </tr>
    		<tr>
          <td>Total en especie</td>
          <td>{{$nomina_totales_total_en_especie}}</td>
        </tr>
      </table>
    </main><app-footer-inside></app-footer-inside>
<script type="text/php" is-php="true">
  if (isset($pdf)) {
      $font = $fontMetrics->get_font("Helvetica", "normal");
      $size = 8;
      
      $text = "Página {PAGE_NUM} de {PAGE_COUNT}";
      
      // Ancho y alto de la página
      $width = $pdf->get_width();
      $height = $pdf->get_height();
      
      $textWidth = $fontMetrics->get_text_width($text, $font, $size);
      
      // Coordenada X: Margen derecho de 30px (igual al padding de la página)
      $x = $width - $textWidth - 30; 
      
      // Coordenada Y: Subimos el texto para alinearlo verticalmente con el contenido del footer
      // Al ajustar este número (ej. 32 o 35), el texto se sube exactamente al renglón de la tabla
      $y = $height - 32;
      
      // Color RGB para que combine con el gris (#94a3b8 -> 0.58, 0.63, 0.72)
      $pdf->page_text($x, $y, $text, $font, $size, array(0.58, 0.63, 0.72));
  }
</script>
  </body>
</html>