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
  empleado: { id: number | null; nombre: string };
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

export type TipoDestinoEvidencia = 'SOLICITUD' | 'INCIDENCIA';
export type EstadoEvidencia = 'PENDIENTE' | 'APROBADA' | 'RECHAZADA';

export interface EvidenciaAsistencia {
  id: number;
  empleado_id: number;
  nombre_completo?: string;
  solicitud_id: number | null;
  incidencia_id: number | null;
  tipo_destino: TipoDestinoEvidencia;
  fecha_referencia: string | null;
  tipo_referencia: string;
  nombre_archivo: string;
  mime_type: string;
  tamano_bytes: number;
  nota: string | null;
  estado: EstadoEvidencia;
  resolucion: string | null;
  created_at: string;
}
