export class logisticaCompraModelo{
  constructor(
    public estado_alcanzado:string,
    public fecha_real_salida:string,
    public tentativaLlegadaLugarDestino:string,
    
    public hub_nombre:string,
    public hub_tipo_nodo:string,
    public hub_direccion_completa:string,
    public hub_ultima_milla:boolean,

    public transportes:any,
    public observaciones:string,
    //public tipoLugarDestino:string,
    //public descripcionLugarDestino:string
  ){}
}
