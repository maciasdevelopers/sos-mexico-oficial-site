export class clientesDocFiscalModelo{
	constructor(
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
  ){}
}
