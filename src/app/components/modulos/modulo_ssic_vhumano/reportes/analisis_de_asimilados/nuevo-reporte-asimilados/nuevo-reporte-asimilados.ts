import { ChangeDetectorRef, Component, OnInit } from '@angular/core';
import { TranslateService } from '@ngx-translate/core';
import { ValidatorServService } from '../../../../../../servicios/validator-serv.service';
import Swal from 'sweetalert2';
import { ProveedoresService } from '../../../../../../servicios/proveedores.service';
import { ConfirmationService, MessageService } from 'primeng/api';
import { ComunicacionInternaService } from '../../../../../../servicios/comunicacion-interna.service';
import { MonedasService } from '../../../../../../servicios/monedas.service';
import { DescargaExcel } from '../../../../../../servicios/descarga-excel';
import { AsimiladosService } from '../../../../../../servicios/ssic/asimilados-service';
import { asimiladosModelo } from '../../../../../../modelos/asimiladosModelo';
import numeral from 'numeral';
import { NgxFileDropEntry } from 'ngx-file-drop';
import { nodeFromXmlElement } from '@nodecfdi/cfdi-core';
import { CFDIService } from '../../../../../../servicios/xml/cfdi.service';
import { SessionContextService } from '../../../../../../servicios/session-context';

@Component({
  selector: 'vhumano_reportes_asimilados_nuevo_reporte',
  standalone: false,
  templateUrl: './nuevo-reporte-asimilados.html',
  styleUrls: [
    '../../../../../../styles/listas_ps.css',
    '../../../../../../styles/datatable.css',
    '../../../../../../styles/tabs.css',
    '../../../../../../styles/input_group.css',
    '../../../../../../styles/buttons.css',
    '../../../../../../styles/modals.css',
    '../../../../../../styles/cabecera.css',
    '../../../../../../styles/clientes.css',
    '../../../../../../styles/collapsible.css',
    '../../../../../../styles/encabezados.css',
    '../../../../../../styles/buscador.css',
    '../../../../../../styles/radioButtons.css',
    '../../../../../../styles/paginador.css',
    '../../../../../../styles/breadcrumb.css',
    '../../../../../../styles/dropdown.css',
    '../../../../../../styles/canvas.css',
    '../../../../../../styles/loading.css',
    '../../../../../../styles/navegador.css',
    '../../../../../../styles/listas_ps.css',
    '../../../../../../styles/landing.css',
    '../../../../../../styles/colores.css',
    '../../../../../../styles/explain.css',
    '../../../../../../styles/switches.css',
    '../../../../../../styles/cards.css',
    '../../../vhumano.css',
    './nuevo-reporte-asimilados.css'
  ]
})
export class NuevoReporteAsimilados implements OnInit {
  public viewNewAsimiladoForm: boolean = true;
  public modelAsimilados: asimiladosModelo;
  asim_moneda_opcion = null;
  public popUpAccept:string = "";
  public popUpReject:string = "";

  catalogoProveedores:any = [];
  objectProveedor = null;
  catalogo_monedas_api: any = [];
  asimilado_arreglo_vacio:any = [];

  public asimilado_fecha_contabilizacion: string = "";
  public asimilado_token: string = "";
  public asimilado_rfc: string = "---";
  public asimilado_nombre: string = "---";
  public asimilado_regimen_fiscal: string = "---";
  public asimilado_observaciones: string = "";

  public imagenEvidenciaXml: any;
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
  //cfdi:Comprobante//cfdi:Emisor
  dataCFDIEmisor_obj: any = {};
  public dataCFDI_emisor_Rfc: string = '';
  //cfdi:Comprobante//cfdi:Receptor
  dataCFDIReceptor_obj: any = {};
  dataReceptor: any = [];
  public dataCFDI_receptor_Rfc: string = '';
  public dataCFDI_receptor_UsoCFDI: string = '';
  //cfdi:Comprobante//cfdi:Conceptos'
  dataCFDI_conceptos: any = [];
  dataCFDIBuscarConcepto: any = [];
  //impuestos //cfdi:Comprobante/cfdi:Impuestos
  public dataCFDI_impuestos_retenidos_total: number = 0;
  dataCFDI_impuestos_retenidos_lista: any = [];
  public dataCFDI_impuestos_trasladados_total: number = 0;
  dataCFDI_impuestos_trasladados_lista: any = [];
  //cfdi:Comprobante//cfdi:Complemento//t:TimbreFiscalDigital
  //dataCFDIComplemento:any = [];
  dataCFDIComplemento_obj: any = {};
  public dataCFDI_complemento_UUID: string = '';
  public dataCFDI_complemento_SelloCFD: string = '';

