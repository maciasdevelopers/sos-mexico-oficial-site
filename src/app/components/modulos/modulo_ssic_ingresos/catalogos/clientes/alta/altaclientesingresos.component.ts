import { Component, OnInit, ElementRef, Renderer2, ViewChild, ViewEncapsulation, Input } from "@angular/core";
import { Usuarios } from "../../../../../../modelos/Usuarios";
import { global } from "../../../../../../servicios/global_ssic"; 
import { HttpCancelService } from "../../../../../../servicios/ssic/http-cancel.service";
import { ClientesService } from "../../../../../../servicios/ssic/clientes.service";
import { InterfPais } from "../../../../../../interfaces/interf-pais";
import { PaisService } from "../../../../../../servicios/ssic/pais.service";
import { DireccionesService } from "../../../../../../servicios/ssic/direcciones.service";
import { MonedasService } from "../../../../../../servicios/monedas.service";
import { InterfPagoForma } from "../../../../../../interfaces/interf-pago-forma";
import { FormaPagoService } from "../../../../../../servicios/ssic/forma-pago.service";
import { MetodoPagoServService } from "../../../../../../servicios/ssic/metodo-pago-serv.service";
import { InterfMetodoPago } from "../../../../../../interfaces/interf-metodo-pago";
import { ValidatorServService } from "../../../../../../servicios/validator-serv.service";
import { ServEncryptService } from "../../../../../../servicios/ssic/serv-encrypt.service";
import { TranslateService } from "@ngx-translate/core";
import { clientRfcTipoModelo } from "../../../../../../modelos/clientRfcTipoModelo";
import { NgxFileDropEntry, FileSystemFileEntry, FileSystemDirectoryEntry } from "ngx-file-drop";
import Swal from "sweetalert2";
import { Router } from "@angular/router";
import { DomSanitizer } from "@angular/platform-browser";
import numeral from 'numeral';
import { Html5QrcodeScanner } from "html5-qrcode";
// To use Html5Qrcode (more info below)
import { Html5Qrcode } from "html5-qrcode";
import { FormGroup, FormControl, Validators, FormBuilder } from '@angular/forms';
import { CountryISO, NgxMaterialIntlTelInputComponent } from 'ngx-material-intl-tel-input';
import { RegimenFiscalService } from "../../../../../../servicios/regimen-fiscal.service";

@Component({
  selector: 'app-interno-ingresos-registro',
  templateUrl: './altaclientesingresos.component.html',
  standalone:false,
  styleUrls: [
    '../../../../../../styles/datatable.css',
    '../../../../../../styles/input_group.css',
    '../../../../../../styles/buttons.css',
    '../../../../../../styles/modals.css',
    '../../../../../../styles/clientes.css',
    '../../../../../../styles/collapsible.css',
    '../../../../../../styles/row.css',
    '../../../../../../styles/encabezados.css',
    '../../../../../../styles/div_busqueda.css',
    '../../../../../../styles/radioButtons.css',
    '../../../../../../styles/switches.css',
    '../../../../../../styles/loading.css',
    '../../../../../../styles/listas_ps.css',
    '../../../../../../styles/landing.css',
    '../../../../../../styles/colores.css',
    '../../../../../../styles/ubicaciones.css',
    '../../../ingresos.css',
    './altaclientesingresos.component.css'
  ],
  encapsulation: ViewEncapsulation.None
})

export class AltaClientesIngresosComponent implements OnInit {
  //modelos
    public usuario: Usuarios;
    agregaTelefonos:string = "";
    public clientModelo: clientRfcTipoModelo;
  
    //nuevo registro
    AllRegFisArray:any = [];
    PfAllRegFisArray:any = [];
    PmAllRegFisArray:any = [];
    pageAltaPostales:number = 1;
    arraYpais: InterfPais[] = [];
    selectedCountry: any;
    arrayMonedas:any = [];
  
    public validateRfcExtBool:boolean = true;
    public validateIdTaxBool:boolean = true;
    public validateFoundClient:boolean = false;
  
    public vClasificacionClient:string = "";
    public vSubClasificacionClient:string = "";
    public validateToRegistro:boolean = false;
    public validatePersonales:boolean = false;
    public validateUbicacion:boolean = false;
  
    //datos generales
      arrayRedesSociales:any = ["","","",""];
      public comercial_nombre:string = "";
      public curp:string = "";
      public sitio_web:string = "";
      public paistoken:string = "";
      public tknRegimenFiscal:string = "";
      public decisionEditNombre:boolean = false;
  
    //rfcs
      public rfcGenericoPF:string = "xaxx010101000";
      public rfcGenericoPM:string = "xax010101000";
      public rfcGenericoExt:string = "xexx010101000";
    
    //contacto
      separateDialCode = false;
      CountryISO = CountryISO.Mexico;
      preferredCountries: CountryISO[] = [CountryISO.Mexico, CountryISO.UnitedStates];
      phoneForm: FormGroup;

      public decideinfocontacto:boolean = false; 
      public txtMailPersonalClient_reg:string = "";
      contPersMailList:any = []; 
      public txtEtiquetaPersonal:string = "";
      public txtPhonePersonalAll:string = "";
      public txtPhoneExtPersonal:string = "";
      contPersTelefonoList:any = [];   
      listaContactoPersonal:any = [];
    //informacion fiscal
      public tiene_docs_fiscales:boolean = false;
      public noCargaDocsFiscalesRazon:string = ""; 
      public docSituacionFiscal:any;
      public htmlSituacionFiscal:any = "";
      public typoSituacionFiscal:any;
      public docCumplimientoObFiscales:any;
      public htmlCumplimientoObFiscales:any = "";
      public typoCumplimientoObFiscales:any;
      public docContratos:any;
      public htmlContratos:any = "";
      public typoContratos:any;
      public files: NgxFileDropEntry[] = [];
      public files_anexos:any [] = [];
    //credito
      public decideaceptcredito:boolean = false; 
      public monRegistro_code:string = 'bmVUblp5dHpIVkZXWXhKVVJCekJIZz09OjoxMjM0NTY3ODEyMzQ1Njc4';
      public monRegistro_decimales:string = "0";
      public limite_credito:string = numeral("0.00").format('$0,0.00');
      public dias_pago_credito:number = 0;
      public comienzacomputo_credito:string = "";
    //forma de pago
      public decideformapago:boolean = false; 
      listaFormasCobro: InterfPagoForma[] = [];
      arraYMetodoPago: InterfMetodoPago[] = [];
      public docEstadoCuenta:any;
      public htmlEstadoCuenta:any = "";
      public typoEstadoCuenta:any;
      public tknFormaCobroClient:string = "";
      public tipoReferenciaPago:string = "";
      public clabeInterbancariaBanco:string = "";
      public clabeInterbancariaPlaza:string = "";
      public clabeInterbancariaCuenta:string = "";
      public clabeInterbancariaControl:string = "";
      public clabeInterbancariaPago:string = "000-000-00000000000-0";
    //recibe_factura
      public receptFactura:boolean = false;
      public classRecibeArtPago:boolean = false;
  
    //ubicacion
      public cod_postal:string = "";
      //dipomex
      public dipomex_cod_postal_estado:string = "---";
      public dipomex_cod_postal_municipio:string = "---";
      public dipomex_cod_postal_cp:string = "---";
      public dipomex_cod_postal_colonias:any = [];
      public dipomex_cod_postal_colonia_vinculada:string = "";
      public new_cod_postal_estado_name:string = "---";
      public new_cod_postal_estado_abrev:string = "---";
      public new_cod_postal_municipio:string = "---";
      public new_cod_postal_cp:string = "---";
      public new_cod_postal_colonia_vinculada:string = "";
      public validaCPNew:boolean = false;
      listnewdireccionNac:any = [];
      options = {};

  constructor(
    public renderer: Renderer2,
    public _fcobro: FormaPagoService,
    public _metPago: MetodoPagoServService,
    private routerr: Router,
    private translate: TranslateService,
    private validator: ValidatorServService,
    private encryptor: ServEncryptService,
    private httpCancelServ: HttpCancelService,

    //clientes
    private _client:ClientesService,
    private dirServ:DireccionesService,
    public _pais: PaisService,
    public _monedasServ: MonedasService,
    private _regimen:RegimenFiscalService,
    private sanitizer: DomSanitizer,
    private fb: FormBuilder) {
    this.translate.setDefaultLang('en');
    this.usuario = new Usuarios(1,"","","","","","","",1,1,"","","",
      "");
    this.clientModelo = new clientRfcTipoModelo("","","","","","","","","",
      "");
    this.phoneForm = this.fb.group({
      phone: ['', Validators.required]
    });
  }

  ngOnInit(): void {
    this._pais.getListaPais().subscribe((data:InterfPais[]) => {
      this.arraYpais = data;
      console.log(this.arraYpais);
    });

    this._regimen.getAllRegimenFiscal().subscribe((data) => {
      if (data.status == 'success') {
        this.AllRegFisArray = data.listRegFisc;
      }
      console.log(this.AllRegFisArray);
      //
    });

    this._regimen.getPfRegimenFiscal().subscribe((data) => {
      if (data.status == 'success') {
        this.PfAllRegFisArray = data.listRegFisc;
      }
      console.log(this.PfAllRegFisArray);
      //
    });

    this._regimen.getPmRegimenFiscal().subscribe((data) => {
      if (data.status == 'success') {
        this.PmAllRegFisArray = data.listRegFisc;
      }
      console.log(this.PmAllRegFisArray);
      //
    });
    this.listFormaCobro();
    this.listarMonedas();
  }

  //nuevo registro
    buscaCodPostalDipomex(event:any){
      if (event.value != "" && event.value.length == 5) {
        this.validator.correctoInputRow(event);
        this.dipomex_cod_postal_colonias.length = 0;
        this.dipomex_cod_postal_estado = "";
        this.dipomex_cod_postal_municipio = "";
        this.dipomex_cod_postal_cp = "";
        this.dipomex_cod_postal_colonia_vinculada = "";

        this.dirServ.postCodPostalDipomex(event.value).subscribe(
          response => {
            if (response.status == "success") {
              console.log(response.cod_postal);
              this.dipomex_cod_postal_estado = response.cod_postal["estado"]+" ("+response.cod_postal["estado_abreviatura"]+")";
              this.dipomex_cod_postal_municipio = response.cod_postal["municipio"] != '---' ? response.cod_postal["municipio"] : this.translate.instant("unk_nown");
              this.dipomex_cod_postal_cp = response.cod_postal["codigo_postal"];
              this.dipomex_cod_postal_colonias = response.cod_postal["colonias"];
              if (response.cod_postal["colonias"].length == 1) {
                this.dipomex_cod_postal_colonia_vinculada = response.cod_postal["colonias"][0];
                this.validateUbicacion = true;
              } else {
                this.validateUbicacion = false;
              }
            } else {
              this.validateUbicacion = false;
              Swal.fire({position:"top-end",icon: "warning",title: this.translate.instant(response.message),showConfirmButton:false,timer: 3000})
              if (response.message == "postal_empty") {
                this.dipomex_cod_postal_estado = this.translate.instant("unk_nown");
                this.dipomex_cod_postal_municipio = this.translate.instant("unk_nown");
                this.dipomex_cod_postal_cp = this.translate.instant("unk_nown");
              }
            }
          },
          error => {
            //console.log(error);
          }
        )
      } else {
        this.validator.errorInputRow(event)
      }
      this.activaFunctionRegistro();
    }

    seleccionaColoniaCPDipomex(colonia_name:any){
      if (colonia_name != "") {
        for (let i = 0; i < this.dipomex_cod_postal_colonias.length; i++) {
          if (this.dipomex_cod_postal_colonias[i] == colonia_name) {
            this.dipomex_cod_postal_colonia_vinculada = colonia_name;
            this.validateUbicacion = true;
          }
        }
      } else {
        this.validateUbicacion = false;
      }
      this.activaFunctionRegistro();
    }

