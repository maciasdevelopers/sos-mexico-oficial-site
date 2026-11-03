import { Component,OnInit, Input, ElementRef, Renderer2, ViewChild, OnDestroy, ChangeDetectorRef } from '@angular/core';
import { InterfPais } from '../../../../../../interfaces/interf-pais';
import { PaisService } from '../../../../../../servicios/ssic/pais.service';
import { ServiciosService } from '../../../../../../servicios/ssic/servicios.service';
import { MonedasService } from '../../../../../../servicios/monedas.service';
import { InterfUmedida } from '../../../../../../interfaces/interf-umedida';
import { UniMedServService } from '../../../../../../servicios/uni-med-serv.service';
import { DescuentosService } from '../../../../../../servicios/ssic/descuentos.service';
import { DireccionesService } from '../../../../../../servicios/ssic/direcciones.service';
import { PromocionesService } from '../../../../../../servicios/ssic/promociones.service';
import { CatSatServService } from '../../../../../../servicios/ssic/cat-sat-serv.service';
import { Usuarios } from '../../../../../../modelos/Usuarios';
import { DomSanitizer } from '@angular/platform-browser';
import { InterfPagoForma } from '../../../../../../interfaces/interf-pago-forma';
import { FormaPagoService } from '../../../../../../servicios/ssic/forma-pago.service';
import { ClientesService } from '../../../../../../servicios/ssic/clientes.service';
import Swal from 'sweetalert2';

import { Html5Qrcode, Html5QrcodeScanner } from 'html5-qrcode';
// To use Html5Qrcode (more info below)
//<qrcode [qrdata]="'Tu cadena de datos'" [width]="256" [errorCorrectionLevel]="'M'"></qrcode> imports QRCodeComponent,
import { TranslateService } from '@ngx-translate/core';
import { FormGroup, FormControl, Validators, FormBuilder } from '@angular/forms';

import { ValidatorServService } from '../../../../../../servicios/validator-serv.service';

//import { parsePhoneNumber } from 'libphonenumber-js';
import { RegimenFiscalService } from '../../../../../../servicios/regimen-fiscal.service';
import { Subject, takeUntil } from 'rxjs';
import { ExcelColumnas } from '../../../../../../interfaces/ExcelColumnas';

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
    './clientes_catalogo.component.css']
})

export class ListaClientesIngresosComponent implements OnInit, OnDestroy {
  public validateQRcodeCliente:boolean = false;
  list_clientes_general:any = [];
  indicador_clientes_general:'hoy'|'esta_semana'|'este_mes'|'mes_anterior'|'otras_fechas'|'all_partidas' = 'hoy';
  rangoPeriodoClientesGeneral: Date[] | undefined;

  list_clientes_mx:any = [];
  indicador_clientes_mx:'hoy'|'esta_semana'|'este_mes'|'mes_anterior'|'otras_fechas'|'all_partidas' = 'hoy';
  rangoPeriodoClientesMX: Date[] | undefined;

  list_clientes_ext:any = [];
  indicador_clientes_ext:'hoy'|'esta_semana'|'este_mes'|'mes_anterior'|'otras_fechas'|'all_partidas' = 'hoy';
  rangoPeriodoClientesEXT: Date[] | undefined;

  public windowInfoCliente:boolean = false;
  public tokenInfoCliente:string = "";

  public view_bool_deleted_catalogos:boolean = false;
  catClientEliminados:any = [];




  @ViewChild('buscaClaveSat') buscaClaveSat: ElementRef = {} as ElementRef;









  nuevoRegistro = { apellidoPaterno: '', apellidoMaterno: '', nombres: '', area: '', cargo: '' };
  
  

  






  private destruir$ = new Subject<void>();

  constructor(
    private renderer: Renderer2,
    private dirServ:DireccionesService,
    private _pais:PaisService,
    private _servicioServ:ServiciosService,
    private monedasServ: MonedasService,
    private _medidasServ: UniMedServService,
    private _descServ: DescuentosService,
    private _promoServ: PromocionesService,
    private _catSat: CatSatServService,
    private _fpago: FormaPagoService,
    private sanitizer:DomSanitizer,
    private translate:TranslateService,
    private _clientServ: ClientesService,
    private validator: ValidatorServService,
    private _monedasServ: MonedasService,
    private _regimen:RegimenFiscalService,
    private fb: FormBuilder,
    private cd: ChangeDetectorRef
  ) {
  }

