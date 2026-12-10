import { ChangeDetectorRef, Component, Input, OnChanges, SimpleChanges } from '@angular/core';
import { DeclaracionesService } from '../../../../../../servicios/ssic/declaraciones-service';
import { TranslateService } from '@ngx-translate/core';
import { SentinelArkManager } from '../../../../../../servicios/sentinel-ark-manager';
import Swal from 'sweetalert2';
import { SessionContextService } from '../../../../../../servicios/session-context';
import { DomSanitizer } from '@angular/platform-browser';
import numeral from 'numeral';
import { declaracionesModelo } from '../../../../../../modelos/declaraciones/declaracionesModelo';

@Component({
  selector: 'fnzs_op_detalle_factura_impfed',
  standalone: false,
  templateUrl: './op-info-fact-impfed.html',
  styleUrls: [
    '../../../../../../styles/listas_ps.css',
    '../../../../../../styles/datatable.css',
    '../../../../../../styles/tabs.css',
    '../../../../../../styles/input_group.css',
    '../../../../../../styles/buttons.css',
    '../../../../../../styles/modals.css',
    '../../../../../../styles/cabecera.css',
    '../../../../../../styles/clientes.css',
    '../../../../../../styles/collapsible.css',
    '../../../../../../styles/encabezados.css',
    '../../../../../../styles/buscador.css',
    '../../../../../../styles/radioButtons.css',
    '../../../../../../styles/paginador.css',
    '../../../../../../styles/breadcrumb.css',
    '../../../../../../styles/dropdown.css',
    '../../../../../../styles/canvas.css',
    '../../../../../../styles/loading.css',
    '../../../../../../styles/navegador.css',
    '../../../../../../styles/listas_ps.css',
    '../../../../../../styles/landing.css',
    '../../../../../../styles/colores.css',
    '../../../../../../styles/field_header.css',
    '../../../../../../styles/switches.css',
    '../../../finanzas.css',
    './op-info-fact-impfed.css',
  ]
})
export class OpDetalleFactImpFed implements OnChanges{
  public identidad: any;
  public modelDeclaraciones: declaracionesModelo;
  @Input() factura_token: string = '';

  public isLoading: boolean = false;
  data_declaraciones_impuestos_federales_detalle: any = [];  
  public declaraciones_impuestos_federales_info_view: boolean = false;
  public decfed_detalle_folio:string = "";

  constructor(
    private decla_serv:DeclaracionesService,
    private translate: TranslateService,
    private sanitizer: DomSanitizer,
    private sessionContext: SessionContextService,
    private sentinela: SentinelArkManager,
    private cdRef: ChangeDetectorRef
  ) {
    this.identidad = this.sentinela.getIdentifUsuario();
    this.modelDeclaraciones = new declaracionesModelo('','','','','','','','','','0','','','MXN',2,[],[],'',[]);
  }

  ngOnInit(): void {
  }

