import { ChangeDetectorRef, Component, Input, OnChanges, SimpleChanges } from '@angular/core';
import { SSICReembolsosService } from '../../../../../servicios/ssic/ssic_reembolsos.service';
import { TranslateService } from '@ngx-translate/core';
import { ComprasServService } from '../../../../../servicios/ssic/compras-serv.service';
import { SentinelArkManager } from '../../../../../servicios/sentinel-ark-manager';
import Swal from 'sweetalert2';
import { SessionContextService } from '../../../../../servicios/session-context';
import { DomSanitizer } from '@angular/platform-browser';
import xmlFormat from 'xml-formatter';
import { UsuariosService } from '../../../../../servicios/serv_user.service';
import { NominaService } from '../../../../../servicios/ssic/nomina-service';
import { nominaTotalesModelo } from '../../../../../modelos/nominas/nominaTotalesModelo';
import numeral from 'numeral';

@Component({
  selector: 'fnzs_op_detalle_factura_informative',
  standalone: false,
  templateUrl: './op-detalle-factura-informative.html',
  styleUrls: [
    '../../../../../styles/listas_ps.css',
    '../../../../../styles/datatable.css',
    '../../../../../styles/tabs.css',
    '../../../../../styles/input_group.css',
    '../../../../../styles/buttons.css',
    '../../../../../styles/modals.css',
    '../../../../../styles/cabecera.css',
    '../../../../../styles/clientes.css',
    '../../../../../styles/collapsible.css',
    '../../../../../styles/encabezados.css',
    '../../../../../styles/buscador.css',
    '../../../../../styles/radioButtons.css',
    '../../../../../styles/paginador.css',
    '../../../../../styles/breadcrumb.css',
    '../../../../../styles/dropdown.css',
    '../../../../../styles/canvas.css',
    '../../../../../styles/loading.css',
    '../../../../../styles/navegador.css',
    '../../../../../styles/listas_ps.css',
    '../../../../../styles/landing.css',
    '../../../../../styles/colores.css',
    '../../../../../styles/explain.css',
    '../../../../../styles/switches.css',
    '../../finanzas.css',
    './op-detalle-factura-informative.css',
  ]
})
export class OpDetalleFacturaInformative implements OnChanges{
  public identidad: any;
  @Input() factura_token: string = '';
  @Input() factura_typo: string = '';

  public isLoading: boolean = false;
  data_compra_detalle:any = [];
  public compra_info_view: boolean = false;

  data_venta_detalle:any = [];
  public venta_info_view: boolean = false;

  data_reembolso_detalle: any = [];
  public reembolso_info_view: boolean = false;

  data_anticipo_detalle: any = [];  
  public anticipo_info_view: boolean = false;

  data_nominas_especie_detalle: any = [];  
  public nominas_especie_info_view: boolean = false;

  data_nominas_detalle: any = [];  
  nomina_busqueda_filtro: any = [];
  public nomina_totales: nominaTotalesModelo;

  public nominas_info_view: boolean = false;

  data_impuestos_sobre_nomina_detalle: any = [];  
  public impuestos_sobre_nomina_info_view: boolean = false;

  data_aportaciones_de_seguridad_social_detalle: any = [];  
  public aportaciones_de_seguridad_social_info_view: boolean = false;

  data_declaraciones_impuestos_federales_detalle: any = [];  
  public declaraciones_impuestos_federales_info_view: boolean = false;

  //html_view
  public html_type_documento: any;
  public html_view_documento: any;
  solicitudSeleccionadaDocs: string = "";
  //xml
  public code_xml: any;

  constructor(
    private reem_serv: SSICReembolsosService,
    private nominaServ: NominaService,
    private translate: TranslateService,
    private buyServ: ComprasServService,
    private sanitizer: DomSanitizer,
    private sessionContext: SessionContextService,
    private userServ: UsuariosService,
    private sentinela: SentinelArkManager,
    private cdRef: ChangeDetectorRef
  ) {
    this.identidad = this.sentinela.getIdentifUsuario();
    this.nomina_totales = new nominaTotalesModelo('0.00', '0.00', '0.00', '0.00', '0.00', '0.00', '0.00', '0.00', '0.00', '0.00', '0.00', '0.00', '0.00', '0.00', '0.00', '0.00', '0.00', '0.00', '0.00', '0.00', '0.00', '0.00', '0.00', '0.00', '0.00', '0.00', '0.00', '0.00', '0.00', '0.00', '0.00', '0.00', '0.00', '0.00', '0.00');
  }

