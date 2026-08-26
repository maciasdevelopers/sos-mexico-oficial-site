import { ChangeDetectorRef, Component, OnDestroy, OnInit } from '@angular/core';
import { Subject, Subscription, takeUntil } from 'rxjs';
import { Usuarios } from '../../../../../modelos/Usuarios';
import { OrdenPagoService } from '../../../../../servicios/ssic/orden-pago.service';
import { ValidatorServService } from '../../../../../servicios/validator-serv.service';
import { TranslateService } from '@ngx-translate/core';
import { SentinelArkManager } from '../../../../../servicios/sentinel-ark-manager';
import { DescargaExcel } from '../../../../../servicios/descarga-excel';
import { ExcelColumnas } from '../../../../../interfaces/ExcelColumnas';
import Swal from 'sweetalert2';
import { ComunicacionInternaService } from '../../../../../servicios/comunicacion-interna.service';
import { NgxFileDropEntry } from 'ngx-file-drop';
import { MessageService } from 'primeng/api';
import { nodeFromXmlElement } from '@nodecfdi/cfdi-core';
import { CFDIService } from '../../../../../servicios/xml/cfdi.service';
import { SessionContextService } from '../../../../../servicios/session-context';
import { comprasModeloFContabilizacion } from '../../../../../modelos/compras/compra/comprasModeloFContabilizacion';
import { ProveedoresService } from '../../../../../servicios/proveedores.service';
import { ComprasServService } from '../../../../../servicios/ssic/compras-serv.service';
import numeral from 'numeral';
import { MonedasService } from '../../../../../servicios/monedas.service';

@Component({
  selector: 'fnzs_op_pagos_carga_cfdi',
  standalone: false,
  templateUrl: './op-pagos-carga-cfdi.html',
  styleUrls: [
    '../../../../../styles/listas_ps.css',
    '../../../../../styles/datatable.css',
    '../../../../../styles/tabs.css',
    '../../../../../styles/input_group.css',
    '../../../../../styles/buttons.css',
    '../../../../../styles/modals.css',
    '../../../../../styles/cabecera.css',
    '../../../../../styles/clientes.css',
    '../../../../../styles/collapsible.css',
    '../../../../../styles/encabezados.css',
    '../../../../../styles/buscador.css',
    '../../../../../styles/radioButtons.css',
    '../../../../../styles/paginador.css',
    '../../../../../styles/breadcrumb.css',
    '../../../../../styles/dropdown.css',
    '../../../../../styles/canvas.css',
    '../../../../../styles/loading.css',
    '../../../../../styles/navegador.css',
    '../../../../../styles/listas_ps.css',
    '../../../../../styles/landing.css',
    '../../../../../styles/colores.css',
    '../../../../../styles/explain.css',
    '../../../../../styles/switches.css',
    '../../finanzas.css',
    './op-pagos-carga-cfdi.css',
  ]
})
export class OpPagosCargaCFDI implements OnInit, OnDestroy {
  public usuario: Usuarios;
  public identidad: any;
  
  //monedas
  catalogo_monedas_api: any = [];
  //Catalogo de productos y servicios
  prodservCatGeneral: any = [];

  public fcontab_compra_modelo: comprasModeloFContabilizacion;
  //fecha de registro
  public compra_fecha_registro: string = "";
  //fecha de contabilizacion
  public compra_fecha_contabilizacion: string = "";
  //fecha de contabilizacion
  public compra_fecha_vencimiento: string = "";
  //folio de registro
  public compra_folio_registro: string = "";

  //Factura CFDI (XML)
  public documentoCFDIXml: any;
  documentoCFDIXmlName: string = '';
  public resultXml: string = '';
  //cfdi:Comprobante
  dataCFDI_comprobante_obj: any = {};
  public dataCFDI_comprobante_TipoComprobante: string = '';
  public dataCFDI_comprobante_TipoCambio: string = '1.00';
  public dataCFDI_comprobante_Moneda: string = '';
  public dataCFDI_comprobante_MoneDecimales: number = 2;
  public dataCFDI_comprobante_Total: string = '';
  public dataCFDI_comprobante_formaPago: string = '';
  public dataCFDI_comprobante_MetodoPago: string = '';

  //dataCFDIRelacionados:any = [];
  dataCFDIRelacionados_obj: any = {};

  //cfdi:Comprobante//cfdi:Emisor
  dataCFDIEmisor_obj: any = {};
  dataEmisor: any = [];
  public dataCFDI_emisor_Rfc: string = '';
  public dataCFDI_emisor_token: string = '';
  public dataCFDI_emisor_Rfc_registrado: boolean = false;
  public dataCFDI_emisor_new_registro: boolean = false;

  public aplica_anticipo_a_proveedor: string = "No";
  proveedorAnticipoTotal: number = 0;
  proveedorAnticipoTotalFormat: string = "";
  proveedorAnticipoaplicado: number = 0;
  proveedorAnticipoRestanteFormat: string = "";
  public prov_seleccionado_acepta_credito: boolean = false;

  //cfdi:Comprobante//cfdi:Receptor
  dataCFDIReceptor_obj: any = {};
  public dataCFDI_receptor_Rfc: string = '';
  public dataCFDI_receptor_UsoCFDI: string = '';
  //cfdi:Comprobante//cfdi:Conceptos'
  dataCFDI_conceptos: any = [];
  dataCFDIBuscarConcepto: any = [];
  retencionSeleccionada: any;
  trasladoSeleccionado: string = "";
  public selectvalidatexmlArticulos: boolean = false;
  public compra_subtotal: string = '0.00';
  public compra_descuento: string = '0.00';
  public compra_retenciones: string = '0.00';
  public compra_traslados: string = '0.00';
  public compra_total: string = '0.00';
  //impuestos //cfdi:Comprobante/cfdi:Impuestos
  public dataCFDI_impuestos_retenidos_total: number = 0;
  dataCFDI_impuestos_retenidos_lista: any = [];
  public dataCFDI_impuestos_trasladados_total: number = 0;
  dataCFDI_impuestos_trasladados_lista: any = [];
  //cfdi:Comprobante//cfdi:Complemento//t:TimbreFiscalDigital
  //dataCFDIComplemento:any = [];
  dataCFDIComplemento_obj: any = {};
  dataCFDIComplemento_carta_porte_obj: any = {};
  public dataCFDI_complemento_UUID: string = '';
  public dataCFDI_complemento_SelloCFD: string = '';
  //activos
  amortizacion_periodos:any = []
  listActivosFijos: any = [];
  rangoPeriodoFijosActivos: Date[] | undefined;
  indicadorFijosActivos:'hoy'|'esta_semana'|'este_mes'|'mes_anterior'|'otras_fechas'|'all_partidas' = 'hoy';
  expandRowsActivoFijo: { [s: string]: boolean } = {};

  listActivosIntangibles: any = [];
  rangoPeriodoDiferidosActivos: Date[] | undefined;
  indicadorDiferidosActivos:'hoy'|'esta_semana'|'este_mes'|'mes_anterior'|'otras_fechas'|'all_partidas' = 'hoy';
  expandRowsActivoDiferido: { [s: string]: boolean } = {};

  //Factura CFDI (PDF)
  public documentoCFDIPdf: any;
  documentoCFDIPdfName: string = '';

  //verificacion de comprobante
  public documentoCFDISATPdf: any;
  documentoCFDISATPdfName: string = '';

  //proceso de compra
  public compra_contado_credito: string = 'contado';

  //recepcion de articulo antes o despues de pago
  public classRecibeArtPago: boolean = false;

  //lugar de entrega
  public tipoLugarRecepcion: string = '';
  public compra_fecha_tentativa_salida: string = '';
  public tknLugarSalida: string = '';
  public compra_fecha_tentativa_recepcion: string = '';
  public tknLugarRecepcion: string = '';

  //establecimientos
  arrayEstablecCompras: any = [];
  public compra_establecimientos_registro_modal: boolean = false;

  //extras
  public compra_observaciones: string = '';
  public anexosCompraFiles: NgxFileDropEntry[] = [];
  public anexosCompraDocs: any[] = [];
  public anexosCompraNames: any = [];

  //registro de compra
  public cargandoCompras: string = '';
  public compra_proceso_pago: boolean = false;

  private pagoSubscription!: Subscription;
  private proveedorRegistroSubscription!: Subscription;

