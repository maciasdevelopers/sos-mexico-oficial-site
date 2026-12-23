import { TipoMarcacion, TipoSolicitud } from '../interfaces/reloj-checador.interface';

const etiquetasMarcacion: Record<TipoMarcacion, string> = {
  ENTRADA: 'Entrada',
  SALIDA_COMIDA: 'Salida a comida',
  REGRESO_COMIDA: 'Regreso de comida',
  SALIDA: 'Salida'
};

const etiquetasSolicitud: Record<TipoSolicitud, string> = {
  VACACIONES: 'Vacaciones',
  PERMISO: 'Permiso',
  CITA_MEDICA: 'Cita médica'
};

const etiquetasEstado: Record<string, string> = {
  APROBADA: 'Aprobada',
  AUSENCIA_AUTORIZADA: 'Ausencia autorizada',
  CANCELADA: 'Cancelada',
  COMPLETA: 'Completa',
  EN_CURSO: 'En curso',
  FALTA: 'Falta',
  NO_JUSTIFICADA: 'No justificada',
  PENDIENTE: 'Pendiente',
  RECHAZADA: 'Rechazada',
  JUSTIFICADA: 'Justificada'
};

export function etiquetaMarcacion(tipo: TipoMarcacion | null): string {
  return tipo ? etiquetasMarcacion[tipo] : 'Jornada completa';
}

export function etiquetaSolicitud(tipo: TipoSolicitud): string {
  return etiquetasSolicitud[tipo];
}

export function etiquetaEstado(estado: string): string {
  return etiquetasEstado[estado] ?? estado;
}

export function fechaLocal(fecha: Date): string {
  const local = new Date(fecha.getTime() - fecha.getTimezoneOffset() * 60000);
  return local.toISOString().slice(0, 10);
}

export function fechaHaceDias(fecha: string, dias: number): string {
  const [anio, mes, dia] = fecha.split('-').map(Number);
  const resultado = new Date(anio, mes - 1, dia);
  resultado.setDate(resultado.getDate() - dias);
  return fechaLocal(resultado);
}
