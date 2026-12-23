import { Component, OnInit } from '@angular/core';
import { RelojChecadorService } from '../../../servicios/reloj-checador.service';
import {
  EvidenciaAsistencia,
  SolicitudAsistencia,
  TipoSolicitud
} from '../../../interfaces/reloj-checador.interface';
import { etiquetaEstado, etiquetaSolicitud, fechaLocal } from '../../../shared/reloj-labels';

@Component({
  selector: 'app-mis-solicitudes',
  templateUrl: './mis-solicitudes.component.html',
  standalone: false
})
export class MisSolicitudesComponent implements OnInit {
  solicitudesPropias: SolicitudAsistencia[] = [];
  evidenciasPropias: EvidenciaAsistencia[] = [];
  error = '';
  aviso = '';
  cargandoSolicitud = false;
  solicitudEvidenciaEnEdicion: number | null = null;
  archivosSolicitud: File[] = [];
  notaEvidenciaSolicitud = '';
  archivosAdicionales: File[] = [];
  notaEvidenciaAdicional = '';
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
    this.cargarEvidenciasPropias();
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

  cargarEvidenciasPropias(): void {
    this.reloj.evidenciasPropias().subscribe({
      next: response => this.evidenciasPropias = response.evidencias,
      error: error => this.mostrarError(error)
    });
  }

  seleccionarArchivosSolicitud(event: Event): void {
    const archivos = this.validarArchivos(event);
    if (archivos) {
      this.archivosSolicitud = archivos;
    }
  }

  seleccionarArchivosAdicionales(event: Event): void {
    const archivos = this.validarArchivos(event);
    if (archivos) {
      this.archivosAdicionales = archivos;
    }
  }

  abrirCargaEvidencia(solicitudId: number): void {
    this.solicitudEvidenciaEnEdicion = solicitudId;
    this.archivosAdicionales = [];
    this.notaEvidenciaAdicional = '';
  }

  subirEvidenciasAdicionales(solicitudId: number): void {
    if (!this.archivosAdicionales.length) {
      this.error = 'Selecciona al menos un archivo para adjuntar.';
      return;
    }
    this.error = '';
    this.aviso = '';
    this.reloj.subirEvidenciasSolicitud(
      solicitudId,
      this.archivosAdicionales,
      this.notaEvidenciaAdicional
    ).subscribe({
      next: () => {
        this.aviso = 'La evidencia se adjuntó y quedó pendiente de revisión.';
        this.solicitudEvidenciaEnEdicion = null;
        this.archivosAdicionales = [];
        this.notaEvidenciaAdicional = '';
        this.cargarEvidenciasPropias();
      },
      error: error => this.mostrarError(error)
    });
  }

  evidenciasSolicitud(solicitudId: number): EvidenciaAsistencia[] {
    return this.evidenciasPropias.filter(evidencia => evidencia.solicitud_id === solicitudId);
  }

  get tieneEvidenciasIncidencia(): boolean {
    return this.evidenciasPropias.some(evidencia => evidencia.incidencia_id !== null);
  }

  descargarEvidencia(evidencia: EvidenciaAsistencia): void {
    this.reloj.descargarEvidencia(evidencia.id).subscribe({
      next: archivo => {
        const url = URL.createObjectURL(archivo);
        const enlace = document.createElement('a');
        enlace.href = url;
        enlace.download = evidencia.nombre_archivo;
        enlace.click();
        setTimeout(() => URL.revokeObjectURL(url), 1000);
      },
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
      ...(this.detalleSolicitud.trim() ? { detalle: this.detalleSolicitud.trim() } : {}),
      ...(this.notaEvidenciaSolicitud.trim() ? { nota: this.notaEvidenciaSolicitud.trim() } : {}),
      ...(this.archivosSolicitud.length ? { archivos: this.archivosSolicitud } : {})
    };
    this.reloj.crearSolicitud(solicitud).subscribe({
      next: () => {
        this.cargandoSolicitud = false;
        this.aviso = 'La solicitud se envió para revisión.';
        this.detalleSolicitud = '';
        this.horaInicioSolicitud = '';
        this.horaFinSolicitud = '';
        this.archivosSolicitud = [];
        this.notaEvidenciaSolicitud = '';
        this.cargarSolicitudesPropias();
        this.cargarEvidenciasPropias();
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

  private validarArchivos(event: Event): File[] | null {
    if (!(event.target instanceof HTMLInputElement)) {
      return null;
    }
    const input = event.target;
    const archivos = Array.from(input.files ?? []);
    const extensionesPermitidas = ['pdf', 'jpg', 'jpeg', 'png'];
    const noValido = archivos.length > 5 || archivos.some(archivo => {
      const extension = archivo.name.split('.').pop()?.toLowerCase() ?? '';
      return !extensionesPermitidas.includes(extension) || archivo.size > 10 * 1024 * 1024;
    });
    if (noValido) {
      this.error = 'Elige hasta cinco archivos PDF, JPG o PNG de máximo 10 MB cada uno.';
      input.value = '';
      return null;
    }
    this.error = '';
    return archivos;
  }

  private mostrarError(error: { error?: { message?: string }; message?: string }): void {
    this.error = error?.error?.message ?? error?.message ?? 'No se pudo completar la operación.';
  }
}
