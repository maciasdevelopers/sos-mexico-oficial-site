import { ChangeDetectorRef, Component, input, OnInit, output } from '@angular/core';
import { clienteFormasCobroModelo } from '../../../../../../../modelos/clientes/clienteFormasCobroModelo';
import { FormaPagoService } from '../../../../../../../servicios/ssic/forma-pago.service';
import { DomSanitizer } from '@angular/platform-browser';
import { TranslateService } from '@ngx-translate/core';
import { ClientesService } from '../../../../../../../servicios/ssic/clientes.service';
import { ValidatorServService } from '../../../../../../../servicios/validator-serv.service';
import { FormBuilder } from '@angular/forms';
import { MessageService } from 'primeng/api';
import { InterfPagoForma } from '../../../../../../../interfaces/interf-pago-forma';
import Swal from 'sweetalert2';
import { Html5QrcodeScanner, Html5Qrcode } from "html5-qrcode";
import { global } from '../../../../../../../servicios/global_ssic';

@Component({
  selector: 'ingresos_cliente_info_cobro',
  standalone: false,
  templateUrl: './cliente-info-cobro.html',
  styleUrls: [
    '../../../../../../../styles/input_group.css',
    '../../../../../../../styles/buttons.css',
    '../../../../../../../styles/modals.css',
    '../../../../../../../styles/proveedores.css',
    '../../../../../../../styles/collapsible.css',
    '../../../../../../../styles/row.css',
    '../../../../../../../styles/cards.css',
    '../../../../../../../styles/encabezados.css',
    '../../../../../../../styles/div_busqueda.css',
    '../../../../../../../styles/radioButtons.css',
    '../../../../../../../styles/paginador.css',
    '../../../../../../../styles/tabs.css',
    '../../../../../../../styles/loading.css',
    '../../../../../../../styles/listas_ps.css',
    '../../../../../../../styles/landing.css',
    '../../../../../../../styles/colores.css',
    '../../../../../../../styles/navegador.css',
    '../../../../../../../styles/switches.css',
    '../../../../../../../styles/ubicaciones.css',
    '../../../../../../../styles/field_header.css',
    '../../../../../../../styles/docs_facturas.css',
    '../../../../ingresos.css',
    './cliente-info-cobro.css'
  ]
})
export class ClienteInfoCobro implements OnInit{
  clientInfoSig = input<any>();
  get clientInfo(): any {
    return this.clientInfoSig();
  }

  datosCobroActualizados = output<void>();

  listaFormasCobroIn: InterfPagoForma[] = [];

  public modeloFormasCobro: clienteFormasCobroModelo;

  constructor(
    private _fpago: FormaPagoService,
    private sanitizer:DomSanitizer,
    private translate:TranslateService,
    private _clientServ: ClientesService,
    private validator: ValidatorServService,
    private fb: FormBuilder,
    private cd: ChangeDetectorRef,
    private messageService: MessageService
  ) {
    this.modeloFormasCobro = new clienteFormasCobroModelo(null, null, null, "","", "", "", "", "", "", "000-000-00000000000-0");
  }

  ngOnInit(): void {
    if (this.clientInfo.forma_cobro_pref_tiene_edit && this.listaFormasCobroIn.length === 0) this.listFormaCobro();
    this.modeloFormasCobro.nameEstadoCuenta = this.clientInfo.forma_cobro_pref_estado_cuenta_doc_nombre;
  }

  listFormaCobro(){
    this._fpago.getformapago().subscribe((data:InterfPagoForma[]) => {
      this.listaFormasCobroIn = data;
      //console.log(this.listaFormasCobroIn);
    })
  }

  tieneFormaCobroClient(event:any,clientInfo:any){
    event.checked == true ? $("#decideformacobroDetail").removeClass("noneView") : $("#decideformacobroDetail").addClass("noneView");
    clientInfo.forma_cobro_pref_tiene_edit = event.checked == true ? true : false;
    if (clientInfo.forma_cobro_pref_tiene_edit && this.listaFormasCobroIn.length === 0) this.listFormaCobro();
  }

