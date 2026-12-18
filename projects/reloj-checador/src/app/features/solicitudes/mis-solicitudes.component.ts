import { Component, OnInit } from '@angular/core';
import {
  RelojChecadorService,
  SolicitudAsistencia,
  TipoSolicitud
} from '../../reloj-checador.service';
import { etiquetaEstado, etiquetaSolicitud, fechaLocal } from '../../shared/reloj-labels';

@Component({
  selector: 'app-mis-solicitudes',
  templateUrl: './mis-solicitudes.component.html',
  standalone: false
})
export class MisSolicitudesComponent implements OnInit {
  solicitudesPropias: SolicitudAsistencia[] = [];
  error = '';
  aviso = '';
  cargandoSolicitud = false;
  tipoSolicitud: TipoSolicitud = 'VACACIONES';
  fechaDesdeSolicitud = fechaLocal(new Date());
  fechaHastaSolicitud = fechaLocal(new Date());
  readonly fechaMinimaSolicitud = fechaLocal(new Date());
  horaInicioSolicitud = '';
  horaFinSolicitud = '';
  detalleSolicitud = '';

  constructor(private readonly reloj: RelojChecadorService) {}

  ngOnInit(): void {
    this.cargarSolicitudesPropias();
  }

  get solicitudValida(): boolean {
    if (this.tipoSolicitud === 'VACACIONES') {
      return true;
    }
    const tieneHoraInicio = !!this.horaInicioSolicitud;
    const tieneHoraFin = !!this.horaFinSolicitud;
    if (tieneHoraInicio !== tieneHoraFin) {
      return false;
    }
    if (this.tipoSolicitud === 'CITA_MEDICA') {
      return tieneHoraInicio
        && this.fechaDesdeSolicitud === this.fechaHastaSolicitud
        && this.horaFinSolicitud > this.horaInicioSolicitud;
    }
    return !tieneHoraInicio
      || (this.fechaDesdeSolicitud === this.fechaHastaSolicitud
        && this.horaFinSolicitud > this.horaInicioSolicitud);
  }

  cargarSolicitudesPropias(): void {
    this.error = '';
    this.reloj.solicitudesPropias().subscribe({
      next: response => this.solicitudesPropias = response.solicitudes,
      error: error => this.mostrarError(error)
    });
  }

  cambiarTipoSolicitud(): void {
    if (this.tipoSolicitud === 'CITA_MEDICA') {
      this.fechaHastaSolicitud = this.fechaDesdeSolicitud;
    }
    if (this.tipoSolicitud !== 'PERMISO') {
      this.detalleSolicitud = '';
    }
    if (this.tipoSolicitud === 'VACACIONES') {
      this.horaInicioSolicitud = '';
      this.horaFinSolicitud = '';
    }
  }

  cambiarFechaInicioSolicitud(): void {
    if (this.tipoSolicitud === 'CITA_MEDICA') {
      this.fechaHastaSolicitud = this.fechaDesdeSolicitud;
    }
  }

  crearSolicitud(): void {
    if (this.cargandoSolicitud) {
      return;
    }
    this.error = '';
    this.aviso = '';
    this.cargandoSolicitud = true;
    const solicitud = {
      tipo: this.tipoSolicitud,
      fecha_desde: this.fechaDesdeSolicitud,
      fecha_hasta: this.fechaHastaSolicitud,
      ...(this.horaInicioSolicitud ? { hora_inicio: this.horaInicioSolicitud } : {}),
      ...(this.horaFinSolicitud ? { hora_fin: this.horaFinSolicitud } : {}),
      ...(this.detalleSolicitud.trim() ? { detalle: this.detalleSolicitud.trim() } : {})
    };
    this.reloj.crearSolicitud(solicitud).subscribe({
      next: () => {
        this.cargandoSolicitud = false;
        this.aviso = 'La solicitud se envió para revisión.';
        this.detalleSolicitud = '';
        this.horaInicioSolicitud = '';
        this.horaFinSolicitud = '';
        this.cargarSolicitudesPropias();
      },
      error: error => {
        this.cargandoSolicitud = false;
        this.mostrarError(error);
      }
    });
  }

  cancelarSolicitud(solicitud: SolicitudAsistencia): void {
    this.error = '';
    this.aviso = '';
    this.reloj.cancelarSolicitud(solicitud.id).subscribe({
      next: () => {
        this.aviso = 'La solicitud se canceló.';
        this.cargarSolicitudesPropias();
      },
      error: error => this.mostrarError(error)
    });
  }

  etiquetaSolicitud = etiquetaSolicitud;
  etiquetaEstado = etiquetaEstado;

  private mostrarError(error: { error?: { message?: string }; message?: string }): void {
    this.error = error?.error?.message ?? error?.message ?? 'No se pudo completar la operación.';
  }
}
