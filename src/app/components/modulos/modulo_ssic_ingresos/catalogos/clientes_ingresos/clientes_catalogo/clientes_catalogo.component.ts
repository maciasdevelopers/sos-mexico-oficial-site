import { Component,OnInit, OnDestroy, ChangeDetectorRef, signal } from '@angular/core';
import { ClientesService } from '../../../../../../servicios/modulo_ssic_ingresos/clientes.service';
import Swal from 'sweetalert2';
import { Html5Qrcode, Html5QrcodeScanner } from 'html5-qrcode';
import { TranslateService } from '@ngx-translate/core';
import { ValidatorServService } from '../../../../../../servicios/shared/forms/validator-serv.service';
import { Subject, takeUntil } from 'rxjs';
import { ExcelColumnas } from '../../../../../../interfaces/ExcelColumnas';
import { DescargaExcel } from '../../../../../../servicios/shared/ui/descarga-excel';

@Component({
  selector: 'ingresos_catalogo_de_clientes',
  templateUrl: './clientes_catalogo.component.html',
  standalone:false,
  styleUrls: [
    '../../../../../../styles/input_group.css',
    '../../../../../../styles/buttons.css',
    '../../../../../../styles/modals.css',
    '../../../../../../styles/proveedores.css',
    '../../../../../../styles/collapsible.css',
    '../../../../../../styles/row.css',
    '../../../../../../styles/cards.css',
    '../../../../../../styles/encabezados.css',
    '../../../../../../styles/div_busqueda.css',
    '../../../../../../styles/radioButtons.css',
    '../../../../../../styles/paginador.css',
    '../../../../../../styles/tabs.css',
    '../../../../../../styles/loading.css',
    '../../../../../../styles/listas_ps.css',
    '../../../../../../styles/landing.css',
    '../../../../../../styles/colores.css',
    '../../../../../../styles/navegador.css',
    '../../../../../../styles/switches.css',
    '../../../../../../styles/ubicaciones.css',
    '../../../../../../styles/field_header.css',
    '../../../ingresos.css',
    './clientes_catalogo.component.css'
  ]
})

export class ListaClientesIngresosComponent implements OnInit, OnDestroy {
  list_clientes_general:any = [];
  indicador_clientes_general:'hoy'|'esta_semana'|'este_mes'|'mes_anterior'|'otras_fechas'|'all_partidas' = 'hoy';
  rangoPeriodoClientesGeneral: Date[] | undefined;

  list_clientes_mx:any = [];
  indicador_clientes_mx:'hoy'|'esta_semana'|'este_mes'|'mes_anterior'|'otras_fechas'|'all_partidas' = 'hoy';
  rangoPeriodoClientesMX: Date[] | undefined;

  list_clientes_ext:any = [];
  indicador_clientes_ext:'hoy'|'esta_semana'|'este_mes'|'mes_anterior'|'otras_fechas'|'all_partidas' = 'hoy';
  rangoPeriodoClientesEXT: Date[] | undefined;
  
  // Estado de modales QR y detalle de cliente
  windowQRScanToViewCliente = false;
  windowClienteViewQRGenerado = false;
  windowInfoCliente = false;
  validateQRcodeCliente = false;
  procesandoQrCliente = false;
  tokenInfoCliente: string = "";

  readonly qrUrl = signal<string | null>(null);
  qrScanner?: Html5QrcodeScanner;

  private abrirModalTimer?: ReturnType<typeof setTimeout>;

  public view_bool_deleted_catalogos:boolean = false;
  catClientEliminados:any = [];

  private destruir$ = new Subject<void>();

  constructor(
    private translate:TranslateService,
    private _clientServ: ClientesService,
    private validator: ValidatorServService,
    private servXlsx:DescargaExcel,
    private cd: ChangeDetectorRef
  ) {
  }

  ngOnInit(): void {
    this.verCatGeneralClientes('hoy');
    this.verMXClientes('hoy');
    this.verEXTClientes('hoy');
    this.listaClientesEliminados();
  }

  verModalEscaneoQR(): void {
    this.resetEstadoQrCliente();
    this.windowQRScanToViewCliente = true;
  }
  
  onAbrirModalQrCliente(): void {
    this.cancelarTimerApertura();
    this.resetEstadoQrCliente();

    this.abrirModalTimer = setTimeout(() => {
      this.buscarScannRfcCliente();
    }, 0);
  }