  ngOnInit(): void {
    this.nomina_busqueda_filtro = [
      'nomina_clave',
      'nomina_empleado_token',
      'nomina_empleado_nombre',
      'nomina_dias_trabajados',
      'nomina_sueldo',
      'nomina_otras_percepciones',
      'nomina_total_percepciones',
      'nomina_neto_pagado',
      'nomina_total_en_especie',
      'nomina_salario_por_hora',
      'nomina_total_imss',
      'nomina_horas_por_dia',
      'nomina_total_isr',
      'nomina_subsidio_empleo',
      'nomina_otras_deducciones',
      'nomina_total_deducciones',
      'nomina_total_efectivo',
      'nomina_empleado_nss',
      'nomina_empleado_rfc',
      'nomina_empleado_curp',
      'nomina_salario_diario',
      'nomina_salario_integrado',
      'nomina_dias_jornada',
      'nomina_empleado_fecha_alta',
      'nomina_faltas'
    ];
  }

  ngOnChanges(changes: SimpleChanges): void {
    const { factura_token, factura_typo } = changes;
    if (this.factura_token && this.factura_typo && (factura_token || factura_typo)) {
      console.log(this.factura_typo);
      this.resetData();
      setTimeout(() => {
        this.cargaInformacion();
      });
    }
  }

  private resetData(){
    this.data_compra_detalle = [];
    this.data_reembolso_detalle = [];
    this.data_anticipo_detalle = [];
    this.data_nominas_especie_detalle = [];
    this.data_nominas_detalle = [];
    this.data_impuestos_sobre_nomina_detalle = [];
    this.data_aportaciones_de_seguridad_social_detalle = [];
    this.data_declaraciones_impuestos_federales_detalle = [];
    this.html_type_documento = null;
    this.html_view_documento = null;
    this.code_xml = null;
  }

  private cargaInformacion(){
    const accion: Record<string, () => void> = {//Record mapea el tipo de factura
      'compras': () => this.ver_detalle_compra(),
      'ventas': () => this.ver_detalle_venta(),
      'reembolsos': () => this.ver_detalle_reembolso(),
      'anticipos': () => this.ver_detalle_anticipo(),
      'nominas_especie': () => this.ver_detalle_nominas_especie(),
      'nominas': () => this.ver_detalle_nominas(),
      'impuestos sobre nómina': () => this.ver_detalle_impuestos_sobre_nomina(),
      'aportaciones de seguridad social': () => this.ver_detalle_aportaciones_de_seguridad_social(),
      'declaraciones de impuestos federales': () => this.ver_detalle_declaraciones_impuestos_federales()
    }

    if (accion[this.factura_typo]) {
      this.isLoading = true;
      this.cdRef.detectChanges();
      accion[this.factura_typo]();
    }
  }

  private ver_detalle_compra() {
    this.compra_info_view = false;
    this.buyServ.detalleComprasAutorizadas(this.factura_token).subscribe({
      next: (resp) => {
        console.log(resp);
        if (resp.status === 'success') {
          this.data_compra_detalle = resp.compras;
          this.compra_info_view = true;
        } else {
          this.mostrarNotificacion(resp.message, 'warning');
        }
        this.isLoading = false;
      },
      error: () => this.isLoading = false
    });
  }

  private ver_detalle_venta() {
    this.venta_info_view = false;
    this.buyServ.detalleComprasAutorizadas(this.factura_token).subscribe({
      next: (resp) => {
        if (resp.status === 'success') {
          console.log(resp.compras);
          this.data_venta_detalle = resp.compras;
          this.venta_info_view = true;
        } else {
          this.mostrarNotificacion(resp.message, 'warning');
        }
        this.isLoading = false;
      },
      error: () => this.isLoading = false
    });
  }

  private ver_detalle_reembolso() {
    this.reembolso_info_view = false;
    this.reem_serv.op_reembolso_detalle(this.factura_token).subscribe({
      next: (resp) => {
        console.log(resp);
        if (resp.status === 'success') {
          this.data_reembolso_detalle = resp.reem_det;
          this.reembolso_info_view = true;
        } else {
          this.mostrarNotificacion(resp.message, 'warning');
        }
        this.isLoading = false;
      },
      error: () => this.isLoading = false
    });
  }