  complem_cporte_ubica_domi: any;
  complem_cporte_merc_autot_atidveh: any;
  complem_cporte_merc_autot_seguros: any;
  complem_cporte_merc_autot_remolques: any;
  complem_cporte_contenedor_maritimo: any;
  complem_cporte_ferro_derechos_de_paso: any;
  complem_cporte_ferro_carro: any;
  
  private destruir$ = new Subject<void>();

  constructor(
    private ordenPago: OrdenPagoService,
    private validator: ValidatorServService,
    private translate: TranslateService,
    private sentinela: SentinelArkManager,
    private servXlsx: DescargaExcel,
    private relInterna: ComunicacionInternaService,
    private cd: ChangeDetectorRef,
    private cfdiServ: CFDIService,
    private _provServ: ProveedoresService,
    private _comprServ: ComprasServService,
    private _monedasServ: MonedasService,
    private sessionContext: SessionContextService,
    private primeAlerts: MessageService
  ) {
    this.usuario = new Usuarios(1, "", "", "", "", "", "", "", 1, 1, "", "", "", "");
    this.fcontab_compra_modelo = new comprasModeloFContabilizacion('', false);
    this.identidad = this.sentinela.getIdentifUsuario();
  }

  ngOnInit(): void {
    //this.getRespuestaOrdSeccionModule();
    //this.getRespuestaPagoRealizado();
    this.monedasCatalogoApi();
  }

  getRespuestaOrdSeccionModule() {
    this.relInterna.mensajeOrdPagoSeccionModule$.pipe(takeUntil(this.destruir$)).subscribe(
      (mensaje: any) => {
        if (mensaje == "seccion_op_pagos_done") {
          console.log(mensaje);
          //if (this.list_pagos_done.length === 0) this.lista_pagos_realizados('hoy');
        }
      }
    );
  }

  /*onFileSelected(event: Event, type: 'xml' | 'pdf'): void {
    const element = event.currentTarget as HTMLInputElement;
    const fileList: FileList | null = element.files;

    if (fileList && fileList.length > 0) {
      const file = fileList[0];

      if (type === 'xml') {
        this.selectedXmlFile = file;
        this.xmlFileName = file.name;
      } else if (type === 'pdf') {
        this.selectedPdfFile = file;
        this.pdfFileName = file.name;
      }
    }
  }*/

  keepOrder = (a: any, b: any): number => {
    return 0;
  }

  formatLabel(key: string): string {
    return key.replace(/_/g, ' ').replace(/\b\w/g, l => l.toUpperCase());
  }

  async cargaXmlCompra(e: any, objeto: any): Promise<void> {
    const doc_xml = objeto.files[0];
    var fact_xml_pago_input = document.getElementById("fact_xml_pago_input");

    const xml_name = doc_xml.name;
    const xml_tipo = doc_xml.type == 'text/xml' && doc_xml.name.toLowerCase().endsWith('.xml');
    const xml_size = doc_xml.size <= 2000000;
    if (xml_tipo && xml_size) {
      this.documentoCFDIXmlName = xml_name;
      this.documentoCFDIXml = doc_xml;
      try {
        await this.lecturaInternaXML(objeto,fact_xml_pago_input);
      } catch (error) {
        this.primeAlerts.add({ severity: 'error', summary: 'SOS-México informa: ', detail: 'Error en el procesamiento de información' });
      }
    } else {
      this.primeAlerts.add({ severity: 'error', summary: 'SOS-México informa: ', detail: !xml_tipo ? 'El archivo no es un XML.' : 'El archivo supera el límite de 2MB.' });
      this.validator.errorInputRow(fact_xml_pago_input);
    }
  }

  monedasCatalogoApi() {
    this._monedasServ.getApiMonedasCatalogo().subscribe(
      response => {
        if (response.status == 'success') {
          this.catalogo_monedas_api = response.monedas;
          console.log(this.catalogo_monedas_api);
        }
      }
    )
  }

  deleteXmlCompra(): void {
    this.documentoCFDIXml = null;
  }

  deletePdfCompra(): void {
    this.documentoCFDIPdf = null;
  }

  limpiaXMLData() {
    this.resultXml = '';
    //cfdi:Comprobante
    this.dataCFDI_comprobante_obj = {};
    this.dataCFDI_comprobante_TipoComprobante = '';
    this.dataCFDI_comprobante_formaPago = '';
    this.dataCFDI_comprobante_MetodoPago = '';
    this.dataCFDI_comprobante_Moneda = '';
    this.dataCFDI_comprobante_MoneDecimales = 2;
    this.dataCFDI_comprobante_Total = '';
    //cfdi:Comprobante//cfdi:CfdiRelacionados
    this.dataCFDIRelacionados_obj = {};
    //cfdi:Comprobante//cfdi:Emisor
    this.dataCFDI_emisor_Rfc = '';
    this.dataCFDI_emisor_Rfc_registrado = false;
    this.dataCFDI_emisor_new_registro = false;
    this.dataCFDIEmisor_obj = {};
    //cfdi:Comprobante//cfdi:Receptor
    this.dataCFDIReceptor_obj = {};
    this.dataCFDI_receptor_Rfc = '';
    this.dataCFDI_receptor_UsoCFDI = '';
    //cfdi:Comprobante//cfdi:Conceptos'
    this.dataCFDI_conceptos = [];
    //impuestos //cfdi:Comprobante/cfdi:Impuestos
    this.dataCFDI_impuestos_retenidos_total = 0;
    this.dataCFDI_impuestos_retenidos_lista = [];
    this.dataCFDI_impuestos_trasladados_total = 0;
    this.dataCFDI_impuestos_trasladados_lista = [];
    //cfdi:Comprobante//cfdi:Complemento//t:TimbreFiscalDigital
    this.dataCFDIComplemento_obj = {};
    this.dataCFDIComplemento_carta_porte_obj = {};
    this.dataCFDI_complemento_UUID = '';
    this.dataCFDI_complemento_SelloCFD = '';
  }

  async lecturaInternaXML(objeto: any,xml_input:any) {
    this.resultXml = 'errorXml';
    this.limpiaXMLData();

    if (!this.documentoCFDIXml) {
      this.validator.errorInputRow(xml_input);
      return;
    }

    const reader = new FileReader();

    try {
      const xmlString = await this.leerXmlAsText(this.documentoCFDIXml);
      const xmlDoc = new DOMParser().parseFromString(xmlString, 'text/xml');

      if (xmlDoc.getElementsByTagName('parsererror').length > 0) {
        throw new Error('XML_PARSE_ERROR');
      }

      const xmlElement: any = xmlDoc.documentElement;
      const xmlNode = nodeFromXmlElement(xmlElement);
      const childNodes = xmlNode.children();

      this.dataCFDI_comprobante_Total = xmlNode.getAttribute('Total');
      this.dataCFDI_comprobante_TipoComprobante = xmlNode.getAttribute('TipoDeComprobante');
      this.dataCFDI_emisor_Rfc = this.cfdiServ.obtenRFCEmisor(childNodes.getNodesByName("cfdi:Emisor")).toString();
      this.dataCFDI_receptor_Rfc = this.cfdiServ.obtenReceptor(childNodes.getNodesByName("cfdi:Receptor")).toString();
      this.dataCFDI_complemento_UUID = this.cfdiServ.obtenComplementoUUID(childNodes.getNodesByName("cfdi:Complemento")).toString();
      this.dataCFDI_complemento_SelloCFD = this.cfdiServ.obtenComplementoSelloCFD(childNodes.getNodesByName("cfdi:Complemento")).toString();

      const rfc_emp_user_receptor = this.sessionContext.empresa_data?.rfc_emp || "";
      const company_emp_user_receptor = this.sessionContext.empresa_data?.company_name_large || "";

      const valida_cion_emisor_rfc = rfc_emp_user_receptor.toLowerCase() === this.dataCFDI_receptor_Rfc.toLowerCase();
      if (!valida_cion_emisor_rfc) {
        this.disparaErrorLocal(objeto,xml_input, 'El rfc del receptor no coincide con el rfc de ' + company_emp_user_receptor + '.');
        return;
      }

      const generales_cfdi_validacion = this.dataCFDI_complemento_UUID && this.dataCFDI_emisor_Rfc && this.dataCFDI_receptor_Rfc && this.dataCFDI_comprobante_Total;
      if (!generales_cfdi_validacion) {
        this.disparaErrorLocal(objeto,xml_input, 'Faltan datos para validar el CFDI en el SAT.');
        return;
      }
      const total = parseFloat(this.dataCFDI_comprobante_Total).toFixed(6);

      this.revisa_emisor_proveedor_registrado();

      this.cfdiServ.validaEstadoCFDICompras(this.dataCFDI_complemento_UUID, this.dataCFDI_emisor_Rfc, this.dataCFDI_receptor_Rfc, total).subscribe(
        response => {
          console.log(response);
          const valida_resp_estado = response.status == 'success' && response.estado == 'Vigente' && this.dataCFDI_comprobante_TipoComprobante == "P";
          if (!valida_resp_estado) {
            this.disparaErrorLocal(objeto,xml_input, 'Faltan datos para validar el CFDI en el SAT.');
            return;
          }

          if (response.encontrado) {
            this.disparaErrorLocal(objeto,xml_input, 'El documento CFDI ya se encuentra vinculado a otros procesos de compras');
            return;
          }

          this.procesaCuerpoCFDI(xmlNode, childNodes);
          this.validator.correctoInputRow(xml_input);
          this.comprobarVinculacionArticulos();
          this.abrirPaginaSAT();
          this.primeAlerts.add({ severity: 'success', summary: 'SOS-México informa: ', detail: 'CFDI es correcto.' });
          this.resultXml = 'validoXml';
        },
        error => {
          console.log(error);
        }
      );
    } catch (error: any) {
      this.disparaErrorLocal(objeto,xml_input, error.message || 'Error crítico al procesar el CFDI.');
    }
  }