  ngOnChanges(changes: SimpleChanges): void {
    const cambioFactura = changes['factura_token'];
    if (cambioFactura) {
      if (this.factura_token) {
        this.modelDeclaraciones = new declaracionesModelo('','','','','','','','','','0','','','MXN',2,[],[],'',[]);
        this.data_declaraciones_impuestos_federales_detalle = [];
        this.decfed_detalle_folio = "";
        this.decla_serv.detalleDeclaracionImpFed(this.factura_token).subscribe({
          next: (resp) => {
            //console.log(resp);
            if (resp.status == 'success') {    
              this.data_declaraciones_impuestos_federales_detalle = resp.declaracion;
              this.data_declaraciones_impuestos_federales_detalle.forEach((dec_row:any) => {
                this.decfed_detalle_folio = dec_row.declaracion_folio;
                this.modelDeclaraciones.fecha_contabilizacion = dec_row.declaracion_fecha_contabilizacion;
                this.modelDeclaraciones.tipo_declaracion = dec_row.declaracion_tipo;
                this.modelDeclaraciones.periodicidad = dec_row.declaracion_periodicidad;
                this.modelDeclaraciones.ejercicio = dec_row.declaracion_ejercicio;
                this.modelDeclaraciones.periodo_inicio = dec_row.declaracion_periodo_inicio;
                this.modelDeclaraciones.periodo_fin = dec_row.declaracion_periodo_fin;
                this.modelDeclaraciones.fecha_presentacion = dec_row.declaracion_fecha_presentacion;
                this.modelDeclaraciones.medio_presentacion = dec_row.declaracion_medio_presentacion;
                this.modelDeclaraciones.fecha_vencimiento = dec_row.declaracion_fecha_vencimiento;
                this.modelDeclaraciones.version = dec_row.declaracion_version;
                this.modelDeclaraciones.numero_operacion = dec_row.declaracion_numero_operacion;
                this.modelDeclaraciones.linea_de_captura = dec_row.declaracion_linea_de_captura;
                this.modelDeclaraciones.declaraciones_lista_registrada = dec_row.desglose_dec;
                this.modelDeclaraciones.observaciones = dec_row.declaracion_observaciones;
                this.modelDeclaraciones.anexos_registrados = dec_row.decAnexos;
                
              });

              this.declaraciones_impuestos_federales_info_view = true;
            } else {
              this.mostrarNotificacion(resp.message, 'warning');
            }
            this.isLoading = false;
          },
          error: () => this.isLoading = false
        });
      }
    }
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

  /* ================= CALCULOS ================= */
  get calculo_registrado_importe_a_favor() {
    const importe_a_favor = this.modelDeclaraciones.declaraciones_lista_registrada.reduce((desp: any, item: any) => desp + Number(item.importe_a_favor || 0), 0);
    return this.formatNumber(importe_a_favor);
  }

  get calculo_registrado_total_a_cargo() {
    const total_a_cargo = this.modelDeclaraciones.declaraciones_lista_registrada.reduce((desp: any, item: any) => desp + Number(item.a_cargo || 0), 0);
    return this.formatNumber(total_a_cargo);
  }

  get calculo_registrado_total_actualizaciones() {
    const total_actualizaciones = this.modelDeclaraciones.declaraciones_lista_registrada.reduce((desp: any, item: any) => desp + Number(item.actualizaciones || 0), 0);
    return this.formatNumber(total_actualizaciones);
  }

  get calculo_registrado_total_recargos() {
    const total_recargos = this.modelDeclaraciones.declaraciones_lista_registrada.reduce((desp: any, item: any) => desp + Number(item.recargos || 0), 0);
    return this.formatNumber(total_recargos);
  }

  get calculo_registrado_total_otros_cargos() {
    const total_otros_cargos = this.modelDeclaraciones.declaraciones_lista_registrada.reduce((desp: any, item: any) => desp + Number(item.otros_cargos || 0), 0);
    return this.formatNumber(total_otros_cargos);
  }

  get calculo_registrado_total_otros_abonos() {
    const total_otros_abonos = this.modelDeclaraciones.declaraciones_lista_registrada.reduce((desp: any, item: any) => desp + Number(item.otros_abonos || 0), 0);
    return this.formatNumber(total_otros_abonos);
  }

  get calculo_registrado_total_cantidad_a_pagar() {
    const total_cantidad_a_pagar = this.modelDeclaraciones.declaraciones_lista_registrada.reduce((desp: any, item: any) => desp + Number(item.cantidad_a_pagar || 0), 0);
    return this.formatNumber(total_cantidad_a_pagar);
  }

  formatNumber(v: number | undefined): string {
    const n = Number(v || 0);
    return new Intl.NumberFormat('es-MX', { minimumFractionDigits: 2, maximumFractionDigits: 2 }).format(n);
  }

  roundToCents(n: number): number {
    //console.log(n);
    return Math.round((n + Number.EPSILON) * 100) / 100;
  }
}