  private ver_detalle_anticipo() {
    this.anticipo_info_view = false;
    //this.reem_serv.op_reembolso_detalle(this.factura_token).subscribe({
    //  next: (resp) => {
    //    console.log(resp);
    //    if (resp.status === 'success') {
    //      this.data_anticipo_detalle = resp.reem_det;
    //      this.anticipo_info_view = true;
    //    } else {
    //      this.mostrarNotificacion(resp.message, 'warning');
    //    }
    //    this.isLoading = false;
    //  },
    //  error: () => this.isLoading = false
    //});
  }

  private ver_detalle_nominas_especie() {
    this.nominas_especie_info_view = false;
    //this.reem_serv.op_reembolso_detalle(this.factura_token).subscribe({
    //  next: (resp) => {
    //    console.log(resp);
    //    if (resp.status === 'success') {
    //      this.data_nominas_especie_detalle = resp.reem_det;
    //      this.nominas_especie_info_view = true;
    //    } else {
    //      this.mostrarNotificacion(resp.message, 'warning');
    //    }
    //    this.isLoading = false;
    //  },
    //  error: () => this.isLoading = false
    //});
  }

  private ver_detalle_nominas() {
    this.nominas_info_view = false;
    //this.reem_serv.op_reembolso_detalle(this.factura_token).subscribe({
    //  next: (resp) => {
    //    console.log(resp);
    //    if (resp.status === 'success') {
    //      this.data_nominas_detalle = resp.reem_det;
    //      this.nominas_info_view = true;
    //    } else {
    //      this.mostrarNotificacion(resp.message, 'warning');
    //    }
    //    this.isLoading = false;
    //  },
    //  error: () => this.isLoading = false
    //});
    this.nominaServ.nominaDesgloseDispersion(this.factura_token).subscribe(
      response => {
        console.log(response.status);
        if (response.status == 'success') {
          //this.nomina_detalle_folio = typeof rep !== 'undefined' ? rep.folio_interior : '';
          this.nominas_info_view = true;
          this.data_nominas_detalle = response.desglose;
          console.log(this.data_nominas_detalle);
          this.calculaNominaTotales();
        }
      },
      error => {
        console.log(error);
      }
    )
  }

