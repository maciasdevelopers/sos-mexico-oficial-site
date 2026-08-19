import { ChangeDetectorRef, Component, OnInit } from '@angular/core';
import { SentinelArkManager } from '../../../../../servicios/sentinel-ark-manager';
import { ValidatorServService } from '../../../../../servicios/validator-serv.service';
import { TranslateService } from '@ngx-translate/core';
import { ContabilidadReportesService } from '../../../../../servicios/ssic/contabilidad-reportes-service';
import { ComunicacionInternaService } from '../../../../../servicios/comunicacion-interna.service';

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
    '../../../../../styles/explain.css',
    '../../contabilidad.css',
    './reporte-de-contabilidad.css'
  ],
})
export class ReporteDeContabilidad implements OnInit{
  public identidad: any;
  reporteGeneralContabilidad:any = [];
  indicadorReporte:'hoy'|'esta_semana'|'este_mes'|'mes_anterior'|'otras_fechas'|'all_partidas' = 'hoy';
  rangoPeriodoReporte: Date[] | undefined;
  searchPeriodoGeneral:any = [];

  constructor(
    private reportes_cont_serv:ContabilidadReportesService,
    private sentinela: SentinelArkManager,
    public validator:ValidatorServService,
    private translate:TranslateService,
    private cd: ChangeDetectorRef,
    private relInterna: ComunicacionInternaService,
  ){
    this.identidad = this.sentinela.getIdentifUsuario();
  }

  ngOnInit(): void {
    this.getRespuestaNominaRegistro();
    this.verDeclaraciones('hoy');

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
          this.verDeclaraciones('hoy');
        }
      }
    );
  }

  listadoDeclaraciones() {
    this.verDeclaraciones(this.indicadorReporte);
  }

  verDeclaraciones(filtro: 'hoy'|'esta_semana'|'este_mes'|'mes_anterior'|'otras_fechas'|'all_partidas') {
    this.indicadorReporte = filtro;
    let periodo_inicio = '';
    let periodo_fin = '';

    if (filtro == 'otras_fechas') {
      var report_cont_gral_otras_fechas = document.getElementById("report_cont_gral_otras_fechas");
      if (this.rangoPeriodoReporte && this.rangoPeriodoReporte[1]) {
        const dateInicio = this.rangoPeriodoReporte[0];
        const dateFin = this.rangoPeriodoReporte[1];
        if (dateInicio && dateFin) {
          const validacionInicio = this.validator.filtroFecha(dateInicio.toISOString().split('T')[0]);
          const validacionFin = this.validator.filtroFecha(dateFin.toISOString().split('T')[0]);
          if (validacionInicio && validacionFin) {
            periodo_inicio = dateInicio.toISOString().split('T')[0];
            periodo_fin = dateFin.toISOString().split('T')[0];
            this.validator.correctoInputRow(report_cont_gral_otras_fechas);
          } else {
            this.validator.errorInputRow(report_cont_gral_otras_fechas);
          }
        } else {
          this.validator.errorInputRow(report_cont_gral_otras_fechas);
          return;
        }
      } else {
        this.validator.errorInputRow(report_cont_gral_otras_fechas);
      }
    }

    this.reportes_cont_serv.reporte_de_contabilidad(filtro,periodo_inicio,periodo_fin).subscribe({
      next: (response) => this.procesarRespuestaAcree(response),
      error: (err) => this.manejarErrorAcree(err)
    });
  }

  private procesarRespuestaAcree(response: any) {
    if (response.status === 'success') {
      console.log(response);
      this.reporteGeneralContabilidad = response.reporte_general;
      this.cd.detectChanges();
    } else {
      this.reporteGeneralContabilidad = [];
    }
  }

  private manejarErrorAcree(error: any) {
    console.error('Error al cargar declaraciones:', error);
    this.reporteGeneralContabilidad = [];
  }


  descarga_excel_declaraciones(){}
}
