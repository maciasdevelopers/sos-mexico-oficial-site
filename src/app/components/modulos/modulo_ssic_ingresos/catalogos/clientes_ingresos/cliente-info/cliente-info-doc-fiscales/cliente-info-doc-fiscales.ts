import { Component, input, output } from '@angular/core';
import Swal from 'sweetalert2';
import { clientesDocFiscalModelo } from '../../../../../../../modelos/clientes/clientesDocFiscalModelo';
import { NgxFileDropEntry } from 'ngx-file-drop';
import { Html5QrcodeScanner, Html5Qrcode } from "html5-qrcode";
import { global } from '../../../../../../../servicios/global_ssic';
import { DomSanitizer } from '@angular/platform-browser';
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

  //documentación fiscal 
  public modeloDocFiscalesCL: clientesDocFiscalModelo;
  // informacion fiscal
  public files: NgxFileDropEntry[] = [];
  public files_anexos: any[] = [];

  constructor(
    //private renderer: Renderer2,
    private sanitizer:DomSanitizer,
    private translate:TranslateService,
    private _clientServ: ClientesService,
    private validator: ValidatorServService,
    private messageService: MessageService
  ) {
    this.modeloDocFiscalesCL = new clientesDocFiscalModelo(false, "", null, null, null, null, null, null, null, null, null);
  }

  decide_docs_fiscales(event: any,clientInfo:any) {
    event.checked ? $("#decidedocs_fiscales").removeClass("noneView") : $("#decidedocs_fiscales").addClass("noneView");
    clientInfo.tiene_docs_fiscales_edit = event.checked == true ? true : false;
  }
  
  cargaDocssitfiscal(e: any) {
    var local = this;
    for (let i = 0; i < e.target.files.length; i++) {
      const document = e.target.files[i];
      let reader = new FileReader();
      reader.readAsDataURL(document);
      if (document.size <= 2000000 && this.validator.filtroTipoArchivo(document.type)) {
        this.modeloDocFiscalesCL.typoSituacionFiscal = document.type;
        this.validator.correctoTR("#trDocSitFiscal");
        this.modeloDocFiscalesCL.docSituacionFiscal = document;
        reader.onload = function () {
          local.regresaHtmlSitfiscal(reader.result);
        };
      } else {
        this.validator.errorTR("#trDocSitFiscal");
        this.modeloDocFiscalesCL.typoSituacionFiscal = "";
        this.modeloDocFiscalesCL.htmlSituacionFiscal = "";
        if (e.target.files[0].size > 2000000) {
          this.messageService.add({ severity: 'error', summary: 'SOS-México informa: ', detail: 'Este documento excede el tamaño permitido (2MB)', life: 3000 });
        }
        if (this.validator.filtroTipoArchivo(document.type) == false) {
          this.messageService.add({ severity: 'error', summary: 'SOS-México informa: ', detail: 'Formato de documento es incorrecto, debe ser Pdf ó imagenes tipo jpg o png', life: 3000 });
        }
      }
    }
  }

  verModalDocSitFiscal() {
    //this.viewConstanciaSitFiscal = true;
  }

  regresaHtmlSitfiscal(text_document: any) {
    this.modeloDocFiscalesCL.htmlSituacionFiscal = this.sanitizer.bypassSecurityTrustResourceUrl(text_document);
  }
  
  deleteDocSitfiscal() {
    var file_situacion_fiscal = document.getElementById("file_situacion_fiscal");
    this.modeloDocFiscalesCL.htmlSituacionFiscal = "";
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
  
  onScanError(errorMessage: any) { console.log(`Code scan error = ${errorMessage}`); }

  cargaDocscumplimiento(e: any) {
    var local = this;
    for (let i = 0; i < e.target.files.length; i++) {
      const document = e.target.files[i];
      let reader = new FileReader();
      reader.readAsDataURL(document);
      if (document.size <= 2000000 && this.validator.filtroTipoArchivo(document.type)) {
        this.modeloDocFiscalesCL.typoCumplimientoObFiscales = document.type;
        this.validator.correctoTR("#trDocCumplimientoObFiscales");
        this.modeloDocFiscalesCL.docCumplimientoObFiscales = document;
        reader.onload = function () {
          local.regresaHtmlCumplimientoObFiscales(reader.result);
        };
      } else {
        this.validator.errorTR("#trDocCumplimientoObFiscales");
        this.modeloDocFiscalesCL.htmlCumplimientoObFiscales = "";
        if (document.size > 2000000) {
          this.messageService.add({ severity: 'error', summary: 'SOS-México informa: ', detail: 'Este documento excede el tamaño permitido (2MB)', life: 3000 });
        }
      }
    }
  }

  verModalDocCumplimObligFisc() {
    //this.viewConstanciaCumplimObligFisc = true;
  }

  regresaHtmlCumplimientoObFiscales(text_document: any) {
    this.modeloDocFiscalesCL.htmlCumplimientoObFiscales = this.sanitizer.bypassSecurityTrustResourceUrl(text_document);
  }

  deleteDocCumplimientoObFiscales() {
    var file_cumplimiento_obfisc = document.getElementById("file_cumplimiento_obfisc");
    this.modeloDocFiscalesCL.htmlCumplimientoObFiscales = "";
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

  onScanErrorCumplim(errorMessage: any) { console.log(`Code scan error = ${errorMessage}`); }

  cargaDocsContratos(e: any) {
    var local = this;
    for (let i = 0; i < e.target.files.length; i++) {
      const document = e.target.files[i];
      let reader = new FileReader();
      reader.readAsDataURL(document);
      if (document.size <= 2000000 && this.validator.filtroTipoArchivo(document.type)) {
        this.modeloDocFiscalesCL.typoContratos = document.type;
        this.validator.correctoTR("#trDocContratos");
        this.modeloDocFiscalesCL.docContratos = document;
        reader.onload = function () {
          local.regresaHtmlContratos(reader.result);
        };
      } else {
        this.validator.errorTR("#trDocContratos");
        this.modeloDocFiscalesCL.htmlContratos = "";
        if (document.size > 2000000) {
          this.messageService.add({ severity: 'error', summary: 'SOS-México informa: ', detail: 'Este documento excede el tamaño permitido (2MB)', life: 3000 });
        }
      }
    }
  }

  verModalConstanciaContratos() {
    //this.viewConstanciaContratos = true;
  }

  regresaHtmlContratos(text_document: any) {
    this.modeloDocFiscalesCL.htmlContratos = this.sanitizer.bypassSecurityTrustResourceUrl(text_document);
  }

  deleteDocContratos() {
    var file_contratos = document.getElementById("file_contratos");
    this.modeloDocFiscalesCL.htmlContratos = "";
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

  onScanErrorContratos(errorMessage: any) { console.log(`Code scan error = ${errorMessage}`); }

  public dropped(files: NgxFileDropEntry[]) {
    this.files = files;
    for (let i = 0; i < files.length; i++) {
      const droppedFile = files[i];
      if (droppedFile.fileEntry.isFile) {
        const fileEntry = droppedFile.fileEntry as FileSystemFileEntry;
        fileEntry.file((file: File) => {
          if (file.size <= 2000000 && this.validator.filtroTipoArchivo(file.type)) {
            this.files_anexos.push(file);
          } else {
            Swal.fire({ position: 'top-end', icon: 'warning', title: 'Archivo no permitido o excede 2MB', showConfirmButton: false, timer: 3000 });
            this.files_anexos.splice(i, 1);
            this.files.splice(i, 1);
          }
        });
      }
    }
  }

  public fileOver(event: any) {}
  public fileLeave(event: any) {}

  deleteAnexos(posicion: any) {
    Swal.fire({
      title: this.translate.instant("swal_attenc"),
      text: "¿Desea eliminar el archivo seleccionado?",
      icon: 'question',
      confirmButtonColor: '#388E3C',
      confirmButtonText: this.translate.instant("swal_yes_delete"),
      showCancelButton: true,
      cancelButtonColor: '#D32F2F',
      cancelButtonText: this.translate.instant("swal_cancel"),
    }).then((result) => {
      if (result.isConfirmed) {
        this.files_anexos.splice(posicion, 1);
        this.files.splice(posicion, 1);
      }
    });
  }
}
