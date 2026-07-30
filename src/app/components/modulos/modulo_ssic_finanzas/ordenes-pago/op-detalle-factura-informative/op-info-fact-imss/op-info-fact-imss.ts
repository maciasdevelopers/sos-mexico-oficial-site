import { ChangeDetectorRef, Component, Input, OnChanges, SimpleChanges } from '@angular/core';
import { SSICReembolsosService } from '../../../../../../servicios/ssic/ssic_reembolsos.service';
import { TranslateService } from '@ngx-translate/core';
import { ComprasServService } from '../../../../../../servicios/ssic/compras-serv.service';
import { SentinelArkManager } from '../../../../../../servicios/sentinel-ark-manager';
import Swal from 'sweetalert2';
import { SessionContextService } from '../../../../../../servicios/session-context';
import { DomSanitizer } from '@angular/platform-browser';
import xmlFormat from 'xml-formatter';
import { UsuariosService } from '../../../../../../servicios/serv_user.service';
import { NominaService } from '../../../../../../servicios/ssic/nomina-service';
import { nominaTotalesModelo } from '../../../../../../modelos/nominas/nominaTotalesModelo';
import numeral from 'numeral';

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
    '../../../../../../styles/explain.css',
    '../../../../../../styles/switches.css',
    '../../../finanzas.css',
    './op-info-fact-imss.css',
  ]
})
export class OpDetalleFactIMSS implements OnChanges{
  public identidad: any;
  @Input() factura_token: string = '';
  @Input() factura_typo: string = '';

  public isLoading: boolean = false;
  data_aportaciones_de_seguridad_social_detalle: any = [];  
  public aportaciones_de_seguridad_social_info_view: boolean = false;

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
  }

  ngOnInit(): void {
  }

  ngOnChanges(changes: SimpleChanges): void {
    const { factura_token, factura_typo } = changes;
    if (this.factura_token && this.factura_typo && (factura_token || factura_typo)) {
      console.log(this.factura_typo);
      this.ver_detalle_aportaciones_de_seguridad_social();
    }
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
