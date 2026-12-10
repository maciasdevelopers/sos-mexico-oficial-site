import { ChangeDetectorRef, Component, Input, OnInit } from '@angular/core';
import { ValidatorServService } from '../../../../../../servicios/validator-serv.service';
import { DireccionesService } from '../../../../../../servicios/ssic/direcciones.service';
import { MonedasService } from '../../../../../../servicios/monedas.service';
import { FormaPagoService } from '../../../../../../servicios/ssic/forma-pago.service';
import { DomSanitizer } from '@angular/platform-browser';
import { ProveedoresService } from '../../../../../../servicios/proveedores.service';
import { TranslateService } from '@ngx-translate/core';
import { RegimenFiscalService } from '../../../../../../servicios/regimen-fiscal.service';
import { ComunicacionInternaService } from '../../../../../../servicios/comunicacion-interna.service';
import { CountryISO } from 'ngx-material-intl-tel-input';
import { FormGroup, FormControl, Validators, FormBuilder } from '@angular/forms';
import { InterfPagoForma } from '../../../../../../interfaces/interf-pago-forma';
import { InterfUmedida } from '../../../../../../interfaces/interf-umedida';
import { InterfPais } from '../../../../../../interfaces/interf-pais';
import Swal from 'sweetalert2';
import numeral from 'numeral';
import { Html5Qrcode, Html5QrcodeScanner } from 'html5-qrcode';
import { global } from '../../../../../../servicios/global_ssic';
import { PhoneNumberFormat, PhoneNumberUtil } from 'google-libphonenumber';

@Component({
  selector: 'egresos_catalogos_proveedor_info',
  standalone: false,
  templateUrl: './proveedor-info-main.html',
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
    './proveedor-info-main.css'
  ]
})
export class ProveedorInfo implements OnInit{
  public tokenInfoProveedor:string = "";

  provDetalleData: any = [];
  AllRegFisArray: any = [];
  PfAllRegFisArray: any = [];
  PmAllRegFisArray: any = [];
  provDetalleSaldoTotalAFavor: string = "";
  provDetalleSaldoAFavor: any = [];
  provDetalleAnticipoTotal: string = "";
  provDetalleAnticipo: any = [];

  arrayUmedida: InterfUmedida[] = [];
  arraYpais: InterfPais[] = [];

  decision_para_reembolsos: boolean = false;
  email_para_reembolsos: string = "";

  //contacto
  separateDialCode = false;
  CountryISO = CountryISO.Mexico;
  preferredCountries: CountryISO[] = [CountryISO.Mexico, CountryISO.UnitedStates];
  formInsideData: FormGroup;
    existingPhoneNumber: string = '+1234567890';

  //documentación fiscal
  public imagenPerfilPdfFiscal: any;
  public imagenPerfilPdfEstCuenta: any;

  constructor(
    private validator: ValidatorServService,
    private dirServ: DireccionesService,
    private monedasServ: MonedasService,
    private formaPagoServ: FormaPagoService,
    private sanitizer: DomSanitizer,
    private proveedorServ: ProveedoresService,
    private translate: TranslateService,
    private fiscalRegimenServ: RegimenFiscalService,
    private relInterna: ComunicacionInternaService,
    private fb: FormBuilder,
    private cd: ChangeDetectorRef
  ) {
    this.formInsideData = this.fb.group({
      phone: ['', [Validators.required]],
      regimen_fiscal: null,
      creditos_moneda: null,
      comienza_pago: null
    });
  }

  ngOnInit(): void {
    this.reg_fiscal_all();
    this.reg_fiscal_pf();
    this.reg_fiscal_pm();
  }

  @Input() set desglose_info_proveedor(valor: string){
    if (valor) {
      this.tokenInfoProveedor = valor;
      this.infoProvDetalle();
    }
  }

  infoProvDetalle() {
    this.verDetalleProveedor();
    this.infoProvDetalleSaldoAFavor();
    this.listar_anticipos_proveedor();
  }

  reg_fiscal_all() {
    this.fiscalRegimenServ.getAllRegimenFiscal().subscribe((data) => {
      if (data.status == 'success') {
        this.AllRegFisArray = data.listRegFisc;
      }
      //console.log(this.AllRegFisArray);
    });
  }

