import { Component, OnInit, ViewChild } from '@angular/core';
import { SentinelArkManager } from '../../../../servicios/sentinel-ark-manager';
import { Usuarios } from '../../../../modelos/Usuarios';
import { global } from '../../../../servicios/global_ssic';
import Swal from 'sweetalert2';
import { OrdenPagoService } from '../../../../servicios/ssic/orden-pago.service';
import { CajaServService } from '../../../../servicios/ssic/caja-serv.service';
import { CuentbancService } from '../../../../servicios/ssic/cuentbanc.service';
import { MonederoElectService } from '../../../../servicios/ssic/monedero-elect.service';
import { ValidatorServService } from '../../../../servicios/validator-serv.service';
import { TranslateService } from '@ngx-translate/core';
import { NgxFileDropEntry, FileSystemFileEntry, FileSystemDirectoryEntry } from 'ngx-file-drop';
import { MonedasService } from '../../../../servicios/monedas.service';
import { ServNavSuperiorService } from '../../../../servicios/ssic/serv-nav-superior.service';
import numeral from 'numeral';
import { Router } from '@angular/router';
//import { getMessaging, getToken, onMessage } from "firebase/messaging";
//const messaging = getMessaging();
import { NgForm } from '@angular/forms';
import { ExcelColumnas } from '../../../../interfaces/ExcelColumnas';
import { DescargaExcel } from '../../../../servicios/descarga-excel';
import { NominaDispersionService } from '../../../../servicios/ssic/nomina-dispersion-service';
import { SessionContextService } from '../../../../servicios/session-context';

@Component({
  selector: 'app-dispersion-nominas',
  standalone: false,
  templateUrl: './dispersion-nominas.html',
  styleUrls: [
    '../../../../styles/listas_ps.css',
    '../../../../styles/datatable.css',
    '../../../../styles/tabs.css',
    '../../../../styles/input_group.css',
    '../../../../styles/buttons.css',
    '../../../../styles/footer.css',
    '../../../../styles/modals.css',
    '../../../../styles/cabecera.css',
    '../../../../styles/clientes.css',
    '../../../../styles/collapsible.css',
    '../../../../styles/encabezados.css',
    '../../../../styles/buscador.css',
    '../../../../styles/radioButtons.css',
    '../../../../styles/paginador.css',
    '../../../../styles/breadcrumb.css',
    '../../../../styles/dropdown.css',
    '../../../../styles/canvas.css',
    '../../../../styles/loading.css',
    '../../../../styles/navegador.css',
    '../../../../styles/listas_ps.css',
    '../../../../styles/landing.css',
    '../../../../styles/colores.css',
    '../../../../styles/explain.css',
    '../../../../styles/switches.css',
    '../finanzas.css',
    './dispersion-nominas.css',
  ]
})
export class DispersionNominasComponent implements OnInit {
  public usuario: Usuarios;
  public identidad: any;

  searchPagoGeneral: any = [];
  ordenes_disper_general: any = [];
  indicadorOrdGral: string = "este_mes";
  rangoPeriodoNomOrd: Date[] | undefined;

  searchPagoPendientes: any = [];
  ordenes_disper_pendientes: any = [];
  indicadorOrdPend: string = "este_mes";
  rangoPeriodoNomPendOrd: Date[] | undefined;

  searchPagoLiberadas: any = [];
  ordenes_disper_liberadas: any = [];
  indicadorOrdLib: string = "este_mes";
  rangoPeriodoNomLibOrd: Date[] | undefined;

  //pagar
  @ViewChild('formRegistroPagoNominaEF') formRegistroPagoNominaEF!: NgForm;
  @ViewChild('formRegistroPagoESNomina') formRegistroPagoESNomina!: NgForm;
  searchPagolistaProceso: any = [];
  ordenes_pago_listaProceso: any = [];
  ordenes_pago_listaProceso_prv_token: string = "";
  ordenes_pago_listaProceso_prv_name: string = "";
  pay_order_moneda_opcion = null;
  ordenes_pago_listaProceso_prv_saldos_a_favor: any = [];
  public pay_order_fecha_contabilizacion: string = "";
  public pay_order_importe: number = 0;
  public pay_importe: number = 0;
  public pay_order_moneda_code: string = "";
  public pay_order_moneda_decimales: number = 0;
  public pay_order_tipo_cambio: number = 1.00;
  public pay_order_forma_pago: string = "";
  public pay_order_observacion: string = "";
  public ordPayAnexosNames: any = [];
  public docsOrdPayAnexos: any[] = [];
  public filespayOrder: NgxFileDropEntry[] = [];
  orden_pago_nomina_periodo_token: string = "";
  orden_pago_nomina_especie_token: string = "";
  orden_pago_nomina_op_token: string = "";
  public orden_pago_nomina_efectivo_ver: boolean = false;
  public orden_pago_nomina_efectivo_form: boolean = false;
  public orden_pago_nomina_especie_ver: boolean = false;
  public orden_pago_nomina_especie_form: boolean = false;

  searchPagoConcluidas: any = [];
  ordenes_disper_concluidas: any = [];
  indicadorOrdConc: string = "este_mes";
  rangoPeriodoNomConcOrd: Date[] | undefined;
  pagos_realizados_array: any = [];
  pagos_realizadosSeleccionadaDocs: string = "";
  pagos_realizados_anexos: any = [];

  //lista cajas registradas
  search_cajas_registradas: any = [];
  listaCajasRegistradas: any = [];
  //lista cuentas bancarias
  search_cuentas_bancarias: any = [];
  listaCuentasBancarias: any = [];
  //monederos
  search_cuentas_monedero_electronico: any = [];
  listaCuentasMonederoElectronico: any = [];
  //monedas
  catalogo_monedas_api: any = [];
  monedas_acree_pago = null;
  public emp_moneda_code: string = "";
  public emp_moneda_decimales: string = "";

  //pagos realizados
  vista_pagos_done: string = "por_folio";
  search_pagos_done: any = [];
  list_pagos_done_general: any = [];
  expandedRowsPagosDone: { [s: string]: boolean } = {};
  pago_desglose_info: any = [];
  public pago_desglose_ver: boolean = false;

  //trabajadores
  catalogo_trabajadores_list: any = [];
  trabajador_detail: any = [];
  public trabajador_detail_ver: boolean = false;
  search_acreedor_estado_de_cuenta: any = [];

  constructor(
    private ordenDisper: NominaDispersionService,
    private ordenPago: OrdenPagoService,
    private _cajServ: CajaServService,
    private cuentaBan: CuentbancService,
    private monedero: MonederoElectService,
    private _monedasServ: MonedasService,
    private validator: ValidatorServService,
    private translate: TranslateService,
    private navSupServ: ServNavSuperiorService,
    private sessionContext: SessionContextService,
    private routerr: Router,
    private sentinela: SentinelArkManager,
    private servXlsx: DescargaExcel) {
    translate.setDefaultLang('en');
    this.usuario = new Usuarios(1, "", "", "", "", "", "", "", 1, 1, "", "", "", "");
    this.identidad = this.sentinela.getIdentifUsuario();
  }

