import { ChangeDetectorRef, Component, OnInit } from '@angular/core';
import { ValidatorServService } from '../../../../../../servicios/shared/forms/validator-serv.service';
import { MessageService } from 'primeng/api';
import { TranslateService } from '@ngx-translate/core';
import { CFDIService } from '../../../../../../servicios/shared/integraciones/xml/cfdi.service';
import { Subject } from 'rxjs';
import { nodeFromXmlElement } from '@nodecfdi/cfdi-core';
import { SessionContextService } from '../../../../../../servicios/shared/security/session-context';
import numeral from 'numeral';
import { MonedasService } from '../../../../../../servicios/shared/catalogos/monedas.service';
import { ComprasServService } from '../../../../../../servicios/modulo_ssic_egresos/compras-serv.service';
import Swal from 'sweetalert2';
import { ComunicacionInternaService } from '../../../../../../servicios/shared/communications/comunicacion-interna.service';
import { comprasModeloFContabilizacion } from '../../../../../../modelos/compras/compra/comprasModeloFContabilizacion';
import { NgxFileDropEntry } from 'ngx-file-drop';

@Component({
  selector: 'app_interno_egresos_compras_descuentos_solicitar',
  standalone: false,
  
  templateUrl: './compras_solicitar_descuentos.component.html',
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
    '../../../../../../styles/field_header.css',
    '../../../../../../styles/switches.css',
    '../../../../../../styles/cfdi.css',
    '../../../egresos.css',
    './compras_solicitar_descuentos.component.css'
  ]
})
export class ComprasSolicitarDescuentosComponent implements OnInit{
  public fcontab_compra_modelo: comprasModeloFContabilizacion;
  public descuento_fecha_contab:string = ""; 

  public cargandoXml:boolean = false;
  public resultXml: string = '';
  public documentoCFDIXml: any;
  documentoCFDIXmlName: string = '';

  //monedas
  catalogo_monedas_api: any = [];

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
  CFDIRelacionadosListUUID:any = [];
  CFDIRelacionadosListCompras:any = [];
  CFDIRelacionadosListPartidas:any = [];

  //cfdi:Comprobante//cfdi:Emisor
  dataCFDIEmisor_obj: any = {};
  public dataCFDI_emisor_rfc: string = '';

  //cfdi:Comprobante//cfdi:Receptor
  dataCFDIReceptor_obj: any = {};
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
  dataCFDIComplemento_obj: any = {};
  public dataCFDI_complemento_UUID: string = '';
  public dataCFDI_complemento_SelloCFD: string = '';

  public selectvalidatexmlArticulos: boolean = false;

  public compra_subtotal: string = '0.00';
  public compra_descuento: string = '0.00';
  public compra_retenciones: string = '0.00';
  public compra_traslados: string = '0.00';
  public compra_total: string = '0.00';

  //Factura CFDI (PDF)
  public documentoCFDIPdf: any;
  documentoCFDIPdfName: string = '';

  //verificacion de comprobante
  public documentoCFDISATPdf: any;
  documentoCFDISATPdfName: string = '';

  //extras
  public vinculacion_observaciones: string = '';
  private destruir$ = new Subject<void>();

  public anexosDescuentoFiles: NgxFileDropEntry[] = [];
  public anexosDescuentoDocs: any[] = [];
  public anexosDescuentoNames: any = [];
  public cargandoSolicitud: string = '';

  constructor(
    private validator: ValidatorServService,
    private translate: TranslateService,
    private cd: ChangeDetectorRef,
    private cfdiServ: CFDIService,
    private _monedasServ: MonedasService,
    protected readonly sessionContext: SessionContextService,
    private relInterna: ComunicacionInternaService,
    private _comprServ: ComprasServService,
    private primeAlerts: MessageService
  ){
    this.fcontab_compra_modelo = new comprasModeloFContabilizacion('', false);
  }

  ngOnInit(): void {
    this.monedasCatalogoApi();
    //this.getRespuestaRegistroINVENT();
    //this.getRespuestaProveedorServicios();
    //this.getRespuestaRegistroPago();
    //this.getRespuestaRegistroEstablecimiento();
    //this.getRespuestaRegistroProveed();
  }

  keepOrder = (a: any, b: any): number => {
    return 0;
  }

  formatLabel(key: string): string {
    return key.replace(/_/g, ' ').replace(/\b\w/g, l => l.toUpperCase());
  }

