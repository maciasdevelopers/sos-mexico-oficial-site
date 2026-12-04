export class solicitudCancelacionModelo {
  constructor(
    public documento_vinculado_token: string,
    public documento_vinculado_folio: string,
    public soli_fecha_contabilizacion: string,
    public soli_observaciones: string
  ) { }
}