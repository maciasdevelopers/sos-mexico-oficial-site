import { ChangeDetectorRef, Component, OnInit } from '@angular/core';
import { ExcelColumnas } from '../../../../../interfaces/ExcelColumnas';
import { OrdenPagoService } from '../../../../../servicios/ssic/orden-pago.service';
import { TranslateService } from '@ngx-translate/core';
import { DescargaExcel } from '../../../../../servicios/descarga-excel';
import { Usuarios } from '../../../../../modelos/Usuarios';
import { SentinelArkManager } from '../../../../../servicios/sentinel-ark-manager';
import { ValidatorServService } from '../../../../../servicios/validator-serv.service';
import Swal from 'sweetalert2';
import { ComunicacionInternaService } from '../../../../../servicios/comunicacion-interna.service';

@Component({
  selector: 'fnzs_op_catalogo_general',
  standalone: false,
  templateUrl: './op-catalogo-general.html',
  //styleUrl: './op-catalogo-general.css'
  styleUrls: [
    '../../../../../styles/listas_ps.css',
    '../../../../../styles/datatable.css',
    '../../../../../styles/tabs.css',
    '../../../../../styles/input_group.css',
    '../../../../../styles/buttons.css',
    '../../../../../styles/footer.css',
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
    './op-catalogo-general.css',
  ]
})
export class OpCatalogoGeneral implements OnInit{
  public usuario: Usuarios;
  public identidad: any;
  searchPagoGeneral: any = [];
  ordenes_pago_general_list: any = [];
  indicadorOrdGral:'este_mes'|'mes_anterior'|'otras_fechas'|'all_partidas' = 'este_mes';
  rangoPeriodoGralOrd: Date[] | undefined;

  public factura_relacionada_token:string = '';
  public factura_relacionada_typo:string = '';

  constructor(
    private ordenPago: OrdenPagoService,
    private validator: ValidatorServService,
    private translate: TranslateService,
    private sentinela: SentinelArkManager,
    private servXlsx: DescargaExcel,
    private relInterna: ComunicacionInternaService,
    private cd: ChangeDetectorRef
  ) {
    this.translate.setDefaultLang('en');
    this.usuario = new Usuarios(1, "", "", "", "", "", "", "", 1, 1, "", "", "", "");
    this.identidad = this.sentinela.getIdentifUsuario();
  }

  ngOnInit(): void {
    if (this.ordenes_pago_general_list.length === 0) this.ver_ordenes_pago_general('este_mes');
    this.getRespuestaAcreedoresMovimientos();
    this.getRespuestaOrdAuthChange();
    this.getRespuestaPagoRealizado();
    this.getRespuestaAnticipos();
    this.getRespuestaDeudoresMovimientos();
    this.searchPagoGeneral = ['folio_ordenPago', 'fecha_contabilizacion_orden_pago', 'factura_relacionada_string', 'orden_bloqueada', 'fecha_contabilizacion_doc_anterior', 'orden_emisor_personal_folio', 'orden_emisor_personal_nombre',
      'orden_emisor_personal_nombre_comercial', 'orden_emisor_emp', 'autorizacion_pay_text', 'fecha_autorizacion_pay', 'pago_anticipado', 'status_pago', 'status_pago_date', 'pago_realizado_folio', 'pago_realizado_fecha_contabilizacion',
      'pago_realizado_proveedor_name', 'pago_realizado_acreedor_name', 'pago_realizado_forma_pago_vinculada', 'pago_realizado_forma_metodo_pago_cfdi', 'pago_realizado_monto', 'pago_realizado_tipo_cambio', 'pago_realizado_observaciones',
      'importe_total_inicial', 'importe_autorizado_inicial_format', 'importe_autorizado_final', 'debe_format'];
  }

  getRespuestaOrdAuthChange() {
    this.relInterna.mensajeOrdAuthChange$.subscribe(
      (mensaje: any) => {
        if (mensaje == "orden_modificada_auth") {
          this.lista_ordenes_pago_general();
        }
      }
    );
  }

  getRespuestaAnticipos() {
    this.relInterna.mensajeAnticipoDeudorInsert$.subscribe(
      (mensaje: any) => {
        if (mensaje == "anticipo_autorizado") {
          this.lista_ordenes_pago_general();
        }
      }
    );
  }

  getRespuestaPagoRealizado() {
    this.relInterna.mensajePagoRealizado$.subscribe(
      (mensaje: any) => {
        if (mensaje == "orden_pago_realizado") {
          this.lista_ordenes_pago_general();
        }
      }
    );
  }

  getRespuestaAcreedoresMovimientos() {
    this.relInterna.mensajeAcreedorMovRegistrado$.subscribe(
      (mensaje: any) => {
        if (mensaje == "acr_mov_registrado") {
          this.lista_ordenes_pago_general();
        }
      }
    );
  }

  getRespuestaDeudoresMovimientos() {
    this.relInterna.mensajeDeudorMovRegistrado$.subscribe(
      (mensaje: any) => {
        if (mensaje == "deu_mov_registrado") {
          this.lista_ordenes_pago_general();
        }
      }
    );
  }

