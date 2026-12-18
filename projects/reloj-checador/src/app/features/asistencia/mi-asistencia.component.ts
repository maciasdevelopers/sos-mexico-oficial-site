import { Component, OnInit } from '@angular/core';
import {
  Incidencia,
  Marcacion,
  RelojChecadorService,
  RelojEstado
} from '../../reloj-checador.service';
import { etiquetaMarcacion, fechaHaceDias } from '../../shared/reloj-labels';

@Component({
  selector: 'app-mi-asistencia',
  templateUrl: './mi-asistencia.component.html',
  standalone: false
})
export class MiAsistenciaComponent implements OnInit {
  estado: RelojEstado | null = null;
  historial: Marcacion[] = [];
  incidenciasPropias: Incidencia[] = [];
  error = '';
  aviso = '';
  cargando = false;
  cargandoHistorial = false;
  fechaDesde = '';
  fechaHasta = '';
  private fechasInicializadasPorServidor = false;

  constructor(private readonly reloj: RelojChecadorService) {}

  ngOnInit(): void {
    this.cargarEstado();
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
    if (!this.estado?.siguiente_marcacion || this.cargando) {
      return;
    }
    this.error = '';
    this.aviso = '';
    this.cargando = true;
    const storageKey = `reloj-checador-pending-${this.estado.empleado.id}`;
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

  etiquetaMarcacion = etiquetaMarcacion;

  private mostrarError(error: { error?: { message?: string }; message?: string }): void {
    this.error = error?.error?.message ?? error?.message ?? 'No se pudo completar la operación.';
  }
}
