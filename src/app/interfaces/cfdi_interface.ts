export interface CfdiCarga {
  uuid: string;
  rfcEmisor: string;
  rfcReceptor: string;
  total: number;
  subtotal: number;
  descuento: number;
  fecha: string;
  version: string;
  serie: string;
  folio: string;
  formaPago: string;
  metodoPago: string;
  moneda: string;
  tipoCambio: number;
  tipoComprobante: string;
  lugarExpedicion: string;
  noCertificado: string;
  sello: string;
  certificado: string;
  regimenEmisor: string;
  usoCfdiReceptor: string;
  regimenReceptor: string;
  domicilioReceptor: string;
  versionTimbre: string;
  fechaTimbrado: string;
  rfcProvCertif: string;
  noCertificadoSAT: string;
  selloCFD: string;
  selloSAT: string;
  // Campos retornados por el Servidor
  estatus?: 'CONCILIADO' | 'DIFERENCIA_MONTO' | 'NO_REGISTRADO_AGREGADO' | 'ERROR';
  db_id?: number;
}

export interface RespuestaCarga {
  success: boolean;
  message: string;
  conciliacion_id: number;
  resumen: {
    total: number;
    insertados: number;
    conciliados: number;
    diferencias: number;
  };
  detalles: CfdiCarga[];
}