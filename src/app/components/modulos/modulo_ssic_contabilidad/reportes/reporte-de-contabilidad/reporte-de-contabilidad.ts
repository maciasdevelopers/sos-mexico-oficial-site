import { ChangeDetectorRef, Component, OnInit } from '@angular/core';
import { SentinelArkManager } from '../../../../../servicios/shared/security/sentinel-ark-manager';
import { ValidatorServService } from '../../../../../servicios/shared/forms/validator-serv.service';
import { TranslateService } from '@ngx-translate/core';
import { ContabilidadReportesService } from '../../../../../servicios/modulo_ssic_contabilidad/contabilidad-reportes-service';
import { ComunicacionInternaService } from '../../../../../servicios/shared/communications/comunicacion-interna.service';
import { ExcelColumnas } from '../../../../../interfaces/ExcelColumnas';
import { DescargaExcel } from '../../../../../servicios/shared/ui/descarga-excel';

@Component({
  selector: 'app-reporte-de-contabilidad',
  standalone: false,
  templateUrl: './reporte-de-contabilidad.html',
  styleUrls: [
    '../../../../../styles/loading.css',
    '../../../../../styles/listas_ps.css',
    '../../../../../styles/datatable.css',
    '../../../../../styles/dropdown.css',
    '../../../../../styles/tabs.css',
    '../../../../../styles/input_group.css',
    '../../../../../styles/file_input.css',
    '../../../../../styles/buttons.css',
    '../../../../../styles/modals.css',
    '../../../../../styles/cabecera.css',
    '../../../../../styles/cards.css',
    '../../../../../styles/clientes.css',
    '../../../../../styles/collapsible.css',
    '../../../../../styles/row.css',
    '../../../../../styles/encabezados.css',
    '../../../../../styles/buscador.css',
    '../../../../../styles/radioButtons.css',
    '../../../../../styles/paginador.css',
    '../../../../../styles/landing.css',
    '../../../../../styles/colores.css',
    '../../../../../styles/switches.css',
    '../../../../../styles/navegador.css',
    '../../../../../styles/field_header.css',
    '../../contabilidad.css',
    './reporte-de-contabilidad.css'
  ],
})
export class ReporteDeContabilidad implements OnInit{
  public identidad: any;
  reporteContabilidadComprasCFDI:any = [];
  indicadorCBCFDIReporte:'hoy'|'esta_semana'|'este_mes'|'mes_anterior'|'otras_fechas'|'all_partidas' = 'hoy';
  rangoPeriodoCBCFDIReporte: Date[] | undefined;
  searchPeriodoGeneral:any = [];

  constructor(
    private reportes_cont_serv:ContabilidadReportesService,
    private sentinela: SentinelArkManager,
    private validator:ValidatorServService,
    private translate:TranslateService,
    private servXlsx: DescargaExcel,
    private cd: ChangeDetectorRef,
    private relInterna: ComunicacionInternaService,
  ){
    this.identidad = this.sentinela.getIdentifUsuario();
  }