  ngOnInit(): void {
    this.verCatGeneralClientes('hoy');
    this.verMXClientes('hoy');
    this.verEXTClientes('hoy');
    this.listaClientesEliminados();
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
      next: (response) => this.procesarRespuestaGralClient(response),
      error: (err) => this.manejarErrorGralClient(err)
    });
  }

  private procesarRespuestaGralClient(response: any) {
    if (response.status === 'success') {
      response.clientes.sort((a: any, b: any) => a.nombre.localeCompare(b.nombre));
      this.list_clientes_general = response.clientes;
      console.log(this.list_clientes_general)
      this.cd.detectChanges();
    } else {
      this.list_clientes_general = [];
    }
  }

  private manejarErrorGralClient(error: any) {
    console.error('Error al cargar la lista de clientes:', error);
    this.list_clientes_general = [];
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
      next: (response) => this.procesarRespuestaMXClientList(response),
      error: (err) => this.manejarErrorMXClientList(err)
    });
  }

  private procesarRespuestaMXClientList(response: any) {
    if (response.status === 'success') {
      response.clientes.sort((a: any, b: any) => a.nombre.localeCompare(b.nombre));
      this.list_clientes_mx = response.clientes;
      this.cd.detectChanges();
    } else {
      this.list_clientes_mx = [];
    }
  }

  private manejarErrorMXClientList(error: any) {
    console.error('Error al cargar la lista de clientes:', error);
    this.list_clientes_mx = [];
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
      next: (response) => this.procesarRespuestaEXTClientList(response),
      error: (err) => this.manejarErrorEXTClientList(err)
    });
  }

  private procesarRespuestaEXTClientList(response: any) {
    if (response.status === 'success') {
      response.clientes.sort((a: any, b: any) => a.nombre.localeCompare(b.nombre));
      this.list_clientes_ext = response.clientes;
      this.cd.detectChanges();
    } else {
      this.list_clientes_ext = [];
    }
  }

  private manejarErrorEXTClientList(error: any) {
    console.error('Error al cargar la lista de clientes:', error);
    this.list_clientes_ext = [];
  }

  buscarScannRfcCliente(){
    var cameraId:any = '';
    Html5Qrcode.getCameras().then(devices => {
      if (devices && devices.length) {
        cameraId = devices[0].id;
        console.log(cameraId);
      }
    }).catch(err => {
      // handle err
    });
    let config:any = {fps:10,qrbox: { width: 250, height: 250 }};
    let codeQrstfiscal:any = new Html5QrcodeScanner("viewScannerQrRfcProv",config,false);
    codeQrstfiscal.render(this.scanYesRfcCliente,this.onScanErrorRfcCliente);
  }

  scanYesRfcCliente(decodedText:any, decodedResult:any) {
    let funciones:any = this;
    console.log(`Scan result: ${decodedText}`, decodedResult);
    this.validateQRcodeCliente = true;
    this.windowInfoCliente = true;
    this.tokenInfoCliente = decodedText;
  }

  onScanErrorRfcCliente(errorMessage:any) {console.log(`Code scan error = ${errorMessage}`);}

  functViewClienteData(clientGen:any){
    this.windowInfoCliente = true;
    this.tokenInfoCliente = clientGen.token_cat_clientes;
  }



  solicitarValidacionCliente(token_cat_clientes:any){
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
        this._clientServ.solicitaValidacionCliente(token_cat_clientes).subscribe(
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

  savePapeleraCliente(token_cat_clientes:any){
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
        this._clientServ.eliminaCliente(token_cat_clientes).subscribe(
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

  listaClientesEliminados(){
    this.view_bool_deleted_catalogos = false;
    this._clientServ.catalogoEliminadosClientes().subscribe(
      response => {
        console.log(response.status);
        if (response.status == 'success') {
          this.view_bool_deleted_catalogos = true;
          this.catClientEliminados = response.clientes;
          console.log(response.clientes);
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

  matarCliente(token_cat_clientes: any) {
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
        this._clientServ.eliminaCliente(token_cat_clientes).subscribe(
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
    this.listaClientesEliminados();
  }

  verBitacoraCliente(){
    // TODO: Implementar vista de bitácora de cliente
    console.log("Ver bitácora de cliente");
  }

  descarga_excel_clientes_general() {
    const columnas: ExcelColumnas[] = [
      { label: "folio", field: "folio", align: "center" },
      { label: this.translate.instant("client"), field: "nombre", align: "left" },
      { label: this.translate.instant("comercial_name"), field: "nombre_comercial", align: "left" },
      { label: "pais", field: "pais", align: "center" },
      { label: "rfc generico", field: "rfc_generico", align: "center" },
      { label: "rfc", field: "rfc_client", align: "center" },
      { label: "idTax", field: "tax_id_client", align: "center" },
      { label: "Cuenta contable", field: "cuenta_contable", align: "center" },
      { label: this.translate.instant("yes_auth"), field: "autorizado_translate", align: "center", translate: true },
      { label: "fecha de autorización", field: "auth_fecha", align: "center" }
    ];
    // TODO: Implementar servicio de descarga de Excel para clientes
    // this.servXlsx.descarga_xlsx_documento(this.list_clientes_general, columnas, 'clientes', 'Catálogo de clientes.xlsx');
  }

  ngOnDestroy() {
    this.destruir$.next();
    this.destruir$.complete();
  }
}
