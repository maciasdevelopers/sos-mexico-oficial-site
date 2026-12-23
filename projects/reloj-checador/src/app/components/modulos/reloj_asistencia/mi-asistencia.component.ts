import { Component, OnInit } from '@angular/core';
import { RelojChecadorService } from '../../../servicios/reloj-checador.service';
import {
  EvidenciaAsistencia,
  Incidencia,
  Marcacion,
  RelojEstado
} from '../../../interfaces/reloj-checador.interface';
import { etiquetaEstado, etiquetaMarcacion, fechaHaceDias } from '../../../shared/reloj-labels';

@Component({
  selector: 'app-mi-asistencia',
  templateUrl: './mi-asistencia.component.html',
  standalone: false
})
export class MiAsistenciaComponent implements OnInit {
  estado: RelojEstado | null = null;
  historial: Marcacion[] = [];
  incidenciasPropias: Incidencia[] = [];
  evidenciasPropias: EvidenciaAsistencia[] = [];
  error = '';
  aviso = '';
  cargando = false;
  cargandoHistorial = false;
  fechaDesde = '';
  fechaHasta = '';
  incidenciaEnEvidencia: number | null = null;
  archivosEvidencia: File[] = [];
  notaEvidencia = '';
  private fechasInicializadasPorServidor = false;

  constructor(private readonly reloj: RelojChecadorService) {}

  ngOnInit(): void {
    this.cargarEstado();
    this.cargarEvidencias();
  }

  get nombreSiguienteMarcacion(): string {
    return etiquetaMarcacion(this.estado?.siguiente_marcacion ?? null);
  }

  cargarEstado(): void {
    this.error = '';
    this.reloj.estado().subscribe({
      next: response => {
        this.estado = response;
        if (!this.fechasInicializadasPorServidor) {
          const hoy = response.ahora.slice(0, 10);
          this.fechaDesde = fechaHaceDias(hoy, 6);
          this.fechaHasta = hoy;
          this.fechasInicializadasPorServidor = true;
        }
        this.cargarHistorial();
      },
      error: error => this.mostrarError(error)
    });
  }

  cargarHistorial(): void {
    if (!this.fechaDesde || !this.fechaHasta) {
      return;
    }
    this.error = '';
    this.cargandoHistorial = true;
    this.reloj.historial(this.fechaDesde, this.fechaHasta).subscribe({
      next: response => {
        this.historial = response.marcaciones;
        this.incidenciasPropias = response.incidencias;
        this.cargandoHistorial = false;
      },
      error: error => {
        this.cargandoHistorial = false;
        this.mostrarError(error);
      }
    });
  }

  registrarMarcacion(): void {
    const empleadoId = this.estado?.empleado.id;
    if (
      !this.estado?.siguiente_marcacion
      || this.cargando
      || empleadoId === null
      || empleadoId === undefined
    ) {
      return;
    }
    this.error = '';
    this.aviso = '';
    this.cargando = true;
    const storageKey = `reloj-checador-pending-${empleadoId}`;
    const requestToken = localStorage.getItem(storageKey) ?? crypto.randomUUID();
    localStorage.setItem(storageKey, requestToken);
    this.reloj.marcar(requestToken).subscribe({
      next: response => {
        localStorage.removeItem(storageKey);
        this.aviso = `Se registró ${etiquetaMarcacion(response.marcacion.tipo).toLowerCase()}.`;
        this.cargando = false;
        this.cargarEstado();
      },
      error: error => {
        this.cargando = false;
        this.mostrarError(error);
      }
    });
  }

  justificarIncidencia(incidencia: Incidencia, texto: string): void {
    if (texto.trim().length < 5) {
      this.error = 'La justificación debe tener al menos cinco caracteres.';
      return;
    }
    this.error = '';
    this.aviso = '';
    this.reloj.justificarPropiaIncidencia(incidencia.id, texto.trim()).subscribe({
      next: () => {
        this.aviso = 'La justificación se envió para revisión.';
        this.cargarEstado();
      },
      error: error => this.mostrarError(error)
    });
  }

  cargarEvidencias(): void {
    this.reloj.evidenciasPropias().subscribe({
      next: response => this.evidenciasPropias = response.evidencias,
      error: error => this.mostrarError(error)
    });
  }

  abrirCargaEvidencia(incidenciaId: number): void {
    this.incidenciaEnEvidencia = incidenciaId;
    this.archivosEvidencia = [];
    this.notaEvidencia = '';
  }

  seleccionarArchivosEvidencia(event: Event): void {
    if (!(event.target instanceof HTMLInputElement)) {
      return;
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
      return;
    }
    this.error = '';
    this.archivosEvidencia = archivos;
  }

  subirEvidenciaIncidencia(incidenciaId: number): void {
    if (!this.archivosEvidencia.length) {
      this.error = 'Selecciona al menos un archivo para adjuntar.';
      return;
    }
    this.error = '';
    this.aviso = '';
    this.reloj.subirEvidenciasIncidencia(
      incidenciaId,
      this.archivosEvidencia,
      this.notaEvidencia
    ).subscribe({
      next: () => {
        this.aviso = 'La evidencia quedó pendiente de revisión por RR. HH.';
        this.incidenciaEnEvidencia = null;
        this.archivosEvidencia = [];
        this.notaEvidencia = '';
        this.cargarEvidencias();
        this.cargarHistorial();
      },
      error: error => this.mostrarError(error)
    });
  }

  evidenciasIncidencia(incidenciaId: number): EvidenciaAsistencia[] {
    return this.evidenciasPropias.filter(evidencia => evidencia.incidencia_id === incidenciaId);
  }

  etiquetaMarcacion = etiquetaMarcacion;
  etiquetaEstado = etiquetaEstado;

  private mostrarError(error: { error?: { message?: string }; message?: string }): void {
    this.error = error?.error?.message ?? error?.message ?? 'No se pudo completar la operación.';
  }
}
