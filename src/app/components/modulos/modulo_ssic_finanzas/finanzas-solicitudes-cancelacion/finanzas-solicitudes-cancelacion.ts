import { ChangeDetectorRef, Component } from '@angular/core';
import { Usuarios } from '../../../../modelos/Usuarios';
import { OrdenPagoService } from '../../../../servicios/ssic/orden-pago.service';
import { ValidatorServService } from '../../../../servicios/validator-serv.service';
import { TranslateService } from '@ngx-translate/core';
import { SentinelArkManager } from '../../../../servicios/sentinel-ark-manager';
import { DescargaExcel } from '../../../../servicios/descarga-excel';
import Swal from 'sweetalert2';
import { ComunicacionInternaService } from '../../../../servicios/comunicacion-interna.service';
import { NominaDispersionService } from '../../../../servicios/ssic/nomina-dispersion-service';

@Component({
  selector: 'fnzs_op_pagos_cancelaciones',
  standalone: false,
  templateUrl: './finanzas-solicitudes-cancelacion.html',
  styleUrls: [
    '../../../../styles/listas_ps.css',
    '../../../../styles/datatable.css',
    '../../../../styles/tabs.css',
    '../../../../styles/input_group.css',
    '../../../../styles/buttons.css',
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
    './finanzas-solicitudes-cancelacion.css',
  ]
})
export class FinanzasSolicitudesDeCancelacion {
  public usuario: Usuarios;
  public identidad: any;
  solicitudes_cancelacion: any = [];
  indicadorSoliCancel:'hoy'|'esta_semana'|'este_mes'|'mes_anterior'|'otras_fechas'|'all_partidas' = 'hoy';
  rangoPeriodoSoliCancel: Date[] | undefined;

  desglose_solicitud_cancelacion: any = [];
  windowSoliCancelacionPagoInfo:boolean = false;
  desglose_solicitud_cancel_pago: any = [];
  desglose_solicitud_cancel_mov_acreedor: any = [];
  desglose_solicitud_cancel_activ_movim: any = [];
  expandedCancelPago: { [s: string]: boolean } = {};

  windowSoliCancelacionOrdenPagoInfo:boolean = false;
  desgloseSoliCancelacionOrdenPago: any = [];
  //expandedCancelOrdenPago: { [s: string]: boolean } = {};
  //expandedCancelacionPagos: { [s: string]: boolean } = {};

  windowSoliCancelacionReembolsoInfo:boolean = false;
  desglose_solicitud_cancelacion_acreedor: any = [];
  desglose_solicitud_cancelacion_compras: any = [];
  desglose_solicitud_cancelacion_orden_pago: any = [];
  expandedCancelOrdenPago: { [s: string]: boolean } = {};
  expandedCancelacionPagos: { [s: string]: boolean } = {};

  windowSoliCancelacionMCPInfo:boolean = false;
  desgloseSoliCancelacionMCP: any = [];

  windowSoliCancelacionPagoDispersionInfo:boolean = false;
  desgloseSoliCancelacionDispersionPago: any = [];

  windowSoliCancelacionOrdenDispersionEfectivoInfo:boolean = false;
  desgloseSoliCancelacionDispersionEfectivo: any = [];
  
  windowSoliCancelacionOrdenDispersionEspecieInfo:boolean = false;
  desgloseSoliCancelacionDispersionEspecie: any = [];

  constructor(
    private ordenPago: OrdenPagoService,
    private ordenDisper: NominaDispersionService,
    private validator: ValidatorServService,
    private translate: TranslateService,
    private sentinela: SentinelArkManager,
    private servXlsx: DescargaExcel,
    private relInterna: ComunicacionInternaService,
    private cd: ChangeDetectorRef) {
    translate.setDefaultLang('en');
    this.usuario = new Usuarios(1, "", "", "", "", "", "", "", 1, 1, "", "", "", "");
    this.identidad = this.sentinela.getIdentifUsuario();
  }

  ngOnInit(): void {
    this.getRespuestaOrdSeccionModule();
  }

