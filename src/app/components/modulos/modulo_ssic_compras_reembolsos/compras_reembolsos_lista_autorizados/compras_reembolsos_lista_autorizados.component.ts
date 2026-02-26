import { Component, OnInit, ElementRef, Renderer2, ViewChild, ViewEncapsulation, Input, OnDestroy } from "@angular/core";
import { SSICReembolsosService } from "../../../../servicios/ssic/ssic_reembolsos.service";
import { ValidatorServService } from '../../../../servicios/validator-serv.service';
import { FormaPagoService } from "../../../../servicios/ssic/forma-pago.service";
import { MetodoPagoServService } from '../../../../servicios/ssic/metodo-pago-serv.service';
import { TranslateService } from '@ngx-translate/core';
import Swal from "sweetalert2";
import '../../../../../assets/js/zxcvbn.js';
import { SentinelArkManager } from '../../../../servicios/sentinel-ark-manager';
import { ComunicacionInternaService } from "../../../../servicios/comunicacion-interna.service.js";
import { Usuarios } from "../../../../modelos/Usuarios.js";
import { InterfPagoForma } from "../../../../interfaces/interf-pago-forma.js";
import { InterfMetodoPago } from "../../../../interfaces/interf-metodo-pago.js";
import { ProveedoresService } from "../../../../servicios/proveedores.service.js";
import { ImpuestosServService } from "../../../../servicios/ssic/impuestos-serv.service.js";
import { UsuariosService } from "../../../../servicios/serv_user.service";
import { SessionContextService } from "../../../../servicios/session-context";

@Component({
  selector: 'app_compras_egr_reembolsos_lista_autorizados',
  templateUrl: './compras_reembolsos_lista_autorizados.component.html',
  standalone: false,
  styleUrls: [
    '../../../../styles/listas_ps.css',
    '../../../../styles/datatable.css',
    '../../../../styles/tabs.css',
    '../../../../styles/input_group.css',
    '../../../../styles/buttons.css',
    '../../../../styles/footer.css',
    '../../../../styles/modals.css',
    '../../../../styles/clientes.css',
    '../../../../styles/collapsible.css',
    '../../../../styles/row.css',
    '../../../../styles/encabezados.css',
    '../../../../styles/cabecera.css',
    '../../../../styles/buscador.css',
    '../../../../styles/radioButtons.css',
    '../../../../styles/paginador.css',
    '../../../../styles/loading.css',
    '../../../../styles/navegador.css',
    '../../../../styles/listas_ps.css',
    '../../../../styles/landing.css',
    '../../../../styles/colores.css',
    '../../../../styles/totales.css',
    '../../../../styles/explain.css',
    '../../modulo_ssic_egresos/egresos.css',
    './compras_reembolsos_lista_autorizados.component.css',
  ]
})
export class EgresosReembolsosAutorizadosComponent implements OnInit {
  public usuario: Usuarios;
  public identidad: any;

  searchReem: any;
  pageReem: number = 1;
  public tokenReembolso: string = "";

  reem_auth_search: any = [];

  reembolsos_list_auth_vista: string = "por_folio";
  reembolsos_list_autorizados_por_id: any = [];
  expandedRowsReembolsosAuthReem: { [s: string]: boolean } = {};
  reembolsos_list_autorizados_by_reembolso: any = [];
  expandedRowsReembolsosAuthComi: { [s: string]: boolean } = {};
  reembolsos_list_autorizados_by_comision: any = [];
  expandedRowsReembolsosAuthPRV: { [s: string]: boolean } = {};
  reembolsos_list_autorizados_by_proveedor: any = [];
  reembolsos_list_autorizados_no_vinc_compras: any = [];
  reembolsos_list_autorizados_vinc_compras: any = [];
  optionTool = { "placement": "top", "showDelay": "500" };

  public min_date: string = "";
  public max_date: string = "";

  arraYFormaPago: InterfPagoForma[] = [];
  arraYMetodoPago: InterfMetodoPago[] = [];

