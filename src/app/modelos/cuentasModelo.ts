export class cuentasModelo {
	constructor(
		public banco_clave: string,
		public banco_nombre_comercial: string,
		public banco_pais_origen:string,
		public contrato: string,
		public cuenta: string,
		public clabe_inter: string,
		public vigencia: string,
		public titularCuenta: string,
		public sucursal: string,
		public moneda_code: string,
		public moneda_decimales: string,
		public cuenta_contable: string,
		public areaEgresos: boolean,
		public areaIngresos: boolean,
		public areaValHumano: boolean,
		public opciones_adicionales: any
	) { }
}