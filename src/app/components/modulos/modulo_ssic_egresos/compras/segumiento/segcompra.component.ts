import { Component,OnInit, ElementRef, Renderer2, ViewChild, Input, ChangeDetectorRef, OnDestroy } from '@angular/core';
import { Usuarios } from '../../../../../modelos/Usuarios';
import { ComprasServService } from '../../../../../servicios/ssic/compras-serv.service';
import Swal from 'sweetalert2';
import { ValidatorServService } from '../../../../../servicios/validator-serv.service';
import { TranslateService } from '@ngx-translate/core';
import { ComunicacionInternaService } from '../../../../../servicios/comunicacion-interna.service';
import { FormBuilder, FormGroup, NgForm } from '@angular/forms';
import { ExcelColumnas } from '../../../../../interfaces/ExcelColumnas';
import { DescargaExcel } from '../../../../../servicios/descarga-excel';
import { EstablecimientosService } from '../../../../../servicios/establecimientos';
import { Subject, takeUntil } from 'rxjs';

@Component({
  selector: 'app_interno_egresos_sequimiento_compras',
  templateUrl: './segcompra.component.html',
  standalone:false,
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
    '../../../../../styles/switches.css',
    '../../egresos.css',
    './segcompra.component.css'
  ],
  //providers: [RequisicionesService,ServClientesService]
})
export class SeguimientoComprasComponent implements OnInit, OnDestroy {
  public usuario: Usuarios;

  //establecimientos
  arrayEstablecCompras:any = [];

  //catalogo general de compras
  searchComprasGeneral:any = [];
  arrayComprasGeneral:any = [];
  indicadorComprasGeneral:'hoy'|'esta_semana'|'este_mes'|'mes_anterior'|'otras_fechas'|'all_partidas' = 'hoy';
  rangoPeriodoCompras: Date[] | undefined;
  @ViewChild('gralBuyList') gralBuyList!: NgForm;

  globalFilterValue: string = '';
  totalRecords = 0;
  loading = false;

  //compras por autorizar
  searchComprasNotAutorized:any = [];
  compnotAutorizedArray:any = [];

  //compras pagadas
  searchComprasAutorized:any = [];
  arrayAutorizedCompras:any = [];

  //compras pagadas
  searchComprasPagadas:any = [];
  arrayComprasPagadas:any = [];

  //recepción de facturas
  searchComprasSinFactura:any = [];
  listaComprasSinFactura:any = [];

  //recepción de articulos
  listaOrdenesRecepcion:any = [];

  //prorrateos
  arrayProrrateos:any = [];
  tokenComprasProrrateo: any = null;
  verDialogoProrrateo: boolean = false;

  //compras programadas
  searchComprasProgramadas:any = [];
  arrayComprasProgramadas:any = [];

  //Descuentos
  listaDescuentos:any = [];

  //Devoluciones
  public tipo_devolucion:string = "";
  public compra_selected:string = "";
  public observaciones:string = "";
  listaDevoluciones:any = [];
  seccionDevolucionDesglose:string = "";
  
  //informacion desglose de compra
  public ver_seccion_compra_desglose:boolean = false;

  public desglose_compra_folio:string = "";
  arrayDetalleCompra:any = [];
  public proveedor_selected:string = "";
  public establecimiento_selected:string = "";
  arrayArticulos:any = [];

  public compra_window_cancelacion:boolean = false;
  public viewNewCancelacionForm:boolean = false;
  public cancelacion_compra_token: string = "";
  public cancelacion_compra_folio: string = "";
  public cancelacion_fecha_contabilizacion: string = "";
  public cancelacion_observaciones: string = "";

  //informacion recepcion de compra
  public ver_seccion_compra_recepcion:boolean = false;

  //informacion pagos de compra
  public ver_seccion_compra_pagos:boolean = false;

  //notas de crédito
  notaForm:FormGroup;
  
  private destruir$ = new Subject<void>();

  constructor(
    private validator:ValidatorServService,
    private _comprServ: ComprasServService,
    private translate:TranslateService,
    private relInterna:ComunicacionInternaService,
    private servXlsx:DescargaExcel,
    private estabServ:EstablecimientosService,
    private cd: ChangeDetectorRef, 
    private fb: FormBuilder
  ) {
    this.translate.setDefaultLang('en');
    this.usuario = new Usuarios(1,"","","","","","","",1,1,"","","","");
    this.notaForm = this.fb.group({
      numero: ['BON0000000012'],
      fecha: ['2023-10-27'],
      tipo: ['Directa'],
      rfc: ['XXX010101000'],
      nombre: ['ESCUELA KEMPER URGATE SA DE CV'],
      calle: [''],
      numeroExt: ['124'],
      numeroInt: ['601'],
      colonia: [''],
      cp: ['01030'],
      poblacion: ['Ciudad de México'],
      pais: ['México'],
      regimenFiscal: ['616'],
      cliente: ['19'],
      pedido: [''],
      esquema: ['0'],
      descuento: ['0'],
      descuentoFinanciero: ['0'],
      vendedor: [''],
      comision: ['0'],
      entrega: ['2023-10-27'],
      moneda: ['1'],
      tipoCambio: ['1.000000'],
      almacen: ['1'],
      productos: this.fb.array([
        this.fb.group({
          cantidad: ['1'],
          producto: ['SERV-DESC'],
          unidad: ['No aplic'],
          claveSAT: ['8411150'],
          desc1: ['0'],
          desc2: ['0'],
          desc3: ['0'],
          ieps: ['0'],
          retISR: ['0'],
          retIVA: ['0'],
          iva: ['16'],
          comision: ['0'],
          costo: ['0'],
          precioUnitario: ['10'],
          subtotal: ['10']
        })
      ])
    });
  }