  public eegr_privilegio_consulta: boolean = false;
  public eegr_privilegio_crear: boolean = false;
  public eegr_privilegio_editar: boolean = false;
  public eegr_privilegio_elimina: boolean = false;
  public eegr_privilegio_ver_docs: boolean = false;

  reem_soli_compras_vincular: any = [];

  public modalPrincipalVisible: boolean = false;
  public modalSecundarioVisible: boolean = false;

  constructor(
    public reem_serv: SSICReembolsosService,
    public _fpago: FormaPagoService,
    public _metPago: MetodoPagoServService,
    public _provServ: ProveedoresService,
    private validator: ValidatorServService,
    private translate: TranslateService,
    private relInterna: ComunicacionInternaService,
    public _catImp: ImpuestosServService,
    private sessionContext: SessionContextService,
    private userServ: UsuariosService,
    private sentinela: SentinelArkManager
  ) {
    this.identidad = this.sentinela.getIdentifUsuario();
    this.usuario = new Usuarios(1, "", "", "", "", "", "", "", 1, 1, "", "", "", "");
  }

  ngOnInit(): void {
    this.getRespuestaReembolsosTerminados();
    this.ver_permisos_para_egresos();
    this.reembolsos_lista_terminados();
    this.reem_auth_search = ['folio_reem', 'folio_solicitud', 'comision_folio', 'comision_proyecto', 'nombreEmiPers', 'company', 'fecha_gasto_html', 'ticket_gasto', 'pagado_a',
      'prov_folio', 'prov_name', 'prov_nombre_comercial', 'prov_rfc', 'fpago_clave', 'fpago_forma', 'moneda_code', 'importe_requ_info_entr_format', 'tipo_cambio_soli_format',
      'importe_requ_info_sali_format', 'observaciones', 'token_solicitud_reem', 'terminado', 'autorizacion_vh', 'fecha_registro_auth_vh', 'max_auth_egr', 'fecha_registro_auth_egr',
      'hora_registro_auth_egr'];
  }

  getRespuestaReembolsosTerminados() {
    this.relInterna.mensajeEgresosReembolsoAutorizado$.subscribe(
      (mensaje: any) => {
        if (mensaje == "reembolso_autorizado") {
          this.reembolsos_lista_terminados();
        }
      }
    );
  }

  ver_permisos_para_egresos() {
    console.log(this.identidad);
    const permiso_ver_docs = this.sessionContext.privilegio_ver_docs;
    console.log(permiso_ver_docs);
    const conf_egresos = this.sessionContext.empresa_data?.conf_egresos;
    conf_egresos.forEach((eegr: any) => {
      this.eegr_privilegio_ver_docs = permiso_ver_docs && eegr.bool_eegr_perm_ver_docs ? true : false;
    });
  }

  reembolsos_lista_terminados() {
    this.reem_serv.list_reembolsos_egr_concluidos().subscribe(
      response => {
        console.log(response);
        if (response.status == 'success') {
          this.reembolsos_list_autorizados_por_id = response.reem_lista_autorizados_by_id;
          this.reembolsos_list_autorizados_by_reembolso = response.reem_lista_autorizados_by_reembolso;
          this.reembolsos_list_autorizados_by_comision = response.reem_lista_autorizados_by_comision;
          this.reembolsos_list_autorizados_by_proveedor = response.reem_lista_autorizados_by_proveedor;
          this.reembolsos_list_autorizados_no_vinc_compras = response.reem_lista_autorizados_no_vinc_compras;
          this.reembolsos_list_autorizados_vinc_compras = response.reem_lista_autorizados_vinc_compras;
        }
      },
      error => {
        console.log(error);
      }
    );
  }

  //reembolsos
  get reembolsos_conteo_auth_egr(): Boolean {
    const total = this.reembolsos_list_autorizados_por_id.length;
    const autorizados = this.reembolsos_list_autorizados_por_id.filter((row: any) => row.autorizacion_egr === true).length;
    return autorizados == total;
  }

  verDocumentosAdjuntos(token_solicitud_reem: any) {
    const soli_cfdi = this.reembolsos_list_autorizados_por_id.find((row: any) => row.token_solicitud_reem === token_solicitud_reem);
    soli_cfdi.viewModalDocumentosAdjuntos = true;
  }

