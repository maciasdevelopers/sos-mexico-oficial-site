import { Component, OnInit, Renderer2, ViewChild, ViewEncapsulation } from "@angular/core";
import { Usuarios } from "../../../../../../../modelos/Usuarios";
import { global } from "../../../../../../../servicios/global_ssic";
import { HttpCancelService } from "../../../../../../../servicios/ssic/http-cancel.service";
import { ClientesService } from "../../../../../../../servicios/ssic/clientes.service";
import { InterfPais } from "../../../../../../../interfaces/interf-pais";
import { PaisService } from "../../../../../../../servicios/ssic/pais.service";
import { DireccionesService } from "../../../../../../../servicios/ssic/direcciones.service";
import { MonedasService } from "../../../../../../../servicios/monedas.service";
import { InterfPagoForma } from "../../../../../../../interfaces/interf-pago-forma";
import { FormaPagoService } from "../../../../../../../servicios/ssic/forma-pago.service";
import { MetodoPagoServService } from "../../../../../../../servicios/ssic/metodo-pago-serv.service";
import { InterfMetodoPago } from "../../../../../../../interfaces/interf-metodo-pago";
import { ValidatorServService } from "../../../../../../../servicios/validator-serv.service";
import { ServEncryptService } from "../../../../../../../servicios/ssic/serv-encrypt.service";
import { TranslateService } from "@ngx-translate/core";
import { clienteModelo } from "../../../../../../../modelos/clienteModelo";
import { NgxFileDropEntry, FileSystemFileEntry, FileSystemDirectoryEntry } from "ngx-file-drop";
import Swal from "sweetalert2";
import { Router } from "@angular/router";
import { DomSanitizer } from "@angular/platform-browser";
import numeral from 'numeral';
import { Html5QrcodeScanner, Html5Qrcode } from "html5-qrcode";
import { FormGroup, Validators, FormBuilder, NgForm } from '@angular/forms';
import { CountryISO } from 'ngx-material-intl-tel-input';
import { RegimenFiscalService } from "../../../../../../../servicios/regimen-fiscal.service";
import { ConfirmationService, MessageService } from "primeng/api";
import { Popover } from 'primeng/popover';

@Component({
  selector: 'ingresos_registro_de_clientes_alta_extranjeros',
  templateUrl: './alta_cliente_ext.component.html',
  standalone: false,
  styleUrls: [
    '../../../../../../../styles/datatable.css',
    '../../../../../../../styles/input_group.css',
    '../../../../../../../styles/buttons.css',
    '../../../../../../../styles/modals.css',
    '../../../../../../../styles/clientes.css',
    '../../../../../../../styles/collapsible.css',
    '../../../../../../../styles/row.css',
    '../../../../../../../styles/encabezados.css',
    '../../../../../../../styles/div_busqueda.css',
    '../../../../../../../styles/radioButtons.css',
    '../../../../../../../styles/switches.css',
    '../../../../../../../styles/loading.css',
    '../../../../../../../styles/listas_ps.css',
    '../../../../../../../styles/landing.css',
    '../../../../../../../styles/colores.css',
    '../../../../../../../styles/ubicaciones.css',
    '../../../../../../../styles/field_header.css',
    '../../../../ingresos.css',
    './alta_cliente_ext.component.css'
  ],
  encapsulation: ViewEncapsulation.None,
  providers: [ConfirmationService]
})
export class AltaClienteExtComponent implements OnInit {
  public usuario: Usuarios;
  public modeloCliente: clienteModelo;

  contactoCollapsed: boolean = true;

  // nuevo registro
  AllRegFisArray: any = [];
  PfAllRegFisArray: any = [];
  PmAllRegFisArray: any = [];
  arraYpais: InterfPais[] = [];
  catalogo_monedas_api: any = [];
  prorrateo_moneda_opcion = null;
  cred_comienza_cobro: any = [];

  public validateRfcExtBool: boolean = true;
  public validateIdTaxBool: boolean = true;
  public validateFoundClient: boolean = false;

  public vClasificacionClient: string = "extranjero";
  public vSubClasificacionClient: string = "";
  public validatePersonales: boolean = false;
  public validateUbicacion: boolean = false;

  // datos generales
  public decisionEditNombre: boolean = false;

  // rfcs
  public rfcGenericoExt: string = "xexx010101000";

  // contacto
  separateDialCode = false;
  CountryISO = CountryISO.Mexico;
  preferredCountries: CountryISO[] = [CountryISO.Mexico, CountryISO.UnitedStates];
  phoneForm: FormGroup;
  tipos_telefonos: any = [];
  public viewMailContModal: boolean = false;
  public txtContactoPaternoClient_reg: string = "";
  public txtContactoMaternoClient_reg: string = "";
  public txtContactoNombresClient_reg: string = "";
  public txtContactoAreaClient_reg: string = "";
  public txtContactoCargoClient_reg: string = "";
  public txtMailPersonalClient_reg: string = "";
  contPersMailList: any = [];
  public viewTelefonoContModal: boolean = false;
  public txtEtiquetaPersonal: string = "";
  public txtPhonePersonalAll: string = "";
  public txtPhoneExtPersonal: string = "";
  contPersTelefonoList: any = [];

