import { ChangeDetectorRef, Component, OnDestroy, OnInit } from '@angular/core';
import { Subject, Subscription, takeUntil } from 'rxjs';
import { Usuarios } from '../../../../../modelos/Usuarios';
import { CoincidenciaRespuesta, OrdenPagoService } from '../../../../../servicios/ssic/orden-pago.service';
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
    '../../../../../styles/field_header.css',
    '../../../../../styles/switches.css',
    '../../finanzas.css',
    './op-pagos-carga-cfdi.css',
  ]
})
export class OpPagosCargaCFDI implements OnInit, OnDestroy {
  public usuario: Usuarios;
  public identidad: any;
  
  viewFormulario:boolean = true;
  //monedas
  catalogo_monedas_api: any = [];
  prodservCatGeneral: any = [];
  public fcontab_compra_modelo: comprasModeloFContabilizacion;

  //fecha de contabilizacion
  public pago_cfdi_fecha_contabilizacion: string = "";

  //Factura CFDI (XML)
  public documentoCFDIXml: any;
  documentoCFDIXmlName: string = '';
  public cargandoXml:boolean = false;
  public resultXml: string = '';
  //cfdi:Comprobante
  dataCFDI_comprobante_obj: any = {};
  public dataCFDI_comprobante_TipoComprobante: string = '';
  public dataCFDI_comprobante_TipoCambio: string = '1.00';
  public dataCFDI_comprobante_Moneda: string = '';
  public dataCFDI_comprobante_MoneDecimales: number = 2;
  public dataCFDI_comprobante_Total: string = '';

  //dataCFDIRelacionados:any = [];
  dataCFDIRelacionados_obj: any = {};

  //cfdi:Comprobante//cfdi:Emisor
  dataCFDIEmisor_obj: any = {};
  dataEmisor: any = [];
  public dataCFDI_emisor_rfc: string = '';
  public dataCFDI_emisor_token: string = '';

  //cfdi:Comprobante//cfdi:Receptor
  dataCFDIReceptor_obj: any = {};
  public dataCFDI_receptor_Rfc: string = '';
  public dataCFDI_receptor_UsoCFDI: string = '';
  //cfdi:Comprobante//cfdi:Conceptos'
  dataCFDI_conceptos: any = [];
  dataCFDIBuscarConcepto: any = [];
  retencionSeleccionada: any;
  trasladoSeleccionado: string = "";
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
  dataCFDIComplemento_obj: any = {};
  dataCFDIComplemento_pagos_obj: any = {};
  public dataCFDI_complemento_UUID: string = '';
  public dataCFDI_complemento_SelloCFD: string = '';

  //Factura CFDI (PDF)
  public documentoCFDIPdf: any;
  documentoCFDIPdfName: string = '';

  //verificacion de comprobante
  public documentoCFDISATPdf: any;
  documentoCFDISATPdfName: string = '';

  //extras
  public vinculacion_observaciones: string = '';
  public cargandoCFDIPagos: string = '';

  private pagoSubscription!: Subscription;
  private proveedorRegistroSubscription!: Subscription;
  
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

  async cargaXmlPagos(e: any, objeto: any): Promise<void> {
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

  deleteXmlPagos(): void {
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
    this.dataCFDIComplemento_pagos_obj = {};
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

      this.revisa_emisor_proveedor_registrado();

      this.cfdiServ.validaEstadoCFDIPagos(this.dataCFDI_complemento_UUID, this.dataCFDI_emisor_rfc, this.dataCFDI_receptor_Rfc, total).subscribe(
        response => {
          //console.log(response);
          const valida_resp_estado = response.status == 'success' && response.estado == 'Vigente' && this.dataCFDI_comprobante_TipoComprobante == "P";
          if (!valida_resp_estado) {
            this.disparaErrorLocal(objeto,xml_input, 'Faltan datos para validar el CFDI en el SAT.');
            return;
          }

          if (response.encontrado) {
            this.disparaErrorLocal(objeto,xml_input, 'El documento CFDI ya se encuentra vinculado a otros procesos de pagos');
            return;
          }

          this.procesaCuerpoCFDI(xmlNode, childNodes);
          this.validator.correctoInputRow(xml_input);
          this.abrirPaginaSAT();
          this.primeAlerts.add({ severity: 'success', summary: this.translate.instant('sos_mexico_informa'), detail: this.translate.instant('cfdi_is_valid') });
          this.resultXml = 'validoXml';
        },
        error => {
          //console.log(error);
        }
      );
    } catch (error: any) {
      this.disparaErrorLocal(objeto,xml_input, error.message || 'Error crítico al procesar el CFDI.');
    }
  }

