import { ChangeDetectorRef, Component, Input, OnChanges, SimpleChanges } from '@angular/core';
import { TranslateService } from '@ngx-translate/core';
import { SentinelArkManager } from '../../../../../../servicios/sentinel-ark-manager';
import Swal from 'sweetalert2';
import { DomSanitizer } from '@angular/platform-browser';
import { NominaService } from '../../../../../../servicios/ssic/nomina-service';
import numeral from 'numeral';

@Component({
  selector: 'fnzs_op_detalle_factura_isn',
  standalone: false,
  templateUrl: './op-info-fact-isn.html',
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
    './op-info-fact-isn.css',
  ]
})
export class OpDetalleFactISN implements OnChanges{
  public identidad: any;
  @Input() factura_token: string = '';

  public isLoading: boolean = false;
  data_impuestos_sobre_nomina_detalle: any = [];  
  public impuestos_sobre_nomina_info_view: boolean = false;

  constructor(
    private nominaServ: NominaService,
    private translate: TranslateService,
    private sanitizer: DomSanitizer,
    private sentinela: SentinelArkManager,
    private cdRef: ChangeDetectorRef
  ) {
    this.identidad = this.sentinela.getIdentifUsuario();
  }

  ngOnInit(): void {
  }

  ngOnChanges(changes: SimpleChanges): void {
    const cambioFactura = changes['factura_token'];
    if (cambioFactura) {      
      if (this.factura_token) {
        //console.log(this.factura_token);
        this.impuestos_sobre_nomina_info_view = false;
        this.nominaServ.desglose_impuesto_sobre_nomina(this.factura_token).subscribe({
          next: (resp) => {
            //console.log(resp);
            if (resp.status === 'success') {
              this.data_impuestos_sobre_nomina_detalle = resp.isn_desglose;
              //console.log(this.data_impuestos_sobre_nomina_detalle);
              this.impuestos_sobre_nomina_info_view = true;
              /*this.data_impuestos_sobre_nomina_detalle.forEach((isn: any) => {
                //this.modelNominaImp.fecha_contabilizacion = isn.nomi_imp_fecha_contabilizacion_edit;
                this.modelNominaImp.fecha_presentacion = isn.nomi_imp_fecha_presentacion_edit;
                this.modelNominaImp.fecha_vencimiento = isn.nomi_imp_fecha_vencimiento_edit;
    
                this.modelNominaImp.estado = isn.nomi_imp_estado_token;
                this.modelNominaImp.estado_entidad = isn.nomi_imp_estado_entidad;
                this.isnForm.patchValue({ estado: isn.nomi_imp_estado_entidad });
    
                this.modelNominaImp.ejercicio = isn.nomi_imp_ejercicio_simple;
                this.isnForm.patchValue({ ejercicio: isn.nomi_imp_ejercicio_simple });
                this.min_ejercicio = new Date(parseInt(this.modelNominaImp.ejercicio), 0, 1);
                this.max_ejercicio = new Date(parseInt(this.modelNominaImp.ejercicio), 11, 31);
    
                this.modelNominaImp.periodo_inicio = isn.nomi_imp_periodo_inicio_edit;
                this.modelNominaImp.periodo_fin = isn.nomi_imp_periodo_fin_edit;
    
                const [y, m, d] = isn.nomi_imp_periodo_inicio_edit.split('-').map(Number);
                const mes_periodo_inicio = new Date(y, m - 1, d);
                //console.log(isn.nomi_imp_periodo_inicio_edit + " " + mes_periodo_inicio);
                const mes_periodo_fin = new Date(isn.nomi_imp_periodo_fin_edit);
                mes_periodo_fin.setDate(new Date(mes_periodo_fin.getFullYear(), mes_periodo_fin.getMonth() + 1, 0).getDate());
                //console.log(mes_periodo_fin);
                this.isnForm.patchValue({ periodo: [mes_periodo_inicio, mes_periodo_fin] });
    
                this.modelNominaImp.tipo_declaracion = isn.nomi_imp_tipo_declaracion;
                this.isnForm.patchValue({ tipo_declaracion: isn.nomi_imp_tipo_declaracion });
    
                this.modelNominaImp.total_remuneraciones_erogadas = isn.nomi_imp_total_remuneraciones_erogadas;
                this.modelNominaImp.porcent_sobre_total_remuneraciones_erogadas = isn.nomi_imp_porcent_sobre_total_remuneraciones_erogadas;
                this.modelNominaImp.complementarias_impuesto_a_cargo = isn.nomi_imp_complementarias_impuesto_a_cargo;
                this.modelNominaImp.complementarias_saldo_a_favor = isn.nomi_imp_complementarias_saldo_a_favor;
                this.modelNominaImp.impuesto_actualizado = isn.nomi_imp_impuesto_actualizado;
                this.modelNominaImp.impuesto_descuento = isn.nomi_imp_impuesto_descuento;
                this.modelNominaImp.impuesto_recargos = isn.nomi_imp_impuesto_recargos;
                this.modelNominaImp.impuesto_recargos_condonados = isn.nomi_imp_impuesto_recargos_condonados;
                this.modelNominaImp.subsi_n_resolu_impuesto_pagar = isn.nomi_imp_subsi_n_resolu_impuesto_pagar;
                this.modelNominaImp.subsi_n_resolu_recargos = isn.nomi_imp_subsi_n_resolu_recargos;
                this.modelNominaImp.compensa_n_resolucion = isn.nomi_imp_compensa_n_resolucion;
                this.modelNominaImp.compensa_n_resolu_recargos = isn.nomi_imp_compensa_n_resolu_recargos;
                this.modelNominaImp.impuesto_total_a_pagar = isn.nomi_imp_impuesto_total_a_pagar;
                this.modelNominaImp.impuesto_saldo_a_favor = isn.nomi_imp_impuesto_saldo_a_favor;
                this.modelNominaImp.observaciones = isn.observaciones;
              });*/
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
}