  reg_fiscal_pf() {
    this.fiscalRegimenServ.getPfRegimenFiscal().subscribe((data) => {
      if (data.status == 'success') {
        this.PfAllRegFisArray = data.listRegFisc;
      }
      //console.log(this.PfAllRegFisArray);
    });
  }

  reg_fiscal_pm() {
    this.fiscalRegimenServ.getPmRegimenFiscal().subscribe((data) => {
      if (data.status == 'success') {
        this.PmAllRegFisArray = data.listRegFisc;
      }
      //console.log(this.PmAllRegFisArray);
      //
    });
  }

  onContactoActualizado(): void {
    //console.log('El contacto cambió, actualizando información general...');
    this.verDetalleProveedor(); 
  }
  
  onFiscalesActualizado(): void {
    //console.log('Documento fiscal modificado. Refrescando datos...');
    this.verDetalleProveedor(); 
  }
  
  onCreditoActualizado(): void {
    //console.log('Línea de crédito modificada. Refrescando datos...');
    this.verDetalleProveedor(); 
  }
  
  onPagoActualizado(): void {
    //console.log('Forma de pago preferencial modificada. Refrescando datos...');
    this.verDetalleProveedor(); 
  }
  
  onLocationUpdated(): void {
    //console.log('Ubicación modificada. Refrescando datos...');
    this.verDetalleProveedor(); 
  }

  verDetalleProveedor() {
    const phoneUtil = PhoneNumberUtil.getInstance();
    const parsedPhone = phoneUtil.parseAndKeepRawInput(this.existingPhoneNumber);
    const formattedPhone = phoneUtil.format(parsedPhone, PhoneNumberFormat.E164);
    this.proveedorServ.verDetalleProveedor(this.tokenInfoProveedor).subscribe(
      response => {
        if (response.status == 'success') {
          //console.log(response);
          this.provDetalleData = response.proveedor;
          this.provDetalleData.forEach((prv: any) => {
            this.decision_para_reembolsos = prv.habilitado_para_reembolsos;
            
            this.formInsideData.patchValue({
              regimen_fiscal: prv.regimen_fiscal_tokenregimen_fiscal_token,// prv.regimen_fiscal_descripcion
              creditos_moneda: prv.creditos_moneda_code,
              comienza_pago: prv.creditos_comienza
            });
            prv.habilitado_para_reembolsos ? $("#infoemail_det_reembolsos").removeClass("noneView") : $("#infoemail_det_reembolsos").addClass("noneView");

            prv.contacto_registrado.forEach((cont:any) => {
              cont.telefonos.forEach((tels:any) => {
                //console.log(tels.telefono);
                tels.phoneForm = this.fb.group({phone: [formattedPhone, [Validators.required]]});
                tels.phoneForm.get('phone')?.setValue(tels.telefono);
              });
              for (let b = 0; b < cont.telefonos.length; b++) {
                const tel = cont.telefonos[b];
              }
            });
  
            prv.tiene_contacto_registrado ? $("#decideinfocontacto").removeClass("noneView") : $("#decideinfocontacto").addClass("noneView");
            prv.tieneCreditoAsignado ? $("#decidecredito").removeClass("noneView") : $("#decidecredito").addClass("noneView");
            prv.forma_cobro_pref_tiene ? $("#decideformacobroDetail").removeClass("noneView") : $("#decideformacobroDetail").addClass("noneView");
          });
        }
      },
      error => {
        //console.log(error);
      }
    )
  }

  infoProvDetalleSaldoAFavor() {
    this.proveedorServ.listarSaldosProveedor(this.tokenInfoProveedor).subscribe(
      response => {
        if (response.status == "success") {
          //console.log(response);
          this.provDetalleSaldoTotalAFavor = response.saldo_total;
          this.provDetalleSaldoAFavor = response.saldos_registrados;
        }
      }
    );
  }

  listar_anticipos_proveedor() {
    this.proveedorServ.listarAnticiposProveedor(this.tokenInfoProveedor).subscribe(
      response => {
        if (response.status == "success") {
          //console.log(response);
          this.provDetalleAnticipoTotal = response.anticipo_total;
          this.provDetalleAnticipo = response.anticipos_registrados;
        }
      }
    );
  }