  ngOnInit(): void {
    this.lista_general_compras('hoy');
    //this.listaComprasPorAtuth();
    //this.listaComprasAutorizadas();
    //this.listaComprasPagadas();
    //this.listaComprasRecibeFacturaDespues();
    //this.listandoOrdenesRecepcionCompras();
    //this.listarProrrateosCompras();
    //this.getListaComprasPriodicas();
    //this.listarDescuentosCompras();
    //this.listarDevolucionesCompras();
    //this.recargaEstablecimientos();
    this.getRespuestaRegistroBuy();
    this.getRespuestaComprasDescargaExcel();

    this.searchComprasGeneral = ['folio_compra','fecha_contabilizacion','proveedor_folio','proveedor_nombre','proveedor_nombre_comercial','compra_a_credito',
      'fecha_vencimiento','compra_moneda','compra_subtotal','compra_descuento','compra_retenciones','compra_traslados','importe_total_compra','aplica_recepcion_facturas',
      'recibeFactura','cfdi_comprobante_version','cfdi_comprobante_serie','cfdi_comprobante_folio','cfdi_comprobante_fecha','cfdi_comprobante_forma_de_pago','cfdi_comprobante_metodo_de_pago',
      'cfdi_comprobante_subtotal','cfdi_comprobante_moneda','cfdi_comprobante_tipo_de_cambio','cfdi_comprobante_total','cfdi_comprobante_confirmacion','cfdi_comprobante_tipo_de_comprobante',
      'cfdi_complementoFechaTimbrado','cfdi_complementoUUID','articulos_recibidos','total_articulos','lugarRecepcionTipo','lugarRecepcionTipo','lugarRecepcionDireccion','status_autorizacion',
      'existe_orden_recepcion','proveedor_token','bloqueo_orden_recepcion','uuid_orden_recepcion','folio_orden_pago','fecha_contabilizacion_orden_pago','pagos_realizados_fecha_contabilizacion',
      'pagos_realizados_fecha_contabilizacion','existe_orden_pago'];
    
    this.searchComprasNotAutorized = ['token_compras','folio_compra','fecha_contabilizacion','proveedor_folio','proveedor_nombre','proveedor_nombre_comercial','compra_a_credito',
      'fecha_vencimiento','compra_moneda','compra_subtotal','compra_descuento','compra_retenciones','compra_traslados','importe_total_compra','aplica_recepcion_facturas',
      'recibeFactura','cfdi_comprobante_version','cfdi_comprobante_serie','cfdi_comprobante_folio','cfdi_comprobante_fecha','cfdi_comprobante_forma_de_pago','cfdi_comprobante_metodo_de_pago',
      'cfdi_comprobante_subtotal','cfdi_comprobante_moneda','cfdi_comprobante_tipo_de_cambio','cfdi_comprobante_total','cfdi_comprobante_confirmacion','cfdi_comprobante_tipo_de_comprobante',
      'cfdi_complementoFechaTimbrado','cfdi_complementoUUID','articulos_recibidos','total_articulos','lugarRecepcionTipo','lugarRecepcionTipo','lugarRecepcionDireccion','status_autorizacion',
      'existe_orden_recepcion','proveedor_token','bloqueo_orden_recepcion','uuid_orden_recepcion','folio_orden_pago','fecha_contabilizacion_orden_pago','pagos_realizados_fecha_contabilizacion',
      'pagos_realizados_fecha_contabilizacion','existe_orden_pago'];
      
    this.searchComprasAutorized = ['token_compras','folio_compra','fecha_contabilizacion','proveedor_folio','proveedor_nombre','proveedor_nombre_comercial','compra_a_credito',
      'fecha_vencimiento','compra_moneda','compra_subtotal','compra_descuento','compra_retenciones','compra_traslados','importe_total_compra','aplica_recepcion_facturas',
      'recibeFactura','cfdi_comprobante_version','cfdi_comprobante_serie','cfdi_comprobante_folio','cfdi_comprobante_fecha','cfdi_comprobante_forma_de_pago','cfdi_comprobante_metodo_de_pago',
      'cfdi_comprobante_subtotal','cfdi_comprobante_moneda','cfdi_comprobante_tipo_de_cambio','cfdi_comprobante_total','cfdi_comprobante_confirmacion','cfdi_comprobante_tipo_de_comprobante',
      'cfdi_complementoFechaTimbrado','cfdi_complementoUUID','articulos_recibidos','total_articulos','lugarRecepcionTipo','lugarRecepcionTipo','lugarRecepcionDireccion','status_autorizacion',
      'existe_orden_recepcion','proveedor_token','bloqueo_orden_recepcion','uuid_orden_recepcion','folio_orden_pago','fecha_contabilizacion_orden_pago','pagos_realizados_fecha_contabilizacion',
      'pagos_realizados_fecha_contabilizacion','existe_orden_pago'];

    this.searchComprasPagadas = ['token_compras','folio_compra','fecha_contabilizacion','proveedor_folio','proveedor_nombre','proveedor_nombre_comercial','compra_a_credito',
      'fecha_vencimiento','compra_moneda','compra_subtotal','compra_descuento','compra_retenciones','compra_traslados','importe_total_compra','aplica_recepcion_facturas',
      'recibeFactura','cfdi_comprobante_version','cfdi_comprobante_serie','cfdi_comprobante_folio','cfdi_comprobante_fecha','cfdi_comprobante_forma_de_pago','cfdi_comprobante_metodo_de_pago',
      'cfdi_comprobante_subtotal','cfdi_comprobante_moneda','cfdi_comprobante_tipo_de_cambio','cfdi_comprobante_total','cfdi_comprobante_confirmacion','cfdi_comprobante_tipo_de_comprobante',
      'cfdi_complementoFechaTimbrado','cfdi_complementoUUID','articulos_recibidos','total_articulos','lugarRecepcionTipo','lugarRecepcionTipo','lugarRecepcionDireccion','status_autorizacion',
      'existe_orden_recepcion','proveedor_token','bloqueo_orden_recepcion','uuid_orden_recepcion','folio_orden_pago','fecha_contabilizacion_orden_pago','pagos_realizados_fecha_contabilizacion',
      'pagos_realizados_fecha_contabilizacion','existe_orden_pago'];

    this.searchComprasSinFactura = ['token_compras','folio_compra','fecha_contabilizacion','proveedor_folio','proveedor_nombre','proveedor_nombre_comercial','compra_a_credito',
      'fecha_vencimiento','compra_moneda','compra_subtotal','compra_descuento','compra_retenciones','compra_traslados','importe_total_compra','aplica_recepcion_facturas',
      'recibeFactura','cfdi_comprobante_version','cfdi_comprobante_serie','cfdi_comprobante_folio','cfdi_comprobante_fecha','cfdi_comprobante_forma_de_pago','cfdi_comprobante_metodo_de_pago',
      'cfdi_comprobante_subtotal','cfdi_comprobante_moneda','cfdi_comprobante_tipo_de_cambio','cfdi_comprobante_total','cfdi_comprobante_confirmacion','cfdi_comprobante_tipo_de_comprobante',
      'cfdi_complementoFechaTimbrado','cfdi_complementoUUID','articulos_recibidos','total_articulos','lugarRecepcionTipo','lugarRecepcionTipo','lugarRecepcionDireccion','status_autorizacion',
      'existe_orden_recepcion','proveedor_token','bloqueo_orden_recepcion','uuid_orden_recepcion','folio_orden_pago','fecha_contabilizacion_orden_pago','pagos_realizados_fecha_contabilizacion',
      'pagos_realizados_fecha_contabilizacion','existe_orden_pago'];

    this.searchComprasProgramadas = ['folio_prod','producto','periodicidadCompra','repeticionPeriodo','tipoPeriodo','fechaFinPeriodo','tipo_variabilidad','importe_minimo',
      'importe_maximo','folio_compra','fecha_registro_compra','forma_pago','metodo_pago','recibeFactura','compra_moneda','compra_a_credito','proveedor_folio','proveedor_nombre','importe_total_compra'];
  }

