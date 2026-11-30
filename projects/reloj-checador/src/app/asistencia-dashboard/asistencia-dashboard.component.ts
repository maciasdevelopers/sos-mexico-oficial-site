import { Component, OnInit } from '@angular/core';
import {
  AsistenciaReporte,
  Empleado,
  Incidencia,
  Jornada,
  JornadaDia,
  Marcacion,
  RelojChecadorService,
  RelojEstado,
  SolicitudAsistencia,
  TipoSolicitud,
  TipoMarcacion
} from '../reloj-checador.service';
import { RelojAuthService } from '../reloj-auth.service';
import { Router } from '@angular/router';
import { Capacitor } from '@capacitor/core';

@Component({
  selector: 'app-asistencia-dashboard',
  templateUrl: './asistencia-dashboard.component.html',
  standalone: false,
  styleUrl: './asistencia-dashboard.component.css'
})
export class AsistenciaDashboardComponent implements OnInit {
  estado: RelojEstado | null = null;
  historial: Marcacion[] = [];
  incidenciasPropias: Incidencia[] = [];
  empleados: Empleado[] = [];
  jornadas: Jornada[] = [];
  reporte: AsistenciaReporte[] = [];
  solicitudesPropias: SolicitudAsistencia[] = [];
  solicitudesGestion: SolicitudAsistencia[] = [];
  error = '';
  aviso = '';
  cargando = false;
  cargandoReporte = false;
  cargandoSolicitud = false;
  apkDisponible = false;
  readonly esNativo = Capacitor.isNativePlatform();

  fechaDesde = this.fechaLocal(new Date(Date.now() - 6 * 86400000));
  fechaHasta = this.fechaLocal(new Date());
  fechaReporte = this.fechaLocal(new Date());
  fechaMinimaSolicitud = this.fechaLocal(new Date());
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
  fechaAsignacion = this.fechaLocal(new Date());
  fechaFinAsignacion = '';
  incidenciaEnRevision: number | null = null;
  resolucion = '';
  tipoSolicitud: TipoSolicitud = 'VACACIONES';
  fechaDesdeSolicitud = this.fechaLocal(new Date());
  fechaHastaSolicitud = this.fechaLocal(new Date());
  horaInicioSolicitud = '';
  horaFinSolicitud = '';
  detalleSolicitud = '';
  solicitudEnRevision: number | null = null;
  resolucionSolicitud = '';
  private fechasInicializadasPorServidor = false;

  constructor(
    private readonly reloj: RelojChecadorService,
    public readonly auth: RelojAuthService,
    private readonly router: Router
  ) {}

  ngOnInit(): void {
    this.cargarEstado();
    this.cargarSolicitudesPropias();
    if (!this.esNativo) {
      this.reloj.verificarApk('/downloads/reloj-checador.apk').subscribe({
        next: () => this.apkDisponible = true,
        error: () => this.apkDisponible = false
      });
    }
  }