  onCerrarModalQrCliente(): void {
    this.cancelarTimerApertura();
    this.limpiarScanner();
    this.procesandoQrCliente = false;
  }

  buscarScannRfcCliente(){
    this.limpiarScanner();
    this.procesandoQrCliente = false;

    const config: any = {
      fps: 10,
      qrbox: { width: 250, height: 250 },
      rememberLastUsedCamera: true,
    };

    this.qrScanner = new Html5QrcodeScanner('viewScannerQrRfcClient', config, false);

    this.qrScanner.render(
      (decodedText: string, decodedResult: any) =>
        this.scanYesRfcCliente(decodedText, decodedResult),
      (errorMessage: string) => this.onScanErrorRfcCliente(errorMessage)
    );
  }
  
  limpiarScanner(): void {
    if (this.qrScanner) {
      this.qrScanner.clear().catch(() => {});
      this.qrScanner = undefined;
    }
  }

  scanYesRfcCliente(decodedText:any, decodedResult:any) {
    const payload = String(decodedText ?? '').trim();
    if (!payload || this.procesandoQrCliente) {
      return;
    }

    this.procesandoQrCliente = true;
    this.limpiarScanner();
    
    this._clientServ.verificarQrCliente(payload).subscribe({
      next: (res: any) => {
        const tokenCliente = res?.data?.token_cat_clientes;
        if (res?.status === 'success' && tokenCliente) {
          this.validateQRcodeCliente = true;
          this.tokenInfoCliente = tokenCliente;
          this.procesandoQrCliente = false;
          this.windowQRScanToViewCliente = false;
          this.windowInfoCliente = true;
        } else {
          this.resetEstadoQrCliente();
          this.notificarErrorQr('No se pudo validar el código QR del cliente.');
        }
      },
      error: (err: any) => {
        this.resetEstadoQrCliente();
        const msg =
          err?.error?.message ||
          'El código QR no es válido, fue alterado o el cliente no está autorizado.';
        this.notificarErrorQr(msg);
      },
    });
  }

  onScanErrorRfcCliente(errorMessage:any) {
    console.log(`Code scan error = ${errorMessage}`);
  }

  reintentarEscaneoCliente(): void {
    this.windowInfoCliente = false;
    this.resetEstadoQrCliente();
    this.windowQRScanToViewCliente = true;
    this.onAbrirModalQrCliente();
  }