  getRespuestaOrdSeccionModule() {
    this.relInterna.mensajeOrdSeccionModule$.subscribe(
      (mensaje: any) => {
        if (mensaje == "seccion_op_soli_cancelacion") {
          console.log(mensaje);
          if (this.solicitudes_cancelacion.length === 0) this.ver_solicitudes_cancelacion('hoy');
        }
      }
    );
  }

  lista_solicitudes_cancelacion() {
    this.ver_solicitudes_cancelacion(this.indicadorSoliCancel);
  }

  ver_solicitudes_cancelacion(filtro: 'hoy'|'esta_semana'|'este_mes'|'mes_anterior'|'otras_fechas'|'all_partidas') {
    this.indicadorSoliCancel = filtro;
    let periodo_inicio = '';
    let periodo_fin = '';

    if (filtro == 'otras_fechas') {
      var pag_cancelaciones_otras_fechas = document.getElementById("pag_cancelaciones_otras_fechas");
      if (this.rangoPeriodoSoliCancel && this.rangoPeriodoSoliCancel.length === 2) {
        const dateInicio = this.rangoPeriodoSoliCancel[0];
        const dateFin = this.rangoPeriodoSoliCancel[1];
        if (dateInicio && dateFin) {
          const validacionInicio = dateInicio && this.validator.filtroFecha(periodo_inicio);
          const validacionFin = dateFin && this.validator.filtroFecha(periodo_fin);
          if (validacionInicio && validacionFin) {
            periodo_inicio = dateInicio.toISOString().split('T')[0];
            periodo_fin = dateFin.toISOString().split('T')[0];
            this.validator.correctoInputRow(pag_cancelaciones_otras_fechas);
          } else {
            this.validator.errorInputRow(pag_cancelaciones_otras_fechas);
          }
        } else {
          this.validator.errorInputRow(pag_cancelaciones_otras_fechas);
          return;
        }
      } else {
        this.validator.errorInputRow(pag_cancelaciones_otras_fechas);
      }
    }

    this.ordenPago.listando_soli_cancelacion_mov_acreedor(filtro,periodo_inicio,periodo_fin).subscribe({
      next: (response) => this.procesarRespuestaSoliCan(response),
      error: (err) => this.manejarErrorSoliCan(err)
    });
  }

  private procesarRespuestaSoliCan(response: any) {
    if (response.status === 'success') {
      this.solicitudes_cancelacion = response.solicitudes;
      this.cd.detectChanges(); // Forzamos detección de cambios si es necesario
    } else {
      this.solicitudes_cancelacion = []; // O manejar mensaje de "sin datos"
    }
  }

  private manejarErrorSoliCan(error: any) {
    console.error('Error al cargar la lista solicitudes de cancelación:', error);
    this.solicitudes_cancelacion = [];
  }

  detalle_solicitud_de_cancelacion(canc: any) {
    switch (canc.tipo_solicitud) {
      case 'PAGO':
        this.solicitud_de_cancelacion_pago(canc);
        break;
      case 'PAGO-NOMINA':
        this.solicitud_de_cancelacion_pago_nomina(canc);
        break;
      case 'ORDEN DE PAGO':
        this.solicitud_de_cancelacion_orden_de_pago(canc);
        break;
      case 'ORDEN DE DISPERSION DE NOMINA EN EFECTIVO':
        this.solicitud_de_cancelacion_nomina_efectivo(canc);
        break;
      case 'ORDEN DE DISPERSION DE NOMINA EN ESPECIE':
        this.solicitud_de_cancelacion_nomina_especie(canc);
        break;
      case 'REEMBOLSO':
        this.solicitud_de_cancelacion_reembolso(canc);
        break;
      case 'CUENTAS PROPIAS':
        this.solicitud_de_cancelacion_mcp(canc);
        break;
    
      default:
        break;
    }
  }