  rangoPeriodoPagoAsimilados: Date[] | undefined;

  public AsimiladosAnexosNames: any = [];
  public docsAsimiladosAnexos: any[] = [];
  public filesAsimilados: NgxFileDropEntry[] = [];

  constructor(
    private translate:TranslateService,
    private provServ: ProveedoresService,
    private validator:ValidatorServService,
    private asimService: AsimiladosService,
    private primeAlerts: MessageService,
    private cfdiServ: CFDIService,
     private sessionContext: SessionContextService,
    //private _regimen:RegimenFiscalService,
    private relInterna:ComunicacionInternaService,
    private _monedasServ: MonedasService,
    private servXlsx:DescargaExcel,
    private confirmationService: ConfirmationService,
    private cd: ChangeDetectorRef
  ){
    this.translate.setDefaultLang('en');
    this.modelAsimilados = new asimiladosModelo('','','','',2,'',0.00,0.00);
  }

  ngOnInit(): void {
    this.lista_proveedores();
    this.monedasCatalogoApi();
    this.asimilado_arreglo_vacio = [{"id":1}];
    //this.cargarBorrador();
    //this.calculaNominaTotales();
  }

  lista_proveedores() {
    this.provServ.catalogoProveedoresPersFísicas('all_partidas','','').subscribe(
      response => {
        if (response.status == 'success') {
          console.log(response)
          response.proveedores.sort((a: any, b: any) => a.nombre.localeCompare(b.nombre));
          this.catalogoProveedores = response.proveedores;
        }
      },
      error => {
        console.log(error);
      }
    );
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

  select_fecha_contabilizacion(event:any): void {
    const validacion = event.value != "" && this.validator.filtroFecha(event.value); 
    this.asimilado_fecha_contabilizacion = validacion ? event.value : '';
    validacion ? this.validator.correctoInputRow(event) : this.validator.errorInputRow(event);
    console.log(this.asimilado_fecha_contabilizacion);
  }

  keepOrder = (a: any, b: any): number => {
    return 0;
  }

  formatLabel(key: string): string {
    return key.replace(/_/g, ' ').replace(/\b\w/g, l => l.toUpperCase());
  }

  async cargaXmlAsimReporte(e: any, objeto: any): Promise<void> {
    const doc_xml = objeto.files[0];

    const xml_tipo = doc_xml.type == 'text/xml' && doc_xml.name.toLowerCase().endsWith('.xml');
    const xml_size = doc_xml.size <= 2000000;
    if (xml_tipo && xml_size) {
      this.imagenEvidenciaXml = doc_xml;
      try {
        await this.lecturaInternaXML(objeto);
      } catch (error) {
        this.primeAlerts.add({ severity: 'error', summary: 'SOS-México informa: ', detail: 'Error en el procesamiento de información' });
      }
    } else {
      this.primeAlerts.add({ severity: 'error', summary: 'SOS-México informa: ', detail: !xml_tipo ? 'El archivo no es un XML.' : 'El archivo supera el límite de 2MB.' });
      this.validator.errorInputRow(objeto);
    }
  }

  deleteXmlCompra(): void {
    this.imagenEvidenciaXml = null;
  }

  //deletePdfCompra(): void {
  //  this.imagenEvidenciaPdf = null;
  //}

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
    //cfdi:Comprobante//cfdi:Emisor
    this.dataCFDI_emisor_Rfc = '';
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
    this.dataCFDI_complemento_UUID = '';
    this.dataCFDI_complemento_SelloCFD = '';
  }

