import { Component,OnInit, ElementRef, ViewEncapsulation, Renderer2, ViewChild, Input, NgZone, signal, ChangeDetectorRef, OnDestroy} from '@angular/core';
import { Usuarios } from '../../../../../modelos/Usuarios';
import { ServiciosService } from '../../../../../servicios/modulo_ssic_inventarios/inventarios_servicios/servicios.service';
import { TranslateService } from '@ngx-translate/core';
import Swal from 'sweetalert2';
import { ComunicacionInternaService } from '../../../../../servicios/shared/communications/comunicacion-interna.service';
import { servicioAngularModelo } from '../../../../../modelos/servicioAngularModelo';
import { ValidatorServService } from '../../../../../servicios/shared/forms/validator-serv.service';
import { ClasificacionService } from '../../../../../servicios/modulo_ssic_inventarios/clasificacion.service';
import { UniMedServService } from '../../../../../servicios/shared/catalogos/uni-med-serv.service';
import { ProveedoresService } from '../../../../../servicios/modulo_ssic_egresos/proveedores.service';
import { MonedasService } from '../../../../../servicios/shared/catalogos/monedas.service';
import { DescargaExcel } from '../../../../../servicios/shared/ui/descarga-excel';
import { Table } from 'primeng/table';
import { ExcelColumnas } from '../../../../../interfaces/ExcelColumnas';
import { FormBuilder, FormGroup } from '@angular/forms';
import { Subject, takeUntil } from 'rxjs';
import { Html5Qrcode, Html5QrcodeScanner } from 'html5-qrcode';
@Component({
  selector: 'app-invent-serv-main',
  templateUrl: './servicios-main.component.html',
  standalone:false,
  styleUrls: [
    '../../../../../styles/listas_ps.css',
    '../../../../../styles/dropdown.css',
    '../../../../../styles/tabs.css',
    '../../../../../styles/input_group.css',
    '../../../../../styles/file_input.css',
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
    '../../../../../styles/loading.css',
    '../../../../../styles/listas_ps.css',
    '../../../../../styles/colores.css',
    '../../../../../styles/navegador.css',
    '../../../../../styles/switches.css',
    '../../inventarios.css',
    './servicios-main.component.css'
  ],
})
export class InventServiciosMainComponent implements OnInit, OnDestroy {
  listaGeneralServiciosTRUE:any = [];
  indicadorServiciosGeneral:'hoy'|'esta_semana'|'este_mes'|'mes_anterior'|'otras_fechas'|'all_partidas' = 'hoy';
  rangoPeriodoServicios: Date[] | undefined;
  loading = false;

  listaServiciosDeleted:any = [];
  viewServBitacora:boolean = false;
  arrayBitacoraServ:any = [];

  public viewSeccionServInventComprasReg:boolean = false;
  public viewSeccionServInventVentasReg:boolean = false;
  public viewSeccionServInventMostradorVentasReg:boolean = false;
  @ViewChild('servGralListaTRUE') table_serv_gral!: Table;
  
  private destruir$ = new Subject<void>();
  
  //escaneo
  codigoLeido = '';
  error = '';
  buscando = false;
  escaneando = false;
  //articulo: ArticuloPorCodigo | null = null;
  
  private buffer = '';
  private lastKeyTime = 0;
  public scan$ = new Subject<string>();
  private keydownListener = (e: KeyboardEvent) => this.handleKey(e);
  
  // Estado de modales QR y detalle de cliente
  windowQRScanToViewServ = false;
  windowServViewQRGenerado = false;
  validateQRcodeServ = false;
  procesandoQrServ = false;
  windowInfoServCompras = false;
  windowInfoServVentas = false;
  windowInfoServMostradorVent = false;
  tokenInfoServ: string = "";
  folioInfoServ: string = "";

  readonly qrUrl = signal<string | null>(null);
  qrScanner?: Html5QrcodeScanner;

  private abrirModalTimer?: ReturnType<typeof setTimeout>;

  constructor(
    private translate:TranslateService,
    private _servicioServ:ServiciosService,
    private validator:ValidatorServService,
    private relInterna:ComunicacionInternaService,
    private servXlsx:DescargaExcel,
    private cd: ChangeDetectorRef, 
    private ngZone: NgZone
  ) {
    this.ngZone.runOutsideAngular(() => {
      window.addEventListener('keydown', this.keydownListener);
    });
  }

