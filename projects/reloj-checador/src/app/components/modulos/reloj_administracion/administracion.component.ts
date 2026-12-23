import { Component, OnInit } from '@angular/core';
import { RelojChecadorService } from '../../../servicios/reloj-checador.service';
import {
  AsistenciaReporte,
  Empleado,
  EvidenciaAsistencia,
  Incidencia,
  Jornada,
  JornadaDia,
  SolicitudAsistencia
} from '../../../interfaces/reloj-checador.interface';
import { etiquetaEstado, etiquetaMarcacion, etiquetaSolicitud, fechaLocal } from '../../../shared/reloj-labels';

@Component({
  selector: 'app-reloj-administracion',
  templateUrl: './administracion.component.html',
  standalone: false
})
export class AdministracionComponent implements OnInit {
  empleados: Empleado[] = [];
  jornadas: Jornada[] = [];
  reporte: AsistenciaReporte[] = [];
  solicitudesGestion: SolicitudAsistencia[] = [];
  evidenciasGestion: EvidenciaAsistencia[] = [];
  error = '';
  aviso = '';
  cargandoReporte = false;
  fechaReporte = fechaLocal(new Date());
  diasSemana = [
    { id: 1, nombre: 'Lun' },
    { id: 2, nombre: 'Mar' },
    { id: 3, nombre: 'Mié' },
    { id: 4, nombre: 'Jue' },
    { id: 5, nombre: 'Vie' },
    { id: 6, nombre: 'Sáb' },
    { id: 7, nombre: 'Dom' }
  ];
  diasSeleccionados = [1, 2, 3, 4, 5];
  incluirComida = true;
  nombreJornada = '';
  toleranciaMinutos = 5;
  horaEntrada = '09:00';
  inicioComida = '13:00';
  finComida = '14:00';
  horaSalida = '18:00';
  empleadoAsignacion: number | null = null;
  jornadaAsignacion: number | null = null;
  fechaAsignacion = fechaLocal(new Date());
  fechaFinAsignacion = '';
  incidenciaEnRevision: number | null = null;
  resolucion = '';
  solicitudEnRevision: number | null = null;
  resolucionSolicitud = '';
  evidenciaEnRevision: number | null = null;
  resolucionEvidencia = '';
  private fechasInicializadasPorServidor = false;

  constructor(private readonly reloj: RelojChecadorService) {}

  ngOnInit(): void {
    this.cargarEstado();
  }

  cargarEstado(): void {
    this.error = '';
    this.reloj.estado().subscribe({
      next: response => {
        if (!this.fechasInicializadasPorServidor) {
          this.fechaReporte = response.ahora.slice(0, 10);
          this.fechaAsignacion = response.ahora.slice(0, 10);
          this.fechasInicializadasPorServidor = true;
        }
        this.cargarHerramientasGestion();
        this.cargarSolicitudesGestion();
        this.cargarEvidenciasGestion();
      },
      error: error => this.mostrarError(error)
    });
  }

  cargarHerramientasGestion(): void {
    this.reloj.empleados().subscribe({
      next: response => this.empleados = response.empleados,
      error: error => this.mostrarError(error)
    });
    this.cargarJornadas();
    this.cargarReporte();
  }

  cargarJornadas(): void {
    this.reloj.jornadas().subscribe({
      next: response => this.jornadas = response.jornadas,
      error: error => this.mostrarError(error)
    });
  }

  cargarReporte(): void {
    this.error = '';
    this.cargandoReporte = true;
    this.reloj.reporte(this.fechaReporte).subscribe({
      next: response => {
        this.reporte = response.asistencias;
        this.cargandoReporte = false;
      },
      error: error => {
        this.cargandoReporte = false;
        this.mostrarError(error);
      }
    });
  }

  alternarDia(dia: number, seleccionado: boolean): void {
    this.diasSeleccionados = seleccionado
      ? [...new Set([...this.diasSeleccionados, dia])].sort()
      : this.diasSeleccionados.filter(valor => valor !== dia);
  }

  crearJornada(): void {
    if (!this.nombreJornada.trim() || this.diasSeleccionados.length === 0) {
      this.error = 'Indica el nombre del horario y al menos un día laborable.';
      return;
    }
    this.error = '';
    this.aviso = '';
    const dias: JornadaDia[] = this.diasSeleccionados.map(dia => ({
      dia_semana: dia,
      hora_entrada: this.horaEntrada,
      hora_salida: this.horaSalida,
      inicio_comida: this.incluirComida ? this.inicioComida : null,
      fin_comida: this.incluirComida ? this.finComida : null
    }));
    this.reloj.crearJornada({
      nombre: this.nombreJornada.trim(),
      tolerancia_minutos: this.toleranciaMinutos,
      dias
    }).subscribe({
      next: () => {
        this.aviso = 'El horario se creó correctamente.';
        this.nombreJornada = '';
        this.cargarJornadas();
      },
      error: error => this.mostrarError(error)
    });
  }

