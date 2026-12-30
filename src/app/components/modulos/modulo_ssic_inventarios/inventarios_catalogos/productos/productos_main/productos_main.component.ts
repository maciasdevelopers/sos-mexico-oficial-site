import { Component,OnInit, ElementRef, ViewEncapsulation, Renderer2, ViewChild, Input, HostListener, signal, ComponentFactoryResolver, ChangeDetectorRef, OnDestroy, NgZone} from '@angular/core';
import { Usuarios } from '../../../../../../modelos/Usuarios';
import { ProductosService } from '../../../../../../servicios/modulo_ssic_inventarios/productos.service';
import { TranslateService } from '@ngx-translate/core';
import Swal from 'sweetalert2';
import { ComunicacionInternaService } from '../../../../../../servicios/shared/communications/comunicacion-interna.service';
import { productoAngularModelo } from '../../../../../../modelos/productoAngularModelo';
import { ValidatorServService } from '../../../../../../servicios/shared/forms/validator-serv.service';
import { Table } from 'primeng/table';
import { DescargaExcel } from '../../../../../../servicios/shared/ui/descarga-excel';
import { ExcelColumnas } from '../../../../../../interfaces/ExcelColumnas';
import { Subject, takeUntil } from 'rxjs';
import { Html5Qrcode, Html5QrcodeScanner } from 'html5-qrcode';

@Component({
  selector: 'app-interno-egresos-catalogos-listaprod',
  templateUrl: './productos_main.component.html',
  standalone:false,
  styleUrls: [
    '../../../../../../styles/loading.css',
    '../../../../../../styles/listas_ps.css',
    '../../../../../../styles/dropdown.css',
    '../../../../../../styles/tabs.css',
    '../../../../../../styles/input_group.css',
    '../../../../../../styles/file_input.css',
    '../../../../../../styles/buttons.css',
    '../../../../../../styles/modals.css',
    '../../../../../../styles/cabecera.css',
    '../../../../../../styles/cards.css',
    '../../../../../../styles/clientes.css',
    '../../../../../../styles/collapsible.css',
    '../../../../../../styles/row.css',
    '../../../../../../styles/encabezados.css',
    '../../../../../../styles/buscador.css',
    '../../../../../../styles/radioButtons.css',
    '../../../../../../styles/paginador.css',
    '../../../../../../styles/landing.css',
    '../../../../../../styles/colores.css',
    '../../../../../../styles/field_header.css',
    '../../../../../../styles/switches.css',
    '../../../../../../styles/navegador.css',
    '../../../inventarios.css',
    './productos_main.component.css'
  ],
  encapsulation: ViewEncapsulation.None,
})

export class ProductosInventariosMainComponent implements OnInit, OnDestroy {
  loading_prod = false;
  
  //public usuario: Usuarios;
  public prdCategoriasWindow:boolean = false;
  public registroPrdInventarioWindow:boolean = false;
  public registroPrdMostradorWindow:boolean = false;
  public modelProd: productoAngularModelo;

  //productos
  buscarProductosTRUE:any = [];
  listaProductosTRUE:any = [];
  indicadorProductosList:'hoy'|'esta_semana'|'este_mes'|'mes_anterior'|'otras_fechas'|'all_partidas' = 'hoy';
  rangoPeriodoProductos: Date[] | undefined;

  public prodGeneralesWindow:boolean = false;
  public prodGeneralesToken:string = "";
  public prodGeneralesFolio:string = "";

  public prodMostradorWindow:boolean = false;
  public prodMostradorToken:string = "";
  public prodMostradorFolio:string = "";

  public prodAlmacenWindow:boolean = false;

  listaProductosFALSE:any = [];
  public listaPrdDeletedWindow:boolean = false;
  @ViewChild('productosTrueList') table_prod_gral!: Table;
  
  // Estado de modales QR y detalle de cliente
  windowQRScanToViewProd = false;
  windowProdViewQRGenerado = false;
  validateQRcodeProd = false;
  procesandoQrProd = false;

  readonly qrUrl = signal<string | null>(null);
  qrScanner?: Html5QrcodeScanner;

  private abrirModalTimer?: ReturnType<typeof setTimeout>;
  
  private destruir$ = new Subject<void>();

  //escaneo
  codigoLeido = '';
  error = '';
  buscando = false;
  escaneando = false;
  //articulo: ArticuloPorCodigo | null = null;

  private lectorQr: Html5Qrcode | null = null;
  private procesandoLectura = false;
  
  private buffer = '';
  private lastKeyTime = 0;
  public scan$ = new Subject<string>();
  private keydownListener = (e: KeyboardEvent) => this.handleKey(e);

