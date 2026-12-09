export class clienteModelo{
	constructor(
		//datos generales
    public tipoClient:string,
    public subtipoClient:string,
    public rfc_generico:string,
    public rfc:string,
    public rfc_back:string,
    public id_tax:string,
    public id_tax_back:string,
    public name_client:string,
    public name_client_back:string,
		//datos comerciales
    public comercial_nombre:string,
    public curp:string,
    public sitio_web:string,
    public paistoken:string,
    public listaPreciosVinculada:string,
    public tknRegimenFiscal:string,
    public cuenta_contable:string,
		//contacto
		public decideinfocontacto:boolean, 
		public listaContactoPersonal:any[],
		//informacion fiscal
		public tiene_docs_fiscales:boolean,
		public noCargaDocsFiscalesRazon:string, 
		
		public docSituacionFiscal:any,
		public typoSituacionFiscal:any,
		public htmlSituacionFiscalPdf:any,
		public htmlSituacionFiscalImg:any,

		public docCumplimientoObFiscales:any,
		public typoCumplimientoObFiscales:any,
		public htmlCumplimientoObFiscalesPdf:any,
		public htmlCumplimientoObFiscalesImg:any,
		
		public docContratos:any,
		public typoContratos:any,
		public htmlContratosPdf:any,
		public htmlContratosImg:any,

		//credito
		public decideaceptcredito:boolean, 
		public moneda_code:string,
		public moneda_decimales:number,
		public limite_credito:number,
		public dias_pago_credito:number,
		public comienzacomputo_credito:string,
	//forma de pago
		public decideformacobro:boolean,
		public docEstadoCuenta:any,
		public typoEstadoCuenta:any,
		public htmlEstadoCuentaPdf:any,
		public htmlEstadoCuentaImg:any,
		public tknFormaCobroClient:string,
		public tipoReferenciaPago:string,
		public clabeInterbancariaBanco:string,
		public clabeInterbancariaPlaza:string,
		public clabeInterbancariaCuenta:string,
		public clabeInterbancariaControl:string,
		public clabeInterbancariaPago:string,
	//emite_factura
		public emitirFactura:boolean,
		public classEntregaArtPago:boolean,

	//ubicacion
		public cod_postal:string,
		//dipomex
		public dipomex_cod_postal_estado:string,
		public dipomex_cod_postal_municipio:string,
		public dipomex_cod_postal_cp:string,
		public dipomex_cod_postal_colonias:any[],
		public dipomex_cod_postal_colonia_vinculada:string,
		public new_cod_postal_estado_name:string,
		public new_cod_postal_estado_abrev:string,
		public new_cod_postal_municipio:string,
		public new_cod_postal_cp:string,
		public new_cod_postal_colonia_vinculada:string,
		public listnewdireccionNac:any[],
		public newdireccionNac_nuevo_registro:any[],
  ){}
}
