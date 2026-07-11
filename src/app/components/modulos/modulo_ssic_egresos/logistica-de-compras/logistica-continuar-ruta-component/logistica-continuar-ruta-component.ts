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
import { forkJoin } from 'rxjs';

interface Hito {
  clave: string;
  valor: string;
}

@Component({
  selector: 'logistica_continuar_ruta',
  standalone: false,
  templateUrl: './logistica-continuar-ruta-component.html',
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
    '../../egresos.css',
    './logistica-continuar-ruta-component.css'
  ]
})
export class LogisticaContinuarRutaComponent implements OnInit, OnDestroy{
  public logistica_seguimiento_token:string = "";
  listaCFDICartaPorteUUID: any = [];
  // Variables de control de la vista (similares a tu entorno actual)
  public view_form_inicio_logistica: boolean = true;
  //Subscription
  private subs: Subscription = new Subscription();
  //modelo de datos
  public logisticBuyModel:logisticaCompraModelo;
  //transito
  transito_detalle: any = [];
  transito_unidades: any = [];
  expandRowsProductos: { [s: string]: boolean } = {};

  listado_original_articulos: any = [];
  listado_articulos_procesos: any = [];
  unidadesAnterioresReferencia: any = [];

  public compra_fecha_tentativa_salida:string = '';
  //direcciones
  public direccionDestinoMisAlmacenes: string = '';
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
    carta_porte_relacionada: '',
    dataCFDIComplemento_carta_porte_obj: [],
    articulos: [],
    articulos_seleccionados: []  
  }];
  
  searchUbicaciones: any = [];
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
    this.phoneForm[0] = this.fb.group({
      telefono: ['', [Validators.required]]
    });
    this.logisticBuyModel = new logisticaCompraModelo('','','','','',this.listaTransportes);
  }

  @Input() set seguimiento_token(value: string) {
    if (value) {
      this.logistica_seguimiento_token = value;
      this.listaCartasPorteLogistica();
      this.verInfoCompra();
    }
  }

  ngOnInit(): void {
    this.dataCFDIBuscarConcepto = ['num_lista', 'NoIdentificacion', 'ObjetoImp', 'ClaveProdServ', 'Cantidad', 'ClaveUnidad', 'Unidad', 'Descripcion', 'ValorUnitario', 'Descuento',
      'Importe', 'TotalRetenciones', 'TotalTraslados', 'Subtotal', 'Impuestos', 'retenciones', 'expandedRowsRetenciones',
      'traslados', 'expandedRowsTraslados', 'traslados_llenados', 'articulo_homologado_iva',
      'articulo_homologado_registro_tipo', 'articulo_homologado_token', 'articulo_homologado_view',
      'articulo_homologado_nombre', 'articulo_homologado_logotipo', 'articulo_homologado_clasificacion', 'articulo_homologado_identificador', 'articulo_homologado_serie_bool',
      'articulo_homologado_serie_view', 'articulo_homologado_serie_token', 'articulo_homologado_serie_numero', 'articulo_homologado_lote_bool', 'articulo_homologado_lote_view',
      'articulo_homologado_lote_token', 'articulo_homologado_lote_numero', 'articulo_homologado_pedimento_bool', 'articulo_homologado_pedimento_view', 'articulo_homologado_pedimento_token',
      'articulo_homologado_pedimento_numero', 'articulo_homologado_view_uso', 'articulo_homologado_uso', 'articulo_homologado_efecto_fiscal', 'articulo_homologado_view_activos',
      'articulo_homologado_activoFijo', 'articulo_homologado_activoDiferido', 'articulo_homologado_prorratea', 'articulo_homologado_gastos_rel', 'articulo_homologado_periodicidad_view',
      'articulo_homologado_periodicidadPc', 'articulo_homologado_iteracionPc', 'articulo_homologado_periodoDetIndPc', 'articulo_homologado_fechaFinPc', 'articulo_homologado_tipoImporteVi',
      'articulo_homologado_monedaVi', 'articulo_homologado_monedaDecimalesVi', 'articulo_homologado_importeMinVi', 'articulo_homologado_importeMaxVi', 'articulo_homologado_periodicidad_reg', 'activa_desglose'];
  }

  listaCartasPorteLogistica() {
    this.logisticaService.logisticaCompraCartasPorte().subscribe(
      response => {
        if (response.status == 'success') {
          this.listaCFDICartaPorteUUID = response.cartas_porte;
          console.log(this.listaCFDICartaPorteUUID);
        }
      }
    )
  }

  verInfoCompra() {
    this.logisticaService.obtenerUbicacionesSinEntrega(this.logistica_seguimiento_token).subscribe(
      response => {
        if (response.status == 'success') {
          this.transito_detalle = response.logisticaTransito;
          this.transito_unidades = response.unidadesRegistradas;
          this.cd.detectChanges();
        }
      }
    )
  }

  continuarRuta(lUbi:any) {
    //compra.token_compras,compra.folio_compra
  }

  ngOnDestroy(): void {
    this.subs.unsubscribe();
  }
}