  cambioDeSeccion(tabIndex: string | number){
    const index_tabla = tabIndex.toString();
    switch (index_tabla) {
      case '1': if (this.compnotAutorizedArray.length === 0) this.listaComprasPorAtuth(); break;
      case '2': if (this.arrayAutorizedCompras.length === 0) this.listaComprasAutorizadas(); break;
      case '3': if (this.arrayComprasPagadas.length === 0) this.listaComprasPagadas(); break;
      case '4': if (this.listaComprasSinFactura.length === 0) this.listaComprasRecibeFacturaDespues(); break;
      case '5': if (this.listaOrdenesRecepcion.length === 0) this.listandoOrdenesRecepcionCompras(); break;
      case '6': if (this.arrayProrrateos.length === 0) this.listarProrrateosCompras(); break;
      case '7': if (this.arrayComprasProgramadas.length === 0) this.getListaComprasPriodicas(); break;
      case '8': if (this.listaDescuentos.length === 0) this.listarDescuentosCompras(); break;
      case '9': if (this.listaDevoluciones.length === 0) this.listarDevolucionesCompras(); break;
      default:
        break;
    }
  }

  getRespuestaRegistroBuy(){
    this.relInterna.mensajeCompraRegistro$.subscribe(
      (mensaje:any) => {
        if (mensaje == "nuevo_registro") {
          this.lista_general_compras('hoy');
        }
      }
    );
  }