  lista_ordenes_pago_general() {
    this.ver_ordenes_pago_general(this.indicadorOrdGral);
  }

  ver_ordenes_pago_general(filtro: 'este_mes'|'mes_anterior'|'otras_fechas'|'all_partidas') {
    this.indicadorOrdGral = filtro;
    switch (this.indicadorOrdGral) {
      case "este_mes":
        this.ordenPago.listageneralordenespagoMes().subscribe({
          next: (response) => this.procesarRespuestaGeneral(response),
          error: (err) => this.manejarErrorGeneral(err)
        });
        break;
      case "mes_anterior":
        this.ordenPago.listageneralordenespagoAnteriorMes().subscribe({
          next: (response) => this.procesarRespuestaGeneral(response),
          error: (err) => this.manejarErrorGeneral(err)
        });
        break;
      case "otras_fechas":
        this.lista_ordenes_pago_general_periodo();
        break;
      case "all_partidas":
        this.ordenPago.listageneralordenespagoAll().subscribe({
          next: (response) => this.procesarRespuestaGeneral(response),
          error: (err) => this.manejarErrorGeneral(err)
        });
        break;
      default:
        break;
    }
  }

  lista_ordenes_pago_general_periodo() {
    var pag_gen_otras_fechas = document.getElementById("pag_gen_otras_fechas");
    if (this.rangoPeriodoGralOrd && this.rangoPeriodoGralOrd.length === 2) {
      const fechaInicio = this.rangoPeriodoGralOrd[0];
      const fechaFin = this.rangoPeriodoGralOrd[1];
      const periodo_inicio = fechaInicio.toISOString().split('T')[0];
      const periodo_fin = fechaFin.toISOString().split('T')[0];
      const validacionInicio = fechaInicio && this.validator.filtroFecha(periodo_inicio);
      const validacionFin = fechaFin && this.validator.filtroFecha(periodo_fin);
      if (validacionInicio && validacionFin) {
        // Convertimos las fechas a formato yyyy-mm-dd
        console.log("periodo_inicio " + periodo_inicio + " periodo_fin " + periodo_fin);
        this.ordenPago.listageneralordenespagoPeriodoFechas(periodo_inicio, periodo_fin).subscribe({
          next: (response) => this.procesarRespuestaGeneral(response),
          error: (err) => this.manejarErrorGeneral(err)
        });
      } else {
        this.validator.errorInputRow(pag_gen_otras_fechas);
      }
    } else {
      this.validator.errorInputRow(pag_gen_otras_fechas);
    }
  }

  private procesarRespuestaGeneral(response: any) {
    if (response.status === 'success') {
      this.ordenes_pago_general_list = response.ordenes.map((lPay: any) => ({ ...lPay, autorizacion_pay_text: lPay.autorizacion_pay ? this.translate.instant('yes_auth') : this.translate.instant('not_auth') }));
      this.cd.detectChanges(); // Forzamos detección de cambios si es necesario
    } else {
      this.ordenes_pago_general_list = []; // O manejar mensaje de "sin datos"
    }
  }

  private manejarErrorGeneral(error: any) {
    console.error('Error al cargar la lista general de ordenes de pago:', error);
    this.ordenes_pago_general_list = [];
  }

  desglose_facturaSeleccionada(lPay: any): void {
    this.factura_relacionada_token = lPay.factura_relacionada_token;
    this.factura_relacionada_typo = lPay.factura_relacionada_typo;
  }

  ver_factura_seleccionada(lPay:any):String {
    var href_doc = '';
    switch (lPay.factura_relacionada_typo) {
      case 'compras':
        href_doc = 'https://downloads.sos-mexico.com.mx/compras_pdf/'+lPay.factura_relacionada_token;
        break;
      case 'ventas':
        href_doc = 'https://downloads.sos-mexico.com.mx/ventas_pdf/'+lPay.factura_relacionada_token;
        break;
      case 'reembolsos':
        href_doc = 'https://downloads.sos-mexico.com.mx/reembolso_pdf/'+lPay.factura_relacionada_token;
        break;
    
      default:
        break;
    }
    return href_doc;
  }

  auth_rechaz_ord_pago(token_ordenPago: any) {
    const ordp = this.ordenes_pago_general_list.find((ordp: any) => ordp.token_ordenPago === token_ordenPago);
    const class_disabled = ordp.orden_bloqueada || ordp.status_pago ? 'disabled' : '';
    return !ordp.autorizacion_pay ? class_disabled + ' text-bg-success' : class_disabled + ' text-bg-danger';
  }

