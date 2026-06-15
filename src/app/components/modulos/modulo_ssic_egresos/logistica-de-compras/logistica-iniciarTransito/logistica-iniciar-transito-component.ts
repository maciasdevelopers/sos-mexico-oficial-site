import { ChangeDetectorRef, Component, Input, OnDestroy, OnInit } from '@angular/core';
import { ValidatorServService } from '../../../../../servicios/validator-serv.service';
import { ComprasServService } from '../../../../../servicios/ssic/compras-serv.service';
import { LogisticaService } from '../../../../../servicios/ssic/logistica-service';
import { TranslateService } from '@ngx-translate/core';
import { ComunicacionInternaService } from '../../../../../servicios/comunicacion-interna.service';
import { DescargaExcel } from '../../../../../servicios/descarga-excel';
import { logisticaCompraModelo } from '../../../../../modelos/logistica/logisticaCompraModelo';
import Swal from 'sweetalert2';
import { NgxFileDropEntry, FileSystemFileEntry } from 'ngx-file-drop';
import { ConnectableObservable, Subscription } from 'rxjs';
import { MessageService } from 'primeng/api';
import { FormArray, FormBuilder, FormGroup, Validators } from '@angular/forms';
import { CountryISO } from 'ngx-material-intl-tel-input';
import { nodeFromXmlElement } from '@nodecfdi/cfdi-core';
import { CFDIService } from '../../../../../servicios/xml/cfdi.service';
import { MonedasService } from '../../../../../servicios/monedas.service';
import numeral from 'numeral';

interface Hito {
  clave: string;
  valor: string;
}

@Component({
  selector: 'logistica_compras_iniciar_transito_component',
  standalone: false,
  templateUrl: './logistica-iniciar-transito-component.html',
  styleUrls: [
    '../../../../../styles/listas_ps.css',
    '../../../../../styles/datatable.css',
    '../../../../../styles/dropdown.css',
    '../../../../../styles/tabs.css',
    '../../../../../styles/input_group.css',
    '../../../../../styles/file_input.css',
    '../../../../../styles/buttons.css',
    '../../../../../styles/modals.css',
    '../../../../../styles/cabecera.css',
    '../../../../../styles/cards.css',
    '../../../../../styles/clientes.css',
    '../../../../../styles/collapsible.css',
    '../../../../../styles/row.css',
    '../../../../../styles/encabezados.css',
    '../../../../../styles/buscador.css',
    '../../../../../styles/radioButtons.css',
    '../../../../../styles/paginador.css',
    '../../../../../styles/landing.css',
    '../../../../../styles/colores.css',
    '../../../../../styles/div_explain.css',
    '../../../../../styles/explain.css',
    '../../../../../styles/switches.css',
    '../../../../../styles/navegador.css',
    '../../egresos.css',
    './logistica-iniciar-transito-component.css'
  ]
})
export class LogisticaIniciarTransitoComponent implements OnInit, OnDestroy{
  listaCFDICartaPorteUUID: any = [];
  //monedas
  catalogo_monedas_api: any = [];
  // Variables de control de la vista (similares a tu entorno actual)
  public view_form_inicio_logistica: boolean = true;
  public esSalidaInicial: boolean = true;
  //Subscription
  private subs: Subscription = new Subscription();
  //modelo de datos
  public logisticBuyModel:logisticaCompraModelo;
  //compras
  detalleCompra: any = [];
  listado_original_articulos: any = [];
  listado_articulos_procesos: any = [];
  unidadesAnterioresReferencia: any = [];
  public compra_fecha_tentativa_salida:string = '';
  //direcciones
  public direccionDestinoMisAlmacenes: string = '';
  // Formulario Maestro
  // Catálogo estandarizado de hitos estilo Marketplace
  public listaEtapasTraslado: Hito[] = [
    { clave: 'recolectado', valor: '📦 EN TRÁNSITO (Salida inicial del proveedor)' },
    { clave: 'entransito', valor: '🚚 🚢 ✈️ EN TRÁNSITO (Ruta intermedia)' },
    { clave: 'entregado',   valor: '🏁 ENTREGADO (Arribo final a almacén)' }

    //{ clave: 'recolectado', valor: '📦 RECOLECTADO (Salida inicial del proveedor)' },
    //{ clave: 'entransito', valor: '🚚 EN TRÁNSITO (Ruta intermedia)' },
    //{ clave: 'transbordo',  valor: '✈️ TRANSBORDO (Cambio de medio/unidad)' },
    //{ clave: 'entregado',   valor: '🏁 ENTREGADO (Arribo final a almacén)' }
  ];
  // Variables de control de la vista (similares a tu entorno actual)
  public listaTipoTransporte: any = [
    { clave: 'terrestre', valor: 'Terrestre (Camión/Tráiler)' },
    { clave: 'maritimo', valor: 'Marítimo (Buque/Contenedor)' },
    { clave: 'aereo', valor: 'Aéreo (Avión)' }
  ];
  // llaves del GS1
  public code_gs1_llaves_tipos: any = [
    { clave: 'GTIN-12', valor: 'UPC (GTIN-12)' },
    { clave: 'GTIN-13', valor: 'EAN (GTIN-13)' },
    { clave: 'GTIN-14', valor: 'Caja (GTIN-14)' },
    { clave: 'GIAI', valor: 'Activo Fijo (GIAI)' }
  ];

  CountryISO = CountryISO.Mexico;
  preferredCountries: CountryISO[] = [CountryISO.Mexico, CountryISO.UnitedStates];
  phoneForm: { [key: number]: FormGroup } = {};