  calculaNominaTotales() {
    var totales_nomi_salario_diario = 0;
    var totales_nomi_salario_integrado = 0;
    var totales_nomi_dias_trabajados = 0;
    var totales_nomi_faltas = 0;
    var totales_nomi_sueldo = 0;
    var totales_nomi_horas_extras_dobles = 0;
    var totales_nomi_aguinaldo = 0;
    var totales_nomi_horas_extras_triples = 0;
    var totales_nomi_vacaciones = 0;
    var totales_nomi_prima_vacacional = 0;
    var totales_nomi_reparto_de_utilidades = 0;
    var totales_nomi_despensa = 0;
    var totales_nomi_premios_de_asistencia = 0;
    var totales_nomi_premios_de_puntualidad = 0;
    var totales_nomi_prima_dominical = 0;
    var totales_nomi_bno_extra_x_comision_otro_edo = 0;
    var totales_nomi_indemnizacion = 0;
    var totales_nomi_prima_de_antiguedad = 0;
    var totales_nomi_isr_ajustado_por_subsidio = 0;
    var totales_nomi_total_isr = 0;
    var totales_nomi_total_imss = 0;
    var totales_nomi_credito_fonacot = 0;
    var totales_nomi_credito_infonavit = 0;
    var totales_nomi_subsidio_empleo = 0;
    //var totales_nomi_subsidio_empleo_aplicado = 0;
    var totales_nomi_otras_percepciones = 0;
    var totales_nomi_total_percepciones = 0;
    var totales_nomi_otras_deducciones = 0;
    var totales_nomi_total_deducciones = 0;
    var totales_nomi_total_efectivo = 0;
    var totales_nomi_total_en_especie = 0;
    var totales_nomi_neto_pagado = 0;
    var totales_nomi_salario_por_hora = 0;
    var totales_nomi_horas_por_dia = 0;
    var totales_nomi_u_t_laboradas = 0;

    this.data_nominas_detalle.forEach((nom: any) => {
      totales_nomi_salario_diario += parseFloat(nom.nomina_salario_diario) || 0;
      totales_nomi_salario_integrado += parseFloat(nom.nomina_salario_integrado) || 0;
      totales_nomi_dias_trabajados += parseFloat(nom.nomina_dias_trabajados) || 0;
      totales_nomi_faltas += parseFloat(nom.nomina_faltas) || 0;
      totales_nomi_sueldo += parseFloat(nom.nomina_sueldo) || 0;
      totales_nomi_horas_extras_dobles += parseFloat(nom.nomina_horas_extras_dobles) || 0;
      totales_nomi_aguinaldo += parseFloat(nom.nomina_aguinaldo) || 0;
      totales_nomi_horas_extras_triples += parseFloat(nom.nomina_horas_extras_triples) || 0;
      totales_nomi_vacaciones += parseFloat(nom.nomina_vacaciones) || 0;
      totales_nomi_prima_vacacional += parseFloat(nom.nomina_prima_vacacional) || 0;
      totales_nomi_reparto_de_utilidades += parseFloat(nom.nomina_reparto_de_utilidades) || 0;
      totales_nomi_despensa += parseFloat(nom.nomina_despensa) || 0;
      totales_nomi_premios_de_asistencia += parseFloat(nom.nomina_premios_de_asistencia) || 0;
      totales_nomi_premios_de_puntualidad += parseFloat(nom.nomina_premios_de_puntualidad) || 0;
      totales_nomi_prima_dominical += parseFloat(nom.nomina_prima_dominical) || 0;
      totales_nomi_bno_extra_x_comision_otro_edo += parseFloat(nom.nomina_bno_extra_x_comision_otro_edo) || 0;
      totales_nomi_indemnizacion += parseFloat(nom.nomina_indemnizacion) || 0;
      totales_nomi_prima_de_antiguedad += parseFloat(nom.nomina_prima_de_antiguedad) || 0;
      totales_nomi_isr_ajustado_por_subsidio += parseFloat(nom.nomina_isr_ajustado_por_subsidio) || 0;
      totales_nomi_total_isr += parseFloat(nom.nomina_total_isr) || 0;
      totales_nomi_total_imss += parseFloat(nom.nomina_total_imss) || 0;
      totales_nomi_credito_fonacot += parseFloat(nom.nomina_credito_fonacot) || 0;
      totales_nomi_credito_infonavit += parseFloat(nom.nomina_credito_infonavit) || 0;
      totales_nomi_subsidio_empleo += parseFloat(nom.nomina_subsidio_empleo) || 0;
      //totales_nomi_subsidio_empleo_aplicado += parseFloat(nom.nomina_subsidio_empleo_aplicado) || 0;
      totales_nomi_otras_percepciones += parseFloat(nom.nomina_otras_percepciones) || 0;
      totales_nomi_total_percepciones += parseFloat(nom.nomina_total_percepciones) || 0;
      totales_nomi_otras_deducciones += parseFloat(nom.nomina_otras_deducciones) || 0;
      totales_nomi_total_deducciones += parseFloat(nom.nomina_total_deducciones) || 0;
      totales_nomi_total_efectivo += parseFloat(nom.nomina_total_efectivo) || 0;
      totales_nomi_total_en_especie += parseFloat(nom.nomina_total_en_especie) || 0;
      totales_nomi_neto_pagado += parseFloat(nom.nomina_neto_pagado) || 0;
      totales_nomi_salario_por_hora += parseFloat(nom.nomina_salario_por_hora) || 0;
      totales_nomi_horas_por_dia += parseFloat(nom.nomina_horas_por_dia) || 0;
    });

    this.nomina_totales.salario_diario = numeral(totales_nomi_salario_diario).format('0,0.' + '0'.repeat(2));
    this.nomina_totales.salario_integrado = numeral(totales_nomi_salario_integrado).format('0,0.' + '0'.repeat(2));
    this.nomina_totales.dias_trabajados = totales_nomi_dias_trabajados.toString();
    this.nomina_totales.faltas = totales_nomi_faltas.toString();
    this.nomina_totales.sueldo = numeral(totales_nomi_sueldo).format('0,0.' + '0'.repeat(2));
    this.nomina_totales.horas_extras_dobles = numeral(totales_nomi_horas_extras_dobles).format('0,0.' + '0'.repeat(2));
    this.nomina_totales.aguinaldo = numeral(totales_nomi_aguinaldo).format('0,0.' + '0'.repeat(2));
    this.nomina_totales.horas_extras_triples = numeral(totales_nomi_horas_extras_triples).format('0,0.' + '0'.repeat(2));
    this.nomina_totales.vacaciones = numeral(totales_nomi_vacaciones).format('0,0.' + '0'.repeat(2));
    this.nomina_totales.prima_vacacional = numeral(totales_nomi_prima_vacacional).format('0,0.' + '0'.repeat(2));
    this.nomina_totales.reparto_de_utilidades = numeral(totales_nomi_reparto_de_utilidades).format('0,0.' + '0'.repeat(2));
    this.nomina_totales.despensa = numeral(totales_nomi_despensa).format('0,0.' + '0'.repeat(2));
    this.nomina_totales.premios_de_asistencia = numeral(totales_nomi_premios_de_asistencia).format('0,0.' + '0'.repeat(2));
    this.nomina_totales.premios_de_puntualidad = numeral(totales_nomi_premios_de_puntualidad).format('0,0.' + '0'.repeat(2));
    this.nomina_totales.prima_dominical = numeral(totales_nomi_prima_dominical).format('0,0.' + '0'.repeat(2));
    this.nomina_totales.bno_extra_x_comision_otro_edo = numeral(totales_nomi_bno_extra_x_comision_otro_edo).format('0,0.' + '0'.repeat(2));
    this.nomina_totales.indemnizacion = numeral(totales_nomi_indemnizacion).format('0,0.' + '0'.repeat(2));
    this.nomina_totales.prima_de_antiguedad = numeral(totales_nomi_prima_de_antiguedad).format('0,0.' + '0'.repeat(2));
    this.nomina_totales.isr_ajustado_por_subsidio = numeral(totales_nomi_isr_ajustado_por_subsidio).format('0,0.' + '0'.repeat(2));
    this.nomina_totales.total_isr = numeral(totales_nomi_total_isr).format('0,0.' + '0'.repeat(2));
    this.nomina_totales.total_imss = numeral(totales_nomi_total_imss).format('0,0.' + '0'.repeat(2));
    this.nomina_totales.credito_fonacot = numeral(totales_nomi_credito_fonacot).format('0,0.' + '0'.repeat(2));
    this.nomina_totales.credito_infonavit = numeral(totales_nomi_credito_infonavit).format('0,0.' + '0'.repeat(2));
    this.nomina_totales.subsidio_empleo = numeral(totales_nomi_subsidio_empleo).format('0,0.' + '0'.repeat(2));
    //this.nomina_totales.subsidio_empleo_aplicado = numeral(totales_nomi_subsidio_empleo_aplicado).format('0,0.'+'0'.repeat(2));
    this.nomina_totales.otras_percepciones = numeral(totales_nomi_otras_percepciones).format('0,0.' + '0'.repeat(2));
    this.nomina_totales.total_percepciones = numeral(totales_nomi_total_percepciones).format('0,0.' + '0'.repeat(2));
    this.nomina_totales.otras_deducciones = numeral(totales_nomi_otras_deducciones).format('0,0.' + '0'.repeat(2));
    this.nomina_totales.total_deducciones = numeral(totales_nomi_total_deducciones).format('0,0.' + '0'.repeat(2));
    this.nomina_totales.total_efectivo = numeral(totales_nomi_total_efectivo).format('0,0.' + '0'.repeat(2));
    this.nomina_totales.total_en_especie = numeral(totales_nomi_total_en_especie).format('0,0.' + '0'.repeat(2));
    this.nomina_totales.neto_pagado = numeral(totales_nomi_neto_pagado).format('0,0.' + '0'.repeat(2));
    this.nomina_totales.salario_por_hora = numeral(totales_nomi_salario_por_hora).format('0,0.' + '0'.repeat(2));
    this.nomina_totales.horas_por_dia = numeral(totales_nomi_horas_por_dia).format('0,0.' + '0'.repeat(2));
    //this.nomina_totales.u_t_laboradas
  }