  ngOnInit(): void {
    this.search_cajas_registradas = ['caja_folio', 'caja_alias', 'establecimiento', 'salDoCaja', 'select_for_pagos', 'token_caja'];
    this.search_cuentas_bancarias = ['select_for_pagos', 'folio_cuenta', 'banco_clave', 'banco_nombre_comercial', 'token_cuenta', 'cuenta_bancaria', 'cuenta_view', 'cuenta_time', 'saldo_cuenta_format'];
    this.search_cuentas_monedero_electronico = ['select_for_pagos', 'token_cuentaMon', 'folio_cuenta', 'monedero', 'cuenta_frontend', 'saldo_cuenta_format'];
    this.searchPagolistaProceso = ['id', 'folio_ordenPago', 'orden_emisor_personal_nombre', 'orden_emisor_emp', 'factura_relacionada_string', 'importe_total_inicial', 'importe_autorizado_inicial_format',
      'importe_autorizado_final', 'importe_restante_format'];

    this.searchPagoGeneral = ['folio_ordenPago', 'fecha_contabilizacion_orden_pago', 'factura_relacionada_string', 'orden_bloqueada', 'fecha_contabilizacion_doc_anterior', 'orden_emisor_personal_folio', 'orden_emisor_personal_nombre',
      'orden_emisor_personal_nombre_comercial', 'orden_emisor_emp', 'autorizacion_pay_text', 'fecha_autorizacion_pay', 'pago_anticipado', 'status_pago', 'status_pago_date', 'pago_realizado_folio', 'pago_realizado_fecha_contabilizacion',
      'pago_realizado_proveedor_name', 'pago_realizado_acreedor_name', 'pago_realizado_forma_pago_vinculada', 'pago_realizado_forma_metodo_pago_cfdi', 'pago_realizado_monto', 'pago_realizado_tipo_cambio', 'pago_realizado_observaciones',
      'importe_total_inicial', 'importe_autorizado_inicial_format', 'importe_autorizado_final', 'debe_format'];

    this.searchPagoPendientes = ['id', 'token_ordenPago', 'folio_ordenPago', 'fecha_contabilizacion_doc_anterior', 'fecha_contabilizacion_orden_pago', 'fecha_registro', 'orden_bloqueada', 'autorizacion_pay', 'fecha_autorizacion_pay',
      'factura_relacionada_typo', 'factura_relacionada_token', 'factura_relacionada_string', 'orden_emisor_emp', 'orden_emisor_personal_token', 'orden_emisor_personal_folio', 'orden_emisor_personal_nombre',
      'orden_emisor_personal_nombre_comercial', 'importe_total_inicial_simple', 'orden_moneda_inicial_name', 'importe_total_inicial', 'importe_autorizado_inicial_simple', 'orden_moneda_inicial_autorizada_tkn',
      'orden_moneda_inicial_autorizada_name', 'importe_autorizado_inicial_format', 'importe_autorizado_final_simple', 'importe_autorizado_final', 'orden_moneda_final_autorizada_name', 'importe_restante', 'importe_restante_format',
      'importe_por_pagar', 'debe_simple', 'debe_format', 'pago_anticipado', 'status_pago', 'status_pago_date', 'empresa', 'comprador', 'open_inside', 'detail_orden', 'autorizacion_proceso', 'lista_pagos_realizados'];

    this.searchPagoConcluidas = ['id', 'token_ordenPago', 'folio_ordenPago', 'fecha_contabilizacion_doc_anterior', 'fecha_contabilizacion_orden_pago', 'fecha_registro', 'orden_bloqueada', 'autorizacion_pay', 'fecha_autorizacion_pay',
      'factura_relacionada_typo', 'factura_relacionada_token', 'factura_relacionada_string', 'orden_emisor_emp', 'orden_emisor_personal_token', 'orden_emisor_personal_folio', 'orden_emisor_personal_nombre', 'orden_emisor_personal_nombre_comercial',
      'importe_total_inicial_simple', 'orden_moneda_inicial_name', 'importe_total_inicial', 'importe_autorizado_inicial_simple', 'orden_moneda_inicial_autorizada_tkn', 'orden_moneda_inicial_autorizada_name',
      'importe_autorizado_inicial_format', 'importe_autorizado_final_simple', 'importe_autorizado_final', 'orden_moneda_final_autorizada_name', 'importe_restante', 'importe_restante_format', 'importe_por_pagar', 'debe_simple',
      'debe_format', 'pago_anticipado', 'status_pago', 'status_pago_date', 'empresa', 'comprador', 'open_inside', 'detail_orden', 'autorizacion_proceso', 'lista_pagos_realizados'];

    this.search_pagos_done = ['token_pagos', 'folio_pagos', 'fecha_contabilizacion', 'pago_cancelado', 'pago_folio_cancelacion', 'pago_fecha_cancelacion', 'pago_fecha_contabilizacion_cancelacion', 'monto_pago',
      'monto_pago_format', 'monto_pago_resultant', 'observacionesPago', 'tipo_cambio', 'tipo_cambio_format', 'p_moneda', 'forma_pago_pago', 'forma_metodo_pago_cfdi', 'destino', 'tercero_token', 'tercero_folio', 'tercero_name',
      'tercero_comercial_name', 'financeadoa_token', 'financeadoa_folio', 'financeadoa_name', 'financeadoa_comercial_name', 'concepto', 'personal_pago_token', 'personal_pago_folio', 'personal_pago_name', 'pago_autorizado',
      'fecha_pago_auth', 'personal_autoriza_token', 'personal_autoriza_folio', 'personal_autoriza_name', 'ordenes_relacionadas_lista', 'orden_factura_relacionada_typo', 'orden_factura_relacionada_token',
      'orden_factura_relacionada_string', 'desglose_pagos_medio', 'medio_pago_vinculado', 'doc_anterior_folio', 'doc_anterior_fecha_contabilizacion'];

    this.search_acreedor_estado_de_cuenta = ['tipo_registro_e_cuenta', 'pago_folio', 'cancelacion_folio', 'movimiento_folio', 'fecha_contabilizacion', 'cancelacion_doc_anterior',
      'forma_pago_vinculada', 'forma_pago_cfdi', 'metodo_pago_cfdi', 'observacionesPago', 'monto_pago', 'tipo_cambio_movimiento', 'estado_cuenta_debe_format', 'estado_cuenta_haber_format',
      'estado_cuenta_saldo_format'];

    this.navSupServ.acceso_finanzas_acceso_ordenesdepago().subscribe(
      response => {
        if (response.status == 'success') {
          var token_superadmin = "ZnRNZzFSSUQ1OE1VM0hYNkxZTjEyQT09OjoxMjM0NTY3ODEyMzQ1Njc4";
          var token_admin_sos = "WXJpMDJObHVlL1pYSS81RCttUk5SUGx6UWl1NjEvVG1YSlR1Y1puYWk5RFk1T3d3VjFMRExZN3hOTlBxcGE0U3p1ZUM2UTRHVWp4UkFuR241aUxKbHdLU1JLZmFMeXpvK1p3WmZRemkyendCZGY1M0UwM0h2OGhyclRDMytMMnJRRENUUXB4RlRpOWpZeEVpYVR6Nis4b01VaXV0WHpVZ3JzWGg1Q3pGa3lzY0E1VGE2MzM2TjdGU1U0azMvMXFwTVM3YmJMM3p3QTdvYlAxQ3FjUDJVWlRyd09xYWJhUFBLRm1BdXpaVVpXc1Z0UUcxVWtJNDVVTjBjcE1Lb2hIRGpMT2NjYTlNMEtyUW01ZkQ2ckEyWWJTaThxNTZYQkFVTGJVakFVWDFPdVk9OjoxMjM0NTY3ODEyMzQ1Njc4";
          if (this.identidad['user_token'] == token_superadmin || this.identidad['user_token'] == token_admin_sos || response.acceso_paym_ord == true) {
            //this.getRespuestaAnticipos();
            //this.getRespuestaAcreedoresMovimientos();
            //this.getRespuestaDeudoresMovimientos();

            this.lista_gral_dispersion_mes();
            this.lista_dispersion_pend_mes();
            this.lista_dispersion_liberadas_mes();
            this.lista_dispersion_terminadas_mes();
            this.lista_nomina_pagos_realizados();
            this.listando_catalogo_trabajadores();
            this.showCajasRegistradas();
            this.getCuentasBancarias();
            this.getMonederosElectronicos();
            this.monedas_lista();
            //this.lista_acreedores();
            //this.lista_deudores();
            //this.listando_solicitudes_de_cancelacion();
            //this.grafica_general_ord_pay();
            this.emp_moneda_code = this.sessionContext.empresa_data?.e_moneda_code;
            this.emp_moneda_decimales = this.sessionContext.empresa_data?.e_moneda_decimales;
          } else {
            global.url_denegado_name = "ordenes de pago (Finanzas)";
            global.url_denegado_link = "sos_inside/finanzas/catalogodeordenesdepago";
            global.home_link = "/sos_inside/home";
            this.routerr.navigate(['./sos_inside/permission_denied']);
          }
        }
      },
      error => {
        console.log(error);
      }
    );
  }

  showCajasRegistradas() {
    this._cajServ.verListaCajas().subscribe(
      response => {
        console.log(response);
        if (response.status == 'success') {
          this.listaCajasRegistradas = response.caja;
        }
      },
      error => {
        console.log(error);
      }
    );
  }

  getCuentasBancarias() {
    this.cuentaBan.catCuentasBancariasMain().subscribe(
      response => {
        if (response.status == 'success') {
          this.listaCuentasBancarias = response.cuentas;
        }
      },
      error => {
        console.log(error);
      }
    )
  }

  getMonederosElectronicos() {
    this.monedero.catalogoMonederosElect().subscribe(
      response => {
        console.log(response)
        if (response.status == 'success') {
          this.listaCuentasMonederoElectronico = response.monedero;
        }
      },
      error => {
        console.log(error);
      }
    );
  }

  monedas_lista() {
    this.catalogo_monedas_api = [];
    this._monedasServ.getApiMonedasCatalogo().subscribe(
      response => {
        if (response.status == 'success') {
          this.catalogo_monedas_api = response.monedas;
          console.log(this.catalogo_monedas_api);
        }
      }
    )
  }

  lista_gral_dispersion_mes() {
    this.ordenDisper.lista_general_ordenes_dispersionMes().subscribe(
      response => {
        if (response.status == 'success') {
          console.log(response);
          this.indicadorOrdGral = "este_mes";
          this.ordenes_disper_general = response.ordenes.map((lPay: any) => ({ ...lPay, autorizacion_pay_text: lPay.autorizacion_pay ? this.translate.instant('yes_auth') : this.translate.instant('not_auth') }));
        }
      },
      error => {
        console.log(error);
      }
    );
  }

  lista_gral_dispersion_mes_ant() {
    this.ordenDisper.lista_general_ordenes_dispersionAnteriorMes().subscribe(
      response => {
        if (response.status == 'success') {
          console.log(response);
          this.indicadorOrdGral = "mes_anterior";
          this.ordenes_disper_general = response.ordenes.map((lPay: any) => ({ ...lPay, autorizacion_pay_text: lPay.autorizacion_pay ? this.translate.instant('yes_auth') : this.translate.instant('not_auth') }));
        }
      },
      error => {
        console.log(error);
      }
    );
  }

  lista_gral_dispersion_periodo() {
    var disper_otras_fechas = document.getElementById("disper_otras_fechas");


    if (this.rangoPeriodoNomOrd && this.rangoPeriodoNomOrd.length === 2) {
      const fechaInicio = this.rangoPeriodoNomOrd[0];
      const fechaFin = this.rangoPeriodoNomOrd[1];
      const validacionInicio = fechaInicio && this.validator.filtroFecha(fechaInicio.toISOString().split('T')[0]);
      const validacionFin = fechaFin && this.validator.filtroFecha(fechaFin.toISOString().split('T')[0]);
      if (validacionInicio && validacionFin) {
        // Convertimos las fechas a formato yyyy-mm-dd
        const periodo_inicio = fechaInicio.toISOString().split('T')[0];
        const periodo_fin = fechaFin.toISOString().split('T')[0];
        console.log("periodo_inicio " + periodo_inicio + " periodo_fin " + periodo_fin);
        this.ordenDisper.lista_general_ordenes_dispersionPeriodoFechas(periodo_inicio, periodo_fin).subscribe(
          response => {
            if (response.status == 'success') {
              console.log(response);
              this.indicadorOrdGral = "otras_fechas";
              this.ordenes_disper_general = response.ordenes.map((lPay: any) => ({ ...lPay, autorizacion_pay_text: lPay.autorizacion_pay ? this.translate.instant('yes_auth') : this.translate.instant('not_auth') }));
              this.validator.correctoInputRow(disper_otras_fechas);
              this.validator.limpiaInputRow(disper_otras_fechas);
            }
          },
          error => {
            console.log(error);
          }
        );
      } else {
        this.validator.errorInputRow(disper_otras_fechas);
      }
    } else {
      this.validator.errorInputRow(disper_otras_fechas);
    }
  }