  // informacion fiscal
  public files: NgxFileDropEntry[] = [];
  public files_anexos: any[] = [];
  // forma de pago
  listaFormasCobro: InterfPagoForma[] = [];
  arraYMetodoPago: InterfMetodoPago[] = [];

  public popUpAccept: string = "";
  public popUpReject: string = "";
  options = {};
  @ViewChild('frmAddProv') formAddProv!: NgForm;
  @ViewChild('popOverMails') popOverMails!: Popover;
  @ViewChild('popOverPhone') popOverPhone!: Popover;

  constructor(
    public renderer: Renderer2,
    public _fcobro: FormaPagoService,
    public _metPago: MetodoPagoServService,
    private routerr: Router,
    private translate: TranslateService,
    private validator: ValidatorServService,
    private encryptor: ServEncryptService,
    private httpCancelServ: HttpCancelService,
    private _client: ClientesService,
    private dirServ: DireccionesService,
    public _pais: PaisService,
    public _monedasServ: MonedasService,
    private _regimen: RegimenFiscalService,
    private sanitizer: DomSanitizer,
    private fb: FormBuilder,
    private confirmationService: ConfirmationService,
    private messageService: MessageService
  ) {
    this.usuario = new Usuarios(1, "", "", "", "", "", "", "", 1, 1, "", "", "", "");
    this.modeloCliente = new clienteModelo(
      //datos generales
      "nacional", "", "", "", "", "", "", "", "",
      //datos comerciales
      "", "", "", "", "", "",
      //contacto
      false, [],
      //informacion fiscal
      false, "", null, null, null, null, null, null, null, null, null,
      //credito
      false, "bmVUblp5dHpIVkZXWXhKVVJCekJIZz09OjoxMjM0NTY3ODEyMzQ1Njc4", 0, numeral("0.00").format('$0,0.00'), 0, "",
      //forma de pago
      false, null, null, null, "", "", "", "", "", "", "000-000-00000000000-0",
      //emite_factura
      false, false,
      //ubicacion
      "",
      //dipomex
      "---","---","---",[],"","---","---","---","---","",[],[{ "id": 1 }]
    );
    this.phoneForm = this.fb.group({
      phone: ['', Validators.required]
    });
  }

  ngOnInit(): void {
    this.tipos_telefonos = [
      { clave: 'Casa', valor: 'casa' },
      { clave: 'Móvil', valor: 'movil' },
      { clave: 'Trabajo', valor: 'trabajo' },
      { clave: 'Fax', valor: 'fax' },
      { clave: 'Otro', valor: 'otro' }
    ];

    this.cred_comienza_cobro = [
      { clave: 'Cada inicio de mes', valor: 'cada.inicio.mes' },
      { clave: 'Se emite/envía orden de cobro', valor: 'sistem.emite.orden.cobro' },
      { clave: 'Se emite factura al cliente', valor: 'seemite.facturaal.cliente' },
      { clave: 'El producto salga de nuestras bodegas', valor: 'producto.sale.nuestras.bodegas' },
      { clave: 'El producto es entregado en las bodegas del cliente', valor: 'producto.entregado.bodegas.proveedor' },
    ];

    this.listarPaises();
    this.listandoRegimenFiscal();
  }

  listarPaises() {
    this._pais.getListaPais().subscribe((data: InterfPais[]) => {
      this.arraYpais = data;
    });
  }

  listarMonedas() {
    this._monedasServ.getApiMonedasCatalogo().subscribe(
      response => {
        if (response.status == 'success') {
          this.catalogo_monedas_api = response.monedas;
        }
      },
      error => console.log(error)
    );
  }

  listandoRegimenFiscal() {
    this._regimen.getAllRegimenFiscal().subscribe((data) => {
      if (data.status == 'success') {
        this.AllRegFisArray = data.listRegFisc;
      }
    });

    this._regimen.getPfRegimenFiscal().subscribe((data) => {
      if (data.status == 'success') {
        this.PfAllRegFisArray = data.listRegFisc;
      }
    });

    this._regimen.getPmRegimenFiscal().subscribe((data) => {
      if (data.status == 'success') {
        this.PmAllRegFisArray = data.listRegFisc;
      }
    });
  }

