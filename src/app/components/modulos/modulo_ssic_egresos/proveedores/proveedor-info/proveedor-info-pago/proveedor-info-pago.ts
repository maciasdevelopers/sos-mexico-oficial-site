import { ChangeDetectorRef, Component, input, OnInit, output } from '@angular/core';
import { InterfPagoForma } from '../../../../../../interfaces/interf-pago-forma';
import { ValidatorServService } from '../../../../../../servicios/validator-serv.service';
import { FormaPagoService } from '../../../../../../servicios/ssic/forma-pago.service';
import { DomSanitizer } from '@angular/platform-browser';
import { ProveedoresService } from '../../../../../../servicios/proveedores.service';
import { TranslateService } from '@ngx-translate/core';
import { FormBuilder } from '@angular/forms';
import { MessageService } from 'primeng/api';
import { Html5QrcodeScanner, Html5Qrcode } from "html5-qrcode";
import Swal from 'sweetalert2';
import { global } from '../../../../../../servicios/global_ssic';

@Component({
  selector: 'egresos_proveedor_info_pago',
  standalone: false,
  templateUrl: './proveedor-info-pago.html',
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
    '../../../../../../styles/docs_facturas.css',
    '../../../egresos.css',
    './proveedor-info-pago.css'
  ]
})
export class ProveedorInfoPago {
  provInfoSig = input<any>();
  get provInfo(): any {
    return this.provInfoSig();
  }

  datosPagoActualizados = output<void>();

  listaFormasPagoIn: InterfPagoForma[] = [];

  public docEstadoCuenta: any;
  public htmlEstadoCuenta: any = "";
  public typoEstadoCuenta: any;
  public clabeInterbancariaBanco: string = "";
  public clabeInterbancariaPlaza: string = "";
  public clabeInterbancariaCuenta: string = "";
  public clabeInterbancariaControl: string = "";
  public clabeInterbancariaPago: string = "000-000-00000000000-0";
  public decideformapagoDetail: boolean = false;

  constructor(
    private validator: ValidatorServService,
    private formaPagoServ: FormaPagoService,
    private sanitizer: DomSanitizer,
    private proveedorServ: ProveedoresService,
    private translate: TranslateService,
    private fb: FormBuilder,
    private cd: ChangeDetectorRef,
    private messageService: MessageService
  ) {
  }

  tieneFormaPagoProv(event: any,provInfo:any) {
    event.checked == true ? $("#decideformapagoDetail").removeClass("noneView") : $("#decideformapagoDetail").addClass("noneView");
    provInfo.forma_pago_tiene_edit = event.checked == true ? true : false;
    if (provInfo.forma_pago_tiene_edit && this.listaFormasPagoIn.length === 0) this.listFormaPago();
  }

  listFormaPago() {
    this.formaPagoServ.getformapago().subscribe((data: InterfPagoForma[]) => {
      this.listaFormasPagoIn = data;
      //console.log(this.listaFormasPagoIn);
    })
  }

  changeFormaPagoAltaProv(event: any,provInfo:any) {
    let fpag = this.listaFormasPagoIn.find((row: any) => row.forma === event.value);
    const valida_cion_fpag = event.value != "" && this.validator.filtroAlfaNumerico(event.value) && typeof fpag !== 'undefined';
    provInfo.forma_pago_token_edit = valida_cion_fpag ? fpag.token_formapago : '';
    const validacion = valida_cion_fpag && provInfo.forma_pago_token_edit != provInfo.forma_pago_token;
    validacion ? this.validator.correctoInputRow(event) : this.validator.errorInputRow(event);
    this.cd.detectChanges();
    if (!validacion) this.messageService.add({ severity: 'error', summary: 'SOS-México informa: ', detail: 'forma de pago invalida, revisa tu información o comunicate a soporte', life: 3000 });
  }