  asignarJornada(): void {
    if (!this.empleadoAsignacion || !this.jornadaAsignacion) {
      this.error = 'Selecciona un trabajador y un horario.';
      return;
    }
    this.error = '';
    this.aviso = '';
    const asignacion = {
      empleado_id: this.empleadoAsignacion,
      jornada_id: this.jornadaAsignacion,
      vigente_desde: this.fechaAsignacion,
      ...(this.fechaFinAsignacion ? { vigente_hasta: this.fechaFinAsignacion } : {})
    };
    this.reloj.asignarJornada(asignacion).subscribe({
      next: () => {
        this.aviso = 'El horario se asignó correctamente.';
        this.cargarReporte();
      },
      error: error => this.mostrarError(error)
    });
  }

  cargarSolicitudesGestion(): void {
    this.reloj.solicitudesGestion().subscribe({
      next: response => this.solicitudesGestion = response.solicitudes,
      error: error => this.mostrarError(error)
    });
  }

  cargarEvidenciasGestion(): void {
    this.reloj.evidenciasGestion().subscribe({
      next: response => this.evidenciasGestion = response.evidencias,
      error: error => this.mostrarError(error)
    });
  }

  revisarEvidencia(evidencia: EvidenciaAsistencia, estado: 'APROBADA' | 'RECHAZADA'): void {
    if (estado === 'RECHAZADA') {
      this.evidenciaEnRevision = evidencia.id;
      this.resolucionEvidencia = '';
      return;
    }
    this.actualizarEvidencia(evidencia.id, estado);
  }

  confirmarRechazoEvidencia(): void {
    if (!this.evidenciaEnRevision || this.resolucionEvidencia.trim().length < 3) {
      this.error = 'Escribe una resolución de al menos tres caracteres.';
      return;
    }
    this.actualizarEvidencia(
      this.evidenciaEnRevision,
      'RECHAZADA',
      this.resolucionEvidencia.trim()
    );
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

  revisarSolicitud(solicitud: SolicitudAsistencia, estado: 'APROBADA' | 'RECHAZADA'): void {
    if (estado === 'RECHAZADA') {
      this.solicitudEnRevision = solicitud.id;
      this.resolucionSolicitud = '';
      return;
    }
    this.actualizarSolicitud(solicitud.id, estado);
  }

  confirmarRechazoSolicitud(): void {
    if (!this.solicitudEnRevision || this.resolucionSolicitud.trim().length < 3) {
      this.error = 'Escribe una resolución de al menos tres caracteres.';
      return;
    }
    this.actualizarSolicitud(
      this.solicitudEnRevision,
      'RECHAZADA',
      this.resolucionSolicitud.trim()
    );
  }

  iniciarRevision(incidencia: Incidencia): void {
    this.incidenciaEnRevision = incidencia.id;
    this.resolucion = '';
  }

  resolverIncidencia(estado: 'JUSTIFICADA' | 'NO_JUSTIFICADA'): void {
    if (!this.incidenciaEnRevision || this.resolucion.trim().length < 3) {
      this.error = 'Escribe una resolución de al menos tres caracteres.';
      return;
    }
    this.error = '';
    this.aviso = '';
    this.reloj.resolverIncidencia(
      this.incidenciaEnRevision,
      estado,
      this.resolucion.trim()
    ).subscribe({
      next: () => {
        this.aviso = 'La incidencia se resolvió correctamente.';
        this.incidenciaEnRevision = null;
        this.resolucion = '';
        this.cargarReporte();
      },
      error: error => this.mostrarError(error)
    });
  }

  etiquetaSolicitud = etiquetaSolicitud;
  etiquetaEstado = etiquetaEstado;
  etiquetaMarcacion = etiquetaMarcacion;

  private actualizarSolicitud(
    id: number,
    estado: 'APROBADA' | 'RECHAZADA',
    resolucion?: string
  ): void {
    this.error = '';
    this.aviso = '';
    this.reloj.resolverSolicitud(id, estado, resolucion).subscribe({
      next: () => {
        this.aviso = estado === 'APROBADA'
          ? 'La solicitud fue aprobada.'
          : 'La solicitud fue rechazada.';
        this.solicitudEnRevision = null;
        this.resolucionSolicitud = '';
        this.cargarSolicitudesGestion();
      },
      error: error => this.mostrarError(error)
    });
  }

  private actualizarEvidencia(
    id: number,
    estado: 'APROBADA' | 'RECHAZADA',
    resolucion?: string
  ): void {
    this.error = '';
    this.aviso = '';
    this.reloj.resolverEvidencia(id, estado, resolucion).subscribe({
      next: () => {
        this.aviso = estado === 'APROBADA'
          ? 'La evidencia fue aprobada.'
          : 'La evidencia fue rechazada.';
        this.evidenciaEnRevision = null;
        this.resolucionEvidencia = '';
        this.cargarEvidenciasGestion();
        this.cargarReporte();
      },
      error: error => this.mostrarError(error)
    });
  }

  private mostrarError(error: { error?: { message?: string }; message?: string }): void {
    this.error = error?.error?.message ?? error?.message ?? 'No se pudo completar la operación.';
  }
}