  constructor(
    private translate:TranslateService,
    private productoServ: ProductosService,
    private relInterna:ComunicacionInternaService,
    private validator:ValidatorServService,
    private servXlsx:DescargaExcel,
    private ngZone: NgZone,
    private cd: ChangeDetectorRef
  ) {
    //this.usuario = new Usuarios(1,"","","","","","","",1,1,"","","","");
    this.modelProd = new productoAngularModelo('','','','','','','','','',0,0,'','','','','','','',false,false,false,'',0,'','','','',[]);
    this.ngZone.runOutsideAngular(() => {
      window.addEventListener('keydown', this.keydownListener);
    });
  }

  ngOnInit(): void {
    this.getRespuestaRegistroINVENT();
    this.getRespuestaRegistroMostrador();
    this.getRespuestaProductoGeneralesVer();
    this.getRespuestaProductoAlmacenamientoVer();
    this.getRespuestaMoveToPapelera();
    this.lista_general_productos();
    this.buscarProductosTRUE = [
      'folio_prod',
			'producto',
			'familia',
			'clasificacion',
			'genero',
			'marca',
			'stock_actual',
			'stock_minimo_registrado',
			'stock_maximo_registrado',
			'metodo_costeo',
			'unidad_medida_entrada_clave',
			'unidad_medida_salida_clave',
			'moneda_aplicable_clave',
			'uso_producto',
			'num_serie',
			'num_lote',
			'importado',
			'sat_clave_code',
			'costo_aplicable',
			'cuenta_contable',
			'modulo_destino',
      'modulo_mostrador',
      'ventanas',
      'token_cat_productos',
      'authorized',
      'authorized_fecha',
      'utilizado'
    ];
    this.scan$.pipe(takeUntil(this.destruir$)).subscribe((codigo_barras:string) => {
      console.log('Código escaneado:', codigo_barras);
      this.codigoLeido = codigo_barras;
      this.leerProductoByBarCODE(codigo_barras);
    });
  }
  
  private handleKey(event: KeyboardEvent): void {
    console.log("probando...");
    const now = Date.now();
    // Si pasan más de 50ms entre teclas, fue escritura manual; reinicia el buffer
    if (now - this.lastKeyTime > 50) {
      this.buffer = '';
    }
    this.lastKeyTime = now;

    if (event.key === 'Enter') {
      if (this.buffer.length > 2) {
        const code = this.buffer;
        this.buffer = '';
        this.ngZone.run(() => this.scan$.next(code));
      }
      return;
    }

    if (event.key.length === 1) {
      this.buffer += event.key;
    }
  }

  scanBarCodeProducto(event: Event): void {
    const input = event.target as HTMLInputElement;
    const codigo = input.value.trim();

    if (codigo) {
      console.log('Código escaneado:', codigo);
      input.value = ''; // Limpia para el siguiente escaneo
      this.leerProductoByBarCODE(codigo);
    }
  }

  leerProductoByBarCODE(codigo: string) {
    this.productoServ.inventariosDetalleByCodeBarras(codigo).subscribe(
      response => {
        //console.log(response);
        if (response.status === 'success') {
          //this.productoDetalleInfo = response.producto;
          response.producto.forEach((prod:any) => {
            console.log("producto: "+prod.producto)
          });
        }
      },
      error => {
        console.log(error);
      }
    )
  }
  
  verModalEscaneoQR(): void {
    this.resetEstadoQrProd();
    this.windowQRScanToViewProd = true;
  }
  
  onAbrirModalQrProd(): void {
    this.cancelarTimerApertura();
    this.resetEstadoQrProd();

    this.abrirModalTimer = setTimeout(() => {
      this.buscarScannProd();
    }, 0);
  }

  onCerrarModalQrProd(): void {
    this.cancelarTimerApertura();
    this.limpiarScanner();
    this.procesandoQrProd = false;
  }

  buscarScannProd(){
    this.limpiarScanner();
    this.procesandoQrProd = false;

    const config: any = {
      fps: 10,
      qrbox: { width: 250, height: 250 },
      rememberLastUsedCamera: true,
    };

    this.qrScanner = new Html5QrcodeScanner('viewScannerQrProd', config, false);

    this.qrScanner.render(
      (decodedText: string, decodedResult: any) =>
        this.scanYesProd(decodedText, decodedResult),
      (errorMessage: string) => this.onScanErrorProd(errorMessage)
    );
  }
  
  limpiarScanner(): void {
    if (this.qrScanner) {
      this.qrScanner.clear().catch(() => {});
      this.qrScanner = undefined;
    }
  }