  getRespuestaComprasDescargaExcel(){
    this.relInterna.mensajeCompraExcelDescarga$.subscribe(
      (mensaje:any) => {
        if (mensaje == "descarga_excel_buy") {
          this.descarga_excel_compras();
        }
      }
    );
  }

  recargaEstablecimientos(){
    this.estabServ.listaEstablecimientoscomplete().subscribe(
      response => {
        console.log(response.status);
        if (response.status == 'success') {
          this.arrayEstablecCompras = response.listaEstablecimientos;
          console.log(this.arrayEstablecCompras);
        }
      },
      error =>{
        console.log(error);
      }
    )
  }

  cargar_lista_compras() {
    this.lista_general_compras(this.indicadorComprasGeneral);
  }

  //registro general de compras realizadas

  lista_general_compras(filtro: 'hoy'|'esta_semana'|'este_mes'|'mes_anterior'|'otras_fechas'|'all_partidas'){
    this.indicadorComprasGeneral = filtro;
    let periodo_inicio = '';
    let periodo_fin = '';
    this.loading = true;
    
    if (filtro == 'otras_fechas') {
      var buy_otras_fechas = document.getElementById("buy_otras_fechas");
      if (this.rangoPeriodoCompras && this.rangoPeriodoCompras.length === 2) {
        const dateInicio = this.rangoPeriodoCompras[0];
        const dateFin = this.rangoPeriodoCompras[1];
        if (dateInicio && dateFin) {
          const validacionInicio = this.validator.filtroFecha(dateInicio.toISOString().split('T')[0]);
          const validacionFin = this.validator.filtroFecha(dateFin.toISOString().split('T')[0]);
          if (validacionInicio && validacionFin) {
            periodo_inicio = dateInicio.toISOString().split('T')[0];
            periodo_fin = dateFin.toISOString().split('T')[0];
            this.validator.correctoInputRow(buy_otras_fechas);
          } else {
            this.validator.errorInputRow(buy_otras_fechas);
            return;
          }
        } else {
          this.validator.errorInputRow(buy_otras_fechas);
          return;
        }
      } else {
        this.validator.errorInputRow(buy_otras_fechas);
        return;
      }
    }
 
    this._comprServ.listaGeneralCompras(filtro,periodo_inicio,periodo_fin).pipe(takeUntil(this.destruir$)).subscribe({
      next: (response) => this.procesarRespuesta(response),
      error: (err) => this.manejarError(err)
    });
  }

  private procesarRespuesta(response: any) {
    this.loading = false;
    if (response.status === 'success') {
      this.arrayComprasGeneral = response.compras;
      this.cd.detectChanges(); // Forzamos detección de cambios si es necesario
    } else {
      this.arrayComprasGeneral = []; // O manejar mensaje de "sin datos"
    }
  }

  private manejarError(error: any) {
    this.loading = false;
    console.error('Error al cargar compras:', error);
    this.arrayComprasGeneral = [];
  }