  private ver_detalle_impuestos_sobre_nomina() {
    this.impuestos_sobre_nomina_info_view = false;
    //this.reem_serv.op_reembolso_detalle(this.factura_token).subscribe({
    //  next: (resp) => {
    //    console.log(resp);
    //    if (resp.status === 'success') {
    //      this.data_impuestos_sobre_nomina_detalle = resp.reem_det;
    //      this.impuestos_sobre_nomina_info_view = true;
    //    } else {
    //      this.mostrarNotificacion(resp.message, 'warning');
    //    }
    //    this.isLoading = false;
    //  },
    //  error: () => this.isLoading = false
    //});
  }

  private ver_detalle_aportaciones_de_seguridad_social() {
    this.aportaciones_de_seguridad_social_info_view = false;
    //this.reem_serv.op_reembolso_detalle(this.factura_token).subscribe({
    //  next: (resp) => {
    //    console.log(resp);
    //    if (resp.status === 'success') {
    //      this.data_aportaciones_de_seguridad_social_detalle = resp.reem_det;
    //      this.aportaciones_de_seguridad_social_info_view = true;
    //    } else {
    //      this.mostrarNotificacion(resp.message, 'warning');
    //    }
    //    this.isLoading = false;
    //  },
    //  error: () => this.isLoading = false
    //});
  }