  ngOnInit(): void {
    this.getRespuestaRegistroINVENT();
    this.getRespuestaServicioComprasVer();
    this.getRespuestaServicioVentasVer();
    this.getRespuestaServicioMostradorVer();

    this.verServiciosGralList('hoy');
    this.listaEliminadosServicios();
    this.scan$.pipe(takeUntil(this.destruir$)).subscribe((codigo_barras:string) => {
      console.log('Código escaneado:', codigo_barras);
      this.codigoLeido = codigo_barras;
      this.leerServicioByBarCODE(codigo_barras);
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
  
  hayVentanaServicioAbierta(): boolean {
    return (
      this.windowInfoServCompras ||
      this.windowInfoServVentas ||
      this.windowInfoServMostradorVent
    );
  }

  scanBarCodeServicio(event: Event): void {
    const input = event.target as HTMLInputElement;
    const codigo = input.value.trim();

    if (codigo) {
      console.log('Código escaneado:', codigo);
      input.value = ''; // Limpia para el siguiente escaneo
      this.leerServicioByBarCODE(codigo);
    }
  }

  leerServicioByBarCODE(codigo: string) {
    this._servicioServ.viewInventariosServEgresosDetalleByCodeBarras(codigo).subscribe(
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
    );
  }
  
  verModalEscaneoQR(): void {
    this.resetEstadoQrServ();
    this.windowQRScanToViewServ = true;
  }
  
  onAbrirModalQrServ(): void {
    this.cancelarTimerApertura();
    this.resetEstadoQrServ();

    this.abrirModalTimer = setTimeout(() => {
      this.buscarScannServ();
    }, 0);
  }

  onCerrarModalQrServ(): void {
    this.cancelarTimerApertura();
    this.limpiarScanner();
    this.procesandoQrServ = false;
  }

  buscarScannServ(){
    this.limpiarScanner();
    this.procesandoQrServ = false;

    const config: any = {
      fps: 10,
      qrbox: { width: 250, height: 250 },
      rememberLastUsedCamera: true,
    };

    this.qrScanner = new Html5QrcodeScanner('viewScannerQrRfcClient', config, false);

    this.qrScanner.render(
      (decodedText: string, decodedResult: any) =>
        this.scanYesServicio(decodedText, decodedResult),
      (errorMessage: string) => this.onScanErrorServicio(errorMessage)
    );
  }
  
  limpiarScanner(): void {
    if (this.qrScanner) {
      this.qrScanner.clear().catch(() => {});
      this.qrScanner = undefined;
    }
  }

  scanYesServicio(decodedText:any, decodedResult:any) {
    const payload = String(decodedText ?? '').trim();
    if (!payload || this.procesandoQrServ) {
      return;
    }

    this.procesandoQrServ = true;
    this.limpiarScanner();
    
    this._servicioServ.verificarQrServ(payload).subscribe({
      next: (res: any) => {
        const tokenServicio = res?.data?.token_cat_servicios;
        const objetoServicio = res?.data;
        if (res?.status === 'success' && tokenServicio) {
          this.validateQRcodeServ = true;
          this.tokenInfoServ = tokenServicio;
          this.procesandoQrServ = false;
          this.windowQRScanToViewServ = false;
          this.verServicioDesglose(objetoServicio);
        } else {
          this.resetEstadoQrServ();
          this.notificarErrorQr('No se pudo validar el código QR del servicio.');
        }
      },
      error: (err: any) => {
        this.resetEstadoQrServ();
        const msg =
          err?.error?.message ||
          'El código QR no es válido, fue alterado o el servicio no está autorizado.';
        this.notificarErrorQr(msg);
      },
    });
  }

  onScanErrorServicio(errorMessage:any) {
    console.log(`Code scan error = ${errorMessage}`);
  }

  cerrarDesglose(){
    this.windowInfoServCompras = false;
    this.windowInfoServVentas = false;
    this.windowInfoServMostradorVent = false;
  }

  reintentarEscaneoServ(): void {
    this.cerrarDesglose();
    this.resetEstadoQrServ();
    this.windowQRScanToViewServ = true;
    this.onAbrirModalQrServ();
  }

  private resetEstadoQrServ(): void {
    this.validateQRcodeServ = false;
    this.cerrarDesglose();
    this.tokenInfoServ = "";
    this.procesandoQrServ = false;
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

  verSeccionServiciosInventarioComprasReg(){
    this.viewSeccionServInventComprasReg = true;
  }

  verSeccionServiciosInventarioVentasReg(){
    this.viewSeccionServInventVentasReg = true;
  }

  verSeccionServiciosInventarioMostradorVentasReg(){
    this.viewSeccionServInventMostradorVentasReg = true;
  }

  getRespuestaRegistroINVENT(){
    this.relInterna.mensajeInsertServCompras$.subscribe(
      (mensaje:any) => {
        if (mensaje == "servicio registrado") {
          this.listaGeneralServicios();
          this.viewSeccionServInventComprasReg = false;
        }
      }
    );
  }

  getRespuestaServicioComprasVer(){
    this.relInterna.mensajeVerServCompras$.subscribe(
      (mensaje:any) => {
        //console.log(mensaje)
        this.relInterna.token_cat_servicios_compras$.subscribe(
          (mensaje_serv:any) => {
            //this.verServicioCompras(mensaje_serv);
          }
        );
      }
    );
  }

  getRespuestaServicioVentasVer(){
    this.relInterna.mensajeVerServVentas$.subscribe(
      (mensaje:any) => {
        //console.log(mensaje)
        this.relInterna.token_cat_servicios_ventas$.subscribe(
          (mensaje_serv:any) => {
            //this.verServicioVentasAll(mensaje_serv);
          }
        );
      }
    );
  }

  getRespuestaServicioMostradorVer(){
    this.relInterna.mensajeVerServMostrador$.subscribe(
      (mensaje:any) => {
        //console.log(mensaje)
        this.relInterna.token_cat_servicios_mostrador$.subscribe(
          (mensaje_serv:any) => {
            //this.verServicioVentasMostrador(mensaje_serv);
          }
        );
      }
    );
  }

 listaGeneralServicios(){
  this.verServiciosGralList(this.indicadorServiciosGeneral);
 }

  verServiciosGralList(filtro: 'hoy'|'esta_semana'|'este_mes'|'mes_anterior'|'otras_fechas'|'all_partidas') {
    this.indicadorServiciosGeneral = filtro;
    this.loading = true; // Recomendado activar loading
    let periodo_inicio = '';
    let periodo_fin = '';

    if (filtro == 'otras_fechas') {
      var servicios_otras_fechas = document.getElementById("servicios_otras_fechas");
      if (this.rangoPeriodoServicios && this.rangoPeriodoServicios.length === 2) {
        const dateInicio = this.rangoPeriodoServicios[0];
        const dateFin = this.rangoPeriodoServicios[1];
        if (dateInicio && dateFin) {
          const validacionInicio = this.validator.filtroFecha(dateInicio.toISOString().split('T')[0]);
          const validacionFin = this.validator.filtroFecha(dateFin.toISOString().split('T')[0]);
          if (validacionInicio && validacionFin) {
            periodo_inicio = dateInicio.toISOString().split('T')[0];
            periodo_fin = dateFin.toISOString().split('T')[0];
            this.validator.correctoInputRow(servicios_otras_fechas);
          } else {
            this.validator.errorInputRow(servicios_otras_fechas);
            return;
          }
        } else {
          this.validator.errorInputRow(servicios_otras_fechas);
          return;
        }
      } else {
        this.validator.errorInputRow(servicios_otras_fechas);
        return;
      }
    }
    
    this._servicioServ.serviciosCatalogoGeneral(filtro,periodo_inicio,periodo_fin).pipe(takeUntil(this.destruir$)).subscribe({
      next: (response) => {
        this.loading = false;
        if (response.status === 'success') {
          this.listaGeneralServiciosTRUE = response.datosServicio;
          this.cd.detectChanges(); // Forzamos detección de cambios si es necesario
        } else {
          this.listaGeneralServiciosTRUE = []; // O manejar mensaje de "sin datos"
        }
      },
      error: (err) => {
        this.loading = false;
        console.error('Error al obtener la información solicitada:', err);
        this.listaGeneralServiciosTRUE = [];
      }
    });
  }

  descarga_excel_servicios(){
    const columnas:ExcelColumnas[] = [
      {label: "folio", field: "folio_sistema", align: "left"},
      {label: "servicio", field: "servicio", align: "left"},
      {label: "catalogo de sat", field: "catalogo_sat", align: "center"},
      {label: "Cuenta contable", field: "cuenta_contable", align: "center"},
    ];
    this.servXlsx.descarga_xlsx_documento(this.listaGeneralServiciosTRUE,columnas,'Servicios','catálogo de servicios.xlsx');
  }

  verServicioDesglose(servicio:any){
    console.log(servicio.proceso);
    if (!servicio) return;    
    // Reiniciar estados de las ventanas
    this.windowInfoServCompras = false;
    this.windowInfoServVentas = false;
    this.windowInfoServMostradorVent = false;
  
    // Asignar ventana según el proceso (evitando else anidados)
    if (servicio.proceso === 'compra') {
      this.windowInfoServCompras = true;
    } else if (servicio.modulo_mostrador) {
      this.windowInfoServMostradorVent = true;
    } else {
      this.windowInfoServVentas = true;
    }
  
    // Asignar datos del servicio
    this.tokenInfoServ = servicio.token_cat_servicios;
    this.folioInfoServ = servicio.folio_sistema;
  }

  cargarEImprimirQr(tokenServicios: string): void {
    this.windowServViewQRGenerado = false;
    this._servicioServ.getQrServImagen(tokenServicios).subscribe({
      next: (blob) => {
        const url = URL.createObjectURL(blob);
        this.qrUrl.set(url);
        this.windowServViewQRGenerado = true;
      },
      error: (err) => console.error(err),
    });
  }

  funcDeleteServEgr(token_cat_servicios:any){
    Swal.fire({
      title: this.translate.instant("swal_attenc"),
      text: "¿Desea eliminar este servicio?",
      icon: 'warning',
      confirmButtonColor: '#388E3C',
      confirmButtonText: this.translate.instant("swal_yes_delete"),
      showCancelButton: true,
      cancelButtonColor: '#D32F2F',
        cancelButtonText: this.translate.instant("swal_cancel"),
    }).then((result) => {
      if (result.isConfirmed) {
        //alert(dattknprod);
        /*this._servicioServ.servicioComprasEliminar(token_cat_servicios).subscribe(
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
              this.listaGeneralServicios();
              this.listaEliminadosServicios();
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
        );*/
      }
    });
  }

  listaEliminadosServicios(){
    this._servicioServ.servEgresosEliminados().subscribe(
      response => {
        //console.log(response)
        if (response.status == 'success') {
          this.listaServiciosDeleted = response.datosServicio;
        }
      },
      error => {
        console.log(error);
      }
    )
  }

  funcRestoreServEgr(token_cat_servicios:any){
    Swal.fire({
      title: this.translate.instant("swal_attenc"),
      text: "¿Desea restaurar este servicio?",
      icon: 'warning',
      confirmButtonColor: '#388E3C',
      confirmButtonText: this.translate.instant("swal_yes_restore"),
      showCancelButton: true,
      cancelButtonColor: '#D32F2F',
      cancelButtonText: this.translate.instant("swal_cancel"),
    }).then((result) => {
      if (result.isConfirmed) {
        //alert(dattknprod);
        /*this._servicioServ.servicioComprasRestaurar(token_cat_servicios).subscribe(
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
              this.listaGeneralServicios();
              this.listaEliminadosServicios();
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
        );*/
      }
    });
  }

  funcDeleteTotalServEgr(event:any,token_cat_servicios:any){
    Swal.fire({
      title: this.translate.instant("swal_attenc"),
      text: "¿Desea eliminar definitivamente este servicio?",
      icon: 'warning',
      confirmButtonColor: '#388E3C',
      confirmButtonText: this.translate.instant("swal_yes_delete"),
      showCancelButton: true,
      cancelButtonColor: '#D32F2F',
        cancelButtonText: this.translate.instant("swal_cancel"),
    }).then((result) => {
      if (result.isConfirmed) {
        //alert(dattknprod);
        /*this._servicioServ.servicioComprasDeletePerm(token_cat_servicios).subscribe(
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
              this.listaGeneralServicios();
              this.listaEliminadosServicios();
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
        )*/
      }
    });
  }

  ngOnDestroy() {
    this.destruir$.next();
    this.destruir$.complete();
  }
}
