export class puntoVentaUserModelo{
  constructor(
    public tokenPuntoVenta:string,
    public nombrePuntoVenta:string,
    public cajasVinc:any,
    public cuentasBancvinc:any,
    public monederosElectronicos:any,
    public dispositivos:any,
  ){}
}