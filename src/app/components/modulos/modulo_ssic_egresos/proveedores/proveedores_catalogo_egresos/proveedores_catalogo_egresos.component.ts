import { Component, OnInit, OnDestroy, ChangeDetectorRef, signal } from '@angular/core';
import { Usuarios } from '../../../../../modelos/Usuarios';
import { ValidatorServService } from '../../../../../servicios/shared/forms/validator-serv.service';
import { InterfUmedida } from '../../../../../interfaces/interf-umedida';
import { ProveedoresService } from '../../../../../servicios/modulo_ssic_egresos/proveedores.service';
import Swal from 'sweetalert2';
import { Html5Qrcode, Html5QrcodeScanner } from 'html5-qrcode';
//<qrcode [qrdata]="'Tu cadena de datos'" [width]="256" [errorCorrectionLevel]="'M'"></qrcode> imports QRCodeComponent,
import { TranslateService } from '@ngx-translate/core';
import { ComunicacionInternaService } from '../../../../../servicios/shared/communications/comunicacion-interna.service';
import { DescargaExcel } from '../../../../../servicios/shared/ui/descarga-excel';
import { ExcelColumnas } from '../../../../../interfaces/ExcelColumnas';
import { Subject, takeUntil } from 'rxjs';

@Component({
  selector: 'app-interno-egresos-catalogos-proveedores-lista',
  templateUrl: './proveedores_catalogo_egresos.component.html',
  standalone: false,
  styleUrls: [
    '../../../../../styles/input_group.css',
    '../../../../../styles/buttons.css',
    '../../../../../styles/modals.css',
    '../../../../../styles/proveedores.css',
    '../../../../../styles/collapsible.css',
    '../../../../../styles/row.css',
    '../../../../../styles/cards.css',
    '../../../../../styles/encabezados.css',
    '../../../../../styles/div_busqueda.css',
    '../../../../../styles/radioButtons.css',
    '../../../../../styles/paginador.css',
    '../../../../../styles/tabs.css',
    '../../../../../styles/loading.css',
    '../../../../../styles/listas_ps.css',
    '../../../../../styles/landing.css',
    '../../../../../styles/colores.css',
    '../../../../../styles/navegador.css',
    '../../../../../styles/switches.css',
    '../../../../../styles/ubicaciones.css',
    '../../../../../styles/field_header.css',
    '../../egresos.css',
    './proveedores_catalogo_egresos.component.css'
  ]
})

export class ListaProvEgresosComponent implements OnInit, OnDestroy {
  list_proveedores_general: any = [];
  indicador_proveedores_general:'hoy'|'esta_semana'|'este_mes'|'mes_anterior'|'otras_fechas'|'all_partidas' = 'hoy';
  rangoPeriodoProveedoresGeneral: Date[] | undefined;

  list_proveedores_mx: any = [];
  indicador_proveedores_mx:'hoy'|'esta_semana'|'este_mes'|'mes_anterior'|'otras_fechas'|'all_partidas' = 'hoy';
  rangoPeriodoProveedoresMX: Date[] | undefined;

  list_proveedores_ext: any = [];
  indicador_proveedores_ext:'hoy'|'esta_semana'|'este_mes'|'mes_anterior'|'otras_fechas'|'all_partidas' = 'hoy';
  rangoPeriodoProveedoresEXT: Date[] | undefined;

  arraybitacoraProv: any = [];
  public window_prov_bitacora_view: boolean = false;

  arrayCatProvDeleted: any = [];
  public window_prov_deleted_view: boolean = false;

  windowQRScanToViewProv: boolean = false;
  windowProvViewQRGenerado: boolean = false;
  windowInfoProv: boolean = false;
  validateQRcodeProv: boolean = false;
  procesandoQrProv = false;

  public window_prov_auth_soli_view: boolean = false;
  public window_prov_user_vinc_view: boolean = false;
  public window_prov_detalle_view: boolean = false;
  public token_proveedor_info: string = "";

  readonly qrUrl = signal<string | null>(null);
  qrScanner?: Html5QrcodeScanner;

  private abrirModalTimer?: ReturnType<typeof setTimeout>;

  private destruir$ = new Subject<void>();

  constructor(
    private validator: ValidatorServService,
    private proveedorServ: ProveedoresService,
    private translate: TranslateService,
    private servXlsx: DescargaExcel,
    private relInterna: ComunicacionInternaService,
    private cd: ChangeDetectorRef
  ) {
  }