  listaTransportes: any = [{ 
    tipo_transporte: 'terrestre',
    operador_nombre: '',
    operador_telefono: '',
    identificador_principal: '', // Placas / Contenedor / Guía
    identificador_secundario: '',                        // Remolque / Booking / Vuelo
    permiso_autorizacion: '',
    direccion_origen: '',
    direccion_destino_especifica: this.direccionDestinoMisAlmacenes,
    //data para xml
    cfdi_xml_url: [null],
      resultXml: '',
      //cfdi_registrado
      
      //cfdi_comprobante_registrado_token
      //cfdi_comprobante_registrado_tipo
      //cfdi_comprobante_registrado_uuid
      //cfdi_comprobante_registrado_carta_porte_id_ccp
      //token_compras
      //folio_compra

      //cfdi:Comprobante
      dataCFDI_comprobante_obj: {},
      dataCFDI_comprobante_TipoComprobante: '',
      dataCFDI_comprobante_TipoCambio: '1.00',
      dataCFDI_comprobante_Moneda: '',
      dataCFDI_comprobante_MoneDecimales: 2,
      dataCFDI_comprobante_Total: '',
      dataCFDI_comprobante_formaPago: '',
      dataCFDI_comprobante_MetodoPago: '',
      //dataCFDIRelacionados:any = [];
      dataCFDIRelacionados_obj: {},
      //cfdi:Comprobante//cfdi:Emisor
      dataCFDIEmisor_obj: {},
      dataCFDI_emisor_Rfc: '',
      //dataCFDI_emisor_token: '',
      //dataCFDI_emisor_Rfc_registrado: false,
      //dataCFDI_emisor_new_registro: false,
      //cfdi:Comprobante//cfdi:Receptor
      dataCFDIReceptor_obj: {},
      dataCFDI_receptor_Rfc: '',
      dataCFDI_receptor_UsoCFDI: '',
      //cfdi:Comprobante//cfdi:Conceptos'
      dataCFDI_conceptos: [],
      compra_subtotal: '0.00',
      compra_descuento: '0.00',
      compra_retenciones: '0.00',
      compra_traslados: '0.00',
      compra_total: '0.00',
      //impuestos //cfdi:Comprobante/cfdi:Impuestos
      dataCFDI_impuestos_retenidos_total: 0,
      dataCFDI_impuestos_retenidos_lista: [],
      dataCFDI_concepto_retenciones: null,
      dataCFDI_impuestos_trasladados_total: 0,
      dataCFDI_impuestos_trasladados_lista: [],
      dataCFDI_concepto_traslados: null,
      //cfdi:Comprobante//cfdi:Complemento//t:TimbreFiscalDigital
      //dataCFDIComplemento:any = [];
      dataCFDIComplemento_obj: {},
      dataCFDIComplemento_carta_porte_obj: {},
      dataCFDI_complemento_UUID: '',
      dataCFDI_complemento_SelloCFD: '',
      dataCFDI_complemento_id_ccp: '',
    //data para pdf
    cfdi_pdf_url: [null],
    articulos: [],
    articulos_seleccionados: []  
  }];
  //Factura CFDI (XML)
  //public imagenEvidenciaXml: any;
  //public resultXml: string = '';
  ////Factura CFDI (PDF)
  //public imagenEvidenciaPdf: any;
  dataCFDIBuscarConcepto: any = [];
  public anexosTransitoFiles: NgxFileDropEntry[] = [];
  public anexosTransitoDocs: any[] = [];
  public anexosTransitoNames: any = [];

  constructor(
    private logisticaService: LogisticaService,
    private validator: ValidatorServService,
    private _comprServ: ComprasServService,
    private translate: TranslateService,
    private relInterna: ComunicacionInternaService,
    private servXlsx: DescargaExcel,
    private cd: ChangeDetectorRef,
    private primeAlerts: MessageService,
    private _monedasServ: MonedasService,
    private cfdiServ: CFDIService,
    private fb: FormBuilder
  ) {
    this.translate.setDefaultLang('en');
    this.phoneForm[0] = this.fb.group({
      telefono: ['', [Validators.required]]
    });
    //this.logisticBuyModel = new logisticaCompraModelo('','','','','','','','','','','','','','','','','','','','','');
    this.logisticBuyModel = new logisticaCompraModelo('','','','','',this.listaTransportes);
  }

  @Input() set tokenCompra(value: string) {
    if (value) {
      this.logisticBuyModel.compra_relacionada_token = value;
      this.monedasCatalogoApi();
      this.verfInfoCompra();
      this.logisticaCompraCartasPorte();
    }
  }