  scanYesProd(decodedText:any, decodedResult:any) {
    const payload = String(decodedText ?? '').trim();
    if (!payload || this.procesandoQrProd) {
      return;
    }

    this.procesandoQrProd = true;
    this.limpiarScanner();
    
    this.productoServ.verificarQrProducto(payload).subscribe({
      next: (res: any) => {
        const tokenProducto = res?.data?.token_cat_productos;
        const folioProducto = res?.data?.folio_prod;
        if (res?.status === 'success' && tokenProducto) {
          this.validateQRcodeProd = true;
          this.prodGeneralesToken = tokenProducto;
          this.prodGeneralesFolio = folioProducto;
          this.procesandoQrProd = false;
          this.windowQRScanToViewProd = false;
          this.prodGeneralesWindow = true;
        } else {
          this.resetEstadoQrProd();
          this.notificarErrorQr('No se pudo validar el código QR del producto.');
        }
      },
      error: (err: any) => {
        this.resetEstadoQrProd();
        const msg =
          err?.error?.message ||
          'El código QR no es válido, fue alterado o el producto no está autorizado.';
        this.notificarErrorQr(msg);
      },
    });
  }

  onScanErrorProd(errorMessage:any) {
    console.log(`Code scan error = ${errorMessage}`);
  }

  reintentarEscaneoProd(): void {
    this.prodGeneralesWindow = false;
    this.resetEstadoQrProd();
    this.windowQRScanToViewProd = true;
    this.onAbrirModalQrProd();
  }

  private resetEstadoQrProd(): void {
    this.validateQRcodeProd = false;
    this.prodGeneralesWindow = false;
    this.prodGeneralesToken = "";
    this.procesandoQrProd = false;
  }

  private cancelarTimerApertura(): void {
    if (this.abrirModalTimer) {
      clearTimeout(this.abrirModalTimer);
      this.abrirModalTimer = undefined;
    }
  }

  private notificarErrorQr(mensaje: string): void {
    Swal.fire({
      icon: 'warning',
      title: 'Validación QR',
      text: mensaje,
      confirmButtonText: 'Aceptar',
    });
  }

  verWindowProdCategorias(){
    this.prdCategoriasWindow = true;
  }

  verWindowRegistroProdInventario(){
    this.registroPrdInventarioWindow = true;
  }
  
  verWindowRegistroProdMostrador(){
    this.registroPrdMostradorWindow = true;
  } 

  getRespuestaRegistroINVENT(){
    this.relInterna.mensajeProdInvent$.subscribe(
      (mensaje:any) => {
        if (mensaje == "producto registrado") {
          this.lista_general_productos();
        }
      }
    );
  }

  getRespuestaProductoGeneralesVer(){
    this.relInterna.mensajeVerGeneralesProd$.subscribe(
      (mensaje:any) => {
        //console.log(mensaje)
        if (mensaje == "ver producto mostra_vent") {
          this.relInterna.token_cat_productos$.subscribe(
            (mensaje_prod:any) => {
              this.verGeneralesMostraVentProd(mensaje_prod);
            }
          );
        } else if (mensaje == "ver producto") {
          this.relInterna.token_cat_productos$.subscribe(
            (mensaje_prod:any) => {
              this.verGeneralesProd(mensaje_prod);
            }
          );
        }
      }
    );
  }

  getRespuestaProductoAlmacenamientoVer(){
    this.relInterna.mensajeVerAlmacenamientoProd$.subscribe(
      (mensaje:any) => {
        //console.log(mensaje)
        if (mensaje == "ver producto") {
          this.relInterna.token_cat_productos$.subscribe(
            (mensaje_prod:any) => {
              this.verAlmacenamientoProd(mensaje_prod);
            }
          );
        }
      }
    );
  }

  getRespuestaRegistroMostrador(){
    this.relInterna.mensajeProdVMostrador$.subscribe(
      (mensaje:any) => {
        mensaje == "registro aprobado" ? this.lista_general_productos() : null;
      }
    );
  }

  getRespuestaMoveToPapelera(){
    this.relInterna.mensajeMoveToPepelera$.subscribe(
      (mensaje:any) => {
        mensaje == "registro eliminado" ? this.lista_general_productos() : null;
        mensaje == "registro eliminado" ? this.lista_productos_eliminados() : null;
      }
    );
  }

  lista_general_productos(){
    this.listProductosGeneral(this.indicadorProductosList);
  }

