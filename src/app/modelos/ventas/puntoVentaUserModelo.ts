export class puntoVentaUserModelo{
  constructor(
    public tokenPuntoVenta:string,
    public folioPuntoVenta:string,
    public nombrePuntoVenta:string,
    public establecimientoTokenPuntoVenta:string,
    public establecimientoAliasPuntoVenta:string,
    public establecimientoDireccionPuntoVenta:string,
    public cajasVinc:any,
    public cuentasBancvinc:any,
    public monederosElectronicos:any,
    public dispositivos:any,
  ){}
}