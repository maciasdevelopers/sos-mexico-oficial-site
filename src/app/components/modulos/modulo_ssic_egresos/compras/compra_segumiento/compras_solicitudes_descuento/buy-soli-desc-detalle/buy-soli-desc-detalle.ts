import { ChangeDetectorRef, Component, Input, OnDestroy, OnInit } from '@angular/core';
import { Subject, Subscription, takeUntil } from 'rxjs';
import { ValidatorServService } from '../../../../../../../servicios/shared/forms/validator-serv.service';
import { ComprasServService } from '../../../../../../../servicios/modulo_ssic_egresos/compras-serv.service';
import { TranslateService } from '@ngx-translate/core';
import { ComunicacionInternaService } from '../../../../../../../servicios/shared/communications/comunicacion-interna.service';
import { NgxFileDropEntry } from 'ngx-file-drop';
import Swal from 'sweetalert2';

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
    '../../../../../../../styles/field_header.css',
    '../../../../../../../styles/switches.css',
    '../../../../../../../styles/docs_facturas.css',
    '../../../../egresos.css',
    './buy-soli-desc-detalle.css'
  ]
})
export class BuySoliDescDetalle implements OnInit, OnDestroy{
  public solicitud_descuento_token:string = "";
  loading = false;
  desglose_solicitud: any = [];
  searchComprasGeneral:any = [];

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
    dataBuscarCFDIConcepto:any = [];
    dataCFDI_conceptos:any = [];
    concepto_cfdi_partida_vinculada:string = "";
    concepto_cfdi_retenciones:string = "";
    concepto_cfdi_traslados:string = "";
    //partidas vinculadas
    partidaVinculadaCFDIRetenciones: string = "";
    partidaVinculadaCFDITraslados: string = "";
    dataConceptosINTERNO:any = [];
    
    //impuestos //cfdi:Comprobante/cfdi:Impuestos
    public dataCFDI_impuestos_retenidos_total:string = '';
    dataCFDI_impuestos_retenidos_lista:any = [];
    public dataCFDI_impuestos_trasladados_total:string = '';
    dataCFDI_impuestos_trasladados_lista:any = [];
    
    //cfdi:Comprobante//cfdi:Complemento//t:TimbreFiscalDigital
    dataCFDIComplemento:any = [];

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
  public desglose_compra_token:string = "";
  public desglose_compra_folio:string = "";
  public ver_seccion_compra_pagos:boolean = false;
  public compra_orden_pago_token:string = "";

  private subs: Subscription = new Subscription();
  private destruir$ = new Subject<void>();

  public procesos_descuento_solicitud: any = [
    { letrero: 'Aprobar', valor: 'aprobado' },
    { letrero: 'Rechazar', valor: 'rechazado' },
    { letrero: 'Cancelar', valor: 'cancelado' }
  ];

  dataComprasVinculadas:any = [];
  public procesos_descuento_solicitud_date_cont: string = "";
  public procesos_descuento_solicitud_accion: string = "";
  public procesos_descuento_solicitud_observ: string = "";

  constructor(
    private validator:ValidatorServService,
    private _comprServ: ComprasServService,
    private translate:TranslateService,
    private relInterna:ComunicacionInternaService,
    private cd: ChangeDetectorRef
  ) {
  }

