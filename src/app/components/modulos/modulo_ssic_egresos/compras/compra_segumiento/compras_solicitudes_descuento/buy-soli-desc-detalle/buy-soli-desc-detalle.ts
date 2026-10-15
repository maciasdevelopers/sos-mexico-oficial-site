import { ChangeDetectorRef, Component, Input, OnDestroy, OnInit } from '@angular/core';
import { Subject, Subscription, takeUntil } from 'rxjs';
import { ValidatorServService } from '../../../../../../../servicios/validator-serv.service';
import { ComprasServService } from '../../../../../../../servicios/ssic/compras-serv.service';
import { TranslateService } from '@ngx-translate/core';
import { ComunicacionInternaService } from '../../../../../../../servicios/comunicacion-interna.service';
import { NgxFileDropEntry } from 'ngx-file-drop';

@Component({
  selector: 'compras_solicitud_descuento_desglose',
  standalone: false,
  templateUrl: './buy-soli-desc-detalle.html',
    styleUrls: [
    '../../../../../../../styles/listas_ps.css',
    '../../../../../../../styles/datatable.css',
    '../../../../../../../styles/dropdown.css',
    '../../../../../../../styles/tabs.css',
    '../../../../../../../styles/input_group.css',
    '../../../../../../../styles/file_input.css',
    '../../../../../../../styles/buttons.css',
    '../../../../../../../styles/modals.css',
    '../../../../../../../styles/cabecera.css',
    '../../../../../../../styles/cards.css',
    '../../../../../../../styles/clientes.css',
    '../../../../../../../styles/collapsible.css',
    '../../../../../../../styles/row.css',
    '../../../../../../../styles/encabezados.css',
    '../../../../../../../styles/buscador.css',
    '../../../../../../../styles/radioButtons.css',
    '../../../../../../../styles/paginador.css',
    '../../../../../../../styles/landing.css',
    '../../../../../../../styles/colores.css',
    '../../../../../../../styles/div_explain.css',
    '../../../../../../../styles/switches.css',
    '../../../../egresos.css',
    './buy-soli-desc-detalle.css'
  ]
})
export class BuySoliDescDetalle implements OnInit, OnDestroy{
  public solicitud_descuento_token:string = "";
  loading = false;
  desglose_solicitud: any = [];

  //Factura CFDI (XML)
  public imagenEvidenciaXml: any;
  public resultXml:string = '';

  //cfdi:Comprobante
  dataCFDI_comprobante:any = [];
  public dataCFDI_comprobante_TipoComprobante:string = '';
  public dataCFDI_comprobante_TipoCambio: string = '1.00';
  public dataCFDI_comprobante_Moneda:string = '';
  public dataCFDI_comprobante_MoneDecimales: number = 2;
  public dataCFDI_comprobante_Total:string = '';
  public dataCFDI_comprobante_formaPago:string = '';
  public dataCFDI_comprobante_MetodoPago:string = '';

  //cfdi:Comprobante//cfdi:CfdiRelacionados
  dataCFDIRelacionados:any = [];

  //cfdi:Comprobante//cfdi:Emisor
  public dataCFDI_emisor_Token:string = '';
  public dataCFDI_emisor_Rfc:string = '';
  public dataCFDI_emisor_Rfc_registrado: boolean = false;
  public dataCFDI_emisor_new_registro: boolean = false;
  dataCFDIEmisor:any = [];

  //cfdi:Comprobante//cfdi:Receptor
  public dataCFDI_receptor_Rfc:string = '';
  dataCFDIReceptor:any = [];
  public dataCFDI_receptor_UsoCFDI:string = '';

  //cfdi:Comprobante//cfdi:Conceptos'
  dataBuscarConceptoINTERNO:any = [];
  dataConceptosINTERNO:any = [];
  dataCFDI_conceptos:any = [];
  dataINTERNO_seleccion_concepto:any = [];
  concepto_cfdiSeleccionadoRetenciones: string = "";
  concepto_cfdiSeleccionadoTraslados: string = "";
  public articulo_homologado_view: boolean = false;
  retencionSeleccionada: any;
  trasladoSeleccionado: any;
  public selectvalidatexmlArticulos: boolean = false;

 //impuestos //cfdi:Comprobante/cfdi:Impuestos
  public dataCFDI_impuestos_retenidos_total:string = '';
  dataCFDI_impuestos_retenidos_lista:any = [];
  public dataCFDI_impuestos_trasladados_total:string = '';
  dataCFDI_impuestos_trasladados_lista:any = [];

  //cfdi:Comprobante//cfdi:Complemento//t:TimbreFiscalDigital
  dataCFDIComplemento:any = [];
  public dataCFDI_complemento_UUID:string = '';
  public dataCFDI_complemento_SelloCFD:string = '';

  //Factura CFDI (PDF)
  public imagenEvidenciaPdf: any;

  //verificacion de comprobante
  public imagenEvidenciaVerificacion: any;

  //extras
  public compra_observaciones:string = '';
  public anexosCompraFiles: NgxFileDropEntry[] = [];
  public anexosCompraDocs: any[] = [];
  public anexosCompraNames:any = [];

  //registro de compra
  public cargandoCompras:string = '';

  private subs: Subscription = new Subscription();
  private destruir$ = new Subject<void>();

  constructor(
    private validator:ValidatorServService,
    private _comprServ: ComprasServService,
    private translate:TranslateService,
    private relInterna:ComunicacionInternaService,
    private cd: ChangeDetectorRef
  ) {
  }

  ngOnInit(): void {
  }

  @Input() set descuento_solicitud(value: string) {
    if (value) {
      this.solicitud_descuento_token = value;
      this.verDescuentoInfo();
    }
  }