  getRespuestaRegistroProveed() {
    this.proveedorRegistroSubscription = this.relInterna.mensajeProveedorEgresos$.subscribe(
      (mensaje: any) => {
        mensaje == "registro aprobado" ? this.revisa_emisor_proveedor_registrado() : null;
      }
    );
  }

  revisa_emisor_proveedor_registrado() {
    this._provServ.verificaExistProveedorByRFC(this.dataCFDI_emisor_Rfc).subscribe(
      response => {
        let translate_response = this.translate.instant(response.message);
        if (response.status == "success") {
          this.primeAlerts.add({ severity: 'success', summary: 'SOS-México informa: ', detail: translate_response });
          this.dataCFDI_emisor_Rfc_registrado = true;
          this.dataCFDI_emisor_new_registro = false;
          this.dataCFDI_emisor_token = response.token;
          this.prov_seleccionado_acepta_credito = response.aceptacredito;
          this.descarga_info_proveedor(response.token);
          this.listar_articulos_proveedor(response.token);
          this.listar_anticipos_proveedor(response.token);
          this.comprobarVinculacionArticulos();
        }
        if (response.status == "error") {
          this.primeAlerts.add({ severity: 'error', summary: 'SOS-México informa: ', detail: translate_response });
          this.dataCFDI_emisor_Rfc_registrado = false;
          this.dataCFDI_emisor_new_registro = true;
        }
      },
      error => {
        console.log(error);
      }
    )
  }

  descarga_info_proveedor(token_cat_proveedores: any) {
    this.dataEmisor = [];
    console.log("token_cat_proveedores " + token_cat_proveedores);
    this._provServ.verDetalleProveedor(token_cat_proveedores).subscribe(
      response => {
        if (response.status == 'success') {
          console.log(response);
          this.dataEmisor = response.proveedor;
        }
      },
      error => {
        console.log(error);
      }
    )
  }

  getRespuestaRegistroINVENT(){
    this.relInterna.mensajeProdInvent$.subscribe(
      (mensaje:any) => {
        if (mensaje == "producto registrado") {
          this.listar_articulos_proveedor(this.dataCFDI_emisor_token);
          $('#modalPrdInventarioReg').modal('hide');
          $('.modal-backdrop').remove();
        }
      }
    );
  }

  getRespuestaProveedorServicios() {
    this.relInterna.mensajeInsertServCompras$.subscribe(
      (mensaje: any) => {
        $('#windowProveedorRegistro').modal('hide');
        $('.modal-backdrop').remove();
        console.log("services reg.");
        mensaje == "servicio registrado" ? this.listar_articulos_proveedor(this.dataCFDI_emisor_token) : null;
        mensaje == "servicio registrado" ? /*this.listar_catalogo_general_prod_serv()*/'' : null;
      }
    );
  }

  listar_articulos_proveedor(token_cat_proveedores: any) {
    this._comprServ.listaProdServComprasProv(token_cat_proveedores).subscribe(
      response => {
        if (response.status == 'success') {
          //this.productosVincLista = response.listaArticulos;
          //console.log(this.productosVincLista);
        }
      },
      error => {
        console.log(error);
      }
    );
  }

  listar_anticipos_proveedor(token_cat_proveedores: any) {
    this._provServ.listarAnticiposDisponiblesProveedor(token_cat_proveedores).subscribe(
      response => {
        if (response.status == "success") {
          console.log(response);
          this.aplica_anticipo_a_proveedor = "";
          this.proveedorAnticipoTotal = response.anticipo_total;
          this.proveedorAnticipoTotalFormat = response.anticipo_total_format;
          this.proveedorAnticipoRestanteFormat = response.anticipo_total_format;
        }
      }
    );
  }

  verVentanaEmisorProveedorRegistro() {
    this.dataCFDI_emisor_new_registro = true;
  }

