import { ChangeDetectorRef, Component, Input, OnChanges, SimpleChanges } from '@angular/core';
import { TranslateService } from '@ngx-translate/core';
import { ComprasServService } from '../../../../../../servicios/modulo_ssic_egresos/compras-serv.service';
import { SentinelArkManager } from '../../../../../../servicios/shared/security/sentinel-ark-manager';
import Swal from 'sweetalert2';

@Component({
  selector: 'fnzs_op_detalle_factura_venta',
  standalone: false,
  templateUrl: './op-info-fact-venta.html',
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
    './op-info-fact-venta.css',
  ]
})
export class OpDetalleFactVenta implements OnChanges{
  public identidad: any;
  @Input() factura_token: string = '';

  public isLoading: boolean = false;
  data_venta_detalle:any = [];
  public venta_info_view: boolean = false;

  constructor(
    private translate: TranslateService,
    private buyServ: ComprasServService,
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
        this.venta_info_view = false;
        this.buyServ.detalleComprasAutorizadas(this.factura_token).subscribe({
          next: (resp) => {
            if (resp.status === 'success') {
              //console.log(resp.compras);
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
