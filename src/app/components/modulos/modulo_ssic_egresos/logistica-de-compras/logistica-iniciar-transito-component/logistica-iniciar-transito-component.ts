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
import { Subscription } from 'rxjs';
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
  listaTipoTransporte: any = [
    { clave: "terrestre", valor: "Terrestre (Camión/Tráiler)" },
    { clave: "maritimo", valor: "Marítimo (Buque/Contenedor)" },
    { clave: "aereo", valor: "Aéreo (Avión)" }
  ];

  // Variables de control de la vista (similares a tu entorno actual)
  public view_form_inicio_logistica: boolean = true;
  public esHitoInicial: boolean = true;
  
  // Datos maestros de la compra (Mock/Simulados del flujo general)
  public compraId: number = 105; 
  public compra_fecha_tentativa_salida: string = '2026-05-25';
  public direccionProveedor: string = 'Av. Industrias #450, Monterrey, NL, México';
  public direccionDestinoCliente: string = 'Almacén Central SOS, Chalco, EdoMex, México';

  // Formulario Maestro
  public trackingForm!: FormGroup;

  // Catálogo estandarizado de hitos estilo Marketplace
  public listaHitos: Hito[] = [
    { clave: 'RECOLECTADO', valor: '📦 RECOLECTADO (Salida inicial del proveedor)' },
    { clave: 'EN_TRANSITO', valor: '🚚 EN TRÁNSITO (Ruta intermedia)' },
    { clave: 'TRANSBORDO',  valor: '✈️ TRANSBORDO (Cambio de medio/unidad)' },
    { clave: 'ENTREGADO',   valor: '🏁 ENTREGADO (Arribo final a almacén)' }
  ];

  // Listado de artículos base de la orden de compra que se distribuirán
  private articulosCompraBase: any[] = [
    { articulo_descripcion: 'Varilla Corrugada 3/8"', cantidad: 10000, unidad_medida: 'KG', efecto_fiscal: 'Gravado', sku: '', upc: '' },
    { articulo_descripcion: 'Cemento Portland Gris', cantidad: 200, unidad_medida: 'Sacos', efecto_fiscal: 'Gravado', sku: '', upc: '' }
  ];

  detalleCompra: any = [];
  listado_articulos: any = [];
  public logisticBuyModel:logisticaCompraModelo;
  public compra_estab_direccion: string = '';
  private subs: Subscription = new Subscription();

  constructor(
    private logisticaService: LogisticaService,
    private validator: ValidatorServService,
    private _comprServ: ComprasServService,
    private translate: TranslateService,
    private relInterna: ComunicacionInternaService,
    private servXlsx: DescargaExcel,
    private cd: ChangeDetectorRef,
    private messageService: MessageService,
    private fb: FormBuilder
  ) {
    this.translate.setDefaultLang('en');
    //this.phoneForm = this.fb.group({
    //  telefono: ['', [Validators.required]]
    //});
    this.logisticBuyModel = new logisticaCompraModelo('','','','','','','','','','','','','','','','','','');
  }

  @Input() set tokenCompra(value: string) {
    if (value) {
      this.logisticBuyModel.compra_relacionada_token = value;
      this.verfInfoCompra();
    }
  }

  ngOnInit(): void {
    this.initForm();
    // Al arrancar, inicializamos el formulario con el primer camión obligatorio
    this.anadirTransporte();
  }

  verfInfoCompra() {
    this.subs.add(
      this.logisticaService.logisticaCompraDesglosePartidas(this.logisticBuyModel.compra_relacionada_token).subscribe(response => {
        if (response.status === 'success') {
          this.detalleCompra = response.compra;
          this.listado_articulos = [];
          response.compra.forEach((buy: any) => {
            this.compra_fecha_tentativa_salida = buy.fecha_tentativa_salida;
            this.compra_estab_direccion = buy.recepcion_estab_direccion;
            this.listado_articulos = buy.compra_partidas;
          });
          this.cd.detectChanges();
        }
      })
    );
  }

  /**
   * 1. Inicializa la estructura de la Cabecera Global del Formulario
   */
  private initForm(): void {
    this.trackingForm = this.fb.group({
      compra_relacionada: [this.compraId, [Validators.required]],
      estado_alcanzado: ['RECOLECTADO', [Validators.required]],
      fecha_real_salida: [new Date().toISOString().split('T')[0], [Validators.required]],
      fecha_tentativa_llegada: ['', [Validators.required]],
      observaciones: [''],
      empresa_vinculada: [1, [Validators.required]], // ID de la empresa SOS activa
      usuario_registra: [12, [Validators.required]], // ID del usuario autenticado
      // Aquí vive el FormArray que lee el @for del HTML
      transportes: this.fb.array([]) 
    });
  }

  /**
   * 2. Getter para acceder de forma rápida y tipada al FormArray de transportes en la vista
   */
  get transportesArray(): FormArray {
    return this.trackingForm.get('transportes') as FormArray;
  }

  /**
   * 3. Crea dinámicamente un bloque de formulario (FormGroup) para una unidad de transporte
   */
  private crearTransporteGroup(): FormGroup {
    return this.fb.group({
      tipo_transporte: ['TERRESTRE', [Validators.required]],
      operador_nombre: ['', [Validators.required, Validators.maxLength(150)]],
      operador_telefono: ['', [Validators.maxLength(25)]],
      identificador_principal: ['', [Validators.required]], // Placas / Contenedor / Guía
      identificador_secundario: [''],                        // Remolque / Booking / Vuelo
      permiso_autorizacion: [''],
      
      // Direcciones inmutables por camión (precargadas por defecto)
      direccion_origen: [this.direccionProveedor, [Validators.required]],
      direccion_destino_especifica: [this.direccionDestinoCliente, [Validators.required]],
      
      // Archivos guardados temporalmente en base64 o string-url después de subirse
      cfdi_xml_url: [null],
      cfdi_pdf_url: [null],
      
      // Sub-arreglo de artículos asignados de forma exclusiva a este camión específico
      articulos: this.fb.array(this.generarPartidasArticulos())
    });
  }

  /**
   * 4. Genera las filas de la tabla de artículos clonando el catálogo base de la compra
   */
  private generarPartidasArticulos(): FormGroup[] {
    return this.articulosCompraBase.map(art => {
      return this.fb.group({
        articulo_descripcion: [art.articulo_descripcion, [Validators.required]],
        cantidad: [0, [Validators.required, Validators.min(0.0001)]], // El operador dividirá la carga manualmente
        unidad_medida: [art.unidad_medida],
        efecto_fiscal: [art.efecto_fiscal],
        sku: [art.sku],
        upc: [art.upc]
      });
    });
  }

  /**
   * 5. Acciones públicas para agregar o quitar camiones desde los botones del HTML
   */
  public anadirTransporte(): void {
    this.transportesArray.push(this.crearTransporteGroup());
  }

  public removerTransporte(index: number): void {
    if (this.transportesArray.length > 1) {
      this.transportesArray.removeAt(index);
    }
  }

  /**
   * 6. Helper para que la tabla interna de artículos de cada camión pueda ser leída por el *ngFor
   */
  public getArticulosControl(transporteIdx: number): any[] {
    const transporteGroup = this.transportesArray.at(transporteIdx) as FormGroup;
    return (transporteGroup.get('articulos') as FormArray).controls;
  }

  /**
   * 7. Escucha los cambios de Hito (Si es intermedio, bloquea los campos SKU/UPC en la vista)
   */
  public onHitoChange(hitoSeleccionado: string): void {
    this.esHitoInicial = (hitoSeleccionado === 'RECOLECTADO');
    
    // Lógica inteligente: Si no es el hito inicial, consultamos al backend de Laravel
    // para traer el destino anterior inmediato y setearlo como nuevo origen automático
    if (!this.esHitoInicial) {
      //this.logisticaService.obtenerUltimoParadero(this.compraId).subscribe({
      //  next: (res: any) => {
      //    if (res && res.direccion_origen_sugerida) {
      //      // Recorremos cada camión del formulario y le inyectamos su nuevo origen heredado
      //      this.transportesArray.controls.forEach((trans) => {
      //        trans.get('direccion_origen')?.setValue(res.direccion_origen_sugerida);
      //      });
      //    }
      //  }
      //});
    }
  }

  /**
   * 8. Procesa la subida del XML de un camión específico usando el índice del arreglo
   */
  public subirXmlTransporte(event: any, idx: number): void {
    const file = event.target.files[0];
    if (file) {
      // Simulación de subida de archivo a tu API/Storage.
      // Al responder con éxito, guardamos la URL en el control del camión correspondiente
      //this.logisticaService.subirDocumentoTemporal(file).subscribe((urlTemporal: string) => {
      //  this.transportesArray.at(idx).get('cfdi_xml_url')?.setValue(urlTemporal);
      //  this.messageService.add({severity:'success', summary:'XML Cargado', detail:`Amparado al camión #${idx + 1}`});
      //});
    }
  }

  /**
   * 9. Envía el Payload compuesto directamente a tu API de Laravel
   */
  public registrarHitoLogistico(): void {
    if (this.trackingForm.invalid) {
      this.messageService.add({severity:'error', summary:'Error', detail:'Por favor llena todos los campos obligatorios antes de continuar.'});
      return;
    }

    const payloadUnificado = this.trackingForm.value;

    //this.logisticaService.registrarHitoMarketplace(payloadUnificado).subscribe({
    //  next: (response) => {
    //    this.messageService.add({
    //      severity: 'success', 
    //      summary: 'Hito Registrado', 
    //      detail: 'La línea de tiempo logística ha sido actualizada con éxito al estilo Marketplace.'
    //    });
    //    this.view_form_inicio_logistica = false; // Cerramos o limpiamos el modal/formulario
    //  },
    //  error: (error) => {
    //    this.messageService.add({
    //      severity: 'error', 
    //      summary: 'Fallo en Servidor', 
    //      detail: error.error?.message || 'Ocurrió un problema al procesar la transacción.'
    //    });
    //  }
    //});
  }

  ngOnDestroy(): void {
    //this.subs.unsubscribe();
  }
}