  procesaCuerpoCFDI(xmlNode: any, childNodes: any) {
    this.fcontab_compra_modelo.fecha_contabilizacion = xmlNode.getAttribute('Fecha') ? xmlNode.getAttribute('Fecha')?.split('T')[0] ?? '' : '';
    this.compra_fecha_contabilizacion = xmlNode.getAttribute('Fecha') ? xmlNode.getAttribute('Fecha')?.split('T')[0] ?? '' : '';
    this.compra_fecha_vencimiento = xmlNode.getAttribute('Fecha') ? xmlNode.getAttribute('Fecha')?.split('T')[0] ?? '' : '';

    this.dataCFDI_comprobante_obj = {
      version: xmlNode.getAttribute('Version') || '---',
      serie: xmlNode.getAttribute('Serie') || '---',
      folio: xmlNode.getAttribute('Folio') || '---',
      fecha: xmlNode.getAttribute('Fecha') || '---',
      forma_de_pago: xmlNode.getAttribute('FormaPago') || '---',
      subtotal: xmlNode.getAttribute('SubTotal') || '---',
      moneda: xmlNode.getAttribute('Moneda') || '---',
      tipo_de_cambio: xmlNode.getAttribute('TipoCambio') || '1.00',
      total: xmlNode.getAttribute('Total') || '---',
      confirmacion: xmlNode.getAttribute('confirmacion') || '---',
      tipo_de_comprobante: xmlNode.getAttribute('TipoDeComprobante') || '---',
      metodo_de_pago: xmlNode.getAttribute('MetodoPago') || '---',
      lugar_de_expedicion: xmlNode.getAttribute('LugarExpedicion') || '---',
      no_de_certificado: xmlNode.getAttribute('NoCertificado') || '---',
      sello: xmlNode.getAttribute('Sello') || '---',
      certificado: xmlNode.getAttribute('Certificado') || '---'
    };

    this.dataCFDI_comprobante_formaPago = xmlNode.getAttribute('FormaPago');
    this.dataCFDI_comprobante_MetodoPago = xmlNode.getAttribute('MetodoPago');
    this.dataCFDI_comprobante_TipoCambio = xmlNode.getAttribute('TipoCambio') ? xmlNode.getAttribute('TipoCambio') : '1.00';
    this.dataCFDI_comprobante_Moneda = xmlNode.getAttribute('Moneda');
    const moneda_CFDI = this.catalogo_monedas_api.find((row: any) => row.code === this.dataCFDI_comprobante_Moneda);
    this.dataCFDI_comprobante_MoneDecimales = moneda_CFDI.decimales;
    console.log("dataCFDI_comprobante_MoneDecimales " + this.dataCFDI_comprobante_MoneDecimales);
    console.log(this.dataCFDI_comprobante_obj);

    const nodo_cfdi_relacionados = childNodes.getNodesByName("cfdi:CfdiRelacionados");
    this.llenaCfdiRelacionados(nodo_cfdi_relacionados);
    const nodo_emisor = childNodes.getNodesByName("cfdi:Emisor");
    this.obtenEmisor(nodo_emisor);
    const nodo_receptor = childNodes.getNodesByName("cfdi:Receptor");
    this.obtenReceptor(nodo_receptor);
    const nodo_conceptos_row = childNodes.getNodesByName("cfdi:Conceptos")[0]?.children() || [];

    this.dataCFDI_conceptos = nodo_conceptos_row.map((cChild: any, index: number) => {
      const expandRowsRetenciones: { [s: string]: boolean } = {};
      const expandRowsTraslados: { [s: string]: boolean } = {};
      const expandRowsActivosFijos: { [s: string]: boolean } = {};
      let list_impuestos: any = [];

      let list_retenciones: any = [];
      let total_retenciones = 0;

      var list_traslados: any = [];
      var total_traslados = 0;

      const impuestos = cChild.children().find((n: any) => n.name() === "cfdi:Impuestos");
      if (impuestos) {
        impuestos.children().forEach((tipo: any) => {
          let iNodo_name = tipo.name();
          const nodes_impuestos = tipo.children();
          console.log(iNodo_name);
          nodes_impuestos.forEach((impItem: any) => {
            const row_imp = {
              id: (iNodo_name === "cfdi:Retenciones" ? list_retenciones : list_traslados).length + 1,
              Base: impItem.getAttribute("Base") || "",
              Impuesto: impItem.getAttribute("Impuesto") || "",
              TipoFactor: impItem.getAttribute("TipoFactor") || "",
              TasaOCuota: impItem.getAttribute("TasaOCuota") || "",
              Importe: impItem.getAttribute("Importe") || 0,
              impuesto_relacionado: "",
              impuesto_relacion_nombre: "",
            };
            if (tipo.name() === "cfdi:Retenciones") {
              console.log("retenciones item");
              list_retenciones.push(row_imp);
              total_retenciones += parseFloat(row_imp.Importe);
            } else {
              list_traslados.push(row_imp);
              if (row_imp.TipoFactor !== "Exento") total_traslados += parseFloat(row_imp.Importe);
            }
            list_impuestos.push(row_imp);
          });
        });
      }

      console.log("total_retenciones: "+total_retenciones )
      if (total_retenciones == 0) {
        console.log("retenciones data importes");
        list_retenciones.forEach((calc_reten:any) => {
          total_retenciones += calc_reten.Importe;
        });
      }

      var descuentoPartida = cChild.getAttribute("Descuento") || 0;
      const cfdiSubtotal = parseFloat(cChild.getAttribute("Importe")) - parseFloat(descuentoPartida) + parseFloat(total_traslados.toString()) - parseFloat(total_retenciones.toString());
      return {
        num_lista: index + 1,
        NoIdentificacion: cChild.getAttribute("NoIdentificacion") || "",
        ObjetoImp: cChild.getAttribute("ObjetoImp") || "",
        ClaveProdServ: cChild.getAttribute("ClaveProdServ") || "",
        Cantidad: cChild.getAttribute("Cantidad") || 0,
        ClaveUnidad: cChild.getAttribute("ClaveUnidad") || "",
        Unidad: cChild.getAttribute("Unidad") || "",
        Descripcion: cChild.getAttribute("Descripcion") || "",

        ValorUnitario: numeral(cChild.getAttribute("ValorUnitario") || 0).format('0.' + '0'.repeat(this.dataCFDI_comprobante_MoneDecimales)),
        Descuento: numeral(descuentoPartida).format('0.' + '0'.repeat(this.dataCFDI_comprobante_MoneDecimales)),
        Importe: numeral(parseFloat(cChild.getAttribute("Importe")) - parseFloat(descuentoPartida)).format('0.' + '0'.repeat(this.dataCFDI_comprobante_MoneDecimales)),
        TotalRetenciones: numeral(total_retenciones).format('0.' + '0'.repeat(this.dataCFDI_comprobante_MoneDecimales)),
        TotalTraslados: numeral(total_traslados).format('0.' + '0'.repeat(this.dataCFDI_comprobante_MoneDecimales)),
        Subtotal: numeral(cfdiSubtotal).format('0.' + '0'.repeat(this.dataCFDI_comprobante_MoneDecimales)),
        //impuestos
        Impuestos: list_impuestos,
        //retenciones
        articulo_retenciones_modal: false,
        retenciones: list_retenciones,
        expandedRowsRetenciones: expandRowsRetenciones,
        retenciones_llenadas: false,
        //traslados
        articulo_traslados_modal: false,
        traslados: list_traslados,
        expandedRowsTraslados: expandRowsTraslados,
        traslados_llenados: false,
        //iva
        articulo_homologado_iva: "",
        //Articulo para guardar
        articulo_guardar_tkn: "",
        articulo_guardar_identificador: "",
        //Articulo a homologar generales
        articulo_homologado_comprobacion: true,
        articulo_homologado_ventana_registro: false,
        articulo_homologado_registro_tipo: '',
        articulo_homologado_token: "",
        articulo_homologado_view: false,
        articulo_homologado_nombre: "",
        articulo_homologado_logotipo: "",
        articulo_homologado_clasificacion: "",
        articulo_homologado_identificador: "",
        //Articulo a homologar series
        articulo_homologado_serie_bool: false,
        articulo_homologado_serie_view: false,
        articulo_homologado_serie_token: "",
        articulo_homologado_serie_numero: "",
        //Articulo a homologar lotes
        articulo_homologado_lote_bool: false,
        articulo_homologado_lote_view: false,
        articulo_homologado_lote_token: "",
        articulo_homologado_lote_numero: "",
        //Articulo a homologar pedimentos
        articulo_homologado_pedimento_bool: false,
        articulo_homologado_pedimento_view: false,
        articulo_homologado_pedimento_token: "",
        articulo_homologado_pedimento_numero: "",
        //Articulo a homologar uso
        articulo_homologado_view_uso: false,
        temp_articulo_uso: "",
        temp_articulo_efecto_fiscal: "",
        articulo_homologado_uso: "",
        articulo_homologado_efecto_fiscal: "",
        //Articulo a homologar uso
        articulo_homologado_view_activos: false,
        expandedRowsActivoFijo: expandRowsActivosFijos,
        temp_activo_fijo: "",
        articulo_homologado_activoFijo: "",
        //activos diferidos
        temp_activo_diferido: "",
        articulo_homologado_activoDiferido: "",
        temp_activo_diferido_foliado: [],
        articulo_homologado_activo_diferido_foliado: [],
        //prorrateos
        articulo_homologado_prorratea: false,
        //gastos relacionados
        articulo_homologado_gastos_rel: [],
        //periodicidad
        articulo_homologado_periodicidad_view: false,
        articulo_homologado_periodicidadPc: "",
        articulo_homologado_iteracionPc: "",
        articulo_homologado_periodoDetIndPc: "",
        articulo_homologado_fechaFinPc: "",
        //variabilidad de importe
        articulo_homologado_tipoImporteVi: "",
        articulo_homologado_monedaVi: "",
        articulo_homologado_monedaDecimalesVi: "",
        articulo_homologado_importeMinVi: "",
        articulo_homologado_importeMaxVi: "",
        articulo_homologado_periodicidad_reg: false,
        //desglose
        activa_desglose: false,
      }
    });
    console.log(this.dataCFDI_conceptos);

    this.calcularTotalesGenerales();

    const nodo_impuestos = childNodes.getNodesByName("cfdi:Impuestos");
    nodo_impuestos.forEach((child: any) => {
      this.dataCFDI_impuestos_retenidos_total = parseFloat(child.getAttribute('TotalImpuestosRetenidos') || 0);
      this.dataCFDI_impuestos_trasladados_total = parseFloat(child.getAttribute('TotalImpuestosTrasladados') || 0);
      const raiz_impuestos: any = child.children();
      console.log(raiz_impuestos);

      this.dataCFDI_impuestos_retenidos_lista = [];
      raiz_impuestos.forEach((rChild: any) => {
        let iNodo_name = rChild.name();
        const nodo_detalle: any = rChild.children();
        nodo_detalle.forEach((rtChild: any) => {
          const row_impuesto = {
            "Base": rtChild.getAttribute("Base"),
            "Impuesto": rtChild.getAttribute("Impuesto"),
            "TipoFactor": rtChild.getAttribute("TipoFactor"),
            "TasaOCuota": rtChild.getAttribute("TasaOCuota"),
            "Importe": rtChild.getAttribute("Importe"),
          };

          if (iNodo_name == "cfdi:Retenciones") {
            this.dataCFDI_impuestos_retenidos_lista.push(row_impuesto);
          } else if (iNodo_name == "cfdi:Traslados") {
            this.dataCFDI_impuestos_trasladados_lista.push(row_impuesto);
          }
          console.log(rtChild.getAttribute("Base"));
        });
      });
    });

    const nodo_complemento = childNodes.getNodesByName("cfdi:Complemento");
    this.obtenUUID(nodo_complemento);
  }