  revisa_emisor_proveedor_registrado() {
    this._provServ.verificaExistProveedorByRFC(this.dataCFDI_emisor_rfc).subscribe(
      response => {
        let translate_response = this.translate.instant(response.message);
        if (response.status == "success") {
          this.primeAlerts.add({ severity: 'success', summary: this.translate.instant('sos_mexico_informa'), detail: translate_response });
          this.dataCFDI_emisor_token = response.token;
          this.descarga_info_proveedor(response.token);
        }
        if (response.status == "error") {
          this.primeAlerts.add({ severity: 'error', summary: this.translate.instant('sos_mexico_informa'), detail: translate_response });
        }
      },
      error => {
        //console.log(error);
      }
    )
  }

  descarga_info_proveedor(token_cat_proveedores: any) {
    this.dataEmisor = [];
    this._provServ.verDetalleProveedor(token_cat_proveedores).subscribe(
      response => {
        if (response.status == 'success') {
          //console.log(response);
          this.dataEmisor = response.proveedor;
        }
      },
      error => {
        //console.log(error);
      }
    )
  }

  procesaCuerpoCFDI(xmlNode: any, childNodes: any) {
    this.fcontab_compra_modelo.fecha_contabilizacion = xmlNode.getAttribute('Fecha') ? xmlNode.getAttribute('Fecha')?.split('T')[0] ?? '' : '';
    this.pago_cfdi_fecha_contabilizacion = xmlNode.getAttribute('Fecha') ? xmlNode.getAttribute('Fecha')?.split('T')[0] ?? '' : '';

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
      confirmacion: xmlNode.getAttribute('Confirmacion') || '---',
      tipo_de_comprobante: xmlNode.getAttribute('TipoDeComprobante') || '---',
      metodo_de_pago: xmlNode.getAttribute('MetodoPago') || '---',
      lugar_de_expedicion: xmlNode.getAttribute('LugarExpedicion') || '---',
      no_de_certificado: xmlNode.getAttribute('NoCertificado') || '---',
      sello: xmlNode.getAttribute('Sello') || '---',
      certificado: xmlNode.getAttribute('Certificado') || '---'
    };

    this.dataCFDI_comprobante_TipoCambio = xmlNode.getAttribute('TipoCambio') ? xmlNode.getAttribute('TipoCambio') : '1.00';
    this.dataCFDI_comprobante_Moneda = xmlNode.getAttribute('Moneda');
    const moneda_CFDI = this.catalogo_monedas_api.find((row: any) => row.code === this.dataCFDI_comprobante_Moneda);
    this.dataCFDI_comprobante_MoneDecimales = moneda_CFDI.decimales;
    //console.log("dataCFDI_comprobante_MoneDecimales " + this.dataCFDI_comprobante_MoneDecimales);
    //console.log(this.dataCFDI_comprobante_obj);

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
        retenciones: list_retenciones,
        expandedRowsRetenciones: expandRowsRetenciones,
        //traslados
        traslados: list_traslados,
        expandedRowsTraslados: expandRowsTraslados,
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
    this.obtenComplementos(nodo_complemento);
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