  monedasCatalogoApi() {
    this._monedasServ.getApiMonedasCatalogo().subscribe(
      response => {
        if (response.status == 'success') {
          this.catalogo_monedas_api = response.monedas;
          //console.log(this.catalogo_monedas_api);
        }
      }
    )
  }

  private disparaErrorLocal(objeto: any,xml_input:any, mensaje: string) {
    this.primeAlerts.add({ severity: 'error', summary: this.translate.instant('sos_mexico_informa'), detail: mensaje });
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

  abrirPaginaSAT() {
    const total = parseFloat(this.dataCFDI_comprobante_Total).toFixed(6);
    const urlSAT = `https://verificacfdi.facturaelectronica.sat.gob.mx/default.aspx?id=${this.dataCFDI_complemento_UUID}&re=${this.dataCFDI_emisor_rfc}&rr=${this.dataCFDI_receptor_Rfc}&tt=${total}&fe=${this.dataCFDI_complemento_SelloCFD.slice(-8)}`;
    // Características de la ventana
    const features = 'popup=true,width=1000,height=800,left=200,top=100,resizable=yes,scrollbars=yes';
    // "_blank" garantiza que se abre una ventana/pestaña nueva
    const nuevaVentana = window.open(urlSAT, '_blank', features);
  }

  select_fecha_contabilizacion(event: any): void {
    const validacion_xml = event.value != "" && this.validator.filtroFecha(event.value);
    this.descuento_fecha_contab = validacion_xml ? event.value : '';
    validacion_xml ? this.validator.correctoInputRow(event) : this.validator.errorInputRow(event);
  }

  obtenCfdiRelacionados(cfdi_relacionados: any) {
    cfdi_relacionados.forEach((child: any) => {
      var tipoRelacion = child.getAttribute('TipoRelacion');
      var relacionados_uuid: any = [];
      const raiz_complemento: any = child.children();
      const CfdiRelacionado = raiz_complemento.getNodesByName("cfdi:CfdiRelacionado");

      CfdiRelacionado.forEach((rel: any) => {
        const uuid_relacionados = {
          UUID: rel.getAttribute("UUID") || "",
        };
        relacionados_uuid.push(uuid_relacionados);
        if (rel.getAttribute("UUID")) {          
          this.CFDIRelacionadosListUUID.push({
            UUID: rel.getAttribute("UUID")
          });
        }
      });

      this.dataCFDIRelacionados_obj = {
        tipo_de_relacion: tipoRelacion || '---',
        UUIDS: relacionados_uuid,
      };
    });
  }

  desglosaCfdiRelacionadosPartidasCompras() {
    this._comprServ.partidasComprasCFDIRelacionados(this.CFDIRelacionadosListUUID).subscribe(
      response => {
        if (response.status == 'success') {
          this.CFDIRelacionadosListCompras = response.compras_vinculadas;
          this.CFDIRelacionadosListPartidas = response.partidas;
          //console.log(this.CFDIRelacionadosListPartidas);
        }
      }
    )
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

  obtenComplemento(nodo_complemento:any) {
    nodo_complemento.forEach((child: any) => {
      const raiz_complemento: any = child.children();
      //console.log(raiz_complemento)
      const nodo_timbre_fiscal = raiz_complemento.getNodesByName("tfd:TimbreFiscalDigital");
      nodo_timbre_fiscal.forEach((rChild: any) => {
        this.dataCFDIComplemento_obj = {
          Version: rChild.getAttribute("Version") || '---',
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

  async cargaXmlDescuento(e: any, objeto: any): Promise<void> {
    const doc_xml = objeto.files[0];
    if (!doc_xml) return;
    
    // 1. Activar spinner/loading
    this.cargandoXml = true;
    this.documentoCFDIXmlName = doc_xml.name;
    
    var xml_input = document.getElementById("fact_xml_pago_input");
    const xml_tipo = doc_xml.type == 'text/xml' && doc_xml.name.toLowerCase().endsWith('.xml');
    const xml_size = doc_xml.size <= 2000000;

    if (!xml_tipo || !xml_size) {
      this.primeAlerts.add({ severity: 'error', summary: this.translate.instant('sos_mexico_informa'), detail: !xml_tipo ? this.translate.instant('err_file_not_xml') : this.translate.instant('err_file_exceeds_2mb') });
      this.validator.errorInputRow(xml_input);
      return;
    }

    this.documentoCFDIXml = doc_xml;
    // 2. Dar 50ms al navegador para que dibuje el Spinner/Cargando en pantalla
    await new Promise(resolve => setTimeout(resolve, 50));

    // 3. Desconectar la detección de cambios justo antes del parseo pesado
    this.cd.detach();

    try {
      await this.lecturaInternaXML(objeto,xml_input);
      //await this.conciliarDocumentosRelacionados();
    } catch (error) {
      console.error(error);
      this.primeAlerts.add({ severity: 'error', summary: this.translate.instant('sos_mexico_informa'), detail: this.translate.instant('err_info_processing') });
    } finally {
      // 5. Reacoplar y forzar UN SOLO renderizado general con toda la data ya procesada
      this.cargandoXml = false;
      this.cd.reattach();
      this.cd.detectChanges();
    }
  }

  deleteXmlDescuento(): void {
    this.documentoCFDIXml = null;
  }

  limpiaXMLData() {
    this.resultXml = '';
    //cfdi:Comprobante
    this.dataCFDI_comprobante_obj = {};
    this.dataCFDI_comprobante_TipoComprobante = '';
    this.dataCFDI_comprobante_Moneda = '';
    this.dataCFDI_comprobante_MoneDecimales = 2;
    this.dataCFDI_comprobante_Total = '';
    //cfdi:Comprobante//cfdi:CfdiRelacionados
    this.dataCFDIRelacionados_obj = {};
    //cfdi:Comprobante//cfdi:Emisor
    this.dataCFDI_emisor_rfc = '';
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
      this.dataCFDI_emisor_rfc = this.cfdiServ.obtenRFCEmisor(childNodes.getNodesByName("cfdi:Emisor")).toString();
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

      const generales_cfdi_validacion = this.dataCFDI_complemento_UUID && this.dataCFDI_emisor_rfc && this.dataCFDI_receptor_Rfc && this.dataCFDI_comprobante_Total;
      if (!generales_cfdi_validacion) {
        this.disparaErrorLocal(objeto,xml_input, 'Faltan datos para validar el CFDI en el SAT.');
        return;
      }
      const total = parseFloat(this.dataCFDI_comprobante_Total).toFixed(6);

      this.cfdiServ.validaEstadoCFDIDescuentos(this.dataCFDI_complemento_UUID, this.dataCFDI_emisor_rfc, this.dataCFDI_receptor_Rfc, total).subscribe(
        response => {
          //console.log(response);
          const valida_resp_estado = response.status == 'success' && response.estado == 'Vigente' && this.dataCFDI_comprobante_TipoComprobante == "E";
          if (!valida_resp_estado) {
            this.disparaErrorLocal(objeto,xml_input, 'Faltan datos para validar el CFDI en el SAT.');
            return;
          }

          if (response.encontrado) {
            this.disparaErrorLocal(objeto,xml_input, 'El documento CFDI ya se encuentra vinculado a otros procesos de descuentos');
            return;
          }

          this.procesaCuerpoCFDI(xmlNode, childNodes);
          this.validator.correctoInputRow(xml_input);
          this.abrirPaginaSAT();
          this.primeAlerts.add({ severity: 'success', summary: this.translate.instant('sos_mexico_informa'), detail: this.translate.instant('cfdi_is_valid') });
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

  procesaCuerpoCFDI(xmlNode: any, childNodes: any) {
    this.fcontab_compra_modelo.fecha_contabilizacion = xmlNode.getAttribute('Fecha') ? xmlNode.getAttribute('Fecha')?.split('T')[0] ?? '' : '';
    this.descuento_fecha_contab = xmlNode.getAttribute('Fecha') ? xmlNode.getAttribute('Fecha')?.split('T')[0] ?? '' : '';
    //this.compra_fecha_vencimiento = xmlNode.getAttribute('Fecha') ? xmlNode.getAttribute('Fecha')?.split('T')[0] ?? '' : '';

    this.dataCFDI_comprobante_obj = {
      version: xmlNode.getAttribute('Version') || '---',
      serie: xmlNode.getAttribute('Serie') || '---',
      folio: xmlNode.getAttribute('Folio') || '---',
      fecha: xmlNode.getAttribute('Fecha') || '---',
      forma_de_pago: xmlNode.getAttribute('FormaPago') || '---',
      subtotal: xmlNode.getAttribute('SubTotal') || '---',
      descuento: xmlNode.getAttribute('Descuento') || '0.00',
      moneda: xmlNode.getAttribute('Moneda') || '---',
      tipo_de_cambio: xmlNode.getAttribute('TipoCambio') || '1.00',
      total: xmlNode.getAttribute('Total') || '---',
      confirmacion: xmlNode.getAttribute('Confirmacion') || '---',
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
    //console.log("dataCFDI_comprobante_MoneDecimales " + this.dataCFDI_comprobante_MoneDecimales);
    //console.log(this.dataCFDI_comprobante_obj);

    const nodo_cfdi_relacionados = childNodes.getNodesByName("cfdi:CfdiRelacionados");
    this.obtenCfdiRelacionados(nodo_cfdi_relacionados);
    this.desglosaCfdiRelacionadosPartidasCompras();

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
          //console.log(iNodo_name);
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
              //console.log("retenciones item");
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

      //console.log("total_retenciones: "+total_retenciones )
      if (total_retenciones == 0) {
        //console.log("retenciones data importes");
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
        partida_homologada_iva: "",
        //Articulo para guardar
        partida_guardar_tkn: "",
        //partida_guardar_info = [],
        partida_guardar_identificador: "",
        //Articulo a homologar generales
        partida_homologada_token: "",
        compra_homologada_token: "",
        partida_homologada_info: [],
        partida_homologada_view: false,
        partida_homologada_nombre: "",
      }
    });
    //console.log(this.dataCFDI_conceptos);

    this.calcularTotalesGenerales();

    const nodo_impuestos = childNodes.getNodesByName("cfdi:Impuestos");
    nodo_impuestos.forEach((child: any) => {
      this.dataCFDI_impuestos_retenidos_total = parseFloat(child.getAttribute('TotalImpuestosRetenidos') || 0);
      this.dataCFDI_impuestos_trasladados_total = parseFloat(child.getAttribute('TotalImpuestosTrasladados') || 0);
      const raiz_impuestos: any = child.children();
      //console.log(raiz_impuestos);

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
          //console.log(rtChild.getAttribute("Base"));
        });
      });
    });

    const nodo_complemento = childNodes.getNodesByName("cfdi:Complemento");
    this.obtenComplemento(nodo_complemento);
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

  verConceptoXMLProductosYServicios(row_cfdi_concept: any) {
    row_cfdi_concept.partida_homologada_view = !row_cfdi_concept.partida_homologada_view ? true : false;
  }

  seleccionaArticuloGralCompra(row_cfdi_concept: any, lgProd: any) {
    if (this.dataCFDI_emisor_rfc != lgProd.proveedor_rfc) {
      //console.log("error");
      this.primeAlerts.add({ severity: 'error', summary: this.translate.instant('sos_mexico_informa'), detail: "El RFC del proveedor vinculado a la compra no coincide con el RfC del emisor de este documento CFDI" });
      return;
    }

    row_cfdi_concept.partida_guardar_tkn = lgProd.token_detcompra;
    row_cfdi_concept.partida_homologada_info = [];
    row_cfdi_concept.partida_guardar_identificador = lgProd.identificador;
  }

  cancelarArticuloCompra(row_cfdi_concept: any) {
    row_cfdi_concept.partida_guardar_tkn = '';
    row_cfdi_concept.partida_guardar_identificador = '';
    row_cfdi_concept.partida_homologada_info = [];
    row_cfdi_concept.partida_homologada_view = false;
    //console.log(this.dataCFDI_conceptos);
  }

  guardaArticuloCompraXML(row_cfdi_concept: any) {
    let lgProd = this.CFDIRelacionadosListPartidas.find((row: any) => row.token_detcompra === row_cfdi_concept.partida_guardar_tkn);
    row_cfdi_concept.partida_homologada_token = row_cfdi_concept.partida_guardar_tkn;
    row_cfdi_concept.compra_homologada_token = lgProd.token_compras;
    row_cfdi_concept.partida_homologada_info = lgProd;
    row_cfdi_concept.partida_homologada_view = false;
    row_cfdi_concept.partida_homologada_nombre = row_cfdi_concept.Descripcion;
    
    row_cfdi_concept.partida_guardar_tkn = '';
    row_cfdi_concept.partida_guardar_identificador = '';
    this.functionValidaXmlContentArticulos(row_cfdi_concept);
    //console.log(this.dataCFDI_conceptos);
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

  functionValidaXmlContentArticulos(row_cfdi_concept: any) {
    try {
      var result_validacion: any = row_cfdi_concept.partida_homologada_token != '';
      //console.log(result_validacion);
      this.selectvalidatexmlArticulos = result_validacion;
    } catch (error: any) {
      this.selectvalidatexmlArticulos = false;
      //console.error('Error en la validación de conceptos:', error.message);
    }
  }

  escanPdfDescuento(e: any, objeto: any): void {
    var pdf_input = document.getElementById("fact_pdf_pago_input");
    const doc_pdf = objeto.files[0];
    const pdf_name = doc_pdf.name;
    const validacion_pdf = doc_pdf.size <= 2000000 && (doc_pdf.type == 'application/pdf');
    this.documentoCFDIPdf = validacion_pdf ? doc_pdf : null;
    this.documentoCFDIPdfName = validacion_pdf ? pdf_name : '';
    validacion_pdf ? this.validator.correctoInputRow(pdf_input) : this.validator.errorInputRow(pdf_input);

    if (!validacion_pdf) {
      let mensajeError = '';
      if (doc_pdf.size > 2000000) mensajeError = this.translate.instant('err_file_exceeds_2mb');
      if (doc_pdf.type != 'application/pdf') mensajeError = this.translate.instant('err_file_must_be_pdf');
      this.primeAlerts.add({ severity: 'error', summary: this.translate.instant('sos_mexico_informa'), detail: mensajeError });
    }
  }

  deletePdfCompra(): void {
    this.documentoCFDIPdf = null;
  }

  capturaValidacionComprobante(e: any, objeto: any) {
    var sat_pdf_input = document.getElementById("fact_sat_pdf_pago_input");
    const capt_cfdi = objeto.files[0];
    const capt_name = capt_cfdi.name;
    const validacion_comp = capt_cfdi.size <= 2000000 && (capt_cfdi.type == 'application/pdf' || capt_cfdi.type == 'image/jpeg' || capt_cfdi.type == 'image/png');
    this.documentoCFDISATPdf = validacion_comp ? capt_cfdi : null;
    this.documentoCFDISATPdfName = validacion_comp ? capt_name : '';
    validacion_comp ? this.validator.correctoInputRow(sat_pdf_input) : this.validator.errorInputRow(sat_pdf_input);
    if (!validacion_comp) {
      let mensajeError = '';
      if (capt_cfdi.size > 2000000) mensajeError = this.translate.instant('err_file_exceeds_2mb');
      if (capt_cfdi.type != 'application/pdf') mensajeError = this.translate.instant('err_file_must_be_pdf');
      this.primeAlerts.add({ severity: 'error', summary: this.translate.instant('sos_mexico_informa'), detail: mensajeError });
    }
  }

  public droppedDescuento(files: NgxFileDropEntry[]) {
    // 1. Limpiamos estados para recibir el nuevo set de archivos
    this.anexosDescuentoFiles = files;
    this.anexosDescuentoNames = [];
    this.anexosDescuentoDocs = [];

    for (let i = 0; i < files.length; i++) {
      const droppedFile = files[i];

      if (droppedFile.fileEntry.isFile) {
        const fileEntry = droppedFile.fileEntry as FileSystemFileEntry;

        fileEntry.file((file: File) => {
          const typoElement = file.type;
          const nameFile = file.name;
          const sizeFile = file.size;

          // 2. Validación de tipos y tamaño (2MB)
          const allowedTypes = ['application/pdf', 'text/xml', 'image/jpeg', 'image/jpg', 'image/png'];
          const isAllowedType = allowedTypes.includes(typoElement);
          const isAllowedSize = sizeFile <= 2000000;

          if (isAllowedType && isAllowedSize) {
            // 3. Inserción directa y limpia
            // Ya no necesitamos el ciclo for (j...) porque limpiamos al inicio
            this.anexosDescuentoNames.push({ "typoElement": typoElement, "nameFile": nameFile });
            this.anexosDescuentoDocs.push(file);

            //console.log(`Archivo aceptado: ${nameFile}`);
          } else {
            // 4. Manejo de errores específico
            let mensajeError = '';
            if (!isAllowedSize) {
              mensajeError = `El archivo ${nameFile} excede el tamaño permitido (2MB)`;
            } else if (!isAllowedType) {
              mensajeError = `El archivo ${nameFile} tiene un formato no permitido (PDF, XML, JPG, PNG)`;
            }

            Swal.fire({
              position: 'top-end',
              icon: 'warning',
              title: mensajeError,
              showConfirmButton: false,
              timer: 3000
            });

            // Opcional: Remover de la lista de visualización si falló la validación técnica
            const index = this.anexosDescuentoFiles.findIndex(f => f.relativePath === droppedFile.relativePath);
            if (index > -1) this.anexosDescuentoFiles.splice(index, 1);
          }
        });
      }
    }
  }

  public fileOverDescuento(event: any) {
    //console.log(event);
  }

  public fileLeaveDescuento(event: any) {
    //console.log(event);
  }

  deleteAnexosDescuento(posicion: number) {
    Swal.fire({
      title: this.translate.instant("swal_attenc"),
      text: "¿Desea eliminar el archivo seleccionado?",
      icon: 'question',
      showCancelButton: true,
      confirmButtonColor: '#388E3C',
      confirmButtonText: this.translate.instant("swal_yes_delete"), // Asegúrate de tener esta llave en tu i18n
      cancelButtonColor: '#D32F2F',
      cancelButtonText: this.translate.instant("swal_cancel"),
    }).then((result) => {
      if (result.isConfirmed) {
        // Eliminamos de los 3 arreglos usando el mismo índice
        this.anexosDescuentoFiles.splice(posicion, 1);
        this.anexosDescuentoNames.splice(posicion, 1);
        this.anexosDescuentoDocs.splice(posicion, 1);

        Swal.fire({
          position: 'center',
          icon: 'success',
          title: 'Archivo eliminado correctamente',
          showConfirmButton: false,
          timer: 1500
        });
      }
    });
  }

  keyupObservacionVinculacion(event: any) {
    const validacion = event.value != "" && this.validator.filtroAlfaNumerico(event.value) && event.value.length >= 4;
    this.vinculacion_observaciones = validacion ? event.value : "";
    validacion ? this.validator.correctoInputRow(event) : this.validator.errorInputRow(event);
  }

  get habilitaBtnSolicitud(): Boolean {
    const valida_cont_date = this.descuento_fecha_contab != "";
    const validacion = this.documentoCFDIXml && this.documentoCFDIPdf && this.documentoCFDISATPdf && this.dataCFDI_emisor_rfc != '' && this.selectvalidatexmlArticulos && valida_cont_date;
    return validacion;
  }

  solicitaDescuentoCompra(formSolicitud: any) {
    var validateXmlCompras: any = '';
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
        this.cargandoSolicitud = 'cargando';
        !this.documentoCFDIXml ? this.primeAlerts.add({ severity: 'error', summary: 'SOS-México informa: ', detail: 'Debe cargar la factura en formato xml correspondiente a esta compra' }) : null;
        this.dataCFDI_comprobante_formaPago == "" ? this.primeAlerts.add({ severity: 'error', summary: 'SOS-México informa: ', detail: 'Forma de pago no existe para esta compra' }) : null;
        this.dataCFDI_comprobante_MetodoPago == "" ? this.primeAlerts.add({ severity: 'error', summary: 'SOS-México informa: ', detail: 'Método de pago no existe para esta compra' }) : null;
        this.dataCFDI_comprobante_Moneda == "" ? this.primeAlerts.add({ severity: 'error', summary: 'SOS-México informa: ', detail: 'No hay moneda seleccionada para esta compra' }) : null;
        this.dataCFDI_receptor_UsoCFDI == "" ? this.primeAlerts.add({ severity: 'error', summary: 'SOS-México informa: ', detail: 'Uso de cfdi no existe para esta compra' }) : null;
        !this.documentoCFDISATPdf ? this.primeAlerts.add({ severity: 'error', summary: 'SOS-México informa: ', detail: 'Debe cargar el documento de verificación de comprobante fiscal degital correspondiente a esta compra' }) : null;

        
        this._comprServ.comprasRegistrarDescuentoSolicitud(
          this.descuento_fecha_contab,
          this.dataCFDI_comprobante_obj,
          this.compra_total,
          this.dataCFDIRelacionados_obj,
          this.dataCFDIEmisor_obj,
          this.dataCFDIReceptor_obj,
          this.CFDIRelacionadosListCompras,
          this.dataCFDI_conceptos,
          this.dataCFDI_impuestos_retenidos_lista,
          this.dataCFDI_impuestos_trasladados_lista,
          this.dataCFDIComplemento_obj,
    
          this.documentoCFDIXml,
          this.documentoCFDIPdf,
          this.documentoCFDISATPdf,
          this.vinculacion_observaciones,
          this.anexosDescuentoDocs
        ).subscribe(
          response => {
            let translate_response = this.translate.instant(response.message);
            if (response.status == 'success') {
              this.cargandoSolicitud = '';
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
              this.cargandoSolicitud = 'fail';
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
}