  private disparaErrorLocal(objeto: any,xml_input:any, mensaje: string) {
    this.primeAlerts.add({ severity: 'error', summary: 'SOS-México informa: ', detail: mensaje });
    this.validator.errorInputRow(xml_input);
    this.resultXml = 'errorXml';
  }

  private leerXmlAsText(file: File): Promise<string> {
    return new Promise((resolve, reject) => {
      const reader = new FileReader();
      reader.onload = (e) => resolve(e.target?.result as string);
      reader.onerror = (e) => reject(e);
      reader.readAsText(file);
    });
  }

  llenaCfdiRelacionados(nodo_emisor: any) {
    nodo_emisor.forEach((child: any) => {
      var tipoRelacion = child.getAttribute('TipoRelacion');
      var relacionados_uuid = '';
      const child_relacionados = child.children();
      child_relacionados.forEach((rChild: any) => {
        relacionados_uuid = rChild.getAttribute('CfdiRelacionado');
      });

      this.dataCFDIRelacionados_obj = {
        tipo_de_relacion: tipoRelacion || '---',
        UUID: relacionados_uuid || '---',
      };
    });
  }

  obtenEmisor(nodo_emisor: any) {
    nodo_emisor.forEach((child: any) => {
      this.dataCFDIEmisor_obj = {
        rfc_del_emisor: child.getAttribute('Rfc') || '---',
        nombre_del_emisor: child.getAttribute('Nombre') || '---',
        regimen_fiscal_del_emisor: child.getAttribute('RegimenFiscal') || '---',
      };
    });
  }

  obtenReceptor(nodo_receptor: any) {
    nodo_receptor.forEach((child: any) => {
      this.dataCFDIReceptor_obj = {
        rfc_del_receptor: child.getAttribute('Rfc') || '---',
        uso_del_cfdi: child.getAttribute('UsoCFDI') || '---',
      };
      this.dataCFDI_receptor_UsoCFDI = child.getAttribute('UsoCFDI');
    });
  }

