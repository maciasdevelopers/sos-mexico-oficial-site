export class logisticaCompraModelo{
  constructor(
    public compra_relacionada_token:string,
    public compra_relacionada_folio:string,
    public fecha_real_salida:string,
    public transporte_tipo:string,
    public transporte_concepto:string,
    public operador_nombre:string,
    public transporte_identificador:string,
    public tipoLugarDestino:string,
    public descripcionLugarDestino:string,
    //public moneda:string,
    //public moneda_code:string,
    //public cuenta_contable:string,
    //public servegresos:boolean,
    //public servingresos:boolean,
    //public servpropias:boolean,
    //public capt_cliente:boolean,
    //public capt_precio_x_articulo:boolean,
    //public capt_primero_cantidad:boolean,
    //public folio_corte:string,
  ){}
}