  private ver_detalle_declaraciones_impuestos_federales() {
    this.declaraciones_impuestos_federales_info_view = false;
    //this.reem_serv.op_reembolso_detalle(this.factura_token).subscribe({
    //  next: (resp) => {
    //    console.log(resp);
    //    if (resp.status === 'success') {
    //      this.data_declaraciones_impuestos_federales_detalle = resp.reem_det;
    //      this.declaraciones_impuestos_federales_info_view = true;
    //    } else {
    //      this.mostrarNotificacion(resp.message, 'warning');
    //    }
    //    this.isLoading = false;
    //  },
    //  error: () => this.isLoading = false
    //});
  }

  private mostrarNotificacion(msg: string, icon: any = 'success') {
    Swal.fire({
      icon,
      title: this.translate.instant(msg),
      position: 'top-end',
      showConfirmButton: false,
      timer: 3000
    });
  }
  
  verDocumentos(data: any) {
    this.solicitudSeleccionadaDocs = this.solicitudSeleccionadaDocs === data ? null : data;
  }

  viewDocumento(token_reem: any, token_solicitud_reem: any, event: any) {
    const conf_finanzas = this.sessionContext.empresa_data?.conf_finanzas;
    const fnzs_perm_ver_docs = conf_finanzas.reduce((item: any) => item.bool_fnzs_perm_ver_docs);
    if (fnzs_perm_ver_docs) {
      for (let a = 0; a < this.data_reembolso_detalle.length; a++) {
        const row = this.data_reembolso_detalle[a];
        if (row["token_reem"] == token_reem) {
          for (let b = 0; b < row["solicitudes_general"].length; b++) {
            const soli = row["solicitudes_general"][b];
            if (soli["token_solicitud_reem"] == token_solicitud_reem) {
              for (let c = 0; c < soli["anexos"].length; c++) {
                const doc = soli["anexos"][c];
                if (doc["token_docs"] == event.value) {
                  console.log(doc["ext_doc"])
                  this.html_type_documento = doc["ext_doc"];
                  if (doc["ext_doc"] == "pdf" || doc["ext_doc"] == "jpg" || doc["ext_doc"] == "png") {
                    this.html_view_documento = this.sanitizer.bypassSecurityTrustHtml(doc["html"]);
                  } else if (doc["ext_doc"] == "xml") {
                    this.code_xml = xmlFormat(doc["html"]);
                    //this.captureScreen();
                  }
                }
              }
            }
          }
        }
      }
    } else {
      this.alertaViewDocs();
    }
  }

  alertaViewDocs() {
    Swal.fire({
      timer: 3000,
      position: "center",
      icon: "info",
      title: this.translate.instant("perm_vdfiles"),
      text: this.translate.instant("perm_denied"),
      confirmButtonColor: '#388E3C',
      confirmButtonText: this.translate.instant("perm_solicita"),
      showCancelButton: true,
      cancelButtonText: this.translate.instant("swal_cancel"),
      cancelButtonColor: '#D32F2F',
    }).then((result) => {
      if (result.isConfirmed) {
        const empresaToken = this.sessionContext.empresa_data?.empresa_token;
        this.userServ.user_solicitar_permiso_ver_docs(empresaToken, this.identidad.user_token, "vhum").subscribe(
          response => {
            let translate_response = this.translate.instant(response.message);
            if (response.status == "success") {
              setTimeout(function () {
                Swal.fire({
                  position: "center",
                  icon: "success",
                  title: translate_response,
                  showConfirmButton: false,
                  timer: 3000
                })
              }, 1000);
            }
            if (response.status == "error") {
              Swal.fire({
                position: "top-end",
                icon: "warning",
                title: translate_response,
                showConfirmButton: false,
                timer: 3000
              })
            }
          }, error => { console.log(error); }
        );
      }
    })
  }
}