  private resetEstadoQrCliente(): void {
    this.validateQRcodeCliente = false;
    this.windowInfoCliente = false;
    this.tokenInfoCliente = "";
    this.procesandoQrCliente = false;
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

  listaGeneralClientes(){
    this.verCatGeneralClientes(this.indicador_clientes_general);
  }

  verCatGeneralClientes(filtro: 'hoy'|'esta_semana'|'este_mes'|'mes_anterior'|'otras_fechas'|'all_partidas') {
    this.indicador_clientes_general = filtro;
    let periodo_inicio = '';
    let periodo_fin = '';

    if (filtro == 'otras_fechas') {
      var client_gral_otras_fechas = document.getElementById("client_gral_otras_fechas");
      if (this.rangoPeriodoClientesGeneral && this.rangoPeriodoClientesGeneral.length === 2) {
        const dateInicio = this.rangoPeriodoClientesGeneral[0];
        const dateFin = this.rangoPeriodoClientesGeneral[1];
        if (dateInicio && dateFin) {
          const validacionInicio = this.validator.filtroFecha(dateInicio.toISOString().split('T')[0]);
          const validacionFin = this.validator.filtroFecha(dateFin.toISOString().split('T')[0]);
          if (validacionInicio && validacionFin) {
            periodo_inicio = dateInicio.toISOString().split('T')[0];
            periodo_fin = dateFin.toISOString().split('T')[0];
            this.validator.correctoInputRow(client_gral_otras_fechas);
          } else {
            this.validator.errorInputRow(client_gral_otras_fechas);
            return;
          }
        } else {
          this.validator.errorInputRow(client_gral_otras_fechas);
          return;
        }
      } else {
        this.validator.errorInputRow(client_gral_otras_fechas);
        return;
      }
    }

    this._clientServ.catalogoClientesGeneral(filtro,periodo_inicio,periodo_fin).pipe(takeUntil(this.destruir$)).subscribe({
      next: (response) => {
        if (response.status === 'success') {
          response.clientes.sort((a: any, b: any) => a.nombre.localeCompare(b.nombre));
          this.list_clientes_general = response.clientes;
          this.cd.detectChanges();
        } else {
          this.list_clientes_general = [];
        }
      },
      error: (err) => {
        console.error('Error al obtener la información solicitada:', err);
        this.list_clientes_general = [];
      }
    });
  }

  descarga_excel_clientes_general() {
    const columnas: ExcelColumnas[] = [
      { label: "Folio", field: "folio_client", align: "center" },
      { label: this.translate.instant("client"), field: "nombre", align: "left" },
      { label: this.translate.instant("comercial_name"), field: "nombre_comercial", align: "left" },
      { label: "Pais", field: "pais", align: "center" },
      { label: "Rfc generico", field: "rfc_generico", align: "center" },
      { label: "Rfc", field: "rfc_client", align: "center" },
      { label: "IdTax", field: "tax_id_client", align: "center" },
      { label: "Cuenta contable", field: "cuenta_contable", align: "center" },
      { label: "Cuenta contable de anticipos", field: "cuenta_contable_anticipos", align: "center" },
      { label: this.translate.instant("yes_auth"), field: "autorizado_translate", align: "center", translate: true },
      { label: "Fecha de autorización", field: "auth_fecha", align: "center" }
    ];
    // TODO: Implementar servicio de descarga de Excel para clientes
    this.servXlsx.descarga_xlsx_documento(this.list_clientes_general, columnas, 'clientes', 'Catálogo de clientes.xlsx');
  }

  listaMXClientes(){
    this.verMXClientes(this.indicador_clientes_mx);
  }

  verMXClientes(filtro: 'hoy'|'esta_semana'|'este_mes'|'mes_anterior'|'otras_fechas'|'all_partidas') {
    this.indicador_clientes_mx = filtro;
    let periodo_inicio = '';
    let periodo_fin = '';

    if (filtro == 'otras_fechas') {
      var mx_client_otras_fechas = document.getElementById("mx_client_otras_fechas");
      if (this.rangoPeriodoClientesMX && this.rangoPeriodoClientesMX.length === 2) {
        const dateInicio = this.rangoPeriodoClientesMX[0];
        const dateFin = this.rangoPeriodoClientesMX[1];
        if (dateInicio && dateFin) {
          const validacionInicio = this.validator.filtroFecha(dateInicio.toISOString().split('T')[0]);
          const validacionFin = this.validator.filtroFecha(dateFin.toISOString().split('T')[0]);
          if (validacionInicio && validacionFin) {
            periodo_inicio = dateInicio.toISOString().split('T')[0];
            periodo_fin = dateFin.toISOString().split('T')[0];
            this.validator.correctoInputRow(mx_client_otras_fechas);
          } else {
            this.validator.errorInputRow(mx_client_otras_fechas);
            return;
          }
        } else {
          this.validator.errorInputRow(mx_client_otras_fechas);
          return;
        }
      } else {
        this.validator.errorInputRow(mx_client_otras_fechas);
        return;
      }
    }

    this._clientServ.catalogoClientesMX(filtro,periodo_inicio,periodo_fin).pipe(takeUntil(this.destruir$)).subscribe({
      next: (response) => {
        if (response.status === 'success') {
          response.clientes.sort((a: any, b: any) => a.nombre.localeCompare(b.nombre));
          this.list_clientes_mx = response.clientes;
          this.cd.detectChanges();
        } else {
          this.list_clientes_mx = [];
        }
      },
      error: (err) => {
        console.error('Error al obtener la información solicitada:', err);
        this.list_clientes_mx = [];
      }
    });
  }

  descarga_excel_clientes_mx() {
    const columnas: ExcelColumnas[] = [
      { label: "Folio", field: "folio_client", align: "center" },
      { label: this.translate.instant("client"), field: "nombre", align: "left" },
      { label: this.translate.instant("comercial_name"), field: "nombre_comercial", align: "left" },
      { label: "Rfc generico", field: "rfc_generico", align: "center" },
      { label: "Rfc", field: "rfc_client", align: "center" },
      { label: "Cuenta contable", field: "cuenta_contable", align: "center" },
      { label: "Cuenta contable de anticipos", field: "cuenta_contable_anticipos", align: "center" },
      { label: this.translate.instant("yes_auth"), field: "autorizado_translate", align: "center", translate: true },
      { label: "Fecha de autorización", field: "auth_fecha", align: "center" }
    ];
    // TODO: Implementar servicio de descarga de Excel para clientes
    this.servXlsx.descarga_xlsx_documento(this.list_clientes_mx, columnas, 'clientes', 'Catálogo de clientes.xlsx');
  }

  listaEXTClientes(){
    this.verEXTClientes(this.indicador_clientes_ext);
  }

  verEXTClientes(filtro: 'hoy'|'esta_semana'|'este_mes'|'mes_anterior'|'otras_fechas'|'all_partidas') {
    this.indicador_clientes_ext = filtro;
    let periodo_inicio = '';
    let periodo_fin = '';

    if (filtro == 'otras_fechas') {
      var ext_client_otras_fechas = document.getElementById("ext_client_otras_fechas");
      if (this.rangoPeriodoClientesEXT && this.rangoPeriodoClientesEXT.length === 2) {
        const dateInicio = this.rangoPeriodoClientesEXT[0];
        const dateFin = this.rangoPeriodoClientesEXT[1];
        if (dateInicio && dateFin) {
          const validacionInicio = this.validator.filtroFecha(dateInicio.toISOString().split('T')[0]);
          const validacionFin = this.validator.filtroFecha(dateFin.toISOString().split('T')[0]);
          if (validacionInicio && validacionFin) {
            periodo_inicio = dateInicio.toISOString().split('T')[0];
            periodo_fin = dateFin.toISOString().split('T')[0];
            this.validator.correctoInputRow(ext_client_otras_fechas);
          } else {
            this.validator.errorInputRow(ext_client_otras_fechas);
            return;
          }
        } else {
          this.validator.errorInputRow(ext_client_otras_fechas);
          return;
        }
      } else {
        this.validator.errorInputRow(ext_client_otras_fechas);
        return;
      }
    }

    this._clientServ.catalogoClientesExtranjeros(filtro,periodo_inicio,periodo_fin).pipe(takeUntil(this.destruir$)).subscribe({
      next: (response) => {
        if (response.status === 'success') {
          response.clientes.sort((a: any, b: any) => a.nombre.localeCompare(b.nombre));
          this.list_clientes_ext = response.clientes;
          this.cd.detectChanges();
        } else {
          this.list_clientes_ext = [];
        }
      },
      error: (err) => {
        console.error('Error al obtener la información solicitada:', err);
        this.list_clientes_ext = [];
      }
    });
  }

  descarga_excel_clientes_ext() {
    const columnas: ExcelColumnas[] = [
      { label: "Folio", field: "folio_client", align: "center" },
      { label: this.translate.instant("client"), field: "nombre", align: "left" },
      { label: this.translate.instant("comercial_name"), field: "nombre_comercial", align: "left" },
      { label: "Pais", field: "pais", align: "center" },
      { label: "Rfc generico", field: "rfc_generico", align: "center" },
      { label: "Rfc", field: "rfc_client", align: "center" },
      { label: "IdTax", field: "tax_id_client", align: "center" },
      { label: "Cuenta contable", field: "cuenta_contable", align: "center" },
      { label: "Cuenta contable de anticipos", field: "cuenta_contable_anticipos", align: "center" },
      { label: this.translate.instant("yes_auth"), field: "autorizado_translate", align: "center", translate: true },
      { label: "Fecha de autorización", field: "auth_fecha", align: "center" }
    ];
    // TODO: Implementar servicio de descarga de Excel para clientes
    this.servXlsx.descarga_xlsx_documento(this.list_clientes_ext, columnas, 'clientes', 'Catálogo de clientes.xlsx');
  }
  
  cargarEImprimirQr(tokenCliente: string): void {
    this.windowClienteViewQRGenerado = false;
    this._clientServ.getQrClienteImagen(tokenCliente).subscribe({
      next: (blob) => {
        const url = URL.createObjectURL(blob);
        this.qrUrl.set(url);
        this.windowClienteViewQRGenerado = true;
      },
      error: (err) => console.error(err),
    });
  }

  functViewClienteData(clienteData:any){
    this.windowInfoCliente = true;
    this.tokenInfoCliente = clienteData.token_cat_clientes;
  }
  
  solicitarValidacionCliente(clienteData:any){
    Swal.fire({
      title: this.translate.instant("swal_attenc"),
      text: this.translate.instant("swal_delete"),
      icon: 'warning',
      confirmButtonColor: '#388E3C',
      confirmButtonText: this.translate.instant("swal_yes_delete"),
      showCancelButton: true,
      cancelButtonColor: '#D32F2F',
      cancelButtonText: this.translate.instant("swal_cancel"),
    }).then((result) => {
      if (result.isConfirmed) {
        this._clientServ.solicitaValidacionCliente(clienteData.token_cat_clientes).subscribe(
          response => {
            let translate_response = this.translate.instant(response.message);
            if (response.status == 'success') {
              setTimeout(function(){
                Swal.fire({
                  position:'center',
                  icon: 'success',
                  title: translate_response,
                  showConfirmButton:false,
                  timer: 3000
                })
              },1000);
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

  moveToPapeleraCliente(clienteData:any) {
    Swal.fire({
      title: this.translate.instant("swal_attenc"),
      text: this.translate.instant("swal_delete"),
      icon: "warning",
      confirmButtonColor: "#388E3C",
      confirmButtonText: this.translate.instant("swal_yes_delete"),
      showCancelButton: true,
      cancelButtonColor: "#D32F2F",
      cancelButtonText: this.translate.instant("swal_cancel"),
    }).then((result) => {
      if (result.isConfirmed) {
        this._clientServ.eliminaCliente(clienteData.token_cat_clientes).subscribe(
          (response: any) => {
            let translate_response = this.translate.instant(response.message);
            if (response.status == "success") {
              Swal.fire({
                position: "center",
                icon: "success",
                title: translate_response,
                showConfirmButton: false,
                timer: 3000
              });
              this.listaGeneralClientes();
              this.listaMXClientes();
              this.listaEXTClientes();
              this.cd.detectChanges();
            }
            if (response.status == "error") {
              Swal.fire({
                position: "top-end",
                icon: "warning",
                title: translate_response,
                showConfirmButton: false,
                timer: 3000
              })
            }
          },
          (error: any) => {
            console.log(error);
          }
        );
      }
    })
  }

  verClientesEliminados(){
    this.view_bool_deleted_catalogos = true;
    if(this.catClientEliminados.length === 0) this.listaClientesEliminados();
  }

  listaClientesEliminados(){
    this._clientServ.catalogoEliminadosClientes().subscribe(
      response => {
        //console.log(response.status);
        if (response.status == 'success') {
          this.catClientEliminados = response.clientes;
          this.cd.detectChanges();
        }
      },
      error => {
        console.log(error);
      }
    );
  }

  restauraCliente(token_cat_clientes:any){
    Swal.fire({
      title: this.translate.instant("swal_attenc"),
      text: this.translate.instant("swal_restore"),
      icon: 'warning',
      confirmButtonColor: '#388E3C',
      confirmButtonText: this.translate.instant("swal_yes_restore"),
      showCancelButton: true,
      cancelButtonColor: '#D32F2F',
      cancelButtonText: this.translate.instant("swal_cancel"),
    }).then((result) => {
      if (result.isConfirmed) {
        this._clientServ.restaurarCliente(token_cat_clientes).subscribe(
          response => {
            let translate_response = this.translate.instant(response.message);
            if (response.status == 'success') {
              setTimeout(function(){
                Swal.fire({
                  position:'center',
                  icon: 'success',
                  title: translate_response,
                  showConfirmButton:false,
                  timer: 3000
                })
              },1000);
              this.listaGeneralClientes();
              this.listaClientesEliminados();
              this.cd.detectChanges();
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

  eliminaPermCliente(token_cat_clientes:any){
    Swal.fire({
      title: this.translate.instant("swal_attenc"),
      text: this.translate.instant("swal_delete"),
      icon: 'warning',
      confirmButtonColor: '#388E3C',
      confirmButtonText: this.translate.instant("swal_yes_delete"),
      showCancelButton: true,
      cancelButtonColor: '#D32F2F',
      cancelButtonText: this.translate.instant("swal_cancel"),
    }).then((result) => {
      if (result.isConfirmed) {
        this._clientServ.eliminacionPermanenteCliente(token_cat_clientes).subscribe(
          response => {
            let translate_response = this.translate.instant(response.message);
            if (response.status == 'success') {
              setTimeout(function(){
                Swal.fire({
                  position:'center',
                  icon: 'success',
                  title: translate_response,
                  showConfirmButton:false,
                  timer: 3000
                })
              },1000);
              this.listaGeneralClientes();
              this.listaClientesEliminados();
              this.cd.detectChanges();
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

  viewDocumentoLink(event:any){
    window.open(event, '_blank');
  }

  verBitacoraCliente(){
    // TODO: Implementar vista de bitácora de cliente
    //console.log("Ver bitácora de cliente");
  }

  ngOnDestroy() {
    this.destruir$.next();
    this.destruir$.complete();
  }
}