  verHistorial(token_solicitud_reem: any) {
    const soli_cfdi = this.reembolsos_list_autorizados_por_id.find((row: any) => row.token_solicitud_reem === token_solicitud_reem);
    soli_cfdi.viewModalListadoDeAutorizaciones = true;
  }

  alertaViewDocs() {
    Swal.fire({
      timer: 3000,
      position: "top-end",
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
        this.userServ.user_solicitar_permiso_ver_docs(empresaToken, this.identidad.user_token, "eegr").subscribe(
          response => {
            let translate_response = this.translate.instant(response.message);
            if (response.status == "success") {
              setTimeout(function () {
                Swal.fire({
                  position: "top-end",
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

  viewDocumentoBrowser(url_doc: any) {
    this.eegr_privilegio_ver_docs ? window.open(url_doc, '_blank') : this.alertaViewDocs();
  }

  disabled_btn_auth_simple(token_solicitud_reem: any) {
    //console.log(token_solicitud_reem);
    const reem_soli = this.reembolsos_list_autorizados_por_id.find((reem: any) => reem.token_solicitud_reem === token_solicitud_reem);
    const condicion = reem_soli.terminado || reem_soli.autorizacion_vh == 'D' || reem_soli.max_auth_egr || reem_soli.autorizacion_egr;
    return condicion;
  }

  disabled_btn_cancelar_reembolso_simple(token_solicitud_reem: any) {
    const reem_soli = this.reembolsos_list_autorizados_por_id.find((reem: any) => reem.token_solicitud_reem === token_solicitud_reem);
    const condicion = reem_soli.terminado || reem_soli.autorizacion_vh == 'D' || !reem_soli.max_auth_egr || !reem_soli.autorizacion_egr || reem_soli.compras_vinculadas.length > 0;
    return condicion;
  }

  disabled_btn_auth_crea_compra(token_solicitud_reem: any) {
    const reem_soli = this.reembolsos_list_autorizados_por_id.find((reem: any) => reem.token_solicitud_reem === token_solicitud_reem);
    const condicion = !reem_soli.terminado && !reem_soli.max_auth_egr && reem_soli.autorizacion_vh != 'D' && reem_soli.comments_auth_egr_write != '' && !reem_soli.autorizacion_egr && reem_soli.xmlFacturaContent.length > 0;
    return condicion;
  }

  authorizarReemForCompra(token_reem: any) {
    Swal.fire({
      title: this.translate.instant("swal_attenc"),
      text: this.translate.instant("swal_update"),
      icon: 'warning',
      confirmButtonColor: '#388E3C',
      confirmButtonText: this.translate.instant("swal_yes_update"),
      showCancelButton: true,
      cancelButtonText: this.translate.instant("swal_cancel"),
      cancelButtonColor: '#D32F2F',
    }).then((result) => {
      if (result.isConfirmed) {
        this.reem_serv.reembolso_egr_genera_op_compras(this.tokenReembolso).subscribe(
          response => {
            if (response.status == 'success') {
              let translate_response = this.translate.instant(response.message);
              if (response.status == 'success') {
                this.relInterna.mensajeEgresosReembolsosListaGeneral("reembolso_compra_movimiento");
                this.reembolsos_lista_terminados();
                setTimeout(function () {
                  Swal.fire({
                    position: 'center',
                    icon: 'success',
                    title: translate_response,
                    showConfirmButton: false,
                    timer: 3000
                  })
                }, 1000);
              }
              if (response.status == 'error') {
                Swal.fire({
                  position: 'top-end',
                  icon: 'warning',
                  title: translate_response,
                  showConfirmButton: false,
                  timer: 3000
                })
              }
            }
          },
          error => {
            console.log(error);
          }
        );
      }
    })
  }

  disabled_btn_auth_vinc(token_solicitud_reem: any) {
    const reem_soli = this.reembolsos_list_autorizados_por_id.find((reem: any) => reem.token_solicitud_reem === token_solicitud_reem);
    const condicion = !reem_soli.terminado && reem_soli.max_auth_egr && reem_soli.autorizacion_egr && reem_soli.autorizacion_vh != 'D';
    return condicion;
  }

  abreModalReemComprasVincular(token_solicitud_reem: any) {
    const soli_cfdi = this.reembolsos_list_autorizados_por_id.find((row: any) => row.token_solicitud_reem === token_solicitud_reem);
    soli_cfdi.viewModalCompraVinculacion = true;
    this.reem_soli_compras_vincular = soli_cfdi.compras_vincular;
  }

  select_fecha_contabilizacion_c_vincular(event: any, token_compras: any) {
    const compra = this.reem_soli_compras_vincular.find((buy: any) => buy.token_compras === token_compras);
    const validacion = event.value != "" && this.validator.filtroFecha(event.value) && typeof compra !== 'undefined';
    compra.fecha_contabilizacion_html = validacion ? event.value : '';
    validacion ? this.validator.correctoInputRow(event) : this.validator.errorInputRow(event);
  }

  input_observaciones_c_vincular(event: any, token_compras: any) {
    const compra = this.reem_soli_compras_vincular.find((buy: any) => buy.token_compras === token_compras);
    const validacion = event.value != "" && this.validator.filtroAlfaNumerico(event.value) && typeof compra !== 'undefined';
    compra.compra_observaciones = validacion ? event.value : '';
    validacion ? this.validator.correctoInputRow(event) : this.validator.errorInputRow(event);
  }

  vincularReembolsoACompraYPagarAAcreedor(token_reem: any, token_solicitud_reem: any, token_compras: any, observaciones: any) {
    Swal.fire({
      title: this.translate.instant("swal_attenc"),
      text: this.translate.instant("swal_update"),
      icon: 'warning',
      confirmButtonColor: '#388E3C',
      confirmButtonText: this.translate.instant("swal_yes_update"),
      showCancelButton: true,
      cancelButtonText: this.translate.instant("swal_cancel"),
      cancelButtonColor: '#D32F2F',
    }).then((result) => {
      if (result.isConfirmed) {
        const compra = this.reem_soli_compras_vincular.find((buy: any) => buy.token_compras === token_compras);
        //compra.fecha_contabilizacion_html = validacion_xml ? event.value : '';
        this.reem_serv.reembolso_egr_auth_pagar_a_acreedor(token_reem, token_solicitud_reem, token_compras, compra.fecha_contabilizacion_html, observaciones).subscribe(
          response => {
            if (response.status == 'success') {
              let translate_response = this.translate.instant(response.message);
              if (response.status == 'success') {
                this.relInterna.mensajeEgresosReembolsosListaGeneral("reembolso_compra_movimiento");
                this.reembolsos_lista_terminados();
                setTimeout(function () {
                  Swal.fire({
                    position: 'center',
                    icon: 'success',
                    title: translate_response,
                    showConfirmButton: false,
                    timer: 3000
                  })
                }, 1000);
              }
              if (response.status == 'error') {
                Swal.fire({
                  position: 'top-end',
                  icon: 'warning',
                  title: translate_response,
                  showConfirmButton: false,
                  timer: 3000
                })
              }
            }
          },
          error => {
            console.log(error);
          }
        );
      }
    })
  }

  disabled_btn_soli_unvinc(token_solicitud_reem: any) {
    const reem_soli = this.reembolsos_list_autorizados_por_id.find((reem: any) => reem.token_solicitud_reem === token_solicitud_reem);
    const condicion = reem_soli.max_auth_egr && reem_soli.autorizacion_vh != 'D' && reem_soli.autorizacion_egr && reem_soli.compras_vinculadas.length > 0;
    return condicion;
  }

  abreModalReemComprasUNVincular(token_solicitud_reem: any) {
    const soli_cfdi = this.reembolsos_list_autorizados_por_id.find((row: any) => row.token_solicitud_reem === token_solicitud_reem);
    soli_cfdi.viewModalCompraSoliCancelaVinculacion = true;
    this.reem_soli_compras_vincular = soli_cfdi.compras_vincular;
  }

  keyupObservaReemComprasUNVincular(event: any, token_solicitud_reem: any) {
    const canc_soli = this.reembolsos_list_autorizados_por_id.find((reem: any) => reem.token_solicitud_reem === token_solicitud_reem);
    const validacion = event.value != "" && this.validator.strFilter(event.value) == true && event.value.length >= 4;
    canc_soli.soli_cancela_vinc_comentarios = validacion ? event.value : "";
    validacion ? this.validator.correctoInputRow(event) : this.validator.errorInputRow(event);
    console.log(canc_soli.soli_cancela_vinc_comentarios);
  }

  solicitaDesvuinculacionReembolso(token_solicitud_reem: any, token_compras: any, soli_cancela_vinc_comentarios: any) {
    Swal.fire({
      title: this.translate.instant("swal_attenc"),
      text: this.translate.instant("swal_update"),
      icon: 'warning',
      confirmButtonColor: '#388E3C',
      confirmButtonText: this.translate.instant("swal_yes_update"),
      showCancelButton: true,
      cancelButtonText: this.translate.instant("swal_cancel"),
      cancelButtonColor: '#D32F2F',
    }).then((result) => {
      if (result.isConfirmed) {
        this.reem_serv.reembolso_cancela_vinc_compras(this.tokenReembolso, token_solicitud_reem, token_compras, soli_cancela_vinc_comentarios).subscribe(
          response => {
            let translate_response = this.translate.instant(response.message);
            if (response.status == 'success') {
              this.relInterna.mensajeEgresosReembolsosListaGeneral("reembolso_compra_movimiento");
              this.reembolsos_lista_terminados();
              setTimeout(function () {
                Swal.fire({
                  position: 'center',
                  icon: 'success',
                  title: translate_response,
                  showConfirmButton: false,
                  timer: 3000
                })
              }, 1000);
            }
            if (response.status == 'error') {
              Swal.fire({
                position: 'top-end',
                icon: 'warning',
                title: translate_response,
                showConfirmButton: false,
                timer: 3000
              })
            }
          },
          error => {
            console.log(error);
          }
        );
      }
    })
  }

  verListaAuthPorSecciones(event: any) {
    console.log(event.value);
    this.reembolsos_list_auth_vista = event.value;
  }

  disabled_autorizados_btn_auth_vinc(token_solicitud_reem: any) {
    const reem_soli = this.reembolsos_list_autorizados_por_id.find((reem: any) => reem.token_solicitud_reem === token_solicitud_reem);
    const condicion = !reem_soli.terminado && reem_soli.max_auth_egr && reem_soli.autorizacion_egr && reem_soli.autorizacion_vh != 'D';
    return condicion;
  }

  toggleReembolsosAuthReem(row: any) {
    const isExpanded = !!this.expandedRowsReembolsosAuthReem[row.token_reem];
    this.expandedRowsReembolsosAuthReem = {};
    if (!isExpanded) {
      this.expandedRowsReembolsosAuthReem[row.token_reem] = true;
    }
  }

  rExpandReembolsosAuthReem(row: any): boolean {
    return !!this.expandedRowsReembolsosAuthReem[row.token_reem];
  }

  toggleReembolsosAuthComi(row: any) {
    const isExpanded = !!this.expandedRowsReembolsosAuthComi[row.comision_token];
    this.expandedRowsReembolsosAuthComi = {};
    if (!isExpanded) {
      this.expandedRowsReembolsosAuthComi[row.comision_token] = true;
    }
  }

  rExpandReembolsosAuthComi(row: any): boolean {
    return !!this.expandedRowsReembolsosAuthComi[row.comision_token];
  }

  toggleReembolsosAuthProv(row: any) {
    const isExpanded = !!this.expandedRowsReembolsosAuthPRV[row.prov_tkn];
    this.expandedRowsReembolsosAuthPRV = {};
    if (!isExpanded) {
      this.expandedRowsReembolsosAuthPRV[row.prov_tkn] = true;
    }
  }

  rExpandReembolsosAuthProv(row: any): boolean {
    return !!this.expandedRowsReembolsosAuthPRV[row.prov_tkn];
  }
}