  descarga_excel_compras(){
    const columnas:ExcelColumnas[] = [
			{label: "folio de compra", field: "folio_compra", rowspan: 2, align: "left"},
			{label: this.translate.instant("fecha_cont"), field: "fecha_contabilizacion", rowspan: 2, align: "left"},
			{label: this.translate.instant("prov"), colspan: 3, align: "center",children:[
			  {label: "folio", field: "proveedor_folio", align: "left"},
			  {label: this.translate.instant("prov"), field: "proveedor_nombre", align: "left"},
			  {label: this.translate.instant("comercial_name"), field: "proveedor_nombre_comercial", align: "left"},
      ]},
			{label: "Compra a crédito", colspan: 2, align: "center",children:[
        {label: "Tipo", field: "compra_a_credito", align: "left"},
        {label: "Fecha de vencimiento", field: "fecha_vencimiento", align: "left"},
      ]},
			
      {label: this.translate.instant("currency"), field: "compra_moneda", rowspan: 2, align: "left"},
			{label: "Subtotal", field: "compra_subtotal", rowspan: 2, align: "right", translate: true},
			{label: "Descuento", field: "compra_descuento", rowspan: 2, align: "right"},
      {label: "Retenciones", field: "compra_retenciones", rowspan: 2, align: "right"},
			{label: "Traslados", field: "compra_traslados", rowspan: 2, align: "right", translate: true},
			{label: "Total", field: "importe_total_compra", rowspan: 2, align: "right"},
			
			{label: "Facturas (CFDI)", colspan: 16, align: "center",children:[
        {label: "Aplica recepción de facturas", field: "aplica_recepcion_facturas", align: "left"},
        {label: "recibió Factura", field: "recibeFactura", align: "left"},
        {label: "Versión", field: "cfdi_comprobante_version", align: "left"},
        {label: "Serie", field: "cfdi_comprobante_serie", align: "left"},
        {label: "Folio", field: "cfdi_comprobante_folio", align: "left"},
        {label: "Fecha", field: "cfdi_comprobante_fecha", align: "left"},
        {label: "f_pago", field: "cfdi_comprobante_forma_de_pago", align: "left"},
        {label: "m_pago", field: "cfdi_comprobante_metodo_de_pago", align: "left"},
        {label: "Subtotal", field: "cfdi_comprobante_subtotal", align: "right"},
        {label: "Moneda", field: "cfdi_comprobante_moneda", align: "left"},
        {label: "Tipo de cambio", field: "cfdi_comprobante_tipo_de_cambio", align: "right"},
        {label: "Total", field: "cfdi_comprobante_total", align: "right"},
        {label: "Confirmación", field: "cfdi_comprobante_confirmacion", align: "left"},
        {label: "Tipo de comprobante", field: "cfdi_comprobante_tipo_de_comprobante", align: "left"},
        {label: "Fecha de timbrado", field: "cfdi_complementoFechaTimbrado", align: "left"},
        {label: "UUID", field: "cfdi_complementoUUID", align: "left"},
      ]},
			
			{label: "Orden de recepción", colspan: 3, align: "center",children:[
        {label: "Articulos recibidos", field: "articulos_recibidos_comparativa", align: "left"},
        {label: "Lugar de recepción", field: "lugarRecepcionComplete", align: "left"},
        {label: "Orden de recepción", field: "folio_orden_recepcion", align: "left"},
      ]},
      
			{label: "Orden de pago", colspan: 2, align: "center",children:[
        {label: "Orden de pago", field: "orden_pago_complete", align: "left"},
        {label: "Pago realizado", field: "pagos_realizados_complete", align: "left"}
      ]},
    ];
    this.servXlsx.descarga_xlsx_documento(this.arrayComprasGeneral,columnas,'Compras','Registro general de compras realizadas.xlsx');
  }

  //compras por autorizar
  listaComprasPorAtuth(){
    this._comprServ.listaComprasNoAturizadas().subscribe(
      response => {
        if (response.status == 'success') {
          this.compnotAutorizedArray = response.compras;
          console.log(this.compnotAutorizedArray);
        }
      },
      error => {
        console.log(error);
      }
    );
  }

  //compras autorizadas
  listaComprasAutorizadas(){
    this._comprServ.listaComprasAutorizadas().subscribe(
      response => {
        if (response.status == 'success') {
          this.arrayAutorizedCompras = response.compras;
          console.log(this.arrayAutorizedCompras);
        }
      },
      error => {
        console.log(error);
      }
    );
  }

  //compras pagadas
  listaComprasPagadas(){
    this._comprServ.listaComprasPagadas().subscribe(
      response => {
        if (response.status == 'success') {
          this.arrayComprasPagadas = response.compras;
          console.log(this.arrayComprasPagadas);
        }
      },
      error => {
        console.log(error);
      }
    );
  }

  //recepción de facturas
  listaComprasRecibeFacturaDespues(){
    this._comprServ.listaComprasRecibeFacturaDespues().subscribe(
      response => {
        if (response.status == 'success') {
          console.log(response);
          this.listaComprasSinFactura = response.compras;
          console.log(this.listaComprasSinFactura);
        }
      },
      error => {
        console.log(error);
      }
    );
  }

  //recepción de articulos
  listandoOrdenesRecepcionCompras(){
    this._comprServ.listaComprasRecepcionOrden('all_partidas','','').subscribe(
      response => {
        if (response.status == 'success') {
          console.log(response);
          this.listaOrdenesRecepcion = response.compras;
          console.log(this.listaOrdenesRecepcion);
        }
      },
      error => {
        console.log(error);
      }
    );
  }

  //prorrateos
  listarProrrateosCompras(){
    this._comprServ.listaProrrateos().subscribe(
      response => {
        if (response.status == 'success') {
          console.log(response);
          this.arrayProrrateos = response.datosProrrateo;
          console.log(this.arrayProrrateos);
        }
      },
      error => {
        console.log(error);
      }
    );
  }

  infoProrrateo(token_prorrateo:any){
    this.relInterna.mensajeComprasProrrateos(token_prorrateo);
    this.tokenComprasProrrateo = token_prorrateo;
    this.verDialogoProrrateo = true;
  }

  //compras programadas
  getListaComprasPriodicas(){
    this._comprServ.getListaComprasPeriodicas().subscribe(
      response => {
        if (response.status == 'success') {
          console.log(response);
          this.arrayComprasProgramadas = response.compras;
        }
      },
      error => {
        console.log(error);
      }
    );
  }

  //Descuentos
  listarDescuentosCompras(){
    this._comprServ.listaComprasDevoluciones().subscribe(
      response => {
        if (response.status == 'success') {
          this.listaDescuentos = response.compras;
          console.log(this.listaDescuentos);
        }
      },
      error => {
        console.log(error);
      }
    );
  }