  ngOnInit(): void {
    this.getRespuestaNominaRegistro();
    this.verReportes('hoy');

    this.searchPeriodoGeneral = [
      'origen_proceso',
      'cfdi_comprobante_fecha_contabilizacion',
      'cfdi_comprobante_version',
      'cfdi_comprobante_serie',
      'cfdi_comprobante_folio',
      'cfdi_comprobante_fecha',
      'cfdi_comprobante_forma_de_pago',
      'cfdi_comprobante_metodo_de_pago',
      'cfdi_comprobante_subtotal',
      'cfdi_comprobante_descuento',
      'cfdi_comprobante_moneda',
      'cfdi_comprobante_tipo_de_cambio',
      'cfdi_comprobante_total',
      'cfdi_comprobante_confirmacion',
      'cfdi_comprobante_tipo_de_comprobante',
      'cfdi_comprobante_lugar_de_expedicion',
      'cfdi_comprobante_no_de_certificado',
      'cfdi_comprobante_sello',
      'cfdi_comprobante_certificado',
      'cfdi_relacionados_tipo_de_relacion',
      'cfdi_relacionados_uuid',
      'cfdi_emisor_rfc',
      'cfdi_emisor_nombre',
      'cfdi_emisor_regimen_fiscal',
      'cfdi_receptor_rfc',
      'cfdi_receptor_uso_del_cfdi',
      'cfdi_receptor_regimen_fiscal',
      'cfdi_receptor_domicilio_fiscal',
      'cfdi_complementoUUID',
      'cfdi_complementoVersion',
      'cfdi_complementoFechaTimbrado',
      'cfdi_complementoRfcProvCertif',
      'cfdi_complementoNoCertificadoSAT',
      'cfdi_complementoSelloCFD',
      'cfdi_complementoSelloSAT',
      'cfdi_cancelado',
      'cfdi_cancel_user',
      'cfdi_cancel_fecha_cont',
      'cfdi_cancel_comentarios',
      'token_compras',
      'folio_compra',
      'fecha_sistemaCompras',
      'fecha_altaCompra',
      'fecha_contabilizacion',
      'fecha_vencimiento',
      'proveedor_token',
      'proveedor_folio',
      'proveedor_nombre',
      'proveedor_nombre_comercial',
      'reembolso_vinculado_main',
      'reembolso_vinculado_soli',
      'compra_a_credito',
      'recibeFactura',
      'aplica_recepcion_facturas',
      'facturaXml',
      'facturaPdf',
      'uuid_factura',
      'recepcionPago',
      'evidenciaSAT',
      'anexos',
      'reporte',
      'moneda',
      'tipo_de_cambio',
      'anticipo',
      'forma_pago',
      'metodo_pago',
      'uso_cfdi',
      'recibeProducto',
      'fecha_tentativa_salida',
      'fecha_real_salida',
      'direccion_salida_prov',
      'recepcion_estab',
      'fecha_tentativa_recepcion',
      'fecha_real_recepcion',
      'usuario_registra_compra',
      'status_autorizacion',
      'autoriza',
      'fecha_cont_autorizacion',
      'status_cancelacion',
      'cancela',
      'fecha_cont_cancelacion',
      'compra_comentarios_cancelacion',
      'status_recepcion',
      'recibe',
      'observaciones_compra',
      'comp_det_concepto_cfdi',
      'comp_det_producto',
      'comp_det_servicio',
      'comp_det_moneda_detalle_compra',
      'comp_det_tipo_de_cambio_detalle_compra',
      'comp_det_precio_unitario',
      'comp_det_cantidad',
      'comp_det_unidad_medida',
      'comp_det_descuento',
      'comp_det_retenciones_total',
      'retencion_homologada_base',
      'retencion_homologada_impuesto',
      'retencion_homologada_tipo_factor',
      'retencion_homologada_tasa_cuota',
      'retencion_homologada_importe',
      'retencion_homologada_impuesto_relacionado',
      'comp_det_traslados_total',
      'traslado_homologado_base',
      'traslado_homologado_impuesto',
      'traslado_homologado_tipo_factor',
      'traslado_homologado_tasa_cuota',
      'traslado_homologado_importe',
      'traslado_homologado_impuesto_relacionado',
      'comp_det_destino',
      'comp_det_efecto_fiscal',
      'comp_det_activo_fijo',
      'comp_det_activo_intangible',
      'comp_det_serie',
      'comp_det_lote',
      'comp_det_pedimento_aduanal',
      'comp_det_prorrateo',
    ];
  }

  getRespuestaNominaRegistro() {
    this.relInterna.mensajeContDeclaracionesRegistro$.subscribe(
      (mensaje: any) => {
        if (mensaje == "declaracion_registrada") {
          this.verReportes('hoy');
        }
      }
    );
  }

  listadoReportes() {
    this.verReportes(this.indicadorCBCFDIReporte);
  }

