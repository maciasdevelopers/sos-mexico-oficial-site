import { Injectable } from '@angular/core';
import { HttpClient, HttpParams } from '@angular/common/http';
import { Observable, map } from 'rxjs';
import { Capacitor } from '@capacitor/core';
import { global } from '../../../../src/app/servicios/global_ssic';

export type TipoMarcacion = 'ENTRADA' | 'SALIDA_COMIDA' | 'REGRESO_COMIDA' | 'SALIDA';

export interface Marcacion {
  id: number;
  fecha: string;
  tipo: TipoMarcacion;
  marcado_en: string;
  hora_local: string;
}

export interface Incidencia {
  id: number;
  fecha_local?: string;
  tipo: string;
  minutos: number;
  estado: 'PENDIENTE' | 'JUSTIFICADA' | 'NO_JUSTIFICADA';
  justificacion: string | null;
  resolucion?: string | null;
}

export interface RelojEstado {
  ahora: string;
  zona_horaria: string;
  empleado: { id: number; nombre: string };
  puede_gestionar: boolean;
  jornada: {
    id: number;
    nombre: string;
    tolerancia_minutos: number;
    hora_entrada: string | null;
    hora_salida: string | null;
    inicio_comida: string | null;
    fin_comida: string | null;
  } | null;
  marcaciones: Marcacion[];
  incidencias: Incidencia[];
  siguiente_marcacion: TipoMarcacion | null;
}

export interface JornadaDia {
  dia_semana: number;
  hora_entrada: string;
  hora_salida: string;
  inicio_comida: string | null;
  fin_comida: string | null;
}

export interface Jornada {
  id: number;
  nombre: string;
  tolerancia_minutos: number;
  activa: boolean;
  dias: JornadaDia[];
}

export interface Empleado {
  id: number;
  nombre_completo: string | null;
}

export interface IncidenciaReporte extends Incidencia {
  fecha_local: string;
}

export interface AsistenciaReporte {
  empleado_id: number;
  nombre: string;
  estado: 'FALTA' | 'PENDIENTE' | 'EN_CURSO' | 'COMPLETA' | 'AUSENCIA_AUTORIZADA';
  marcaciones: Marcacion[];
  incidencias: IncidenciaReporte[];
}

export type TipoSolicitud = 'VACACIONES' | 'PERMISO' | 'CITA_MEDICA';
export type EstadoSolicitud = 'PENDIENTE' | 'APROBADA' | 'RECHAZADA' | 'CANCELADA';

export interface SolicitudAsistencia {
  id: number;
  tipo: TipoSolicitud;
  fecha_desde: string;
  fecha_hasta: string;
  hora_inicio: string | null;
  hora_fin: string | null;
  detalle: string | null;
  estado: EstadoSolicitud;
  resolucion: string | null;
  nombre_completo?: string;
}

@Injectable({ providedIn: 'root' })
export class RelojChecadorService {
  private readonly apiUrl = !Capacitor.isNativePlatform()
    && ['localhost', '127.0.0.1'].includes(location.hostname)
    ? '/api/'
    : global.urlApi;
  private readonly baseUrl = `${this.apiUrl}vhum_reloj_checador`;

  constructor(private readonly http: HttpClient) {}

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
  }): Observable<{ status: string; solicitud_id: number }> {
    return this.http.post<{ status: string; solicitud_id: number }>(
      `${this.baseUrl}/solicitudes`,
      solicitud
    );
  }

  cancelarSolicitud(id: number): Observable<{ status: string }> {
    return this.http.post<{ status: string }>(`${this.baseUrl}/solicitudes/${id}/cancelar`, {});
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

  verificarApk(url: string): Observable<void> {
    return this.http.head(url, { observe: 'response' }).pipe(
      map(response => {
        const contentType = response.headers.get('content-type')
          ?.split(';', 1)[0]
          .trim()
          .toLowerCase();
        if (
          contentType !== 'application/vnd.android.package-archive'
          && contentType !== 'application/octet-stream'
        ) {
          throw new Error('El archivo publicado no es un APK válido.');
        }
      })
    );
  }
}
