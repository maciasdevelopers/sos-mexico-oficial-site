import { Injectable } from '@angular/core';
import { HttpClient, HttpParams } from '@angular/common/http';
import { Observable } from 'rxjs';
import { RelojApiConfigService } from './reloj-api-config.service';
import {
  AsistenciaReporte,
  EstadoEvidencia,
  Empleado,
  EvidenciaAsistencia,
  Incidencia,
  Jornada,
  JornadaDia,
  Marcacion,
  RelojEstado,
  SolicitudAsistencia,
  TipoSolicitud
} from '../interfaces/reloj-checador.interface';

@Injectable({ providedIn: 'root' })
export class RelojChecadorService {
  constructor(
    private readonly http: HttpClient,
    private readonly apiConfig: RelojApiConfigService
  ) {}

  private get baseUrl(): string {
    const route = sessionStorage.getItem('reloj_employee_session_code')
      ? 'vhum_reloj_checador_trabajador'
      : 'vhum_reloj_checador';
    return `${this.apiConfig.apiUrl}${route}`;
  }

  estado(): Observable<{ status: string } & RelojEstado> {
    return this.http.get<{ status: string } & RelojEstado>(`${this.baseUrl}/estado`);
  }

  marcar(requestToken: string): Observable<{ status: string; marcacion: Marcacion }> {
    return this.http.post<{ status: string; marcacion: Marcacion }>(
      `${this.baseUrl}/marcar`,
      { request_token: requestToken }
    );
  }

  historial(desde: string, hasta: string): Observable<{ marcaciones: Marcacion[]; incidencias: Incidencia[] }> {
    const params = new HttpParams().set('desde', desde).set('hasta', hasta);
    return this.http.get<{ marcaciones: Marcacion[]; incidencias: Incidencia[] }>(
      `${this.baseUrl}/historial`,
      { params }
    );
  }

  empleados(): Observable<{ empleados: Empleado[] }> {
    return this.http.get<{ empleados: Empleado[] }>(`${this.baseUrl}/empleados`);
  }

  jornadas(): Observable<{ jornadas: Jornada[] }> {
    return this.http.get<{ jornadas: Jornada[] }>(`${this.baseUrl}/jornadas`);
  }

  crearJornada(jornada: {
    nombre: string;
    tolerancia_minutos: number;
    dias: JornadaDia[];
  }): Observable<{ jornada_id: number }> {
    return this.http.post<{ jornada_id: number }>(`${this.baseUrl}/jornadas`, jornada);
  }

  asignarJornada(asignacion: {
    empleado_id: number;
    jornada_id: number;
    vigente_desde: string;
    vigente_hasta?: string | null;
  }): Observable<{ status: string }> {
    return this.http.post<{ status: string }>(`${this.baseUrl}/asignaciones`, asignacion);
  }

  reporte(fecha: string): Observable<{ asistencias: AsistenciaReporte[] }> {
    return this.http.get<{ asistencias: AsistenciaReporte[] }>(
      `${this.baseUrl}/reporte`,
      { params: new HttpParams().set('fecha', fecha) }
    );
  }

  justificarPropiaIncidencia(id: number, justificacion: string): Observable<{ status: string }> {
    return this.http.post<{ status: string }>(
      `${this.baseUrl}/incidencias/${id}/justificar`,
      { justificacion }
    );
  }

  resolverIncidencia(
    id: number,
    estado: 'JUSTIFICADA' | 'NO_JUSTIFICADA',
    resolucion: string
  ): Observable<{ status: string }> {
    return this.http.post<{ status: string }>(
      `${this.baseUrl}/incidencias/${id}/resolver`,
      { estado, resolucion }
    );
  }

  solicitudesPropias(): Observable<{ solicitudes: SolicitudAsistencia[] }> {
    return this.http.get<{ solicitudes: SolicitudAsistencia[] }>(`${this.baseUrl}/solicitudes`);
  }

