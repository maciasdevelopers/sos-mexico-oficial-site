export class activoIntangibleAngularModelo{
    constructor(
        public descripcion_activo:string,
        public categoria:string,
        public clave_sat:string,
        public amortizacionMetodo:string,
        public amortizacionContable:string,
        public amortizacionFiscal:string,
        public uso_cfdi:string,
        public periodoAmortizacion:string,
        public proveedor_relacionado_token:string,
        public proveedor_relacionado_clave:string,
    ){}
}