  changeFormaCobroAltaClient(event:any,clientInfo:any){
    let fpag = this.listaFormasCobroIn.find((row: any) => row.forma === event.value);
    const valida_cion_fpag = event.value != "" && this.validator.filtroAlfaNumerico(event.value) && typeof fpag !== 'undefined';
    clientInfo.forma_cobro_pref_token_edit = valida_cion_fpag ? fpag.token_formapago : '';
    const validacion = valida_cion_fpag && clientInfo.forma_cobro_pref_token_edit != clientInfo.forma_cobro_pref_token;
    validacion ? this.validator.correctoInputRow(event) : this.validator.errorInputRow(event);
    this.cd.detectChanges();
    if (!validacion) this.messageService.add({ severity: 'error', summary: 'SOS-México informa: ', detail: 'forma de cobro invalida, revisa tu información o comunicate a soporte', life: 3000 });
  }

  cargaDocsEstadoCuenta(e: any) {
    var local = this;
    for (let i = 0; i < e.target.files.length; i++) {
      const document = e.target.files[i];
      let reader = new FileReader();
      reader.readAsDataURL(document);
      if (document.size <= 2000000 && this.validator.filtroTipoArchivo(document.type) == true) {
        this.modeloFormasCobro.typoEstadoCuenta = document.type;
        this.modeloFormasCobro.nameEstadoCuenta = document.name;
        this.validator.correctoTR("#trDocEstadoCuenta");
        this.modeloFormasCobro.docEstadoCuenta = document;
        reader.onload = function () {
          local.regresaHtmlEstadoCuenta(reader.result);
        };
      } else {
        this.validator.errorTR("#trDocEstadoCuenta");
        this.modeloFormasCobro.typoEstadoCuenta = "";
        this.modeloFormasCobro.htmlEstadoCuenta = "";
        if (e.target.files[0].size > 2000000) {
          this.messageService.add({ severity: 'error', summary: 'SOS-México informa: ', detail: 'Este documento excede el tamaño permitido (2MB)', life: 3000 });
        }
        if (document.type != 'image/jpeg' && document.type != 'image/jpg' && document.type != 'image/png') {
          this.messageService.add({ severity: 'error', summary: 'SOS-México informa: ', detail: 'Formato de documento es incorrecto, debe ser Pdf ó imagenes tipo jpg o png', life: 3000 });
        }
      }
    }
  }

  regresaHtmlEstadoCuenta(text_document: any) {
    this.modeloFormasCobro.htmlEstadoCuenta = this.sanitizer.bypassSecurityTrustResourceUrl(text_document);
  }

  deleteDocEstadoCuenta() {
    var file_estado_cuenta = document.getElementById("file_estado_cuenta");
    this.modeloFormasCobro.htmlEstadoCuenta = "";
    this.modeloFormasCobro.docEstadoCuenta = "";
    this.validator.limpiaTR("#trDocCumplimientoObFiscales");
    this.validator.limpiaInputRow(file_estado_cuenta);
  }

  clickEscannerEstadoCuenta() {
    let config: any = { fps: 10, qrbox: { width: 250, height: 250 } };
    let codeQrstfiscal: any = new Html5QrcodeScanner("readerEstadoCuenta", config, false);
    codeQrstfiscal.render(this.scanYesEstadoCuenta, this.onScanErrorEstadoCuenta);
  }

  scanYesEstadoCuenta(decodedText: any, decodedResult: any) {
    global.imagenUrlClFrvQrEstcuenta = decodedText;
    $("#divImgClassEstadoCuenta").removeClass("btnError");
    let imgPerfil = '<iframe id="frameimagenAltaCumplimientoObFiscalClient" style="width: 100%!important; height: 100%!important;border-radius: 8px;position: relative;z-index: 0;" src="' + decodedText + '" frameborder="0"></iframe>';
    $("#divImgClassEstadoCuenta").html(imgPerfil);
    Swal.fire({ position: 'center', icon: 'success', title: 'escaneo completado', showConfirmButton: false, timer: 3000 });
  }

  onScanErrorEstadoCuenta(errorMessage: any) { 
    console.log(`Code scan error = ${errorMessage}`); 
  }

