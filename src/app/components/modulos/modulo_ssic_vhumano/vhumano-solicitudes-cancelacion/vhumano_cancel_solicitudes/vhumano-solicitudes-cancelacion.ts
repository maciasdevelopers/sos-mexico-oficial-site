import { ChangeDetectorRef, Component, OnDestroy, OnInit } from '@angular/core';
import { ValidatorServService } from '../../../../../servicios/shared/forms/validator-serv.service';
import { SentinelArkManager } from '../../../../../servicios/shared/security/sentinel-ark-manager';
import { ComunicacionInternaService } from '../../../../../servicios/shared/communications/comunicacion-interna.service';
import { Usuarios } from '../../../../../modelos/Usuarios';
import { VhumanoCancelacionesService } from '../../../../../servicios/modulo_ssic_vhumano/vhumano-cancelaciones-service';
import { Subject } from 'rxjs';

@Component({
  selector: 'vhumano_cancelacion_solicitudes',
  standalone: false,
  templateUrl: './vhumano-solicitudes-cancelacion.html',
  styleUrls: [
    '../../../../../styles/listas_ps.css',
    '../../../../../styles/datatable.css',
    '../../../../../styles/tabs.css',
    '../../../../../styles/input_group.css',
    '../../../../../styles/buttons.css',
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
    '../../../../../styles/field_header.css',
    '../../../../../styles/switches.css',
    '../../../../../styles/cards.css',
    '../../vhumano.css',
    './vhumano-solicitudes-cancelacion.css'
  ],
})
export class VHumanoSolicitudesCancelacion implements OnInit, OnDestroy {
  public usuario: Usuarios;
  public identidad: any;
  list_cancel_soli: any = [];
  indicador_cancel_soli:'hoy'|'esta_semana'|'este_mes'|'mes_anterior'|'otras_fechas'|'all_partidas' = 'hoy';
  rangoPeriodoCancelSoli: Date[] | undefined;
  private destruir$ = new Subject<void>();

  desglose_solicitud_cancelacion: any = [];
  windowSoliCancelacionNominaEFInfo:boolean = false;
  windowSoliCancelacionAsimilados:boolean = false;
  windowSoliCancelacionISN:boolean = false;
  windowSoliCancelacionIMSS:boolean = false;
  
  constructor(
    private vhumCancelServ: VhumanoCancelacionesService,
    private validator: ValidatorServService,
    private sentinela: SentinelArkManager,
    private relInterna: ComunicacionInternaService,
    private cd: ChangeDetectorRef
  ) {
    this.usuario = new Usuarios(1, "", "", "", "", "", "", "", 1, 1, "", "", "", "");
    this.identidad = this.sentinela.getIdentifUsuario();
  }

  ngOnInit(): void {
    this.ver_solicitudes_cancelacion('hoy');
  }
  
  alConfirmarCancelacion() {
    // 1. Cierras las ventanas abiertas
    this.windowSoliCancelacionNominaEFInfo = false;
    this.windowSoliCancelacionAsimilados = false;
    this.windowSoliCancelacionISN = false;
    this.windowSoliCancelacionIMSS = false;
  
    // 2. Recargas la tabla manteniendo el filtro de fecha actual
    this.lista_solicitudes_cancelacion();
  }

  getRespuestaOrdSeccionModule() {
    this.relInterna.mensajeSoliCancelVHUM$.subscribe(
      (mensaje: any) => {
        if (mensaje == "vhum_cancelacion_realizada") {
          //console.log(mensaje);
          if (this.list_cancel_soli.length === 0) this.ver_solicitudes_cancelacion('hoy');
        }
      }
    );
  }

  lista_solicitudes_cancelacion() {
    this.ver_solicitudes_cancelacion(this.indicador_cancel_soli);
  }

  ver_solicitudes_cancelacion(filtro: 'hoy'|'esta_semana'|'este_mes'|'mes_anterior'|'otras_fechas'|'all_partidas') {
    this.indicador_cancel_soli = filtro;
    let periodo_inicio = '';
    let periodo_fin = '';

    if (filtro == 'otras_fechas') {
      var eegr_cancelaciones_otras_fechas = document.getElementById("eegr_cancelaciones_otras_fechas");
      if (this.rangoPeriodoCancelSoli && this.rangoPeriodoCancelSoli.length === 2) {
        const dateInicio = this.rangoPeriodoCancelSoli[0];
        const dateFin = this.rangoPeriodoCancelSoli[1];
        if (dateInicio && dateFin) {
          const validacionInicio = dateInicio && this.validator.filtroFecha(periodo_inicio);
          const validacionFin = dateFin && this.validator.filtroFecha(periodo_fin);
          if (validacionInicio && validacionFin) {
            periodo_inicio = dateInicio.toISOString().split('T')[0];
            periodo_fin = dateFin.toISOString().split('T')[0];
            this.validator.correctoInputRow(eegr_cancelaciones_otras_fechas);
          } else {
            this.validator.errorInputRow(eegr_cancelaciones_otras_fechas);
          }
        } else {
          this.validator.errorInputRow(eegr_cancelaciones_otras_fechas);
          return;
        }
      } else {
        this.validator.errorInputRow(eegr_cancelaciones_otras_fechas);
      }
    }

    this.vhumCancelServ.listando_soli_cancelacion_vhum(filtro,periodo_inicio,periodo_fin).subscribe({
      next: (response) => this.procesarRespuestaSoliCan(response),
      error: (err) => this.manejarErrorSoliCan(err)
    });
  }

