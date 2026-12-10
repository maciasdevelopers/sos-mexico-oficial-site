import { ChangeDetectorRef, Component, input, NgZone, output } from '@angular/core';
import Swal from 'sweetalert2';
import { clientesDocFiscalModelo } from '../../../../../../../modelos/clientes/clientesDocFiscalModelo';
import { NgxFileDropEntry } from 'ngx-file-drop';
import { Html5QrcodeScanner, Html5Qrcode } from "html5-qrcode";
import { global } from '../../../../../../../servicios/global_ssic';
import { DomSanitizer, SafeResourceUrl, SafeUrl } from '@angular/platform-browser';
import { TranslateService } from '@ngx-translate/core';
import { ClientesService } from '../../../../../../../servicios/ssic/clientes.service';
import { ValidatorServService } from '../../../../../../../servicios/validator-serv.service';
import { MessageService } from 'primeng/api';

@Component({
  selector: 'ingresos_cliente_info_doc_fiscales',
  standalone: false,
  templateUrl: './cliente-info-doc-fiscales.html',
  styleUrl: './cliente-info-doc-fiscales.css'
})
export class ClienteInfoDocFiscales {
  clientInfoSig = input<any>();
  get clientInfo(): any {
    return this.clientInfoSig();
  }

  docsFiscalesActualizados = output<void>();

  //documentación fiscal 
  public modeloDocFiscalesCL: clientesDocFiscalModelo;
  public viewConstanciaSitFiscal: boolean = false;
  public viewConstanciaCumplimObligFisc: boolean = false;
  public viewConstanciaContratos: boolean = false;

  constructor(
    //private renderer: Renderer2,
    private ngZone: NgZone,
    private sanitizer:DomSanitizer,
    private translate:TranslateService,
    private _clientServ: ClientesService,
    private validator: ValidatorServService,
    private cd: ChangeDetectorRef,
    private messageService: MessageService
  ) {
    this.modeloDocFiscalesCL = new clientesDocFiscalModelo(false, "", 
      null, null, undefined as SafeResourceUrl | undefined, undefined as SafeUrl | undefined, 
      null, null, undefined as SafeResourceUrl | undefined, undefined as SafeUrl | undefined, 
      null, null, undefined as SafeResourceUrl | undefined, undefined as SafeUrl | undefined
    );
  }

  decide_docs_fiscales(event: any,clientInfo:any) {
    event.checked ? $("#decidedocs_fiscales").removeClass("noneView") : $("#decidedocs_fiscales").addClass("noneView");
    clientInfo.tiene_docs_fiscales_edit = event.checked == true ? true : false;
  }
  
  cargaDocssitfiscal(e: any) {
    for (let i = 0; i < e.target.files.length; i++) {
      const archivoSitFiscal = e.target.files[i];
      if (archivoSitFiscal.size <= 2000000 && this.validator.filtroTipoArchivo(archivoSitFiscal.type)) {
        this.modeloDocFiscalesCL.typoSituacionFiscal = archivoSitFiscal.type;
        this.validator.correctoTR("#trDocSitFiscal");
        this.modeloDocFiscalesCL.docSituacionFiscal = archivoSitFiscal;
        const objectUrl = URL.createObjectURL(archivoSitFiscal);

        setTimeout(() => {
          this.regresaHtmlSitfiscal(objectUrl);
        });

      } else {
        this.validator.errorTR("#trDocSitFiscal");
        this.modeloDocFiscalesCL.typoSituacionFiscal = "";
        this.modeloDocFiscalesCL.htmlSituacionFiscalPdf = null;
        this.modeloDocFiscalesCL.htmlSituacionFiscalImg = null;
        if (e.target.files[0].size > 2000000) {
          this.messageService.add({ severity: 'error', summary: 'SOS-México informa: ', detail: 'Este documento excede el tamaño permitido (2MB)', life: 3000 });
        }
        if (this.validator.filtroTipoArchivo(archivoSitFiscal.type)) {
          this.messageService.add({ severity: 'error', summary: 'SOS-México informa: ', detail: 'Formato de documento es incorrecto, debe ser Pdf ó imagenes tipo jpg o png', life: 3000 });
        }
      }
    }
  }