  verReportes(filtro: 'hoy'|'esta_semana'|'este_mes'|'mes_anterior'|'otras_fechas'|'all_partidas') {
    this.indicadorCBCFDIReporte = filtro;
    let periodo_inicio = '';
    let periodo_fin = '';

    if (filtro == 'otras_fechas') {
      var report_cont_bcfdi_otras_fechas = document.getElementById("report_cont_bcfdi_otras_fechas");
      if (this.rangoPeriodoCBCFDIReporte && this.rangoPeriodoCBCFDIReporte[1]) {
        const dateInicio = this.rangoPeriodoCBCFDIReporte[0];
        const dateFin = this.rangoPeriodoCBCFDIReporte[1];
        if (dateInicio && dateFin) {
          const validacionInicio = this.validator.filtroFecha(dateInicio.toISOString().split('T')[0]);
          const validacionFin = this.validator.filtroFecha(dateFin.toISOString().split('T')[0]);
          if (validacionInicio && validacionFin) {
            periodo_inicio = dateInicio.toISOString().split('T')[0];
            periodo_fin = dateFin.toISOString().split('T')[0];
            this.validator.correctoInputRow(report_cont_bcfdi_otras_fechas);
          } else {
            this.validator.errorInputRow(report_cont_bcfdi_otras_fechas);
          }
        } else {
          this.validator.errorInputRow(report_cont_bcfdi_otras_fechas);
          return;
        }
      } else {
        this.validator.errorInputRow(report_cont_bcfdi_otras_fechas);
      }
    }

    this.reportes_cont_serv.reporte_de_compras_cfdi(filtro,periodo_inicio,periodo_fin).subscribe({
      next: (response) => this.procesarRespuestaAcree(response),
      error: (err) => this.manejarErrorAcree(err)
    });
  }

  private procesarRespuestaAcree(response: any) {
    if (response.status === 'success') {
      //console.log(response);
      this.reporteContabilidadComprasCFDI = response.reporte_general;
      this.cd.detectChanges();
    } else {
      this.reporteContabilidadComprasCFDI = [];
    }
  }

  private manejarErrorAcree(error: any) {
    console.error('Error al obtener la información solicitada:', error);
    this.reporteContabilidadComprasCFDI = [];
  }