  obtenComplementos(nodo_complemento:any) {
    nodo_complemento.forEach((child: any) => {
      const raiz_complemento: any = child.children();
      //console.log(raiz_complemento)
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

      const nodo_pagos = raiz_complemento.getNodesByName("pago20:Pagos");//dataCFDIComplemento_pagos_obj
      nodo_pagos.forEach((nPag:any) => {
        let list_totales: any = [];
        let data_pago: any = [];
        const raiz_pagos: any = nPag.children();

        const nodo_totales = raiz_pagos.getNodesByName("pago20:Totales");
        nodo_totales.forEach((pag_total:any) => {
          list_totales.push({
            TotalRetencionesIVA: pag_total.getAttribute("TotalRetencionesIVA") || "",
            TotalRetencionesISR: pag_total.getAttribute("TotalRetencionesISR") || "",
            TotalRetencionesIEPS: pag_total.getAttribute("TotalRetencionesIEPS") || "",
            TotalTrasladosBaseIVA16: pag_total.getAttribute("TotalTrasladosBaseIVA16") || "",
            TotalTrasladosImpuestoIVA16: pag_total.getAttribute("TotalTrasladosImpuestoIVA16") || "",
            TotalTrasladosBaseIVA8: pag_total.getAttribute("TotalTrasladosBaseIVA8") || "",
            TotalTrasladosImpuestoIVA8: pag_total.getAttribute("TotalTrasladosImpuestoIVA8") || "",
            TotalTrasladosBaseIVA0: pag_total.getAttribute("TotalTrasladosBaseIVA0") || "",
            TotalTrasladosImpuestoIVA0: pag_total.getAttribute("TotalTrasladosImpuestoIVA0") || "",
            TotalTrasladosBaseIVAExento: pag_total.getAttribute("TotalTrasladosBaseIVAExento") || "",
            MontoTotalPagos: pag_total.getAttribute("MontoTotalPagos") || "",
          });
        });

        const nodo_pago = raiz_pagos.getNodesByName("pago20:Pago");
        nodo_pago.forEach((main_pago:any) => {//row_pago
          const pago_hijos: any = main_pago.children();
          let docto_relacionado: any = [];

          const nodo_docto_relnado = pago_hijos.getNodesByName("pago20:DoctoRelacionado");
          nodo_docto_relnado.forEach((doc_rel:any) => {
            const docto_hijos: any = doc_rel.children();
            let drListRetenciones: any = []; 
            let drListTraslados: any = []; 

            const nodo_dr_impuestos = docto_hijos.getNodesByName("pago20:ImpuestosDR");
            nodo_dr_impuestos.forEach((doc_imp:any) => {
              const docto_impuestos: any = doc_imp.children();
              const nodo_dr_retenciones = docto_impuestos.getNodesByName("pago20:RetencionesDR");
              nodo_dr_retenciones.forEach((doc_reten:any) => {
                const docto_retencion: any = doc_reten.children();
                const nodo_retencion_row = docto_retencion.getNodesByName("pago20:RetencionDR");
                nodo_retencion_row.forEach((reten_row:any) => {
                  drListRetenciones.push({
                    BaseDR: reten_row.getAttribute("BaseDR") || "", 
                    ImpuestoDR: reten_row.getAttribute("ImpuestoDR") || "", 
                    TipoFactorDR: reten_row.getAttribute("TipoFactorDR") || "", 
                    TasaOCuotaDR: reten_row.getAttribute("TasaOCuotaDR") || "", 
                    ImporteDR: reten_row.getAttribute("ImporteDR") || "",
                  });
                  
                });
              });
              
              const nodo_dr_traslados = docto_impuestos.getNodesByName("pago20:TrasladosDR");
              nodo_dr_traslados.forEach((doc_tras:any) => {
                const docto_traslado: any = doc_tras.children();
                const nodo_traslado_row = docto_traslado.getNodesByName("pago20:TrasladoDR");
                nodo_traslado_row.forEach((tras_row:any) => {
                  drListTraslados.push({
                    BaseDR: tras_row.getAttribute("BaseDR") || "", 
                    ImpuestoDR: tras_row.getAttribute("ImpuestoDR") || "", 
                    TipoFactorDR: tras_row.getAttribute("TipoFactorDR") || "", 
                    TasaOCuotaDR: tras_row.getAttribute("TasaOCuotaDR") || "", 
                    ImporteDR: tras_row.getAttribute("ImporteDR") || "",
                  });
                  
                });
              });
            });

            docto_relacionado.push({
              IdDocumento: doc_rel.getAttribute("IdDocumento") || "", 
              Serie: doc_rel.getAttribute("Serie") || "", 
              Folio: doc_rel.getAttribute("Folio") || "", 
              MonedaDR: doc_rel.getAttribute("MonedaDR") || "", 
              EquivalenciaDR: doc_rel.getAttribute("EquivalenciaDR") || "", 
              NumParcialidad: doc_rel.getAttribute("NumParcialidad") || "", 
              ImpSaldoAnt: doc_rel.getAttribute("ImpSaldoAnt") || "", 
              ImpPagado: doc_rel.getAttribute("ImpPagado") || "", 
              ImpSaldoInsoluto: doc_rel.getAttribute("ImpSaldoInsoluto") || "", 
              ObjetoImpDR: doc_rel.getAttribute("ObjetoImpDR") || "",
              RetencionesModalDR: false,
              RetencionesDR: drListRetenciones,
              TrasladosModalDR: false,
              TrasladosDR: drListTraslados,
            });
          });

          let impuestos_p: any = [];
          const nodo_ImpuestosP = pago_hijos.getNodesByName("pago20:ImpuestosP");
          nodo_ImpuestosP.forEach((imp_p:any) => {
            const p_imp_hijos: any = imp_p.children();
            const nodo_retencionesp = p_imp_hijos.getNodesByName("pago20:RetencionesP");
            nodo_retencionesp.forEach((pimp_reten:any) => {
              const imp_p_reten_hijos: any = pimp_reten.children();
              const nodo_p_retencion_row = imp_p_reten_hijos.getNodesByName("pago20:RetencionP");
              nodo_p_retencion_row.forEach((p_reten_row:any) => {
                impuestos_p.push({
                  Concepto: "Retención",
                  ImpuestoP: p_reten_row.getAttribute("ImpuestoP") || "",
                  ImporteP: p_reten_row.getAttribute("ImporteP") || "",
                });
              });
            });

            const nodo_trasladosp = p_imp_hijos.getNodesByName("pago20:TrasladosP");
            nodo_trasladosp.forEach((pimp_tras:any) => {
              const imp_p_tras_hijos: any = pimp_tras.children();
              const nodo_p_traslado_row = imp_p_tras_hijos.getNodesByName("pago20:TrasladoP");
              nodo_p_traslado_row.forEach((p_tras_row:any) => {
                impuestos_p.push({
                  Concepto: "Traslado",
                  BaseP: p_tras_row.getAttribute("BaseP") || "", 
                  ImpuestoP: p_tras_row.getAttribute("ImpuestoP") || "", 
                  TipoFactorP: p_tras_row.getAttribute("TipoFactorP") || "", 
                  TasaOCuotaP: p_tras_row.getAttribute("TasaOCuotaP") || "", 
                  ImporteP: p_tras_row.getAttribute("ImporteP") || "",
                });
              });
            });
          });

          data_pago.push({
            FechaPago: main_pago.getAttribute("FechaPago") || "",
            FormaDePagoP: main_pago.getAttribute("FormaDePagoP") || "",
            MonedaP: main_pago.getAttribute("MonedaP") || "",
            TipoCambioP: main_pago.getAttribute("TipoCambioP") || "",
            Monto: main_pago.getAttribute("Monto") || "",
            NumOperacion: main_pago.getAttribute("NumOperacion") || "",
            RfcEmisorCtaOrd: main_pago.getAttribute("RfcEmisorCtaOrd") || "",
            NomBancoOrdExt: main_pago.getAttribute("NomBancoOrdExt") || "",
            CtaOrdenante: main_pago.getAttribute("CtaOrdenante") || "",
            RfcEmisorCtaBen: main_pago.getAttribute("RfcEmisorCtaBen") || "",
            CtaBeneficiario: main_pago.getAttribute("CtaBeneficiario") || "",
            TipoCadPago: main_pago.getAttribute("TipoCadPago") || "",
            CertPago: main_pago.getAttribute("CertPago") || "",
            CadPago: main_pago.getAttribute("CadPago") || "",
            SelloPago: main_pago.getAttribute("SelloPago") || "",
            ImpuestosP:impuestos_p,
            DoctoRelacionado: docto_relacionado
          });
        });

        this.dataCFDIComplemento_pagos_obj = {
          Version: nPag.getAttribute("Version") || '---',
          Totales: list_totales,
          Pago: data_pago
        }
      });
    });

    // Invocación garantizada una vez que la estructura completa de Pagos ya fue parseada
    this.conciliarDocumentosRelacionados();
  }