  verModalDocSitFiscal() {
    this.viewConstanciaSitFiscal = true;
  }

  regresaHtmlSitfiscal(objectUrl: string) {
    //this.modeloDocFiscalesCL.htmlSituacionFiscal = this.sanitizer.bypassSecurityTrustResourceUrl(text_document);
    if (this.modeloDocFiscalesCL.typoSituacionFiscal === 'application/pdf') {
      // Contexto de Resource URL para el <iframe>
      this.modeloDocFiscalesCL.htmlSituacionFiscalPdf = this.sanitizer.bypassSecurityTrustResourceUrl(objectUrl);
      this.modeloDocFiscalesCL.htmlSituacionFiscalImg = null;
    } else {
      // Contexto de URL normal para la etiqueta <img> (jpg, png, etc.)
      this.modeloDocFiscalesCL.htmlSituacionFiscalImg = this.sanitizer.bypassSecurityTrustUrl(objectUrl);
      this.modeloDocFiscalesCL.htmlSituacionFiscalPdf = null;
    }
    this.cd.detectChanges();
  }
  
  deleteDocSitfiscal() {
    var file_situacion_fiscal = document.getElementById("file_situacion_fiscal");
    this.modeloDocFiscalesCL.htmlSituacionFiscalPdf = null;
    this.modeloDocFiscalesCL.htmlSituacionFiscalImg = null;
    this.modeloDocFiscalesCL.docSituacionFiscal = "";
    this.validator.limpiaTR("#trDocSitFiscal");
    this.validator.limpiaInputRow(file_situacion_fiscal);
  }

  clickEscannersitfiscal() {
    let config: any = { fps: 10, qrbox: { width: 250, height: 250 } };
    let codeQrstfiscal: any = new Html5QrcodeScanner("readerSitFiscalClient", config, false);
    codeQrstfiscal.render(this.scanYesSitFiscal, this.onScanError);
  }

  scanYesSitFiscal(decodedText: any, decodedResult: any) {
    global.imagenUrlClFrvQrFiscal = decodedText;
    $("#divImgClassSitfiscalClient").removeClass("btnError");
    let imgPerfil = '<iframe id="frameimagenAltaPdfFiscal" style="width: 100%!important; height: 100%!important;border-radius: 8px;position: relative;z-index: 0;" src="' + decodedText + '" frameborder="0"></iframe>';
    $("#divImgClassSitfiscalClient").html(imgPerfil);
    Swal.fire({ position: 'center', icon: 'success', title: 'escaneo completado', showConfirmButton: false, timer: 3000 });
  }
  
  onScanError(errorMessage: any) { 
    console.log(`Code scan error = ${errorMessage}`); 
  }