  async lecturaInternaXML(objeto: any) {
    this.resultXml = 'errorXml';
    this.limpiaXMLData();

    if (!this.imagenEvidenciaXml) {
      this.validator.errorInputRow(objeto);
      return;
    }

    const reader = new FileReader();

    try {
      const xmlString = await this.leerXmlAsText(this.imagenEvidenciaXml);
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

      const rfc_emp_nomina_emisor = this.sessionContext.empresa_data?.rfc_emp || "";
      const company_emp_nomina_emisor = this.sessionContext.empresa_data?.company_name_large || "";

      const valida_cion_emisor_rfc = this.dataCFDI_emisor_Rfc.toLowerCase() === rfc_emp_nomina_emisor.toLowerCase();
      if (!valida_cion_emisor_rfc) {
        this.disparaErrorLocal(objeto, 'El rfc del emisor no coincide con el rfc de ' + company_emp_nomina_emisor + '.');
        return;
      }

      const generales_cfdi_validacion = this.dataCFDI_complemento_UUID && this.dataCFDI_emisor_Rfc && this.dataCFDI_receptor_Rfc && this.dataCFDI_comprobante_Total;
      if (!generales_cfdi_validacion) {
        this.disparaErrorLocal(objeto, 'Faltan datos para validar el CFDI en el SAT.');
        return;
      }
      const total = parseFloat(this.dataCFDI_comprobante_Total).toFixed(6);

      this.revisa_emisor_proveedor_registrado();

      this.cfdiServ.validaEstadoCFDICompras(this.dataCFDI_complemento_UUID, this.dataCFDI_emisor_Rfc, this.dataCFDI_receptor_Rfc, total).subscribe(
        response => {
          const valida_resp_estado = response.status == 'success' && response.estado == 'Vigente' && (this.dataCFDI_comprobante_TipoComprobante == "N");
          if (!valida_resp_estado) {
            this.disparaErrorLocal(objeto, 'Faltan datos para validar el CFDI en el SAT.');
            return;
          }

          if (response.encontrado) {
            this.disparaErrorLocal(objeto, 'El documento CFDI ya se encuentra vinculado a otros procesos de compras');
            return;
          }

          //this.procesaCuerpoCFDI(xmlNode, childNodes);
          //if (this.prodservCatGeneral.length === 0) {
          //  this.listar_catalogo_general_prod_serv();
          //}
          this.validator.correctoInputRow(objeto);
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
      this.disparaErrorLocal(objeto, error.message || 'Error crítico al procesar el CFDI.');
    }
  }

  getRespuestaRegistroProveed() {
    //this.proveedorRegistroSubscription = this.relInterna.mensajeProveedorEgresos$.subscribe(
    //  (mensaje: any) => {
    //    mensaje == "registro aprobado" ? this.revisa_emisor_proveedor_registrado() : null;
    //  }
    //);
  }

  revisa_emisor_proveedor_registrado() {
    this.provServ.verificaExistProveedorByRFC(this.dataCFDI_receptor_Rfc).subscribe(
      response => {
        let translate_response = this.translate.instant(response.message);
        if (response.status == "success") {
          this.primeAlerts.add({ severity: 'success', summary: 'SOS-México informa: ', detail: translate_response });
          //this.dataCFDI_emisor_Rfc_registrado = true;
          //this.dataCFDI_emisor_new_registro = false;
          this.asimilado_token = response.token;
          this.descarga_info_proveedor(response.token);
          //this.listar_articulos_proveedor(response.token);
          //this.listar_anticipos_proveedor(response.token);
          this.comprobarVinculacionArticulos();
        }
        if (response.status == "error") {
          this.primeAlerts.add({ severity: 'error', summary: 'SOS-México informa: ', detail: translate_response });
          //this.dataCFDI_emisor_Rfc_registrado = false;
          //this.dataCFDI_emisor_new_registro = true;
        }
      },
      error => {
        //console.log(error);
      }
    )
  }

  descarga_info_proveedor(token_cat_proveedores: any) {
    this.dataReceptor = [];
    console.log("token_cat_proveedores " + token_cat_proveedores);
    this.provServ.verDetalleProveedor(token_cat_proveedores).subscribe(
      response => {
        if (response.status == 'success') {
          console.log(response);
          this.dataReceptor = response.proveedor;
        }
      },
      error => {
        console.log(error);
      }
    )
  }

  //listar_articulos_proveedor(token_cat_proveedores: any) {
  //  this._comprServ.listaProdServComprasProv(token_cat_proveedores).subscribe(
  //    response => {
  //      if (response.status == 'success') {
  //        this.productosVincLista = response.listaArticulos;
  //        console.log(this.productosVincLista);
  //      }
  //    },
  //    error => {
  //      console.log(error);
  //    }
  //  );
  //}

  //listar_anticipos_proveedor(token_cat_proveedores: any) {
  //  this._provServ.listarAnticiposDisponiblesProveedor(token_cat_proveedores).subscribe(
  //    response => {
  //      if (response.status == "success") {
  //        console.log(response);
  //        this.aplica_anticipo_a_proveedor = "";
  //        this.proveedorAnticipoTotal = response.anticipo_total;
  //        this.proveedorAnticipoTotalFormat = response.anticipo_total_format;
  //        this.proveedorAnticipoRestanteFormat = response.anticipo_total_format;
  //      }
  //    }
  //  );
  //}

  verVentanaEmisorProveedorRegistro() {
    //this.dataCFDI_emisor_new_registro = true;
  }

  procesaCuerpoCFDI(xmlNode: any, childNodes: any) {
    this.asimilado_fecha_contabilizacion = xmlNode.getAttribute('Fecha') ? xmlNode.getAttribute('Fecha')?.split('T')[0] ?? '' : '';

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
              list_retenciones.push(row_imp);
              total_retenciones += row_imp.Importe;
            } else {
              list_traslados.push(row_imp);
              if (row_imp.TipoFactor !== "Exento") total_traslados += row_imp.Importe;
            }
            list_impuestos.push(row_imp);
          });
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
        //temp_activo_fijo_foliado: [],
        articulo_homologado_activoFijo: "",
        //articulo_homologado_activo_foliado: [],
        temp_activo_diferido: "",
        articulo_homologado_activoIntangible: "",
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

