import { ChangeDetectorRef, Component, OnDestroy, OnInit } from '@angular/core';
import { ValidatorServService } from '../../../servicios/validator-serv.service';
import { TranslateService } from '@ngx-translate/core';
import { SentinelArkManager } from '../../../servicios/sentinel-ark-manager';
import { DescargaExcel } from '../../../servicios/descarga-excel';
import { ComunicacionInternaService } from '../../../servicios/comunicacion-interna.service';
import { Usuarios } from '../../../modelos/Usuarios';
import Swal from 'sweetalert2';

@Component({
  selector: 'app-contabilidad-solicitudes-cancelacion',
  standalone: false,
  templateUrl: './contabilidad-solicitudes-cancelacion.component.html',
  styleUrls: [
    '../../../styles/listas_ps.css',
    '../../../styles/datatable.css',
    '../../../styles/tabs.css',
    '../../../styles/input_group.css',
    '../../../styles/buttons.css',
    '../../../styles/modals.css',
    '../../../styles/cabecera.css',
    '../../../styles/clientes.css',
    '../../../styles/collapsible.css',
    '../../../styles/encabezados.css',
    '../../../styles/buscador.css',
    '../../../styles/radioButtons.css',
    '../../../styles/paginador.css',
    '../../../styles/breadcrumb.css',
    '../../../styles/dropdown.css',
    '../../../styles/canvas.css',
    '../../../styles/loading.css',
    '../../../styles/navegador.css',
    '../../../styles/landing.css',
    '../../../styles/colores.css',
    '../../../styles/explain.css',
    '../../../styles/switches.css',
    './contabilidad.css',
    './contabilidad-solicitudes-cancelacion.component.css'
  ]
})
export class ContabilidadSolicitudesCancelacionComponent implements OnInit, OnDestroy {
  public usuario: Usuarios;
  public identidad: any;
  list_cancel_soli: any = [];
  indicador_cancel_soli:'hoy'|'esta_semana'|'este_mes'|'mes_anterior'|'otras_fechas'|'all_partidas' = 'hoy';
  rangoPeriodoCancelSoli: Date[] | undefined;

  desglose_solicitud_cancelacion: any = [];
  windowSoliCancelacionInfo:boolean = false;
  desglose_solicitud_detalle: any = [];
  desglose_solicitud_confirmado:boolean = false;

  constructor(
    private validator: ValidatorServService,
    private translate: TranslateService,
    private sentinela: SentinelArkManager,
    private servXlsx: DescargaExcel,
    private relInterna: ComunicacionInternaService,
    private cd: ChangeDetectorRef) {
    this.translate.setDefaultLang('en');
    this.usuario = new Usuarios(1, "", "", "", "", "", "", "", 1, 1, "", "", "", "");
    this.identidad = this.sentinela.getIdentifUsuario();
  }

  ngOnInit(): void {
    this.ver_solicitudes_cancelacion('hoy');
  }

  lista_solicitudes_cancelacion() {
    this.ver_solicitudes_cancelacion(this.indicador_cancel_soli);
  }

  ver_solicitudes_cancelacion(filtro: 'hoy'|'esta_semana'|'este_mes'|'mes_anterior'|'otras_fechas'|'all_partidas') {
    this.indicador_cancel_soli = filtro;
    let periodo_inicio = '';
    let periodo_fin = '';

    if (filtro == 'otras_fechas') {
      var cont_cancelaciones_otras_fechas = document.getElementById("cont_cancelaciones_otras_fechas");
      if (this.rangoPeriodoCancelSoli && this.rangoPeriodoCancelSoli.length === 2) {
        const dateInicio = this.rangoPeriodoCancelSoli[0];
        const dateFin = this.rangoPeriodoCancelSoli[1];
        if (dateInicio && dateFin) {
          periodo_inicio = dateInicio.toISOString().split('T')[0];
          periodo_fin = dateFin.toISOString().split('T')[0];
          this.validator.correctoInputRow(cont_cancelaciones_otras_fechas);
        } else {
          this.validator.errorInputRow(cont_cancelaciones_otras_fechas);
          return;
        }
      } else {
        this.validator.errorInputRow(cont_cancelaciones_otras_fechas);
        return;
      }
    }
  }

  private procesarRespuestaSoliCan(response: any) {
    if (response.status === 'success') {
      this.list_cancel_soli = response.solicitudes;
      this.cd.detectChanges();
    } else {
      this.list_cancel_soli = [];
    }
  }

  private manejarErrorSoliCan(error: any) {
    console.error('Error al cargar la lista solicitudes de cancelación:', error);
    this.list_cancel_soli = [];
  }

  detalle_solicitud_de_cancelacion(canc: any) {
    this.desglose_solicitud_cancelacion = [];
    this.desglose_solicitud_cancelacion.push(canc);
    this.windowSoliCancelacionInfo = true;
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
  }

  confirmaCancelacion(cancel_soli_token: any, f_contabilizacion: any, comentarios_confirma_cancelacion: any) {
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
      }
    })
  }

  ngOnDestroy() {
  }
}
