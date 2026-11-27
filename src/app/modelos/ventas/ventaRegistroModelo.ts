export class ventaRegistroModelo{
  constructor(
    public ventaMonedaCode:string,
    public ventaMonedaDecimales:number,
    public ventaTipoCambio:number,
    public desgloseVenta:any,
    public totales_subtotal:string,
    public totales_descuento:string,
    public totales_iva:string,
    public totales_isr_retenido:string,
    public totales_iva_retenido:string,
    public totales_ieps:string,
    public totales_otros_impu_fed:string,
    public totales_otros_impu_local:string,
    public totales_total_format:string,
    public totales_total_inside:number
  ){}
}