  obtenUUID(nodo_complemento:any) {
    nodo_complemento.forEach((child: any) => {
      const raiz_complemento: any = child.children();
      console.log(raiz_complemento)
      const nodo_timbre_fiscal = raiz_complemento.getNodesByName("tfd:TimbreFiscalDigital");
      nodo_timbre_fiscal.forEach((rChild: any) => {
        this.dataCFDIComplemento_obj = {
          UUID: rChild.getAttribute("UUID") || '---',
          FechaTimbrado: rChild.getAttribute("FechaTimbrado") || '---',
          RfcProvCertif: rChild.getAttribute("RfcProvCertif") || '---',
          NoCertificadoSAT: rChild.getAttribute("NoCertificadoSAT") || '---',
          SelloCFD: rChild.getAttribute("SelloCFD") || '---',
          SelloSAT: rChild.getAttribute("SelloSAT") || '---',
        };
      });

      const nodo_carta_aporte = raiz_complemento.getNodesByName("cartaporte31:CartaPorte");
      nodo_carta_aporte.forEach((rcp: any) => {
        const raiz_cporte: any = rcp.children();
        let raiz_merc: any = null;
        let list_ubicaciones: any = [];
        let list_mercancias: any = [];
        let list_figura_transporte: any = [];

        const nodo_ubicaciones = raiz_cporte.getNodesByName("cartaporte31:Ubicaciones");
        nodo_ubicaciones.forEach((ubir:any) => {
          const raiz_ubica: any = ubir.children();
          const nodo_ubicacion = raiz_ubica.getNodesByName("cartaporte31:Ubicacion");
          nodo_ubicacion.forEach((ubid:any) => {
            let ubi_domi_calle:string = "";
            let ubi_numero_exterior:string = "";
            let ubi_numero_interior:string = "";
            let ubi_domi_colonia:string = "";
            let ubi_domi_localidad:string = "";
            let ubi_domi_referencia:string = "";
            let ubi_domi_municipio:string = "";
            let ubi_domi_estado:string = "";
            let ubi_domi_pais:string = "";
            let ubi_domi_codigopostal:string = "";
            const ubica_domi: any = ubid.children();
            const nodo_domicilio = ubica_domi.getNodesByName("cartaporte31:Domicilio");
            nodo_domicilio.forEach((udomi:any) => {
              ubi_domi_calle = udomi.getAttribute("Calle") || "";
              ubi_numero_exterior = udomi.getAttribute("NumeroExterior") || "";
              ubi_numero_interior = udomi.getAttribute("NumeroInterior") || "";
              ubi_domi_colonia = udomi.getAttribute("Colonia") || "";
              ubi_domi_localidad = udomi.getAttribute("Localidad") || "";
              ubi_domi_referencia = udomi.getAttribute("Referencia") || "";
              ubi_domi_municipio = udomi.getAttribute("Municipio") || "";
              ubi_domi_estado = udomi.getAttribute("Estado") || "";
              ubi_domi_pais = udomi.getAttribute("Pais") || "";
              ubi_domi_codigopostal = udomi.getAttribute("CodigoPostal") || "";
            });
  
            const row_ubicacion = {
              TipoUbicacion: ubid.getAttribute("TipoUbicacion") || "",
              IdUbicacion: ubid.getAttribute("IdUbicacion") || "",
              RFCRemitenteDestinatario: ubid.getAttribute("RFCRemitenteDestinatario") || "", 
              NombreRemitenteDestinatario: ubid.getAttribute("NombreRemitenteDestinatario") || "", 
              NumRegIdTrib: ubid.getAttribute("NumRegIdTrib") || "", 
              ResidenciaFiscal: ubid.getAttribute("ResidenciaFiscal") || "",
              NumEstacion: ubid.getAttribute("NumEstacion") || "",
              NombreEstacion: ubid.getAttribute("NombreEstacion") || "",
              NavegacionTrafico: ubid.getAttribute("NavegacionTrafico") || "",
              FechaHoraSalidaLlegada: ubid.getAttribute("FechaHoraSalidaLlegada") || "",
              TipoEstacion: ubid.getAttribute("TipoEstacion") || "",
              DistanciaRecorrida: ubid.getAttribute("DistanciaRecorrida") || 0,

              Calle: ubi_domi_calle,
              NumeroExterior: ubi_numero_exterior,
              NumeroInterior: ubi_numero_interior,
              Colonia: ubi_domi_colonia,
              Localidad: ubi_domi_localidad,
              Referencia: ubi_domi_referencia,
              Municipio: ubi_domi_municipio,
              Estado: ubi_domi_estado,
              Pais: ubi_domi_pais,
              CodigoPostal: ubi_domi_codigopostal,
            };
            list_ubicaciones.push(row_ubicacion);
          });
        });
        console.log(list_ubicaciones);

        const nodo_mercancias = raiz_cporte.getNodesByName("cartaporte31:Mercancias");
        nodo_mercancias.forEach((mercr:any) => {
          let mercancia: any = [];
          raiz_merc = mercr.children();
          const nodo_mercancia = raiz_merc.getNodesByName("cartaporte31:Mercancia");
          nodo_mercancia.forEach((merca:any) => {
            let documentacionAduanera: any = [];//
            const raiz_autot: any = merca.children();
            const nodo_doc_aduanera = raiz_autot.getNodesByName("cartaporte31:DocumentacionAduanera");
            nodo_doc_aduanera.forEach((aduan:any) => {
              documentacionAduanera.push({
                TipoDocumento: aduan.getAttribute("TipoDocumento") || "",
                NumPedimento: aduan.getAttribute("NumPedimento") || "", 
                IdentDocAduanero: aduan.getAttribute("IdentDocAduanero") || "", 
                RFCImpo: aduan.getAttribute("RFCImpo") || ""
              });
            });

            let guias_identificacion: any = [];//
            const nodo_identif_guias = raiz_autot.getNodesByName("cartaporte31:GuiasIdentificacion");
            nodo_identif_guias.forEach((guia_id:any) => {
              guias_identificacion.push({
                NumeroGuiaIdentificacion: guia_id.getAttribute("NumeroGuiaIdentificacion") || "",
                DescripGuiaIdentificacion: guia_id.getAttribute("DescripGuiaIdentificacion") || "", 
                PesoGuiaIdentificacion: guia_id.getAttribute("PesoGuiaIdentificacion") || ""
              });
            });

            let cantidad_transporta: any = [];//
            const nodo_cant_transporta = raiz_autot.getNodesByName("cartaporte31:CantidadTransporta");
            nodo_cant_transporta.forEach((cntTr:any) => {
              cantidad_transporta.push({
                Cantidad: cntTr.getAttribute("Cantidad") || "",
                IDOrigen: cntTr.getAttribute("IDOrigen") || "", 
                IDDestino: cntTr.getAttribute("IDDestino") || "", 
                CvesTransporte: cntTr.getAttribute("CvesTransporte") || ""
              });
            });

            let detalle_mercancia: any = [];//
            const nodo_merc_det = raiz_autot.getNodesByName("cartaporte31:DetalleMercancia");
            nodo_merc_det.forEach((detMr:any) => {
              detalle_mercancia.push({
                UnidadPesoMerc: detMr.getAttribute("UnidadPesoMerc") || "",
                PesoBruto: detMr.getAttribute("PesoBruto") || "", 
                PesoNeto: detMr.getAttribute("PesoNeto") || "", 
                PesoTara: detMr.getAttribute("PesoTara") || "", 
                NumPiezas: detMr.getAttribute("NumPiezas") || ""
              });
            });

            let descripcionesespecificas: any = [];//
            const nodo_desc_espe = raiz_autot.getNodesByName("cartaporte31:DescripcionesEspecificas");
            nodo_desc_espe.forEach((detMr:any) => {
              descripcionesespecificas.push({
                Marca: detMr.getAttribute("Marca") || "",
                Modelo: detMr.getAttribute("Modelo") || "", 
                SubModelo: detMr.getAttribute("SubModelo") || "", 
                NumeroSerie: detMr.getAttribute("NumeroSerie") || ""
              });
            });

            const row_mercancia = {
              BienesTransp: merca.getAttribute("BienesTransp") || "",
              ClaveSTCC: merca.getAttribute("ClaveSTCC") || "",
              Descripcion: merca.getAttribute("Descripcion") || "", 
              Cantidad: merca.getAttribute("Cantidad") || 0, 
              ClaveUnidad: merca.getAttribute("ClaveUnidad") || "",
              Unidad: merca.getAttribute("Unidad") || "",
              Dimensiones: merca.getAttribute("Dimensiones") || "",
              MaterialPeligroso: merca.getAttribute("MaterialPeligroso") || "",
              CveMaterialPeligroso: merca.getAttribute("CveMaterialPeligroso") || "",
              Embalaje: merca.getAttribute("Embalaje") || "",
              DescripEmbalaje: merca.getAttribute("DescripEmbalaje") || "",
              SectorCOFEPRIS: merca.getAttribute("SectorCOFEPRIS") || "",
              NombreIngredienteActivo: merca.getAttribute("NombreIngredienteActivo") || "",
              NomQuimico: merca.getAttribute("NomQuimico") || "",
              DenominacionGenericaProd: merca.getAttribute("DenominacionGenericaProd") || "",
              DenominacionDistintivaProd: merca.getAttribute("DenominacionDistintivaProd") || "",
              Fabricante: merca.getAttribute("Fabricante") || "",

              FechaCaducidad: merca.getAttribute("FechaCaducidad") || "",
              LoteMedicamento: merca.getAttribute("LoteMedicamento") || "",
              FormaFarmaceutica: merca.getAttribute("FormaFarmaceutica") || "",
              CondicionesEspTransp: merca.getAttribute("CondicionesEspTransp") || "",
              RegistroSanitarioFolioAutorizacion: merca.getAttribute("RegistroSanitarioFolioAutorizacion") || "",
              PermisoImportacion: merca.getAttribute("PermisoImportacion") || "",
              FolioImpoVUCEM: merca.getAttribute("FolioImpoVUCEM") || "",
              NumCAS: merca.getAttribute("NumCAS") || "",
              RazonSocialEmpImp: merca.getAttribute("RazonSocialEmpImp") || "",
              NumRegSanPlagCOFEPRIS: merca.getAttribute("NumRegSanPlagCOFEPRIS") || "",
              DatosFabricante: merca.getAttribute("DatosFabricante") || "",
              DatosFormulador: merca.getAttribute("DatosFormulador") || "",
              DatosMaquilador: merca.getAttribute("DatosMaquilador") || "",
              UsoAutorizado: merca.getAttribute("UsoAutorizado") || "",
              PesoEnKg: merca.getAttribute("PesoEnKg") || 0,
              ValorMercancia: merca.getAttribute("ValorMercancia") || 0,
              Moneda: merca.getAttribute("Moneda") || "",
              FraccionArancelaria: merca.getAttribute("FraccionArancelaria") || "",
              UUIDComercioExt: merca.getAttribute("UUIDComercioExt") || "",
              TipoMateria: merca.getAttribute("TipoMateria") || "",
              DescripcionMateria: merca.getAttribute("DescripcionMateria") || "",
              DocumentacionAduanera:documentacionAduanera,
              GuiasIdentificacion:guias_identificacion,
              CantidadTransporta:cantidad_transporta,
              DetalleMercancia:detalle_mercancia,
              DescripcionesEspecificas:descripcionesespecificas
            };
            mercancia.push(row_mercancia);
          });

          const row_merc_raiz = {
            PesoBrutoTotal: mercr.getAttribute("PesoBrutoTotal") || 0,
            UnidadPeso: mercr.getAttribute("UnidadPeso") || "", 
            PesoNetoTotal: mercr.getAttribute("PesoNetoTotal") || 0,
            NumTotalMercancias: mercr.getAttribute("NumTotalMercancias") || 0,
            CargoPorTasacion: mercr.getAttribute("CargoPorTasacion") || 0,
            LogisticaInversaRecoleccionDevolucion: mercr.getAttribute("LogisticaInversaRecoleccionDevolucion") || "",
            Mercancia:mercancia
          };
          list_mercancias.push(row_merc_raiz);
        });
        console.log(list_mercancias);

        let autotransporte: any = [];
        const nodo_autotransp = raiz_cporte.getNodesByName("cartaporte31:Autotransporte").length > 0 
          ? raiz_cporte.getNodesByName("cartaporte31:Autotransporte") 
          : raiz_merc.getNodesByName("cartaporte31:Autotransporte");
        
        nodo_autotransp.forEach((autot:any) => {
          let ident_vehi_config_vehicular: string = "";
          let ident_vehi_peso_bruto_vehicular: string = "";
          let ident_vehi_placa_vm: string = "";
          let ident_vehi_anio_modelo_vm: string = "";
          
          const raiz_autot: any = autot.children();
          const nodo_ident_vehi = raiz_autot.getNodesByName("cartaporte31:IdentificacionVehicular");
          nodo_ident_vehi.forEach((vehi:any) => {
            ident_vehi_config_vehicular = vehi.getAttribute("ConfigVehicular") || "";
            ident_vehi_peso_bruto_vehicular = vehi.getAttribute("PesoBrutoVehicular") || 0; 
            ident_vehi_placa_vm = vehi.getAttribute("PlacaVM") || ""; 
            ident_vehi_anio_modelo_vm = vehi.getAttribute("AnioModeloVM") || "";
          });

          let seguros_AseguraRespCivil: string = "";
          let seguros_PolizaRespCivil: string = "";
          let seguros_AseguraMedAmbiente: string = "";
          let seguros_PolizaMedAmbiente: string = "";
          let seguros_AseguraCarga: string = "";
          let seguros_PolizaCarga: string = "";
          let seguros_PrimaSeguro: string = "";
          const nodo_seguros = raiz_autot.getNodesByName("cartaporte31:Seguros");
          nodo_seguros.forEach((segu_ro:any) => {
            seguros_AseguraRespCivil = segu_ro.getAttribute("AseguraRespCivil") || "";
            seguros_PolizaRespCivil = segu_ro.getAttribute("PolizaRespCivil") || "";
            seguros_AseguraMedAmbiente = segu_ro.getAttribute("AseguraMedAmbiente") || "";
            seguros_PolizaMedAmbiente = segu_ro.getAttribute("PolizaMedAmbiente") || "";
            seguros_AseguraCarga = segu_ro.getAttribute("AseguraCarga") || "";
            seguros_PolizaCarga = segu_ro.getAttribute("PolizaCarga") || "";
            seguros_PrimaSeguro = segu_ro.getAttribute("PrimaSeguro") || 0;
          });

          let remolques: any = [];//
          const nodo_remolques = raiz_autot.getNodesByName("cartaporte31:Remolques");
          nodo_remolques.forEach((remo_r:any) => {
            const raiz_remolques: any = remo_r.children();
            const nodo_remolque = raiz_remolques.getNodesByName("cartaporte31:Remolque");
            nodo_remolque.forEach((remol:any) => {
              const row_remolque = {
                SubTipoRem: remol.getAttribute("SubTipoRem") || "",
                Placa: remol.getAttribute("Placa") || ""
              };
              remolques.push(row_remolque);
            });
          });

          const row_autot = {
            PermSCT: autot.getAttribute("PermSCT") || "",
            NumPermisoSCT: autot.getAttribute("NumPermisoSCT") || "",
            //IdentificacionVehicular
            ConfigVehicular: ident_vehi_config_vehicular,
            PesoBrutoVehicular:  ident_vehi_peso_bruto_vehicular, 
            PlacaVM:  ident_vehi_placa_vm, 
            AnioModeloVM: ident_vehi_anio_modelo_vm,
            //Seguros
            AseguraRespCivil: seguros_AseguraRespCivil,
            PolizaRespCivil: seguros_PolizaRespCivil,
            AseguraMedAmbiente: seguros_AseguraMedAmbiente,
            PolizaMedAmbiente: seguros_PolizaMedAmbiente,
            AseguraCarga: seguros_AseguraCarga,
            PolizaCarga: seguros_PolizaCarga,
            PrimaSeguro: seguros_PrimaSeguro,
            //remolques
            Remolques: remolques,
          };
          autotransporte.push(row_autot);
        });
        
        let transporte_maritimo: any = [];//
        const nodoTransporteMaritimo = raiz_cporte.getNodesByName("cartaporte31:TransporteMaritimo");
        nodoTransporteMaritimo.forEach((marit:any) => {
          let ContenedorMar: any = [];//
          const raiz_marit: any = marit.children();
          const nodoContenedorMar = raiz_marit.getNodesByName("cartaporte31:ContenedorM");
          nodoContenedorMar.forEach((contM:any) => {
            ContenedorMar.push({
              TipoContenedor: contM.getAttribute("TipoContenedor") || "",
              MatriculaContenedor: contM.getAttribute("MatriculaContenedor") || "",
              NumPrecinto: contM.getAttribute("NumPrecinto") || "",
              IdCCPRelacionado: contM.getAttribute("IdCCPRelacionado") || "",
              PlacaVMCCP: contM.getAttribute("PlacaVMCCP") || "",
              FechaCertificacionCCP: contM.getAttribute("FechaCertificacionCCP") || "",
            });
          });
          
          const row_marit = {
            PermSCT: marit.getAttribute("PermSCT") || "",
            NumPermisoSCT: marit.getAttribute("NumPermisoSCT") || "",
            NombreAseg: marit.getAttribute("NombreAseg") || "",
            NumPolizaSeguro: marit.getAttribute("NumPolizaSeguro") || "",
            TipoEmbarcacion: marit.getAttribute("TipoEmbarcacion") || "",
            Matricula: marit.getAttribute("Matricula") || "",
            NumeroOMI: marit.getAttribute("NumeroOMI") || "",
            AnioEmbarcacion: marit.getAttribute("AnioEmbarcacion") || "",
            NombreEmbarc: marit.getAttribute("NombreEmbarc") || "",
            NacionalidadEmbarc: marit.getAttribute("NacionalidadEmbarc") || "",
            UnidadesDeArqBruto: marit.getAttribute("UnidadesDeArqBruto") || 0,
            TipoCarga: marit.getAttribute("TipoCarga") || "",
            Eslora: marit.getAttribute("Eslora") || 0,
            Manga: marit.getAttribute("Manga") || 0,
            Calado: marit.getAttribute("Calado") || 0,
            Puntal: marit.getAttribute("Puntal") || 0,
            LineaNaviera: marit.getAttribute("LineaNaviera") || "",
            NombreAgenteNaviero: marit.getAttribute("NombreAgenteNaviero") || "",
            NumAutorizacionNaviero: marit.getAttribute("NumAutorizacionNaviero") || "",
            NumViaje: marit.getAttribute("NumViaje") || "",
            NumConocEmbarc: marit.getAttribute("NumConocEmbarc") || "",
            PermisoTempNavegacion: marit.getAttribute("PermisoTempNavegacion") || "",
            ContenedorM:ContenedorMar
          };
          transporte_maritimo.push(row_marit);
        });

        let transporte_aereo: any = [];//
        const nodoTransporteAereo = raiz_cporte.getNodesByName("cartaporte31:TransporteAereo");
        nodoTransporteAereo.forEach((t_air:any) => {
          transporte_aereo.push({
            PermSCT: t_air.getAttribute("PermSCT") || "",
            NumPermisoSCT: t_air.getAttribute("NumPermisoSCT") || "",
            MatriculaAeronave: t_air.getAttribute("MatriculaAeronave") || "",
            NombreAseg: t_air.getAttribute("NombreAseg") || "",
            NumPolizaSeguro: t_air.getAttribute("NumPolizaSeguro") || "",
            NumeroGuia: t_air.getAttribute("NumeroGuia") || "",
            LugarContrato: t_air.getAttribute("LugarContrato") || "",
            CodigoTransportista: t_air.getAttribute("CodigoTransportista") || "",
            RFCEmbarcador: t_air.getAttribute("RFCEmbarcador") || "",
            NumRegIdTribEmbarc: t_air.getAttribute("NumRegIdTribEmbarc") || "",
            ResidenciaFiscalEmbarc: t_air.getAttribute("ResidenciaFiscalEmbarc") || "",
            NombreEmbarcador: t_air.getAttribute("NombreEmbarcador") || "",
          });
        });

        let transporte_ferroviario: any = [];//
        const nodoTransporteFerroviario = raiz_cporte.getNodesByName("cartaporte31:TransporteFerroviario");
        nodoTransporteFerroviario.forEach((tFerro:any) => {
          const raiz_ferro: any = tFerro.children();
          let derechos_de_paso: any = [];//
          const nodoTransFerroDerechos = raiz_ferro.getNodesByName("cartaporte31:DerechosDePaso");
          nodoTransFerroDerechos.forEach((dere:any) => {
            derechos_de_paso.push({
              TipoDerechoDePaso: dere.getAttribute("TipoDerechoDePaso") || "",
              KilometrajePagado: dere.getAttribute("KilometrajePagado") || 0
            });
          });

          let carro: any = [];//
          const nodoTransFerroCarro = raiz_ferro.getNodesByName("cartaporte31:Carro");
          nodoTransFerroCarro.forEach((car_f:any) => {
            let carro_contenedor: any = [];//
            const nodoTransFerroCarroContenedor = raiz_cporte.getNodesByName("cartaporte31:Contenedor");
            nodoTransFerroCarroContenedor.forEach((conten_car:any) => {
              carro_contenedor.push({
                TipoContenedor: conten_car.getAttribute("TipoContenedor") || "",
                PesoContenedorVacio: conten_car.getAttribute("PesoContenedorVacio") || 0,
                PesoNetoMercancia: conten_car.getAttribute("PesoNetoMercancia") || 0
              });
            });
          
            carro.push({
              TipoCarro: car_f.getAttribute("TipoCarro") || "",
              MatriculaCarro: car_f.getAttribute("MatriculaCarro") || "",
              GuiaCarro: car_f.getAttribute("GuiaCarro") || "",
              ToneladasNetasCarro: car_f.getAttribute("ToneladasNetasCarro") || 0,
              Contenedor: carro_contenedor
            });
          });

          const row_ferrovia = {
            TipoDeServicio: tFerro.getAttribute("TipoDeServicio") || "",
            TipoDeTrafico: tFerro.getAttribute("TipoDeTrafico") || "",
            NombreAseg: tFerro.getAttribute("NombreAseg") || "",
            NumPolizaSeguro: tFerro.getAttribute("NumPolizaSeguro") || "",
            DerechosDePaso: derechos_de_paso,
            Carro: carro
          };
          transporte_ferroviario.push(row_ferrovia);
        });

        let partes_transporte: any = [];//
        const nodoPartesTransporte = raiz_cporte.getNodesByName("cartaporte31:PartesTransporte");
        nodoPartesTransporte.forEach((remo_r:any) => {
          partes_transporte.push({
            ParteTransporte: remo_r.getAttribute("ParteTransporte") || "",
            IdPartesTransporte: remo_r.getAttribute("IdPartesTransporte") || ""
          });
        });

        const nodo_figura_transporte = raiz_cporte.getNodesByName("cartaporte31:FiguraTransporte");
        nodo_figura_transporte.forEach((fig_t:any) => {
          const raiz_fig_t: any = fig_t.children();
          const nodo_tipos_figura = raiz_fig_t.getNodesByName("cartaporte31:TiposFigura");
          nodo_tipos_figura.forEach((ctf:any) => {
            const row_tipos_figura = {
              TipoFigura: ctf.getAttribute("TipoFigura") || "",
              RFCFigura: ctf.getAttribute("RFCFigura") || "", 
              NumLicencia: ctf.getAttribute("NumLicencia") || "", 
              NombreFigura: ctf.getAttribute("NombreFigura") || "", 
              NumRegIdTribFigura: ctf.getAttribute("NumRegIdTribFigura") || "", 
              ResidenciaFiscalFigura: ctf.getAttribute("ResidenciaFiscalFigura") || ""
            };
            list_figura_transporte.push(row_tipos_figura);
          });
        });

        this.dataCFDIComplemento_carta_porte_obj = {
          Version: rcp.getAttribute("Version") || '---',
          IdCCP: rcp.getAttribute("IdCCP") || '---',
          TranspInternac: rcp.getAttribute("TranspInternac") || '---',
          RegimenAduanero: rcp.getAttribute("RegimenAduanero") || '---',
          EntradaSalidaMerc: rcp.getAttribute("EntradaSalidaMerc") || '---',
          PaisOrigenDestino: rcp.getAttribute("PaisOrigenDestino") || '---',
          ViaEntradaSalida: rcp.getAttribute("ViaEntradaSalida") || '---',
          TotalDistRec: rcp.getAttribute("TotalDistRec") || 0,
          RegistroISTMO: rcp.getAttribute("RegistroISTMO") || '---',
          UbicacionPoloOrigen: rcp.getAttribute("UbicacionPoloOrigen") || '---',
          UbicacionPoloDestino: rcp.getAttribute("UbicacionPoloDestino") || '---',
          
          ubicaciones: list_ubicaciones,
          mercancias: list_mercancias,
          Autotransporte:autotransporte,
          FiguraTransporte: list_figura_transporte,
          TransporteMaritimo: transporte_maritimo,
          TransporteAereo: transporte_aereo,
          TransporteFerroviario: transporte_ferroviario,
          PartesTransporte: partes_transporte,
        };
      });
    });
  }