  listProductosGeneral(filtro: 'hoy'|'esta_semana'|'este_mes'|'mes_anterior'|'otras_fechas'|'all_partidas') {
    this.indicadorProductosList = filtro;
    this.loading_prod = true; // Recomendado activar loading_prod
    let periodo_inicio = '';
    let periodo_fin = '';

    if (filtro == 'otras_fechas') {
      var prod_gral_otras_fechas = document.getElementById("prod_gral_otras_fechas");
      if (this.rangoPeriodoProductos && this.rangoPeriodoProductos.length === 2) {
        const dateInicio = this.rangoPeriodoProductos[0];
        const dateFin = this.rangoPeriodoProductos[1];
        if (dateInicio && dateFin) {
          const validacionInicio = this.validator.filtroFecha(dateInicio.toISOString().split('T')[0]);
          const validacionFin = this.validator.filtroFecha(dateFin.toISOString().split('T')[0]);
          if (validacionInicio && validacionFin) {
            periodo_inicio = dateInicio.toISOString().split('T')[0];
            periodo_fin = dateFin.toISOString().split('T')[0];
            this.validator.correctoInputRow(prod_gral_otras_fechas);
          } else {
            this.validator.errorInputRow(prod_gral_otras_fechas);
            return;
          }
        } else {
          this.validator.errorInputRow(prod_gral_otras_fechas);
          return;
        }
      } else {
        this.validator.errorInputRow(prod_gral_otras_fechas);
        return;
      }
    }
    
    this.productoServ.productosCatGeneral(filtro,periodo_inicio,periodo_fin).pipe(takeUntil(this.destruir$)).subscribe({
      next: (response) => this.procesar_respuesta_producto(response),
      error: (err) => this.error_alerta_producto(err)
    });
  }

  procesar_respuesta_producto(response: any){
    this.loading_prod = false;
    if (response.status === 'success') {
      this.listaProductosTRUE = response.listado;
      this.cd.detectChanges(); // Forzamos detección de cambios si es necesario
    } else {
      this.listaProductosTRUE = []; // O manejar mensaje de "sin datos"
    }
  }

  error_alerta_producto(error: any){
    this.loading_prod = false;
    console.error('Error al obtener la información solicitada:', error);
    this.listaProductosTRUE = [];
  }

  descarga_excel_lgeneral(){
    const columnas:ExcelColumnas[] = [
      {label: "Folio", field: "folio_prod", align: "center"},
      {label: "Producto", field: "producto", align: "center"},
      {label: "Familia", field: "familia", align: "center"},
      {label: "Clasificación", field: "clasificacion", align: "center"},
      {label: "Genero", field: "genero", align: "center"},
      {label: "Marca", field: "marca", align: "center"},
      {label: "Stock actual", field: "stock_actual", align: "center"},
      {label: "Stock mínimo registrado", field: "stock_minimo_registrado", align: "center"},
      {label: "Stock máximo registrado", field: "stock_maximo_registrado", align: "center"},
      {label: "Método de costeo", field: "metodo_costeo", align: "center"},
      {label: "Unidad de medida de entrada", field: "unidad_medida_entrada_clave", align: "center"},
      {label: "Unidad de medida de salida", field: "unidad_medida_salida_clave", align: "center"},
      {label: "Moneda", field: "moneda_aplicable_clave", align: "center"},
      {label: "Uso del producto", field: "uso_producto", align: "center"},
      {label: "Clasificación en almacen por serie", field: "num_serie", align: "center",translate: true},
      {label: "Clasificación en almacen por lote", field: "num_lote", align: "center",translate: true},
      {label: "Clasificación en almacen por pedimento aduanal", field: "importado", align: "center",translate: true},
      {label: "Catálogo de sat", field: "sat_clave_code", align: "center"},
      {label: "Costo aplicable", field: "costo_aplicable", align: "center"},
      {label: "Cuenta contable", field: "cuenta-contable", align: "center"},
      {label: "Módulo", field: "modulo_destino", align: "center",translate: true},
    ];
    this.servXlsx.descarga_xlsx_documento(this.listaProductosTRUE,columnas,'Productos','catálogo de productos.xlsx');
  }


//ssic_menu_inven  
  cargarEImprimirQr(token_cat_productos: string): void {
    this.windowProdViewQRGenerado = false;
    this.productoServ.getQrProductoImagen(token_cat_productos).subscribe({
      next: (blob) => {
        const url = URL.createObjectURL(blob);
        this.qrUrl.set(url);
        this.windowProdViewQRGenerado = true;
      },
      error: (err) => console.error(err),
    });
  }

  verGeneralesProd(rowProd:any){
    this.prodGeneralesWindow = true;
    this.prodGeneralesToken = rowProd.token_cat_productos;
    this.prodGeneralesFolio = rowProd.folio_prod;
  }  
  