  ngOnInit(): void {
    // Al arrancar, inicializamos el formulario con el primer camión obligatorio
    //this.anadirTransporte();
    this.dataCFDIBuscarConcepto = ['num_lista', 'NoIdentificacion', 'ObjetoImp', 'ClaveProdServ', 'Cantidad', 'ClaveUnidad', 'Unidad', 'Descripcion', 'ValorUnitario', 'Descuento',
      'Importe', 'TotalRetenciones', 'TotalTraslados', 'Subtotal', 'Impuestos', 'retenciones', 'expandedRowsRetenciones',
      'traslados', 'expandedRowsTraslados', 'traslados_llenados', 'articulo_homologado_iva',
      'articulo_homologado_registro_tipo', 'articulo_homologado_token', 'articulo_homologado_view',
      'articulo_homologado_nombre', 'articulo_homologado_logotipo', 'articulo_homologado_clasificacion', 'articulo_homologado_identificador', 'articulo_homologado_serie_bool',
      'articulo_homologado_serie_view', 'articulo_homologado_serie_token', 'articulo_homologado_serie_numero', 'articulo_homologado_lote_bool', 'articulo_homologado_lote_view',
      'articulo_homologado_lote_token', 'articulo_homologado_lote_numero', 'articulo_homologado_pedimento_bool', 'articulo_homologado_pedimento_view', 'articulo_homologado_pedimento_token',
      'articulo_homologado_pedimento_numero', 'articulo_homologado_view_uso', 'articulo_homologado_uso', 'articulo_homologado_efecto_fiscal', 'articulo_homologado_view_activos',
      'articulo_homologado_activoFijo', 'articulo_homologado_activoIntangible', 'articulo_homologado_prorratea', 'articulo_homologado_gastos_rel', 'articulo_homologado_periodicidad_view',
      'articulo_homologado_periodicidadPc', 'articulo_homologado_iteracionPc', 'articulo_homologado_periodoDetIndPc', 'articulo_homologado_fechaFinPc', 'articulo_homologado_tipoImporteVi',
      'articulo_homologado_monedaVi', 'articulo_homologado_monedaDecimalesVi', 'articulo_homologado_importeMinVi', 'articulo_homologado_importeMaxVi', 'articulo_homologado_periodicidad_reg', 'activa_desglose'];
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

  logisticaCompraCartasPorte() {
    this.logisticaService.logisticaCompraCartasPorte().subscribe(
      response => {
        if (response.status == 'success') {
          this.listaCFDICartaPorteUUID = response.monedas;
          console.log(this.listaCFDICartaPorteUUID);
        }
      }
    )
  }

  verfInfoCompra() {
    this.subs.add(
      this.logisticaService.logisticaCompraDesglosePartidas(this.logisticBuyModel.compra_relacionada_token).subscribe(response => {
        if (response.status === 'success') {
          this.detalleCompra = response.compra;
          this.listado_original_articulos = [];
          this.listado_articulos_procesos = [];
          this.unidadesAnterioresReferencia = [];
          response.compra.forEach((buy: any) => {
            this.compra_fecha_tentativa_salida = buy.fecha_tentativa_salida;
            this.direccionDestinoMisAlmacenes = buy.recepcion_estab_direccion;
            this.listado_original_articulos = buy.compra_partidas;
            this.listado_articulos_procesos = buy.compra_partidas;

            if (this.logisticBuyModel.transportes && this.logisticBuyModel.transportes[0]) {
              this.logisticBuyModel.transportes[0].articulos = JSON.parse(JSON.stringify(this.listado_original_articulos));

              // Opcional: Si quieres que al arrancar inicien vacíos los campos SKU y GS1 de la unidad 1:
              this.logisticBuyModel.transportes[0].articulos.forEach((art: any) => {
                art.new_sku = '';
                art.new_tipo_llave_gs1 = '';
                art.new_codigo_gs1 = '';
              });
            }
          });
          this.cd.detectChanges();
        }
      })
    );
  }

  public onHitoChange(etapa_seleccionada: string): void {
    var etapa_del_traslado = document.getElementById("etapa_del_traslado");
    let option = this.listaEtapasTraslado.find((row: any) => row.clave === etapa_seleccionada);
    const validacion = etapa_seleccionada != "" && this.validator.filtroAlfaNumerico(etapa_seleccionada) && typeof option !== 'undefined';
    this.logisticBuyModel.estado_alcanzado = validacion ? option.clave : '';
    validacion ? this.validator.correctoSelectBrowser(etapa_del_traslado) : this.validator.errorSelectBrowser(etapa_del_traslado);

    this.esSalidaInicial = (etapa_seleccionada === 'recolectado');
    
    // Lógica inteligente: Si no es el hito inicial, consultamos al backend de Laravel
    // para traer el destino anterior inmediato y setearlo como nuevo origen automático
    if (!this.esSalidaInicial) {
      this.unidadesAnterioresReferencia = [];
      this.logisticaService.logisticaCompraObtenUltimoParadero(this.logisticBuyModel.compra_relacionada_token).subscribe({
        next: (res: any) => {
          if (res && res.status === 'success' && res.data) {

            // GUARDAMOS LA SÁBANA DE DATOS PARA CONSULTA, NO PARA FORZAR EL FORMULARIO
            this.unidadesAnterioresReferencia = res.data.unidades_anteriores;
            // POR DEFECTO, si el formulario está vacío o solo tiene la unidad inicial, 
            // le sugerimos como origen la ubicación de la primera unidad del tramo anterior.
            if (this.unidadesAnterioresReferencia.length > 0 && this.logisticBuyModel.transportes[0]) {
              this.logisticBuyModel.transportes[0].direccion_origen = this.unidadesAnterioresReferencia[0].direccion_destino_especifica;
            }

            this.listado_articulos_procesos = res.data.mercanciaEnTransito;
            if (this.logisticBuyModel.transportes && this.logisticBuyModel.transportes[0]) {
              this.logisticBuyModel.transportes[0].articulos = JSON.parse(JSON.stringify(this.listado_articulos_procesos));

              // Opcional: Si quieres que al arrancar inicien vacíos los campos SKU y GS1 de la unidad 1:
              this.logisticBuyModel.transportes[0].articulos.forEach((art: any) => {
                art.new_sku = '';
                art.new_tipo_llave_gs1 = '';
                art.new_codigo_gs1 = '';
              });
            }
            this.cd.detectChanges();
          }
        }
      });
    } else {
      if (this.logisticBuyModel.transportes && this.logisticBuyModel.transportes[0]) {
        this.logisticBuyModel.transportes[0].articulos = JSON.parse(JSON.stringify(this.listado_original_articulos));

        // Opcional: Si quieres que al arrancar inicien vacíos los campos SKU y GS1 de la unidad 1:
        this.logisticBuyModel.transportes[0].articulos.forEach((art: any) => {
          art.new_sku = '';
          art.new_tipo_llave_gs1 = '';
          art.new_codigo_gs1 = '';
        });
      }
    }
  }

  select_fecha_real_salida(event:any): void {
    const validacion = event.value != "" && this.validator.filtroFecha(event.value);
    this.logisticBuyModel.fecha_real_salida = validacion ? event.value : '';
    validacion ? this.validator.correctoInputRow(event) : this.validator.errorInputRow(event);
  }

  select_fecha_tentativa_llegada(event:any): void {
    const validacion = event.value != "" && this.validator.filtroFecha(event.value);
    this.logisticBuyModel.tentativaLlegadaLugarDestino = validacion ? event.value : '';
    validacion ? this.validator.correctoInputRow(event) : this.validator.errorInputRow(event);
  }

  //Unidades / Medios de Transporte Despachados

  public removerTransporte(index: number): void {
    if (this.logisticBuyModel.transportes.length > 1) {
      this.logisticBuyModel.transportes.splice(index, 1);// removeAt(index)
    }
  }

  select_tipo_transporte(clave: any,transporte:any) {
    var medioDeTransporte = document.getElementById("medioDeTransporte");
    let option = this.listaTipoTransporte.find((row: any) => clave != '' && row.clave === clave);
    const validacion = clave != "" && this.validator.filtroAlfaNumerico(clave) && typeof option !== 'undefined';
    transporte.tipo_transporte = validacion ? option.clave : '';
    validacion ? this.validator.correctoSelectBrowser(medioDeTransporte) : this.validator.errorSelectBrowser(medioDeTransporte);
  }

  salida_nombre_operador(event:any,transporte:any): void {
    const validacion = event.value != "" && this.validator.filtroAlfaNumerico(event.value);
    transporte.operador_nombre = validacion ? event.value : '';
    validacion ? this.validator.correctoInputRow(event) : this.validator.errorInputRow(event);
  }

  probarTextPhone(idx:any){
    if (this.phoneForm[idx].valid) {
      console.log(this.phoneForm);
      //const phone = this.phoneForm.get('telefono')?.value;
      console.log(this.phoneForm[idx].value.telefono);
      const phone = this.phoneForm[idx].value.telefono;
      if (phone) {
        console.log('Número internacional:', phone.internationalNumber);
        console.log('Número nacional:', phone.nationalNumber);
        console.log('Código de país:', phone.countryCode);
        console.log('Dial code:', phone.dialCode);
      }
    }
  }

  keyupTrabContTelefonoNumero(event:any,transporte:any,idx:any){
    var telefonoDelOperador = document.getElementById("telefonoDelOperador");
    const phone = this.phoneForm[idx].value.telefono;
    const validacion = this.phoneForm[idx].valid && phone.length >= 5 && this.validator.filtroPhone(phone);
    transporte.operador_telefono = validacion ? phone : '';
    validacion ? this.validator.correctoTelefonos(telefonoDelOperador) : this.validator.errorTelefonos(telefonoDelOperador);
  }

  salida_identificador_principal(event:any,transporte:any): void {
    const validacion = event.value != "" && this.validator.filtroAlfaNumerico(event.value);
    transporte.identificador_principal = validacion ? event.value : '';
    validacion ? this.validator.correctoInputRow(event) : this.validator.errorInputRow(event);
  }

  salida_identificador_secundario(event:any,transporte:any): void {
    const validacion = event.value != "" && this.validator.filtroAlfaNumerico(event.value);
    transporte.identificador_secundario = validacion ? event.value : '';
    validacion ? this.validator.correctoInputRow(event) : this.validator.errorInputRow(event);
  }

  salida_permiso_autorizacion(event:any,transporte:any): void {
    const validacion = event.value != "" && this.validator.filtroAlfaNumerico(event.value);
    transporte.permiso_autorizacion = validacion ? event.value : '';
    validacion ? this.validator.correctoInputRow(event) : this.validator.errorInputRow(event);
  }

  salida_direccion_origen(event:any,transporte:any): void {
    const validacion = event.value != "" && this.validator.filtroAlfaNumerico(event.value);
    transporte.direccion_origen = validacion ? event.value : '';
    validacion ? this.validator.correctoInputRow(event) : this.validator.errorInputRow(event);
  }

  salida_direccion_destino_especifica(event:any,transporte:any): void {
    const validacion = event.value != "" && this.validator.filtroAlfaNumerico(event.value);
    transporte.direccion_destino_especifica = validacion ? event.value : '';
    validacion ? this.validator.correctoInputRow(event) : this.validator.errorInputRow(event);
  }

  keepOrder = (a: any, b: any): number => {
    return 0;
  }

  formatLabel(key: string): string {
    return key.replace(/_/g, ' ').replace(/\b\w/g, l => l.toUpperCase());
  }


  private leerXmlAsText(file: File): Promise<string> {
    return new Promise((resolve, reject) => {
      const reader = new FileReader();
      reader.onload = (e) => resolve(e.target?.result as string);
      reader.onerror = (e) => reject(e);
      reader.readAsText(file);
    });
  }

  async subirXmlTransporte(e: any, objeto:any,transporte:any): Promise<void> {
    const doc_xml = objeto.files[0];

    const xml_tipo = doc_xml.type == 'text/xml' && doc_xml.name.toLowerCase().endsWith('.xml');
    const xml_size = doc_xml.size <= 2000000;
    if (xml_tipo && xml_size) {
      transporte.cfdi_xml_url = doc_xml;
      try {
        await this.lecturaInternaXML(objeto,transporte);
      } catch (error) {
        this.primeAlerts.add({ severity: 'error', summary: 'SOS-México informa: ', detail: 'Error en el procesamiento de información' });
      }
    } else {
      this.primeAlerts.add({ severity: 'error', summary: 'SOS-México informa: ', detail: !xml_tipo ? 'El archivo no es un XML.' : 'El archivo supera el límite de 2MB.' });
      this.validator.errorInputRow(objeto);
    }
  }

  limpiaXMLData(transporte:any) {
    transporte.resultXml = '';
    //cfdi:Comprobante
    transporte.dataCFDI_comprobante_obj = {};
    transporte.dataCFDI_comprobante_TipoComprobante = '';
    transporte.dataCFDI_comprobante_formaPago = '';
    transporte.dataCFDI_comprobante_MetodoPago = '';
    transporte.dataCFDI_comprobante_Moneda = '';
    transporte.dataCFDI_comprobante_MoneDecimales = 2;
    transporte.dataCFDI_comprobante_Total = '';
    //cfdi:Comprobante//cfdi:CfdiRelacionados
    transporte.dataCFDIRelacionados_obj = {};
    //cfdi:Comprobante//cfdi:Emisor
    transporte.dataCFDI_emisor_Rfc = '';
    transporte.dataCFDI_emisor_Rfc_registrado = false;
    transporte.dataCFDI_emisor_new_registro = false;
    transporte.dataCFDIEmisor_obj = {};
    //cfdi:Comprobante//cfdi:Receptor
    transporte.dataCFDIReceptor_obj = {};
    transporte.dataCFDI_receptor_Rfc = '';
    transporte.dataCFDI_receptor_UsoCFDI = '';
    //cfdi:Comprobante//cfdi:Conceptos'
    transporte.dataCFDI_conceptos = [];
    //impuestos //cfdi:Comprobante/cfdi:Impuestos
    transporte.dataCFDI_impuestos_retenidos_total = 0;
    transporte.dataCFDI_impuestos_retenidos_lista = [];
    transporte.dataCFDI_impuestos_trasladados_total = 0;
    transporte.dataCFDI_impuestos_trasladados_lista = [];
    //cfdi:Comprobante//cfdi:Complemento//t:TimbreFiscalDigital
    transporte.dataCFDIComplemento_obj = {};
    transporte.dataCFDIComplemento_carta_porte_obj = {};
    transporte.dataCFDI_complemento_UUID = '';
    transporte.dataCFDI_complemento_SelloCFD = '';
    transporte.dataCFDI_complemento_id_ccp = '';
  }

  async lecturaInternaXML(objeto:any,transporte:any) {
    transporte.resultXml = 'errorXml';
    this.limpiaXMLData(transporte);

    if (!transporte.cfdi_xml_url) {
      this.validator.errorInputRow(objeto);
      return;
    }

    const reader = new FileReader();

    try {
      const xmlString = await this.leerXmlAsText(transporte.cfdi_xml_url);
      const xmlDoc = new DOMParser().parseFromString(xmlString, 'text/xml');

      if (xmlDoc.getElementsByTagName('parsererror').length > 0) {
        throw new Error('XML_PARSE_ERROR');
      }

      const xmlElement: any = xmlDoc.documentElement;
      const xmlNode = nodeFromXmlElement(xmlElement);
      const childNodes = xmlNode.children();

      transporte.dataCFDI_comprobante_Total = xmlNode.getAttribute('Total');
      transporte.dataCFDI_comprobante_TipoComprobante = xmlNode.getAttribute('TipoDeComprobante');
      transporte.dataCFDI_emisor_Rfc = this.cfdiServ.obtenRFCEmisor(childNodes.getNodesByName("cfdi:Emisor")).toString();
      transporte.dataCFDI_receptor_Rfc = this.cfdiServ.obtenReceptor(childNodes.getNodesByName("cfdi:Receptor")).toString();
      transporte.dataCFDI_complemento_UUID = this.cfdiServ.obtenComplementoUUID(childNodes.getNodesByName("cfdi:Complemento")).toString();
      transporte.dataCFDI_complemento_SelloCFD = this.cfdiServ.obtenComplementoSelloCFD(childNodes.getNodesByName("cfdi:Complemento")).toString();
      transporte.dataCFDI_complemento_id_ccp = this.cfdiServ.obtenComplementoCartaPorte(childNodes.getNodesByName("cfdi:Complemento")).toString();
      const tipo_comprobante = transporte.dataCFDI_comprobante_TipoComprobante;

      const generales_cfdi_validacion = transporte.dataCFDI_complemento_UUID && transporte.dataCFDI_emisor_Rfc && transporte.dataCFDI_receptor_Rfc && transporte.dataCFDI_comprobante_Total;
      if (!generales_cfdi_validacion) {
        this.disparaErrorLocal(objeto, 'Faltan datos para validar el CFDI en el SAT.',transporte);
        return;
      }
      const total = parseFloat(transporte.dataCFDI_comprobante_Total).toFixed(6);

      if (tipo_comprobante != "T") {
        this.logisticaService.logisticaCompraObtenerCartaPorte(tipo_comprobante,transporte.dataCFDI_complemento_UUID,transporte.dataCFDI_complemento_id_ccp).subscribe({
          next: (response) => {    
            let translate_response = this.translate.instant(response.message);        
            if (response.status === 'success') {
              this.primeAlerts.add({ severity: 'success', summary: 'SOS-México informa:', detail: translate_response });
              //cfdi_comprobante_registrado_token
              //cfdi_comprobante_registrado_tipo
              //cfdi_comprobante_registrado_uuid
              //cfdi_comprobante_registrado_carta_porte_id_ccp
              //token_compras
              //folio_compra
              
              this.procesaCuerpoCFDI(xmlNode,childNodes,transporte);
              this.validator.correctoInputRow(objeto);
              //this.comprobarVinculacionArticulos();
              //this.abrirPaginaSAT();
              this.primeAlerts.add({ severity: 'success', summary: 'SOS-México informa: ', detail: 'CFDI es correcto.' });
              transporte.resultXml = 'validoXml';
            } else {
              this.primeAlerts.add({ severity: 'error', summary: 'SOS-México informa:', detail: translate_response });
            }
          },
          error: (error) => {
            this.primeAlerts.add({
              severity: 'error', 
              summary: 'Fallo en Servidor', 
              detail: error.error?.message || 'Ocurrió un problema al procesar la transacción.'
            });
          }
        });

      } else {
        this.cfdiServ.visorCfdiEstadoXmlIngresos(transporte.dataCFDI_complemento_UUID,transporte.dataCFDI_emisor_Rfc,transporte.dataCFDI_receptor_Rfc, total).subscribe(
          response => {
            const valida_resp_estado = response.status == 'success' && response.estado == 'Vigente' && transporte.dataCFDI_comprobante_TipoComprobante == "T";
            if (!valida_resp_estado) {
              this.disparaErrorLocal(objeto, 'Faltan datos para validar el CFDI en el SAT.',transporte);
              return;
            }
  
            if (response.encontrado) {
              this.disparaErrorLocal(objeto, 'El documento CFDI ya se encuentra vinculado a otros procesos de logística',transporte);
              return;
            }
  
            this.procesaCuerpoCFDI(xmlNode,childNodes,transporte);
            this.validator.correctoInputRow(objeto);
            //this.comprobarVinculacionArticulos();
            //this.abrirPaginaSAT();
            this.primeAlerts.add({ severity: 'success', summary: 'SOS-México informa: ', detail: 'CFDI es correcto.' });
            transporte.resultXml = 'validoXml';
          },
          error => {
            console.log(error);
          }
        );
      }
    } catch (error: any) {
      this.disparaErrorLocal(objeto, error.message || 'Error crítico al procesar el CFDI.',transporte);
    }
  }

  procesaCuerpoCFDI(xmlNode:any,childNodes:any,transporte:any) {
    transporte.dataCFDI_comprobante_obj = {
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

    transporte.dataCFDI_comprobante_formaPago = xmlNode.getAttribute('FormaPago');
    transporte.dataCFDI_comprobante_MetodoPago = xmlNode.getAttribute('MetodoPago');
    transporte.dataCFDI_comprobante_TipoCambio = xmlNode.getAttribute('TipoCambio') ? xmlNode.getAttribute('TipoCambio') : '1.00';
    transporte.dataCFDI_comprobante_Moneda = xmlNode.getAttribute('Moneda');
    const moneda_CFDI = this.catalogo_monedas_api.find((row: any) => row.code === transporte.dataCFDI_comprobante_Moneda);
    transporte.dataCFDI_comprobante_MoneDecimales = moneda_CFDI.decimales;
    console.log("dataCFDI_comprobante_MoneDecimales " + transporte.dataCFDI_comprobante_MoneDecimales);
    console.log(transporte.dataCFDI_comprobante_obj);

    const nodo_cfdi_relacionados = childNodes.getNodesByName("cfdi:CfdiRelacionados");
    this.llenaCfdiRelacionados(nodo_cfdi_relacionados,transporte);
    const nodo_emisor = childNodes.getNodesByName("cfdi:Emisor");
    this.obtenEmisor(nodo_emisor,transporte);
    const nodo_receptor = childNodes.getNodesByName("cfdi:Receptor");
    this.obtenReceptor(nodo_receptor,transporte);
    const nodo_conceptos_row = childNodes.getNodesByName("cfdi:Conceptos")[0]?.children() || [];

    transporte.dataCFDI_conceptos = nodo_conceptos_row.map((cChild: any, index: number) => {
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
        Descripcion: cChild.getAttribute("Descripcion") || "",
        Unidad: cChild.getAttribute("Unidad") || "",
        ClaveProdServ: cChild.getAttribute("ClaveProdServ") || "",
        ValorUnitario: numeral(cChild.getAttribute("ValorUnitario") || 0).format('0.' + '0'.repeat(transporte.dataCFDI_comprobante_MoneDecimales)),
        Cantidad: cChild.getAttribute("Cantidad") || 0,
        Descuento: numeral(descuentoPartida).format('0.' + '0'.repeat(transporte.dataCFDI_comprobante_MoneDecimales)),
        Importe: numeral(parseFloat(cChild.getAttribute("Importe")) - parseFloat(descuentoPartida)).format('0.' + '0'.repeat(transporte.dataCFDI_comprobante_MoneDecimales)),
        TotalRetenciones: numeral(total_retenciones).format('0.' + '0'.repeat(transporte.dataCFDI_comprobante_MoneDecimales)),
        retenciones: list_retenciones,
        TotalTraslados: numeral(total_traslados).format('0.' + '0'.repeat(transporte.dataCFDI_comprobante_MoneDecimales)),
        traslados: list_traslados,
        Subtotal: numeral(cfdiSubtotal).format('0.' + '0'.repeat(transporte.dataCFDI_comprobante_MoneDecimales)),
        NoIdentificacion: cChild.getAttribute("NoIdentificacion") || "",
        ObjetoImp: cChild.getAttribute("ObjetoImp") || "",
        ClaveUnidad: cChild.getAttribute("ClaveUnidad") || "",
        Impuestos: list_impuestos,
      }
    });
    console.log(transporte.dataCFDI_conceptos);

    //this.calcularTotalesGenerales();

    const nodo_impuestos = childNodes.getNodesByName("cfdi:Impuestos");
    nodo_impuestos.forEach((child: any) => {
      transporte.dataCFDI_impuestos_retenidos_total = parseFloat(child.getAttribute('TotalImpuestosRetenidos') || 0);
      transporte.dataCFDI_impuestos_trasladados_total = parseFloat(child.getAttribute('TotalImpuestosTrasladados') || 0);
      const raiz_impuestos: any = child.children();
      console.log(raiz_impuestos);

      transporte.dataCFDI_impuestos_retenidos_lista = [];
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
            transporte.dataCFDI_impuestos_retenidos_lista.push(row_impuesto);
          } else if (iNodo_name == "cfdi:Traslados") {
            transporte.dataCFDI_impuestos_trasladados_lista.push(row_impuesto);
          }
          console.log(rtChild.getAttribute("Base"));
        });
      });
    });

    const nodo_complemento = childNodes.getNodesByName("cfdi:Complemento");
    this.obtenUUID(nodo_complemento,transporte);
  }

  llenaCfdiRelacionados(nodo_relacionados:any,transporte:any) {
    nodo_relacionados.forEach((child: any) => {
      var tipoRelacion = child.getAttribute('TipoRelacion');
      var relacionados_uuid = '';
      const child_relacionados = child.children();
      child_relacionados.forEach((rChild: any) => {
        relacionados_uuid = rChild.getAttribute('CfdiRelacionado');
      });

      transporte.dataCFDIRelacionados_obj = {
        tipo_de_relacion: tipoRelacion || '---',
        UUID: relacionados_uuid || '---',
      };
    });
  }

  obtenEmisor(nodo_emisor:any,transporte:any) {
    nodo_emisor.forEach((child: any) => {
      transporte.dataCFDIEmisor_obj = {
        rfc_del_emisor: child.getAttribute('Rfc') || '---',
        nombre_del_emisor: child.getAttribute('Nombre') || '---',
        regimen_fiscal_del_emisor: child.getAttribute('RegimenFiscal') || '---',
      };
    });
  }

  obtenReceptor(nodo_receptor:any,transporte:any) {
    nodo_receptor.forEach((child: any) => {
      transporte.dataCFDIReceptor_obj = {
        rfc_del_receptor: child.getAttribute('Rfc') || '---',
        uso_del_cfdi: child.getAttribute('UsoCFDI') || '---',
      };
      transporte.dataCFDI_receptor_UsoCFDI = child.getAttribute('UsoCFDI');
    });
  }

  obtenUUID(nodo_complemento:any,transporte:any) {
    nodo_complemento.forEach((child: any) => {
      const raiz_complemento: any = child.children();
      console.log(raiz_complemento)
      const nodo_timbre_fiscal = raiz_complemento.getNodesByName("tfd:TimbreFiscalDigital");
      nodo_timbre_fiscal.forEach((rChild: any) => {
        transporte.dataCFDIComplemento_obj = {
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
            Eslora: marit.getAttribute("Eslora") || "",
            Manga: marit.getAttribute("Manga") || "",
            Calado: marit.getAttribute("Calado") || "",
            Puntal: marit.getAttribute("Puntal") || "",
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

        transporte.dataCFDIComplemento_carta_porte_obj = {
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
          TransporteMaritimo: transporte_maritimo,
          TransporteAereo: transporte_aereo,
          TransporteFerroviario: transporte_ferroviario,
          PartesTransporte: partes_transporte,
          FiguraTransporte: list_figura_transporte,
        };
      });
    });
  }

  verATIDVehConcepto(atidveh:any,transporte:any) {
    transporte.ver_atidveh = transporte.ver_atidveh === atidveh ? null : atidveh;
    transporte.ver_seguros = null;
    transporte.ver_remolques = null;
  }

  verSegurosTranspConcepto(seguros:any,transporte:any) {
    transporte.ver_atidveh = null;
    transporte.ver_seguros = transporte.ver_seguros === seguros ? null : seguros;
    transporte.ver_remolques = null;
  }

  verRemolquesTranspConcepto(remolques:any,transporte:any) {
    transporte.ver_atidveh = null;
    transporte.ver_seguros = null;
    transporte.ver_remolques = transporte.ver_remolques === remolques ? null : remolques;
  }

  verTranspMarContenedorM(contenedor:any,transporte:any) {
    transporte.ver_contenedor_m = transporte.ver_contenedor_m === contenedor ? null : contenedor;
  }

  verTranspFerroDerechosDePaso(DerechosDePaso:any,transporte:any) {
    transporte.ver_derechos_de_paso = transporte.ver_derechos_de_paso === DerechosDePaso ? null : DerechosDePaso;
  }

  verTranspFerroCarro(Carro:any,transporte:any) {
    transporte.ver_carro = transporte.ver_carro === Carro ? null : Carro;
  }

  verTranspCarroConten(Contenedor:any,ferroviario:any) {
    ferroviario.ver_contenedor = ferroviario.ver_contenedor === Contenedor ? null : Contenedor;
  }

  private disparaErrorLocal(objeto:any,mensaje:string,transporte:any) {
    this.primeAlerts.add({ severity: 'error', summary: 'SOS-México informa: ', detail: mensaje });
    this.validator.errorInputRow(objeto);
    transporte.resultXml = 'errorXml';
  }

  activaBotonRetencionesClass(row_cfdi_concept:any,transporte:any) {
    var clase = "";
    const emi_vacio = Object.keys(transporte.dataCFDIEmisor_obj).length > 0;
    if (emi_vacio && row_cfdi_concept.retenciones.length > 0) {
      clase = "bg-blue-600";
    } else {
      clase = "bg-blue-600 disabled";
    }
    return clase;
  }

  activaBotonRetencionesEnabled(row_cfdi_concept:any,transporte:any) {
    const emi_vacio = Object.keys(transporte.dataCFDIEmisor_obj).length > 0;
    const valida_abre_tras = emi_vacio && row_cfdi_concept.retenciones.length > 0;
    return valida_abre_tras;
  }

  activaBotonRetencionesIcono(row_cfdi_concept:any,transporte:any) {
    var clase = "";
    const emi_vacio = Object.keys(transporte.dataCFDIEmisor_obj).length > 0;
    if (emi_vacio && row_cfdi_concept.retenciones.length > 0) {
      clase = "fa-eye";
    } else {
      clase = "fa-ban";
    }
    return clase;
  }

  verConceptoXMLRetenciones(row_cfdi_concept:any,transporte:any) {
    transporte.dataCFDI_concepto_retenciones = transporte.dataCFDI_concepto_retenciones === row_cfdi_concept ? null : row_cfdi_concept;
  }

  activaBotonTrasladosClass(row_cfdi_concept:any,transporte:any) {
    var clase = "";
    const emi_vacio = Object.keys(transporte.dataCFDIEmisor_obj).length > 0;
    if (emi_vacio && row_cfdi_concept.traslados.length > 0) {
      clase = "bg-blue-600";
    } else {
      clase = "bg-blue-600 disabled";
    }
    return clase;
  }

  activaBotonTrasladosEnabled(row_cfdi_concept:any,transporte:any) {
    const emi_vacio = Object.keys(transporte.dataCFDIEmisor_obj).length > 0;
    const valida_abre_tras = emi_vacio && row_cfdi_concept.traslados.length > 0;
    return valida_abre_tras;
  }

  activaBotonTrasladosIcono(row_cfdi_concept:any,transporte:any) {
    var clase = "";
    const emi_vacio = Object.keys(transporte.dataCFDIEmisor_obj).length > 0;
    if (emi_vacio && row_cfdi_concept.traslados.length > 0) {
      clase = "fa-eye";
    } else {
      clase = "fa-ban";
    }
    return clase;
  }

  verConceptoXMLTraslados(row_cfdi_concept:any,transporte:any) {
    transporte.dataCFDI_concepto_traslados = transporte.dataCFDI_concepto_traslados === row_cfdi_concept ? null : row_cfdi_concept;
  }

  escanPdfCompra(e: any, objeto: any,transporte:any): void {
    const doc_pdf = objeto.files[0];
    const validacion_pdf = doc_pdf.size <= 2000000 && (doc_pdf.type == 'application/pdf');
    transporte.cfdi_pdf_url = validacion_pdf ? doc_pdf : null;
    validacion_pdf ? this.validator.correctoInputRow(objeto) : this.validator.errorInputRow(objeto);
    if (!validacion_pdf) {
      let mensajeError = '';
      if (doc_pdf.size > 2000000) mensajeError = 'El archivo excede el tamaño permitido (2MB)';
      if (doc_pdf.type != 'application/pdf') mensajeError = 'El archivo Debe ser en formato pdf';
      this.primeAlerts.add({ severity: 'error', summary: 'SOS-México informa: ', detail: mensajeError });
    }
  }

  // Añade esta función en tu archivo logistica-iniciar-transito-component.ts
  public tieneArticulosIncompletos(articulos: any[]): boolean {
    if (!articulos || articulos.length === 0) return true;

    // Devuelve true si encuentra al menos un artículo sin SKU, GS1 o cantidad
    return articulos.some(art => (art.reg_sku === '' && art.new_sku === '') || (art.reg_codigo_gs1 === '' && art.new_codigo_gs1 === '') || art.cantidad_transitar === 0 || art.cantidad_transitar > art.cantidad_pendiente_transito);
  }

  articulo_cantidad(event:any,cBuy:any): void {
    const validacion = event.value != "" && this.validator.filtroNum(event.value) && event.value <= cBuy.cantidad_pendiente_transito;
    cBuy.cantidad_transitar = validacion ? event.value : 0;
    validacion ? this.validator.correctoInputRow(event) : this.validator.errorInputRow(event);
  }

  articulo_sku(event:any,cBuy:any,transporte:any): void {
    const validacion = event.value != "" && this.validator.filtroAlfaNumerico(event.value);
    cBuy.new_sku = validacion ? event.value : '';
    validacion ? this.validator.correctoInputRow(event) : this.validator.errorInputRow(event);
    console.log(transporte.articulos_seleccionados);
  }

  articulo_gs1_declara_tipo(clave:any,cBuy:any,transporte:any,selectIndex:any) {
    console.log('articuloGs1tipos_'+selectIndex);
    var articuloGs1tipos = document.getElementById('articuloGs1tipos_'+selectIndex);
    let dcperiod = this.code_gs1_llaves_tipos.find((row:any) => clave != '' && row.clave === clave);
    const validacion = clave != "" && this.validator.filtroAlfaNumerico(clave) && typeof dcperiod !== 'undefined';
    cBuy.new_tipo_llave_gs1 = validacion ? clave : "";
    validacion ? this.validator.correctoSelectBrowser(articuloGs1tipos) : this.validator.errorSelectBrowser(articuloGs1tipos);
    console.log(transporte.articulos_seleccionados);
  }
  
  obtenerPlaceholder(tipoLlave: string): string {
    switch(tipoLlave) {
      case 'GTIN-12': return 'Ej. 123456789012 (12 díg)';
      case 'GTIN-13': return 'Ej. 7501234567890 (13 díg)';
      case 'GTIN-14': return 'Ej. 17501234567897 (14 díg)';
      case 'GIAI':    return 'Ej. Activo Alfanumérico (Hasta 30)';
      default:        return 'Seleccione tipo de código';
    }
  }

  obtenerMaxlength(tipoLlave: string): number {
    switch(tipoLlave) {
      case 'GTIN-12': return 12;
      case 'GTIN-13': return 13;
      case 'GTIN-14': return 14;
      case 'GIAI':    return 30;
      default:        return 50;
    }
  }

  articulo_gs1_key(event:any,cBuy:any): void {
    const validacion = event.value != "" && this.validator.filtroAlfaNumerico(event.value);
    cBuy.new_codigo_gs1 = validacion ? event.value : '';
    validacion ? this.validator.correctoInputRow(event) : this.validator.errorInputRow(event);
  }

  public anadirTransporte(): void {
    const articulosIndependientes = JSON.parse(JSON.stringify(this.listado_articulos_procesos));
    articulosIndependientes.forEach((art: any) => {
      art.new_sku = '';
      art.new_tipo_llave_gs1 = '';
      art.new_codigo_gs1 = '';
    });
    
    const nuevoTransporte = { 
      tipo_transporte: 'terrestre',
      operador_nombre: '',
      operador_telefono: '',
      identificador_principal: '', // Placas / Contenedor / Guía
      identificador_secundario: '',                        // Remolque / Booking / Vuelo
      permiso_autorizacion: '',
      direccion_origen: '',
      direccion_destino_especifica: this.direccionDestinoMisAlmacenes,
      //data para xml
      cfdi_xml_url: [null],
        resultXml: '',
        //cfdi:Comprobante
        dataCFDI_comprobante_obj: {},
        dataCFDI_comprobante_TipoComprobante: '',
        dataCFDI_comprobante_TipoCambio: '1.00',
        dataCFDI_comprobante_Moneda: '',
        dataCFDI_comprobante_MoneDecimales: 2,
        dataCFDI_comprobante_Total: '',
        dataCFDI_comprobante_formaPago: '',
        dataCFDI_comprobante_MetodoPago: '',
        //dataCFDIRelacionados:any = [];
        dataCFDIRelacionados_obj: {},
        //cfdi:Comprobante//cfdi:Emisor
        dataCFDIEmisor_obj: {},
        dataCFDI_emisor_Rfc: '',
        //dataCFDI_emisor_token: '',
        //dataCFDI_emisor_Rfc_registrado: false,
        //dataCFDI_emisor_new_registro: false,
        //cfdi:Comprobante//cfdi:Receptor
        dataCFDIReceptor_obj: {},
        dataCFDI_receptor_Rfc: '',
        dataCFDI_receptor_UsoCFDI: '',
        //cfdi:Comprobante//cfdi:Conceptos'
        dataCFDI_conceptos: [],
        compra_subtotal: '0.00',
        compra_descuento: '0.00',
        compra_retenciones: '0.00',
        compra_traslados: '0.00',
        compra_total: '0.00',
        //impuestos //cfdi:Comprobante/cfdi:Impuestos
        dataCFDI_impuestos_retenidos_total: 0,
        dataCFDI_impuestos_retenidos_lista: [],
        dataCFDI_concepto_retenciones: null,
        dataCFDI_impuestos_trasladados_total: 0,
        dataCFDI_impuestos_trasladados_lista: [],
        dataCFDI_concepto_traslados: null,
        //cfdi:Comprobante//cfdi:Complemento//t:TimbreFiscalDigital
        //dataCFDIComplemento:any = [];
        dataCFDIComplemento_obj: {},
        dataCFDIComplemento_carta_porte_obj: {},
        dataCFDI_complemento_UUID: '',
        dataCFDI_complemento_SelloCFD: '',
        dataCFDI_complemento_id_ccp: '',
      //data para pdf
      cfdi_pdf_url: [null],
      articulos: articulosIndependientes,
      articulos_seleccionados: []  
    };
    this.logisticBuyModel.transportes.push(nuevoTransporte);//this.listaTransportes
    const nuevoIdx = this.logisticBuyModel.transportes.length - 1;
    this.phoneForm[nuevoIdx] = this.fb.group({
      telefono: ['', [Validators.required]]
    });
  }

  especificaciones_transporte(event:any): void {
    const validacion = event.value != "" && this.validator.filtroAlfaNumerico(event.value);
    this.logisticBuyModel.observaciones = validacion ? event.value : '';
    validacion ? this.validator.correctoInputRow(event) : this.validator.errorInputRow(event);
  }

  public droppedTransito(files: NgxFileDropEntry[]) {
    // 1. Limpiamos estados para recibir el nuevo set de archivos
    this.anexosTransitoFiles = files;
    this.anexosTransitoNames = [];
    this.anexosTransitoDocs = [];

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
            this.anexosTransitoNames.push({ "typoElement": typoElement, "nameFile": nameFile });
            this.anexosTransitoDocs.push(file);

            console.log(`Archivo aceptado: ${nameFile}`);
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
            const index = this.anexosTransitoFiles.findIndex(f => f.relativePath === droppedFile.relativePath);
            if (index > -1) this.anexosTransitoFiles.splice(index, 1);
          }
        });
      }
    }
  }

  public fileOverTransito(event: any) {
    console.log(event);
  }

  public fileLeaveTransito(event: any) {
    console.log(event);
  }

  deleteAnexosTransito(posicion: number) {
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
        this.anexosTransitoFiles.splice(posicion, 1);
        this.anexosTransitoNames.splice(posicion, 1);
        this.anexosTransitoDocs.splice(posicion, 1);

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

  get validaFormInicioTransitoCompra():boolean{
    const m = this.logisticBuyModel;
    let option = this.listaEtapasTraslado.find((row: any) => row.clave === m.estado_alcanzado);

    // 1. Validaciones base obligatorias
    let valido = m.compra_relacionada_token !== '' &&
      m.estado_alcanzado !== '' && this.validator.filtroAlfaNumerico(m.estado_alcanzado) && typeof option !== 'undefined' &&
      m.fecha_real_salida !== '' && this.validator.filtroFecha(m.fecha_real_salida) && 
      m.tentativaLlegadaLugarDestino !== '' && this.validator.filtroFecha(m.tentativaLlegadaLugarDestino) && 
      m.observaciones !== '' && this.validator.filtroAlfaNumerico(m.observaciones);

    let transportesValidos = m.transportes.every((transp:any) => {
      let t_transp = this.listaTipoTransporte.find((row: any) => row.clave === transp.tipo_transporte);
      let camposUnidadOk = transp.tipo_transporte != "" && this.validator.filtroAlfaNumerico(transp.tipo_transporte) && typeof t_transp !== 'undefined' &&
      transp.operador_nombre != "" && this.validator.filtroAlfaNumerico(transp.operador_nombre) &&
      transp.operador_telefono.length >= 5 && this.validator.filtroPhone(transp.operador_telefono) &&
      transp.identificador_principal != "" && this.validator.filtroAlfaNumerico(transp.identificador_principal) &&
      transp.identificador_secundario != "" && this.validator.filtroAlfaNumerico(transp.identificador_secundario) &&
      transp.direccion_origen != "" && this.validator.filtroAlfaNumerico(transp.direccion_origen) &&
      transp.direccion_destino_especifica != "" && this.validator.filtroAlfaNumerico(transp.direccion_destino_especifica);

      // Validación de artículos seleccionados mediante el Checkbox
      // A: Debe tener al menos un artículo seleccionado en esta unidad
      let tieneArticulos = transp.articulos_seleccionados && transp.articulos_seleccionados.length > 0;
    
      // B: Todos los artículos seleccionados en esta unidad deben tener cantidad, SKU y GS1 completos
      let articulosCompletosOk = tieneArticulos && transp.articulos_seleccionados.every((art: any) => {
        const OKSku = (art.reg_sku !== '' || (art.new_sku && art.new_sku !== ''));
        const OKGs1 = ((art.reg_tipo_llave_gs1 !== '' && art.reg_codigo_gs1 !== '') || (art.new_codigo_gs1 && art.new_codigo_gs1 !== ''));
        const OKCantPend = art.cantidad_transitar &&  art.cantidad_transitar > 0 && art.cantidad_transitar <= art.cantidad_pendiente_transito;
        return OKSku && OKGs1 && OKCantPend;
      });
      return camposUnidadOk && articulosCompletosOk;
    });

    // 4. Validar que al menos las partidas tengan sus datos completos si es obligatorio
    //const partidasValidas = this.listado_articulos.every((art:any) => art.new_sku && art.new_sku !== '');
    
    // Asignamos el estado final al guardián del botón submit
    return valido && transportesValidos;// && partidasValidas;
  }

  public registrarHitoLogistico(form:{reset:() => void;}): void {
    if (!this.validaFormInicioTransitoCompra) {
      this.primeAlerts.add({ 
        severity: 'warn', 
        summary: 'Campos Incompletos', 
        detail: 'Por favor complete todos los campos requeridos y seleccione los artículos asignados.' 
      });
      return;
    }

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
        this.view_form_inicio_logistica = false;
        this.logisticaService.logisticaCompraIniciaTransito(this.logisticBuyModel,this.anexosTransitoDocs).subscribe({
          next: (response) => {    
            let translate_response = this.translate.instant(response.message);        
            if (response.status === 'success') {
              this.primeAlerts.add({ severity: 'success', summary: 'SOS-México informa:', detail: translate_response });
              this.view_form_inicio_logistica = true; // Cerramos o limpiamos el modal/formulario
              form.reset();
              this.logisticBuyModel = new logisticaCompraModelo('','','','','',this.listaTransportes);
              this.relInterna.mensajeCAJAInsert("registro aprobado");
            } else {
              this.primeAlerts.add({ severity: 'error', summary: 'SOS-México informa:', detail: translate_response });
            }
          },
          error: (error) => {
            this.primeAlerts.add({
              severity: 'error', 
              summary: 'Fallo en Servidor', 
              detail: error.error?.message || 'Ocurrió un problema al procesar la transacción.'
            });
          }
        });
      }
    })
  }

  ngOnDestroy(): void {
    this.subs.unsubscribe();
  }
}