  //Descuentos y devoluciones
  seleccionaTipoDevolucion(event:any){
    const validacion = event.value != "" && this.validator.filtroAlfaNumerico(event.value);
    this.tipo_devolucion = validacion ? event.value : '';
    validacion ? this.validator.correctoInputRow(event) : this.validator.errorInputRow(event);
  }

  seleccionaCompraDevolucion(event:any){
    const buy = this.arrayComprasGeneral.find((row:any) => row.folio_compra === event.value);
    const validacion = event.value != "" && this.validator.filtroAlfaNumerico(event.value);
    this.compra_selected = validacion ? buy.token_compras : '';
    validacion ? this.validator.correctoInputRow(event) : this.validator.errorInputRow(event);
    validacion ? this.compraDesgloseDevolucion(buy.token_compras) : null;
  }

  compraDesgloseDevolucion(token_compras:any){
    this._comprServ.detalleComprasAutorizadas(token_compras).subscribe(
      response => {
        if (response.status == 'success') {
          console.log(response.compras);
          this.arrayDetalleCompra = response.compras;
          response.compras.forEach((row:any) => {
            this.proveedor_selected = row.proveedor_token;
            this.arrayArticulos = row.articulos;
            console.log(this.arrayArticulos);
          });
        }
      },
      error => {
        console.log(error);
      }
    );
  }

  cantidadCompraArticulo(event:any,token_articulo:any,token_detcompra:any){
    const art = this.arrayArticulos.find((row:any) => row.token_articulo === token_articulo && row.token_detcompra === token_detcompra);
    art.cantidad = event.value;
    const validacion = event.value != "" && this.validator.filtroNum(event.value) == true && typeof art !== 'undefined' && art.cantidad <= art.cantidad_background;
    validacion ? this.validator.correctoInputRow(event) : this.validator.errorInputRow(event);
  }

  validaObservaciones(event:any){
    const validacion = event.value != '' && this.validator.filtroAlfaNumerico(event.value); 
    this.observaciones = validacion ? event.value : '';
    validacion ? this.validator.correctoInputRow(event) : this.validator.errorInputRow(event);
  }

  validateCheckDevolucion(token_articulo:any,token_detcompra:any): boolean {
    const art = this.arrayArticulos.find((row:any) => row.token_articulo === token_articulo && row.token_detcompra === token_detcompra);
    const validacion_cant = art.cantidad != 0 && this.validator.filtroNum(art.cantidad) == true && typeof art !== 'undefined' && art.cantidad <= art.cantidad_background;
    return art.lo_pedido != null && art.llegoTiempo != null && art.buenEstado != null && art.calidadRecepcion != null && art.observaciones != null && validacion_cant;
  }

  seleccionaCompraArticulo(event:any,token_articulo:any,token_detcompra:any) {
    const art = this.arrayArticulos.find((row:any) => row.token_articulo === token_articulo && row.token_detcompra === token_detcompra);
    art.seleccionado = event.checked ? true : false;
    console.log(art);
  }

  validaEstablecimientoDevolucion(event:any){
    const estab = this.arrayEstablecCompras.find((row:any) => row.estab_folio === event.value);
    const validacion = event.value != '' && this.validator.filtroAlfaNumerico(event.value); 
    this.establecimiento_selected = validacion ? estab.token_establecimiento : '';
    validacion ? this.validator.correctoInputRow(event) : this.validator.errorInputRow(event);
  }

  get validaDevolucionRegistro():Boolean{
    const validacion_tipo_devolucion = this.tipo_devolucion != "" && this.validator.filtroAlfaNumerico(this.tipo_devolucion) == true;
    const validacion_compra_selected = this.compra_selected != "";
    const validacion_proveedor_selected = this.proveedor_selected != "";
    const validacion_articulo_selected = this.arrayArticulos.filter((row:any) => row.seleccionado === true);
    const validacion_establecimiento_selected = this.establecimiento_selected != '';
    const validacion_observaciones = this.observaciones != '';
    return validacion_tipo_devolucion && validacion_compra_selected && validacion_proveedor_selected && validacion_articulo_selected.length > 0 && validacion_establecimiento_selected && validacion_observaciones;
  }