  tipoNacionalidadSelectClient(event: any, tipoClient: any, subtipoClient: any, botonAction: any) {
    $("#extFisBtn").removeClass("active_chip");
    $("#extMorBtn").removeClass("active_chip");
    $("#extFisBtn").prop("disabled", false);
    $("#extMorBtn").prop("disabled", false);

    $("#" + botonAction).addClass("active_chip");
    $("#" + botonAction).prop("disabled", true);

    var verif_rfcClient = document.getElementById("verif_rfcClientExt");
    this.validator.limpiaInput(verif_rfcClient);
    var verifNameClienteExt_reg = document.getElementById("verifNameClienteExt_reg");
    this.validator.limpiaInput(verifNameClienteExt_reg);

    this.vClasificacionClient = "extranjero";
    this.modeloCliente.tipoClient = "extranjero";
    this.modeloCliente.rfc_generico = this.rfcGenericoExt;

    if (subtipoClient == "clientFisica") {
      this.vSubClasificacionClient = "clientFisica";
      this.modeloCliente.subtipoClient = "clientFisica";
    } else if (subtipoClient == "clientMoral") {
      this.vSubClasificacionClient = "clientMoral";
      this.modeloCliente.subtipoClient = "clientMoral";
    }

    this.modeloCliente.rfc = "";
    this.modeloCliente.id_tax = "";
    this.modeloCliente.name_client = "";
  }

  keyupverif_rfcExtClient(event: any) {
    if (event.value != "" && this.validator.strFilter(event.value)) {
      this.validator.correctoInput(event, "Escriba su rfc");
      this.validateRfcExtBool = true;
      this.modeloCliente.rfc = event.value;
    } else {
      this.modeloCliente.rfc = "";
      this.validateRfcExtBool = false;
      this.validator.errorInput(event, "Rfc incorrecto");
    }
  }

  keyupverif_TaxIdClient(event: any) {
    if (event.value != "") {
      if (event.value.length >= 9 && event.value.length <= 40 && this.validator.strFilEmp(event.value)) {
        this.validator.correctoInput(event, "Escriba Tax ID del cliente");
        this.validateIdTaxBool = true;
        this.modeloCliente.id_tax = event.value;
      } else {
        this.validator.errorInput(event, "Tax ID del cliente no es correcto");
        this.validateIdTaxBool = false;
        this.modeloCliente.id_tax = "";
      }
    } else {
      this.modeloCliente.id_tax = "";
      this.validateIdTaxBool = false;
      this.validator.errorInput(event, "Tax ID del cliente no es correcto");
    }
  }

  checkNombreClient(valor: any) {
    if (valor.value != "" && this.validator.strFilter(valor.value) == true && valor.value.length >= 4) {
      this.validator.correctoInput(valor, "Nombre completo / razón social del cliente");
      this.modeloCliente.name_client = valor.value;
    } else {
      this.validator.errorInput(valor, "Ingresa nombre completo / razón social del cliente");
      this.modeloCliente.name_client = "";
    }
  }