  decideTipoReferenciaPago(event: any, referenciaPago: any,clientInfo:any) {
    $("#txtClabeInt").prop("checked", false);
    $("#txtConvenio").prop("checked", false);
    $("#txtLineaCap").prop("checked", false);

    if (referenciaPago != '' && this.validator.strFilEmp(referenciaPago)) {
      if (referenciaPago == "clabeInterbancaria") {
        this.modeloFormasCobro.tipoReferenciaPago = 'ci';
        clientInfo.forma_cobro_pref_tipo_referencia_edit = 'ci';
        clientInfo.forma_cobro_pref_clabe_interbancaria_edit = '';
      } else if (referenciaPago == "convenio") {
        this.modeloFormasCobro.tipoReferenciaPago = 'co';
        this.modeloFormasCobro.clabeInterbancariaPago = "000-000-00000000000-0";
        clientInfo.forma_cobro_pref_tipo_referencia_edit = 'co';
        clientInfo.forma_cobro_pref_clabe_interbancaria_edit = "000-000-00000000000-0";
      } else if (referenciaPago == "lineaCaptura") {
        this.modeloFormasCobro.tipoReferenciaPago = 'lc';
        this.modeloFormasCobro.clabeInterbancariaPago = "000-000-00000000000-0";
        clientInfo.forma_cobro_pref_tipo_referencia_edit = 'lc';
        clientInfo.forma_cobro_pref_clabe_interbancaria_edit = "000-000-00000000000-0";
      }
      $(event).prop("checked", true);
    } else {
      this.modeloFormasCobro.tipoReferenciaPago = "";
      this.messageService.add({ severity: 'error', summary: 'SOS-México informa: ', detail: 'Error en elección', life: 3000 });
    }
  }

  keyupClabeIntBanc_banco(event: any,clientInfo:any) {
    //clientInfo.nombre_cliente_edit = valor.value;
    const validacion = event.value != '' && this.validator.filtroCuenta(event.value) && event.value.length == 3;
    this.modeloFormasCobro.clabeInterbancariaBanco = validacion ? event.value : "";
    validacion ? this.validator.correctoInputRow(event) : this.validator.errorInputRow(event);
    this.llenaClabeInterbancaria(clientInfo);
  }

  keyupClabeIntBanc_plaza(event: any,clientInfo:any) {
    const validacion = event.value != '' && this.validator.filtroCuenta(event.value) && event.value.length == 3;
    this.modeloFormasCobro.clabeInterbancariaPlaza = validacion ? event.value : "";
    validacion ? this.validator.correctoInputRow(event) : this.validator.errorInputRow(event);
    this.llenaClabeInterbancaria(clientInfo);
  }

  keyupClabeIntBanc_cuenta(event: any,clientInfo:any) {
    const validacion = event.value != '' && this.validator.filtroCuenta(event.value) && event.value.length == 11;
    this.modeloFormasCobro.clabeInterbancariaCuenta = validacion ? event.value : "";
    validacion ? this.validator.correctoInputRow(event) : this.validator.errorInputRow(event);
    this.llenaClabeInterbancaria(clientInfo);
  }

  keyupClabeIntBanc_control(event: any,clientInfo:any) {
    const validacion = event.value != '' && this.validator.filtroCuenta(event.value) && event.value.length == 1;
    this.modeloFormasCobro.clabeInterbancariaControl = validacion ? event.value : "";
    validacion ? this.validator.correctoInputRow(event) : this.validator.errorInputRow(event);
    this.llenaClabeInterbancaria(clientInfo);
  }