  descarga_excel_reporte_cont_compras_cfdi(){
    const columnas: ExcelColumnas[] = [
      {
        label: "CFDI", colspan: 39, align: "center", children: [
          {
            label: "Comprobante", colspan: 19, align: "center", children: [
              { label: "origen", field: "origen_proceso", align: "left" },
              { label: this.translate.instant("fecha_cont"), field: "cfdi_comprobante_fecha_contabilizacion", align: "left" },
              { label: "Versión", field: "cfdi_comprobante_version", align: "left" },
              { label: "Serie", field: "cfdi_comprobante_serie", align: "left" },
              { label: "Folio", field: "cfdi_comprobante_folio", align: "left" },
              { label: "Fecha", field: "cfdi_comprobante_fecha", align: "left" },
              { label: this.translate.instant("f_pago"), field: "cfdi_comprobante_forma_de_pago", align: "left" },
              { label: this.translate.instant("m_pago"), field: "cfdi_comprobante_metodo_de_pago", align: "left" },
              { label: "Subtotal", field: "cfdi_comprobante_subtotal", align: "left" },
              { label: this.translate.instant("mon_name"), field: "cfdi_comprobante_moneda", align: "left" },
              { label: this.translate.instant("mon_tipo_cambio"), field: "cfdi_comprobante_tipo_de_cambio", align: "left" },
              { label: "Descuento", field: "cfdi_comprobante_descuento", align: "left" },
              { label: "Total", field: "cfdi_comprobante_total", align: "left" },
              { label: "Confirmación", field: "cfdi_comprobante_confirmacion", align: "left" },
              { label: "Tipo de comprobante", field: "cfdi_comprobante_tipo_de_comprobante", align: "left" },
              { label: "Lugar de expedición", field: "cfdi_comprobante_lugar_de_expedicion", align: "left" },
              { label: "No de certificado", field: "cfdi_comprobante_no_de_certificado", align: "left" },
              { label: "Sello", field: "cfdi_comprobante_sello", align: "left" },
              { label: "Certificado", field: "cfdi_comprobante_certificado", align: "left" },
            ]
          },
          {
            label: "Cfdi relacionados", colspan: 2, align: "center", children: [
              { label: "Tipo de relación", field: "cfdi_relacionados_tipo_de_relacion", align: "left" },
              { label: "UUID", field: "cfdi_relacionados_uuid", align: "left" },
            ]
          },
          {
            label: "Emisor", colspan: 3, align: "center", children: [
              { label: "rfc", field: "cfdi_emisor_rfc", align: "left" },
              { label: "nombre", field: "cfdi_emisor_nombre", align: "left" },
              { label: "regimen fiscal", field: "cfdi_emisor_regimen_fiscal", align: "left" },
            ]
          },
          {
            label: "Receptor", colspan: 4, align: "center", children: [
              { label: "rfc", field: "cfdi_receptor_rfc", align: "left" },
              { label: "uso del cfdi", field: "cfdi_receptor_uso_del_cfdi", align: "left" },
              { label: "regimen fiscal", field: "cfdi_receptor_regimen_fiscal", align: "left" },
              { label: "domicilio fiscal", field: "cfdi_receptor_domicilio_fiscal", align: "left" },
            ]
          },
          {
            label: "Complemento", colspan: 11, align: "center", children: [
              { label: "UUID", field: "cfdi_complementoUUID", align: "left" },
              { label: "Version", field: "cfdi_complementoVersion", align: "left" },
              { label: "Fecha de timbrado", field: "cfdi_complementoFechaTimbrado", align: "left" },
              { label: "RfcProvCertif", field: "cfdi_complementoRfcProvCertif", align: "left" },
              { label: "No Certificado SAT", field: "cfdi_complementoNoCertificadoSAT", align: "left" },
              { label: "Sello CFD", field: "cfdi_complementoSelloCFD", align: "left" },
              { label: "Sello SAT", field: "cfdi_complementoSelloSAT", align: "left" },
              { label: "cfdi cancelado", field: "cfdi_cancelado", align: "left" },
              { label: "cancela", field: "cfdi_cancel_user", align: "left" },

              { label: this.translate.instant("fecha_cont"), field: "cfdi_cancel_fecha_cont", align: "left" },
              { label: this.translate.instant("observ"), field: "cfdi_cancel_comentarios", align: "left" },
            ]
          },
        ]
      },
      {
        label: "Compra", colspan: 73, align: "center", children: [
          { label: "folio de compra", field: "folio_compra", align: "left" },
          { label: this.translate.instant("fecha_cont"), field: "fecha_contabilizacion", align: "left" },
          { label: "fecha de vencimiento", field: "fecha_vencimiento", align: "left" },
          {
            label: this.translate.instant("prov"), colspan: 3, align: "center", children: [
              { label: "folio", field: "proveedor_folio", align: "left" },
              { label: this.translate.instant("prov"), field: "proveedor_nombre", align: "left" },
              { label: this.translate.instant("comercial_name"), field: "proveedor_nombre_comercial", align: "left" },
            ]
          },
          { label: "reembolso_vinculado_main", field: "reembolso_vinculado_main", align: "left" },
          { label: "reembolso_vinculado_soli", field: "reembolso_vinculado_soli", align: "left" },
          { label: "Compra a crédito", field: "compra_a_credito", align: "left" },
          { label: "recibió Factura", field: "recibeFactura", align: "left" },
          { label: "Aplica recepción de facturas", field: "aplica_recepcion_facturas", align: "left" },
          { label: "Factura Xml", field: "facturaXml", align: "left" },
          { label: "Factura Pdf", field: "facturaPdf", align: "left" },
          { label: "evidenciaSAT", field: "evidenciaSAT", align: "left" },
          { label: "anexos", field: "anexos", align: "left" },
          { label: "reporte", field: "reporte", align: "left" },
          { label: this.translate.instant("mon_name"), field: "moneda", align: "left" },
          { label: this.translate.instant("mon_tipo_cambio"), field: "tipo_de_cambio", align: "left" },
          { label: "anticipo", field: "anticipo", align: "left" },
          { label: this.translate.instant("f_pago"), field: "forma_pago", align: "left" },
          { label: this.translate.instant("m_pago"), field: "metodo_pago", align: "left" },
          
          { label: "uso de cfdi", field: "uso_cfdi", align: "left" },
          { label: "recibeProducto", field: "recibeProducto", align: "left" },
          { label: "Fecha tentativa de salida", field: "fecha_tentativa_salida", align: "left" },
          { label: "Fecha real de salida", field: "fecha_real_salida", align: "left" },
          { label: "Establecimientos del proveedor", field: "direccion_salida_prov", align: "left" },
          { label: "Nuestros establecimientos", field: "recepcion_estab", align: "left" },
          { label: "Fecha tentativa de recepción", field: "fecha_tentativa_recepcion", align: "left" },
          { label: "Fecha real de recepción", field: "fecha_real_recepcion", align: "left" },
          {
            label: "Cancelación de compra", colspan: 3, align: "center", children: [
              { label: "fecha de cancelación", field: "fecha_cont_cancelacion", align: "left" },
              { label: "cancela", field: "cancela", align: "left" },
              { label: this.translate.instant("observ"), field: "compra_comentarios_cancelacion", align: "left" },
            ]
          },
          { label: "status de recepción", field: "status_recepcion", align: "left" },
          { label: "recibe", field: "recibe", align: "left" },
          { label: this.translate.instant("observ"), field: "observaciones_compra", align: "left" },

          { label: "Concepto cfdi", field: "comp_det_concepto_cfdi", align: "left" },
          { label: this.translate.instant("prod"), field: "comp_det_producto", align: "left" },
          { label: "Servicio", field: "comp_det_servicio", align: "left" },
          { label: this.translate.instant("mon_name"), field: "comp_det_moneda_detalle_compra", align: "left" },
          { label: this.translate.instant("mon_tipo_cambio"), field: "comp_det_tipo_de_cambio_detalle_compra", align: "left" },
          { label: "Precio unitario", field: "comp_det_precio_unitario", align: "left" },
          { label: this.translate.instant("purchased_quantity"), field: "comp_det_cantidad", align: "left" },
          { label: this.translate.instant("uni_med"), field: "comp_det_unidad_medida", align: "left" },
          { label: "Descuento", field: "comp_det_descuento", align: "left" },
          {
            label: "retenciones", colspan: 7, align: "center", children: [
              { label: "total", field: "comp_det_retenciones_total", align: "left" },
              { label: "base", field: "retencion_homologada_base", align: "left" },
              { label: "impuesto", field: "retencion_homologada_impuesto", align: "left" },
              { label: "tipo factor", field: "retencion_homologada_tipo_factor", align: "left" },
              { label: "tasa cuota", field: "retencion_homologada_tasa_cuota", align: "left" },
              { label: "importe", field: "retencion_homologada_importe", align: "left" },
              { label: "impuesto relacionado", field: "retencion_homologada_impuesto_relacionado", align: "left" },
            ]
          },
          {
            label: "traslados", colspan: 7, align: "center", children: [
              { label: "total", field: "comp_det_traslados_total", align: "left" },
              { label: "base", field: "traslado_homologado_base", align: "left" },
              { label: "impuesto", field: "traslado_homologado_impuesto", align: "left" },
              { label: "tipo factor", field: "traslado_homologado_tipo_factor", align: "left" },
              { label: "tasa cuota", field: "traslado_homologado_tasa_cuota", align: "left" },
              { label: "importe", field: "traslado_homologado_importe", align: "left" },
              { label: "impuesto relacionado", field: "traslado_homologado_impuesto_relacionado", align: "left" },
            ]
          },
          { label: "destino", field: "comp_det_destino", align: "left" },
          { label: this.translate.instant("fisc_effect"), field: "comp_det_efecto_fiscal", align: "left" },
          { label: "Activo fijo", field: "comp_det_activo_fijo", align: "left" },
          { label: "Activo diferido", field: "comp_det_activo_intangible", align: "left" },
          { label: "serie", field: "comp_det_serie", align: "left" },
          { label: "lote", field: "comp_det_lote", align: "left" },
          { label: this.translate.instant("menu_custom_entry"), field: "comp_det_pedimento_aduanal", align: "left" },
          { label: "Participa en prorrateos", field: "comp_det_prorrateo", align: "left" },
          
        ]
      },
      { label: this.translate.instant("folio"), field: "folio_ordenPago", align: "right" },
      {
        label: "Pagos", colspan: 31, align: "center", children: [
          { label: this.translate.instant("folio"), field: "folio_ordenPago", align: "right" },
          { label: "Pagado", field: "dec_pago", align: "right" },
          { label: "Saldo", field: "dec_saldo", align: "right" },
          { label: "Orden de pago", field: "dec_ord_pago_folio", align: "left" },
        ]
      }
    ];
    this.servXlsx.descarga_xlsx_documento(this.reporteContabilidadComprasCFDI, columnas, 'Compras relacionadas a CFDI', 'compras relacionadas a CFDI.xlsx');
  }
}
