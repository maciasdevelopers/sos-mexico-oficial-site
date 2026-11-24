export class puntoDeVentaModelo{
  constructor(
    public alias:string,
    public establecimiento:string,
    public responsable:string,

    public vincular_fondo_caja:boolean,
    public cajas_vinculadas:any,

    public vincular_cuentas_banc:boolean,
    public cuentas_banc_vinculadas:any,

    public vincular_monederos_electr:boolean,
    public monederos_electr_vinculados:any,

    public vincular_dispositivos:boolean,
    public dispositivos_vinculados:any,

    public observaciones:string
  ){}
}