  solicitud_de_cancelacion_pago(canc_soli: any) {
    this.desglose_solicitud_cancelacion = [];
    this.desglose_solicitud_cancelacion.push(canc_soli);

    this.ordenPago.solicitud_cancelacion_pago(canc_soli.cancel_soli_token,canc_soli.doc_anterior_token).subscribe(
      response => {
        console.log(response)
        if (response.status == 'success') {
          this.windowSoliCancelacionPagoInfo = true;
          this.desglose_solicitud_cancel_pago = response.pagos_realizados;
          this.desglose_solicitud_cancel_mov_acreedor = response.info_compras;
          this.desglose_solicitud_cancel_activ_movim = response.info_orden_pago;

          console.log(this.desglose_solicitud_cancel_pago);
          console.log(this.desglose_solicitud_cancel_mov_acreedor);
          console.log(this.desglose_solicitud_cancel_activ_movim);
        } else {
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
      error => {
        console.log(error);
      }
    );
  }

  confirmaCancelPago(cancel_soli_token: any, f_contabilizacion: any, comentarios_confirma_cancelacion: any) {
    console.log(this.desglose_solicitud_cancelacion_orden_pago);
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
        this.ordenPago.confirma_cancelacion_pago(cancel_soli_token, f_contabilizacion, comentarios_confirma_cancelacion).subscribe(
          response => {
            let translate_response = this.translate.instant(response.message);
            if (response.status == 'success') {
              this.lista_solicitudes_cancelacion();
              this.detalle_solicitud_de_cancelacion(cancel_soli_token);
              this.windowSoliCancelacionPagoInfo = false;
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

  solicitud_de_cancelacion_orden_de_pago(canc_soli: any) {
    this.desglose_solicitud_cancelacion = [];
    this.desglose_solicitud_cancelacion.push(canc_soli);

    this.ordenPago.solicitud_cancelacion_orden_pago(canc_soli.cancel_soli_token,canc_soli.doc_anterior_token).subscribe(
      response => {
        if (response.status == 'success') {
          this.windowSoliCancelacionOrdenPagoInfo = true;
          this.desgloseSoliCancelacionOrdenPago = response.orden_pago;
          console.log(this.desgloseSoliCancelacionOrdenPago);
        }
      },
      error => {
        console.log(error);
      }
    );
  }

  confirmaCancelacionOrdenPago(cancel_soli_token: any, f_contabilizacion: any, comentarios_confirma_cancelacion: any) {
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
        this.ordenPago.confirma_cancelacion_orden_pago(cancel_soli_token, f_contabilizacion, comentarios_confirma_cancelacion).subscribe(
          response => {
            let translate_response = this.translate.instant(response.message);
            if (response.status == 'success') {
              this.lista_solicitudes_cancelacion();
              this.detalle_solicitud_de_cancelacion(cancel_soli_token);
              this.windowSoliCancelacionOrdenPagoInfo = false;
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

  solicitud_de_cancelacion_reembolso(canc_soli: any) {
    this.desglose_solicitud_cancelacion = [];
    this.desglose_solicitud_cancelacion.push(canc_soli);

    this.ordenPago.solicitud_cancelacion_reembolso_orden_pago(canc_soli.cancel_soli_token, canc_soli.doc_anterior_token, canc_soli.soli_reem_token, canc_soli.compras_token).subscribe(
      response => {
        if (response.status == 'success') {
          this.windowSoliCancelacionReembolsoInfo = true;
          this.desglose_solicitud_cancelacion_acreedor = response.info_acreedor;
          this.desglose_solicitud_cancelacion_compras = response.info_compras;
          this.desglose_solicitud_cancelacion_orden_pago = response.info_orden_pago;

          console.log(this.desglose_solicitud_cancelacion_acreedor);
          console.log(this.desglose_solicitud_cancelacion_compras);
          console.log(this.desglose_solicitud_cancelacion_orden_pago);
        }
      },
      error => {
        console.log(error);
      }
    );
  }

  solicitaDesvinculacionReembolso(cancel_soli_token: any, f_contabilizacion: any, comentarios_confirma_cancelacion: any) {
    console.log(this.desglose_solicitud_cancelacion_orden_pago);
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
        this.ordenPago.confirma_cancelacion_reembolso_orden_pago(this.desglose_solicitud_cancelacion_orden_pago, cancel_soli_token, f_contabilizacion, comentarios_confirma_cancelacion).subscribe(
          response => {
            let translate_response = this.translate.instant(response.message);
            if (response.status == 'success') {
              this.detalle_solicitud_de_cancelacion(cancel_soli_token);
              this.windowSoliCancelacionReembolsoInfo = false;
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

  solicitud_de_cancelacion_mcp(canc_soli: any) {
    this.desglose_solicitud_cancelacion = [];
    this.desglose_solicitud_cancelacion.push(canc_soli);

    this.ordenPago.solicitud_cancelacion_mcp(canc_soli.cancel_soli_token,canc_soli.doc_anterior_token).subscribe(
      response => {
        if (response.status == 'success') {
          this.windowSoliCancelacionMCPInfo = true;
          this.desgloseSoliCancelacionMCP = response.movimiento_relacionado;
          console.log(this.desgloseSoliCancelacionMCP);
        }
      },
      error => {
        console.log(error);
      }
    );
  }

  confirmaCancelacionMCP(cancel_soli_token: any,movimiento_cp_token:any, f_contabilizacion: any, comentarios_confirma_cancelacion: any) {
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
        this.ordenPago.confirma_cancelacion_mcp(cancel_soli_token,movimiento_cp_token, f_contabilizacion, comentarios_confirma_cancelacion).subscribe(
          response => {
            let translate_response = this.translate.instant(response.message);
            if (response.status == 'success') {
              this.lista_solicitudes_cancelacion();
              this.detalle_solicitud_de_cancelacion(cancel_soli_token);
              this.windowSoliCancelacionMCPInfo = false;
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

  solicitud_de_cancelacion_pago_nomina(canc_soli: any) {
    this.desglose_solicitud_cancelacion = [];
    this.desglose_solicitud_cancelacion.push(canc_soli);

    this.ordenDisper.solicitud_cancelacion_pago_nomina(canc_soli.cancel_soli_token,canc_soli.doc_anterior_token).subscribe(
      response => {
        console.log(response)
        if (response.status == 'success') {
          this.windowSoliCancelacionPagoDispersionInfo = true;
          this.desgloseSoliCancelacionDispersionPago = response.pagos_realizados;
          //this.desglose_solicitud_cancel_mov_acreedor = response.info_compras;
          //this.desglose_solicitud_cancel_activ_movim = response.info_orden_pago;

          console.log(this.desglose_solicitud_cancel_pago);
          //console.log(this.desglose_solicitud_cancel_mov_acreedor);
          //console.log(this.desglose_solicitud_cancel_activ_movim);
        } else {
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
      error => {
        console.log(error);
      }
    );
  }

  confirmaCancelPagoNomina(cancel_soli_token: any, f_contabilizacion: any, comentarios_confirma_cancelacion: any) {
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
        this.ordenDisper.confirmar_cancelacion_pago_nomina(cancel_soli_token, f_contabilizacion, comentarios_confirma_cancelacion).subscribe(
          response => {
            let translate_response = this.translate.instant(response.message);
            if (response.status == 'success') {
              this.lista_solicitudes_cancelacion();
              this.detalle_solicitud_de_cancelacion(cancel_soli_token);
              this.desgloseSoliCancelacionDispersionPago = false;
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

  solicitud_de_cancelacion_nomina_efectivo(canc_soli: any) {
    this.desglose_solicitud_cancelacion = [];
    this.desglose_solicitud_cancelacion.push(canc_soli);

    this.ordenDisper.solicitud_cancelacion_orden_dispersion_nomina_efectivo(canc_soli.cancel_soli_token,canc_soli.doc_anterior_token).subscribe(
      response => {
        if (response.status == 'success') {
          this.windowSoliCancelacionOrdenDispersionEfectivoInfo = true;
          this.desgloseSoliCancelacionDispersionEfectivo = response.orden_pago;
          console.log(this.desgloseSoliCancelacionDispersionEfectivo);
        }
      },
      error => {
        console.log(error);
      }
    );
  }

  confirmaCancelacionOrdenDispersionNominaEfectivo(cancel_soli_token: any, f_contabilizacion: any, comentarios_confirma_cancelacion: any) {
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
        this.ordenDisper.confirmar_cancelacion_orden_dispersion_nomina_efectivo(cancel_soli_token, f_contabilizacion, comentarios_confirma_cancelacion).subscribe(
          response => {
            let translate_response = this.translate.instant(response.message);
            if (response.status == 'success') {
              this.lista_solicitudes_cancelacion();
              this.detalle_solicitud_de_cancelacion(cancel_soli_token);
              this.windowSoliCancelacionOrdenDispersionEfectivoInfo = false;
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

  solicitud_de_cancelacion_nomina_especie(canc_soli: any) {
    this.desglose_solicitud_cancelacion = [];
    this.desglose_solicitud_cancelacion.push(canc_soli);

    this.ordenDisper.solicitud_cancelacion_orden_dispersion_nomina_especie(canc_soli.cancel_soli_token,canc_soli.doc_anterior_token).subscribe(
      response => {
        if (response.status == 'success') {
          this.windowSoliCancelacionOrdenDispersionEspecieInfo = true;
          this.desgloseSoliCancelacionDispersionEspecie = response.orden_pago;
          console.log(this.desgloseSoliCancelacionDispersionEspecie);
        }
      },
      error => {
        console.log(error);
      }
    );
  }

  confirmaCancelacionOrdenDispersionNominaEspecie(cancel_soli_token: any, f_contabilizacion: any, comentarios_confirma_cancelacion: any) {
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
        this.ordenDisper.confirmar_cancelacion_orden_dispersion_nomina_especie(cancel_soli_token, f_contabilizacion, comentarios_confirma_cancelacion).subscribe(
          response => {
            let translate_response = this.translate.instant(response.message);
            if (response.status == 'success') {
              this.lista_solicitudes_cancelacion();
              this.detalle_solicitud_de_cancelacion(cancel_soli_token);
              this.windowSoliCancelacionOrdenDispersionEspecieInfo = false;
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

  toggleCancelPagos(row: any) {
    const isExpanded = !!this.expandedCancelacionPagos[row.folio_pagos];
    this.expandedCancelacionPagos = {};
    if (!isExpanded) {
      this.expandedCancelacionPagos[row.folio_pagos] = true;
    }
  }

  rExpandCancelPagos(row: any): boolean {
    return !!this.expandedCancelacionPagos[row.folio_pagos];
  }

  confirmaCancelacionFechaCont(event: any, cancel_soli_token: any) {
    const canc_comfirm = this.desglose_solicitud_cancelacion.find((canc: any) => canc.cancel_soli_token === cancel_soli_token);
    const validacion = event.value != "" && this.validator.filtroFecha(event.value);
    canc_comfirm.f_contab_confirma_cancelacion = validacion ? event.value : '';
    validacion ? this.validator.correctoInputRow(event) : this.validator.errorInputRow(event);
  }

  confirmaCancelacionObserva(event: any, cancel_soli_token: any) {
    const canc_comfirm = this.desglose_solicitud_cancelacion.find((canc: any) => canc.cancel_soli_token === cancel_soli_token);
    const validacion = event.value != "" && this.validator.strFilter(event.value) == true && event.value.length >= 4;
    canc_comfirm.comentarios_confirma_cancelacion = validacion ? event.value : "";
    validacion ? this.validator.correctoInputRow(event) : this.validator.errorInputRow(event);
    console.log(canc_comfirm.comentarios_confirma_cancelacion);
    console.log("this.desglose_solicitud_cancelacion " + this.desglose_solicitud_cancelacion);
  }
}