  verGeneralesMostraVentProd(rowProd:any){
    this.prodMostradorWindow = true;
    this.prodMostradorToken = rowProd.token_cat_productos;
    this.prodMostradorFolio = rowProd.folio_prod;
  }

  verAlmacenamientoProd(token_cat_productos:any){
    this.prodAlmacenWindow = true;
  }


//otros procesos
  solicita_auth_producto(token_cat_productos:any){
    //console.log(token_cat_productos);
    Swal.fire({
      title: this.translate.instant("swal_attenc"),
      text: this.translate.instant("swal_update"),
      icon: "warning",
      confirmButtonColor: "#388E3C",
      confirmButtonText: this.translate.instant("swal_yes_update"),
      showCancelButton: true,
      cancelButtonColor: "#D32F2F",
      cancelButtonText: this.translate.instant("swal_cancel"),
    }).then((result) => {
      if (result.isConfirmed) {
        this.productoServ.solicitarValidateProducto(token_cat_productos).subscribe(
          response => {
            let translate_response = this.translate.instant(response.message);
            if (response.status == "success") {
              setTimeout(function(){
                Swal.fire({
                  position:"center",
                  icon: "success",
                  title: translate_response,
                  showConfirmButton:false,
                  timer: 3000
                })
              },1000);
            }
            if (response.status == "error") {
              Swal.fire({
                position:"top-end",
                icon: "warning",
                title: translate_response,
                showConfirmButton:false,
                timer: 3000
              })
            }
          }, error => {
        console.log(error);
      }
        );
      }
    });
  }
  
  btnDeleteProducto(token_cat_productos:any){
    Swal.fire({
      title: this.translate.instant("swal_attenc"),
      text: "¿Desea eliminar este producto?",
      icon: 'warning',
      confirmButtonColor: '#388E3C',
      confirmButtonText: this.translate.instant("swal_yes_delete"),
      showCancelButton: true,
      cancelButtonColor: '#D32F2F',
        cancelButtonText: this.translate.instant("swal_cancel"),
    }).then((result) => {
      if (result.isConfirmed) {
        this.productoServ.moverPapeleraProducto(token_cat_productos).subscribe(
          response => {
            let translate_response = this.translate.instant(response.message);
            if (response.status == 'success') {
              this.lista_general_productos();
              this.lista_productos_eliminados();
              this.relInterna.mensajeMoviendoProdToPapalera("registro eliminado");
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
    });
  }

  lista_productos_eliminados(){
    this.productoServ.prodInventariosEliminados().subscribe(
      response => {
        if (response.status == 'success') {
          this.listaProductosFALSE = response.listado;
          this.listaPrdDeletedWindow = true;
        }
      },
      error => {
        console.log(error);
      }
    );
  }

  btnRestProdListaPap(event:any,token_cat_productos:any){
    Swal.fire({
      title: this.translate.instant("swal_attenc"),
      text: "¿Desea restaurar este producto?",
      icon: 'warning',
      confirmButtonColor: '#388E3C',
      confirmButtonText: this.translate.instant("swal_yes_restore"),
      showCancelButton: true,
      cancelButtonColor: '#D32F2F',
        cancelButtonText: this.translate.instant("swal_cancel"),
    }).then((result) => {
      if (result.isConfirmed) {
        this.productoServ.restauraProducto(token_cat_productos).subscribe(
          response => {
            let translate_response = this.translate.instant(response.message);
            if (response.status == 'success') {
              this.lista_general_productos();
              this.lista_productos_eliminados();
              this.relInterna.mensajeRestaurandoProd("registro restaurado");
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
    });
  }

  btnDelProdListaPap(event:any,token_cat_productos:any){
    Swal.fire({
      title: this.translate.instant("swal_attenc"),
      text: "¿Desea eliminar definitivamente este producto?",
      icon: 'warning',
      confirmButtonColor: '#388E3C',
      confirmButtonText: this.translate.instant("swal_yes_delete"),
      showCancelButton: true,
      cancelButtonColor: '#D32F2F',
        cancelButtonText: this.translate.instant("swal_cancel"),
    }).then((result) => {
      if (result.isConfirmed) {
        this.productoServ.eliminaDefProducto(token_cat_productos).subscribe(
          response => {
            let translate_response = this.translate.instant(response.message);
            if (response.status == 'success') {
              this.lista_general_productos();
              this.lista_productos_eliminados();
              this.relInterna.mensajeProdEliminando("registro eliminado");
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
    });
  }

  ngOnDestroy() {    
    window.removeEventListener('keydown', this.keydownListener);
    this.scan$.complete();
    this.destruir$.next();
    this.destruir$.complete();
  }
}
