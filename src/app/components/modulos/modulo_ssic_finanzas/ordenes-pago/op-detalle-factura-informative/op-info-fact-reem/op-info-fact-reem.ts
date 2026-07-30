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
  selector: 'fnzs_op_detalle_factura_reembolso',
  standalone: false,
  templateUrl: './op-info-fact-reem.html',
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
    './op-info-fact-reem.css',
  ]
})
export class OpDetalleFactReembolso implements OnChanges{
  public identidad: any;
  @Input() factura_token: string = '';
  @Input() factura_typo: string = '';

  public isLoading: boolean = false;
  data_reembolso_detalle: any = [];
  public reembolso_info_view: boolean = false;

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
  }

  ngOnInit(): void {
  }

  ngOnChanges(changes: SimpleChanges): void {
    const { factura_token, factura_typo } = changes;
    if (this.factura_token && this.factura_typo && (factura_token || factura_typo)) {
      console.log(this.factura_typo);
      this.ver_detalle_reembolso();
    }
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
