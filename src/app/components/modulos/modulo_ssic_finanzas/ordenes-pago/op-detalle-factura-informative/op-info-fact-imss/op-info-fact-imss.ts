import { ChangeDetectorRef, Component, Input, OnChanges, SimpleChanges } from '@angular/core';
import { TranslateService } from '@ngx-translate/core';
import { SentinelArkManager } from '../../../../../../servicios/sentinel-ark-manager';
import Swal from 'sweetalert2';
import { DomSanitizer } from '@angular/platform-browser';
import { UsuariosService } from '../../../../../../servicios/soporte/usuarios/serv_user.service';
import { ImssService } from '../../../../../../servicios/ssic/imss-service';
import { aportacionesIMSSModelo } from '../../../../../../modelos/aportacionesIMSSModelo';

interface Row {
  type: 'section' | 'label' | 'label_aport' | 'input' | 'subtotal';
  label: string;
  patronal?: null | number;
  obrera?: null | number;
  total?: null | number;
}

@Component({
  selector: 'fnzs_op_detalle_factura_imss',
  standalone: false,
  templateUrl: './op-info-fact-imss.html',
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
    './op-info-fact-imss.css',
  ]
})
export class OpDetalleFactIMSS implements OnChanges{
  public identidad: any;
  public modelIMSSAport: aportacionesIMSSModelo;
  @Input() factura_token: string = '';

  public isLoading: boolean = false;
  data_aportaciones_de_seguridad_social_detalle: any = [];  
  public aportaciones_de_seguridad_social_info_view: boolean = false;
  desglose_total_cuotas: Row[] = [];
  totales = { patronal: 0, obrera: 0, total: 0 };

  constructor(
    private imssServ:ImssService,
    private translate: TranslateService,
    private sanitizer: DomSanitizer,
    private userServ: UsuariosService,
    private sentinela: SentinelArkManager,
    private cdRef: ChangeDetectorRef
  ) {
    this.identidad = this.sentinela.getIdentifUsuario();
    this.modelIMSSAport = new aportacionesIMSSModelo('','','','','','','','','','','','','','0','0','0','0','');
  }

  ngOnInit(): void {
  }

  ngOnChanges(changes: SimpleChanges): void {
    const cambioFactura = changes['factura_token'];
    if (cambioFactura) {
      if (this.factura_token) {
        //console.log(this.factura_token);
        this.aportaciones_de_seguridad_social_info_view = false;
        this.imssServ.desglose_aportacion_seg_social(this.factura_token).subscribe({
          next: (resp) => {
            //console.log(resp);
            if (resp.status === 'success') {
              this.data_aportaciones_de_seguridad_social_detalle = resp.aportaciones;
              //console.log(this.data_aportaciones_de_seguridad_social_detalle);
              this.aportaciones_de_seguridad_social_info_view = true;
              this.data_aportaciones_de_seguridad_social_detalle.forEach((imss:any) => {
                //this.desglose_total_cuotas = imss.cuotasDesglose;
                
                this.desglose_total_cuotas = imss.cuotasDesglose.map((r:any) => ({
                  ...r,
                  patronal: r.patronal ?? 0,
                  obrera: r.obrera ?? 0,
                  total: r.total ?? 0
                }));
    
                //this.desgloseFA.clear();
                //this.desglose_total_cuotas.forEach(des_row => {
                //  this.desgloseFA.push(this.crearFila(des_row));
                //});
                this.recalcularTodo();
              });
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

  // recalcula subtotales y totales globales
  recalcularTodo() {
    // lógica de ejemplo: recalcular subtotales para cada fila tipo 'subtotal' sumando las filas input entre subtotales.
    let globalP = 0, globalO = 0, globalT = 0;
    let localP = 0, localO = 0, localT = 0;

    for (let i = 0; i < this.desglose_total_cuotas.length; i++) {
      const r = this.desglose_total_cuotas[i];

      if (r.type === 'input') {
        localP += Number(r.patronal || 0);
        localO += Number(r.obrera || 0);
        localT += Number(r.total || 0);
      } else if (r.type === 'subtotal') {
        // asigna el subtotal calculado
        r.patronal = this.roundToCents(localP);
        r.obrera = this.roundToCents(localO);
        r.total = this.roundToCents(localT);

        // acumula al global
        globalP += localP;
        globalO += localO;
        globalT += localT;

        // reset local
        localP = 0; localO = 0; localT = 0;
      }
      // si es sección o label, nada; seguimos acumulando inputs hasta encontrar subtotal
    }

    // si hay inputs al final sin subtotal, los agregamos igual
    globalP += localP;
    globalO += localO;
    globalT += localT;

    this.totales.patronal = this.roundToCents(globalP);
    this.totales.obrera = this.roundToCents(globalO);
    this.totales.total = this.roundToCents(globalT);
  }

  // util: formatea número (usa Intl)
  formatNumber(v: number | undefined): string {
    const n = Number(v || 0);
    return new Intl.NumberFormat('es-MX', { minimumFractionDigits: 2, maximumFractionDigits: 2 }).format(n);
  }

  // util: parsea valor de p-inputNumber (puede venir como number)
  parseNumber(v: any): number {
    if (v === null || v === undefined || v === '') return 0;
    const n = Number(v);
    return isNaN(n) ? 0 : n;
  }

  roundToCents(n: number): number {
    return Math.round((n + Number.EPSILON) * 100) / 100;
  }
}