  cargaDocsEstadoCuenta(e: any) {
    var local = this;
    for (let i = 0; i < e.target.files.length; i++) {
      const document = e.target.files[i];
      let reader = new FileReader();
      reader.readAsDataURL(document);
      if (document.size <= 2000000 && this.validator.filtroTipoArchivo(document.type) == true) {
        this.typoEstadoCuenta = document.type;
        this.validator.correctoTR("#trDocEstadoCuenta");
        this.docEstadoCuenta = document;

        reader.onload = function (this) {
          //let imgPerfil = '<img class="responsive-img" style="width: 100%!important; height: 100%!important;border-radius: 8px;position: relative;z-index: 0;" src="'+reader.result+'">';
          //let imgPerfil = '<iframe id="framedocSituacionFiscal" style="width: 100%!important; height: 100%!important;border-radius: 8px;position: relative;z-index: 0;" src="'+reader.result+'" frameborder="0"></iframe>';
          local.regresaHtmlEstadoCuenta(reader.result);
        }
      } else {
        this.validator.errorTR("#trDocEstadoCuenta");
        this.typoEstadoCuenta = "";
        this.htmlEstadoCuenta = "";
        if (e.target.files[0].size > 2000000) {
          //M.toast({html: "Este documento excede el tamaño permitido (2MB)", classes: 'rounded'});
        }
        if (document.type != 'image/jpeg' && document.type != 'image/jpg' && document.type != 'image/png') {
          //M.toast({html: "Formato de documento es incorrecto, debe ser Pdf ó imagenes tipo jpg o png", classes: 'rounded'});
        }
      }
      //console.log(this.htmlEstadoCuenta);
    }
  }

  regresaHtmlEstadoCuenta(text_document: any) {
    this.htmlEstadoCuenta = this.sanitizer.bypassSecurityTrustResourceUrl(text_document);
  }

  deleteDocEstadoCuenta() {
    var file_estado_cuenta = document.getElementById("file_estado_cuenta");
    this.htmlEstadoCuenta = "";
    this.docEstadoCuenta = "";
    this.validator.limpiaTR("#trDocCumplimientoObFiscales");
    this.validator.limpiaInputRow(file_estado_cuenta);
  }

  clickEscannerEstadoCuenta() {//readerSitFiscalProv
    var cameraId: any = '';
    Html5Qrcode.getCameras().then(devices => {
      if (devices && devices.length) {
        cameraId = devices[0].id;
        //console.log(cameraId);
      }
    }).catch(err => {
      // handle err
    });
    let config: any = { fps: 10, qrbox: { width: 250, height: 250 } };
    let codeQrstfiscal: any = new Html5QrcodeScanner("readerEstadoCuenta", config, false);
    codeQrstfiscal.render(this.scanYesEstadoCuenta, this.onScanErrorEstadoCuenta);
  }

  scanYesEstadoCuenta(decodedText: any, decodedResult: any) {//console.log(`Scan result: ${decodedText}`, decodedResult);
    global.imagenUrlClFrvQrEstcuenta = decodedText;
    $("#divImgClassEstadoCuenta").removeClass("btnError");
    let imgPerfil = '<iframe id="frameimagenAltaCumplimientoObFiscalProv" style="width: 100%!important; height: 100%!important;border-radius: 8px;position: relative;z-index: 0;" src="' + decodedText + '" frameborder="0"></iframe>';
    $("#divImgClassEstadoCuenta").html(imgPerfil);
    Swal.fire({
      position: 'center',
      icon: 'success',
      title: 'escaneo completado',
      showConfirmButton: false,
      timer: 3000,
      customClass: {
        popup: 'my-swal-zindex'
      }
    })
  }

  onScanErrorEstadoCuenta(errorMessage: any) { 
    console.log(`Code scan error = ${errorMessage}`); 
  }

  decideTipoReferenciaPago(event: any, referenciaPago: any,provInfo:any) {
    $("#txtClabeInt").prop("checked", false);
    $("#txtConvenio").prop("checked", false);
    $("#txtLineaCap").prop("checked", false);

    if (referenciaPago != '' && this.validator.strFilEmp(referenciaPago) == true) {
      if (referenciaPago == "clabeInterbancaria") {
        provInfo.forma_pago_tipo_referencia = 'ci';
      } else if (referenciaPago == "convenio") {
        provInfo.forma_pago_tipo_referencia = 'co';
        provInfo.clabeInterbancariaPago = "000-000-00000000000-0";
      } else if (referenciaPago == "lineaCaptura") {
        provInfo.forma_pago_tipo_referencia = 'lc';
        provInfo.clabeInterbancariaPago = "000-000-00000000000-0";
      }
      $(event).prop("checked", true);
    } else {
      provInfo.forma_pago_tipo_referencia = "";
    }
  }