  crearSolicitud(solicitud: {
    tipo: TipoSolicitud;
    fecha_desde: string;
    fecha_hasta: string;
    hora_inicio?: string;
    hora_fin?: string;
    detalle?: string;
    nota?: string;
    archivos?: File[];
  }): Observable<{ status: string; solicitud_id: number; evidencia_ids: number[] }> {
    const { archivos = [], ...campos } = solicitud;
    let body: typeof campos | FormData = campos;
    if (archivos.length) {
      const formData = new FormData();
      Object.entries(campos).forEach(([key, value]) => {
        if (value !== undefined) {
          formData.append(key, value);
        }
      });
      archivos.forEach(archivo => formData.append('archivos[]', archivo, archivo.name));
      body = formData;
    }
    return this.http.post<{ status: string; solicitud_id: number; evidencia_ids: number[] }>(
      `${this.baseUrl}/solicitudes`,
      body
    );
  }

  cancelarSolicitud(id: number): Observable<{ status: string }> {
    return this.http.post<{ status: string }>(`${this.baseUrl}/solicitudes/${id}/cancelar`, {});
  }

  evidenciasPropias(): Observable<{ evidencias: EvidenciaAsistencia[] }> {
    return this.http.get<{ evidencias: EvidenciaAsistencia[] }>(`${this.baseUrl}/evidencias`);
  }

  subirEvidenciasSolicitud(
    solicitudId: number,
    archivos: File[],
    nota: string
  ): Observable<{ status: string; evidencia_ids: number[] }> {
    return this.http.post<{ status: string; evidencia_ids: number[] }>(
      `${this.baseUrl}/solicitudes/${solicitudId}/evidencias`,
      this.formularioEvidencias(archivos, nota)
    );
  }

  subirEvidenciasIncidencia(
    incidenciaId: number,
    archivos: File[],
    nota: string
  ): Observable<{ status: string; evidencia_ids: number[] }> {
    return this.http.post<{ status: string; evidencia_ids: number[] }>(
      `${this.baseUrl}/incidencias/${incidenciaId}/evidencias`,
      this.formularioEvidencias(archivos, nota)
    );
  }

  descargarEvidencia(id: number): Observable<Blob> {
    return this.http.get(`${this.baseUrl}/evidencias/${id}/archivo`, {
      responseType: 'blob'
    });
  }

  solicitudesGestion(): Observable<{ solicitudes: SolicitudAsistencia[] }> {
    return this.http.get<{ solicitudes: SolicitudAsistencia[] }>(
      `${this.baseUrl}/solicitudes/gestion`
    );
  }

  resolverSolicitud(
    id: number,
    estado: 'APROBADA' | 'RECHAZADA',
    resolucion?: string
  ): Observable<{ status: string }> {
    return this.http.post<{ status: string }>(
      `${this.baseUrl}/solicitudes/${id}/resolver`,
      { estado, resolucion }
    );
  }

  evidenciasGestion(estado: EstadoEvidencia = 'PENDIENTE'): Observable<{ evidencias: EvidenciaAsistencia[] }> {
    const params = new HttpParams().set('estado', estado);
    return this.http.get<{ evidencias: EvidenciaAsistencia[] }>(
      `${this.baseUrl}/evidencias/gestion`,
      { params }
    );
  }

  resolverEvidencia(
    id: number,
    estado: Extract<EstadoEvidencia, 'APROBADA' | 'RECHAZADA'>,
    resolucion?: string
  ): Observable<{ status: string }> {
    return this.http.post<{ status: string }>(
      `${this.baseUrl}/evidencias/${id}/resolver`,
      { estado, resolucion }
    );
  }

  private formularioEvidencias(archivos: File[], nota: string): FormData {
    const formData = new FormData();
    archivos.forEach(archivo => formData.append('archivos[]', archivo, archivo.name));
    if (nota.trim()) {
      formData.append('nota', nota.trim());
    }
    return formData;
  }
}