    tipoNacionalidadSelectClient(event:any,tipoClient:any,subtipoClient:any,botonAction:any){
      $("#nacFisBtn").removeClass("active_chip"); 
      $("#nacMorBtn").removeClass("active_chip"); 
      $("#extFisBtn").removeClass("active_chip"); 
      $("#extMorBtn").removeClass("active_chip");

      $("#nacFisBtn").prop("disabled",false); 
      $("#nacMorBtn").prop("disabled",false); 
      $("#extFisBtn").prop("disabled",false); 
      $("#extMorBtn").prop("disabled",false);

      $("#"+botonAction).addClass("active_chip");
      $("#"+botonAction).prop("disabled",true);

      if (tipoClient == "nacional") {
        var verif_rfcClient = document.getElementById("verif_rfcClient");
        this.validator.limpiaInput(verif_rfcClient);
        var verif_idTaxClient = document.getElementById("verif_idTaxClient");
        this.validator.limpiaInput(verif_idTaxClient);
        var verifNameClienteExt_reg = document.getElementById("verifNameClienteExt_reg");
        this.validator.limpiaInput(verifNameClienteExt_reg);
        this.vClasificacionClient = "nacional";
        this.clientModelo.tipoClient = "nacional";
        if(subtipoClient == "clientFisica"){
          this.vSubClasificacionClient = "clientFisica";
          this.clientModelo.subtipoClient = "clientFisica";
          this.clientModelo.rfc_generico = this.rfcGenericoPF;
        }

        if (subtipoClient == "clientMoral"){
          this.vSubClasificacionClient = "clientMoral";
          this.clientModelo.subtipoClient = "clientMoral";
          this.clientModelo.rfc_generico = this.rfcGenericoPM;
        }
      }
      if (tipoClient == "extranjero") {
        var verif_rfcClient = document.getElementById("verif_rfcClient");
        this.validator.limpiaInput(verif_rfcClient);
        var verifNameCliente_reg = document.getElementById("verifNameCliente_reg");
        this.validator.limpiaInput(verifNameCliente_reg);
        this.vClasificacionClient = "extranjero";
        this.clientModelo.tipoClient = "extranjero";
        this.clientModelo.rfc_generico = this.rfcGenericoExt;
        if(subtipoClient == "clientFisica"){
          this.vSubClasificacionClient = "clientFisica";
          this.clientModelo.subtipoClient = "clientFisica";
        }

        if (subtipoClient == "clientMoral"){
          this.vSubClasificacionClient = "clientMoral";
          this.clientModelo.subtipoClient = "clientMoral";
        }
      }
      //this.clientModelo.subtipoClient = "";
      this.clientModelo.rfc = "";
      this.clientModelo.id_tax = "";
      this.clientModelo.name_client = "";
      this.activaFunctionRegistro();
    }

    checksubtipoClient(event:any,subtipoClient:any){
      if (this.vClasificacionClient != "") {
        if (this.clientModelo.tipoClient == "nacional") {
          if(subtipoClient == "clientFisica"){
            this.vSubClasificacionClient = "clientFisica";
            this.clientModelo.subtipoClient = "clientFisica";
            this.clientModelo.rfc_generico = this.rfcGenericoPF;
          }

          if (subtipoClient == "clientMoral"){
            this.vSubClasificacionClient = "clientMoral";
            this.clientModelo.subtipoClient = "clientMoral";
            this.clientModelo.rfc_generico = this.rfcGenericoPM;
          }
        }

        if (this.clientModelo.tipoClient == "extranjero") {
          this.clientModelo.rfc_generico = this.rfcGenericoExt;
          if(subtipoClient == "clientFisica"){
            this.vSubClasificacionClient = "clientFisica";
            this.clientModelo.subtipoClient = "clientFisica";
          }

          if (subtipoClient == "clientMoral"){
            this.vSubClasificacionClient = "clientMoral";
            this.clientModelo.subtipoClient = "clientMoral";
          }
        }

        //this.clientModelo.rfc = "";
        //this.clientModelo.id_tax = "";
        //this.clientModelo.name_client = "";
      }
    }

    keyupverif_rfcClient(event:any){
      if (event.value != "") {
        if (this.vSubClasificacionClient == "clientFisica") {
          var cdna1 = event.value.substring(0,4);
          var cdna2 = event.value.substring(4,10);
          var cdna3 = event.value.substring(10,13);
          if (/^[a-zA-Z]+$/.test(cdna1)) {
            if (/^[0-9]+$/.test(cdna2)) {
              if (/^[a-zA-Z0-9]+$/.test(cdna3) && event.value.length == 13) {
                this.validator.correctoInput(event,"Escriba su rfc con Homoclave");
                this.clientModelo.rfc = event.value;
              } else {
                this.validator.errorInput(event,"rfc del cliente no es correcto");
                this.clientModelo.rfc = "";
              }
            } else {
              this.validator.errorInput(event,"rfc del cliente no es correcto");
              this.clientModelo.rfc = "";
            }
          } else {
            this.validator.errorInput(event,"rfc del cliente no es correcto");
            this.clientModelo.rfc = "";
          }
        }
        if (this.vSubClasificacionClient == "clientMoral") {
          var cdna1 = event.value.substring(0,3);
          var cdna2 = event.value.substring(3,9);
          var cdna3 = event.value.substring(9,12);
          if (/^[a-zA-Z]+$/.test(cdna1)) {
            if (/^[0-9]+$/.test(cdna2)) {
              if (/^[a-zA-Z0-9]+$/.test(cdna3) && event.value.length == 12) {
                this.validator.correctoInput(event,"Escriba su rfc con Homoclave");
                this.clientModelo.rfc = event.value;
              }
              else{
                this.validator.errorInput(event,"rfc del cliente no es correcto");
                this.clientModelo.rfc = "";
              }
            }
            else{
              this.validator.errorInput(event,"rfc del cliente no es correcto");
              this.clientModelo.rfc = "";
            }
          }
          else{
            this.validator.errorInput(event,"rfc del cliente no es correcto");
            this.clientModelo.rfc = "";
          }
        }
      } else {
        if (this.vSubClasificacionClient == "clientFisica") {
          this.clientModelo.rfc = "";
          this.validator.errorInput(event,"Rfc incorrecto (13 caracteres Ej. ABCD000000XXX)");
        }
        if (this.vSubClasificacionClient == "clientMoral") {
          this.clientModelo.rfc = "";
          this.validator.errorInput(event,"Rfc incorrecto (12 caracteres Ej. ABC000000XXX)");
        }
      }
    }

    validaExtseleccion(){
      return (this.clientModelo.tipoClient == '' || this.clientModelo.tipoClient == 'nacional' || this.clientModelo.subtipoClient == '');
    }
    
    keyupverif_rfcExtClient(event:any){
      if (event.value != "" && this.validator.strFilter(event.value) == true) {
        this.validator.correctoInput(event,"Escriba su rfc");
        this.validateRfcExtBool = true;
        this.clientModelo.rfc = event.value;
      } else {
        this.clientModelo.rfc = "";
        this.validateRfcExtBool = false;
        this.validator.errorInput(event,"Rfc incorrecto");
      }
    }

    keyupverif_TaxIdClient(event:any){
      if (event.value != "") {
        if (event.value.length >= 9 && event.value.length <= 40 && this.validator.strFilEmp(event.value) == true) {
          this.validator.correctoInput(event,"Escriba Tax ID del cliente");
          this.validateIdTaxBool = true;
          this.clientModelo.id_tax = event.value;
        } else {
          this.validator.errorInput(event,"Tax ID del cliente no es correcto");
          this.validateIdTaxBool = false;
          this.clientModelo.id_tax = "";
        }
      } else {
        this.clientModelo.id_tax = "";
        this.validateIdTaxBool = false;
        this.validator.errorInput(event,"Tax ID del cliente no es correcto");
      }
    }

    functllenaRFcGenerico(event:any){
      $("#verif_rfcClient").val("");
      $("#verif_rfcClient").attr("disabled","disabled");
      if (this.clientModelo.tipoClient == "nacional") {
        if (this.clientModelo.subtipoClient != "") {
          if (this.clientModelo.subtipoClient == "clientFisica") {
            this.clientModelo.rfc = this.rfcGenericoPF;
            $(event).addClass("noneView");
            $("#btnllenaRFcClient").removeClass("noneView");
          }
          if (this.clientModelo.subtipoClient == "clientMoral") {
            this.clientModelo.rfc = this.rfcGenericoPM;
            $(event).addClass("noneView");
            $("#btnllenaRFcClient").removeClass("noneView");
          }
        } else {
          $("#verif_rfcClient").removeAttr("disabled");
          $(event).removeClass("noneView");
          $("#btnllenaRFcClient").addClass("noneView");
          Swal.fire({
            position:"top-end",
            icon: "warning",
            title: "seleccione subtipo de cliente",
            showConfirmButton:false,
            timer: 3000
          })
        }
      }
      if (this.clientModelo.tipoClient == "extranjero") {
        if (this.clientModelo.subtipoClient != "") {
          this.clientModelo.rfc = this.rfcGenericoExt;
          $(event).addClass("noneView");
          $("#btnllenaRFcClient").removeClass("noneView");
        } else {
          $("#verif_rfcClient").removeAttr("disabled");
          $(event).removeClass("noneView");
          $("#btnllenaRFcClient").addClass("noneView");
          Swal.fire({
            position:"top-end",
            icon: "warning",
            title: "seleccione subtipo de cliente",
            showConfirmButton:false,
            timer: 3000
          })
        }
      }
    }

    functllenaRFcClient(event:any){
      $("#verif_rfcClient").val("");
      if (this.clientModelo.tipoClient == "nacional") {
        if (this.clientModelo.subtipoClient != "") {
          if (this.clientModelo.subtipoClient == "clientFisica") {
            $("#verif_rfcClient").removeAttr("disabled");
            this.clientModelo.rfc = "";
            $(event).addClass("noneView");
            $("#btnllenaRFcGenerico").removeClass("noneView");
          }
          if (this.clientModelo.subtipoClient == "clientMoral") {
            $("#verif_rfcClient").removeAttr("disabled");
            this.clientModelo.rfc = "";
            $(event).addClass("noneView");
            $("#btnllenaRFcGenerico").removeClass("noneView");
          }
        } else {
          $("#verif_rfcClient").attr("disabled","disabled");
          $(event).removeClass("noneView");
          $("#btnllenaRFcGenerico").addClass("noneView");
          Swal.fire({
            position:"top-end",
            icon: "warning",
            title: "seleccione subtipo de cliente",
            showConfirmButton:false,
            timer: 3000
          })
        }
      }
      if (this.clientModelo.tipoClient == "extranjero") {
        if (this.clientModelo.subtipoClient != "") {
          $("#verif_rfcClient").removeAttr("disabled");
          this.clientModelo.rfc = "";
          $(event).addClass("noneView");
          $("#btnllenaRFcGenerico").removeClass("noneView");
        } else {
          $("#verif_rfcClient").removeAttr("disabled");
          $(event).removeClass("noneView");
          $("#btnllenaRFcGenerico").addClass("noneView");
          Swal.fire({
            position:"top-end",
            icon: "warning",
            title: "seleccione subtipo de cliente",
            showConfirmButton:false,
            timer: 3000
          })
        }
      }
    }

    checkNombreClient(valor:any){
      if (valor.value != "" && this.validator.strFilter(valor.value) == true && valor.value.length >= 4) {
        this.validator.correctoInput(valor,"Nombre completo / razón social del cliente");
        this.clientModelo.name_client = valor.value;
      } else {
        this.validator.errorInput(valor,"Ingresa nombre completo / razón social del cliente");
        this.clientModelo.name_client = "";
      }
    }

    especificacionesInputRfcClient(){
      let switchCheckSubtipoClient:any = document.getElementById("switchCheckSubtipoClient");
      let backSubtipoClient:any = document.getElementById("backSubtipoClient");
      if (this.clientModelo.tipoClient != "" && this.clientModelo.subtipoClient != "") {
        $(switchCheckSubtipoClient).removeAttr("disabled");
        $(backSubtipoClient).removeAttr("disabled");
        if (this.clientModelo.tipoClient == "nacional") {
          if (this.clientModelo.subtipoClient == "clientFisica") {
            $("#lbl_cliente").html("Escriba su rfc con Homoclave (13 caracteres Ej. ABCD000000XXX)");
            $("#verif_rfcClient").attr("data-length","13");
            $("#verif_rfcClient").attr("placeholder","Ej. ABCD000000XXX");
            $("#verif_rfcClient").attr("maxlength","13");
          }
          if (this.clientModelo.subtipoClient == "clientMoral") {
            $("#lbl_cliente").html("");
            $("#verif_rfcClient").attr("data-length","12");
            $("#verif_rfcClient").attr("placeholder","Ej. ABC000000XXX");
            $("#verif_rfcClient").attr("maxlength","12");
          }
        }
        if (this.clientModelo.tipoClient == "extranjero") {

        }
        $("#btnBuscaClientDB").removeClass("noneView");
      }
    }