  saveDocSituacionFiscal(clientInfo:any){
    Swal.fire({
      title: this.translate.instant("swal_attenc"),
      text: this.translate.instant("swal_file_load"),
      icon: 'warning',
      confirmButtonColor: '#388E3C',
      confirmButtonText: this.translate.instant("swal_yes_file_load"),
      showCancelButton: true,
      cancelButtonColor: '#D32F2F',
      cancelButtonText: this.translate.instant("swal_cancel"),
    }).then((result) => {
      if (result.isConfirmed) {
        this._clientServ.actualizaDocSituacionFiscal(
          clientInfo.token_cliente,
          this.modeloDocFiscalesCL.docSituacionFiscal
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
              this.docsFiscalesActualizados.emit();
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

  //cumplimiento de obligaciones fiscales
  cargaDocscumplimiento(e: any) {
    for (let i = 0; i < e.target.files.length; i++) {
      const archivoCumpObFisc = e.target.files[i];
      if (archivoCumpObFisc.size <= 2000000 && this.validator.filtroTipoArchivo(archivoCumpObFisc.type)) {
        this.modeloDocFiscalesCL.typoCumplimientoObFiscales = archivoCumpObFisc.type;
        this.validator.correctoTR("#trDocCumplimientoObFiscales");
        this.modeloDocFiscalesCL.docCumplimientoObFiscales = archivoCumpObFisc;
        const objectCumpObFiscUrl = URL.createObjectURL(archivoCumpObFisc);
        setTimeout(() => {
          this.regresaHtmlCumplimientoObFiscales(objectCumpObFiscUrl);
        });
      } else {
        this.validator.errorTR("#trDocCumplimientoObFiscales");
        this.modeloDocFiscalesCL.htmlCumplimientoObFiscalesPdf = null;
        this.modeloDocFiscalesCL.htmlCumplimientoObFiscalesImg = null;
        if (e.target.files[0].size > 2000000) {
          this.messageService.add({ severity: 'error', summary: 'SOS-México informa: ', detail: 'Este documento excede el tamaño permitido (2MB)', life: 3000 });
        }
      }
    }
  }

  verModalDocCumplimObligFisc() {
    this.viewConstanciaCumplimObligFisc = true;
  }

  regresaHtmlCumplimientoObFiscales(objectUrl: string) {
    if (this.modeloDocFiscalesCL.typoCumplimientoObFiscales === 'application/pdf') {
      // Contexto de Resource URL para el <iframe>
      this.modeloDocFiscalesCL.htmlCumplimientoObFiscalesPdf = this.sanitizer.bypassSecurityTrustResourceUrl(objectUrl);
      this.modeloDocFiscalesCL.htmlCumplimientoObFiscalesImg = null;
    } else {
      // Contexto de URL normal para la etiqueta <img> (jpg, png, etc.)
      this.modeloDocFiscalesCL.htmlCumplimientoObFiscalesImg = this.sanitizer.bypassSecurityTrustUrl(objectUrl);
      this.modeloDocFiscalesCL.htmlCumplimientoObFiscalesPdf = null;
    }
    this.cd.detectChanges();
  }

  deleteDocCumplimientoObFiscales() {
    var file_cumplimiento_obfisc = document.getElementById("file_cumplimiento_obfisc");
    this.modeloDocFiscalesCL.htmlCumplimientoObFiscalesPdf = null;
    this.modeloDocFiscalesCL.htmlCumplimientoObFiscalesImg = null;
    this.modeloDocFiscalesCL.docCumplimientoObFiscales = "";
    this.validator.limpiaTR("#trDocCumplimientoObFiscales");
    this.validator.limpiaInputRow(file_cumplimiento_obfisc);
  }

  clickEscannercumplimiento() {
    let config: any = { fps: 10, qrbox: { width: 250, height: 250 } };
    let codeQrstfiscal: any = new Html5QrcodeScanner("readerOpinionCumplimientoClient", config, false);
    codeQrstfiscal.render(this.scanYesCumplimiento, this.onScanErrorCumplim);
  }

  scanYesCumplimiento(decodedText: any, decodedResult: any) {
    global.imagenUrlClFrvQrCumplim = decodedText;
    $("#divImgClassCumplimientoObFiscalClient").removeClass("btnError");
    let imgPerfil = '<iframe id="frameimagenAltaCumplimientoObFiscalClient" style="width: 100%!important; height: 100%!important;border-radius: 8px;position: relative;z-index: 0;" src="' + decodedText + '" frameborder="0"></iframe>';
    $("#divImgClassCumplimientoObFiscalClient").html(imgPerfil);
    Swal.fire({ position: 'center', icon: 'success', title: 'escaneo completado', showConfirmButton: false, timer: 3000 });
  }

  onScanErrorCumplim(errorMessage: any) { 
    console.log(`Code scan error = ${errorMessage}`); 
  }

  saveDocCumplimientoObFiscales(clientInfo:any){
    Swal.fire({
      title: this.translate.instant("swal_attenc"),
      text: this.translate.instant("swal_file_load"),
      icon: 'warning',
      confirmButtonColor: '#388E3C',
      confirmButtonText: this.translate.instant("swal_yes_file_load"),
      showCancelButton: true,
      cancelButtonColor: '#D32F2F',
      cancelButtonText: this.translate.instant("swal_cancel"),
    }).then((result) => {
      if (result.isConfirmed) {
        this._clientServ.actualizaDocCumplimientoObFiscales(
          clientInfo.token_cliente,
          this.modeloDocFiscalesCL.docCumplimientoObFiscales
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
              this.docsFiscalesActualizados.emit();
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

  //contratos
  cargaDocsContratos(e: any) {
    for (let i = 0; i < e.target.files.length; i++) {
      const archivoContratos = e.target.files[i];
      if (archivoContratos.size <= 2000000 && this.validator.filtroTipoArchivo(archivoContratos.type)) {
        this.modeloDocFiscalesCL.typoContratos = archivoContratos.type;
        this.validator.correctoTR("#trDocContratos");
        this.modeloDocFiscalesCL.docContratos = archivoContratos;
        const objectUrl = URL.createObjectURL(archivoContratos);
        setTimeout(() => {
          this.regresaHtmlContratos(objectUrl);
        });
      } else {
        this.validator.errorTR("#trDocContratos");
        this.modeloDocFiscalesCL.htmlContratosPdf = null;
        this.modeloDocFiscalesCL.htmlContratosImg = null;
        if (e.target.files[0].size > 2000000) {
          this.messageService.add({ severity: 'error', summary: 'SOS-México informa: ', detail: 'Este documento excede el tamaño permitido (2MB)', life: 3000 });
        }
      }
    }
  }

  verModalConstanciaContratos() {
    this.viewConstanciaContratos = true;
  }

  regresaHtmlContratos(objectUrl: string) {
    if (this.modeloDocFiscalesCL.typoContratos === 'application/pdf') {
      // Contexto de Resource URL para el <iframe>
      this.modeloDocFiscalesCL.htmlContratosPdf = this.sanitizer.bypassSecurityTrustResourceUrl(objectUrl);
      this.modeloDocFiscalesCL.htmlContratosImg = null;
    } else {
      // Contexto de URL normal para la etiqueta <img> (jpg, png, etc.)
      this.modeloDocFiscalesCL.htmlContratosImg = this.sanitizer.bypassSecurityTrustUrl(objectUrl);
      this.modeloDocFiscalesCL.htmlContratosPdf = null;
    }
    this.cd.detectChanges();
  }

  deleteDocContratos() {
    var file_contratos = document.getElementById("file_contratos");
    this.modeloDocFiscalesCL.htmlContratosPdf = null;
    this.modeloDocFiscalesCL.htmlContratosImg = null;
    this.modeloDocFiscalesCL.docContratos = "";
    this.validator.limpiaTR("#trDocContratos");
    this.validator.limpiaInputRow(file_contratos);
  }

  clickEscannercontratos() {
    let config: any = { fps: 10, qrbox: { width: 250, height: 250 } };
    let codeQrstfiscal: any = new Html5QrcodeScanner("readerContratosClient", config, false);
    codeQrstfiscal.render(this.scanYesContratos, this.onScanErrorContratos);
  }

  scanYesContratos(decodedText: any, decodedResult: any) {
    global.imagenUrlClFrvQrContratos = decodedText;
    $("#divImgClassContratosClient").removeClass("btnError");
    let imgPerfil = '<iframe id="frameimagenAltaContratosClient" style="width: 100%!important; height: 100%!important;border-radius: 8px;position: relative;z-index: 0;" src="' + decodedText + '" frameborder="0"></iframe>';
    $("#divImgClassContratosClient").html(imgPerfil);
    Swal.fire({ position: 'center', icon: 'success', title: 'escaneo completado', showConfirmButton: false, timer: 3000 });
  }

  onScanErrorContratos(errorMessage: any) { 
    console.log(`Code scan error = ${errorMessage}`); 
  }

  saveDocContratos(clientInfo:any){
    Swal.fire({
      title: this.translate.instant("swal_attenc"),
      text: this.translate.instant("swal_file_load"),
      icon: 'warning',
      confirmButtonColor: '#388E3C',
      confirmButtonText: this.translate.instant("swal_yes_file_load"),
      showCancelButton: true,
      cancelButtonColor: '#D32F2F',
      cancelButtonText: this.translate.instant("swal_cancel"),
    }).then((result) => {
      if (result.isConfirmed) {
        this._clientServ.actualizaDocContratos(
          clientInfo.token_cliente,
          this.modeloDocFiscalesCL.docContratos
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
              this.docsFiscalesActualizados.emit();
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
