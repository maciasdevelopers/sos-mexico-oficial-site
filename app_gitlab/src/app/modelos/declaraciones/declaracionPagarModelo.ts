export class declaracionPagarModelo {
  constructor(
    public concepto_de_pago_token: string,
    public concepto_de_pago_name: string,
    public importe_a_favor: string,
    public a_cargo: string,
    public actualizaciones: string,
    public recargos: string,
    public otros_cargos: string,
    public otros_abonos: string,
    public cantidad_a_cargo: string,
  ) { }
}