  verConceptoDireccion(ubica:any) {
    this.complem_cporte_ubica_domi = this.complem_cporte_ubica_domi === ubica ? null : ubica;
  }

  verATIDVehConcepto(atidveh:any) {
    this.complem_cporte_merc_autot_atidveh = this.complem_cporte_merc_autot_atidveh === atidveh ? null : atidveh;
    this.complem_cporte_merc_autot_seguros = null;
    this.complem_cporte_merc_autot_remolques = null;
  }

  verSegurosTranspConcepto(seguros:any) {
    this.complem_cporte_merc_autot_atidveh = null;
    this.complem_cporte_merc_autot_seguros = this.complem_cporte_merc_autot_seguros === seguros ? null : seguros;
    this.complem_cporte_merc_autot_remolques = null;
  }

  verRemolquesTranspConcepto(remolques:any) {
    this.complem_cporte_merc_autot_atidveh = null;
    this.complem_cporte_merc_autot_seguros = null;
    this.complem_cporte_merc_autot_remolques = this.complem_cporte_merc_autot_remolques === remolques ? null : remolques;
  }

  verTranspMarContenedorM(contenedor:any) {
    this.complem_cporte_contenedor_maritimo = this.complem_cporte_contenedor_maritimo === contenedor ? null : contenedor;
  }