  lista_gral_dispersion_all_registros() {
    this.ordenDisper.lista_general_ordenes_dispersionAll().subscribe(
      response => {
        if (response.status == 'success') {
          console.log(response);
          this.indicadorOrdGral = "all_partidas";
          this.ordenes_disper_general = response.ordenes.map((lPay: any) => ({ ...lPay, autorizacion_pay_text: lPay.autorizacion_pay ? this.translate.instant('yes_auth') : this.translate.instant('not_auth') }));
        }
      },
      error => {
        console.log(error);
      }
    );
  }

  lista_dispersion_pend_mes() {
    this.ordenDisper.lista_pendientes_ordenes_dispersionMes().subscribe(
      response => {
        if (response.status == 'success') {
          console.log(response);
          this.indicadorOrdPend = "este_mes";
          this.ordenes_disper_pendientes = response.ordenes.map((lPay: any) => ({ ...lPay, autorizacion_pay_text: lPay.autorizacion_pay ? this.translate.instant('yes_auth') : this.translate.instant('not_auth') }));
        }
      },
      error => {
        console.log(error);
      }
    );
  }

  lista_dispersion_pend_mes_ant() {
    this.ordenDisper.lista_pendientes_ordenes_dispersionAnteriorMes().subscribe(
      response => {
        if (response.status == 'success') {
          console.log(response);
          this.indicadorOrdPend = "mes_anterior";
          this.ordenes_disper_pendientes = response.ordenes.map((lPay: any) => ({ ...lPay, autorizacion_pay_text: lPay.autorizacion_pay ? this.translate.instant('yes_auth') : this.translate.instant('not_auth') }));
        }
      },
      error => {
        console.log(error);
      }
    );
  }

  lista_dispersion_pend_periodo() {
    var disper_otras_fechas = document.getElementById("disper_pend_otras_fechas");
    if (this.rangoPeriodoNomPendOrd && this.rangoPeriodoNomPendOrd.length === 2) {
      const fechaInicio = this.rangoPeriodoNomPendOrd[0];
      const fechaFin = this.rangoPeriodoNomPendOrd[1];
      const validacionInicio = fechaInicio && this.validator.filtroFecha(fechaInicio.toISOString().split('T')[0]);
      const validacionFin = fechaFin && this.validator.filtroFecha(fechaFin.toISOString().split('T')[0]);
      if (validacionInicio && validacionFin) {
        // Convertimos las fechas a formato yyyy-mm-dd
        const periodo_inicio = fechaInicio.toISOString().split('T')[0];
        const periodo_fin = fechaFin.toISOString().split('T')[0];
        console.log("periodo_inicio " + periodo_inicio + " periodo_fin " + periodo_fin);
        this.ordenDisper.lista_pendientes_ordenes_dispersionPeriodoFechas(periodo_inicio, periodo_fin).subscribe(
          response => {
            if (response.status == 'success') {
              console.log(response);
              this.indicadorOrdPend = "otras_fechas";
              this.ordenes_disper_pendientes = response.ordenes.map((lPay: any) => ({ ...lPay, autorizacion_pay_text: lPay.autorizacion_pay ? this.translate.instant('yes_auth') : this.translate.instant('not_auth') }));
              this.validator.correctoInputRow(disper_otras_fechas);
              this.validator.limpiaInputRow(disper_otras_fechas);
            }
          },
          error => {
            console.log(error);
          }
        );
      } else {
        this.validator.errorInputRow(disper_otras_fechas);
      }
    } else {
      this.validator.errorInputRow(disper_otras_fechas);
    }
  }

  lista_dispersion_pend_all_registros() {
    this.ordenDisper.lista_pendientes_ordenes_dispersionAll().subscribe(
      response => {
        if (response.status == 'success') {
          console.log(response);
          this.indicadorOrdPend = "all_partidas";
          this.ordenes_disper_pendientes = response.ordenes.map((lPay: any) => ({ ...lPay, autorizacion_pay_text: lPay.autorizacion_pay ? this.translate.instant('yes_auth') : this.translate.instant('not_auth') }));
        }
      },
      error => {
        console.log(error);
      }
    );
  }

  lista_dispersion_liberadas_mes() {
    this.ordenDisper.lista_liberadas_ordenes_dispersionMes().subscribe(
      response => {
        if (response.status == 'success') {
          console.log(response);
          this.indicadorOrdLib = "este_mes";
          this.ordenes_disper_liberadas = response.ordenes.map((lPay: any) => ({ ...lPay, autorizacion_pay_text: lPay.autorizacion_pay ? this.translate.instant('yes_auth') : this.translate.instant('not_auth') }));
        }
      },
      error => {
        console.log(error);
      }
    );
  }

  lista_dispersion_liberadas_mes_ant() {
    this.ordenDisper.lista_liberadas_ordenes_dispersionAnteriorMes().subscribe(
      response => {
        if (response.status == 'success') {
          console.log(response);
          this.indicadorOrdLib = "mes_anterior";
          this.ordenes_disper_liberadas = response.ordenes.map((lPay: any) => ({ ...lPay, autorizacion_pay_text: lPay.autorizacion_pay ? this.translate.instant('yes_auth') : this.translate.instant('not_auth') }));
        }
      },
      error => {
        console.log(error);
      }
    );
  }

  lista_dispersion_liberadas_periodo() {
    var disper_otras_fechas = document.getElementById("disper_lib_otras_fechas");
    if (this.rangoPeriodoNomLibOrd && this.rangoPeriodoNomLibOrd.length === 2) {
      const fechaInicio = this.rangoPeriodoNomLibOrd[0];
      const fechaFin = this.rangoPeriodoNomLibOrd[1];
      const validacionInicio = fechaInicio && this.validator.filtroFecha(fechaInicio.toISOString().split('T')[0]);
      const validacionFin = fechaFin && this.validator.filtroFecha(fechaFin.toISOString().split('T')[0]);
      if (validacionInicio && validacionFin) {
        // Convertimos las fechas a formato yyyy-mm-dd
        const periodo_inicio = fechaInicio.toISOString().split('T')[0];
        const periodo_fin = fechaFin.toISOString().split('T')[0];
        console.log("periodo_inicio " + periodo_inicio + " periodo_fin " + periodo_fin);
        this.ordenDisper.lista_liberadas_ordenes_dispersionPeriodoFechas(periodo_inicio, periodo_fin).subscribe(
          response => {
            if (response.status == 'success') {
              console.log(response);
              this.indicadorOrdLib = "otras_fechas";
              this.ordenes_disper_liberadas = response.ordenes.map((lPay: any) => ({ ...lPay, autorizacion_pay_text: lPay.autorizacion_pay ? this.translate.instant('yes_auth') : this.translate.instant('not_auth') }));
              this.validator.correctoInputRow(disper_otras_fechas);
              this.validator.limpiaInputRow(disper_otras_fechas);
            }
          },
          error => {
            console.log(error);
          }
        );
      } else {
        this.validator.errorInputRow(disper_otras_fechas);
      }
    } else {
      this.validator.errorInputRow(disper_otras_fechas);
    }
  }

  lista_dispersion_liberadas_all_registros() {
    this.ordenDisper.lista_liberadas_ordenes_dispersionAll().subscribe(
      response => {
        if (response.status == 'success') {
          console.log(response);
          this.indicadorOrdLib = "all_partidas";
          this.ordenes_disper_liberadas = response.ordenes.map((lPay: any) => ({ ...lPay, autorizacion_pay_text: lPay.autorizacion_pay ? this.translate.instant('yes_auth') : this.translate.instant('not_auth') }));
        }
      },
      error => {
        console.log(error);
      }
    );
  }

  lista_dispersion_concluidas_mes() {
    this.ordenDisper.lista_concluidas_ordenes_dispersionMes().subscribe(
      response => {
        if (response.status == 'success') {
          console.log(response);
          this.indicadorOrdConc = "este_mes";
          this.ordenes_disper_concluidas = response.ordenes.map((lPay: any) => ({ ...lPay, autorizacion_pay_text: lPay.autorizacion_pay ? this.translate.instant('yes_auth') : this.translate.instant('not_auth') }));
        }
      },
      error => {
        console.log(error);
      }
    );
  }

  lista_dispersion_concluidas_mes_ant() {
    this.ordenDisper.lista_concluidas_ordenes_dispersionAnteriorMes().subscribe(
      response => {
        if (response.status == 'success') {
          console.log(response);
          this.indicadorOrdConc = "mes_anterior";
          this.ordenes_disper_concluidas = response.ordenes.map((lPay: any) => ({ ...lPay, autorizacion_pay_text: lPay.autorizacion_pay ? this.translate.instant('yes_auth') : this.translate.instant('not_auth') }));
        }
      },
      error => {
        console.log(error);
      }
    );
  }