    funtcBuscaClientDBNac(){
      let verif_rfcClient:any = document.getElementById("verif_rfcClient");
      let verifNameCliente_reg:any = document.getElementById("verifNameCliente_reg");

      var frc_novacio:any = "";
      if (this.clientModelo.rfc != "") {
        frc_novacio = this.clientModelo.rfc;
      } else {
        frc_novacio = this.clientModelo.rfc_generico;
      }
      console.log(frc_novacio);
      var cdna1ClientFis = frc_novacio.substring(0,4);
      var cdna2ClientFis = frc_novacio.substring(4,10);
      var cdna3ClientFis = frc_novacio.substring(10,13);
      var cdna1clientMoral = frc_novacio.substring(0,3);
      var cdna2clientMoral = frc_novacio.substring(3,9);
      var cdna3clientMoral = frc_novacio.substring(9,12);

      if (this.vClasificacionClient != "" && this.vSubClasificacionClient != "" && this.vClasificacionClient == "nacional") {
        if (this.vSubClasificacionClient == "clientFisica") {
          if (frc_novacio != "" && frc_novacio.length == 13 && this.clientModelo.name_client != "" &&
            this.validator.strFilter(this.clientModelo.name_client) == true && this.clientModelo.name_client.length >= 4 &&
            (/^[a-zA-Z]+$/.test(cdna1ClientFis)) && (/^[0-9]+$/.test(cdna2ClientFis)) && (/^[a-zA-Z0-9]+$/.test(cdna3ClientFis)) ) {

            this.validator.correctoInput(verif_rfcClient,"Escriba su rfc con Homoclave");
            this.validator.correctoInput(verifNameCliente_reg,"Nombre completo / razón social del cliente");
            Swal.fire({
              title: this.translate.instant("swal_attenc"),
              text: "¿Su cliente es Persona Física?",
              icon: "warning",
              confirmButtonColor: "#388E3C",
              confirmButtonText: "Sí, verificar si se encuentra registrado",
              showCancelButton: true,
              cancelButtonColor: "#D32F2F",
            }).then((result) => {
              if (result.isConfirmed) {
                this.validaClientMySQL(this.clientModelo.rfc_generico,this.clientModelo.rfc,this.clientModelo.id_tax,this.clientModelo.name_client);
              }
            });

          } else {
            let error = "";
            if(this.clientModelo.name_client == "" || this.validator.strFilter(this.clientModelo.name_client) == false || this.clientModelo.name_client.length < 4){
                this.validator.errorInput(verifNameCliente_reg,"Ingresa nombre completo / razón social del cliente");
                error = "Ingresa nombre del cliente";
            }
            if (this.clientModelo.rfc == "") {
                this.validator.errorInput(verif_rfcClient,"Inserta Rfc de su cliente");
                error = "DEBE REGISTRAR RFC";
            }
            if (this.clientModelo.rfc.length != 13) {
                this.validator.errorInput(verif_rfcClient,"Su rfc debe contener 13 caracteres");
                error = "su RFC no es correcto";
            }
            if (!/^[a-zA-Z]+$/.test(cdna1ClientFis) || !/^[0-9]+$/.test(cdna2ClientFis) || !/^[a-zA-Z0-9]+$/.test(cdna3ClientFis)) {
                this.validator.errorInput(verif_rfcClient,"Su rfc debe contener 13 caracteres");
                error = "su RFC no es correcto";
            }
            Swal.fire({
              position:"top-end",
              icon: "warning",
              title: error,
              showConfirmButton:false,
              timer: 3000
            })
          }
        }

        if (this.vSubClasificacionClient == "clientMoral") {
          if(frc_novacio != "" && frc_novacio.length == 12 && this.clientModelo.name_client != "" &&
            this.validator.strFilter(this.clientModelo.name_client) == true && this.clientModelo.name_client.length >= 4 &&
            (/^[a-zA-Z]+$/.test(cdna1clientMoral)) && (/^[0-9]+$/.test(cdna2clientMoral)) && (/^[a-zA-Z0-9]+$/.test(cdna3clientMoral))) {

            this.validator.correctoInput(verif_rfcClient,"Escriba su rfc con Homoclave");
            this.validator.correctoInput(verifNameCliente_reg,"Nombre completo / razón social del cliente");
            Swal.fire({
              title: this.translate.instant("swal_attenc"),
              text: "¿Su cliente es Persona Moral?",
              icon: "warning",
              confirmButtonColor: "#388E3C",
              confirmButtonText: "Sí, verificar si se encuentra registrado",
              showCancelButton: true,
              cancelButtonColor: "#D32F2F",
            }).then((result) => {
              if (result.isConfirmed) {
                this.validaClientMySQL(this.clientModelo.rfc_generico,this.clientModelo.rfc,this.clientModelo.id_tax,this.clientModelo.name_client);
              }
            });
          } else {
            let error = "";
            if(this.clientModelo.name_client == "" || this.validator.strFilter(this.clientModelo.name_client) == false || this.clientModelo.name_client.length < 4){
                this.validator.errorInput(verifNameCliente_reg,"Inserta nombre completo / razón social del cliente");
                error = "Inserta nombre del cliente";
            }
            if (this.clientModelo.rfc == "") {
                this.validator.errorInput(verif_rfcClient,"Inserta Rfc de su cliente");
                error = "DEBE REGISTRAR RFC";
            }
            if (this.clientModelo.rfc.length != 12) {
                this.validator.errorInput(verif_rfcClient,"Su rfc debe contener 12 caracteres");
                error = "su RFC no es correcto";
            }
            if (!/^[a-zA-Z]+$/.test(cdna1clientMoral) || !/^[0-9]+$/.test(cdna2clientMoral) || !/^[a-zA-Z0-9]+$/.test(cdna3clientMoral)) {
                this.validator.errorInput(verif_rfcClient,"Su rfc debe contener 12 caracteres");
                error = "su RFC no es correcto";
            }
            Swal.fire({
              position:"top-end",
              icon: "warning",
              title: error,
              showConfirmButton:false,
              timer: 3000
            })
          }
        }
      } else {
        if (this.vClasificacionClient == "") {
          Swal.fire({
            position:"top-end",
            icon: "warning",
            title: "seleccione cliente nacional o extranjero",
            showConfirmButton:false,
            timer: 3000
          })
        }

        if (this.vSubClasificacionClient == "") {
          Swal.fire({
            position:"top-end",
            icon: "warning",
            title: "seleccione persona física o moral",
            showConfirmButton:false,
            timer: 3000
          })
        }

      }

    }

    funtcBuscaClientDBExt(){
      let verif_rfcClient:any = document.getElementById("verif_rfcClientExt");
      let verifNameClienteExt_reg:any = document.getElementById("verifNameClienteExt_reg");
      let verif_idTaxClient:any = document.getElementById("verif_idTaxClient");
      var cdna1ClientFis = this.clientModelo.rfc.substring(0,4);
      var cdna2ClientFis = this.clientModelo.rfc.substring(4,10);
      var cdna3ClientFis = this.clientModelo.rfc.substring(10,13);
      var cdna1clientMoral = this.clientModelo.rfc.substring(0,3);
      var cdna2clientMoral = this.clientModelo.rfc.substring(3,9);
      var cdna3clientMoral = this.clientModelo.rfc.substring(9,12);

      if (this.vClasificacionClient != "" && this.vSubClasificacionClient != "" && this.vClasificacionClient == "extranjero") {

        if (this.clientModelo.rfc == "" && this.clientModelo.id_tax == "") {
          if (this.clientModelo.rfc_generico != "" && this.clientModelo.rfc_generico.length >= 9 && this.clientModelo.rfc_generico.length <= 40 &&
            this.clientModelo.name_client != "" && this.validator.strFilter(this.clientModelo.name_client) == true && this.clientModelo.name_client.length >= 4) {
            this.validator.correctoInput(verif_rfcClient,"Escriba su rfc con Homoclave");
            this.validator.correctoInput(verif_idTaxClient,"Escriba su Tax ID con Homoclave");
            this.validator.correctoInput(verifNameClienteExt_reg,"Nombre completo / razón social del cliente");
            Swal.fire({
              title: this.translate.instant("swal_attenc"),
              text: "¿Su cliente es extranjero?",
              icon: "warning",
              confirmButtonColor: "#388E3C",
              confirmButtonText: this.translate.instant("swal_yes_insert"),
              showCancelButton: true,
              cancelButtonColor: "#D32F2F",
            }).then((result) => {
              if (result.isConfirmed) {
                this.validaClientMySQL(this.clientModelo.rfc_generico,this.clientModelo.rfc,this.clientModelo.id_tax,this.clientModelo.name_client);
              }
            });
          } else {
            let error = "";
            if (this.clientModelo.rfc_generico == "") {
                error = "Debe registrar Tax ID";
            }
            if (this.clientModelo.rfc_generico.length < 9 || this.clientModelo.rfc_generico.length > 40) {
                error = "su RFC no es correcto";
            }
            if(this.clientModelo.name_client == "" || this.validator.strFilter(this.clientModelo.name_client) == false || this.clientModelo.name_client.length < 4){
                this.validator.errorInput(verifNameClienteExt_reg,"Ingresa nombre completo / razón social del cliente");
                error = "Ingresa nombre completo / razón social del cliente";
            }
            Swal.fire({
              position:"top-end",
              icon: "warning",
              title: error,
              showConfirmButton:false,
              timer: 3000
            })
          }
        } else {
          if (this.validateRfcExtBool == true && this.validateIdTaxBool == true) {
            if (this.clientModelo.rfc_generico != "" && this.clientModelo.rfc_generico.length >= 9 && this.clientModelo.rfc_generico.length <= 40 &&
              this.clientModelo.name_client != "" && this.validator.strFilter(this.clientModelo.name_client) == true && this.clientModelo.name_client.length >= 4) {
              this.validator.correctoInput(verif_rfcClient,"Escriba su rfc con Homoclave");
              this.validator.correctoInput(verif_idTaxClient,"Escriba su Tax ID con Homoclave");
              this.validator.correctoInput(verifNameClienteExt_reg,"Nombre completo / razón social del cliente");
              Swal.fire({
                title: this.translate.instant("swal_attenc"),
                text: "¿Su cliente es extranjero?",
                icon: "warning",
                confirmButtonColor: "#388E3C",
                confirmButtonText: this.translate.instant("swal_yes_insert"),
                showCancelButton: true,
                cancelButtonColor: "#D32F2F",
              }).then((result) => {
                if (result.isConfirmed) {
                  this.validaClientMySQL(this.clientModelo.rfc_generico,this.clientModelo.rfc,this.clientModelo.id_tax,this.clientModelo.name_client);
                }
              });
            } else {
              let error = "";
              if (this.clientModelo.rfc_generico == "") {
                  error = "Debe registrar Tax ID";
              }
              if (this.clientModelo.rfc_generico.length < 9 || this.clientModelo.rfc_generico.length > 40) {
                  error = "su RFC no es correcto";
              }
              if(this.clientModelo.name_client == "" || this.validator.strFilter(this.clientModelo.name_client) == false || this.clientModelo.name_client.length < 4){
                  this.validator.errorInput(verifNameClienteExt_reg,"Ingresa nombre completo / razón social del cliente");
                  error = "Ingresa nombre completo / razón social del cliente";
              }
              Swal.fire({
                position:"top-end",
                icon: "warning",
                title: error,
                showConfirmButton:false,
                timer: 3000
              })
            }
          } else {
            let error = "";
            if (this.validateRfcExtBool == false) {
                error = "Error al registrar rfc";
            }
            if (this.validateIdTaxBool == false) {
                error = "Error al registrar idTax";
            }
            Swal.fire({
              position:"top-end",
              icon: "warning",
              title: error,
              showConfirmButton:false,
              timer: 3000
            })
          }
        }
      } else {
        if (this.vClasificacionClient == "") {
          Swal.fire({
            position:"top-end",
            icon: "warning",
            title: "seleccione cliente nacional o extranjero",
            showConfirmButton:false,
            timer: 3000
          })
        }

        if (this.vSubClasificacionClient == "") {
          Swal.fire({
            position:"top-end",
            icon: "warning",
            title: "seleccione persona física o moral",
            showConfirmButton:false,
            timer: 3000
          })
        }
      }
    }