  keyupClabeIntBanc_banco(event: any) {
    if (event.value != '' && this.validator.filtroCuenta(event.value) == true && event.value.length == 3) {
      this.clabeInterbancariaBanco = event.value;
      this.validator.correctoInputRow(event);
    } else {
      this.clabeInterbancariaBanco = "";
      this.validator.errorInputRow(event);
    }
    this.llenaClabeInterbancaria();
  }

  keyupClabeIntBanc_plaza(event: any) {
    if (event.value != '' && this.validator.filtroCuenta(event.value) == true && event.value.length == 3) {
      this.clabeInterbancariaPlaza = event.value;
      this.validator.correctoInputRow(event);
    } else {
      this.clabeInterbancariaPlaza = "";
      this.validator.errorInputRow(event);
    }
    this.llenaClabeInterbancaria();
  }

  keyupClabeIntBanc_cuenta(event: any) {
    if (event.value != '' && this.validator.filtroCuenta(event.value) == true && event.value.length == 11) {
      this.clabeInterbancariaCuenta = event.value;
      this.validator.correctoInputRow(event);
    } else {
      this.clabeInterbancariaCuenta = "";
      this.validator.errorInputRow(event);
    }
    this.llenaClabeInterbancaria();
  }

  keyupClabeIntBanc_control(event: any) {
    if (event.value != '' && this.validator.filtroCuenta(event.value) == true && event.value.length == 1) {
      this.clabeInterbancariaControl = event.value;
      this.validator.correctoInputRow(event);
    } else {
      this.clabeInterbancariaControl = "";
      this.validator.errorInputRow(event);
    }
    this.llenaClabeInterbancaria();
  }

  llenaClabeInterbancaria() {
    if ((this.clabeInterbancariaBanco != '' && this.validator.filtroCuenta(this.clabeInterbancariaBanco) == true && this.clabeInterbancariaBanco.length == 3) &&
      (this.clabeInterbancariaPlaza != '' && this.validator.filtroCuenta(this.clabeInterbancariaPlaza) == true && this.clabeInterbancariaPlaza.length == 3) &&
      (this.clabeInterbancariaCuenta != '' && this.validator.filtroCuenta(this.clabeInterbancariaCuenta) == true && this.clabeInterbancariaCuenta.length == 11) &&
      (this.clabeInterbancariaControl != '' && this.validator.filtroCuenta(this.clabeInterbancariaControl) == true && this.clabeInterbancariaControl.length == 1)) {
      this.clabeInterbancariaPago = this.clabeInterbancariaBanco + '-' + this.clabeInterbancariaPlaza + '-' + this.clabeInterbancariaCuenta + '-' + this.clabeInterbancariaControl;
    } else {
      this.clabeInterbancariaPago = "000-000-00000000000-0";
    }
  }

  keypressClabeIntBanc(event: any) {
    var clave = String.fromCharCode(!event.charCode ? event.which : event.charCode);
    if (!/^[0-9]*$/.test(clave)) {
      this.validator.deten(event);
    }
  }

  validaFormaPago(provInfo: any) {

    return ((provInfo.forma_pago_tiene && !provInfo.forma_pago_tiene_edit) ||
      (!provInfo.forma_pago_tiene && provInfo.forma_pago_tiene_edit && provInfo.forma_pago_token_edit != provInfo.forma_pago_token) ||
      (provInfo.forma_pago_tiene && provInfo.forma_pago_tiene_edit && provInfo.forma_pago_token_edit != provInfo.forma_pago_token)
    );
  }

  saveFormaPagoProv(provInfo: any) {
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
        this.proveedorServ.actualizaFormaPagoProv(
          provInfo.token_proveedor, 
          provInfo.forma_pago_tiene_edit, 
          provInfo.forma_pago_token_edit
        ).subscribe(
          response => {
            //console.log(response.message);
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
              this.datosPagoActualizados.emit();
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
          error => {
            console.log(error);
          }
        );
      }
    })
  }

}
