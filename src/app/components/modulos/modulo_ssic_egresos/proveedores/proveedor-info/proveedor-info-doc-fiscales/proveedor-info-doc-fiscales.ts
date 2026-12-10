import { ChangeDetectorRef, Component, input, NgZone, OnInit, output } from '@angular/core';
import { provDocFiscalModelo } from '../../../../../../modelos/proveedores/provDocFiscalModelo';
import { DomSanitizer, SafeResourceUrl, SafeUrl } from '@angular/platform-browser';
import { TranslateService } from '@ngx-translate/core';
import { ValidatorServService } from '../../../../../../servicios/validator-serv.service';
import { MessageService } from 'primeng/api';
import { ProveedoresService } from '../../../../../../servicios/proveedores.service';
import { Html5QrcodeScanner, Html5Qrcode } from "html5-qrcode";
import { global } from '../../../../../../servicios/global_ssic';
import Swal from 'sweetalert2';

@Component({
  selector: 'egresos_proveedor_info_doc_fiscales',
  standalone: false,
  templateUrl: './proveedor-info-doc-fiscales.html',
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
    '../../../egresos.css',
    './proveedor-info-doc-fiscales.css'
  ]
})
export class ProveedorInfoDocFiscales {
  provInfoSig = input<any>();
  get provInfo(): any {
    return this.provInfoSig();
  }

  docsFiscalesProvActualizados = output<void>();

  //documentación fiscal 
  public modeloDocFiscalesPRV: provDocFiscalModelo;
  public viewConstanciaSitFiscal: boolean = false;
  public viewConstanciaCumplimObligFisc: boolean = false;
  public viewConstanciaContratos: boolean = false;

  constructor(
    //private renderer: Renderer2,
    private ngZone: NgZone,
    private sanitizer:DomSanitizer,
    private translate:TranslateService,
    private proveedorServ: ProveedoresService,
    private validator: ValidatorServService,
    private cd: ChangeDetectorRef,
    private messageService: MessageService
  ) {
    this.modeloDocFiscalesPRV = new provDocFiscalModelo(false, "", 
      null, null, undefined as SafeResourceUrl | undefined, undefined as SafeUrl | undefined, 
      null, null, undefined as SafeResourceUrl | undefined, undefined as SafeUrl | undefined, 
      null, null, undefined as SafeResourceUrl | undefined, undefined as SafeUrl | undefined
    );
  }

  decide_docs_fiscales(event: any,provInfo:any) {
    event.checked ? $("#decidedocs_fiscales").removeClass("noneView") : $("#decidedocs_fiscales").addClass("noneView");
    provInfo.tiene_docs_fiscales = event.checked ? true : false;
  }
  