  abrirPaginaSAT() {
    const total = parseFloat(this.dataCFDI_comprobante_Total).toFixed(6);
    const urlSAT = `https://verificacfdi.facturaelectronica.sat.gob.mx/default.aspx?id=${this.dataCFDI_complemento_UUID}&re=${this.dataCFDI_emisor_rfc}&rr=${this.dataCFDI_receptor_Rfc}&tt=${total}&fe=${this.dataCFDI_complemento_SelloCFD.slice(-8)}`;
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

  async conciliarDocumentosRelacionados(): Promise<void> {
    // Extraer el RFC del Emisor que emite la factura del pago
    const rfcEmisor = this.dataCFDIEmisor_obj?.rfc_del_emisor;
    const rfcReceptor = this.dataCFDIReceptor_obj?.rfc_del_receptor;

    // Extraer los DoctoRelacionado parseados
    const doctosParaConciliar: any[] = [];

    if (this.dataCFDIComplemento_pagos_obj?.Pago) {
      
      const pagos = Array.isArray(this.dataCFDIComplemento_pagos_obj.Pago) 
       ? this.dataCFDIComplemento_pagos_obj.Pago 
       : [this.dataCFDIComplemento_pagos_obj.Pago];

      pagos.forEach((pago: any) => {
        if (pago.DoctoRelacionado) {
          
          const doctos = Array.isArray(pago.DoctoRelacionado) 
            ? pago.DoctoRelacionado 
            : [pago.DoctoRelacionado];

          doctos.forEach((doc: any) => {
            doctosParaConciliar.push({
              id_documento: doc.IdDocumento,             // UUID amparado
              serie: doc.Serie || null,                  // Serie fiscal (opcional pero ayuda a validar)
              folio: doc.Folio || null,                  // Folio fiscal (opcional)
              moneda: doc.MonedaDR,                      // Divisa del documento amparado
              equivalencia_dr: doc.EquivalenciaDR,       // Divisa del documento amparado
              num_parcialidad: doc.NumParcialidad,       // Parcialidad que se paga
              imp_saldo_ant: doc.ImpSaldoAnt,            // Saldo anterior según SAT
              imp_pagado: doc.ImpPagado,                 // Importe abonado
              imp_saldo_insoluto: doc.ImpSaldoInsoluto,  // Saldo remanente
              objeto_imp_dr: doc.ObjetoImpDR             // Saldo remanente
            });
          });
        }
      });
    }

    if (doctosParaConciliar.length === 0) return;

    const payload = {
      rfc_emisor: rfcEmisor,
      rfc_receptor: rfcReceptor,
      documentos: doctosParaConciliar
    };

    // Enviar a Laravel
    //const res: any = await this.ordenPago.buscarYConciliarDoctos(payload).toPromise();
    const res: any = await this.ordenPago.buscarYConciliarDoctos(rfcEmisor,rfcReceptor,doctosParaConciliar).toPromise();
    //console.log(res);

    if (res && res.coincidencias) {
      // Asignar los resultados de la BD a la estructura que consume la tabla PrimeNG
      this.asociarCoincidenciasATabla(res.coincidencias);
    }
  }
  
  asociarCoincidenciasATabla(coincidencias: CoincidenciaRespuesta[]): void {
    var xml_input = document.getElementById("fact_xml_pago_input");
    var pdf_input = document.getElementById("fact_pdf_pago_input");
    var sat_pdf_input = document.getElementById("fact_sat_pdf_pago_input");

    if (!coincidencias || coincidencias.length === 0) return;
  
    // 1. Crear un Mapa indexado por IdDocumento (UUID) para búsquedas directas
    const mapaCoincidencias = new Map<string, CoincidenciaRespuesta>(
      coincidencias.map(item => [item.id_documento, item])
    );
  
    // 2. Recorrer la estructura existente de tu XML parseado
    if (this.dataCFDIComplemento_pagos_obj?.Pago) {
      this.dataCFDIComplemento_pagos_obj.Pago.forEach((pago: any) => {
        if (pago.DoctoRelacionado && Array.isArray(pago.DoctoRelacionado)) {
          pago.DoctoRelacionado.forEach((docto: any) => {
            
            // Buscar si este IdDocumento tuvo match en la consulta de Laravel
            const match = mapaCoincidencias.get(docto.IdDocumento);
  
            if (!match) {
              docto.conciliado = false;
              docto.infoSistema = {
                encontrado: false,
                estatus: 'no_encontrado',
                mensaje: 'No se encontró el documento en el sistema.'
              };
              return;
            } 

            const pagos = match.pagos_vinculados || [];
            if (!pagos || pagos.length === 0) {
              this.validator.errorInputRow(xml_input);
              this.validator.errorInputRow(pdf_input);
              this.validator.errorInputRow(sat_pdf_input);
              this.primeAlerts.add({ severity: 'error', summary: this.translate.instant('sos_mexico_informa'), detail: this.translate.instant('err_no_payments_to_link') });
              return;
            }
            docto.pagoSeleccionado = pagos.length === 1 ? pagos[0].pago_id : null;
            docto.conciliado = pagos.length === 1;
            
            docto.infoSistema = {
              encontrado: true,
              estatus: match.estatus,
              mensaje: match.mensaje,
              saldo_coincide: match.saldo_coincide,
              pagos_vinculados: pagos
            };
          });
        }
      });
    }
  }

  escanPdfPagos(e: any, objeto: any): void {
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

  keyupObservacionVinculacion(event: any) {
    const validacion = event.value != "" && this.validator.filtroAlfaNumerico(event.value) && event.value.length >= 4;
    this.vinculacion_observaciones = validacion ? event.value : "";
    validacion ? this.validator.correctoInputRow(event) : this.validator.errorInputRow(event);
  }

  get habilitaBtnRegistro(): Boolean {
    const valida_cont_date = this.pago_cfdi_fecha_contabilizacion != "";
    const valida_observaciones = this.vinculacion_observaciones != '' && this.validator.filtroAlfaNumerico(this.vinculacion_observaciones) && this.vinculacion_observaciones.length >= 4;
    let valida_pagos_seleccionados = false;
    
    if (this.dataCFDIComplemento_pagos_obj?.Pago && Array.isArray(this.dataCFDIComplemento_pagos_obj.Pago)) {
      // Recorremos todos los nodos de Pago y sus DoctoRelacionado
      valida_pagos_seleccionados = this.dataCFDIComplemento_pagos_obj.Pago.every((pago: any) => {
        // Si no tiene DoctoRelacionado o está vacío, asumimos true para no bloquear
        if (!pago.DoctoRelacionado || !Array.isArray(pago.DoctoRelacionado) || pago.DoctoRelacionado.length === 0) {
          return true;
        }
        
        // Verificamos que absolutamente TODOS los documentos tengan un pagoSeleccionado válido
        return pago.DoctoRelacionado.every((docto: any) => 
          docto.pagoSeleccionado !== null && 
          docto.pagoSeleccionado !== undefined && 
          docto.pagoSeleccionado !== ''
        );
      });
    }

    const validacion = this.documentoCFDIXml && this.documentoCFDIPdf && this.documentoCFDISATPdf && this.dataCFDI_emisor_token != '' && valida_cont_date && valida_observaciones && valida_pagos_seleccionados;
    return validacion;
  }

  validateRegistraCompraCFDI(form:{reset:() => void;}) {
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
        this.cargandoCFDIPagos = 'cargando';
        const valida_cont_date = this.pago_cfdi_fecha_contabilizacion != "";
        const valida_observaciones = this.vinculacion_observaciones != '' && this.validator.filtroAlfaNumerico(this.vinculacion_observaciones) && this.vinculacion_observaciones.length >= 4;
        const validacion = this.documentoCFDIXml && this.dataCFDI_emisor_token != '' && this.documentoCFDIPdf && this.documentoCFDISATPdf && valida_cont_date && valida_observaciones;
        
        if (validacion) {
          const validaFacturas = this.documentoCFDIXml && this.documentoCFDIPdf && this.documentoCFDISATPdf;
          validateXmlCompras = validaFacturas && this.dataCFDI_comprobante_Moneda != '' && this.dataCFDI_receptor_UsoCFDI != '' ? 'true' : 'false';
          this.dataCFDI_conceptos.forEach((con_xml:any) => {
            con_xml.temp_activo_diferido_foliado = [];
          });
          //? this.registrarCompraCFDI() : 
          if (validateXmlCompras == 'true') {
            this.registrarCargaCFDIPago(form);
          } else {
            this.cargandoCFDIPagos = 'fail';
          }

          !this.documentoCFDIXml ? this.primeAlerts.add({ severity: 'error', summary: this.translate.instant('sos_mexico_informa'), detail: this.translate.instant('err_loading_xml_invoice') }) : null;
          this.dataCFDI_comprobante_Moneda == "" ? this.primeAlerts.add({ severity: 'error', summary: this.translate.instant('sos_mexico_informa'), detail: this.translate.instant('err_no_currency_selected') }) : null;
          this.dataCFDI_receptor_UsoCFDI == "" ? this.primeAlerts.add({ severity: 'error', summary: this.translate.instant('sos_mexico_informa'), detail: this.translate.instant('err_cfdi_use_not_exists') }) : null;
          !this.documentoCFDIPdf ? this.primeAlerts.add({ severity: 'error', summary: this.translate.instant('sos_mexico_informa'), detail: this.translate.instant('err_must_upload_digital_fiscal_proof_verification') }) : null;
        } else {
          this.dataCFDI_emisor_token == "" ? this.primeAlerts.add({ severity: 'error', summary: this.translate.instant('sos_mexico_informa'), detail: this.translate.instant('err_must_select_supplier_for_purchase') }) : null;
          this.dataCFDI_conceptos.length == 0 ? this.primeAlerts.add({ severity: 'error', summary: this.translate.instant('sos_mexico_informa'), detail: this.translate.instant('err_must_select_items_or_services_for_purchase') }) : null;
        }
      }
    })
  }
  
  registrarCargaCFDIPago(form:any) {
    this.ordenPago.registraCargaCFDIPagos(
      this.pago_cfdi_fecha_contabilizacion,
      this.dataCFDI_comprobante_obj,
      this.dataCFDIRelacionados_obj,
      this.dataCFDIEmisor_obj,
      this.dataCFDI_emisor_token,
      this.dataCFDIReceptor_obj,
      this.dataCFDI_conceptos,
      this.dataCFDI_impuestos_retenidos_lista,
      this.dataCFDI_impuestos_trasladados_lista,
      this.dataCFDIComplemento_obj,
      this.dataCFDIComplemento_pagos_obj,
      this.documentoCFDIXml,
      this.documentoCFDIPdf,
      this.documentoCFDISATPdf,
      this.vinculacion_observaciones
    ).subscribe(
      response => {
        this.viewFormulario = false;
        let translate_response = this.translate.instant(response.message);
        if (response.status == 'success') {
          this.cargandoCFDIPagos = '';
          Swal.fire({
            position: 'center',
            icon: 'success',
            title: translate_response,
            showConfirmButton: false,
            timer: 3000
          });
          form.reset();
          this.viewFormulario = true;
          //this.limpia_sigue_registrando();
        }
        if (response.status == 'error') {
          this.cargandoCFDIPagos = 'fail';
          //console.log(translate_response);
          Swal.fire({
            position: 'top-end',
            icon: 'warning',
            title: translate_response,
            showConfirmButton: false,
            timer: 3000
          })
        }
      },
      error => {
        //console.log(error);
      }
    );
  }

  ngOnDestroy(): void {
    this.destruir$.next();
    this.destruir$.complete();
  }
}