  get nombreSiguienteMarcacion(): string {
    return this.etiquetaMarcacion(this.estado?.siguiente_marcacion ?? null);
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

  cargarEstado(): void {
    this.error = '';
    this.reloj.estado().subscribe({
      next: response => {
        this.estado = response;
        const hoyEnZona = response.ahora.slice(0, 10);
        if (!this.fechasInicializadasPorServidor) {
          this.fechaDesde = this.fechaHaceDias(hoyEnZona, 6);
          this.fechaHasta = hoyEnZona;
          this.fechaReporte = hoyEnZona;
          this.fechaAsignacion = hoyEnZona;
          this.fechasInicializadasPorServidor = true;
          this.cargarHistorial();
        }
        if (response.puede_gestionar) {
          this.cargarHerramientasGestion();
          this.cargarSolicitudesGestion();
        }
      },
      error: error => this.mostrarError(error)
    });
  }

  cargarHistorial(): void {
    this.reloj.historial(this.fechaDesde, this.fechaHasta).subscribe({
      next: response => {
        this.historial = response.marcaciones;
        this.incidenciasPropias = response.incidencias;
      },
      error: error => this.mostrarError(error)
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
        this.aviso = `Se registró ${this.etiquetaMarcacion(response.marcacion.tipo).toLowerCase()}.`;
        this.cargando = false;
        this.cargarEstado();
        this.cargarHistorial();
      },
      error: error => {
        this.cargando = false;
        this.mostrarError(error);
      }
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

  cargarSolicitudesPropias(): void {
    this.reloj.solicitudesPropias().subscribe({
      next: response => this.solicitudesPropias = response.solicitudes,
      error: error => this.mostrarError(error)
    });
  }

  cargarSolicitudesGestion(): void {
    this.reloj.solicitudesGestion().subscribe({
      next: response => this.solicitudesGestion = response.solicitudes,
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
    this.reloj.cancelarSolicitud(solicitud.id).subscribe({
      next: () => {
        this.aviso = 'La solicitud se canceló.';
        this.cargarSolicitudesPropias();
        if (this.estado?.puede_gestionar) {
          this.cargarSolicitudesGestion();
        }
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

  cerrarSesion(): void {
    this.auth.logout();
    this.router.navigate(['/login']);
  }

  etiquetaSolicitud(tipo: TipoSolicitud): string {
    const etiquetas: Record<TipoSolicitud, string> = {
      VACACIONES: 'Vacaciones',
      PERMISO: 'Permiso',
      CITA_MEDICA: 'Cita médica'
    };
    return etiquetas[tipo];
  }

  etiquetaEstadoSolicitud(estado: string): string {
    const etiquetas: Record<string, string> = {
      PENDIENTE: 'Pendiente',
      APROBADA: 'Aprobada',
      RECHAZADA: 'Rechazada',
      CANCELADA: 'Cancelada'
    };
    return etiquetas[estado] ?? estado;
  }

  cargarJornadas(): void {
    this.reloj.jornadas().subscribe({
      next: response => this.jornadas = response.jornadas,
      error: error => this.mostrarError(error)
    });
  }

  cargarReporte(): void {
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
      this.error = 'Indica el nombre de la jornada y al menos un día laborable.';
      return;
    }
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
        this.aviso = 'La jornada se creó correctamente.';
        this.nombreJornada = '';
        this.cargarJornadas();
      },
      error: error => this.mostrarError(error)
    });
  }

  asignarJornada(): void {
    if (!this.empleadoAsignacion || !this.jornadaAsignacion) {
      this.error = 'Selecciona un trabajador y una jornada.';
      return;
    }
    const asignacion = {
      empleado_id: this.empleadoAsignacion,
      jornada_id: this.jornadaAsignacion,
      vigente_desde: this.fechaAsignacion,
      ...(this.fechaFinAsignacion ? { vigente_hasta: this.fechaFinAsignacion } : {})
    };
    this.reloj.asignarJornada(asignacion).subscribe({
      next: () => {
        this.aviso = 'La jornada se asignó correctamente.';
        this.cargarReporte();
      },
      error: error => this.mostrarError(error)
    });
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
    this.reloj.resolverIncidencia(
      this.incidenciaEnRevision,
      estado,
      this.resolucion.trim()
    ).subscribe({
      next: () => {
        this.aviso = 'La incidencia se resolvió correctamente.';
        this.incidenciaEnRevision = null;
        this.resolucion = '';
        this.cargarEstado();
        this.cargarReporte();
      },
      error: error => this.mostrarError(error)
    });
  }

  justificarIncidencia(incidencia: Incidencia, texto: string): void {
    if (texto.trim().length < 5) {
      this.error = 'La justificación debe tener al menos cinco caracteres.';
      return;
    }
    this.reloj.justificarPropiaIncidencia(incidencia.id, texto.trim()).subscribe({
      next: () => {
        this.aviso = 'La justificación se envió para revisión.';
        this.cargarEstado();
        this.cargarHistorial();
      },
      error: error => this.mostrarError(error)
    });
  }

  etiquetaMarcacion(tipo: TipoMarcacion | null): string {
    const etiquetas: Record<TipoMarcacion, string> = {
      ENTRADA: 'Entrada',
      SALIDA_COMIDA: 'Salida a comida',
      REGRESO_COMIDA: 'Regreso de comida',
      SALIDA: 'Salida'
    };
    return tipo ? etiquetas[tipo] : 'Jornada completa';
  }

  nombreEstado(estado: string): string {
    const etiquetas: Record<string, string> = {
      COMPLETA: 'Completa',
      EN_CURSO: 'En curso',
      PENDIENTE: 'Pendiente',
      FALTA: 'Falta',
      AUSENCIA_AUTORIZADA: 'Ausencia autorizada'
    };
    return etiquetas[estado] ?? estado;
  }

  private actualizarSolicitud(
    id: number,
    estado: 'APROBADA' | 'RECHAZADA',
    resolucion?: string
  ): void {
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

  private mostrarError(error: { error?: { message?: string }; message?: string }): void {
    this.error = error?.error?.message ?? error?.message ?? 'No se pudo completar la operación.';
  }

  private fechaLocal(fecha: Date): string {
    const local = new Date(fecha.getTime() - fecha.getTimezoneOffset() * 60000);
    return local.toISOString().slice(0, 10);
  }

  private fechaHaceDias(fecha: string, dias: number): string {
    const [anio, mes, dia] = fecha.split('-').map(Number);
    return new Date(Date.UTC(anio, mes - 1, dia - dias)).toISOString().slice(0, 10);
  }
}
