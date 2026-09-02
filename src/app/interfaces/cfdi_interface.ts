export interface CfdiCarga {
  //comprobante
  comprob_version: string;
  comprob_serie: string;
  comprob_folio: string;
  comprob_fecha: string;
  comprob_forma_pago: string;
  comprob_subtotal: number;
  comprob_descuento: number;
  comprob_moneda: string;
  comprob_tipo_de_cambio: number;
  comprob_total: number;
  comprob_tipo_de_comprobante: string;
  comprob_metodo_de_pago: string;
  comprob_lugar_de_expedicion: string;
  comprob_no_de_certificado: string;
  comprob_sello: string;
  comprob_certificado: string;
  //emisor
  emisor_rfc: string;
	emisor_nombre: string;
	emisor_regimen_fiscal: string;
  //receptor
  receptor_rfc: string;
	receptor_uso_del_cfdi: string;
	receptor_regimen_fiscal: string;
	receptor_domicilio_fiscal: string;
  //complemento
  complem_uuid: string;
  complem_version: string;
  complem_fecha_timbrado: string;
  complem_rfc_prov_certif: string;
  complem_no_certificado_sat: string;
  complem_sello_cfd: string;
  complem_sello_sat: string;
  // Campos retornados por el Servidor
  estatus?: 'CONCILIADO' | 'DIFERENCIA_MONTO' | 'NO_REGISTRADO_AGREGADO' | 'OMITIDO_YA_CONCILIADO' | 'ERROR';
  db_id?: number;
}

export interface RespuestaCarga {
  success: boolean;
  message: string;
  conciliacion_id: number;
  resumen: {
    total: number;
    conciliados: number;
    diferencias: number;
    no_encontrados: number;
    omitidos: number;
  };
  detalles: CfdiCarga[];
}