  lista_dispersion_concluidas_periodo() {
    var disper_otras_fechas = document.getElementById("disper_lib_otras_fechas");
    if (this.rangoPeriodoNomConcOrd && this.rangoPeriodoNomConcOrd.length === 2) {
      const fechaInicio = this.rangoPeriodoNomConcOrd[0];
      const fechaFin = this.rangoPeriodoNomConcOrd[1];
      const validacionInicio = fechaInicio && this.validator.filtroFecha(fechaInicio.toISOString().split('T')[0]);
      const validacionFin = fechaFin && this.validator.filtroFecha(fechaFin.toISOString().split('T')[0]);
      if (validacionInicio && validacionFin) {
        // Convertimos las fechas a formato yyyy-mm-dd
        const periodo_inicio = fechaInicio.toISOString().split('T')[0];
        const periodo_fin = fechaFin.toISOString().split('T')[0];
        console.log("periodo_inicio " + periodo_inicio + " periodo_fin " + periodo_fin);
        this.ordenDisper.lista_concluidas_ordenes_dispersionPeriodoFechas(periodo_inicio, periodo_fin).subscribe(
          response => {
            if (response.status == 'success') {
              console.log(response);
              this.indicadorOrdConc = "otras_fechas";
              this.ordenes_disper_concluidas = response.ordenes.map((lPay: any) => ({ ...lPay, autorizacion_pay_text: lPay.autorizacion_pay ? this.translate.instant('yes_auth') : this.translate.instant('not_auth') }));
              this.validator.correctoInputRow(disper_otras_fechas);
              this.validator.limpiaInputRow(disper_otras_fechas);
            }
          },
          error => {
            console.log(error);
          }
        );
      } else {
        this.validator.errorInputRow(disper_otras_fechas);
      }
    } else {
      this.validator.errorInputRow(disper_otras_fechas);
    }
  }

  lista_dispersion_concluidas_all_registros() {
    this.ordenDisper.lista_concluidas_ordenes_dispersionAll().subscribe(
      response => {
        if (response.status == 'success') {
          console.log(response);
          this.indicadorOrdConc = "all_partidas";
          this.ordenes_disper_concluidas = response.ordenes.map((lPay: any) => ({ ...lPay, autorizacion_pay_text: lPay.autorizacion_pay ? this.translate.instant('yes_auth') : this.translate.instant('not_auth') }));
        }
      },
      error => {
        console.log(error);
      }
    );
  }

  orden_pago_pagos_realizados(token_pagos: any) {
    /*this.ordenPago.desglosePagoRealizado(token_pagos).subscribe(
      response => {
        if (response.status == 'success') {
          this.pagos_realizados_array = response.pagos_realizados;
          this.html_type_documento = null;
          this.html_view_documento = null;
        }
        if (response.status == 'error') {
          let translate_response = this.translate.instant(response.message);
          Swal.fire({
            position:'top-end',
            icon: 'warning',
            title: translate_response,
            showConfirmButton:false,
            timer: 3000
          })
        }
      },
      error => {console.log(error);}
    );*/
  }

  pagosRealizadosverDocs(data: any) {
    this.pagos_realizadosSeleccionadaDocs = this.pagos_realizadosSeleccionadaDocs === data ? null : data;
  }

  viewDocumentoLink(url: any) { window.open(url, '_blank'); }

  getModalToggle(tipo: string): string | null {
    return tipo === 'compras' || tipo === 'ventas' || tipo === 'reembolsos' ? 'modal' : null;
  }

  getModalTarget(tipo: string): string | null {
    switch (tipo) {
      case 'compras':
        return '#modalInformativeCompras';
      case 'ventas':
        return '#modalInformativeVentas';
      case 'reembolsos':
        return '#modalInformativeReembolsos';
      default:
        return null;
    }
  }

  handleClick(lPay: any): void {
    switch (lPay.factura_relacionada_typo) {
      case 'compras':
        //this.ver_detalle_compra(lPay.factura_relacionada_token);
        break;
      case 'ventas':
        //this.ver_detalle_venta(lPay.factura_relacionada_token);
        break;
      case 'reembolsos':
        //this.ver_detalle_reembolso(lPay.factura_relacionada_token);
        break;
      default:
        null
        break;
    }
  }

  auth_rechaz_ord_pago(token_ordenPago: any) {
    const ordp = this.ordenes_disper_general.find((ordp: any) => ordp.token_ordenPago === token_ordenPago);
    const class_disabled = ordp.orden_bloqueada || ordp.status_pago ? 'disabled' : '';
    return !ordp.autorizacion_pay ? class_disabled + ' text-bg-success' : class_disabled + ' text-bg-danger';
  }