  cargaDocssitfiscal(e: any) {
    for (let i = 0; i < e.target.files.length; i++) {
      const archivoSitFiscal = e.target.files[i];
      if (archivoSitFiscal.size <= 2000000 && this.validator.filtroTipoArchivo(archivoSitFiscal.type)) {
        this.modeloDocFiscalesPRV.typoSituacionFiscal = archivoSitFiscal.type;
        this.validator.correctoTR("#trDocSitFiscal");
        this.modeloDocFiscalesPRV.docSituacionFiscal = archivoSitFiscal;
        const objectUrl = URL.createObjectURL(archivoSitFiscal);

        setTimeout(() => {
          this.regresaHtmlSitfiscal(objectUrl);
        });

      } else {
        this.validator.errorTR("#trDocSitFiscal");
        this.modeloDocFiscalesPRV.typoSituacionFiscal = "";
        this.modeloDocFiscalesPRV.htmlSituacionFiscalPdf = null;
        this.modeloDocFiscalesPRV.htmlSituacionFiscalImg = null;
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
    //this.modeloDocFiscalesPRV.htmlSituacionFiscal = this.sanitizer.bypassSecurityTrustResourceUrl(text_document);
    if (this.modeloDocFiscalesPRV.typoSituacionFiscal === 'application/pdf') {
      // Contexto de Resource URL para el <iframe>
      this.modeloDocFiscalesPRV.htmlSituacionFiscalPdf = this.sanitizer.bypassSecurityTrustResourceUrl(objectUrl);
      this.modeloDocFiscalesPRV.htmlSituacionFiscalImg = null;
    } else {
      // Contexto de URL normal para la etiqueta <img> (jpg, png, etc.)
      this.modeloDocFiscalesPRV.htmlSituacionFiscalImg = this.sanitizer.bypassSecurityTrustUrl(objectUrl);
      this.modeloDocFiscalesPRV.htmlSituacionFiscalPdf = null;
    }
    this.cd.detectChanges();
  }
  
  deleteDocSitfiscal() {
    var file_situacion_fiscal = document.getElementById("file_situacion_fiscal");
    this.modeloDocFiscalesPRV.htmlSituacionFiscalPdf = null;
    this.modeloDocFiscalesPRV.htmlSituacionFiscalImg = null;
    this.modeloDocFiscalesPRV.docSituacionFiscal = "";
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

  saveDocSituacionFiscal(provInfo:any){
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
        this.proveedorServ.actualizaDocSituacionFiscal(
          provInfo.token_proveedor,
          this.modeloDocFiscalesPRV.docSituacionFiscal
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
              this.docsFiscalesProvActualizados.emit();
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
        this.modeloDocFiscalesPRV.typoCumplimientoObFiscales = archivoCumpObFisc.type;
        this.validator.correctoTR("#trDocCumplimientoObFiscales");
        this.modeloDocFiscalesPRV.docCumplimientoObFiscales = archivoCumpObFisc;
        const objectCumpObFiscUrl = URL.createObjectURL(archivoCumpObFisc);
        setTimeout(() => {
          this.regresaHtmlCumplimientoObFiscales(objectCumpObFiscUrl);
        });
      } else {
        this.validator.errorTR("#trDocCumplimientoObFiscales");
        this.modeloDocFiscalesPRV.htmlCumplimientoObFiscalesPdf = null;
        this.modeloDocFiscalesPRV.htmlCumplimientoObFiscalesImg = null;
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
    if (this.modeloDocFiscalesPRV.typoCumplimientoObFiscales === 'application/pdf') {
      // Contexto de Resource URL para el <iframe>
      this.modeloDocFiscalesPRV.htmlCumplimientoObFiscalesPdf = this.sanitizer.bypassSecurityTrustResourceUrl(objectUrl);
      this.modeloDocFiscalesPRV.htmlCumplimientoObFiscalesImg = null;
    } else {
      // Contexto de URL normal para la etiqueta <img> (jpg, png, etc.)
      this.modeloDocFiscalesPRV.htmlCumplimientoObFiscalesImg = this.sanitizer.bypassSecurityTrustUrl(objectUrl);
      this.modeloDocFiscalesPRV.htmlCumplimientoObFiscalesPdf = null;
    }
    this.cd.detectChanges();
  }

  deleteDocCumplimientoObFiscales() {
    var file_cumplimiento_obfisc = document.getElementById("file_cumplimiento_obfisc");
    this.modeloDocFiscalesPRV.htmlCumplimientoObFiscalesPdf = null;
    this.modeloDocFiscalesPRV.htmlCumplimientoObFiscalesImg = null;
    this.modeloDocFiscalesPRV.docCumplimientoObFiscales = "";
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

  saveDocCumplimientoObFiscales(provInfo:any){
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
        this.proveedorServ.actualizaDocCumplimientoObFiscales(
          provInfo.token_proveedor,
          this.modeloDocFiscalesPRV.docCumplimientoObFiscales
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
              this.docsFiscalesProvActualizados.emit();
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
        this.modeloDocFiscalesPRV.typoContratos = archivoContratos.type;
        this.validator.correctoTR("#trDocContratos");
        this.modeloDocFiscalesPRV.docContratos = archivoContratos;
        const objectUrl = URL.createObjectURL(archivoContratos);
        setTimeout(() => {
          this.regresaHtmlContratos(objectUrl);
        });
      } else {
        this.validator.errorTR("#trDocContratos");
        this.modeloDocFiscalesPRV.htmlContratosPdf = null;
        this.modeloDocFiscalesPRV.htmlContratosImg = null;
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
    if (this.modeloDocFiscalesPRV.typoContratos === 'application/pdf') {
      // Contexto de Resource URL para el <iframe>
      this.modeloDocFiscalesPRV.htmlContratosPdf = this.sanitizer.bypassSecurityTrustResourceUrl(objectUrl);
      this.modeloDocFiscalesPRV.htmlContratosImg = null;
    } else {
      // Contexto de URL normal para la etiqueta <img> (jpg, png, etc.)
      this.modeloDocFiscalesPRV.htmlContratosImg = this.sanitizer.bypassSecurityTrustUrl(objectUrl);
      this.modeloDocFiscalesPRV.htmlContratosPdf = null;
    }
    this.cd.detectChanges();
  }

  deleteDocContratos() {
    var file_contratos = document.getElementById("file_contratos");
    this.modeloDocFiscalesPRV.htmlContratosPdf = null;
    this.modeloDocFiscalesPRV.htmlContratosImg = null;
    this.modeloDocFiscalesPRV.docContratos = "";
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

  saveDocContratos(provInfo:any){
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
        this.proveedorServ.actualizaDocContratos(
          provInfo.token_proveedor,
          this.modeloDocFiscalesPRV.docContratos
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
              this.docsFiscalesProvActualizados.emit();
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