  registraDevolucion(){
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
        this._comprServ.comprasRegistrarDevolucion(
          this.tipo_devolucion,
          this.compra_selected,
          this.proveedor_selected,
          this.arrayArticulos.filter((row:any) => row.seleccionado === true),
          this.establecimiento_selected,
          this.observaciones,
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
              })
              location.reload();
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
          error => {
            console.log(error);
          }
        );
      }
    })
  }

  listarDevolucionesCompras(){
    this._comprServ.listaComprasDevoluciones().subscribe(
      response => {
        if (response.status == 'success') {
          this.listaDevoluciones = response.compras;
          console.log(this.listaDevoluciones);
        }
      },
      error => {
        console.log(error);
      }
    );
  }

  abreDesgloseDevoluciones(row:any){
    this.seccionDevolucionDesglose = this.seccionDevolucionDesglose === row ? null : row;
  }

  autorizaDevolucion(token_compras_devoluciones:any){
    Swal.fire({
      title: this.translate.instant("swal_attenc"),
      text: this.translate.instant("swal_update"),
      icon: 'warning',
      confirmButtonColor: '#388E3C',
      confirmButtonText: this.translate.instant("swal_yes_update"),
      showCancelButton: true,
      cancelButtonColor: '#D32F2F',
      cancelButtonText: this.translate.instant("swal_cancel"),
    }).then((result) => {
      if (result.isConfirmed) {
        this._comprServ.autorizarComprasDevoluciones(token_compras_devoluciones).subscribe(
          response => {
            let translate_response = this.translate.instant(response.message);
            if (response.status == 'success') {
              Swal.fire({
                position:'center',
                icon: 'success',
                title: translate_response,
                showConfirmButton:false,
                timer: 3000
              })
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
          error => {
            console.log(error);
          }
        )
      }
    })
  }

  cancelaDevolucion(token_compras_devoluciones:any){
    Swal.fire({
      title: this.translate.instant("swal_attenc"),
      text: this.translate.instant("swal_update"),
      icon: 'warning',
      confirmButtonColor: '#388E3C',
      confirmButtonText: this.translate.instant("swal_yes_update"),
      showCancelButton: true,
      cancelButtonColor: '#D32F2F',
      cancelButtonText: this.translate.instant("swal_cancel"),
    }).then((result) => {
      if (result.isConfirmed) {
        this._comprServ.cancelarComprasDevoluciones(token_compras_devoluciones).subscribe(
          response => {
            let translate_response = this.translate.instant(response.message);
            if (response.status == 'success') {
              Swal.fire({
                position:'center',
                icon: 'success',
                title: translate_response,
                showConfirmButton:false,
                timer: 3000
              })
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
          error => {
            console.log(error);
          }
        )
      }
    })
  }

  //notas de crédito
  guardarNota() {
    console.log(this.notaForm.value);
  }

  showCompraSeleccionadaDesglose(token_compras:any,folio_compra:any) {
    this.ver_seccion_compra_desglose = true;
    this.desglose_compra_folio = folio_compra;
    this.relInterna.mensajeComprasDesglose("ver_desglose_compra",token_compras);
  }

  compra_realizada_openform_cancelacion(cBuy: any) {
    this.compra_window_cancelacion = true;
    this.cancelacion_compra_token = cBuy.token_compras;
    this.cancelacion_compra_folio = cBuy.folio_compra;
    this.limpia_form_cancelacion();
  }

  limpia_form_cancelacion() {
    this.viewNewCancelacionForm = true;
    this.cancelacion_fecha_contabilizacion = "";
    this.cancelacion_observaciones = "";
  }

  cancel_fecha_contabilizacion(event:any): void {
    const validacion = event.value != "" && this.validator.filtroFecha(event.value); 
    this.cancelacion_fecha_contabilizacion = validacion ? event.value : '';
    validacion ? this.validator.correctoInputRow(event) : this.validator.errorInputRow(event);
    console.log(this.cancelacion_fecha_contabilizacion);
  }

  keyupObservacionCancelacion(event:any){
    const validacion = event.value != "" && this.validator.filtroAlfaNumerico(event.value) && event.value.length >= 4;
    this.cancelacion_observaciones = validacion ? event.value : "";
    validacion ? this.validator.correctoInputRow(event) : this.validator.errorInputRow(event);
  }

  get validaRegSoliCancelBuy():Boolean{
    const OKFechaCont = this.cancelacion_fecha_contabilizacion != "" && this.validator.filtroFecha(this.cancelacion_fecha_contabilizacion);
    const OKObservaciones = this.cancelacion_observaciones != '' && this.validator.filtroAlfaNumerico(this.cancelacion_observaciones);

    return this.cancelacion_compra_token != '' && OKFechaCont && OKObservaciones;
  }

  compra_solicitar_cancelacion(form: { reset: () => void; }):void{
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
        this.viewNewCancelacionForm = false;
        this._comprServ.compmrasSolicitarCancelacion(this.cancelacion_compra_token,this.cancelacion_fecha_contabilizacion,this.cancelacion_observaciones).subscribe(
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
              form.reset();
              this.compra_window_cancelacion = false;
              this.limpia_form_cancelacion();
              this.cargar_lista_compras();
            }
            if (response.status == 'error') {
              Swal.fire({
                position: 'top-end',
                icon: 'warning',
                title: translate_response,
                showConfirmButton: false,
                timer: 3000
              })
            }
          },
          error => { console.log(error); }
        );
      }
    });
  }

  showCompraSeleccionadaSeguimientoOrdenRecepcion(token_compras:any,folio_compra:any) {
    this.ver_seccion_compra_recepcion = true;
    this.desglose_compra_folio = folio_compra;
    this.relInterna.mensajeComprasDesglose("ver_desglose_compra",token_compras);
  }

  showCompraSeleccionadaSeguimientoOrdenPago(token_compras:any,folio_compra:any) {
    this.ver_seccion_compra_pagos = true;
    this.desglose_compra_folio = folio_compra;
    this.relInterna.mensajeComprasDesglose("ver_desglose_compra",token_compras);
  }

  //autorizacion o cancelacion de compra
  autorizaCompra(token_compras:any){
    Swal.fire({
      title: this.translate.instant("swal_attenc"),
      text: this.translate.instant("swal_update"),
      icon: 'warning',
      confirmButtonColor: '#388E3C',
      confirmButtonText: this.translate.instant("swal_yes_update"),
      showCancelButton: true,
      cancelButtonColor: '#D32F2F',
      cancelButtonText: this.translate.instant("swal_cancel"),
    }).then((result) => {
      if (result.isConfirmed) {
        this._comprServ.autorizaCompra(token_compras).subscribe(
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
              this.cargar_lista_compras();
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
          error => {
            console.log(error);
          }
        )
      }
    })
  }

  //orden de recepción
  generar_orden_recepcion(token_compras:any,token_cat_proveedores:any){
    Swal.fire({
      title: this.translate.instant("swal_attenc"),
      text: this.translate.instant("swal_update"),
      icon: 'warning',
      confirmButtonColor: '#388E3C',
      confirmButtonText: this.translate.instant("swal_yes_update"),
      showCancelButton: true,
      cancelButtonColor: '#D32F2F',
      cancelButtonText: this.translate.instant("swal_cancel"),
    }).then((result) => {
      if (result.isConfirmed) {
        this._comprServ.registraOrdenRecepcionCompra(token_compras,token_cat_proveedores).subscribe(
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
              this.cargar_lista_compras();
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
          error => {
            console.log(error);
          }
        )
      }
    })
  }

  activar_orden_recepcion(token_compras:any,uuid_orden_recepcion:any){
    Swal.fire({
      title: this.translate.instant("swal_attenc"),
      text: this.translate.instant("swal_update"),
      icon: 'warning',
      confirmButtonColor: '#388E3C',
      confirmButtonText: this.translate.instant("swal_yes_update"),
      showCancelButton: true,
      cancelButtonColor: '#D32F2F',
      cancelButtonText: this.translate.instant("swal_cancel"),
    }).then((result) => {
      if (result.isConfirmed) {
        this._comprServ.activaOrdenRecepcionCompra(token_compras,uuid_orden_recepcion).subscribe(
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
              this.cargar_lista_compras();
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
          error => {
            console.log(error);
          }
        )
      }
    })
  }

  //orden de pago
  generar_orden_pago(token_compras:any,token_cat_proveedores:any){
    Swal.fire({
      title: this.translate.instant("swal_attenc"),
      text: this.translate.instant("swal_update"),
      icon: 'warning',
      confirmButtonColor: '#388E3C',
      confirmButtonText: this.translate.instant("swal_yes_update"),
      showCancelButton: true,
      cancelButtonColor: '#D32F2F',
      cancelButtonText: this.translate.instant("swal_cancel"),
    }).then((result) => {
      if (result.isConfirmed) {
        this._comprServ.registraOrdenPagoCompra(token_compras,token_cat_proveedores).subscribe(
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
              this.cargar_lista_compras();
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
          error => {
            console.log(error);
          }
        )
      }
    })
  }

  activar_orden_pago(token_compras:any,token_orden_pago:any){
    Swal.fire({
      title: this.translate.instant("swal_attenc"),
      text: this.translate.instant("swal_update"),
      icon: 'warning',
      confirmButtonColor: '#388E3C',
      confirmButtonText: this.translate.instant("swal_yes_update"),
      showCancelButton: true,
      cancelButtonColor: '#D32F2F',
      cancelButtonText: this.translate.instant("swal_cancel"),
    }).then((result) => {
      if (result.isConfirmed) {
        this._comprServ.activaOrdenPagoCompra(token_compras,token_orden_pago).subscribe(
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
              this.cargar_lista_compras();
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
          error => {
            console.log(error);
          }
        )
      }
    })
  }

  //cancelacion de compras
  cancelaCompra(token_compras:any){
    Swal.fire({
      title: this.translate.instant("swal_attenc"),
      text: this.translate.instant("swal_update"),
      icon: 'warning',
      confirmButtonColor: '#388E3C',
      confirmButtonText: this.translate.instant("swal_yes_update"),
      showCancelButton: true,
      cancelButtonColor: '#D32F2F',
      cancelButtonText: this.translate.instant("swal_cancel"),
    }).then((result) => {
      if (result.isConfirmed) {
        this._comprServ.cancelaCompra(token_compras).subscribe(
          response => {
            let translate_response = this.translate.instant(response.message);
            if (response.status == 'success') {
              Swal.fire({
                position:'center',
                icon: 'success',
                title: translate_response,
                showConfirmButton:false,
                timer: 3000
              })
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
          error => {
            console.log(error);
          }
        )
      }
    })
  }

  ngOnDestroy() {
    this.destruir$.next();
    this.destruir$.complete();
  }
}