  descarga_excel_lgeneral() {
    const columnas: ExcelColumnas[] = [
      { label: "folio", field: "folio_ordenPago", rowspan: 2, align: "center" },
      { label: this.translate.instant("fecha_cont_pay_order"), field: "fecha_contabilizacion_orden_pago", rowspan: 2, align: "center" },
      { label: this.translate.instant("doc_ant"), field: "factura_relacionada_string", rowspan: 2, align: "left" },
      { label: this.translate.instant("fecha_cont_doc_ant"), field: "fecha_contabilizacion_doc_anterior", rowspan: 2, align: "center" },
      {
        label: this.translate.instant("ter_cero"), colspan: 3, align: "center", children: [
          { label: "folio", field: "orden_emisor_personal_folio", align: "left" },
          { label: this.translate.instant("name"), field: "orden_emisor_personal_nombre", align: "left" },
          { label: this.translate.instant("comercial_name"), field: "orden_emisor_personal_nombre_comercial", align: "left" },
        ]
      },

      { label: this.translate.instant("company_name"), field: "orden_emisor_emp", rowspan: 2, align: "left" },
      { label: this.translate.instant("autho_riza"), field: "autorizacion_pay_translate", rowspan: 2, align: "center", translate: true },
      { label: this.translate.instant("date_autho_riza"), field: "fecha_autorizacion_pay", rowspan: 2, align: "center" },

      {
        label: this.translate.instant("payed"), colspan: 11, align: "center", children: [
          { label: this.translate.instant("prepayment"), field: "pago_anticipado", align: "right" },
          { label: "status de pago", field: "status_pago_date", align: "center" },
          { label: "folio", field: "pago_realizado_folio", align: "center" },
          { label: this.translate.instant("fecha_cont"), field: "pago_realizado_fecha_contabilizacion", align: "center" },
          { label: this.translate.instant("prov"), field: "pago_realizado_proveedor_name", align: "left" },
          { label: this.translate.instant("acree_name"), field: "pago_realizado_acreedor_name", align: "left" },
          { label: this.translate.instant("f_pago"), field: "pago_realizado_forma_pago_vinculada", align: "left" },
          { label: this.translate.instant("f_m_pago_cfdi"), field: "pago_realizado_forma_metodo_pago_cfdi", align: "left" },
          { label: this.translate.instant("total_import"), field: "pago_realizado_monto", align: "right" },
          { label: this.translate.instant("mon_tipo_cambio"), field: "pago_realizado_tipo_cambio", align: "right" },
          { label: this.translate.instant("observ"), field: "pago_realizado_observaciones", align: "left" },
        ]
      },

      { label: this.translate.instant("total_refund"), field: "importe_total_inicial", rowspan: 2, align: "right" },
      { label: this.translate.instant("total_refund_auth"), field: "importe_autorizado_inicial_format", rowspan: 2, align: "right" },
      { label: this.translate.instant("total_refund_auth_converse"), field: "importe_autorizado_final", rowspan: 2, align: "right" },
      { label: "DEBE", field: "debe_format", rowspan: 2, align: "right" }
    ];
    this.servXlsx.descarga_xlsx_documento(this.ordenes_pago_general_list, columnas, 'Ordenes de pago', 'orden_pago_lista_general.xlsx');
  }

  autorizar_orden_pago(token_ordenPago: any, status_pago: any) {
    Swal.fire({
      title: this.translate.instant("swal_attenc"),
      text: this.translate.instant("swal_update"),
      icon: 'warning',
      confirmButtonColor: '#388E3C',
      confirmButtonText: this.translate.instant("swal_yes_update"),
      showCancelButton: true,
      cancelButtonColor: '#D32F2F',
      cancelButtonText: this.translate.instant("swal_cancel"),
    }).then((result) => {
      if (result.isConfirmed) {
        if (status_pago == false) {
          this.ordenPago.autorizar_ordenpago(token_ordenPago).subscribe(
            response => {
              let translate_response = this.translate.instant(response.message);
              if (response.status == 'success') {
                this.lista_ordenes_pago_general();
                this.relInterna.mensajeOrdAuthChange("orden_modificada_auth");
                Swal.fire({
                  position: 'center',
                  icon: 'success',
                  title: translate_response,
                  showConfirmButton: false,
                  timer: 3000
                })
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
        } else {
          Swal.fire({
            position: 'top-end',
            icon: 'warning',
            title: "orden de pago concluida",
            showConfirmButton: false,
            timer: 3000
          })
        }
      }
    })
  }

  desautorizar_orden_pago(token_ordenPago: any) {
    Swal.fire({
      title: this.translate.instant("swal_attenc"),
      text: this.translate.instant("swal_update"),
      icon: 'warning',
      confirmButtonColor: '#388E3C',
      confirmButtonText: this.translate.instant("swal_yes_update"),
      showCancelButton: true,
      cancelButtonColor: '#D32F2F',
      cancelButtonText: this.translate.instant("swal_cancel"),
    }).then((result) => {
      if (result.isConfirmed) {
        this.ordenPago.desautorizar_ordenespago(token_ordenPago).subscribe(
          response => {
            let translate_response = this.translate.instant(response.message);
            if (response.status == 'success') {
              this.lista_ordenes_pago_general();
              this.relInterna.mensajeOrdAuthChange("orden_modificada_auth");
              Swal.fire({
                position: 'center',
                icon: 'success',
                title: translate_response,
                showConfirmButton: false,
                timer: 3000
              })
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
}
