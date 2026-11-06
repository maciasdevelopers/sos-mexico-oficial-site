export class clienteFormasCobroModelo{
	constructor(
		public docEstadoCuenta:any,
		public htmlEstadoCuenta:any,
		public typoEstadoCuenta:any,
		public nameEstadoCuenta:string,
		public tknFormaCobroClient:string,
		public tipoReferenciaPago:string,
		public clabeInterbancariaBanco:string,
		public clabeInterbancariaPlaza:string,
		public clabeInterbancariaCuenta:string,
		public clabeInterbancariaControl:string,
		public clabeInterbancariaPago:string
  ){}
}