  llenaClabeInterbancaria(clientInfo:any) {
    const fCob =this.modeloFormasCobro; 
    const valida_clabeIntbBanco = fCob.clabeInterbancariaBanco != '' && this.validator.filtroCuenta(fCob.clabeInterbancariaBanco) && fCob.clabeInterbancariaBanco.length == 3;
    const valida_clabeIntbPlaza = fCob.clabeInterbancariaPlaza != '' && this.validator.filtroCuenta(fCob.clabeInterbancariaPlaza) && fCob.clabeInterbancariaPlaza.length == 3;
    const valida_clabeIntbCuenta = fCob.clabeInterbancariaCuenta != '' && this.validator.filtroCuenta(fCob.clabeInterbancariaCuenta) && fCob.clabeInterbancariaCuenta.length == 11;
    const valida_clabeIntbControl = fCob.clabeInterbancariaControl != '' && this.validator.filtroCuenta(fCob.clabeInterbancariaControl) && fCob.clabeInterbancariaControl.length == 1;
    const allClabeInterbancaria = valida_clabeIntbBanco && valida_clabeIntbPlaza && valida_clabeIntbCuenta && valida_clabeIntbControl;
    clientInfo.forma_cobro_pref_clabe_interbancaria_edit = allClabeInterbancaria ? fCob.clabeInterbancariaBanco + '-' + fCob.clabeInterbancariaPlaza + '-' + fCob.clabeInterbancariaCuenta + '-' + fCob.clabeInterbancariaControl : "";
  }

  keypressClabeIntBanc(event: any) {
    var clave = String.fromCharCode(!event.charCode ? event.which : event.charCode);
    if (!/^[0-9]*$/.test(clave)) {
      this.validator.deten(event);
    }
  }

  validaFormaCobro(clientInfo:any): boolean {
    if (!clientInfo.forma_cobro_pref_tiene) {
      return false;
    }
    
    // 2. Validar que el concepto/forma de cobro tenga texto
    const conceptoValido = clientInfo.forma_cobro_pref_concepto && clientInfo.forma_cobro_pref_concepto.trim() !== '';
    if (!conceptoValido) {
      return false;
    }

    // 2. Detectar si hubo cambios reales en los campos editables comparados con los originales
    const tokenCambiado = clientInfo.forma_cobro_pref_token_edit !== clientInfo.forma_cobro_pref_token;
    const conceptoCambiado = clientInfo.forma_cobro_pref_concepto_edit !== clientInfo.forma_cobro_pref_concepto; // (Asegúrate de tener esta propiedad si aplica)
    const tipoRefCambiado = clientInfo.forma_cobro_pref_tipo_referencia_edit !== clientInfo.forma_cobro_pref_tipo_referencia;

    let archivoCambiado = false;
    if (clientInfo.forma_cobro_pref_token_edit == "RkxGMTRidG44ZWJJYVh0dUlDK1o4Zz09OjoxMjM0NTY3ODEyMzQ1Njc4") {
      archivoCambiado = this.modeloFormasCobro.nameEstadoCuenta !== clientInfo.forma_cobro_pref_estado_cuenta_doc_nombre;
    }

    let clabeCambiadaOValida = false;
    if (clientInfo.forma_cobro_pref_tipo_referencia_edit === 'ci') {
      const clabe = clientInfo.forma_cobro_pref_clabe_interbancaria_edit;
      const esClabeValida = clabe && clabe.length === 21;
      const clabeOriginal = clientInfo.forma_cobro_pref_clabe_interbancaria || '';
      const clabeCambiada = clabe !== clabeOriginal;
      
      clabeCambiadaOValida = esClabeValida && clabeCambiada;
    }
  
    // 3. La función retorna TRUE si al menos uno de los elementos principales sufrió un cambio y es válido
    const huboCambios = tokenCambiado || archivoCambiado || clabeCambiadaOValida || tipoRefCambiado;

    return huboCambios;
  }

  saveFormaCobroCliente(clientInfo:any){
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
        this._clientServ.actualizaFormaCobroCliente(
          clientInfo.token_cliente,
          clientInfo.forma_cobro_pref_tiene_edit,
          clientInfo.forma_cobro_pref_token_edit,
          clientInfo.forma_cobro_pref_tipo_referencia_edit,
          clientInfo.forma_cobro_pref_clabe_interbancaria_edit,
          this.modeloFormasCobro.docEstadoCuenta
        ).subscribe(
          response => {
            //console.log(response.message);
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
              this.datosCobroActualizados.emit();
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
          },
          error => {
            console.log(error);
          }
        );
      }
    })
  }
}
