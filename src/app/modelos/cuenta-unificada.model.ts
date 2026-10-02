/**
 * Modelo de datos para la entidad de Catálogo de Cuentas Contables
 * Mapea directamente la estructura de la tabla cont_cuentas_contables_catalogo
 */
export interface ContCuentaContableCatalogo {
  /** Identificador único autonumérico (Primary Key) */
  token_cuenta_contable?: string;

  /** Identificador del Rubro / Mayor al que pertenece (Nivel 1) */
  nivel_uno_token?: string | null;

  /** Identificador de la Subcuenta a la que pertenece (Nivel 2) */
  nivel_dos_token?: string | null;

  /** Clave contable unificada/formateada (Ej. '1000', '1100-000', '1101-000-0001') */
  cuenta_clave: string;

  /** Consecutivo asignado al auxiliar (Ej. '0001') */
  consecutivo_auxiliar?: string | null;

  /** Nombre descriptivo de la cuenta, rubro o auxiliar */
  nombre_cuenta: string;

  /** 
   * Nivel jerárquico dentro del árbol contable:
   * 1 = Rubro / Cuenta de Mayor
   * 2 = Subcuenta
   * 3 = Cuenta Auxiliar de Registro
   */
  obj_nivel: number;

  /** Clasificación del estado financiero (Ej. 'ACTIVO CIRCULANTE', 'PASIVO A CORTO PLAZO', 'INGRESOS') */
  obj_tipo_cuenta: string | null;

  /** Naturaleza de la cuenta: 'D' = Deudora | 'A' = Acreedora */
  obj_naturaleza: 'D' | 'A' | string;

  /** Código agrupador asignado por el SAT (Ej. '101.01') */
  obj_codigo_sat?: string | null;

  /** Flag que indica si la cuenta recibe pólizas directamente (1) o es acumulativa (0) */
  obj_es_afectable: boolean;

  /** Flag para determinar si los movimientos de la cuenta aplican para la DIOT */
  obj_aplica_diot?: boolean;

  /** Flag para determinar si aplica revaluación por tipo de cambio/divisas */
  obj_aplica_revaluacion?: boolean;

  /** Campo de justificación de negocio (Metodología SOAP: Subjetivo, Objetivo, Análisis, Plan) */
  s_solicitud_contexto?: string | null;

  /** Estado del flujo de validación de la cuenta (Ej. 'PENDIENTE', 'APROBADA', 'RECHAZADA') */
  asses_estado_validacion?: 'PENDIENTE' | 'APROBADA' | 'RECHAZADA' | string;

  /** Descripción del plan de acción o propósito contable */
  plan_accion?: string | null;

  /** Identificador o nombre del usuario/sistema que evaluó o creó el registro */
  evaluado_por?: string | null;

  /** Timestamp de creación */
  created_at?: string | Date;

  /** Timestamp de última actualización */
  updated_at?: string | Date;

  // --- Propiedades auxiliares para la interfaz (no persistentes) ---
  
  /** Propiedad formateada para mostrar en dropdowns (Ej. '1100 - ACTIVO CIRCULANTE') */
  nombre_completo?: string;
}