  ngOnInit(): void {
    this.dataBuscarCFDIConcepto = ['Descripcion','articulo_homologado_folio','articulo_homologado_nombre','Unidad','ClaveProdServ','ValorUnitario','Cantidad',
      'Descuento','Importe','TotalRetenciones','TotalTraslados','Subtotal'];

    this.searchComprasGeneral = ['folio_compra','fecha_contabilizacion','proveedor_folio','proveedor_nombre','proveedor_nombre_comercial','compra_a_credito',
      'fecha_vencimiento','compra_moneda','compra_subtotal','compra_descuento','compra_retenciones','compra_traslados','importe_total_compra','aplica_recepcion_facturas',
      'recibeFactura','cfdi_comprobante_version','cfdi_comprobante_serie','cfdi_comprobante_folio','cfdi_comprobante_fecha','cfdi_comprobante_forma_de_pago','cfdi_comprobante_metodo_de_pago',
      'cfdi_comprobante_subtotal','cfdi_comprobante_moneda','cfdi_comprobante_tipo_de_cambio','cfdi_comprobante_total','cfdi_comprobante_confirmacion','cfdi_comprobante_tipo_de_comprobante',
      'cfdi_complementoFechaTimbrado','cfdi_complementoUUID','articulos_recibidos','total_articulos','lugarRecepcionTipo','lugarRecepcionTipo','lugarRecepcionDireccion','status_autorizacion',
      'existe_orden_recepcion','proveedor_token','bloqueo_orden_recepcion','uuid_orden_recepcion','folio_orden_pago','fecha_contabilizacion_orden_pago','pagos_realizados_fecha_contabilizacion',
      'pagos_realizados_fecha_contabilizacion','existe_orden_pago'];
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
      //console.log(this.desglose_solicitud);
      this.resultXml = 'validoXml';
      
      response.descuento_desglose.forEach((row: any) => {
        this.dataCFDI_emisor_Token = row.proveedor_token;

        this.dataCFDI_comprobante = row.dataCFDIComprobante;
        this.dataCFDIEmisor = row.dataCFDIEmisor;
        this.dataCFDIReceptor = row.dataCFDIReceptor;
        this.dataCFDI_conceptos = row.dataCFDIConceptos;
        this.dataCFDIComplemento = row.dataCFDIComplemento;
        this.dataCFDIRelacionados = row.dataCFDIRelacionados;

        this.dataConceptosINTERNO = row.descuentoDesglose;
        this.dataComprasVinculadas = row.comprasVinculadas;

        var totales_subtotal = 0;
        var totales_descuento = 0;
        var totales_retenciones = 0;
        var totales_traslados = 0;
        var totales_total = 0;
        //this.dataConceptosINTERNO.forEach((int:any) => {
        //  let limpios_Importe = int.Importe.replace(/[$,]/g, '');
        //  let limpios_Descuento = int.Descuento.replace(/[$,]/g, '');
        //  let limpios_TotalRetenciones = int.TotalRetenciones.replace(/[$,]/g, '');
        //  let limpios_TotalTraslados = int.TotalTraslados.replace(/[$,]/g, '');
        //  let limpios_Subtotal = int.Subtotal.replace(/[$,]/g, '');
        //
        //  totales_subtotal += parseFloat(limpios_Importe);
        //  totales_descuento += parseFloat(limpios_Descuento);
        //  totales_retenciones += parseFloat(limpios_TotalRetenciones);
        //  totales_traslados += parseFloat(limpios_TotalTraslados);
        //  totales_total += parseFloat(limpios_Subtotal);
        //});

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
    console.error('Error al obtener la información solicitada:', error);
    this.desglose_solicitud = [];
  }

  verConceptoCFDIPartidaDetCompra(row: any) {
    this.concepto_cfdi_partida_vinculada = this.concepto_cfdi_partida_vinculada === row ? null : row;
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

  verConceptoCFDIRetenciones(row_cfdi_concept: any){
    this.concepto_cfdi_retenciones = this.concepto_cfdi_retenciones === row_cfdi_concept ? null : row_cfdi_concept;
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

  verConceptoCFDITraslados(row_cfdi_concept: any){
    this.concepto_cfdi_traslados = this.concepto_cfdi_traslados === row_cfdi_concept ? null : row_cfdi_concept;
  }

  PartidaDetCompraRetenciones(row: any) {
    //this.limpiaSecciones();
    this.partidaVinculadaCFDIRetenciones = this.partidaVinculadaCFDIRetenciones === row ? null : row;
  }

  PartidaDetCompraTraslados(row: any) {
    //this.limpiaSecciones();
    this.partidaVinculadaCFDITraslados = this.partidaVinculadaCFDITraslados === row ? null : row;
  }

  showCompraSeleccionadaSeguimientoOrdenPago(cBuy:any) {
    //cBuy.token_compras,cBuy.folio_compra,cBuy.token_orden_pago
    this.desglose_compra_token = cBuy.token_compras;
    this.desglose_compra_folio = cBuy.folio_compra;
    this.compra_orden_pago_token = cBuy.token_orden_pago;
    this.ver_seccion_compra_pagos = true;
    //this.relInterna.mensajeComprasDesglose("ver_desglose_compra",token_compras);

    const url = `plataformas/ssic/egresos/ordenes_de_compra/seguimiento_orden_pago?compra=${cBuy.token_compras}&orden_pago=${cBuy.token_orden_pago}`;
    const nuevaVentana = window.open(url, '_blank', 'width=800,height=600');
    
    if (!nuevaVentana) {
      console.warn('El navegador bloqueó la ventana emergente (pop-up).');
    }
  }

  soliDescAprovDate(event: any) {
    const validacion = event.value != "" && this.validator.filtroFecha(event.value);
    this.procesos_descuento_solicitud_date_cont = validacion ? event.value : '';
    validacion ? this.validator.correctoInputRow(event) : this.validator.errorInputRow(event);
  }

  soliDescAprovAction(tipo: any) {
    var tipoProcessDescuentoAction = document.getElementById("tipoProcessDescuentoAction");
    let option = this.procesos_descuento_solicitud.find((row: any) => row.valor === tipo);
    const validacion = tipo != "" && this.validator.filtroAlfaNumerico(tipo) && typeof option !== 'undefined';
    this.procesos_descuento_solicitud_accion = validacion ? tipo : '';
    validacion ? this.validator.correctoSelectBrowser(tipoProcessDescuentoAction) : this.validator.errorSelectBrowser(tipoProcessDescuentoAction);
  }

  soliDescAprovObserva(event: any) {
    const validacion = event.value != "" && this.validator.strFilter(event.value) == true && event.value.length >= 4;
    this.procesos_descuento_solicitud_observ = validacion ? event.value : "";
    validacion ? this.validator.correctoInputRow(event) : this.validator.errorInputRow(event);
    //console.log(this.procesos_descuento_solicitud_observ);
  }

  get enableBtnAprovDesc(): Boolean {
    const okAprovContDate = this.procesos_descuento_solicitud_date_cont != "" && this.validator.filtroFecha(this.procesos_descuento_solicitud_date_cont);
    const okAprovAction = this.procesos_descuento_solicitud_accion != "" && this.validator.filtroAlfaNumerico(this.procesos_descuento_solicitud_accion);
    const okAprovComments = this.procesos_descuento_solicitud_observ != "" && this.validator.filtroAlfaNumerico(this.procesos_descuento_solicitud_observ);
    return okAprovContDate && okAprovAction && okAprovComments;
  }

  aprovDescuentoCompra(formSolicitud: any) {
    Swal.fire({
      title: this.translate.instant("swal_attenc"),
      text: this.translate.instant("swal_insert"),
      icon: 'warning',
      confirmButtonColor: '#388E3C',
      confirmButtonText: this.translate.instant("swal_yes_insert"),
      showCancelButton: true,
      cancelButtonColor: '#D32F2F',
      cancelButtonText: this.translate.instant("swal_cancel"),
    }).then((result) => {
      if (result.isConfirmed) {
        this._comprServ.autorizarComprasDescuentos(
          this.solicitud_descuento_token,
          this.procesos_descuento_solicitud_date_cont,
          this.procesos_descuento_solicitud_accion,
          this.procesos_descuento_solicitud_observ,
          this.dataComprasVinculadas
        ).subscribe(
          response => {
            let translate_response = this.translate.instant(response.message);
            if (response.status == 'success') {
              Swal.fire({
                position: 'center',
                icon: 'success',
                title: translate_response,
                showConfirmButton: false,
                timer: 3000
              })
              this.relInterna.mensajeComprasPagarRegistro("nuevo_registro", response.token_compras, response.token_proveedor, response.token_ordenPago);
              location.reload();
            }
            if (response.status == 'error') {
              Swal.fire({
                position: 'top-end',
                icon: 'warning',
                title: translate_response,
                showConfirmButton: false,
                timer: 3000
              });
            }
          },
          error => {
            console.log(error);
          }
        );
      }
    })
  }

  ngOnDestroy(): void {
    this.subs.unsubscribe();
    this.destruir$.next();
    this.destruir$.complete();
  }
}