  habilita_para_reembolsos(event: any) {
    this.decision_para_reembolsos = event.checked ? true : false;
    event.checked ? $("#infoemail_det_reembolsos").removeClass("noneView") : $("#infoemail_det_reembolsos").addClass("noneView");
  }

  keyupEmailForReembolsos(event: any) {
    const validacion = event.value != '' && this.validator.filtroCorreo(event.value);
    this.email_para_reembolsos = validacion ? event.value : '';
    validacion ? this.validator.correctoInputRow(event) : this.validator.errorInputRow(event);
  }

  habilitar_prov_para_reembolsos(token_cat_proveedores: any) {
    if (this.decision_para_reembolsos) {
      this.proveedorServ.habilitaProvForReembolsos(token_cat_proveedores, this.email_para_reembolsos).subscribe(
        response => {
          let translate_response = this.translate.instant(response.message);
          if (response.status == 'success') {
            setTimeout(function () {
              Swal.fire({
                position: 'center',
                icon: 'success',
                title: translate_response,
                showConfirmButton: false,
                timer: 3000
              })
            }, 1000);
            //this.recargar_lista_proveedores();
            //this.recargar_proveedores_mx();
            //this.recargar_lista_proveedores_ext();
            this.infoProvDetalle();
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
          //console.log(error);
        }
      )
    } else {
      this.proveedorServ.deshabilitaProvForReembolsos(token_cat_proveedores).subscribe(
        response => {
          let translate_response = this.translate.instant(response.message);
          if (response.status == 'success') {
            setTimeout(function () {
              Swal.fire({
                position: 'center',
                icon: 'success',
                title: translate_response,
                showConfirmButton: false,
                timer: 3000
              })
            }, 1000);
            //this.recargar_lista_proveedores();
            //this.recargar_proveedores_mx();
            //this.recargar_lista_proveedores_ext();
            this.infoProvDetalle();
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
          //console.log(error);
        }
      )
    }
  }

  validaNewNombreProv(valor: any) {
    let prvIndex = this.provDetalleData[0];
    prvIndex["nombre_proveedor_edit"] = valor.value;
    const validacion = valor.value != "" && valor.value.length >= 4 && this.validator.strFilter(valor.value) && valor.value != prvIndex.nombre_proveedor;
    validacion ? this.validator.correctoInput(valor, "Nombre completo / razón social del proveedor") : this.validator.errorInput(valor, "Ingresa nombre completo / razón social del proveedor");
  }

  validaNewRfcProv(event: any) {
    //console.log(event.value.length);
    let prvIndex = this.provDetalleData[0];
    prvIndex["rfc_prov_edit"] = event.value;
    if (prvIndex["subClasificacionSimple"] == "PF") {
      const validacion = event.value != "" && this.validator.filtroRFCGeneral(event.value) && event.value.length == 13 && event.value != prvIndex["rfc_prov"];
      validacion ? this.validator.correctoInput(event, "Escriba su rfc con Homoclave") : this.validator.errorInput(event, "Rfc incorrecto (13 caracteres Ej. ABCD000000XXX)");
    }
    if (prvIndex["subClasificacionSimple"] == "PM") {
      const validacion = event.value != "" && this.validator.filtroRFCGeneral(event.value) && event.value.length == 12 && event.value != prvIndex["rfc_prov"];
      validacion ? this.validator.correctoInput(event, "Escriba su rfc con Homoclave") : this.validator.errorInput(event, "Rfc incorrecto (12 caracteres Ej. ABC000000XXX)");
    }
  }

  validaNewTaxIdProv(event: any) {
    let prvIndex = this.provDetalleData[0];
    prvIndex["tax_id_prov_edit"] = event.value;
    const validacion = event.value != "" && event.value.length >= 9 && event.value.length <= 40 && this.validator.strFilEmp(event.value) && event.value != prvIndex["tax_id_prov"];
    validacion ? this.validator.correctoInput(event, "Escriba Tax ID del proveedor") : this.validator.errorInput(event, "Tax ID del proveedor no es correcto");
  }

  keyupComercialName(event: any) {
    let prvIndex = this.provDetalleData[0];
    prvIndex["nombre_comercial_edit"] = event.value;
    const validacion = event.value != "" && this.validator.strFilEmp(event.value) && event.value != prvIndex["nombre_comercial"];
    validacion ? this.validator.correctoInputRow(event) : this.validator.errorInputRow(event);
  }

  changeSitioWeb(event: any) {
    let prvIndex = this.provDetalleData[0];
    prvIndex["sitio_web_edit"] = event.value;
    const validacion = event.value != "" && this.validator.filtroUrl("https://" + event.value) && event.value != prvIndex["sitio_web"];
    validacion ? this.validator.correctoInputRow(event) : this.validator.errorInputRow(event);
  }

  keyupValidateCuentaContable(event: any) {
    let prvIndex = this.provDetalleData[0];
    prvIndex["cuenta_contable_edit"] = event.value;
    const validacion = event.value != "" && this.validator.filtroAlfaNumerico(event.value) && event.value != prvIndex["cuenta_contable"];
    validacion ? this.validator.correctoInputRow(event) : this.validator.errorInputRow(event);
  }

  //changeRegimenFiscal(event: any) {
  //  let prvIndex = this.provDetalleData[0];
  //  const rfisc = this.AllRegFisArray.find((row: any) => row.tokenfiscalRegimenServ_fiscal === event.value);
  //  prvIndex["regimen_fiscal_token_edit"] = rfisc.tokenfiscalRegimenServ_fiscal;
  //  const validar = event.value != "" && this.validator.filtroAlfaNumerico(event.value) && typeof rfisc !== 'undefined' && prvIndex["regimen_fiscal_token_edit"] != prvIndex["regimen_fiscal_token"];
  //  validar ? this.validator.correctoSelectBrowser(event) : this.validator.errorSelectBrowser(event);
  //}

  changeRegimenFiscal(token_regimen_fiscal:any,prvDet:any){
    var selRegimenFiscal = document.getElementById("selRegimenFiscal");
    const regfis = this.AllRegFisArray.find((row:any) => row.token_regimen_fiscal === token_regimen_fiscal);
    prvDet.regimen_fiscal_token_edit = regfis.token_regimen_fiscal;
    //console.log(prvDet)

    const validacion = token_regimen_fiscal != "" && this.validator.filtroAlfaNumerico(regfis?.regimen) && typeof regfis !== 'undefined' && prvDet.regimen_fiscal_token_edit != prvDet.regimen_fiscal_token;
    validacion ? this.validator.correctoSelectBrowser(selRegimenFiscal) : this.validator.errorSelectBrowser(selRegimenFiscal);
  }

  validaGeneralesPrv() {
    let prvIndex = this.provDetalleData[0];
    const valid_prv_name = prvIndex["nombre_proveedor_edit"] == '' || prvIndex["nombre_proveedor_edit"] == prvIndex["nombre_proveedor"];
    const valid_prv_frc = prvIndex["rfc_prov"] == prvIndex["rfc_prov_edit"];
    const valid_prv_id_tax = prvIndex["id_tax_back"] == '' || prvIndex["id_tax"] == prvIndex["id_tax_back"];
    const valid_prv_nombre_comercial = prvIndex["nombre_comercial_edit"] == '' || prvIndex["nombre_comercial_edit"] == prvIndex["nombre_comercial"];
    const valid_prv_sitio_web = prvIndex["sitio_web_edit"] == '' || prvIndex["sitio_web_edit"] == prvIndex["sitio_web"];
    const valid_prvfiscalRegimenServ_fiscal = prvIndex["regimen_fiscal_token_edit"] == '' || prvIndex["regimen_fiscal_token_edit"] == prvIndex["regimen_fiscal_token"];
    const valid_prv_ccontable = prvIndex["cuenta_contable_edit"] == '' || prvIndex["cuenta_contable_edit"] == prvIndex["cuenta_contable"];

    return (valid_prv_name && valid_prv_frc && valid_prv_id_tax && valid_prv_nombre_comercial && valid_prv_sitio_web && valid_prvfiscalRegimenServ_fiscal && valid_prv_ccontable);
  }

  guardaNew_DataPrv(token_cat_proveedores: any, clasificacion: any, subClasificacion: any, rfc_prov: any, tax_id_prov: any, nombre_proveedor_edit: any, nombre_comercial_edit: any, sitio_web_edit: any, regimen_fiscal_token_edit: any, cuenta_contable_edit: any) {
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
        this.proveedorServ.updateGeneralesProveedor(
          token_cat_proveedores,
          clasificacion,
          subClasificacion == "PF" ? "provFisica" : "provMoral",
          rfc_prov,
          tax_id_prov,
          nombre_proveedor_edit,
          nombre_comercial_edit,
          sitio_web_edit,
          regimen_fiscal_token_edit,
          cuenta_contable_edit
        ).subscribe(
          response => {
            let translate_response = this.translate.instant(response.message);
            if (response.status == "success") {
              Swal.fire({
                position: "center",
                icon: "success",
                title: translate_response,
                showConfirmButton: false,
                timer: 3000
              });
              //this.recargar_lista_proveedores();
              //this.recargar_proveedores_mx();
              //this.recargar_lista_proveedores_ext();
              this.infoProvDetalle();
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
            //console.log(error);
          }
        );
      }
    })
  }

