import { ChangeDetectorRef, Component } from '@angular/core';
import { Usuarios } from '../../../../../modelos/Usuarios';
import { OrdenPagoService } from '../../../../../servicios/ssic/orden-pago.service';
import { ValidatorServService } from '../../../../../servicios/validator-serv.service';
import { TranslateService } from '@ngx-translate/core';
import { SentinelArkManager } from '../../../../../servicios/sentinel-ark-manager';
import { DescargaExcel } from '../../../../../servicios/descarga-excel';
import Swal from 'sweetalert2';
import { ComunicacionInternaService } from '../../../../../servicios/comunicacion-interna.service';

@Component({
  selector: 'fnzs_op_pagos_cancelaciones',
  standalone: false,
  templateUrl: './op-pagos-cancelaciones.html',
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
    './op-pagos-cancelaciones.css',
  ]
})
export class OpPagosCancelaciones {
  public usuario: Usuarios;
  public identidad: any;
  solicitudes_cancelacion: any = [];
  indicadorSoliCancel:'este_mes'|'mes_anterior'|'otras_fechas'|'all_partidas' = 'este_mes';
  rangoPeriodoSoliCancel: Date[] | undefined;

  windowSoliCancelacionInfo:boolean = false;
  desglose_solicitud_cancelacion: any = [];
  desglose_solicitud_cancelacion_acreedor: any = [];
  desglose_solicitud_cancelacion_compras: any = [];
  desglose_solicitud_cancelacion_orden_pago: any = [];
  expandedCancelOrdenPago: { [s: string]: boolean } = {};
  expandedCancelacionPagos: { [s: string]: boolean } = {};

  constructor(
    private ordenPago: OrdenPagoService,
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
          if (this.solicitudes_cancelacion.length === 0) this.ver_solicitudes_cancelacion('este_mes');
        }
      }
    );
  }

  lista_ordenes_pago_general() {
    this.ver_solicitudes_cancelacion(this.indicadorSoliCancel);
  }

  ver_solicitudes_cancelacion(filtro: 'este_mes'|'mes_anterior'|'otras_fechas'|'all_partidas') {
    this.indicadorSoliCancel = filtro;
    switch (this.indicadorSoliCancel) {
      case "este_mes":
        this.ordenPago.listando_soli_cancelacion_mov_acreedor().subscribe({
          next: (response) => this.procesarRespuestaSoliCan(response),
          error: (err) => this.manejarErrorSoliCan(err)
        });
        break;
      case "mes_anterior":
        this.ordenPago.listando_soli_cancelacion_mov_acreedor().subscribe({
          next: (response) => this.procesarRespuestaSoliCan(response),
          error: (err) => this.manejarErrorSoliCan(err)
        });
        break;
      case "otras_fechas":
        this.soli_cancel_periodo();
        break;
      case "all_partidas":
        this.ordenPago.listando_soli_cancelacion_mov_acreedor().subscribe({
          next: (response) => this.procesarRespuestaSoliCan(response),
          error: (err) => this.manejarErrorSoliCan(err)
        });
        break;
      default:
        break;
    }
  }

  soli_cancel_periodo() {
    var pag_cancelaciones_otras_fechas = document.getElementById("pag_cancelaciones_otras_fechas");
    if (this.rangoPeriodoSoliCancel && this.rangoPeriodoSoliCancel.length === 2) {
      const fechaInicio = this.rangoPeriodoSoliCancel[0];
      const fechaFin = this.rangoPeriodoSoliCancel[1];
      const periodo_inicio = fechaInicio.toISOString().split('T')[0];
      const periodo_fin = fechaFin.toISOString().split('T')[0];
      const validacionInicio = fechaInicio && this.validator.filtroFecha(periodo_inicio);
      const validacionFin = fechaFin && this.validator.filtroFecha(periodo_fin);
      if (validacionInicio && validacionFin) {
        // Convertimos las fechas a formato yyyy-mm-dd
        console.log("periodo_inicio " + periodo_inicio + " periodo_fin " + periodo_fin);
        //this.ordenPago.listando_soli_cancelacion_mov_acreedor(periodo_inicio, periodo_fin).subscribe({
        //  next: (response) => this.procesarRespuestaSoliCan(response),
        //  error: (err) => this.manejarErrorSoliCan(err)
        //});
      } else {
        this.validator.errorInputRow(pag_cancelaciones_otras_fechas);
      }
    } else {
      this.validator.errorInputRow(pag_cancelaciones_otras_fechas);
    }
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

  detalle_solicitud_de_cancelacion(token_cancel_reem: any) {
    this.desglose_solicitud_cancelacion = [];
    const soli_canc = this.solicitudes_cancelacion.find((canc: any) => canc.token_cancel_reem === token_cancel_reem);
    this.desglose_solicitud_cancelacion.push(soli_canc);

    this.ordenPago.solicitud_cancelacion_orden_pago(soli_canc.token_cancel_reem, soli_canc.reem_cancel_main_token, soli_canc.reem_cancel_soli_token, soli_canc.reem_cancel_compra_vinc_token).subscribe(
      response => {
        if (response.status == 'success') {
          this.windowSoliCancelacionInfo = true;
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

  selectFechaContabilizacionConfirmaCancelacion(event: any, token_cancel_reem: any) {
    const canc_comfirm = this.desglose_solicitud_cancelacion.find((canc: any) => canc.token_cancel_reem === token_cancel_reem);
    const validacion = event.value != "" && this.validator.filtroFecha(event.value);
    canc_comfirm.f_contab_confirma_cancelacion = validacion ? event.value : '';
    validacion ? this.validator.correctoInputRow(event) : this.validator.errorInputRow(event);
  }

  keyupObservaReemConfirmaCancelacion(event: any, token_cancel_reem: any) {
    const canc_comfirm = this.desglose_solicitud_cancelacion.find((canc: any) => canc.token_cancel_reem === token_cancel_reem);
    const validacion = event.value != "" && this.validator.strFilter(event.value) == true && event.value.length >= 4;
    canc_comfirm.comentarios_confirma_cancelacion = validacion ? event.value : "";
    validacion ? this.validator.correctoInputRow(event) : this.validator.errorInputRow(event);
    console.log(canc_comfirm.comentarios_confirma_cancelacion);
    console.log("this.desglose_solicitud_cancelacion " + this.desglose_solicitud_cancelacion);
  }

  solicitaDesvinculacionReembolso(token_cancel_reem: any, f_contabilizacion: any, comentarios_confirma_cancelacion: any) {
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
        this.ordenPago.confirma_cancelacion_orden_pago(this.desglose_solicitud_cancelacion_orden_pago, token_cancel_reem, f_contabilizacion, comentarios_confirma_cancelacion).subscribe(
          response => {
            let translate_response = this.translate.instant(response.message);
            if (response.status == 'success') {
              this.detalle_solicitud_de_cancelacion(token_cancel_reem);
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
}