  private procesarRespuestaSoliCan(response: any) {
    if (response.status === 'success') {
      this.list_cancel_soli = response.solicitudes;
      this.cd.detectChanges(); // Forzamos detección de cambios si es necesario
    } else {
      this.list_cancel_soli = []; // O manejar mensaje de "sin datos"
    }
  }

  private manejarErrorSoliCan(error: any) {
    console.error('Error al cargar la lista solicitudes de cancelación:', error);
    this.list_cancel_soli = [];
  }

  detalle_solicitud_de_cancelacion(canc: any) {
    this.desglose_solicitud_cancelacion = canc;
    switch (canc.tipo_solicitud) {
      case 'nomina':
        this.windowSoliCancelacionNominaEFInfo = true;
        break;
      case 'asimilados':
        this.windowSoliCancelacionAsimilados = true;
        break;
      case 'isn':
        this.windowSoliCancelacionISN = true;
        break;
      case 'imss':
        this.windowSoliCancelacionIMSS = true;
        break;
      default:
        break;
    }
  }

  /*solicitud_de_cancelacion_nomina_especie(canc_soli: any) {
    this.desglose_solicitud_cancelacion = [];
    this.desglose_solicitud_cancelacion.push(canc_soli);
    this.windowSoliCancelacionNominaESPInfo = true;

    this.vhumCancelServ.solicitud_cancelacion_nomina_especie(canc_soli.cancel_soli_token,canc_soli.doc_anterior_token).subscribe(
      response => {
        //console.log(response)
        if (response.status == 'success') {
          this.windowSoliCancelacionNominaESPInfo = true;
          this.desglose_soli_cancel_nomina_especie = response.canceled_nomina_especie; 
          this.desglose_solicitud_cancel_nomina_especie = response.data_nomina_especie;
          //console.log(this.desglose_solicitud_cancel_nomina_especie);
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

  confirmaCancelacionFechaContNomiESP(event: any, cancel_soli_token: any) {
    const canc_comfirm = this.desglose_solicitud_cancelacion.find((canc: any) => canc.cancel_soli_token === cancel_soli_token);
    const validacion = event.value != "" && this.validator.filtroFecha(event.value);
    canc_comfirm.f_contab_confirma_cancelacion = validacion ? event.value : '';
    validacion ? this.validator.correctoInputRow(event) : this.validator.errorInputRow(event);
  }

  confirmaCancelacionObservaNomiESP(event: any, cancel_soli_token: any) {
    const canc_comfirm = this.desglose_solicitud_cancelacion.find((canc: any) => canc.cancel_soli_token === cancel_soli_token);
    const validacion = event.value != "" && this.validator.strFilter(event.value) == true && event.value.length >= 4;
    canc_comfirm.comentarios_confirma_cancelacion = validacion ? event.value : "";
    validacion ? this.validator.correctoInputRow(event) : this.validator.errorInputRow(event);
    //console.log(canc_comfirm.comentarios_confirma_cancelacion);
    //console.log("this.desglose_solicitud_cancelacion " + this.desglose_solicitud_cancelacion);
  }

  confirmaCancelNominaEspecie(cancel_soli_token: any, f_contabilizacion: any, comentarios_confirma_cancelacion: any) {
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
        this.vhumCancelServ.confirma_cancelacion_nomina_especie(cancel_soli_token, f_contabilizacion, comentarios_confirma_cancelacion).subscribe(
          response => {
            let translate_response = this.translate.instant(response.message);
            if (response.status == 'success') {
              this.lista_solicitudes_cancelacion();
              this.detalle_solicitud_de_cancelacion(cancel_soli_token);
              this.windowSoliCancelacionNominaESPInfo = false;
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
  }*/

  ngOnDestroy() {
    this.destruir$.next();
    this.destruir$.complete();
  }
}