  autorizar_orden_pago(token_ordenPago: any, status_pago: any) {
    Swal.fire({
      title: this.translate.instant("swal_attenc"),
      text: this.translate.instant("swal_insert"),
      icon: 'warning',
      confirmButtonColor: '#388E3C',
      confirmButtonText: this.translate.instant("swal_yes_insert"),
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
                switch (this.indicadorOrdGral) {
                  case "este_mes":
                    this.lista_gral_dispersion_mes();
                    this.lista_dispersion_pend_mes();
                    this.lista_dispersion_liberadas_mes();
                    this.lista_dispersion_terminadas_mes();
                    break;
                  case "mes_anterior":
                    this.lista_gral_dispersion_mes_ant();
                    this.lista_dispersion_pend_mes_ant();
                    this.lista_dispersion_liberadas_mes_ant();
                    this.lista_dispersion_terminadas_mes_ant();
                    break;
                  case "otras_fechas":
                    this.lista_gral_dispersion_periodo();
                    this.lista_dispersion_pend_periodo();
                    this.lista_dispersion_liberadas_periodo();
                    this.lista_dispersion_terminadas_periodo();
                    break;
                  case "all_partidas":
                    this.lista_gral_dispersion_all_registros();
                    this.lista_dispersion_pend_all_registros();
                    this.lista_dispersion_liberadas_all_registros();
                    this.lista_dispersion_terminadas_all_registros();
                    break;
                  default:
                    break;
                }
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

  desautorizar_orden_pago(token_ordenPago: any, status_pago: any) {
    Swal.fire({
      title: this.translate.instant("swal_attenc"),
      text: "¿Desea desautorizar esta orden de pago?",
      icon: 'warning',
      confirmButtonColor: '#388E3C',
      confirmButtonText: this.translate.instant("desauth"),
      showCancelButton: true,
      cancelButtonColor: '#D32F2F',
      cancelButtonText: this.translate.instant("swal_cancel"),
    }).then((result) => {
      if (result.isConfirmed) {
        this.ordenPago.desautorizar_ordenespago(token_ordenPago).subscribe(
          response => {
            let translate_response = this.translate.instant(response.message);
            if (response.status == 'success') {
              switch (this.indicadorOrdGral) {
                case "este_mes":
                  this.lista_gral_dispersion_mes();
                  this.lista_dispersion_pend_mes();
                  this.lista_dispersion_liberadas_mes();
                  this.lista_dispersion_terminadas_mes();
                  break;
                case "mes_anterior":
                  this.lista_gral_dispersion_mes_ant();
                  this.lista_dispersion_pend_mes_ant();
                  this.lista_dispersion_liberadas_mes_ant();
                  this.lista_dispersion_terminadas_mes_ant();
                  break;
                case "otras_fechas":
                  this.lista_gral_dispersion_periodo();
                  this.lista_dispersion_pend_periodo();
                  this.lista_dispersion_liberadas_periodo();
                  this.lista_dispersion_terminadas_periodo();
                  break;
                case "all_partidas":
                  this.lista_gral_dispersion_all_registros();
                  this.lista_dispersion_pend_all_registros();
                  this.lista_dispersion_liberadas_all_registros();
                  this.lista_dispersion_terminadas_all_registros();
                  break;
                default:
                  break;
              }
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

  //Pagos
  ordenes_pago_adeudo() {
    var importe_autorizado = 0;
    this.ordenes_pago_listaProceso.forEach((row: any) => {
      importe_autorizado += parseFloat(row.importe_autorizado_final_simple);
    });
    return importe_autorizado;
  }

  aumentaImporteAll() {
    var suma_order_importe = 0;
    const caja_list = this.listaCajasRegistradas.filter((row: any) => row.select_for_pagos === true);
    caja_list.forEach((caj: any) => {
      const aplicar = caj.monto_aplicar ? parseFloat(caj.monto_aplicar.toString()) : 0;
      suma_order_importe += aplicar;
    });

    const cuent_list = this.listaCuentasBancarias.filter((row: any) => row.select_for_pagos === true);
    console.log(cuent_list.length);
    cuent_list.forEach((account: any) => {
      const aplicar = account.monto_aplicar ? parseFloat(account.monto_aplicar.toString()) : 0;
      suma_order_importe += aplicar;
    });

    const moned_list = this.listaCuentasMonederoElectronico.filter((row: any) => row.select_for_pagos === true);
    moned_list.forEach((account: any) => {
      const aplicar = account.monto_aplicar ? parseFloat(account.monto_aplicar.toString()) : 0;
      suma_order_importe += aplicar;
    });

    //suma_order_importe += parseFloat(this.proveedorAnticipoaplicado.toString());

    const sald_list = this.ordenes_pago_listaProceso_prv_saldos_a_favor.filter((row: any) => row.select_for_pagos === true);
    sald_list.forEach((sald: any) => {
      const aplicar = sald.monto_aplicar ? parseFloat(sald.monto_aplicar.toString()) : 0;
      suma_order_importe += aplicar;
    });

    this.pay_order_importe = suma_order_importe + parseFloat(this.pay_importe.toString());
    console.log(this.pay_order_importe);
    if (this.ordenes_pago_listaProceso.length == 1) {
      let ord = this.ordenes_pago_listaProceso[0];
      ord.importe_por_pagar = this.pay_order_importe > ord.importe_restante ? ord.importe_restante : this.pay_order_importe;
      ord.debe_simple = parseFloat(ord.importe_restante) - parseFloat(ord.importe_por_pagar);
      ord.debe_format = numeral(ord.debe_simple).format('0,0.' + '0'.repeat(parseInt(this.pay_order_moneda_decimales.toString())));
    }
  }

  calculaTotalSaldo() {
    var total_por_pagar = 0;
    var moneda_autorizada = "";
    var moneda_autorizada_decimales = "";
    this.ordenes_pago_listaProceso.forEach((row: any) => {
      total_por_pagar += parseFloat(row.importe_por_pagar);
      moneda_autorizada = row.orden_moneda_final_autorizada_name;
      const mnd = this.catalogo_monedas_api.find((mon: any) => mon.code === row.orden_moneda_final_autorizada_name);
      moneda_autorizada_decimales = typeof mnd !== 'undefined' ? mnd.decimales : '';
    });

    var saldo_restante = parseFloat(this.pay_order_importe.toString()) - total_por_pagar;
    return numeral(saldo_restante).format('0,0.' + '0'.repeat(parseInt(this.pay_order_moneda_decimales > 0 ? this.pay_order_moneda_decimales.toString() : moneda_autorizada_decimales))) + " " + (this.pay_order_moneda_code != '' ? this.pay_order_moneda_code : moneda_autorizada);
  }

  //nominas en efectivo
  limpiaSeccionPagos() {
    this.listaCajasRegistradas = [];
    this.listaCuentasBancarias = [];
    this.listaCuentasMonederoElectronico = [];
    this.ordenes_pago_listaProceso = [];
    this.pay_order_moneda_opcion = null;
    this.ordenes_pago_listaProceso_prv_token = "";
    this.ordenes_pago_listaProceso_prv_name = "";
    this.ordenes_pago_listaProceso_prv_saldos_a_favor = [];
    this.pay_order_fecha_contabilizacion = "";
    //this.validator.limpiaInputRow(document.getElementById("fechaContabilizacionPago"));
    this.pay_order_importe = 0;
    this.pay_importe = 0;
    this.pay_order_moneda_code = "";
    this.pay_order_moneda_decimales = 0;
    //this.validator.limpiaInputRow(document.getElementById("selectedMonedaCode"));
    console.log("selectedMonedaCode");
    this.pay_order_tipo_cambio = 1.00;
    //this.validator.limpiaInputRow(document.getElementById("pagos_tipo_cambio"));
    //$("#pagos_tipo_cambio").val(this.pay_order_tipo_cambio);
    this.pay_order_forma_pago = "";
    //this.validator.limpiaInputRow(document.getElementById("pagos_forma_pago"));
    this.pay_order_observacion = "";
    //this.validator.limpiaTextarea(document.getElementById("pago_large_observ"));
    this.ordPayAnexosNames = [];
    this.docsOrdPayAnexos = [];
    this.filespayOrder = [];
    //$('#modalEnviaEvidenciasMultiPago').modal('hide');
    //$('.modal-backdrop').remove();
  }

  listar_pago_nomina_simple(token_ordenPago: string, token_nominas_periodos: string) {
    this.ordenPago.pagoNominaDesglose(token_ordenPago, token_nominas_periodos).subscribe(
      response => {
        if (response.status == 'success') {
          console.log(response);
          this.orden_pago_nomina_efectivo_ver = true;
          this.orden_pago_nomina_efectivo_form = true;
          this.limpiaSeccionPagos();
          this.orden_pago_nomina_op_token = token_ordenPago;
          this.orden_pago_nomina_periodo_token = token_nominas_periodos;
          this.ordenes_pago_listaProceso = response.desglose;
          console.log(response.desglose)
          this.showCajasRegistradas();
          this.getCuentasBancarias();
          this.getMonederosElectronicos();
          this.monedas_lista();
        }
      },
      error => {
        console.log(error);
      }
    );
  }

  ordenPagoAdeudoNominaFormat() {
    var importe_autorizado = 0;
    var moneda_autorizada = "";
    var moneda_autorizada_decimales = "";
    this.ordenes_pago_listaProceso.forEach((row: any) => {
      importe_autorizado += parseFloat(row.nomina_total_efectivo_simple);
      moneda_autorizada = row.nomina_moneda_name;
      const mnd = this.catalogo_monedas_api.find((mon: any) => mon.code === row.nomina_moneda_name);
      moneda_autorizada_decimales = typeof mnd !== 'undefined' ? mnd.decimales : '';
    });
    return "$" + numeral(importe_autorizado).format('0,0.' + '0'.repeat(parseInt(this.pay_order_moneda_decimales > 0 ? this.pay_order_moneda_decimales.toString() : moneda_autorizada_decimales))) + " " + (this.pay_order_moneda_code != '' ? this.pay_order_moneda_code : moneda_autorizada);
  }

  calculaTotalPagandoNomina() {
    var importe_autorizado = 0;
    var moneda_autorizada = "";
    var moneda_autorizada_decimales = "";
    console.log(this.ordenes_pago_listaProceso);
    this.ordenes_pago_listaProceso.forEach((row: any) => {
      var importe_pagado = 0;
      const lpag = row.lista_pagos_realizados;
      lpag.forEach((pr: any) => {
        const pagado = pr.monto_pago_simple ? parseFloat(pr.monto_pago_simple.toString()) : 0;
        importe_pagado += pagado;
      });
      importe_autorizado += parseFloat(row.importe_por_pagar);
      importe_autorizado += importe_pagado;
      moneda_autorizada = row.nomina_moneda_name;
      const mnd = this.catalogo_monedas_api.find((mon: any) => mon.code === row.nomina_moneda_name);
      moneda_autorizada_decimales = typeof mnd !== 'undefined' ? mnd.decimales : '';
    });
    return numeral(importe_autorizado).format('0,0.' + '0'.repeat(parseInt(this.pay_order_moneda_decimales > 0 ? this.pay_order_moneda_decimales.toString() : moneda_autorizada_decimales))) + " " + (this.pay_order_moneda_code != '' ? this.pay_order_moneda_code : moneda_autorizada);
  }

  calculaTotalNominaSaldo() {
    var total_por_pagar = 0;
    var moneda_autorizada = "";
    var moneda_autorizada_decimales = "";
    this.ordenes_pago_listaProceso.forEach((row: any) => {
      total_por_pagar += parseFloat(row.importe_por_pagar);
      moneda_autorizada = row.nomina_moneda_name;
      const mnd = this.catalogo_monedas_api.find((mon: any) => mon.code === row.nomina_moneda_name);
      moneda_autorizada_decimales = typeof mnd !== 'undefined' ? mnd.decimales : '';
    });

    var saldo_restante = parseFloat(this.pay_order_importe.toString()) - total_por_pagar;
    return numeral(saldo_restante).format('0,0.' + '0'.repeat(parseInt(this.pay_order_moneda_decimales > 0 ? this.pay_order_moneda_decimales.toString() : moneda_autorizada_decimales))) + " " + (this.pay_order_moneda_code != '' ? this.pay_order_moneda_code : moneda_autorizada);
  }

  select_fecha_contabilizacion(event: any): void {
    const validacion = event.value != "" && this.validator.filtroFecha(event.value);
    this.pay_order_fecha_contabilizacion = validacion ? event.value : '';
    validacion ? this.validator.correctoInputRow(event) : this.validator.errorInputRow(event);
    console.log(this.pay_order_fecha_contabilizacion);
  }

  keyupMonedaPagoSave(opcion: any) {
    console.log(opcion._filtro_busqueda);
    var selectedMonedaCode = document.getElementById("selectedMonedaCode");
    const mnd = this.catalogo_monedas_api.find((row: any) => row._filtro_busqueda === opcion._filtro_busqueda);
    this.pay_order_moneda_code = typeof mnd !== 'undefined' ? mnd.code : '';
    this.pay_order_moneda_decimales = typeof mnd !== 'undefined' ? mnd.decimales : '';
    this.pay_order_tipo_cambio = typeof mnd !== 'undefined' && mnd.code == "MXN" ? 1.00 : 0;
    typeof mnd !== 'undefined' ? this.validator.correctoSelectBrowser(selectedMonedaCode) : this.validator.errorSelectBrowser(selectedMonedaCode);
  }

  editTipoCambio(event: any) {
    const validacion = event.value != '' && this.validator.filtroNum(event.value) == true;
    this.pay_order_tipo_cambio = validacion ? event.value : 0;
    validacion ? this.validator.correctoInputRow(event) : this.validator.errorInputRow(event);
  }

  selectFormaPagoSave(event: any) {
    const validacion = event.value != "" && this.validator.filtroAlfaNumerico(event.value);
    this.pay_order_forma_pago = validacion ? event.value : '';
    validacion ? this.validator.correctoInputRow(event) : this.validator.errorInputRow(event);
  }

  selectCajaDisp(event: any, token_caja: string) {
    let caja = this.listaCajasRegistradas.find((row: any) => row.token_caja === token_caja);
    const validacion = token_caja != "" && typeof caja !== 'undefined';
    caja.select_for_pagos = validacion ? event.checked : false;
    caja.monto_aplicar = validacion && caja.saldofloat < this.ordenes_pago_adeudo() ? caja.saldofloat : 0;
    console.log(caja);
    this.aumentaImporteAll();
  }

  importeByCaja(event: any, token_caja: any) {
    const caja_list = this.listaCajasRegistradas.find((row: any) => row.token_caja === token_caja);
    const validacion = event.value != "" && this.validator.filtroNum(event.value) && typeof token_caja !== 'undefined';
    caja_list.monto_aplicar = validacion ? event.value : 0;
    validacion ? this.validator.correctoInputRow(event) : this.validator.errorInputRow(event);
    validacion ? this.aumentaImporteAll() : null;
    console.log(caja_list);
  }

  selectCuentaDisp(event: any, token_cuenta: any) {
    const cuent = this.listaCuentasBancarias.find((row: any) => row.token_cuenta === token_cuenta);
    const validacion = token_cuenta != "" && typeof cuent !== 'undefined';
    cuent.select_for_pagos = validacion ? event.checked : false;
    cuent.monto_aplicar = validacion && cuent.saldofloat < this.ordenes_pago_adeudo() ? cuent.saldofloat : 0;
    console.log(cuent);
    this.aumentaImporteAll();
  }

  functCuentaNumber(token_cuenta: any) {
    let account = this.listaCuentasBancarias.find((row: any) => row.token_cuenta === token_cuenta);
    account.cuenta_view = account.cuenta_view ? false : true;
    var intervalo: any = null;
    if (account.cuenta_view) {
      this.cuentaBan.verCuentaBancariaCompleta(token_cuenta).subscribe(
        response => {
          if (response.status == 'success') {
            account.cuenta_bancaria = response.cuenta_bancaria;
            account.cuenta_time = 30;
            intervalo = setInterval(() => {
              account.cuenta_time = account.cuenta_time - 1;
              if (account.cuenta_time == 0 || !account.cuenta_view) {
                account.cuenta_view = false;
                account.cuenta_time = 0;
                clearInterval(intervalo);
                this.cuentaBan.verCuentaBancaria4Digitos(token_cuenta).subscribe(
                  response => {
                    if (response.status == 'success') {
                      account.cuenta_bancaria = response.cuenta_bancaria;
                    }
                  },
                  error => {
                    console.log(error);
                  }
                );
              }
            }, 1000);
          }
        },
        error => {
          console.log(error);
        }
      );
    } else {
      this.cuentaBan.verCuentaBancaria4Digitos(token_cuenta).subscribe(
        response => {
          if (response.status == 'success') {
            account.cuenta_bancaria = response.cuenta_bancaria;
          }
        },
        error => {
          console.log(error);
        }
      );
      return;
    }
  }

  importeByCuenta(event: any, token_cuenta: any) {
    const cuent_list = this.listaCuentasBancarias.find((row: any) => row.token_cuenta === token_cuenta);
    const validacion = event.value != 0 && this.validator.filtroNum(event.value) && typeof cuent_list !== 'undefined';
    cuent_list.monto_aplicar = validacion ? event.value : 0;
    validacion ? this.validator.correctoInputRow(event) : this.validator.errorInputRow(event);
    validacion ? this.aumentaImporteAll() : null;
    console.log(cuent_list);
  }

  selectMonederoElectronicoDisp(event: any, token_cuentaMon: any) {
    const cuent = this.listaCuentasMonederoElectronico.find((row: any) => row.token_cuentaMon === token_cuentaMon);
    const validacion = token_cuentaMon != "" && typeof cuent !== 'undefined';
    cuent.select_for_pagos = validacion ? event.checked : false;
    cuent.monto_aplicar = validacion && cuent.saldofloat < this.ordenes_pago_adeudo() ? cuent.saldofloat : 0;
    console.log(cuent);
    this.aumentaImporteAll();
  }

  importeByMonedero(event: any, token_cuentaMon: any) {
    const moned = this.listaCuentasMonederoElectronico.find((row: any) => row.token_cuentaMon === token_cuentaMon);
    const validacion = event.value != 0 && this.validator.filtroNum(event.value) && typeof moned !== 'undefined';
    moned.monto_aplicar = validacion ? event.value : 0;
    validacion ? this.validator.correctoInputRow(event) : this.validator.errorInputRow(event);
    validacion ? this.aumentaImporteAll() : null;
    console.log(moned);
  }

  keyupOrdenPImportePorPagar(event: any, token_nomina_recibo: any) {
    let ord = this.ordenes_pago_listaProceso.find((row: any) => row.token_nomina_recibo === token_nomina_recibo);
    const validacion = event.value != '' && this.validator.filtroNum(event.value) && parseFloat(event.value) <= parseFloat(ord.importe_restante) && typeof ord !== 'undefined';
    ord.importe_por_pagar = validacion ? event.value : '0.00';
    ord.debe_simple = validacion ? parseFloat(ord.importe_restante) - parseFloat(ord.importe_por_pagar) : ord.importe_restante;
    ord.debe_format = validacion ? numeral(ord.debe_simple).format('0,0.' + '0'.repeat(parseInt(this.pay_order_moneda_decimales.toString()))) : numeral(ord.importe_restante).format('0,0.' + '0'.repeat(parseInt(this.pay_order_moneda_decimales.toString())));
    validacion ? this.validator.correctoInputRow(event) : this.validator.errorInputRow(event);
  }

  keyupOrdenPImporteEspeciePorPagar(event: any, token_especie_desglose: any) {
    let ord = this.ordenes_pago_listaProceso.find((row: any) => row.token_especie_desglose === token_especie_desglose);
    const validacion = event.value != '' && this.validator.filtroNum(event.value) && parseFloat(event.value) <= parseFloat(ord.importe_restante) && typeof ord !== 'undefined';
    ord.importe_por_pagar = validacion ? event.value : '0.00';
    ord.debe_simple = validacion ? parseFloat(ord.importe_restante) - parseFloat(ord.importe_por_pagar) : ord.importe_restante;
    ord.debe_format = validacion ? numeral(ord.debe_simple).format('0,0.' + '0'.repeat(parseInt(this.pay_order_moneda_decimales.toString()))) : numeral(ord.importe_restante).format('0,0.' + '0'.repeat(parseInt(this.pay_order_moneda_decimales.toString())));
    validacion ? this.validator.correctoInputRow(event) : this.validator.errorInputRow(event);
  }

  keyupObservacionPago(event: any) {
    const validacion = event.value != "" && this.validator.filtroAlfaNumerico(event.value) && event.value.length >= 4;
    this.pay_order_observacion = validacion ? event.value : "";
    validacion ? this.validator.correctoInputRow(event) : this.validator.errorInputRow(event);
  }

  public droppedPagoOrden(files: NgxFileDropEntry[]) {
    this.filespayOrder = files;
    this.ordPayAnexosNames = [];
    this.docsOrdPayAnexos = [];
    for (let i = 0; i < files.length; i++) {
      const droppedFile = files[i]
      // Is it a file?
      if (droppedFile.fileEntry.isFile) {
        const fileEntry = droppedFile.fileEntry as FileSystemFileEntry;
        fileEntry.file((file: File) => {
          console.log(droppedFile.fileEntry, file);
          //this.docsOrdPayAnexos.push(file,droppedFile.relativePath);
          var typoElement = file.type;
          var nameFile = file.name;
          console.log(typoElement + " " + nameFile)

          if (file.size <= 2000000 && (typoElement == 'application/pdf' || typoElement == 'text/xml' || typoElement == 'image/jpeg' || typoElement == 'image/jpg' || typoElement == 'image/png')) {
            this.ordPayAnexosNames.push({ "typoElement": typoElement, "nameFile": nameFile });
            if (this.docsOrdPayAnexos.length > 0) {
              for (let j = 0; j < this.docsOrdPayAnexos.length; j++) {
                const row = this.docsOrdPayAnexos[j];
                if (row["name"] != nameFile) {
                  this.docsOrdPayAnexos.push(file);
                }
              }
            } else {
              this.docsOrdPayAnexos.push(file);
            }
          } else {
            let mensajeError = '';
            if (file.size > 2000000) {
              mensajeError = 'El event.value ' + nameFile + ' excede el tamaño permitido (2MB)';
            }
            if (typoElement != 'application/pdf' && typoElement != 'text/xml' && typoElement != 'image/jpeg' && typoElement != 'image/jpg' && typoElement != 'image/png') {
              mensajeError = 'El archivo ' + nameFile + ' debe ser en formato pdf, xml, png o jpg';
            }
            Swal.fire({
              position: 'top-end',
              icon: 'warning',
              title: mensajeError,
              showConfirmButton: false,
              timer: 3000
            })
            this.filespayOrder.splice(i, 1);
            return;
          }
        });
      } else {
        // It was a directory (empty directories are added, otherwise only files)
        const fileEntry = droppedFile.fileEntry as FileSystemDirectoryEntry;
        console.log(droppedFile.relativePath, fileEntry);
      }
    }
    console.log(this.docsOrdPayAnexos.length);
  }

  public fileOverPagoOrden(event: any) {
    console.log(event);
  }

  public fileLeavePagoOrden(event: any) {
    console.log(event);
  }

  deleteAnexosPagoOrden(posicion: any) {
    Swal.fire({
      title: this.translate.instant("swal_attenc"),
      text: "¿Desea eliminar el archivo Seleccionedo?",
      icon: 'question',
      confirmButtonColor: '#388E3C',
      confirmButtonText: this.translate.instant("swal_yes_delete"),
      showCancelButton: true,
      cancelButtonColor: '#D32F2F',
      cancelButtonText: this.translate.instant("swal_cancel"),
    }).then(
      (result) => {
        if (result.isConfirmed) {
          this.filespayOrder.splice(posicion, 1);
          this.docsOrdPayAnexos.splice(posicion, 1);
          this.ordPayAnexosNames.splice(posicion, 1);
          console.log(this.docsOrdPayAnexos.length);
        }
      }
    );
  }

  get validate_pago_for_nomina_efectivo(): Boolean {
    const validacion_importe = this.pay_order_importe > 0 && this.validator.filtroNum(this.pay_order_importe) == true;
    const validacion_fecha_contabilizacion = this.pay_order_fecha_contabilizacion != "" && this.validator.filtroFecha(this.pay_order_fecha_contabilizacion);

    const mnd = this.catalogo_monedas_api.find((row: any) => row.code === this.pay_order_moneda_code);
    const validacion_moneda = this.pay_order_moneda_code != '' && this.validator.filtroAlfaNumerico(this.pay_order_moneda_code) == true && typeof mnd !== 'undefined';

    const validacion_tipo_cambio = this.pay_order_tipo_cambio > 0 && this.validator.filtroNum(this.pay_order_tipo_cambio) == true;

    const caja_list = this.listaCajasRegistradas.filter((row: any) => row.select_for_pagos === true);
    const cuent_list = this.listaCuentasBancarias.filter((row: any) => row.select_for_pagos === true);
    const moned_list = this.listaCuentasMonederoElectronico.filter((row: any) => row.select_for_pagos === true);
    const sald_list = this.ordenes_pago_listaProceso_prv_saldos_a_favor.filter((row: any) => row.select_for_pagos === true);
    const validacion_salida_dinero = (typeof caja_list !== 'undefined' && caja_list.length > 0) || (typeof cuent_list !== 'undefined' && cuent_list.length > 0) || (typeof moned_list !== 'undefined' && moned_list.length > 0);// || (this.proveedorAnticipoaplicado > 0) || (sald_list !== 'undefined' && sald_list.length > 0);

    var importe_registrado_por_pagar = 0;
    const pagar_list = this.ordenes_pago_listaProceso.filter((row: any) => row.importe_por_pagar != "0.00");
    if (pagar_list.length == this.ordenes_pago_listaProceso.length) {
      this.ordenes_pago_listaProceso.forEach((row: any) => {
        importe_registrado_por_pagar += parseFloat(row.importe_por_pagar);
      });
    }
    const validacion_pagando = pagar_list.length == this.ordenes_pago_listaProceso.length && importe_registrado_por_pagar > 0 && this.pay_order_importe >= importe_registrado_por_pagar;

    const validacion_observacion = this.pay_order_observacion != "" && this.validator.strFilter(this.pay_order_observacion) == true && this.pay_order_observacion.length >= 4;
    const validacion_documents = this.ordPayAnexosNames.length > 0;

    return validacion_fecha_contabilizacion && validacion_importe && validacion_moneda && validacion_tipo_cambio && validacion_salida_dinero && validacion_pagando && validacion_observacion && validacion_documents;
    //this.ordPay_validate_to_save = true;
  }

  onSavePagoNominaEfectivo(form: NgForm): void {
    Swal.fire({
      title: this.translate.instant("swal_attenc"),
      text: this.translate.instant("swal_insert"),
      icon: 'warning',
      confirmButtonColor: '#388E3C',
      confirmButtonText: this.translate.instant("swal_yes_insert"),
      showCancelButton: true,
      cancelButtonColor: '#D32F2F',
      cancelButtonText: this.translate.instant("swal_cancel"),
    }).then((result) => {
      if (result.isConfirmed) {
        this.orden_pago_nomina_efectivo_form = false;
        const caja_list = this.listaCajasRegistradas.filter((row: any) => row.select_for_pagos === true);
        const cuent_list = this.listaCuentasBancarias.filter((row: any) => row.select_for_pagos === true);
        const moned_list = this.listaCuentasMonederoElectronico.filter((row: any) => row.select_for_pagos === true);
        //const sald_list = this.ordenes_pago_listaProceso_prv_saldos_a_favor.filter((row:any) => row.select_for_pagos === true);
        this.ordenPago.confirmaDispersionNomina(
          this.orden_pago_nomina_op_token,
          this.orden_pago_nomina_periodo_token,
          this.pay_order_importe,
          this.pay_order_fecha_contabilizacion,
          caja_list,
          cuent_list,
          moned_list,

          //this.proveedorAnticipoaplicado,
          //sald_list,
          //proveedor
          //this.ordenes_pago_listaProceso_prv_token,
          //calculo_total

          this.calculaTotalSaldo(),
          this.pay_order_moneda_code,
          this.pay_order_tipo_cambio,
          this.pay_order_forma_pago,
          this.ordenes_pago_listaProceso,
          this.pay_order_observacion,
          this.docsOrdPayAnexos).subscribe(
            response => {
              let translate_response = this.translate.instant(response.message);
              if (response.status == 'success') {
                setTimeout(function () {
                  Swal.fire({
                    position: 'center',
                    icon: 'success',
                    title: translate_response,
                    showConfirmButton: false,
                    timer: 3000
                  })
                }, 1000);
                this.orden_pago_nomina_efectivo_ver = false;
                this.orden_pago_nomina_efectivo_form = false;

                this.calculaTotalSaldo();
                switch (this.indicadorOrdLib) {
                  case "este_mes":
                    this.lista_gral_dispersion_mes();
                    this.lista_dispersion_pend_mes();
                    this.lista_dispersion_liberadas_mes();
                    this.lista_dispersion_terminadas_mes();
                    break;
                  case "mes_anterior":
                    this.lista_gral_dispersion_mes_ant();
                    this.lista_dispersion_pend_mes_ant();
                    this.lista_dispersion_liberadas_mes_ant();
                    this.lista_dispersion_terminadas_mes_ant();
                    break;
                  case "otras_fechas":
                    this.lista_gral_dispersion_periodo();
                    this.lista_dispersion_pend_periodo();
                    this.lista_dispersion_liberadas_periodo();
                    this.lista_dispersion_terminadas_periodo();
                    break;
                  case "all_partidas":
                    this.lista_gral_dispersion_all_registros();
                    this.lista_dispersion_pend_all_registros();
                    this.lista_dispersion_liberadas_all_registros();
                    this.lista_dispersion_terminadas_all_registros();
                    break;
                  default:
                    break;
                }
                this.showCajasRegistradas();
                this.getCuentasBancarias();
                this.getMonederosElectronicos();
                form.reset();
                form.resetForm();
                this.limpiaSeccionPagos();
                this.formRegistroPagoNominaEF.resetForm();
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
              //console.log(error);
            }
          );
      }
    })
  }

  //nominas en especie
  ordenPagoAdeudoNomiEspecieFormat() {
    var importe_autorizado = 0;
    var moneda_autorizada = "";
    var moneda_autorizada_decimales = "";
    this.ordenes_pago_listaProceso.forEach((row: any) => {
      importe_autorizado += parseFloat(row.nomina_total_en_especie_simple);
      moneda_autorizada = row.nomina_esp_moneda_name;
      const mnd = this.catalogo_monedas_api.find((mon: any) => mon.code === row.nomina_esp_moneda_name);
      moneda_autorizada_decimales = typeof mnd !== 'undefined' ? mnd.decimales : '';
    });
    return "$" + numeral(importe_autorizado).format('0,0.' + '0'.repeat(parseInt(this.pay_order_moneda_decimales > 0 ? this.pay_order_moneda_decimales.toString() : moneda_autorizada_decimales))) + " " + (this.pay_order_moneda_code != '' ? this.pay_order_moneda_code : moneda_autorizada);
  }

  calculaTotalPagandoEspecieNomina() {
    var importe_autorizado = 0;
    var moneda_autorizada = "";
    var moneda_autorizada_decimales = "";
    console.log(this.ordenes_pago_listaProceso);
    this.ordenes_pago_listaProceso.forEach((row: any) => {
      var importe_pagado = 0;
      const lpag = row.lista_pagos_realizados;
      lpag.forEach((pr: any) => {
        const pagado = pr.monto_pago_simple ? parseFloat(pr.monto_pago_simple.toString()) : 0;
        importe_pagado += pagado;
      });
      importe_autorizado += parseFloat(row.importe_por_pagar);
      importe_autorizado += importe_pagado;
      moneda_autorizada = row.nomina_moneda_name;
      const mnd = this.catalogo_monedas_api.find((mon: any) => mon.code === row.nomina_moneda_name);
      moneda_autorizada_decimales = typeof mnd !== 'undefined' ? mnd.decimales : '';
    });
    return numeral(importe_autorizado).format('0,0.' + '0'.repeat(parseInt(this.pay_order_moneda_decimales > 0 ? this.pay_order_moneda_decimales.toString() : moneda_autorizada_decimales))) + " " + (this.pay_order_moneda_code != '' ? this.pay_order_moneda_code : moneda_autorizada);
  }

  calculaTotalEspecieNominaSaldo() {
    var total_por_pagar = 0;
    var moneda_autorizada = "";
    var moneda_autorizada_decimales = "";
    this.ordenes_pago_listaProceso.forEach((row: any) => {
      total_por_pagar += parseFloat(row.importe_por_pagar);
      moneda_autorizada = row.nomina_moneda_name;
      const mnd = this.catalogo_monedas_api.find((mon: any) => mon.code === row.nomina_moneda_name);
      moneda_autorizada_decimales = typeof mnd !== 'undefined' ? mnd.decimales : '';
    });

    var saldo_restante = parseFloat(this.pay_order_importe.toString()) - total_por_pagar;
    return numeral(saldo_restante).format('0,0.' + '0'.repeat(parseInt(this.pay_order_moneda_decimales > 0 ? this.pay_order_moneda_decimales.toString() : moneda_autorizada_decimales))) + " " + (this.pay_order_moneda_code != '' ? this.pay_order_moneda_code : moneda_autorizada);
  }

  listar_pago_nomi_na_especie_simple(token_ordenPago: string, token_nominas_especie: string) {
    this.ordenPago.pagoNominaEspecieDesglose(token_ordenPago, token_nominas_especie).subscribe(
      response => {
        if (response.status == 'success') {
          console.log(response);
          this.orden_pago_nomina_especie_ver = true;
          this.orden_pago_nomina_especie_form = true;
          this.limpiaSeccionPagos();
          this.orden_pago_nomina_op_token = token_ordenPago;
          this.orden_pago_nomina_especie_token = token_nominas_especie;
          this.ordenes_pago_listaProceso = response.desglose;
          this.showCajasRegistradas();
          this.getCuentasBancarias();
          this.getMonederosElectronicos();
          this.monedas_lista();
        }
      },
      error => {
        console.log(error);
      }
    );

  }

  get validate_pago_for_nomina_especie(): Boolean {
    const validacion_importe = this.pay_order_importe > 0 && this.validator.filtroNum(this.pay_order_importe) == true;
    const validacion_fecha_contabilizacion = this.pay_order_fecha_contabilizacion != "" && this.validator.filtroFecha(this.pay_order_fecha_contabilizacion);

    const mnd = this.catalogo_monedas_api.find((row: any) => row.code === this.pay_order_moneda_code);
    const validacion_moneda = this.pay_order_moneda_code != '' && this.validator.filtroAlfaNumerico(this.pay_order_moneda_code) == true && typeof mnd !== 'undefined';

    const validacion_tipo_cambio = this.pay_order_tipo_cambio > 0 && this.validator.filtroNum(this.pay_order_tipo_cambio) == true;

    const caja_list = this.listaCajasRegistradas.filter((row: any) => row.select_for_pagos === true);
    const cuent_list = this.listaCuentasBancarias.filter((row: any) => row.select_for_pagos === true);
    const moned_list = this.listaCuentasMonederoElectronico.filter((row: any) => row.select_for_pagos === true);
    const sald_list = this.ordenes_pago_listaProceso_prv_saldos_a_favor.filter((row: any) => row.select_for_pagos === true);
    const validacion_salida_dinero = (typeof caja_list !== 'undefined' && caja_list.length > 0) || (typeof cuent_list !== 'undefined' && cuent_list.length > 0) || (typeof moned_list !== 'undefined' && moned_list.length > 0);// || (this.proveedorAnticipoaplicado > 0) || (sald_list !== 'undefined' && sald_list.length > 0);

    var importe_registrado_por_pagar = 0;
    const pagar_list = this.ordenes_pago_listaProceso.filter((row: any) => row.importe_por_pagar != "0.00");
    if (pagar_list.length == this.ordenes_pago_listaProceso.length) {
      this.ordenes_pago_listaProceso.forEach((row: any) => {
        importe_registrado_por_pagar += parseFloat(row.importe_por_pagar);
      });
    }
    const validacion_pagando = pagar_list.length == this.ordenes_pago_listaProceso.length && importe_registrado_por_pagar > 0 && this.pay_order_importe >= importe_registrado_por_pagar;

    const validacion_observacion = this.pay_order_observacion != "" && this.validator.strFilter(this.pay_order_observacion) == true && this.pay_order_observacion.length >= 4;
    const validacion_documents = this.ordPayAnexosNames.length > 0;

    return validacion_fecha_contabilizacion && validacion_importe && validacion_moneda && validacion_tipo_cambio && validacion_salida_dinero && validacion_pagando && validacion_observacion && validacion_documents;
    //this.ordPay_validate_to_save = true;
  }

  onSavePagoNominaEspecie(form: NgForm): void {
    Swal.fire({
      title: this.translate.instant("swal_attenc"),
      text: this.translate.instant("swal_insert"),
      icon: 'warning',
      confirmButtonColor: '#388E3C',
      confirmButtonText: this.translate.instant("swal_yes_insert"),
      showCancelButton: true,
      cancelButtonColor: '#D32F2F',
      cancelButtonText: this.translate.instant("swal_cancel"),
    }).then((result) => {
      if (result.isConfirmed) {
        const caja_list = this.listaCajasRegistradas.filter((row: any) => row.select_for_pagos === true);
        const cuent_list = this.listaCuentasBancarias.filter((row: any) => row.select_for_pagos === true);
        const moned_list = this.listaCuentasMonederoElectronico.filter((row: any) => row.select_for_pagos === true);
        //const sald_list = this.ordenes_pago_listaProceso_prv_saldos_a_favor.filter((row:any) => row.select_for_pagos === true);
        this.ordenPago.confirmaPagoEspecieNomina(
          this.orden_pago_nomina_op_token,
          this.orden_pago_nomina_especie_token,
          this.pay_order_importe,
          this.pay_order_fecha_contabilizacion,
          caja_list,
          cuent_list,
          moned_list,
          this.calculaTotalSaldo(),
          this.pay_order_moneda_code,
          this.pay_order_tipo_cambio,
          this.pay_order_forma_pago,
          this.ordenes_pago_listaProceso,
          this.pay_order_observacion,
          this.docsOrdPayAnexos).subscribe(
            response => {
              let translate_response = this.translate.instant(response.message);
              if (response.status == 'success') {
                setTimeout(function () {
                  Swal.fire({
                    position: 'center',
                    icon: 'success',
                    title: translate_response,
                    showConfirmButton: false,
                    timer: 3000
                  })
                }, 1000);
                this.orden_pago_nomina_especie_ver = false;
                this.orden_pago_nomina_especie_form = false;
                this.calculaTotalSaldo();
                switch (this.indicadorOrdLib) {
                  case "este_mes":
                    this.lista_gral_dispersion_mes();
                    this.lista_dispersion_pend_mes();
                    this.lista_dispersion_liberadas_mes();
                    this.lista_dispersion_terminadas_mes();
                    break;
                  case "mes_anterior":
                    this.lista_gral_dispersion_mes_ant();
                    this.lista_dispersion_pend_mes_ant();
                    this.lista_dispersion_liberadas_mes_ant();
                    this.lista_dispersion_terminadas_mes_ant();
                    break;
                  case "otras_fechas":
                    this.lista_gral_dispersion_periodo();
                    this.lista_dispersion_pend_periodo();
                    this.lista_dispersion_liberadas_periodo();
                    this.lista_dispersion_terminadas_periodo();
                    break;
                  case "all_partidas":
                    this.lista_gral_dispersion_all_registros();
                    this.lista_dispersion_pend_all_registros();
                    this.lista_dispersion_liberadas_all_registros();
                    this.lista_dispersion_terminadas_all_registros();
                    break;
                  default:
                    break;
                }

                this.showCajasRegistradas();
                this.getCuentasBancarias();
                this.getMonederosElectronicos();
                form.reset();
                form.resetForm();
                this.limpiaSeccionPagos();
                this.formRegistroPagoESNomina.resetForm();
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
              //console.log(error);
            }
          );
      }
    })
  }

  lista_dispersion_terminadas_mes() { }
  lista_dispersion_terminadas_mes_ant() { }
  lista_dispersion_terminadas_periodo() { }
  lista_dispersion_terminadas_all_registros() { }

  lista_nomina_pagos_realizados() {
    this.ordenDisper.lista_general_ordenes_pagosMes().subscribe(
      response => {
        if (response.status == 'success') {
          console.log(response);
          this.list_pagos_done_general = response.lista_pagos_general;
        }
      },
      error => {
        console.log(error);
      }
    );
  }

  pagos_realizados_desglose(token_pagos: any) {
    this.ordenPago.desglosePagoRealizado(token_pagos).subscribe(
      response => {
        if (response.status == 'success') {
          console.log(response);
          this.pago_desglose_ver = true;
          this.pago_desglose_info = response.pagos_realizados;
        }
        if (response.status == 'error') {
          let translate_response = this.translate.instant(response.message);
          Swal.fire({
            position: 'top-end',
            icon: 'warning',
            title: translate_response,
            showConfirmButton: false,
            timer: 3000
          })
        }
      },
      error => { console.log(error); }
    );
  }

  //trabajadores
  listando_catalogo_trabajadores() {
    this.ordenDisper.catalogoNominaTrabajadores().subscribe(
      response => {
        console.log(response);
        if (response.status == 'success') {
          this.catalogo_trabajadores_list = response.empleados;
        }
      }, error => { console.log(error); }
    );
  }

  verDetalleEmpleado(token_empleado_vhum: any) {
    this.trabajador_detail = [];
    //console.log(token_empleado_vhum);
    const trabajador_find = this.catalogo_trabajadores_list.find((row: any) => row.token_empleado_vhum === token_empleado_vhum);
    if (typeof trabajador_find !== 'undefined') {
      this.ordenDisper.dispersion_pagos_trabajador(token_empleado_vhum).subscribe(
        response => {
          console.log(response);
          if (response.status == 'success') {
            this.trabajador_detail_ver = true;
            this.trabajador_detail = response.empleado_info;
            console.log(this.trabajador_detail);
          }
        }, error => { console.log(error); }
      );
    }
  }

  descarga_excel_trab_estado_cuenta(estado_de_cuenta: any) {
    const est_cuenta_acr = estado_de_cuenta.map((payDone: any) => ({
      ...payDone,
      excel_folio_est_cuenta: payDone.tipo_registro_e_cuenta == 'PAGO' ? payDone.pago_folio : (payDone.tipo_registro_e_cuenta == 'CANCELACION' ? payDone.cancelacion_folio : payDone.movimiento_folio),
      excel_forma_pago: payDone.forma_pago_cfdi + " / " + payDone.metodo_pago_cfdi
    }));
    const columnas: ExcelColumnas[] = [
      { label: "folio", field: "excel_folio_est_cuenta", align: "center" },
      { label: this.translate.instant("fecha_cont"), field: "fecha_contabilizacion", align: "center" },
      { label: this.translate.instant("doc_ant"), field: "cancelacion_doc_anterior", align: "center" },
      { label: this.translate.instant("f_pago"), field: "forma_pago_vinculada", align: "center" },
      { label: this.translate.instant("f_m_pago_cfdi"), field: "excel_forma_pago", align: "center" },
      { label: this.translate.instant("observ"), field: "observacionesPago", align: "left" },
      { label: this.translate.instant("total_import"), field: "monto_pago", align: "right" },
      { label: this.translate.instant("mon_tipo_cambio"), field: "tipo_cambio_movimiento", align: "right" },
      { label: "debe", field: "estado_cuenta_debe_format", align: "right" },
      { label: "haber", field: "estado_cuenta_haber_format", align: "right" },
      { label: "saldo", field: "estado_cuenta_saldo_format", align: "right" }
    ];
    this.servXlsx.descarga_xlsx_documento(est_cuenta_acr, columnas, 'Estado de cuenta de acreedores', 'estado_de_cuenta_de_acreedores.xlsx');
  }
}
