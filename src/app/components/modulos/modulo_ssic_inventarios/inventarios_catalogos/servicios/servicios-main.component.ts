import { Component,OnInit, ElementRef, ViewEncapsulation, Renderer2, ViewChild, Input, NgZone, signal, ChangeDetectorRef, OnDestroy} from '@angular/core';
import { ServiciosService } from '../../../../../servicios/modulo_ssic_inventarios/inventarios_servicios/servicios.service';
import { TranslateService } from '@ngx-translate/core';
import Swal from 'sweetalert2';
import { ComunicacionInternaService } from '../../../../../servicios/shared/communications/comunicacion-interna.service';
import { ValidatorServService } from '../../../../../servicios/shared/forms/validator-serv.service';
import { DescargaExcel } from '../../../../../servicios/shared/ui/descarga-excel';
import { ExcelColumnas } from '../../../../../interfaces/ExcelColumnas';
import { Subject, takeUntil } from 'rxjs';
import { Html5Qrcode, Html5QrcodeScanner } from 'html5-qrcode';
import { ServiciosComprasService } from '../../../../../servicios/modulo_ssic_inventarios/inventarios_servicios/servicios-compras-service';
import { ServiciosVentasService } from '../../../../../servicios/modulo_ssic_inventarios/inventarios_servicios/servicios-ventas-service';
import { ServiciosMostradorVentasService } from '../../../../../servicios/modulo_ssic_inventarios/inventarios_servicios/servicios-mostrador-ventas-service';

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
  public viewSeccionServInventComprasReg:boolean = false;
  public viewSeccionServInventVentasReg:boolean = false;
  public viewSeccionServInventMostradorVentasReg:boolean = false;
  
  //escaneo
  codigoLeido = '';
  error = '';
  buscando = false;
  escaneando = false;
  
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

  viewServDeleted:boolean = false;
  listaServiciosDeleted:any = [];

  viewServBitacora:boolean = false;

  private destruir$ = new Subject<void>();

  constructor(
    private translate:TranslateService,
    private servMainServ:ServiciosService,

    private comprasServServ:ServiciosComprasService,
    private ventServServ:ServiciosVentasService,
    private mostrServicioServ:ServiciosMostradorVentasService,

    private relInterna:ComunicacionInternaService,
    private cd: ChangeDetectorRef, 
    private ngZone: NgZone
  ) {
    this.ngZone.runOutsideAngular(() => {
      window.addEventListener('keydown', this.keydownListener);
    });
  }

  ngOnInit(): void {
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
    this.servMainServ.viewInventariosServEgresosDetalleByCodeBarras(codigo).subscribe(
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
    
    this.servMainServ.verificarQrServ(payload).subscribe({
      next: (res: any) => {
        const tokenServicio = res?.data?.token_cat_servicios;
        const objetoServicio = res?.data;
        if (res?.status === 'success' && tokenServicio) {
          this.validateQRcodeServ = true;
          this.tokenInfoServ = tokenServicio;
          this.procesandoQrServ = false;
          this.windowQRScanToViewServ = false;
          //this.verServicioDesglose(objetoServicio);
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

  verEliminadosServicios(){
    this.viewServDeleted = true;
    if (this.listaServiciosDeleted.length === 0) this.listaEliminadosServicios();
  }

  listaEliminadosServicios(){
    this.servMainServ.servEgresosEliminados().subscribe(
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

  procesoRestauracionServicio(servicio:any){
    console.log(servicio.proceso);
    if (!servicio) return;
  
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
        if (servicio.proceso === 'compra') {
          this.restoreServCompras(servicio.token_cat_servicios);
        } else if (!servicio.modulo_mostrador) {
          this.restoreServVentas(servicio.token_cat_servicios);
        } else {
          this.restoreServMostradorVent(servicio.token_cat_servicios);
        }
      }
    });
  }

  restoreServCompras(token_cat_servicios:any){
    this.comprasServServ.servicioComprasRestaurar(token_cat_servicios).subscribe(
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
          this.relInterna.mensajeRestoreServ("servicio_restaurado_compras");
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
    );
  }

  restoreServVentas(token_cat_servicios:any){
    this.ventServServ.servicioVentasRestaurar(token_cat_servicios).subscribe(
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
          this.relInterna.mensajeRestoreServ("servicio_restaurado_ventas");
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
    );
  }

  restoreServMostradorVent(token_cat_servicios:any){
    this.mostrServicioServ.servicioMostradorVentasRestaurar(token_cat_servicios).subscribe(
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
          this.relInterna.mensajeRestoreServ("servicio_restaurado_mostrador");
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
    );
  }

  procesoEliminacionServicio(servicio:any){
    console.log(servicio.proceso);
    if (!servicio) return;
  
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
        if (servicio.proceso === 'compra') {
          this.deleteServCompras(servicio.token_cat_servicios);
        } else if (!servicio.modulo_mostrador) {
          this.deleteServVentas(servicio.token_cat_servicios);
        } else {
          this.deleteServMostradorVent(servicio.token_cat_servicios);
        }
      }
    });
  }

  deleteServCompras(token_cat_servicios:any){
    this.comprasServServ.servicioComprasDeletePerm(token_cat_servicios).subscribe(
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
    );
  }

  deleteServVentas(token_cat_servicios:any){
    this.ventServServ.servicioVentasDeletePerm(token_cat_servicios).subscribe(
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
    );
  }

  deleteServMostradorVent(token_cat_servicios:any){
    this.mostrServicioServ.servicioMostradorVentasDeletePerm(token_cat_servicios).subscribe(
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
    );
  }

  ngOnDestroy() {
    this.destruir$.next();
    this.destruir$.complete();
  }
}
