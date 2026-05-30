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
    cfdi_xml_url: [null],
    cfdi_pdf_url: [null],
    articulos: [],
    articulos_seleccionados: []  
  }];
  //Factura CFDI (XML)
  public imagenEvidenciaXml: any;
  public resultXml: string = '';
  //Factura CFDI (PDF)
  public imagenEvidenciaPdf: any;

  constructor(
    private logisticaService: LogisticaService,
    private validator: ValidatorServService,
    private _comprServ: ComprasServService,
    private translate: TranslateService,
    private relInterna: ComunicacionInternaService,
    private servXlsx: DescargaExcel,
    private cd: ChangeDetectorRef,
    private primeAlerts: MessageService,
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
      this.verfInfoCompra();
    }
  }

  ngOnInit(): void {
    // Al arrancar, inicializamos el formulario con el primer camión obligatorio
    //this.anadirTransporte();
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

  async subirXmlTransporte(e: any, objeto: any,transporte:any): Promise<void> {
    const doc_xml = objeto.files[0];

    const xml_tipo = doc_xml.type == 'text/xml' && doc_xml.name.toLowerCase().endsWith('.xml');
    const xml_size = doc_xml.size <= 2000000;
    if (xml_tipo && xml_size) {
      transporte.cfdi_xml_url = doc_xml;
      try {
        //await this.lecturaInternaXML(objeto);
      } catch (error) {
        this.primeAlerts.add({ severity: 'error', summary: 'SOS-México informa: ', detail: 'Error en el procesamiento de información' });
      }
    } else {
      this.primeAlerts.add({ severity: 'error', summary: 'SOS-México informa: ', detail: !xml_tipo ? 'El archivo no es un XML.' : 'El archivo supera el límite de 2MB.' });
      this.validator.errorInputRow(objeto);
    }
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
      cfdi_xml_url: [null],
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
        this.logisticaService.logisticaCompraIniciaTransito(this.logisticBuyModel).subscribe({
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
