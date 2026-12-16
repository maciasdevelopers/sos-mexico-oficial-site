import { ChangeDetectorRef, Component, Input, OnChanges, SimpleChanges } from '@angular/core';
import { SSICReembolsosService } from '../../../../../../servicios/modulo_ssic_compras_reembolsos/ssic_reembolsos.service';
import { TranslateService } from '@ngx-translate/core';
import { ComprasServService } from '../../../../../../servicios/modulo_ssic_egresos/compras-serv.service';
import { SentinelArkManager } from '../../../../../../servicios/shared/security/sentinel-ark-manager';
import Swal from 'sweetalert2';
import { SessionContextService } from '../../../../../../servicios/shared/security/session-context';
import { DomSanitizer } from '@angular/platform-browser';
import xmlFormat from 'xml-formatter';
import { UsuariosService } from '../../../../../../servicios/modulo_configuracion_general/usuarios/permisos/serv_user.service';
import { NominaService } from '../../../../../../servicios/modulo_ssic_vhumano/nomina-service';
import { nominaTotalesModelo } from '../../../../../../modelos/nominas/nominaTotalesModelo';
import numeral from 'numeral';

@Component({
  selector: 'fnzs_op_detalle_factura_compra',
  standalone: false,
  templateUrl: './op-info-fact-compra.html',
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
    './op-info-fact-compra.css',
  ]
})
export class OpDetalleFactCompra implements OnChanges{
  public identidad: any;
  @Input() factura_token: string = '';
  //@Input() factura_typo: string = '';

  public isLoading: boolean = false;
  data_compra_detalle:any = [];
  public compra_info_view: boolean = false;

  constructor(
    private reem_serv: SSICReembolsosService,
    private nominaServ: NominaService,
    private translate: TranslateService,
    private buyServ: ComprasServService,
    private sanitizer: DomSanitizer,
    protected readonly sessionContext: SessionContextService,
    private userServ: UsuariosService,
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
        this.compra_info_view = false;
        //console.log(this.factura_token);
        this.buyServ.detalleComprasAutorizadas(this.factura_token).subscribe({
          next: (resp) => {
            //console.log(resp);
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