  ngOnInit(): void {
    this.getRespuestaRegistroProveed();
    this.listaBitacoraProv();
    this.lista_proveedores('hoy');
    this.lista_proveedores_mx('hoy');
    this.lista_proveedores_ext('hoy');
  }

  verModalEscaneoQR(): void {
    this.resetEstadoQrProv();
    this.windowQRScanToViewProv = true;
  }
  
  onAbrirModalQrProv(): void {
    this.cancelarTimerApertura();
    this.resetEstadoQrProv();

    this.abrirModalTimer = setTimeout(() => {
      this.buscarScannRfcProv();
    }, 0);
  }

  onCerrarModalQrProv(): void {
    this.cancelarTimerApertura();
    this.limpiarScanner();
    this.procesandoQrProv = false;
  }

  buscarScannRfcProv(){
    this.limpiarScanner();
    this.procesandoQrProv = false;

    const config: any = {
      fps: 10,
      qrbox: { width: 250, height: 250 },
      rememberLastUsedCamera: true,
    };

    this.qrScanner = new Html5QrcodeScanner('viewScannerQrRfcProv', config, false);

    this.qrScanner.render(
      (decodedText: string, decodedResult: any) =>
        this.scanYesRfcProv(decodedText, decodedResult),
      (errorMessage: string) => this.onScanErrorRfcProv(errorMessage)
    );
  }
  
  limpiarScanner(): void {
    if (this.qrScanner) {
      this.qrScanner.clear().catch(() => {});
      this.qrScanner = undefined;
    }
  }

  scanYesRfcProv(decodedText:any, decodedResult:any) {
    const payload = String(decodedText ?? '').trim();
    if (!payload || this.procesandoQrProv) {
      return;
    }

    this.procesandoQrProv = true;
    this.limpiarScanner();
    
    this.proveedorServ.verificarQrProv(payload).subscribe({
      next: (res: any) => {
        const tokenProv = res?.data?.token_cat_proveedores;
        if (res?.status === 'success' && tokenProv) {
          this.validateQRcodeProv = true;
          this.token_proveedor_info = tokenProv;
          this.procesandoQrProv = false;
          this.windowQRScanToViewProv = false;
          this.windowInfoProv = true;
        } else {
          this.resetEstadoQrProv();
          this.notificarErrorQr('No se pudo validar el código QR del proveedor.');
        }
      },
      error: (err: any) => {
        this.resetEstadoQrProv();
        const msg =
          err?.error?.message ||
          'El código QR no es válido, fue alterado o el proveedor no está autorizado.';
        this.notificarErrorQr(msg);
      },
    });
  }

  onScanErrorRfcProv(errorMessage:any) {
    console.log(`Code scan error = ${errorMessage}`);
  }

  reintentarEscaneoProv(): void {
    this.windowInfoProv = false;
    this.resetEstadoQrProv();
    this.windowQRScanToViewProv = true;
    this.onAbrirModalQrProv();
  }