  funtcBuscaClientDBExt() {
    let verif_rfcClient: any = document.getElementById("verif_rfcClientExt");
    let verifNameClienteExt_reg: any = document.getElementById("verifNameClienteExt_reg");
    let verif_idTaxClient: any = document.getElementById("verif_idTaxClient");

    if (this.modeloCliente.rfc == "" && this.modeloCliente.id_tax == "") {
      if (this.modeloCliente.rfc_generico != "" && this.modeloCliente.rfc_generico.length >= 9 && this.modeloCliente.rfc_generico.length <= 40 &&
        this.modeloCliente.name_client != "" && this.validator.strFilter(this.modeloCliente.name_client) == true && this.modeloCliente.name_client.length >= 4) {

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
            this.validaClientMySQL(this.modeloCliente.rfc_generico, this.modeloCliente.rfc, this.modeloCliente.id_tax, this.modeloCliente.name_client);
          }
        });
      } else {
        Swal.fire({ position: "top-end", icon: "warning", title: "Verifique nombre y Tax ID / RFC", showConfirmButton: false, timer: 3000 });
      }
    } else {
      if (this.validateRfcExtBool && this.validateIdTaxBool) {
        if (this.modeloCliente.name_client != "" && this.validator.strFilter(this.modeloCliente.name_client) == true && this.modeloCliente.name_client.length >= 4) {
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
              this.validaClientMySQL(this.modeloCliente.rfc_generico, this.modeloCliente.rfc, this.modeloCliente.id_tax, this.modeloCliente.name_client);
            }
          });
        } else {
          Swal.fire({ position: "top-end", icon: "warning", title: "Ingresa nombre completo / razón social", showConfirmButton: false, timer: 3000 });
        }
      } else {
        Swal.fire({ position: "top-end", icon: "warning", title: "Error en Tax ID / RFC", showConfirmButton: false, timer: 3000 });
      }
    }
  }

  validaClientMySQL(rfc_generico: any, rfc: any, id_tax: any, nombre: any) {
    this._client.verificaExistsAllCliente(this.vClasificacionClient, this.vSubClasificacionClient, rfc_generico, rfc, id_tax, nombre).subscribe(
      response => {
        let translate_response = this.translate.instant(response.message);
        if (response.status == "success") {
          Swal.fire({ position: "center", icon: "success", title: translate_response, showConfirmButton: false, timer: 3000 });
          this.validateFoundClient = true;
          this.modeloCliente.name_client = nombre;
          this.modeloCliente.rfc_back = rfc;
          this.modeloCliente.id_tax_back = id_tax;
          this.modeloCliente.name_client_back = nombre;
        } else {
          Swal.fire({ position: "top-end", icon: "warning", title: translate_response, showConfirmButton: false, timer: 3000 });
        }
      },
      error => console.log(error)
    );
  }

  decideEditarDataCliente() {
    this.decisionEditNombre = !this.decisionEditNombre;
  }

  validaNewNombreClient(valor: any) {
    if (valor.value != "" && valor.value.length >= 4 && this.validator.strFilter(valor.value) == true && valor.value != this.modeloCliente.name_client) {
      this.validator.correctoInput(valor, "Nombre completo / razón social del cliente");
      this.modeloCliente.name_client_back = valor.value;
    } else {
      this.validator.errorInput(valor, "Ingresa nombre completo / razón social del cliente");
      this.modeloCliente.name_client_back = "";
    }
  }

  validaNewTaxIdClient(event: any) {
    if (event.value != "" && event.value.length >= 9 && event.value.length <= 40 && this.validator.strFilEmp(event.value)) {
      this.validator.correctoInput(event, "Escriba Tax ID del cliente");
      this.validateIdTaxBool = true;
      this.modeloCliente.id_tax_back = event.value;
    } else {
      this.validator.errorInput(event, "Tax ID del cliente no es correcto");
      this.validateIdTaxBool = false;
      this.modeloCliente.id_tax_back = "";
    }
  }

  guardaNew_DataCliente() {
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
        this._client.verificaExistsAllCliente(this.vClasificacionClient, this.vSubClasificacionClient, this.modeloCliente.rfc_generico, this.modeloCliente.rfc_back, this.modeloCliente.id_tax_back, this.modeloCliente.name_client_back).subscribe(
          response => {
            let translate_response = this.translate.instant(response.message);
            if (response.status == "success") {
              Swal.fire({ position: "center", icon: "success", title: translate_response, showConfirmButton: false, timer: 3000 });
              this.modeloCliente.name_client = this.modeloCliente.name_client_back;
              this.modeloCliente.id_tax = this.modeloCliente.id_tax_back;
              this.decisionEditNombre = false;
            } else {
              Swal.fire({ position: "top-end", icon: "warning", title: translate_response, showConfirmButton: false, timer: 3000 });
            }
          },
          error => console.log(error)
        );
      }
    });
  }

  comeBackPrincipalMenu() {
    this.validateFoundClient = false;
    this.vClasificacionClient = "extranjero";
    this.vSubClasificacionClient = "";
    this.rfcGenericoExt = "xexx010101000";
    this.validatePersonales = false;
    this.validateUbicacion = false;

    this.modeloCliente = new clienteModelo(
      //datos generales
      "nacional", "", "", "", "", "", "", "", "",
      //datos comerciales
      "", "", "", "", "", "",
      //contacto
      false, [],
      //informacion fiscal
      false, "", null, null, null, null, null, null, null, null, null,
      //credito
      false, "bmVUblp5dHpIVkZXWXhKVVJCekJIZz09OjoxMjM0NTY3ODEyMzQ1Njc4", 0, numeral("0.00").format('$0,0.00'), 0, "",
      //forma de pago
      false, null, null, null, "", "", "", "", "", "", "000-000-00000000000-0",
      //emite_factura
      false, false,
      //ubicacion
      "",
      //dipomex
      "---","---","---",[],"","---","---","---","---","",[],[{ "id": 1 }]
    );
  }

  // personales
  keyupComercialName(event: any) {
    const validacion = event.value != "" && this.validator.strFilEmp(event.value);
    this.modeloCliente.comercial_nombre = validacion ? event.value : '';
    validacion ? this.validator.correctoInputRow(event) : this.validator.errorInputRow(event);
    this.validateAllPersonales();
  }

  changePais(token_pais: any) {
    var selPaisExtPF_reg = document.getElementById("selPaisExtPF_reg");
    const country = this.arraYpais.find((row: any) => row.token_pais === token_pais);
    const validacion = token_pais != "" && this.validator.filtroAlfaNumerico(country?.pais) && typeof country !== 'undefined';
    this.modeloCliente.paistoken = validacion ? country.token_pais : '';
    validacion ? this.validator.correctoSelectBrowser(selPaisExtPF_reg) : this.validator.errorSelectBrowser(selPaisExtPF_reg);
    this.validateAllPersonales();
  }

  changeSitioWeb(event: any) {
    const validacion = event.value != "" && this.validator.filtroUrl("https://" + event.value);
    this.modeloCliente.sitio_web = validacion ? event.value : '';
    validacion ? this.validator.correctoInputRow(event) : this.validator.errorInputRow(event);
    this.validateAllPersonales();
  }

  changeRegimenFiscal(token_regimen_fiscal: any) {
    var selRegimenFiscal = document.getElementById("selRegimenFiscal");
    const regfis = this.AllRegFisArray.find((row: any) => row.token_regimen_fiscal === token_regimen_fiscal);
    const validacion = token_regimen_fiscal != "" && this.validator.filtroAlfaNumerico(regfis?.regimen) && typeof regfis !== 'undefined';
    this.modeloCliente.tknRegimenFiscal = validacion ? regfis.token_regimen_fiscal : '';
    validacion ? this.validator.correctoSelectBrowser(selRegimenFiscal) : this.validator.errorSelectBrowser(selRegimenFiscal);
    this.validateAllPersonales();
  }

  keyupValidateCuentaContableClient(event: any) {
    const validacion = event.value != "" && this.validator.filtroAlfaNumerico(event.value);
    this.modeloCliente.cuenta_contable = validacion ? event.value : "";
    validacion ? this.validator.correctoInputRow(event) : this.validator.errorInputRow(event);
    this.validateAllPersonales();
  }

  validateAllPersonales() {
    var txtComercial_name: any = document.getElementById("txtnomCom_regPF");
    var selPaisExtPF_reg: any = document.getElementById("selPaisExtPF_reg");
    var txtsitWebPF_reg: any = document.getElementById("txtsitWebPF_reg");
    var selRegimenFiscal: any = document.getElementById("selRegimenFiscal");
    var cuentaContableClient: any = document.getElementById("cuentaContableClient");

    this.validatePersonales = true;

    if (this.modeloCliente.comercial_nombre && !this.validator.strFilEmp(this.modeloCliente.comercial_nombre)) {
      this.validator.errorInputRow(txtComercial_name);
      this.validatePersonales = false;
      return;
    }

    if (!this.modeloCliente.paistoken) {
      this.validator.errorSelectBrowser(selPaisExtPF_reg);
      this.validatePersonales = false;
    }

    if (this.modeloCliente.sitio_web && !this.validator.filtroUrl("https://" + this.modeloCliente.sitio_web)) {
      this.validator.errorInputRow(txtsitWebPF_reg);
      this.validatePersonales = false;
    }

    if (!this.modeloCliente.tknRegimenFiscal) {
      this.validator.errorSelectBrowser(selRegimenFiscal);
      this.validatePersonales = false;
    }

    if (!this.validator.filtroAlfaNumerico(this.modeloCliente.cuenta_contable)) {
      this.validator.errorInputRow(cuentaContableClient);
      this.validatePersonales = false;
    }
  }

  // contacto
  decideocupaContacto(event: any) {
    this.modeloCliente.decideinfocontacto = event.checked ? true : false;
    event.checked ? $("#decideinfocontacto").removeClass("noneView") : $("#decideinfocontacto").addClass("noneView");
  }

  keyupPersContPaterno(event: any) {
    const validacion = event.value != "" && this.validator.strFilter(event.value) && event.value.length >= 2;
    this.txtContactoPaternoClient_reg = validacion ? event.value : '';
    validacion ? this.validator.correctoInputRow(event) : this.validator.errorInputRow(event);
    this.validaFormContacto();
  }

  keyupPersContMaterno(event: any) {
    const validacion = event.value != "" && this.validator.strFilter(event.value) && event.value.length >= 2;
    this.txtContactoMaternoClient_reg = validacion ? event.value : '';
    validacion ? this.validator.correctoInputRow(event) : this.validator.errorInputRow(event);
    this.validaFormContacto();
  }

  keyupPersContNombres(event: any) {
    const validacion = event.value != "" && this.validator.strFilter(event.value) && event.value.length >= 2;
    this.txtContactoNombresClient_reg = validacion ? event.value : '';
    validacion ? this.validator.correctoInputRow(event) : this.validator.errorInputRow(event);
    this.validaFormContacto();
  }

  keyupPersContArea(event: any) {
    const validacion = event.value != '' && this.validator.strFilEmp(event.value);
    this.txtContactoAreaClient_reg = validacion ? event.value : '';
    validacion ? this.validator.correctoInputRow(event) : this.validator.errorInputRow(event);
    this.validaFormContacto();
  }

  keyupPersContCargo(event: any) {
    const validacion = event.value != '' && this.validator.strFilEmp(event.value);
    this.txtContactoCargoClient_reg = validacion ? event.value : '';
    validacion ? this.validator.correctoInputRow(event) : this.validator.errorInputRow(event);
    this.validaFormContacto();
  }

  verModalContEmail() {
    this.viewMailContModal = true;
  }

  keyupPersContEmail(event: any) {
    if (event.value != '' && this.validator.filtroCorreo(event.value) == true) {
      this.txtMailPersonalClient_reg = event.value;
      this.validator.correctoInputRow(event);
    } else {
      this.validator.errorInputRow(event);
    }
  }

  addMailContacto() {
    var contPersEmail: any = document.getElementById("contPersClientEmail");
    if (this.txtMailPersonalClient_reg != '' && this.validator.filtroCorreo(this.txtMailPersonalClient_reg) == true) {
      this.contPersMailList.push(this.txtMailPersonalClient_reg);
      this.txtMailPersonalClient_reg = '';
      this.validator.limpiaInputRow(contPersEmail);
      this.validaMailTelContacto();
    } else {
      this.validator.errorInputRow(contPersEmail);
      this.validaMailTelContacto();
    }
    this.validaFormContacto();
  }

  deleteMailContacto(position: any) {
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
        this.contPersMailList.splice(position, 1);
        this.validaMailTelContacto();
      }
    });
    this.validaFormContacto();
  }

  verModalContTelefono() {
    this.viewTelefonoContModal = true;
  }

  telefonoTipoCont_regChange(event: any) {
    this.txtEtiquetaPersonal = event.value != '' && this.validator.filtroAlfaNumerico(event.value) ? event.value : "";
    this.validaFormContacto();
  }

  probarTextPhone() {
    if (this.phoneForm.valid) {
      const phoneNumber = this.phoneForm.get('phone')?.value;
      console.log('Teléfono:', phoneNumber);
    }
  }

  telefonoKeyupNumeroCont_reg(event: any) {
    if (event.value != "" && event.value.length >= 5 && this.validator.filtroPhone(event.value) == true && this.phoneForm.valid) {
      const phoneNumber = this.phoneForm.get('phone')?.value;
      this.validator.correctoInputRow(event);
      this.txtPhonePersonalAll = phoneNumber;
    } else {
      this.txtPhonePersonalAll = "";
      this.validator.errorInputRow(event);
    }
    this.validaFormContacto();
  }

  telefonoKeyupExtension_reg(event: any) {
    if (event.value != "" && event.value.length >= 1 && this.validator.filtroNum(event.value) == true) {
      this.validator.correctoInputRow(event);
      this.txtPhoneExtPersonal = event.value;
    } else {
      this.txtPhoneExtPersonal = "";
      this.validator.errorInputRow(event);
    }
    this.validaFormContacto();
  }

  get validaPhoneContacto(): Boolean {
    const valida_etiqueta = this.txtEtiquetaPersonal != '' && this.validator.strFilter(this.txtEtiquetaPersonal) == true;
    const valida_Phone = this.txtPhonePersonalAll != '';
    const valida_Ext = this.txtPhoneExtPersonal == '' || (this.txtPhoneExtPersonal != '' && this.validator.filtroPhone(this.txtPhoneExtPersonal));
    return valida_etiqueta && valida_Phone && valida_Ext;
  }

  addPhoneContacto() {
    var etiquetaCont_regClient: any = document.getElementById("etiquetaCont_regClient");
    var txtTelefonoCont_reg: any = document.getElementById("txtTelefonoCont_regClient");
    var txtExtension_reg: any = document.getElementById("txtExtension_regClient");

    if ((this.txtEtiquetaPersonal != '' && this.validator.strFilter(this.txtEtiquetaPersonal) == true) && this.txtPhonePersonalAll != '') {
      this.validaMailTelContacto();
      if ((this.txtPhoneExtPersonal == '') || (this.txtPhoneExtPersonal != '' && this.txtPhoneExtPersonal.length >= 1 && this.validator.filtroNum(this.txtPhoneExtPersonal) == true)) {
        this.contPersTelefonoList.push({
          "etiqueta": this.txtEtiquetaPersonal,
          "telefono_complete": this.txtPhonePersonalAll,
          "extension": this.txtPhoneExtPersonal,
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
    } else {
      this.validaMailTelContacto();
      if (this.txtEtiquetaPersonal == '' || this.validator.strFilter(this.txtEtiquetaPersonal) == false) {
        this.validator.errorInputRow(etiquetaCont_regClient);
      }
      if (this.txtPhonePersonalAll == '') {
        this.validator.errorInputRow(txtTelefonoCont_reg);
      }
    }
    this.validaFormContacto();
  }

  deletePhoneContacto(position: any) {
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
        this.contPersTelefonoList.splice(position, 1);
        this.validaMailTelContacto();
      }
    });
    this.validaFormContacto();
  }

  validaFormContacto() {
    var contPersPaterno: any = document.getElementById("contPersClientPaterno");
    var contPersMaterno: any = document.getElementById("contPersClientMaterno");
    var contPersNombres: any = document.getElementById("contPersClientNombres");
    var contPersArea: any = document.getElementById("contPersClientArea");
    var contPersCargo: any = document.getElementById("contPersClientCargo");

    const validacionContactoPaterno = this.txtContactoPaternoClient_reg != "" && this.validator.strFilter(this.txtContactoPaternoClient_reg) == true && this.txtContactoPaternoClient_reg.length >= 2;
    const validacionContactoMaterno = this.txtContactoMaternoClient_reg != "" && this.validator.strFilter(this.txtContactoMaternoClient_reg) == true && this.txtContactoMaternoClient_reg.length >= 2;
    const validacionContactoNombres = this.txtContactoNombresClient_reg != "" && this.validator.strFilter(this.txtContactoNombresClient_reg) == true && this.txtContactoNombresClient_reg.length >= 2;
    const validacionContactoArea = this.txtContactoAreaClient_reg != "" && this.validator.strFilEmp(this.txtContactoAreaClient_reg) == true;
    const validacionContactoCargo = this.txtContactoCargoClient_reg != "" && this.validator.strFilEmp(this.txtContactoCargoClient_reg) == true;
    const validacionContactoMailTelefono = this.contPersMailList.length > 0 || this.contPersTelefonoList.length > 0;

    !validacionContactoPaterno ? this.validator.errorInputRow(contPersPaterno) : null;
    !validacionContactoMaterno ? this.validator.errorInputRow(contPersMaterno) : null;
    !validacionContactoNombres ? this.validator.errorInputRow(contPersNombres) : null;
    !validacionContactoArea ? this.validator.errorInputRow(contPersArea) : null;
    !validacionContactoCargo ? this.validator.errorInputRow(contPersCargo) : null;
    !validacionContactoMailTelefono ? this.validaMailTelContacto() : null;
  }

  get enableBtnContacto(): Boolean {
    const validacionContactoPaterno = this.txtContactoPaternoClient_reg != "" && this.validator.strFilter(this.txtContactoPaternoClient_reg) == true && this.txtContactoPaternoClient_reg.length >= 2;
    const validacionContactoMaterno = this.txtContactoMaternoClient_reg != "" && this.validator.strFilter(this.txtContactoMaternoClient_reg) == true && this.txtContactoMaternoClient_reg.length >= 2;
    const validacionContactoNombres = this.txtContactoNombresClient_reg != "" && this.validator.strFilter(this.txtContactoNombresClient_reg) == true && this.txtContactoNombresClient_reg.length >= 2;
    const validacionContactoArea = this.txtContactoAreaClient_reg != '' && this.validator.strFilEmp(this.txtContactoAreaClient_reg) == true;
    const validacionContactoCargo = this.txtContactoCargoClient_reg != '' && this.validator.strFilEmp(this.txtContactoCargoClient_reg) == true;
    const validacionContactoMailTelefono = this.contPersMailList.length > 0 || this.contPersTelefonoList.length > 0;
    return validacionContactoPaterno && validacionContactoMaterno && validacionContactoNombres && validacionContactoArea && validacionContactoCargo && validacionContactoMailTelefono;
  }

  validaMailTelContacto() {
    if (this.contPersMailList.length > 0 || this.contPersTelefonoList.length > 0) {
      $("#btnModalPersMailTelMain").removeClass("btnError");
    } else {
      $("#btnModalPersMailTelMain").addClass("btnError");
    }
  }

  clickfunctionaddInfoContacto() {
    var contPersPaterno: any = document.getElementById("contPersClientPaterno");
    var contPersMaterno: any = document.getElementById("contPersClientMaterno");
    var contPersNombres: any = document.getElementById("contPersClientNombres");
    var contPersArea: any = document.getElementById("contPersClientArea");
    var contPersCargo: any = document.getElementById("contPersClientCargo");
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
        this.modeloCliente.listaContactoPersonal.push({
          "num_lista": this.modeloCliente.listaContactoPersonal.length + 1,
          "paterno": this.txtContactoPaternoClient_reg,
          "materno": this.txtContactoMaternoClient_reg,
          "nombre": this.txtContactoNombresClient_reg,
          "area": this.txtContactoAreaClient_reg,
          "cargo": this.txtContactoCargoClient_reg,
          "emails": [...this.contPersMailList],
          "telefonos": [...this.contPersTelefonoList],
        });
        this.validator.limpiaInputRow(contPersPaterno);
        this.validator.limpiaInputRow(contPersMaterno);
        this.validator.limpiaInputRow(contPersNombres);
        this.validator.limpiaInputRow(contPersArea);
        this.validator.limpiaInputRow(contPersCargo);
        this.txtContactoPaternoClient_reg = "";
        this.txtContactoMaternoClient_reg = "";
        this.txtContactoNombresClient_reg = "";
        this.txtContactoAreaClient_reg = "";
        this.txtContactoCargoClient_reg = "";
        this.contPersMailList = [];
        this.contPersTelefonoList = [];
      }
    });
  }

  toggleMails(event: any) {
    this.popOverMails.toggle(event);
  }

  togglePhone(event: any) {
    this.popOverPhone.toggle(event);
  }

  clickfunctiondeleteRegCont(num_lista: any) {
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
        this.modeloCliente.listaContactoPersonal.splice(num_lista - 1, 1);
      }
    });
  }

  // ubicacion extranjera
  keyupUbicaciontxtCodPostalExt(event: any) {
    const validacion = event.value != "" && this.validator.filtroDom(event.value);
    this.modeloCliente.cod_postal = validacion ? event.value : "";
    this.validateUbicacion = validacion ? true : false;
    validacion ? this.validator.correctoInputRow(event) : this.validator.errorInputRow(event);
  }

  // registro final
  get validateToRegistro(): Boolean {
    const v_contacto = !this.modeloCliente.decideinfocontacto || (this.modeloCliente.decideinfocontacto && this.modeloCliente.listaContactoPersonal.length > 0);
    const v_credito = !this.modeloCliente.decideaceptcredito || (this.modeloCliente.decideaceptcredito && this.modeloCliente.token_monedaOrden != "" && this.modeloCliente.limite_credito != "" && this.modeloCliente.dias_pago_credito != 0 && this.validator.filtroNum(this.modeloCliente.dias_pago_credito));

    return this.validatePersonales && v_contacto && v_credito && this.validateUbicacion;
  }

  solicitaRegistroCliente() {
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
            this.modeloCliente.rfc_generico,
            this.modeloCliente.rfc,
            this.modeloCliente.id_tax,
            this.vClasificacionClient,
            this.vSubClasificacionClient,
            this.modeloCliente.name_client,
            this.modeloCliente.cuenta_contable,
            this.modeloCliente.comercial_nombre,
            this.modeloCliente.curp,
            this.modeloCliente.paistoken,
            this.modeloCliente.sitio_web,
            this.modeloCliente.tknRegimenFiscal,
            this.modeloCliente.decideinfocontacto,
            this.modeloCliente.listaContactoPersonal,
            false,
            this.modeloCliente.docSituacionFiscal,
            "",
            this.modeloCliente.docCumplimientoObFiscales,
            "",
            this.modeloCliente.docContratos,
            "",
            this.files_anexos,
            "",
            this.modeloCliente.decideaceptcredito,
            this.modeloCliente.token_monedaOrden,
            "monRegistro_decimales",
            this.modeloCliente.limite_credito,
            this.modeloCliente.dias_pago_credito,
            this.modeloCliente.comienzacomputo_credito,
            false,
            "",
            "",
            "",
            this.modeloCliente.emitirFactura,
            this.modeloCliente.classEntregaArtPago,
            this.modeloCliente.cod_postal,
            "",
            "",
            "",
            "",
            []
          ).subscribe(
            response => {
              let translate_response = this.translate.instant(response.message);
              if (response.status == "success") {
                Swal.fire({ position: "center", icon: "success", title: translate_response, showConfirmButton: false, timer: 3000 });
                this.comeBackPrincipalMenu();
              } else {
                Swal.fire({ position: "top-end", icon: "warning", title: translate_response, showConfirmButton: false, timer: 3000 });
              }
            },
            error => console.log(error)
          );
        }
      });
    }
  }

  activaLineaCreditoClient(event: any) {
    this.modeloCliente.decideaceptcredito = event.checked ? true : false;
    event.checked ? $("#decidecredito").removeClass("noneView") : $("#decidecredito").addClass("noneView");
    if (this.modeloCliente.decideaceptcredito && this.catalogo_monedas_api.length === 0) this.listarMonedas();
  }

  monedaChange(opcion: any) {
    var creditoMonedaClient = document.getElementById("creditoMonedaClient");
    const mnd = this.catalogo_monedas_api.find((row: any) => row._filtro_busqueda === opcion._filtro_busqueda);
    this.modeloCliente.token_monedaOrden = typeof mnd !== 'undefined' ? mnd.code : '';
    this.modeloCliente.decimales_monedaOrden = typeof mnd !== 'undefined' ? mnd.decimales : '';
    typeof mnd !== 'undefined' ? this.validator.correctoSelectBrowser(creditoMonedaClient) : this.validator.errorSelectBrowser(creditoMonedaClient);
  }
  
  keyupLimiteCredito(event: any) {
    const validacion = event.value != "" && this.validator.filtroNum(event.value);
    this.modeloCliente.limite_credito = validacion ? numeral(event.value).format('$0,0.00') : numeral("0.00").format('$0,0.00');
    validacion ? this.validator.correctoInputRow(event) : this.validator.errorInputRow(event);
  }

  keyupDiasPagoCredito(event: any) {
    const validacion = event.value != '' && this.validator.filtroNum(event.value);
    this.modeloCliente.dias_pago_credito = validacion ? event.value : 0;
    validacion ? this.validator.correctoInputRow(event) : this.validator.errorInputRow(event);
  }

  changeComienzaPagoClient(valor: any) {
    var creditoComiCompDeDiasDeCredClient = document.getElementById("creditoComiCompDeDiasDeCredClient");
    const c_pago = this.cred_comienza_cobro.find((row: any) => row.valor === valor);
    const validacion = valor != "" && typeof c_pago !== 'undefined' && this.validator.filtroAlfaNumerico(c_pago?.clave);
    this.modeloCliente.comienzacomputo_credito = validacion ? valor : '';
    validacion ? this.validator.correctoSelectBrowser(creditoComiCompDeDiasDeCredClient) : this.validator.errorSelectBrowser(creditoComiCompDeDiasDeCredClient);
  }
}