  //facturacion
  recibeFactAntesDespues(token_cat_proveedores: any, event: any) {
    //console.log(event.checked);
    if (event.checked == true) {
      this.proveedorServ.habilitaEmitirFacturaAntesPago(token_cat_proveedores).subscribe(
        response => {
          let translate_response = this.translate.instant(response.message);
          if (response.status == 'success') {
            setTimeout(function () {
              Swal.fire({
                position: 'center',
                icon: 'success',
                title: translate_response,
                showConfirmButton: false,
                timer: 3000
              })
            }, 1000);
            //this.recargar_lista_proveedores();
            //this.recargar_proveedores_mx();
            //this.recargar_lista_proveedores_ext();
            this.infoProvDetalle();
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
          //console.log(error);
        }
      )
    } else {
      this.proveedorServ.deshabilitaEmitirFacturaAntesPago(token_cat_proveedores).subscribe(
        response => {
          let translate_response = this.translate.instant(response.message);
          if (response.status == 'success') {
            setTimeout(function () {
              Swal.fire({
                position: 'center',
                icon: 'success',
                title: translate_response,
                showConfirmButton: false,
                timer: 3000
              })
            }, 1000);
            //this.recargar_lista_proveedores();
            //this.recargar_proveedores_mx();
            //this.recargar_lista_proveedores_ext();
            this.infoProvDetalle();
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
          //console.log(error);
        }
      )
    }
    //
  }

  recibeProdAntesDespues(token_cat_proveedores: any, event: any) {
    //console.log(event.checked);
    if (event.checked == true) {
      this.proveedorServ.habilitaEntregaDeProdAntesPago(token_cat_proveedores).subscribe(
        response => {
          let translate_response = this.translate.instant(response.message);
          if (response.status == 'success') {
            setTimeout(function () {
              Swal.fire({
                position: 'center',
                icon: 'success',
                title: translate_response,
                showConfirmButton: false,
                timer: 3000
              })
            }, 1000);
            //this.recargar_lista_proveedores();
            //this.recargar_proveedores_mx();
            //this.recargar_lista_proveedores_ext();
            this.infoProvDetalle();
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
          //console.log(error);
        }
      )
    } else {
      this.proveedorServ.deshabilitaEntregaDeProdAntesPago(token_cat_proveedores).subscribe(
        response => {
          let translate_response = this.translate.instant(response.message);
          if (response.status == 'success') {
            setTimeout(function () {
              Swal.fire({
                position: 'center',
                icon: 'success',
                title: translate_response,
                showConfirmButton: false,
                timer: 3000
              })
            }, 1000);
            //this.recargar_lista_proveedores();
            //this.recargar_proveedores_mx();
            //this.recargar_lista_proveedores_ext();
            this.infoProvDetalle();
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
          //console.log(error);
        }
      )
    }
  }

  //ubicacion nacional

}