  private resetEstadoQrProv(): void {
    this.validateQRcodeProv = false;
    this.windowInfoProv = false;
    this.token_proveedor_info = "";
    this.procesandoQrProv = false;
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

  getRespuestaRegistroProveed() {
    this.relInterna.mensajeProveedorEgresos$.subscribe(
      (mensaje: any) => {
        mensaje == "registro aprobado" ? this.listaBitacoraProv() : null;
        mensaje == "registro aprobado" ? this.lista_proveedores('hoy') : null;
        mensaje == "registro aprobado" ? this.lista_proveedores_mx('hoy') : null;
        mensaje == "registro aprobado" ? this.lista_proveedores_ext('hoy') : null;
        mensaje == "registro aprobado" ? this.listaProveedoresDeleted() : null;
      }
    );
  }

  provAuthSoliVer(){
    this.window_prov_auth_soli_view = true;
  }

  provUserVincVer(){
    this.window_prov_user_vinc_view = true;
  }

  verBitacoraProveedor(){
    this.window_prov_bitacora_view = true;
    if (this.arraybitacoraProv.length === 0) this.listaBitacoraProv();
  }

  listaBitacoraProv() {
    this.proveedorServ.catalogoProveedoresBitacora().subscribe(
      response => {
        if (response.status == 'success') {
          //this.arraybitacoraProv = response.bitacora;
        }
      },
      error => {
        console.log(error);
      }
    );
  }

  recargar_lista_proveedores() {
    this.lista_proveedores(this.indicador_proveedores_general);
  }

  lista_proveedores(filtro: 'hoy'|'esta_semana'|'este_mes'|'mes_anterior'|'otras_fechas'|'all_partidas') {
    this.indicador_proveedores_general = filtro;
    let periodo_inicio = '';
    let periodo_fin = '';

    if (filtro == 'otras_fechas') {
      var prov_gral_otras_fechas = document.getElementById("prov_gral_otras_fechas");
      if (this.rangoPeriodoProveedoresGeneral && this.rangoPeriodoProveedoresGeneral.length === 2) {
        const dateInicio = this.rangoPeriodoProveedoresGeneral[0];
        const dateFin = this.rangoPeriodoProveedoresGeneral[1];
        if (dateInicio && dateFin) {
          const validacionInicio = this.validator.filtroFecha(dateInicio.toISOString().split('T')[0]);
          const validacionFin = this.validator.filtroFecha(dateFin.toISOString().split('T')[0]);
          if (validacionInicio && validacionFin) {
            periodo_inicio = dateInicio.toISOString().split('T')[0];
            periodo_fin = dateFin.toISOString().split('T')[0];
            this.validator.correctoInputRow(prov_gral_otras_fechas);
          } else {
            this.validator.errorInputRow(prov_gral_otras_fechas);
            return;
          }
        } else {
          this.validator.errorInputRow(prov_gral_otras_fechas);
          return;
        }
      } else {
        this.validator.errorInputRow(prov_gral_otras_fechas);
        return;
      }
    }

    this.proveedorServ.catalogoProveedoresGeneral(filtro,periodo_inicio,periodo_fin).pipe(takeUntil(this.destruir$)).subscribe({
      next: (response) => this.procesarRespuestaGralProv(response),
      error: (err) => this.manejarErrorGralProv(err)
    });
  }
  
  private procesarRespuestaGralProv(response: any) {
    if (response.status === 'success') {
      response.proveedores.sort((a: any, b: any) => a.nombre.localeCompare(b.nombre));
      this.list_proveedores_general = response.proveedores;
      this.cd.detectChanges();
    } else {
      this.list_proveedores_general = [];
    }
  }

  private manejarErrorGralProv(error: any) {
    console.error('Error al obtener la información solicitada:', error);
    this.list_proveedores_general = [];
  }

  recargar_proveedores_mx() {
    this.lista_proveedores_mx(this.indicador_proveedores_mx);
  }

  lista_proveedores_mx(filtro: 'hoy'|'esta_semana'|'este_mes'|'mes_anterior'|'otras_fechas'|'all_partidas') {
    this.indicador_proveedores_mx = filtro;
    let periodo_inicio = '';
    let periodo_fin = '';

    if (filtro == 'otras_fechas') {
      var mx_prov_otras_fechas = document.getElementById("mx_prov_otras_fechas");
      if (this.rangoPeriodoProveedoresMX && this.rangoPeriodoProveedoresMX.length === 2) {
        const dateInicio = this.rangoPeriodoProveedoresMX[0];
        const dateFin = this.rangoPeriodoProveedoresMX[1];
        if (dateInicio && dateFin) {
          const validacionInicio = this.validator.filtroFecha(dateInicio.toISOString().split('T')[0]);
          const validacionFin = this.validator.filtroFecha(dateFin.toISOString().split('T')[0]);
          if (validacionInicio && validacionFin) {
            periodo_inicio = dateInicio.toISOString().split('T')[0];
            periodo_fin = dateFin.toISOString().split('T')[0];
            this.validator.correctoInputRow(mx_prov_otras_fechas);
          } else {
            this.validator.errorInputRow(mx_prov_otras_fechas);
            return;
          }
        } else {
          this.validator.errorInputRow(mx_prov_otras_fechas);
          return;
        }
      } else {
        this.validator.errorInputRow(mx_prov_otras_fechas);
        return;
      }
    }

    this.proveedorServ.catalogoProveedoresMX(filtro,periodo_inicio,periodo_fin).pipe(takeUntil(this.destruir$)).subscribe({
      next: (response) => this.procesarRespuestaMXPRVList(response),
      error: (err) => this.manejarErrorMXPRVList(err)
    });
  }
  
  private procesarRespuestaMXPRVList(response: any) {
    if (response.status === 'success') {
      response.proveedores.sort((a: any, b: any) => a.nombre.localeCompare(b.nombre));
      this.list_proveedores_mx = response.proveedores;
      this.cd.detectChanges();
    } else {
      this.list_proveedores_mx = [];
    }
  }

  private manejarErrorMXPRVList(error: any) {
    console.error('Error al obtener la información solicitada:', error);
    this.list_proveedores_mx = [];
  }

  recargar_lista_proveedores_ext() {
    this.lista_proveedores_ext(this.indicador_proveedores_ext);
  }

  lista_proveedores_ext(filtro: 'hoy'|'esta_semana'|'este_mes'|'mes_anterior'|'otras_fechas'|'all_partidas') {
    this.indicador_proveedores_ext = filtro;
    let periodo_inicio = '';
    let periodo_fin = '';

    if (filtro == 'otras_fechas') {
      var ext_prv_otras_fechas = document.getElementById("ext_prv_otras_fechas");
      if (this.rangoPeriodoProveedoresEXT && this.rangoPeriodoProveedoresEXT.length === 2) {
        const dateInicio = this.rangoPeriodoProveedoresEXT[0];
        const dateFin = this.rangoPeriodoProveedoresEXT[1];
        if (dateInicio && dateFin) {
          const validacionInicio = this.validator.filtroFecha(dateInicio.toISOString().split('T')[0]);
          const validacionFin = this.validator.filtroFecha(dateFin.toISOString().split('T')[0]);
          if (validacionInicio && validacionFin) {
            periodo_inicio = dateInicio.toISOString().split('T')[0];
            periodo_fin = dateFin.toISOString().split('T')[0];
            this.validator.correctoInputRow(ext_prv_otras_fechas);
          } else {
            this.validator.errorInputRow(ext_prv_otras_fechas);
            return;
          }
        } else {
          this.validator.errorInputRow(ext_prv_otras_fechas);
          return;
        }
      } else {
        this.validator.errorInputRow(ext_prv_otras_fechas);
        return;
      }
    }

    this.proveedorServ.catalogoProveedoresExtranjeros(filtro,periodo_inicio,periodo_fin).pipe(takeUntil(this.destruir$)).subscribe({
      next: (response) => this.procesarRespuestaEXTPRVList(response),
      error: (err) => this.manejarErrorEXTPRVList(err)
    });
  }
  
  private procesarRespuestaEXTPRVList(response: any) {
    if (response.status === 'success') {
      response.proveedores.sort((a: any, b: any) => a.nombre.localeCompare(b.nombre));
      this.list_proveedores_ext = response.proveedores;
      this.cd.detectChanges();
    } else {
      this.list_proveedores_ext = [];
    }
  }

  private manejarErrorEXTPRVList(error: any) {
    console.error('Error al obtener la información solicitada:', error);
    this.list_proveedores_ext = [];
  }

  verProveedoresEliminados(){
    this.window_prov_deleted_view = true
    if (this.arrayCatProvDeleted.length === 0) this.listaProveedoresDeleted();
  }

  listaProveedoresDeleted() {
    this.proveedorServ.provEliminados().subscribe(
      response => {
        if (response.status == 'success') {
          this.arrayCatProvDeleted = response.proveedor;
        }
      },
      error => {
        console.log(error);
      }
    );
  }

  descarga_excel_provs_general() {
    const columnas: ExcelColumnas[] = [
      { label: "folio", field: "folio", align: "center" },
      { label: this.translate.instant("prov"), field: "nombre", align: "left" },
      { label: this.translate.instant("comercial_name"), field: "nombre_comercial", align: "left" },
      { label: "pais", field: "pais", align: "center" },
      { label: "rfc generico", field: "rfc_generico", align: "center" },
      { label: "rfc", field: "rfc_prov", align: "center" },
      { label: "idTax", field: "tax_id_prov", align: "center" },
      { label: "Cuenta contable", field: "cuenta_contable", align: "center" },
      { label: this.translate.instant("yes_auth"), field: "autorizado_translate", align: "center", translate: true },
      { label: "fecha de autorización", field: "auth_fecha", align: "center" }
    ];
    this.servXlsx.descarga_xlsx_documento(this.list_proveedores_general, columnas, 'proveedores', 'Catálogo de proveedores.xlsx');
  }

  solicita_auth_prov(token_proveedor: any) {
    //console.log(token_proveedor);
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
        this.proveedorServ.solicitarValidateProveedor(token_proveedor).subscribe(
          response => {
            let translate_response = this.translate.instant(response.message);
            if (response.status == "success") {
              setTimeout(function () {
                Swal.fire({
                  position: "center",
                  icon: "success",
                  title: translate_response,
                  showConfirmButton: false,
                  timer: 3000
                })
              }, 1000);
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
          }, error => { console.log(error); }
        );
      }
    })
  }
  
  cargarEImprimirQr(tokenCliente: string): void {
    this.windowProvViewQRGenerado = false;
    this.proveedorServ.getQrProvImagen(tokenCliente).subscribe({
      next: (blob) => {
        const url = URL.createObjectURL(blob);
        this.qrUrl.set(url);
        this.windowProvViewQRGenerado = true;
      },
      error: (err) => console.error(err),
    });
  }

  infoProvDetalle(token_cat_proveedores: any) {
    this.window_prov_detalle_view = true;
    this.token_proveedor_info = token_cat_proveedores;
  }

  matarProveedor(token_cat_proveedores: any) {
    Swal.fire({
      title: this.translate.instant("swal_attenc"),
      text: "¿Desea eliminar este proveedor?",
      icon: 'warning',
      confirmButtonColor: '#388E3C',
      confirmButtonText: 'Sí, actualizar',
      showCancelButton: true,
      cancelButtonColor: '#D32F2F',
      cancelButtonText: this.translate.instant("swal_cancel"),
    }).then((result) => {
      if (result.isConfirmed) {
        this.proveedorServ.movetorecycleprov(token_cat_proveedores).subscribe(
          response => {
            let translate_response = this.translate.instant(response.message);
            if (response.status == 'success') {
              Swal.fire({
                position: 'center',
                icon: 'success',
                title: translate_response,
                showConfirmButton: false,
                timer: 3000
              })
              this.recargar_lista_proveedores();
              this.recargar_proveedores_mx();
              this.recargar_lista_proveedores_ext();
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
          error => {
            console.log(error);
          }
        )
      } else {

      }
    });
  }

  reviveProveedor(token_cat_proveedores: any) {
    Swal.fire({
      title: this.translate.instant("swal_attenc"),
      text: "¿Desea restaurar este proveedor?",
      icon: 'warning',
      confirmButtonColor: '#388E3C',
      confirmButtonText: 'Sí, actualizar',
      showCancelButton: true,
      cancelButtonColor: '#D32F2F',
      cancelButtonText: this.translate.instant("swal_cancel"),
    }).then((result) => {
      if (result.isConfirmed) {
        this.proveedorServ.reviveProveedor(token_cat_proveedores).subscribe(
          response => {
            let translate_response = this.translate.instant(response.message);
            if (response.status == 'success') {
              Swal.fire({
                position: 'center',
                icon: 'success',
                title: translate_response,
                showConfirmButton: false,
                timer: 3000
              })
              this.recargar_lista_proveedores();
              this.recargar_proveedores_mx();
              this.recargar_lista_proveedores_ext();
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
          error => {
            console.log(error);
          }
        )
      } else {

      }
    });
  }

  rematarProveedor(token_cat_proveedores: any) {
    Swal.fire({
      title: this.translate.instant("swal_attenc"),
      text: "¿Desea eliminar permanentemente este proveedor?",
      icon: 'warning',
      confirmButtonColor: '#388E3C',
      confirmButtonText: 'Sí, actualizar',
      showCancelButton: true,
      cancelButtonColor: '#D32F2F',
      cancelButtonText: this.translate.instant("swal_cancel"),
    }).then((result) => {
      if (result.isConfirmed) {
        this.proveedorServ.remataProveedor(token_cat_proveedores).subscribe(
          response => {
            let translate_response = this.translate.instant(response.message);
            if (response.status == 'success') {
              Swal.fire({
                position: 'center',
                icon: 'success',
                title: translate_response,
                showConfirmButton: false,
                timer: 3000
              })
              this.recargar_lista_proveedores();
              this.recargar_proveedores_mx();
              this.recargar_lista_proveedores_ext();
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
          error => {
            console.log(error);
          }
        )
      } else {

      }
    });
  }

  ngOnDestroy() {
    this.destruir$.next();
    this.destruir$.complete();
  }
}
