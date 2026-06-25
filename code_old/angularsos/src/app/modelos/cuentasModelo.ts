export class cuentasModelo{
    constructor(
        public token_banco:string,
        public clave_banco:string,
        public contrato:string,
        public cuenta:string,
        public clabe_inter:string,
        public cliente:string,
        public sucursal:string,
        public tipoCuenta1:boolean,
        public tipoCuenta2:boolean,
        public tipoCuenta3:boolean,
        public opciones_adicionales:string
    ){}
}