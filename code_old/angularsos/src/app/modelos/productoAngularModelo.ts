export class productoAngularModelo{
    constructor(
        public logoProducto:string,
        public fechaAlta:string,
        public clasificacion:string,
        public genero:string,
        public clave_sat:number,
        public concepto:string,
        public marca:string,
        public stock_min:number,
        public stock_max:number,
        public costeo:string,
        public unidad_entrada:string,
        public unidad_salida:string,
        public num_serie:boolean,
        public num_lote:boolean,
        public pedimentoAduanal:boolean,
        public proveedor:string,
        //public turnos:string
    ){}
}