    validaClientMySQL(rfc_generico:any,rfc:any,id_tax:any,nombre:any){
      this._client.verificaExistsAllCliente(this.vClasificacionClient,this.vSubClasificacionClient,rfc_generico,rfc,id_tax,nombre).subscribe(
        response => {
          let translate_response = this.translate.instant(response.message);
          if (response.status == "success") {
            Swal.fire({
              position:"center",
              icon: "success",
              title: translate_response,
              showConfirmButton:false,
              timer: 3000
            });
            this.validateFoundClient = true;
            this.clientModelo.name_client = nombre;
            this.clientModelo.rfc_back = rfc;
            this.clientModelo.id_tax_back = id_tax;
            this.clientModelo.name_client_back = nombre;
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
          //console.log(error);
        }
      )
    }

    decideEditarDataCliente(){
      this.decisionEditNombre = this.decisionEditNombre == false ? true : false;
    }

    validaNewNombreClient(valor:any){
      if (valor.value != "" && valor.value.length >= 4 && this.validator.strFilter(valor.value) == true && valor.value != this.clientModelo.name_client) {
        this.validator.correctoInput(valor,"Nombre completo / razón social del cliente");
        this.clientModelo.name_client_back = valor.value;
      } else {
        this.validator.errorInput(valor,"Ingresa nombre completo / razón social del cliente");
        this.clientModelo.name_client_back = "";
      }
    }

    validaNewRfcClient(event:any){
      if (this.vSubClasificacionClient == "clientFisica") {
        if (event.value != "" && this.validator.filtroRfcPersFisica(event.value) == true && event.value.length == 13) {
          this.validator.correctoInput(event,"Escriba su rfc con Homoclave");
          this.clientModelo.rfc_back = event.value;
        } else {
          this.validator.errorInput(event,"Rfc incorrecto (13 caracteres Ej. ABCD000000XXX)");
          this.clientModelo.rfc_back = "";
        }
      }
      if (this.vSubClasificacionClient == "clientMoral") {
        if (event.value != "" && this.validator.filtroRfcPersMoral(event.value) == true && event.value.length == 12) {
          this.validator.correctoInput(event,"Escriba su rfc con Homoclave");
          this.clientModelo.rfc_back = event.value;
        }
        else{
          this.validator.errorInput(event,"Rfc incorrecto (12 caracteres Ej. ABC000000XXX)");
          this.clientModelo.rfc_back = "";
        }
      }
    }

    validaNewTaxIdClient(event:any){
      if (event.value != "" && event.value.length >= 9 && event.value.length <= 40 && this.validator.strFilEmp(event.value) == true) {
        this.validator.correctoInput(event,"Escriba Tax ID del cliente");
        this.validateIdTaxBool = true;
        this.clientModelo.id_tax_back = event.value;
      } else {
        this.validator.errorInput(event,"Tax ID del cliente no es correcto");
        this.validateIdTaxBool = false;
        this.clientModelo.id_tax_back = "";
      }
    }

    guardaNew_DataCliente(){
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
          this._client.verificaExistsAllCliente(this.vClasificacionClient,this.vSubClasificacionClient,this.clientModelo.rfc_generico,this.clientModelo.rfc_back,this.clientModelo.id_tax_back,this.clientModelo.name_client_back).subscribe(
            response => {
              let translate_response = this.translate.instant(response.message);
              if (response.status == "success") {
                Swal.fire({
                  position:"center",
                  icon: "success",
                  title: translate_response,
                  showConfirmButton:false,
                  timer: 3000
                });
                this.clientModelo.name_client = this.clientModelo.name_client_back;
                this.clientModelo.rfc = this.clientModelo.rfc_back;
                this.clientModelo.id_tax = this.clientModelo.id_tax_back;
                this.decisionEditNombre = false;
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
              //console.log(error);
            }
          )

        }
      })
      
    }
    
    comeBackPrincipalMenu(){
      this.clientModelo.tipoClient = "";
      this.clientModelo.subtipoClient = "";
      this.clientModelo.rfc_generico = "";
      this.clientModelo.rfc = "";
      this.clientModelo.id_tax = "";
      this.clientModelo.name_client = "";
      this.clientModelo.cuenta_contable = "";
      this.validateFoundClient = false;
      this.vClasificacionClient = "";
      this.vSubClasificacionClient = "";
      this.rfcGenericoPF = "xaxx010101000";
      this.rfcGenericoPM = "xax010101000";
      this.rfcGenericoExt = "xexx010101000";
      this.validateRfcExtBool = true;
      this.validateIdTaxBool = true;
      this.validatePersonales = false;
      this.validateUbicacion = false;
      this.comercial_nombre = "";
      this.curp = "";
      this.sitio_web = "";
      this.paistoken = "";
      this.tknRegimenFiscal = "";
      this.cod_postal = "";
      //dipomex
      this.dipomex_cod_postal_estado = "---";
      this.dipomex_cod_postal_municipio = "---";
      this.dipomex_cod_postal_cp = "---";
      this.dipomex_cod_postal_colonias = [];
      this.dipomex_cod_postal_colonia_vinculada = "";
      this.new_cod_postal_estado_name = "---";
      this.new_cod_postal_estado_abrev = "---";
      this.new_cod_postal_municipio = "---";
      this.new_cod_postal_cp = "---";
      this.new_cod_postal_colonia_vinculada = "";
      this.validaCPNew = false;
      this.listnewdireccionNac = [];
    }

  //personales
    keyupComercialName(event:any){
      if (event.value != "" && this.validator.strFilEmp(event.value) == true) {
        this.comercial_nombre = event.value;
        this.validator.correctoInputRow(event);
      } else {
        this.comercial_nombre = "";
        this.validator.errorInputRow(event);
      }
      this.validateAllPersonales();
    }

    keyupCurp(event:any){ //txt_curp
      if (this.vClasificacionClient == "nacional") {
        if (event.value != "" && /^[a-zA-Z0-9]+$/.test(event.value) && event.value.length == 18) {
          this.curp = event.value;
          this.validator.correctoInputRow(event);
        } else {
          this.curp = "";
          this.validator.errorInputRow(event);
        }
      } else {
        if (event.value === "" && /^[a-zA-Z0-9]+$/.test(event.value) && event.value.length >= 40) {
          this.curp = event.value;
          this.validator.correctoInputRow(event);
        } else {
          this.curp = "";
          this.validator.errorInputRow(event);
        }
      }
      this.validateAllPersonales();
    }

    changePais(event:any){
      console.log(event.value);
      if(event.value != "" && this.validator.filtroAlfaNumerico(event.value)){
        for (let i = 0; i < this.arraYpais.length; i++) {
          const row = this.arraYpais[i];
          if (row['pais'] == event.value) {
            this.validator.correctoInputRow(event);
            console.log(row["token_pais"]);
            this.paistoken = row['token_pais'];
            this.validateAllPersonales();
            return;
          } else {
            this.validator.errorInputRow(event);
            this.paistoken = '';
            this.validateAllPersonales();
          }
        }
      } else {
        this.validator.errorInputRow(event);
        this.paistoken = '';
      }
      this.validateAllPersonales();
    }

    verSelected(){
      console.log(this.selectedCountry)
    }

    changeSitioWeb(event:any){
      if (event.value != "" && this.validator.filtroUrl("https://"+event.value) == true) {
        this.sitio_web = event.value;
        this.validator.correctoInputRow(event);
      } else {
        this.sitio_web = "";
        this.validator.errorInputRow(event);
      }
      this.validateAllPersonales();
    }

    changeRegimenFiscal(event:any){
      if (event.value != "") {
        for (let i = 0; i < this.AllRegFisArray.length; i++) {
          const row = this.AllRegFisArray[i];
          if (row["token_regimen_fiscal"] == event.value) {
            this.validator.correctoSelectBrowser(event);
            this.tknRegimenFiscal = row["token_regimen_fiscal"];
          }
        }
      } else {
        this.validator.errorSelectBrowser(event);
      }
      this.validateAllPersonales();
    }

    keyupValidateCuentaContableClient(event:any){
      const validacion = event.value != "" && this.validator.filtroAlfaNumerico(event.value);
      this.clientModelo.cuenta_contable = validacion ? event.value : "";
      validacion ? this.validator.correctoInputRow(event) : this.validator.errorInputRow(event);
      this.validateAllPersonales();
    }

    validateAllPersonales(){
      var txtComercial_name:any = document.getElementById("txtComercial_name");
      var txt_curp:any = document.getElementById("txt_curp");
      var sel_pais:any = document.getElementById("sel_pais");
      var txt_sitio_web:any = document.getElementById("txt_sitio_web");
      var selRegimenFiscal:any = document.getElementById("selRegimenFiscal");
      var txtCuentaContable:any = document.getElementById("cuentaContableClient");

      if (this.tknRegimenFiscal != "") {
        if (this.clientModelo.subtipoClient == "clientFisica") {
          if (this.curp == "" && this.comercial_nombre == "" && this.sitio_web == "") {
            if (this.vClasificacionClient == "extranjero") {
              if (this.paistoken != "") {
                this.validatePersonales = true;
              } else {
                this.validatePersonales = false;
                this.validator.errorSelectBrowser(sel_pais);
              }
            } else {
              this.validatePersonales = true;
            }
          } else {
            if (this.curp != "") {
              if (this.curp != "" && (/^[a-zA-Z0-9]+$/.test(this.curp)) && this.curp.length == 18) {
                if (this.vClasificacionClient == "extranjero") {
                  if (this.paistoken != "") {
                    this.validatePersonales = true;
                  } else {
                    this.validatePersonales = false;
                    this.validator.errorSelectBrowser(sel_pais);
                  }
                } else {
                  this.validatePersonales = true;
                }
              } else {
                this.validator.errorInputRow(txt_curp);
              }
            } else {
              if (this.vClasificacionClient == "extranjero") {
                if (this.paistoken != "") {
                  this.validatePersonales = true;
                } else {
                  this.validatePersonales = false;
                  this.validator.errorSelectBrowser(sel_pais);
                }
              } else {
                this.validatePersonales = true;
              }
            }

            if (this.comercial_nombre != "") {
              if (this.comercial_nombre != "" && this.validator.strFilEmp(this.comercial_nombre) == true) {
                if (this.vClasificacionClient == "extranjero") {
                  if (this.paistoken != "") {
                    this.validatePersonales = true;
                  } else {
                    this.validatePersonales = false;
                    this.validator.errorSelectBrowser(sel_pais);
                  }
                } else {
                  this.validatePersonales = true;
                }

              } else {
                this.validator.errorInputRow(txtComercial_name);
              }
            } else {
              if (this.vClasificacionClient == "extranjero") {
                if (this.paistoken != "") {
                  this.validatePersonales = true;
                } else {
                  this.validatePersonales = false;
                  this.validator.errorSelectBrowser(sel_pais);
                }
              } else {
                this.validatePersonales = true;
              }
            }

            if (this.sitio_web != "") {
              if (this.sitio_web != "" && this.validator.filtroUrl("https://"+this.sitio_web) == true) {
                if (this.vClasificacionClient == "extranjero") {
                  if (this.paistoken != "") {
                    this.validatePersonales = true;
                  } else {
                    this.validatePersonales = false;
                    this.validator.errorSelectBrowser(sel_pais);
                  }
                } else {
                  this.validatePersonales = true;
                }

              } else {
                this.validator.errorInput(txt_sitio_web,"Sitio web invalido");
              }
            } else {
              if (this.vClasificacionClient == "extranjero") {
                if (this.paistoken != "") {
                  this.validatePersonales = true;
                } else {
                  this.validatePersonales = false;
                  this.validator.errorSelectBrowser(sel_pais);
                }
              } else {
                this.validatePersonales = true;
              }
            }
          }
        } else if (this.clientModelo.subtipoClient == "clientMoral"){
          if (this.vClasificacionClient == "nacional") {
            if (this.comercial_nombre == "" && this.sitio_web == "") {
              this.validatePersonales = true;
            } else {
              if (this.comercial_nombre != "") {
                if (this.comercial_nombre != "" && this.validator.strFilEmp(this.comercial_nombre) == true) {
                  this.validatePersonales = true;
                } else {
                  this.validatePersonales = false;
                  this.validator.errorInputRow(txtComercial_name);
                }
              } else {
                this.validatePersonales = true;
              }

              if (this.sitio_web != "") {
                if (this.sitio_web != "" && this.validator.filtroUrl("https://"+this.sitio_web) == true) {
                  this.validatePersonales = true;
                } else {
                  this.validatePersonales = false;
                  this.validator.errorInputRow(txt_sitio_web);
                }
              } else {
                this.validatePersonales = true;
              }
            }
          }

          if (this.vClasificacionClient == "extranjero") {
            if (this.comercial_nombre == "" && this.sitio_web == "") {
              if (this.paistoken == "") {
                this.validatePersonales = false;
              } else {
                this.validatePersonales = true;
              }  
            } else {
              if (this.comercial_nombre != "") {
                if (this.comercial_nombre != "" && this.validator.strFilEmp(this.comercial_nombre) == true) {
                  this.validatePersonales = true;
                } else {
                  this.validatePersonales = false;
                  this.validator.errorInputRow(txtComercial_name);
                }
              } else {
                this.validatePersonales = true;
              }

              if (this.sitio_web != "") {
                if (this.sitio_web != "" && this.validator.filtroUrl("https://"+this.sitio_web) == true) {
                  this.validatePersonales = true;
                } else {
                  this.validatePersonales = false;
                  this.validator.errorInputRow(txt_sitio_web);
                }
              } else {
                this.validatePersonales = true;
              }

              if (this.vClasificacionClient == "extranjero") {
                if (this.paistoken != "") {
                  this.validatePersonales = true;
                } else {
                  this.validatePersonales = false;
                  this.validator.errorSelectRow(sel_pais);
                }
              } else {
                this.validatePersonales = true;
              }
            }
          }
        }
      } else {
        this.validatePersonales = false;
        this.validator.errorSelectBrowser(selRegimenFiscal);
      }
      console.log(this.validatePersonales);
      this.activaFunctionRegistro();
    }

  //contacto
    decideocupaContacto(event:any){
      if (event.checked == true) {
        $("#decideinfocontacto").removeClass("noneView");
        this.decideinfocontacto = true;
        //
      } else {
        $("#decideinfocontacto").addClass("noneView");
        this.decideinfocontacto = false;
      }
      this.activaFunctionRegistro();
    }

    keyupPersContPaterno(event:any){
      if (event.value != "" && this.validator.strFilter(event.value) == true && event.value.length >= 4) {
        this.validator.correctoInputRow(event);
      } else {
        this.validator.errorInputRow(event);
      }
      this.enableBtnContacto();
    }

    keyupPersContMaterno(event:any){
      if (event.value != "" && this.validator.strFilter(event.value) == true && event.value.length >= 4) {
        this.validator.correctoInputRow(event);
      } else {
        this.validator.errorInputRow(event);
      }
      this.enableBtnContacto();
    }

    keyupPersContNombres(event:any){
      if (event.value != "" && this.validator.strFilter(event.value) == true && event.value.length >= 3) {
        this.validator.correctoInputRow(event);
      } else {
        this.validator.errorInputRow(event);
      }
      this.enableBtnContacto();
    }

    keyupPersContArea(event:any){
      if (event.value != '' && this.validator.strFilEmp(event.value) == true) {
        this.validator.correctoInputRow(event);
      } else {
        this.validator.errorInputRow(event);
      }
      this.enableBtnContacto();
    }

    keyupPersContCargo(event:any){
      if (event.value != '' && this.validator.strFilEmp(event.value) == true) {
        this.validator.correctoInputRow(event);
      } else {
        this.validator.errorInputRow(event);
      }
      this.enableBtnContacto();
    }

    keyupPersContEmail(event:any){
      if (event.value != '' && this.validator.filtroCorreo(event.value) == true) {
        this.txtMailPersonalClient_reg = event.value;
        this.validator.correctoInputRow(event);
      } else {
        this.validator.errorInputRow(event);
      }
    }

    addMailContacto() {
      var contPersEmail:any = document.getElementById("contPersClientEmail");
      if (this.txtMailPersonalClient_reg != '' && this.validator.filtroCorreo(this.txtMailPersonalClient_reg) == true) {
        this.contPersMailList.push(this.txtMailPersonalClient_reg);
        console.log(this.contPersMailList);
        this.txtMailPersonalClient_reg = '';
        this.validator.limpiaInputRow(contPersEmail);
        this.validaMailTelContacto();
      } else {
        this.validator.errorInputRow(contPersEmail);
        this.validaMailTelContacto();
      }
      this.enableBtnContacto();
    }

    deleteMailContacto(position:any) {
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
          this.contPersMailList.splice(position,1);
          if (this.contPersMailList.length == 0) {
            this.validaMailTelContacto();
          }
        }
      });
      this.enableBtnContacto();
    }

    telefonoTipoCont_regChange(event:any){
      this.txtEtiquetaPersonal = event.value != '' && this.validator.filtroAlfaNumerico(event.value) ? event.value : "";
      this.enableBtnContacto();
    }

    probarTextPhone(){
      if (this.phoneForm.valid) {
        const phoneNumber = this.phoneForm.get('phone')?.value;
        console.log('Número de teléfono registrado:',phoneNumber);
      }
    }

    telefonoKeyupNumeroCont_reg(event:any){
      if (event.value != "" && event.value.length >= 5 && this.validator.filtroPhone(event.value) == true && this.phoneForm.valid) {
        const phoneNumber = this.phoneForm.get('phone')?.value;
        this.validator.correctoInputRow(event);
        this.txtPhonePersonalAll = phoneNumber;
        console.log(this.txtPhonePersonalAll);
      } else {
        this.txtPhonePersonalAll = "";
        this.validator.errorInputRow(event);
      }
      this.enableBtnContacto();
    }

    telefonoKeyupExtension_reg(event:any){
      if (event.value != "" && event.value.length >= 1 && this.validator.filtroNum(event.value) == true) {
        this.validator.correctoInputRow(event);
        this.txtPhoneExtPersonal = event.value;
      } else {
        this.txtPhoneExtPersonal = "";
        this.validator.errorInputRow(event);
      }
      this.enableBtnContacto();
    }

    addPhoneContacto() {
      var etiquetaCont_regClient:any = document.getElementById("etiquetaCont_regClient");
      var txtTelefonoCont_reg:any = document.getElementById("txtTelefonoCont_regClient");
      var txtExtension_reg:any = document.getElementById("txtExtension_regClient");

      if ((this.txtEtiquetaPersonal != '' && this.validator.strFilter(this.txtEtiquetaPersonal) == true) && this.txtPhonePersonalAll != '') {
        this.validaMailTelContacto();
        if ((this.txtPhoneExtPersonal == '') || (this.txtPhoneExtPersonal != '' && this.txtPhoneExtPersonal.length >= 1 && this.validator.filtroNum(this.txtPhoneExtPersonal) == true)) {
          this.contPersTelefonoList.push({
            "etiqueta":this.txtEtiquetaPersonal,
            "telefono_complete":this.txtPhonePersonalAll,
            "extension":this.txtPhoneExtPersonal,
          });
          this.txtEtiquetaPersonal = '';
          this.txtPhonePersonalAll = '';
          this.txtPhoneExtPersonal = '';
          this.validator.limpiaSelect(etiquetaCont_regClient);
          this.validator.limpiaInputRow(txtTelefonoCont_reg);
          this.validator.limpiaInputRow(txtExtension_reg);
        } else {
          this.validator.errorInputRow(txtExtension_reg);
        }
        console.log(this.contPersTelefonoList);
      } else {
        this.validaMailTelContacto();
        //M.toast({html: "Complete los campos vacios", classes: 'rounded'});
        if(this.txtEtiquetaPersonal == '' || this.validator.strFilter(this.txtEtiquetaPersonal) == false){
          this.validator.errorInputRow(etiquetaCont_regClient);
        }
        if(this.txtPhonePersonalAll == ''){
          this.validator.errorInputRow(txtTelefonoCont_reg);
        }
      }
      this.enableBtnContacto();
    }

    deletePhoneContacto(position:any) {
      Swal.fire({
        title: this.translate.instant("swal_attenc"),
        text: this.translate.instant("swal_delete"),
        icon: 'warning',
        confirmButtonColor: '#388E3C',
        confirmButtonText: this.translate.instant("swal_yes_insert"),
        showCancelButton: true,
        cancelButtonColor: '#D32F2F',
        cancelButtonText: this.translate.instant("swal_cancel"),
      }).then((result) => {
        if (result.isConfirmed) {
          this.contPersTelefonoList.splice(position,1);
          if (this.contPersTelefonoList.length == 0) {
            this.validaMailTelContacto();
          }
        }
      });
      this.enableBtnContacto();
    }

    enableBtnContacto() {
      var contPersPaterno:any = document.getElementById("contPersClientPaterno");
      var contPersMaterno:any = document.getElementById("contPersClientMaterno");
      var contPersNombres:any = document.getElementById("contPersClientNombres");
      var contPersArea:any = document.getElementById("contPersClientArea");
      var contPersCargo:any = document.getElementById("contPersClientCargo");

      if ((contPersPaterno.value != '' && this.validator.strFilter(contPersPaterno.value) == true && contPersPaterno.value.length >= 4) &&
        (contPersMaterno.value != '' && this.validator.strFilter(contPersMaterno.value) == true && contPersMaterno.value.length >= 4) &&
        (contPersNombres.value != '' && this.validator.strFilter(contPersNombres.value) == true && contPersNombres.value.length >= 3) &&
        (contPersArea.value != '' && this.validator.strFilter(contPersArea.value) == true && contPersArea.value.length >= 5) &&
        (contPersCargo.value != '' && this.validator.strFilter(contPersCargo.value) == true && contPersCargo.value.length >= 5) &&
        (this.contPersMailList.length > 0 || this.contPersTelefonoList.length > 0)) {
          this.validaMailTelContacto();
        $("#addInfoContactoP").removeAttr("disabled");
      } else {
        if(contPersPaterno.value == '' || this.validator.strFilter(contPersPaterno.value) == false || contPersPaterno.value.length < 4){
          this.validator.errorInputRow(contPersPaterno);
        }
        if(contPersMaterno.value == '' || this.validator.strFilter(contPersMaterno.value) == false || contPersMaterno.value.length < 4){
          this.validator.errorInputRow(contPersMaterno);
        }
        if(contPersNombres.value == '' || this.validator.strFilter(contPersNombres.value) == false || contPersNombres.value.length < 3){
          this.validator.errorInputRow(contPersNombres);
        }
        if(contPersArea.value == '' || this.validator.strFilter(contPersArea.value) == false || contPersArea.value.length < 5){
          this.validator.errorInputRow(contPersArea);
        }
        if(contPersCargo.value == '' || this.validator.strFilter(contPersCargo.value) == false || contPersCargo.value.length < 5){
          this.validator.errorInputRow(contPersCargo);
        }
        if(this.contPersMailList.length == 0 || this.contPersTelefonoList.length == 0){
          this.validaMailTelContacto();
        }
      }
    }

    validaMailTelContacto(){
      if (this.contPersMailList.length > 0 && this.contPersTelefonoList.length > 0) {
        $("#btnModalPersMailTelMain").removeClass("btnError");
      } else {
        $("#btnModalPersMailTelMain").addClass("btnError");
      }
    }

    clickfunctionaddInfoContacto() {
      var contPersPaterno:any = document.getElementById("contPersClientPaterno");
      var contPersMaterno:any = document.getElementById("contPersClientMaterno");
      var contPersNombres:any = document.getElementById("contPersClientNombres");
      var contPersArea:any = document.getElementById("contPersClientArea");
      var contPersCargo:any = document.getElementById("contPersClientCargo");
      Swal.fire({
        title: this.translate.instant("swal_attenc"),
        text: "¿Desea agregar este personal de contacto?",
        icon: 'warning',
        confirmButtonColor: '#388E3C',
        confirmButtonText: this.translate.instant("swal_yes_insert"),
        showCancelButton: true,
        cancelButtonColor: '#D32F2F',
        cancelButtonText: this.translate.instant("swal_cancel"),
      }).then((result) => {
        if (result.isConfirmed) {
          if ((contPersPaterno.value != '' && this.validator.strFilter(contPersPaterno.value) == true && contPersPaterno.value.length >= 4) &&
            (contPersMaterno.value != '' && this.validator.strFilter(contPersMaterno.value) == true && contPersMaterno.value.length >= 4) &&
            (contPersNombres.value != '' && this.validator.strFilter(contPersNombres.value) == true && contPersNombres.value.length >= 3) &&
            (contPersArea.value != '' && this.validator.strFilter(contPersArea.value) == true && contPersArea.value.length >= 5) &&
            (contPersCargo.value != '' && this.validator.strFilter(contPersCargo.value) == true && contPersCargo.value.length >= 5) &&
            (this.contPersMailList.length != 0 || this.contPersTelefonoList.length != 0)) {
            this.llenaTabCont();
            this.activaFunctionRegistro();
          } else {
            Swal.fire({
              position:'top-end',
              icon: 'warning',
              title: 'complete los campos vacios',
              showConfirmButton:false,
              timer: 3000
            })
            if(contPersPaterno.value == '' || this.validator.strFilter(contPersPaterno.value) == false || contPersPaterno.value.length < 4){
              this.validator.errorInputRow(contPersPaterno);
            }
            if(contPersMaterno.value == '' || this.validator.strFilter(contPersMaterno.value) == false || contPersMaterno.value.length < 4){
              this.validator.errorInputRow(contPersMaterno);
            }
            if(contPersNombres.value == '' || this.validator.strFilter(contPersNombres.value) == false || contPersNombres.value.length < 3){
              this.validator.errorInputRow(contPersNombres);
            }
            if(contPersArea.value == '' || this.validator.strFilter(contPersArea.value) == false || contPersArea.value.length < 5){
              this.validator.errorInputRow(contPersArea);
            }
            if(contPersCargo.value == '' || this.validator.strFilter(contPersCargo.value) == false || contPersCargo.value.length < 5){
              this.validator.errorInputRow(contPersCargo);
            }
            if(this.contPersMailList.length == 0 || this.contPersTelefonoList.length == 0){
              $("#btnTelModalPersMailMain").addClass("btnError");
            }
          }
        }
      })
    }

    llenaTabCont(){
      //let arrayInternoPrvConatacto = [];
      var contPersPaterno:any = document.getElementById("contPersClientPaterno");
      var contPersMaterno:any = document.getElementById("contPersClientMaterno");
      var contPersNombres:any = document.getElementById("contPersClientNombres");
      var contPersArea:any = document.getElementById("contPersClientArea");
      var contPersCargo:any = document.getElementById("contPersClientCargo");
      
      this.listaContactoPersonal.push({
        "num_lista":this.listaContactoPersonal.length + 1,
        "paterno":contPersPaterno.value,
        "materno":contPersMaterno.value,
        "nombre":contPersNombres.value,
        "area":contPersArea.value,
        "cargo":contPersCargo.value,
        "emails":this.contPersMailList,
        "telefonos":this.contPersTelefonoList,
      });
      this.validator.limpiaInputRow(contPersPaterno);
      this.validator.limpiaInputRow(contPersMaterno);
      this.validator.limpiaInputRow(contPersNombres);
      this.validator.limpiaInputRow(contPersArea);
      this.validator.limpiaInputRow(contPersCargo);
      this.contPersMailList = [];
      this.contPersTelefonoList = [];
      //
      console.log(this.listaContactoPersonal);
      this.activaFunctionRegistro();
    }

    clickfunctiondeleteRegCont(num_lista:any){
      Swal.fire({
        title: this.translate.instant("swal_attenc"),
        text: this.translate.instant("swal_delete"),
        icon: 'warning',
        confirmButtonColor: '#388E3C',
        confirmButtonText: this.translate.instant("swal_yes_insert"),
        showCancelButton: true,
        cancelButtonColor: '#D32F2F',
        cancelButtonText: this.translate.instant("swal_cancel"),
      }).then((result) => {
        if (result.isConfirmed) {
          this.listaContactoPersonal.splice(num_lista-1,1);
        }
        this.activaFunctionRegistro();
      });
    }

  //informacion fiscal
    decide_docs_fiscales(event:any){
      if (event.checked == true) {
        this.tiene_docs_fiscales = true;
        $("#decidedocs_fiscales").removeClass("noneView");
      } else {
        this.tiene_docs_fiscales = false;
        $("#decidedocs_fiscales").addClass("noneView");
      }
      this.activaFunctionRegistro();
    }

    cargaDocssitfiscal(e:any){
      var local = this;
      for (let i = 0; i < e.target.files.length; i++) {
        const document = e.target.files[i];
        let reader = new FileReader();
        reader.readAsDataURL(document);
        if (document.size <= 2000000 && this.validator.filtroTipoArchivo(document.type) == true) {
          this.typoSituacionFiscal = document.type;
          this.validator.correctoTR("#trDocSitFiscal");
          this.docSituacionFiscal = document;
          //
          reader.onload = function(this){
            //let imgPerfil = '<img class="responsive-img" style="width: 100%!important; height: 100%!important;border-radius: 8px;position: relative;z-index: 0;" src="'+reader.result+'">';
            //let imgPerfil = '<iframe id="framedocSituacionFiscal" style="width: 100%!important; height: 100%!important;border-radius: 8px;position: relative;z-index: 0;" src="'+reader.result+'" frameborder="0"></iframe>';
            local.regresaHtmlSitfiscal(reader.result);
          }
        } else {
          this.validator.errorTR("#trDocSitFiscal");
          this.typoSituacionFiscal = "";
          this.htmlSituacionFiscal = "";
          if (e.target.files[0].size > 2000000) {
            //M.toast({html: "Este documento excede el tamaño permitido (2MB)", classes: 'rounded'});
          }
          if (this.validator.filtroTipoArchivo(document.type) == false) {
            //M.toast({html: "Formato de documento es incorrecto, debe ser Pdf ó imagenes tipo jpg o png", classes: 'rounded'});
          }
        }
        console.log(this.typoSituacionFiscal);
      }
      this.activaFunctionRegistro();
    }

    regresaHtmlSitfiscal(text_document:any){
      this.htmlSituacionFiscal = this.sanitizer.bypassSecurityTrustResourceUrl(text_document);
    }

    deleteDocSitfiscal(){
      var file_situacion_fiscal = document.getElementById("file_situacion_fiscal");
      this.htmlSituacionFiscal = "";
      this.docSituacionFiscal = "";
      this.validator.limpiaTR("#trDocSitFiscal");
      this.validator.limpiaInputRow(file_situacion_fiscal);
    }

    clickEscannersitfiscal(){//readerSitFiscalClient
      var cameraId:any = '';
      Html5Qrcode.getCameras().then(devices => {
        if (devices && devices.length) {
          cameraId = devices[0].id;
          //console.log(cameraId);
        }
      }).catch(err => {
        // handle err
      });
      let config:any = {fps:10,qrbox: { width: 250, height: 250 }};
      let codeQrstfiscal:any = new Html5QrcodeScanner("readerSitFiscalClient",config,false);
      codeQrstfiscal.render(this.scanYesSitFiscal,this.onScanError);
    }

    scanYesSitFiscal(decodedText:any, decodedResult:any) {
      //console.log(`Scan result: ${decodedText}`, decodedResult);
      global.imagenUrlClFrvQrFiscal = decodedText;
      this.activaFunctionRegistro();
      //console.log(global.imagenUrlClFrvQrFiscal)
      $("#divImgClassSitfiscalClient").removeClass("btnError");
      let imgPerfil = '<iframe id="frameimagenAltaPdfFiscal" style="width: 100%!important; height: 100%!important;border-radius: 8px;position: relative;z-index: 0;" src="'+decodedText+'" frameborder="0"></iframe>';
      $("#divImgClassSitfiscalClient").html(imgPerfil);
      Swal.fire({
        position:'center',
        icon: 'success',
        title: 'escaneo completado',
        showConfirmButton:false,
        timer: 3000
      })
    }

    onScanError(errorMessage:any) {console.log(`Code scan error = ${errorMessage}`);}

    cargaDocsContratos(e:any){
      var local = this;
      for (let i = 0; i < e.target.files.length; i++) {
        const document = e.target.files[i];
        let reader = new FileReader();
        reader.readAsDataURL(document);
        if (document.size <= 2000000 && this.validator.filtroTipoArchivo(document.type) == true) {
          this.typoContratos = document.type;
          this.validator.correctoTR("#trDocContratos");
          this.docContratos = document
          reader.onload =  function(){
            //let imgPerfil = '<img class="responsive-img" style="width: 100%!important; height: 100%!important;border-radius: 8px;position: relative;z-index: 0;" src="'+reader.result+'">';
            //let imgPerfil = '<iframe id="frameimagenAltaCumplimientoObFiscalClient" style="width: 100%!important; height: 100%!important;border-radius: 8px;position: relative;z-index: 0;" src="'+reader.result+'" frameborder="0"></iframe>';
            local.regresaHtmlContratos(reader.result);
          };
        } else {
          this.validator.errorTR("#trDocContratos");
          this.htmlContratos = "";
          if (document.size > 2000000) {
            //M.toast({html: "Este documento excede el tamaño permitido (2MB)", classes: 'rounded'});
          }
          if (document.type != 'image/jpeg' && document.type != 'image/jpg' && document.type != 'image/png') {
            //M.toast({html: "Formato de documento es incorrecto, debe ser Pdf ó imagenes tipo jpg o png", classes: 'rounded'});
          }
        }
      }
      this.activaFunctionRegistro();
    }

    regresaHtmlContratos(text_document:any){
      this.htmlContratos = this.sanitizer.bypassSecurityTrustResourceUrl(text_document);
    }

    deleteDocContratos(){
      var file_contratos = document.getElementById("file_contratos");
      this.htmlContratos = "";
      this.docContratos = "";
      this.validator.limpiaTR("#trDocContratos");
      this.validator.limpiaInputRow(file_contratos);
    }

    clickEscannercontratos(){//readerSitFiscalClient
      var cameraId:any = '';
      Html5Qrcode.getCameras().then(devices => {
        if (devices && devices.length) {
          cameraId = devices[0].id;
          //console.log(cameraId);
        }
      }).catch(err => {
        // handle err
      });
      let config:any = {fps:10,qrbox: { width: 250, height: 250 }};
      let codeQrstfiscal:any = new Html5QrcodeScanner("readerContratosClient",config,false);
      codeQrstfiscal.render(this.scanYesCumplimiento,this.onScanErrorCumplim);
    }

    scanYesContratos(decodedText:any, decodedResult:any) {
      //console.log(`Scan result: ${decodedText}`, decodedResult);
      global.imagenUrlClFrvQrContratos = decodedText;
      $("#divImgClassContratosClient").removeClass("btnError");
      let imgPerfil = '<iframe id="frameimagenAltaContratosClient" style="width: 100%!important; height: 100%!important;border-radius: 8px;position: relative;z-index: 0;" src="'+decodedText+'" frameborder="0"></iframe>';
      $("#divImgClassContratosClient").html(imgPerfil);
      Swal.fire({
        position:'center',
        icon: 'success',
        title: 'escaneo completado',
        showConfirmButton:false,
        timer: 3000
      })
    }

    onScanErrorContratos(errorMessage:any) {console.log(`Code scan error = ${errorMessage}`);}


    public dropped(files: NgxFileDropEntry[]) {
      this.files = files;
      for (let i = 0; i < files.length; i++) {
        const droppedFile = files[i]
        // Is it a file?
        if (droppedFile.fileEntry.isFile) {
          const fileEntry = droppedFile.fileEntry as FileSystemFileEntry;
          fileEntry.file((file: File) => {
            console.log(droppedFile.fileEntry, file);
            var typoElement = file.type;
            var nameFile = file.name;
            console.log(typoElement + " " + nameFile)
            if (file.size <= 2000000 && this.validator.filtroTipoArchivo(typoElement) == true) {
              this.files_anexos.push(file);
              console.log(this.validator.devuelveTipoArchivo(typoElement));
            } else {
              let mensajeError = '';
              if (file.size > 2000000) {
                mensajeError = 'El archivo ' + nameFile + ' excede el tamaño permitido (2MB)';
              }
              if (this.validator.filtroTipoArchivo(typoElement) == false) {
                mensajeError = 'El archivo ' + nameFile + ' debe ser en formato pdf, jpg, png o paqueteria office';
              }
              Swal.fire({
                position: 'top-end',
                icon: 'warning',
                title: mensajeError,
                showConfirmButton: false,
                timer: 3000
              })
              this.files_anexos.splice(i, 1);
              this.files.splice(i, 1);
              return;
            }
  
          });
        } else {
          // It was a directory (empty directories are added, otherwise only files)
          const fileEntry = droppedFile.fileEntry as FileSystemDirectoryEntry;
          console.log(droppedFile.relativePath, fileEntry);
        }
      }
    }

    public fileOver(event: any) {
      console.log(event);
    }
  
    public fileLeave(event: any) {
      console.log(event);
    }
  
    deleteAnexos(posicion: any) {
      Swal.fire({
        title: this.translate.instant("swal_attenc"),
        text: "¿Desea eliminar el archivo seleccionado?" + posicion,
        icon: 'question',
        confirmButtonColor: '#388E3C',
        confirmButtonText: this.translate.instant("swal_yes_delete"),
        showCancelButton: true,
        cancelButtonColor: '#D32F2F',
        cancelButtonText: this.translate.instant("swal_cancel"),
      }).then(
        (result) => {
          if (result.isConfirmed) {
            this.files_anexos.splice(posicion, 1);
            this.files.splice(posicion, 1);
            console.log(this.files_anexos.length);
          }
        }
      );
    }

    cargaDocscumplimiento(e:any){
      var local = this;
      for (let i = 0; i < e.target.files.length; i++) {
        const document = e.target.files[i];
        let reader = new FileReader();
        reader.readAsDataURL(document);
        if (document.size <= 2000000 && this.validator.filtroTipoArchivo(document.type) == true) {
          this.typoCumplimientoObFiscales = document.type;
          this.validator.correctoTR("#trDocCumplimientoObFiscales");
          this.docCumplimientoObFiscales = document
          reader.onload =  function(){
            //let imgPerfil = '<img class="responsive-img" style="width: 100%!important; height: 100%!important;border-radius: 8px;position: relative;z-index: 0;" src="'+reader.result+'">';
            //let imgPerfil = '<iframe id="frameimagenAltaCumplimientoObFiscalClient" style="width: 100%!important; height: 100%!important;border-radius: 8px;position: relative;z-index: 0;" src="'+reader.result+'" frameborder="0"></iframe>';
            local.regresaHtmlCumplimientoObFiscales(reader.result);
          };
        } else {
          this.validator.errorTR("#trDocCumplimientoObFiscales");
          this.htmlCumplimientoObFiscales = "";
          if (document.size > 2000000) {
            //M.toast({html: "Este documento excede el tamaño permitido (2MB)", classes: 'rounded'});
          }
          if (document.type != 'image/jpeg' && document.type != 'image/jpg' && document.type != 'image/png') {
            //M.toast({html: "Formato de documento es incorrecto, debe ser Pdf ó imagenes tipo jpg o png", classes: 'rounded'});
          }
        }
      }
      this.activaFunctionRegistro();
    }

    regresaHtmlCumplimientoObFiscales(text_document:any){
      this.htmlCumplimientoObFiscales = this.sanitizer.bypassSecurityTrustResourceUrl(text_document);
    }

    deleteDocCumplimientoObFiscales(){
      var file_cumplimiento_obfisc = document.getElementById("file_cumplimiento_obfisc");
      this.htmlCumplimientoObFiscales = "";
      this.docCumplimientoObFiscales = "";
      this.validator.limpiaTR("#trDocCumplimientoObFiscales");
      this.validator.limpiaInputRow(file_cumplimiento_obfisc);
    }

    clickEscannercumplimiento(){//readerSitFiscalClient
      var cameraId:any = '';
      Html5Qrcode.getCameras().then(devices => {
        if (devices && devices.length) {
          cameraId = devices[0].id;
          //console.log(cameraId);
        }
      }).catch(err => {
        // handle err
      });
      let config:any = {fps:10,qrbox: { width: 250, height: 250 }};
      let codeQrstfiscal:any = new Html5QrcodeScanner("readerOpinionCumplimientoClient",config,false);
      codeQrstfiscal.render(this.scanYesCumplimiento,this.onScanErrorCumplim);
    }

    scanYesCumplimiento(decodedText:any, decodedResult:any) {
      //console.log(`Scan result: ${decodedText}`, decodedResult);
      global.imagenUrlClFrvQrCumplim = decodedText;
      $("#divImgClassCumplimientoObFiscalClient").removeClass("btnError");
      let imgPerfil = '<iframe id="frameimagenAltaCumplimientoObFiscalClient" style="width: 100%!important; height: 100%!important;border-radius: 8px;position: relative;z-index: 0;" src="'+decodedText+'" frameborder="0"></iframe>';
      $("#divImgClassCumplimientoObFiscalClient").html(imgPerfil);
      Swal.fire({
        position:'center',
        icon: 'success',
        title: 'escaneo completado',
        showConfirmButton:false,
        timer: 3000
      })
    }

    onScanErrorCumplim(errorMessage:any) {console.log(`Code scan error = ${errorMessage}`);}

  //credito
    aceptaCreditoClient(event:any){
      if (event.checked == true) {
        this.decideaceptcredito = true;//
        $("#decidecredito").removeClass("noneView");
      } else {
        this.decideaceptcredito = false;
        $("#decidecredito").addClass("noneView");
      }
      //
      this.activaFunctionRegistro();
    }

    listarMonedas(){
      this._monedasServ.getApiMonedasCatalogo().subscribe(
        response => {
          if (response.status == 'success') {
            console.log(response.monedas);
            this.arrayMonedas = response.monedas;
          }
        },
        error => {
          console.log(error);
        }
      );
    }

    monedaChange(event:any){
      console.log(event.value);
      if(event.value != "" && this.validator.filtroAlfaNumerico(event.value)){
        for (let i = 0; i < this.arrayMonedas.length; i++) {
          const money = this.arrayMonedas[i];
          if (money['langEN'] == event.value) {
            this.validator.correctoInputRow(event);
            console.log(money["code"]);
            this.monRegistro_code = money['code'];
            this.monRegistro_decimales = money['decimales'];
            return;
          } else {
            this.validator.errorInputRow(event);
            this.monRegistro_code = '';
            this.monRegistro_decimales = "0";
          }
        }
      } else {
        this.validator.errorInputRow(event);
        this.monRegistro_code = '';
        this.monRegistro_decimales = "0";
      }
      this.activaFunctionRegistro();
    }

    keyupLimiteCredito(event:any){
      if (event.value != "" && this.validator.filtroNum(event.value) == true) {
        this.validator.correctoInputRow(event);
        this.limite_credito = numeral(event.value).format('$0,0.00');
      } else {
        this.validator.errorInputRow(event);
        this.limite_credito = numeral("0.00").format('$0,0.00');
      }
      this.activaFunctionRegistro();
    }

    keypressLimiteCredito(event:any){
      var clave = String.fromCharCode(!event.charCode ? event.which :event.charCode);
      if (!(/^[0-9$.,]+$/.test(clave))) {
        this.validator.deten(event);
      }
    }

    keyupDiasPagoCredito(event:any){
      if (event.value != '' && this.validator.filtroNum(event.value) == true) {
        this.validator.correctoInputRow(event);
        this.dias_pago_credito = event.value;
      } else {
        this.validator.errorInputRow(event);
        this.dias_pago_credito = 0;
      }
      this.activaFunctionRegistro();
    }

    keypressDiasPagoCredito(event:any){
      var clave = String.fromCharCode(!event.charCode ? event.which :event.charCode);
      if (!(/^[0-9$.,]+$/.test(clave))) {
        this.validator.deten(event);
      }
    }

    changeComienzaPagoClient(event:any){
      if (event.value != '' && this.validator.strFilEmp(event.value) == true) {
        this.validator.correctoSelectBrowser(event);
        this.comienzacomputo_credito = event.value;
      } else {
        this.validator.errorSelectBrowser(event);
        this.comienzacomputo_credito = "";
      }
      this.activaFunctionRegistro();
    }

  //forma de pago
    tieneFormaCobroClient(event:any){
      if (event.checked == true) {
        this.decideformapago = true;
        $("#decideformapago").removeClass("noneView");
      } else {
        this.decideformapago = false;
        $("#decideformapago").addClass("noneView");
      }
      //
      this.activaFunctionRegistro();
    }

    listFormaCobro(){
      this._fcobro.getformapago().subscribe((data:InterfPagoForma[]) => {
        this.listaFormasCobro = data;
      })
    }

    changeFormaCobroAltaClient(event:any){
      if (event.value != "" && this.validator.filtroAlfaNumerico(event.value)) {
        for (let i = 0; i < this.listaFormasCobro.length; i++) {
          const row = this.listaFormasCobro[i];
          if (row["forma"] == event.value) {
            this.validator.correctoInputRow(event);
            this.tknFormaCobroClient = row["token_formapago"];
            this.activaFunctionRegistro();
            //
            return;
          } else {
            this.activaFunctionRegistro();
            this.validator.errorInputRow(event);
            this.tknFormaCobroClient = "";
          }
        } 
      } else {
        this.validator.errorInputRow(event);
        this.tknFormaCobroClient = "";
        //M.toast({html: "forma de pago invalida, revisa tu información o comunicate a soporte", classes: 'rounded'});
      }
      this.activaFunctionRegistro();
    }

    cargaDocsEstadoCuenta(e:any){
      var local = this;
      for (let i = 0; i < e.target.files.length; i++) {
        const document = e.target.files[i];
        let reader = new FileReader();
        reader.readAsDataURL(document);
        if (document.size <= 2000000 && this.validator.filtroTipoArchivo(document.type) == true) {
          this.typoEstadoCuenta = document.type;
          this.validator.correctoTR("#trDocEstadoCuenta");
          this.docEstadoCuenta = document;
          
          reader.onload = function(this){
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
        console.log(this.htmlEstadoCuenta);
      }
      this.activaFunctionRegistro();
    }

    regresaHtmlEstadoCuenta(text_document:any){
      this.htmlEstadoCuenta = this.sanitizer.bypassSecurityTrustResourceUrl(text_document);
    }

    deleteDocEstadoCuenta(){
      var file_estado_cuenta = document.getElementById("file_estado_cuenta");
      this.htmlEstadoCuenta = "";
      this.docEstadoCuenta = "";
      this.validator.limpiaTR("#trDocCumplimientoObFiscales");
      this.validator.limpiaInputRow(file_estado_cuenta);
    }

    clickEscannerEstadoCuenta(){//readerSitFiscalClient
      var cameraId:any = '';
      Html5Qrcode.getCameras().then(devices => {
        if (devices && devices.length) {
          cameraId = devices[0].id;
          //console.log(cameraId);
        }
      }).catch(err => {
        // handle err
      });
      let config:any = {fps:10,qrbox: { width: 250, height: 250 }};
      let codeQrstfiscal:any = new Html5QrcodeScanner("readerEstadoCuenta",config,false);
      codeQrstfiscal.render(this.scanYesEstadoCuenta,this.onScanErrorEstadoCuenta);
      this.activaFunctionRegistro();
    }

    scanYesEstadoCuenta(decodedText:any, decodedResult:any) {//console.log(`Scan result: ${decodedText}`, decodedResult);
      global.imagenUrlClFrvQrEstcuenta = decodedText;
      $("#divImgClassEstadoCuenta").removeClass("btnError");
      let imgPerfil = '<iframe id="frameimagenAltaCumplimientoObFiscalClient" style="width: 100%!important; height: 100%!important;border-radius: 8px;position: relative;z-index: 0;" src="'+decodedText+'" frameborder="0"></iframe>';
      $("#divImgClassEstadoCuenta").html(imgPerfil);
      Swal.fire({
        position:'center',
        icon: 'success',
        title: 'escaneo completado',
        showConfirmButton:false,
        timer: 3000
      })
    }

    onScanErrorEstadoCuenta(errorMessage:any) {console.log(`Code scan error = ${errorMessage}`);}


    decideTipoReferenciaPago(event:any,referenciaPago:any){
      $("#txtClabeInt").prop("checked",false);
      $("#txtConvenio").prop("checked",false);
      $("#txtLineaCap").prop("checked",false);

      if (referenciaPago != '' && this.validator.strFilEmp(referenciaPago) == true) {
        if (referenciaPago == "clabeInterbancaria") {
          this.tipoReferenciaPago = 'ci';
        } else if (referenciaPago == "convenio") {
          this.tipoReferenciaPago = 'co';
          this.clabeInterbancariaPago = "000-000-00000000000-0"; 
        } else if (referenciaPago == "lineaCaptura") {
          this.tipoReferenciaPago = 'lc';
          this.clabeInterbancariaPago = "000-000-00000000000-0"; 
        }
        $(event).prop("checked",true);
      } else {
        this.tipoReferenciaPago = "";
        //M.toast({html: "Eerror en elección", classes: 'rounded'});
      }
      this.activaFunctionRegistro();
    }

    keyupClabeIntBanc_banco(event:any){
      if (event.value != '' && this.validator.filtroCuenta(event.value) == true && event.value.length == 3) {
        this.clabeInterbancariaBanco = event.value;
        this.validator.correctoInputRow(event);
      } else {
        this.clabeInterbancariaBanco = "";
        this.validator.errorInputRow(event);
      }
      this.llenaClabeInterbancaria();
      this.activaFunctionRegistro();
    }

    keyupClabeIntBanc_plaza(event:any){
      if (event.value != '' && this.validator.filtroCuenta(event.value) == true && event.value.length == 3) {
        this.clabeInterbancariaPlaza = event.value;
        this.validator.correctoInputRow(event);
      } else {
        this.clabeInterbancariaPlaza = "";
        this.validator.errorInputRow(event);
      }
      this.llenaClabeInterbancaria();
      this.activaFunctionRegistro();
    }

    keyupClabeIntBanc_cuenta(event:any){
      if (event.value != '' && this.validator.filtroCuenta(event.value) == true && event.value.length == 11) {
        this.clabeInterbancariaCuenta = event.value;
        this.validator.correctoInputRow(event);
      } else {
        this.clabeInterbancariaCuenta = "";
        this.validator.errorInputRow(event);
      }
      this.llenaClabeInterbancaria();
      this.activaFunctionRegistro();
    }

    keyupClabeIntBanc_control(event:any){
      if (event.value != '' && this.validator.filtroCuenta(event.value) == true && event.value.length == 1) {
        this.clabeInterbancariaControl = event.value;
        this.validator.correctoInputRow(event);
      } else {
        this.clabeInterbancariaControl = "";
        this.validator.errorInputRow(event);
      }
      this.llenaClabeInterbancaria();
      this.activaFunctionRegistro();
    }

    llenaClabeInterbancaria(){
      if ((this.clabeInterbancariaBanco != '' && this.validator.filtroCuenta(this.clabeInterbancariaBanco) == true && this.clabeInterbancariaBanco.length == 3) &&
        (this.clabeInterbancariaPlaza != '' && this.validator.filtroCuenta(this.clabeInterbancariaPlaza) == true && this.clabeInterbancariaPlaza.length == 3) &&
        (this.clabeInterbancariaCuenta != '' && this.validator.filtroCuenta(this.clabeInterbancariaCuenta) == true && this.clabeInterbancariaCuenta.length == 11) && 
        (this.clabeInterbancariaControl != '' && this.validator.filtroCuenta(this.clabeInterbancariaControl) == true && this.clabeInterbancariaControl.length == 1)) {
        this.clabeInterbancariaPago = this.clabeInterbancariaBanco+'-'+this.clabeInterbancariaPlaza+'-'+this.clabeInterbancariaCuenta+'-'+this.clabeInterbancariaControl;
      } else {
        this.clabeInterbancariaPago = "000-000-00000000000-0"; 
      }
      this.activaFunctionRegistro();
    }

    keypressClabeIntBanc(event:any){
      var clave = String.fromCharCode(!event.charCode ? event.which :event.charCode);
      if (!/^[0-9]*$/.test(clave)) {
        this.validator.deten(event);
      }
    }

  //facturacion
    emitirFactAntesDespues(event:any){
      console.log(event.checked);
      if (event.checked == true) {
        this.receptFactura = true;
      } else {
        this.receptFactura = false;
      }
      //
    }

  entregaDeProdAntesDespues(event:any){
    console.log(event.checked);
    if (event.checked == true) {
      this.classRecibeArtPago = false;
    } else {
      this.classRecibeArtPago = true;
    }
  }

  //ubicacion
    //extranjera
    keyupUbicaciontxtCodPostalExt(event:any) {
      if (event.value != "" && this.validator.filtroDom(event.value) == true) {
        this.cod_postal = event.value;
        this.validator.correctoTextareaRow(event);
        this.validateUbicacion = true;
      } else {
        this.cod_postal = "";
        this.validator.errorTextareaRow(event);
        this.validateUbicacion = true;
      }
      this.activaFunctionRegistro();
    }

  //nacional
    keyupCPostal_EstName(event:any){
      if (event.value != "" && this.validator.filtroAlfaNumerico(event.value)) {
        this.validator.correctoInputRow(event);
        this.new_cod_postal_estado_name = event.value;
      } else {
        this.validator.errorInputRow(event);
        this.new_cod_postal_estado_name = "";
      }
      this.validatecPostal();
    }

    keyupCPostal_Municipio(event:any){
      if (event.value != "" && this.validator.filtroAlfaNumerico(event.value)) {
        this.validator.correctoInputRow(event);
        this.new_cod_postal_municipio = event.value;
      } else {
        this.validator.errorInputRow(event);
        this.new_cod_postal_municipio = "";
      }
      this.validatecPostal();
    }

    keyupCPostal_CP(event:any){
      if (event.value != "" && this.validator.filtroNum(event.value) == true && event.value.length == 5) {
        this.validator.correctoInputRow(event);
        this.new_cod_postal_cp = event.value;
      } else {
        this.validator.errorInputRow(event);
        this.new_cod_postal_cp = "";
      }
      this.validatecPostal();
    }

    keyupCPostal_Colonia(event:any){
      if (event.value != "" && this.validator.filtroAlfaNumerico(event.value)) {
        this.validator.correctoInputRow(event);
        this.new_cod_postal_colonia_vinculada = event.value;
      } else {
        this.validator.errorInputRow(event);
        this.new_cod_postal_colonia_vinculada = "";
      }
      this.validatecPostal();
    }

    validatecPostal(){
      if ((this.new_cod_postal_estado_name != "" && this.validator.filtroAlfaNumerico(this.new_cod_postal_estado_name) == true) &&
        (this.new_cod_postal_municipio != "" && this.validator.filtroAlfaNumerico(this.new_cod_postal_municipio) == true) &&
        (this.new_cod_postal_cp != "" && this.validator.filtroNum(this.new_cod_postal_cp) == true && this.new_cod_postal_cp.length == 5) &&
        (this.new_cod_postal_colonia_vinculada != "" && this.validator.filtroAlfaNumerico(this.new_cod_postal_colonia_vinculada) == true)) {
        this.validaCPNew = true;
      } else {
        this.validaCPNew = false;
        if (this.new_cod_postal_estado_name == "" || this.validator.filtroAlfaNumerico(this.new_cod_postal_estado_name) == false) {
          this.validator.errorInputRow(document.getElementById("newDipoMexEstado"));
        }
  
        if (this.new_cod_postal_municipio == "" || this.validator.filtroAlfaNumerico(this.new_cod_postal_municipio) == false) {
          this.validator.errorInputRow(document.getElementById("newDipoMexMunicipio"));
        }
  
        if (this.new_cod_postal_cp == "" || this.validator.filtroNum(this.new_cod_postal_cp) == false || this.new_cod_postal_cp.length != 5) {
          this.validator.errorInputRow(document.getElementById("newDipoMexCP"));
        }
  
        if (this.new_cod_postal_colonia_vinculada == "" || this.validator.filtroAlfaNumerico(this.new_cod_postal_colonia_vinculada) == false) {
          this.validator.errorInputRow(document.getElementById("newDipoMexColonia"));
        } 
      }
      this.activaFunctionRegistro();
    }

    addListPostal(){
      Swal.fire({
        title: this.translate.instant("swal_attenc"),
        text: "¿Desea agregar la dirección registrada?",
        icon: 'warning',
        confirmButtonColor: '#388E3C',
        confirmButtonText: 'Sí, agregar',
        showCancelButton: true,
        cancelButtonColor: '#D32F2F',
        cancelButtonText: this.translate.instant("swal_cancel"),
      }).then((result) => {
        if (result.isConfirmed) {
          if ((this.new_cod_postal_estado_name != "" && this.validator.filtroAlfaNumerico(this.new_cod_postal_estado_name) == true) &&
            (this.new_cod_postal_municipio != "" && this.validator.filtroAlfaNumerico(this.new_cod_postal_municipio) == true) &&
            (this.new_cod_postal_cp != "" && this.validator.filtroNum(this.new_cod_postal_cp) == true && this.new_cod_postal_cp.length == 5) &&
            (this.new_cod_postal_colonia_vinculada != "" && this.validator.filtroAlfaNumerico(this.new_cod_postal_colonia_vinculada) == true)) {
            //
            this.listnewdireccionNac.push({"estado":this.new_cod_postal_estado_name,"municipio":this.new_cod_postal_municipio,"codigo_postal":this.new_cod_postal_cp,"colonia":this.new_cod_postal_colonia_vinculada});
            this.validateUbicacion = true;
            this.validaCPNew = false;

            this.validator.limpiaInputRow(document.getElementById("newDipoMexEstado"));
            this.validator.limpiaInputRow(document.getElementById("newDipoMexMunicipio"));
            this.validator.limpiaInputRow(document.getElementById("newDipoMexCP"));
            this.validator.limpiaInputRow(document.getElementById("newDipoMexColonia"));
            this.new_cod_postal_estado_name = "";
            this.new_cod_postal_municipio = "";
            this.new_cod_postal_cp = "";
            this.new_cod_postal_colonia_vinculada = "";

          } else {
            this.validateUbicacion = false;
            if (this.new_cod_postal_estado_name == "" || this.validator.filtroAlfaNumerico(this.new_cod_postal_estado_name) == false) {
              this.validator.errorInputRow(document.getElementById("newDipoMexEstado"));
            }
          
            if (this.new_cod_postal_municipio == "" || this.validator.filtroAlfaNumerico(this.new_cod_postal_municipio) == false) {
              this.validator.errorInputRow(document.getElementById("newDipoMexMunicipio"));
            }
          
            if (this.new_cod_postal_cp == "" || this.validator.filtroNum(this.new_cod_postal_cp) == false || this.new_cod_postal_cp.length != 5) {
              this.validator.errorInputRow(document.getElementById("newDipoMexCP"));
            }
          
            if (this.new_cod_postal_colonia_vinculada == "" || this.validator.filtroAlfaNumerico(this.new_cod_postal_colonia_vinculada) == false) {
              this.validator.errorInputRow(document.getElementById("newDipoMexColonia"));
            } 
          }
          this.activaFunctionRegistro();
        }
      });
    }

    deleteListCPostal(posicion:any){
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
          this.listnewdireccionNac.splice(posicion,1);
          if (this.listnewdireccionNac.length == 0) {
            this.validateUbicacion = false;
            this.activaFunctionRegistro();
          }
        }
      });
    }

  //funciones de registro
    activaFunctionRegistro(){
      if (this.validatePersonales == true
        && (this.decideinfocontacto == false || (this.decideinfocontacto == true && this.listaContactoPersonal.length > 0)) 
        && (this.tiene_docs_fiscales == false || (this.tiene_docs_fiscales == true && this.docSituacionFiscal != null && this.docCumplimientoObFiscales != null)) 
        && (this.decideaceptcredito == false || (this.decideaceptcredito == true && this.monRegistro_code != "" && this.limite_credito != "" && this.dias_pago_credito != 0 && this.validator.filtroNum(this.dias_pago_credito) == true))
        && (this.decideformapago == false || (this.decideformapago == true && this.tknFormaCobroClient != "" && this.docEstadoCuenta != null && this.docSituacionFiscal != null && this.tipoReferenciaPago != '' && 
          this.validator.strFilEmp(this.tipoReferenciaPago) == true))
        && this.validateUbicacion == true
      ) {
        this.validateToRegistro = true;
      } else {
        this.validateToRegistro = false;
      }
    }

    solicitaRegistroCliente(){
      if (this.validatePersonales == true && this.validateUbicacion == true) {
        Swal.fire({
          title: this.translate.instant("swal_attenc"),
          text: "¿Desea registrar este cliente?",
          icon: "warning",
          confirmButtonColor: "#388E3C",
          confirmButtonText: this.translate.instant("swal_yes_insert"),
          showCancelButton: true,
          cancelButtonColor: "#D32F2F",
        }).then((result) => {
          if (result.isConfirmed) {
            this._client.registraCliente(
              this.clientModelo.rfc_generico,
              this.clientModelo.rfc,
              this.clientModelo.id_tax,
              this.vClasificacionClient,
              this.vSubClasificacionClient,
              this.clientModelo.name_client,
              this.clientModelo.cuenta_contable,

              this.comercial_nombre,
              this.curp,
              this.paistoken,
              this.sitio_web,
              this.tknRegimenFiscal,
              
              this.decideinfocontacto,
              this.listaContactoPersonal,

              this.tiene_docs_fiscales,
              this.docSituacionFiscal,
              global.imagenUrlClFrvQrFiscal,
              this.docCumplimientoObFiscales,
              global.imagenUrlClFrvQrCumplim,
              this.docContratos,
              global.imagenUrlClFrvQrContratos,
              this.files_anexos,
              this.noCargaDocsFiscalesRazon,

              this.decideaceptcredito,
              this.monRegistro_code,
              this.monRegistro_decimales,
              this.limite_credito,
              this.dias_pago_credito,
              this.comienzacomputo_credito,
              this.decideformapago,
              this.tknFormaCobroClient,
              this.tipoReferenciaPago,
              this.clabeInterbancariaPago,
              this.receptFactura,
              this.classRecibeArtPago,
              this.cod_postal,
              this.dipomex_cod_postal_estado,
              this.dipomex_cod_postal_municipio,
              this.dipomex_cod_postal_cp,
              this.dipomex_cod_postal_colonia_vinculada,
              this.listnewdireccionNac,
            ).subscribe(
              response => {
                console.log(response.message);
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
                  this.comeBackPrincipalMenu();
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
                //console.log(error);
              }
            )
          }
        })
      }
    }

    verDocumentos(row:any) {
      this.agregaTelefonos = this.agregaTelefonos === row ? null : row;
    }

}