  verTranspFerroDerechosDePaso(DerechosDePaso:any) {
    this.complem_cporte_ferro_derechos_de_paso = this.complem_cporte_ferro_derechos_de_paso === DerechosDePaso ? null : DerechosDePaso;
  }
  verTranspFerroCarro(Carro:any) {
    this.complem_cporte_ferro_carro = this.complem_cporte_ferro_carro === Carro ? null : Carro;
  }
  verTranspCarroConten(Contenedor:any,ferroviario:any) {
    ferroviario.ver_contenedor = ferroviario.ver_contenedor === Contenedor ? null : Contenedor;
  }

  comprobarVinculacionArticulos() {
    // 1. Crear diccionarios para búsqueda instantánea
    /*const setGral = new Set(this.prodservCatGeneral.map((g: any) => g.concepto?.trim().toLowerCase()));
    const setProv = new Set(this.productosVincLista.map((p: any) => p.concepto?.trim().toLowerCase()));

    // 2. Actualizar los conceptos existentes
    this.dataCFDI_conceptos = this.dataCFDI_conceptos.map((concepto: any) => {
      const desc = concepto.Descripcion?.trim().toLowerCase();
      return {
        ...concepto,
        articulo_homologado_comprobacion: setGral.has(desc) || setProv.has(desc)
      };
    });*/
  }

  abrirPaginaSAT() {
    const total = parseFloat(this.dataCFDI_comprobante_Total).toFixed(6);
    const urlSAT = `https://verificacfdi.facturaelectronica.sat.gob.mx/default.aspx?id=${this.dataCFDI_complemento_UUID}&re=${this.dataCFDI_emisor_Rfc}&rr=${this.dataCFDI_receptor_Rfc}&tt=${total}&fe=${this.dataCFDI_complemento_SelloCFD.slice(-8)}`;
    // Características de la ventana
    const features = 'popup=true,width=1000,height=800,left=200,top=100,resizable=yes,scrollbars=yes';
    // "_blank" garantiza que se abre una ventana/pestaña nueva
    const nuevaVentana = window.open(urlSAT, '_blank', features);
  }

  calcularTotalesGenerales() {
    let subtotal = 0, descuento = 0, retenciones = 0, traslados = 0, total = 0;

    this.dataCFDI_conceptos.forEach((concept: any) => {
      // Usamos el operador unario (+) o parseFloat para asegurar valores numéricos
      subtotal += +concept.Importe || 0;
      descuento += +concept.Descuento || 0;
      retenciones += +concept.TotalRetenciones || 0;
      traslados += +concept.TotalTraslados || 0;
      total += +concept.Subtotal || 0;
    });

    const formato = '0.' + '0'.repeat(this.dataCFDI_comprobante_MoneDecimales);

    this.compra_subtotal = numeral(subtotal).format(formato);
    this.compra_descuento = numeral(descuento).format(formato);
    this.compra_retenciones = numeral(retenciones).format(formato);
    this.compra_traslados = numeral(traslados).format(formato);
    this.compra_total = numeral(total).format(formato);
  }

  escanPdfCompra(e: any, objeto: any): void {
    const doc_pdf = objeto.files[0];
    const pdf_name = doc_pdf.name;
    const validacion_pdf = doc_pdf.size <= 2000000 && (doc_pdf.type == 'application/pdf');
    this.documentoCFDIPdf = validacion_pdf ? doc_pdf : null;
    this.documentoCFDIPdfName = validacion_pdf ? pdf_name : '';
    validacion_pdf ? this.validator.correctoInputRow(objeto) : this.validator.errorInputRow(objeto);

    if (!validacion_pdf) {
      let mensajeError = '';
      if (doc_pdf.size > 2000000) mensajeError = 'El archivo excede el tamaño permitido (2MB)';
      if (doc_pdf.type != 'application/pdf') mensajeError = 'El archivo Debe ser en formato pdf';
      this.primeAlerts.add({ severity: 'error', summary: 'SOS-México informa: ', detail: mensajeError });
    }
  }

  capturaValidacionComprobante(e: any, objeto: any) {
    const capt_cfdi = objeto.files[0];
    const capt_name = capt_cfdi.name;
    const validacion_comp = capt_cfdi.size <= 2000000 && (capt_cfdi.type == 'application/pdf' || capt_cfdi.type == 'image/jpeg' || capt_cfdi.type == 'image/png');
    this.documentoCFDISATPdf = validacion_comp ? capt_cfdi : null;
    this.documentoCFDISATPdfName = validacion_comp ? capt_name : '';
    validacion_comp ? this.validator.correctoInputRow(objeto) : this.validator.errorInputRow(objeto);
    if (!validacion_comp) {
      let mensajeError = '';
      if (capt_cfdi.size > 2000000) mensajeError = 'El archivo excede el tamaño permitido (2MB)';
      if (capt_cfdi.type != 'application/pdf') mensajeError = 'El archivo Debe ser en formato pdf';
      this.primeAlerts.add({ severity: 'error', summary: 'SOS-México informa: ', detail: mensajeError });
    }
  }

  ngOnDestroy(): void {
    this.destruir$.next();
    this.destruir$.complete();
  }
}