  private disparaErrorLocal(objeto: any, mensaje: string) {
    this.primeAlerts.add({ severity: 'error', summary: 'SOS-México informa: ', detail: mensaje });
    this.validator.errorInputRow(objeto);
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

      //this.dataCFDIRelacionados_obj = {
      //  tipo_de_relacion: tipoRelacion || '---',
      //  UUID: relacionados_uuid || '---',
      //};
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

  obtenUUID(nodo_complemento: any) {
    nodo_complemento.forEach((child: any) => {
      const raiz_complemento: any = child.children();
      raiz_complemento.forEach((rChild: any) => {
        this.dataCFDIComplemento_obj = {
          UUID: rChild.getAttribute("UUID") || '---',
          FechaTimbrado: rChild.getAttribute("FechaTimbrado") || '---',
          RfcProvCertif: rChild.getAttribute("RfcProvCertif") || '---',
          NoCertificadoSAT: rChild.getAttribute("NoCertificadoSAT") || '---',
          SelloCFD: rChild.getAttribute("SelloCFD") || '---',
          SelloSAT: rChild.getAttribute("SelloSAT") || '---',
        };
      });
    });
  }

  comprobarVinculacionArticulos() {
    //// 1. Crear diccionarios para búsqueda instantánea
    //const setGral = new Set(this.prodservCatGeneral.map((g: any) => g.concepto?.trim().toLowerCase()));
    //const setProv = new Set(this.productosVincLista.map((p: any) => p.concepto?.trim().toLowerCase()));
    //// 2. Actualizar los conceptos existentes
    //this.dataCFDI_conceptos = this.dataCFDI_conceptos.map((concepto: any) => {
    //  const desc = concepto.Descripcion?.trim().toLowerCase();
    //  return {
    //    ...concepto,
    //    articulo_homologado_comprobacion: setGral.has(desc) || setProv.has(desc)
    //  };
    //});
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
  }

  selectAsimilado(prov_data:any){
    var estMovFinanProveedor = document.getElementById("estMovFinanProveedor");
    const prv = this.catalogoProveedores.find((row: any) => row.token_cat_proveedores === prov_data.token_cat_proveedores);
    this.asimilado_token = typeof prv !== 'undefined' ? prv.token_cat_proveedores : '';
    this.asimilado_rfc = typeof prv !== 'undefined' ? prv.rfc_prov : '';
    this.asimilado_nombre = typeof prv !== 'undefined' ? prv.nombre : '';
    this.asimilado_regimen_fiscal = typeof prv !== 'undefined' ? prv.regimen_fiscal_descripcion : '';
    typeof prv !== 'undefined' ? this.validator.correctoSelectBrowser(estMovFinanProveedor) : this.validator.errorSelectBrowser(estMovFinanProveedor);
  }

  changePeriodoPagoAsimilado(){
    var newReportAsimPeriodo = document.getElementById("newReportAsimPeriodo");
    if (this.rangoPeriodoPagoAsimilados && this.rangoPeriodoPagoAsimilados.length === 2) {
      const dateInicio = this.rangoPeriodoPagoAsimilados[0];
      const dateFin = this.rangoPeriodoPagoAsimilados[1];
      
      if (dateInicio && dateFin) {
        const validacionInicio = dateInicio && this.validator.filtroFecha(dateInicio.toISOString().split('T')[0]);
        const validacionFin = dateFin && this.validator.filtroFecha(dateFin.toISOString().split('T')[0]);
        if (validacionInicio && validacionFin) {
          //Guardamos en tus variables de nómina
          this.modelAsimilados.periodo_inicio = dateInicio.toISOString().split('T')[0];
          this.modelAsimilados.periodo_fin = dateFin.toISOString().split('T')[0];
          //Indicas al validador visual que está correcto
          this.validator.correctoInputRow(newReportAsimPeriodo);
        } else {
          //Si algo está mal, limpias y marcas error
          this.modelAsimilados.periodo_inicio = '';
          this.modelAsimilados.periodo_fin = '';
          this.validator.errorInputRow(newReportAsimPeriodo);
        }
      } else {
        this.validator.errorInputRow(newReportAsimPeriodo);
        return;
      }
    } else {
      //Si sólo hay una fecha o no hay nada
      this.modelAsimilados.periodo_inicio = '';
      this.modelAsimilados.periodo_fin = '';
      this.validator.errorInputRow(newReportAsimPeriodo);
    }
  }

  changeAsimiladoFechaPago(event:any){
    const validacion = event.value != "" && this.validator.filtroFecha(event.value);
    this.modelAsimilados.fecha_pago = validacion ? event.value : 0.00;
    validacion ? this.validator.correctoInputRow(event) : this.validator.errorInputRow(event);
  }

  changeAsimiladoMoneda(opcion: any) {
    console.log(opcion._filtro_busqueda);
    var newReportAsimMoneda = document.getElementById("newReportAsimMoneda");
    const mnd = this.catalogo_monedas_api.find((row: any) => row._filtro_busqueda === opcion._filtro_busqueda);
    this.modelAsimilados.moneda_code = typeof mnd !== 'undefined' ? mnd.code : '';
    this.modelAsimilados.moneda_decimales = typeof mnd !== 'undefined' ? mnd.decimales : '';
    //this.pay_order_tipo_cambio = typeof mnd !== 'undefined' && mnd.code == "MXN" ? 1.00 : 0;
    typeof mnd !== 'undefined' ? this.validator.correctoSelectBrowser(newReportAsimMoneda) : this.validator.errorSelectBrowser(newReportAsimMoneda);
  }

  keyupAsimiladoDiasPagados(event:any){
    const validacion = event.value != "" && this.validator.filtroNum(event.value);
    this.modelAsimilados.dias_pagados = validacion ? event.value : 0.00;
    validacion ? this.validator.correctoInputRow(event) : this.validator.errorInputRow(event);
  }

  keyupAsimiladoTotalDeducciones(event:any){
    const validacion = event.value != "" && this.validator.filtroNum(event.value);
    this.modelAsimilados.total_deducciones = validacion ? event.value : 0.00;
    validacion ? this.validator.correctoInputRow(event) : this.validator.errorInputRow(event);
  }

  keyupAsimiladoTotalPercepciones(event:any){
    const validacion = event.value != "" && this.validator.filtroNum(event.value);
    this.modelAsimilados.total_percepciones = validacion ? event.value : 0.00;
    validacion ? this.validator.correctoInputRow(event) : this.validator.errorInputRow(event);
  }

  get get_asimilado_total():String{
    const asim_total = Number(this.modelAsimilados.total_percepciones) - Number(this.modelAsimilados.total_deducciones);
    const decimales = this.modelAsimilados.moneda_decimales || 2;
    return numeral(asim_total).format('0,0.'+'0'.repeat(decimales));
  }

  get validaDatosNominaReport():Boolean{
    return false;
  }

  agregaEmpleadoNomina(){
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
      }
    });
  }

  keyupObservacionReporte(event:any){
    const validacion = event.value != "" && this.validator.filtroAlfaNumerico(event.value) && event.value.length >= 4;
    this.asimilado_observaciones = validacion ? event.value : "";
    validacion ? this.validator.correctoInputRow(event) : this.validator.errorInputRow(event);
  }

  public droppedAsimilados(files: NgxFileDropEntry[]) {
    this.filesAsimilados = files;
    this.AsimiladosAnexosNames = [];
    this.docsAsimiladosAnexos = [];
    for (let i = 0; i < files.length; i++) {
      const droppedFile = files[i]
      // Is it a file?
      if (droppedFile.fileEntry.isFile) {
        const fileEntry = droppedFile.fileEntry as FileSystemFileEntry;
        fileEntry.file((file: File) => {
          console.log(droppedFile.fileEntry, file);
          //this.docsAsimiladosAnexos.push(file,droppedFile.relativePath);
          var typoElement = file.type;
          var nameFile = file.name;
          console.log(typoElement + " " + nameFile)

          if (file.size <= 2000000 && (typoElement == 'application/pdf' || typoElement == 'text/xml' || typoElement == 'image/jpeg' || typoElement == 'image/jpg' || typoElement == 'image/png')) {
            this.AsimiladosAnexosNames.push({ "typoElement": typoElement, "nameFile": nameFile });
            if (this.docsAsimiladosAnexos.length > 0) {
              for (let j = 0; j < this.docsAsimiladosAnexos.length; j++) {
                const row = this.docsAsimiladosAnexos[j];
                if (row["name"] != nameFile) {
                  this.docsAsimiladosAnexos.push(file);
                }
              }
            } else {
              this.docsAsimiladosAnexos.push(file);
            }
          } else {
            let mensajeError = '';
            if (file.size > 2000000) {
              mensajeError = 'El event.value ' + nameFile + ' excede el tamaño permitido (2MB)';
            }
            if (typoElement != 'application/pdf' && typoElement != 'text/xml' && typoElement != 'image/jpeg' && typoElement != 'image/jpg' && typoElement != 'image/png') {
              mensajeError = 'El archivo ' + nameFile + ' debe ser en formato pdf, xml, png o jpg';
            }
            Swal.fire({
              position: 'top-end',
              icon: 'warning',
              title: mensajeError,
              showConfirmButton: false,
              timer: 3000
            })
            this.filesAsimilados.splice(i, 1);
            return;
          }
        });
      } else {
        // It was a directory (empty directories are added, otherwise only files)
        const fileEntry = droppedFile.fileEntry as FileSystemDirectoryEntry;
        console.log(droppedFile.relativePath, fileEntry);
      }
    }
    console.log(this.docsAsimiladosAnexos.length);
  }

  public fileOverImpAsimilados(event: any) {
    console.log(event);
  }

  public fileLeaveImpAsimilados(event: any) {
    console.log(event);
  }

  deleteAnexosAsimilados(posicion: any) {
    Swal.fire({
      title: this.translate.instant("swal_attenc"),
      text: "¿Desea eliminar el archivo Seleccionedo?",
      icon: 'question',
      confirmButtonColor: '#388E3C',
      confirmButtonText: this.translate.instant("swal_yes_delete"),
      showCancelButton: true,
      cancelButtonColor: '#D32F2F',
      cancelButtonText: this.translate.instant("swal_cancel"),
    }).then(
      (result) => {
        if (result.isConfirmed) {
          this.filesAsimilados.splice(posicion, 1);
          this.docsAsimiladosAnexos.splice(posicion, 1);
          this.AsimiladosAnexosNames.splice(posicion, 1);
          console.log(this.docsAsimiladosAnexos.length);
        }
      }
    );
  }

  get validaRegistroAsimiladosReport():Boolean{
    const validaFechaCont = this.asimilado_fecha_contabilizacion != "" && this.validator.filtroFecha(this.asimilado_fecha_contabilizacion);
    const validaReceptor = this.asimilado_token != '' && this.catalogoProveedores.find((row: any) => row.token_cat_proveedores === this.asimilado_token);
    const validaPeriodoInicio = this.modelAsimilados.periodo_inicio != '' && this.validator.filtroFecha(this.modelAsimilados.periodo_inicio);
    const validaPeriodoFin = this.modelAsimilados.periodo_fin != '' && this.validator.filtroFecha(this.modelAsimilados.periodo_fin);
    const validaFechaPago = this.modelAsimilados.fecha_pago != '' && this.validator.filtroFecha(this.modelAsimilados.fecha_pago);
    const validaMoneda = this.modelAsimilados.moneda_code != '' && this.validator.filtroAlfaNumerico(this.modelAsimilados.moneda_code);
    const validaDiasPagados = this.modelAsimilados.dias_pagados != '' && this.validator.filtroAlfaNumerico(this.modelAsimilados.dias_pagados);
    const validaTotalDeducciones = this.modelAsimilados.total_deducciones > 0 && this.validator.filtroNum(this.modelAsimilados.total_deducciones);
    const validaTotalPercepciones = this.modelAsimilados.total_percepciones > 0 && this.validator.filtroNum(this.modelAsimilados.total_percepciones);
    const validaObservaciones = this.asimilado_observaciones != '' && this.validator.filtroAlfaNumerico(this.asimilado_observaciones);
    const validacion_documents = this.AsimiladosAnexosNames.length > 0;

    return validaFechaCont && validaReceptor && validaPeriodoInicio && validaPeriodoFin && validaFechaPago && validaMoneda && 
      validaTotalDeducciones && validaTotalPercepciones && validaObservaciones && validacion_documents;
  }

  registraNominaReporte():void{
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
        this.viewNewAsimiladoForm = false;
        //nomina_total_en_especie
        this.asimService.registra_reporte_asimilados(
          this.asimilado_fecha_contabilizacion,
          this.asimilado_token,
          this.modelAsimilados,
          this.asimilado_observaciones,
          this.docsAsimiladosAnexos
        ).subscribe(
          response => {
            let translate_response = this.translate.instant(response.message);
            if (response.status == 'success') {
              Swal.fire({
                position:'center',
                icon: 'success',
                title: translate_response,
                showConfirmButton:false,
                timer: 3000
              });

              this.viewNewAsimiladoForm = true;
              this.asimilado_fecha_contabilizacion = "";
              this.asimilado_token = "";
              this.asimilado_rfc = "---";
              this.asimilado_nombre = "---";
              this.asimilado_regimen_fiscal = "---";
              this.asimilado_observaciones = "";

              //this.centTrabModel = new centroTrabajoModelo('','','','',false,'','');
              this.relInterna.mensajeAsimiladosRegistro("asimilados_registro");
              this.modelAsimilados = new asimiladosModelo('','','','',2,'',0.00,0.00);
            }
            if (response.status == 'error') {
              Swal.fire({
                position:'top-end',
                icon: 'warning',
                title: translate_response,
                showConfirmButton:false,
                timer: 3000
              })
            }
          },
          error=> {
            console.log(error);
          }
        );
      }
    });
  }
}