  verDescuentoInfo(){
    this._comprServ.desgloseDescuentoSolicitud(this.solicitud_descuento_token).pipe(takeUntil(this.destruir$)).subscribe({
      next: (response) => this.procesarRespuesta(response),
      error: (err) => this.manejarError(err)
    });
  }

  private procesarRespuesta(response: any) {
    this.loading = false;
    if (response.status === 'success') {
      this.desglose_solicitud = response.descuento_desglose;
      console.log(this.desglose_solicitud);
      this.resultXml = 'validoXml';
      
      response.descuento_desglose.forEach((row: any) => {
        this.dataCFDI_emisor_Token = row.proveedor_token;

        this.dataCFDI_comprobante = row.dataCFDIComprobante;
        this.dataCFDIEmisor = row.dataCFDIEmisor;
        this.dataCFDIReceptor = row.dataCFDIReceptor;
        this.dataCFDI_conceptos = row.dataCFDIconceptos;
        this.dataCFDIComplemento = row.dataCFDIComplemento;
        this.dataCFDIRelacionados = row.dataCFDIRelacionados;

        this.dataConceptosINTERNO = row.descuentoDesglose;

        var totales_subtotal = 0;
        var totales_descuento = 0;
        var totales_retenciones = 0;
        var totales_traslados = 0;
        var totales_total = 0;
        this.dataConceptosINTERNO.forEach((int:any) => {
          let limpios_Importe = int.Importe.replace(/[$,]/g, '');
          let limpios_Descuento = int.Descuento.replace(/[$,]/g, '');
          let limpios_TotalRetenciones = int.TotalRetenciones.replace(/[$,]/g, '');
          let limpios_TotalTraslados = int.TotalTraslados.replace(/[$,]/g, '');
          let limpios_Subtotal = int.Subtotal.replace(/[$,]/g, '');

          totales_subtotal += parseFloat(limpios_Importe);
          totales_descuento += parseFloat(limpios_Descuento);
          totales_retenciones += parseFloat(limpios_TotalRetenciones);
          totales_traslados += parseFloat(limpios_TotalTraslados);
          totales_total += parseFloat(limpios_Subtotal);
        });
        //this.compra_subtotal = numeral(totales_subtotal).format('2.' + '0'.repeat(this.dataCFDI_comprobante_MoneDecimales));
        //this.compra_descuento = numeral(totales_descuento).format('0.' + '0'.repeat(this.dataCFDI_comprobante_MoneDecimales));
        //this.compra_retenciones = numeral(totales_retenciones).format('0.' + '0'.repeat(this.dataCFDI_comprobante_MoneDecimales));
        //this.compra_traslados = numeral(totales_traslados).format('0.' + '0'.repeat(this.dataCFDI_comprobante_MoneDecimales));
        //this.compra_total = numeral(totales_total).format('0.' + '0'.repeat(this.dataCFDI_comprobante_MoneDecimales));
        
        this.dataCFDI_impuestos_retenidos_lista = row.dataCFDI_impuestos_retenidos_lista;
        this.dataCFDI_impuestos_trasladados_lista = row.dataCFDI_impuestos_trasladados_lista;

      });

      this.cd.detectChanges(); // Forzamos detección de cambios si es necesario
    } else {
      this.desglose_solicitud = []; // O manejar mensaje de "sin datos"
    }
  }

  private manejarError(error: any) {
    this.loading = false;
    console.error('Error al cargar compras:', error);
    this.desglose_solicitud = [];
  }

  verConceptoXMLProductosYServicios(row_cfdi_concept: any) {
    row_cfdi_concept.partida_homologada_view = !row_cfdi_concept.partida_homologada_view ? true : false;
  }

  //Retenciones
  activaBotonRetencionesClass(row_cfdi_concept: any) {
    var clase = "";
    if (row_cfdi_concept.retenciones.length == 0) {
      clase = "bg-blue-600 disabled";
    } else {
      clase = "bg-blue-600";
    }
    return clase;
  }

  activaBotonRetencionesEnabled(row_cfdi_concept: any) {
    const valida_abre_tras = row_cfdi_concept.retenciones.length > 0;
    return valida_abre_tras;
  }

  activaBotonRetencionesIcono(row_cfdi_concept: any) {
    var clase = "";
    if ( row_cfdi_concept.retenciones.length == 0) {
      clase = "fa-ban";
    } else {
      clase = "fa-eye";
    }
    return clase;
  }

  verConceptoXMLRetenciones(row_cfdi_concept: any){
    row_cfdi_concept.articulo_retenciones_modal = !row_cfdi_concept.articulo_retenciones_modal ? true : false ;
  }

  //traslados
  activaBotonTrasladosClass(row_cfdi_concept: any) {
    var clase = "";
    if (row_cfdi_concept.traslados.length == 0) {
      clase = "bg-blue-600 disabled";
    } else {
      clase = "bg-blue-600";
    }
    return clase;
  }

  activaBotonTrasladosEnabled(row_cfdi_concept: any) {
    const valida_abre_tras = row_cfdi_concept.traslados.length > 0;
    return valida_abre_tras;
  }

  activaBotonTrasladosIcono(row_cfdi_concept: any) {
    var clase = "";
    if (row_cfdi_concept.traslados.length == 0) {
      clase = "fa-ban";
    } else {
      clase = "fa-eye";
    }
    return clase;
  }

  verConceptoXMLTraslados(row_cfdi_concept: any){
    row_cfdi_concept.articulo_traslados_modal = !row_cfdi_concept.articulo_traslados_modal ? true : false ;
  }

  ngOnDestroy(): void {
    this.subs.unsubscribe();
    this.destruir$.next();
    this.destruir$.complete();
  }
}
