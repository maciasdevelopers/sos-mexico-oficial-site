import { ChangeDetectorRef, Component, OnInit, ViewChild, ViewEncapsulation } from "@angular/core";
import { Usuarios } from "../../../../../../../modelos/Usuarios";
import { global } from "../../../../../../../servicios/shared/configuracion/global_ssic";
import { ClientesService } from "../../../../../../../servicios/modulo_ssic_ingresos/clientes.service";
import { InterfPais } from "../../../../../../../interfaces/interf-pais";
import { DireccionesService } from "../../../../../../../servicios/shared/catalogos/direcciones.service";
import { MonedasService } from "../../../../../../../servicios/shared/catalogos/monedas.service";
import { InterfPagoForma } from "../../../../../../../interfaces/interf-pago-forma";
import { FormaPagoService } from "../../../../../../../servicios/shared/catalogos/forma-pago.service";
import { ValidatorServService } from "../../../../../../../servicios/shared/forms/validator-serv.service";
import { TranslateService } from "@ngx-translate/core";
import { clienteModelo } from "../../../../../../../modelos/clientes/clienteModelo";
import { NgxFileDropEntry, FileSystemFileEntry, FileSystemDirectoryEntry } from "ngx-file-drop";
import Swal from "sweetalert2";
import { DomSanitizer, SafeResourceUrl, SafeUrl } from "@angular/platform-browser";
import { Html5QrcodeScanner, Html5Qrcode } from "html5-qrcode";
import { FormGroup, Validators, FormBuilder, NgForm } from '@angular/forms';
import { CountryISO } from 'ngx-material-intl-tel-input';
import { RegimenFiscalService } from "../../../../../../../servicios/shared/catalogos/regimen-fiscal.service";
import { ConfirmationService, MessageService } from "primeng/api";
import { Popover } from 'primeng/popover';
import { ComunicacionInternaService } from "../../../../../../../servicios/shared/communications/comunicacion-interna.service";
import { contactoDatosModelo } from "../../../../../../../modelos/clientes/contactoDatosModelo";
import { ListaPreciosServiceService } from "../../../../../../../servicios/modulo_ssic_ingresos/lista-precios-service.service";

@Component({
  selector: 'ingresos_registro_de_clientes_alta_nacional',
  templateUrl: './alta_cliente_mx.component.html',
  standalone: false,
  styleUrls: [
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
    './alta_cliente_mx.component.css'
  ],
  encapsulation: ViewEncapsulation.None,
  providers: [ConfirmationService]
})
export class AltaClienteMxComponent implements OnInit {
  public usuario: Usuarios;
  public modeloCliente: clienteModelo;

  // nuevo registro
  catalogo_listas_precios:any = [];
  AllRegFisArray: any = [];
  PfAllRegFisArray: any = [];
  PmAllRegFisArray: any = [];
  arraYpais: InterfPais[] = [];
  catalogo_monedas_api: any = [];
  credito_moneda_opcion = null;
  cred_comienza_cobro: any = [];

  public validateRfcExtBool: boolean = true;
  public validateIdTaxBool: boolean = true;
  public validateFoundClient: boolean = false;
  public cuenta_contable_preliminar: string = "";
  public cuenta_clave_anticipos_preliminar: string = "";

  public vClasificacionClient: string = "";
  public vSubClasificacionClient: string = "";
  public validatePersonales: boolean = false;
  public validateUbicacion: boolean = false;

  // datos generales
  public decisionEditNombre: boolean = false;

  // rfcs
  public rfcGenericoPF: string = "xaxx010101000";
  public rfcGenericoPM: string = "xax010101000";
  public rfcGenericoExt: string = "xexx010101000";

  // contacto
  separateDialCode = false;
  CountryISO = CountryISO.Mexico;
  preferredCountries: CountryISO[] = [CountryISO.Mexico, CountryISO.UnitedStates];
  phoneForm: FormGroup;
  tipos_telefonos: any = [];

  public viewMailContModal: boolean = false;
  public viewTelefonoContModal: boolean = false;
  public modeloContactoCL: contactoDatosModelo;

  public viewConstanciaSitFiscal: boolean = false;
  public viewConstanciaCumplimObligFisc: boolean = false;
  public viewConstanciaContratos: boolean = false;
  // informacion fiscal
  public files: NgxFileDropEntry[] = [];
  public files_anexos: any[] = [];
  // forma de cobro
  listaFormasCobro: InterfPagoForma[] = [];
  public viewEstadoCuentaDoc: boolean = false;

  public popUpAccept: string = "";
  public popUpReject: string = "";
  options = {};
  @ViewChild('frmAddClient') frmAddClient!: NgForm;
  @ViewChild('popOverMails') popOverMails!: Popover;
  @ViewChild('popOverPhone') popOverPhone!: Popover;

  constructor(
    private translate: TranslateService,
    private validator: ValidatorServService,
    private dirServ: DireccionesService,
    private _monedasServ: MonedasService,
    private _fcobro: FormaPagoService,
    private sanitizer: DomSanitizer,
    private _client: ClientesService,
    private _regimen: RegimenFiscalService,
    private relInterna: ComunicacionInternaService,
    private fb: FormBuilder,
    private confirmationService: ConfirmationService,
    private precServ:ListaPreciosServiceService,
    private cd: ChangeDetectorRef,
    private messageService: MessageService
  ) {
    this.usuario = new Usuarios(1, "", "", "", "", "", "", "", 1, 1, "", "", "", "");
    this.modeloContactoCL = new contactoDatosModelo('','','','','','',[],'','','',[]);
    this.modeloCliente = new clienteModelo(
      //datos generales
      "nacional", "", "", "", "", "", "", "", "",
      //datos comerciales
      "", "", "", "", "", "", "",
      //contacto
      false, [],
      //informacion fiscal
      false, "", 
      null, null, undefined as SafeResourceUrl | undefined, undefined as SafeUrl | undefined,
      null, null, undefined as SafeResourceUrl | undefined, undefined as SafeUrl | undefined,
      null, null, undefined as SafeResourceUrl | undefined, undefined as SafeUrl | undefined,
      //credito
      false, "MXN", 0, 0, 0, "",
      //forma de pago
      false, null, null, undefined as SafeResourceUrl | undefined, undefined as SafeUrl | undefined, "", "", "", "", "", "", "000-000-00000000000-0",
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
      { clave: 'El producto es entregado en las bodegas del cliente', valor: 'producto.entregado.bodegas.cliente' },
    ];
    this.listandoRegimenFiscal();
    this.catalogoListaPrecios();
  }

  listarMonedas() {
    this._monedasServ.getApiMonedasCatalogo().subscribe(
      response => {
        if (response.status == 'success') {
          //console.log(response.monedas);
          this.catalogo_monedas_api = response.monedas;
        }
      },
      error => {
        console.log(error);
      }
    );
  }

  catalogoListaPrecios(){
    this.precServ.getCatalogoListaPrecios().subscribe(
      response => {
        if (response.status == 'success') {
          this.catalogo_listas_precios = response.price_list;
        }
      },
      error => {
        console.log(error);
      }
    );
  }

  listandoRegimenFiscal() {
    this._regimen.getAllRegimenFiscal().subscribe((data) => {
      if (data.status == 'success') {
        this.AllRegFisArray = data.listRegFisc;
      }
      //console.log(this.AllRegFisArray);
    });

    this._regimen.getPfRegimenFiscal().subscribe((data) => {
      if (data.status == 'success') {
        this.PfAllRegFisArray = data.listRegFisc;
      }
      //console.log(this.PfAllRegFisArray);
    });

    this._regimen.getPmRegimenFiscal().subscribe((data) => {
      if (data.status == 'success') {
        this.PmAllRegFisArray = data.listRegFisc;
      }
      //console.log(this.PmAllRegFisArray);
    });
  }

  buscaCodPostalDipomex(event: any) {
    if (event.value != "" && event.value.length == 5) {
      this.validator.correctoInputRow(event);
      this.modeloCliente.dipomex_cod_postal_colonias = [];
      this.modeloCliente.dipomex_cod_postal_estado = "";
      this.modeloCliente.dipomex_cod_postal_municipio = "";
      this.modeloCliente.dipomex_cod_postal_cp = "";
      this.modeloCliente.dipomex_cod_postal_colonia_vinculada = "";

      this.dirServ.postCodPostalDipomex(event.value).subscribe(
        response => {
          if (response.status == "success") {
            //console.log(response.cod_postal);
            this.modeloCliente.dipomex_cod_postal_estado = response.cod_postal["estado"] + " (" + response.cod_postal["estado_abreviatura"] + ")";
            this.modeloCliente.dipomex_cod_postal_municipio = response.cod_postal["municipio"] != '---' ? response.cod_postal["municipio"] : this.translate.instant("unk_nown");
            this.modeloCliente.dipomex_cod_postal_cp = response.cod_postal["codigo_postal"];
            this.modeloCliente.dipomex_cod_postal_colonias = response.cod_postal["colonias"];
            if (response.cod_postal["colonias"].length == 1) {
              this.modeloCliente.dipomex_cod_postal_colonia_vinculada = response.cod_postal["colonias"][0];
              this.validateUbicacion = true;
            } else {
              this.validateUbicacion = false;
            }
          } else {
            this.validateUbicacion = false;
            Swal.fire({ position: "top-end", icon: "warning", title: this.translate.instant(response.message), showConfirmButton: false, timer: 3000, customClass: { popup: 'my-swal-zindex' } })
            if (response.message == "postal_empty") {
              this.modeloCliente.dipomex_cod_postal_estado = this.translate.instant("unk_nown");
              this.modeloCliente.dipomex_cod_postal_municipio = this.translate.instant("unk_nown");
              this.modeloCliente.dipomex_cod_postal_cp = this.translate.instant("unk_nown");
            }
          }
        },
        error => {
          console.log(error);
        }
      )
    } else {
      this.validator.errorInputRow(event)
    }
  }

  seleccionaColoniaCPDipomex(colonia_name: any) {
    const col_vinc = this.modeloCliente.dipomex_cod_postal_colonias.find((col: any) => col === colonia_name);
    const validacion = colonia_name != "" && this.validator.filtroAlfaNumerico(colonia_name) && typeof col_vinc !== 'undefined';
    this.modeloCliente.dipomex_cod_postal_colonia_vinculada = validacion ? colonia_name : '';
    this.validateUbicacion = validacion ? true : false;
  }

  tipoNacionalidadSelectClient(event: any, tipoClient: any, subtipoClient: any, botonAction: any) {
    $("#nacFisBtn").removeClass("active_chip");
    $("#nacMorBtn").removeClass("active_chip");
    $("#nacFisBtn").prop("disabled", false);
    $("#nacMorBtn").prop("disabled", false);

    $("#" + botonAction).addClass("active_chip");
    $("#" + botonAction).prop("disabled", true);

    var verif_rfcClient = document.getElementById("verif_rfcClient");
    this.validator.limpiaInput(verif_rfcClient);
    var verifNameCliente_reg = document.getElementById("verifNameCliente_reg");
    this.validator.limpiaInput(verifNameCliente_reg);

    this.vClasificacionClient = "nacional";
    this.modeloCliente.tipoClient = "nacional";

    if (subtipoClient == "clientFisica") {
      this.vSubClasificacionClient = "clientFisica";
      this.modeloCliente.subtipoClient = "clientFisica";
      this.modeloCliente.rfc_generico = this.rfcGenericoPF;
    } else if (subtipoClient == "clientMoral") {
      this.vSubClasificacionClient = "clientMoral";
      this.modeloCliente.subtipoClient = "clientMoral";
      this.modeloCliente.rfc_generico = this.rfcGenericoPM;
    }

    this.modeloCliente.rfc = "";
    this.modeloCliente.id_tax = "";
    this.modeloCliente.name_client = "";
  }

  keyupverif_rfcClient(event: any) {
    if (this.vSubClasificacionClient == "clientFisica") {
      const validacion_pfis = event.value != "" && this.validator.filtroRfcPersFisica(event.value) && event.value.length == 13;
      this.modeloCliente.rfc = validacion_pfis ? event.value : "";
      validacion_pfis ? this.validator.correctoInput(event, "Escriba su rfc con Homoclave") : this.validator.errorInput(event, "rfc del cliente no es correcto");
      if (event.value == "") {
        this.validator.errorInput(event, "Rfc incorrecto (13 caracteres Ej. ABCD000000XXX)");
      }
    }
    if (this.vSubClasificacionClient == "clientMoral") {
      const validacion_pfis = event.value != "" && this.validator.filtroRfcPersMoral(event.value) && event.value.length == 12;
      this.modeloCliente.rfc = validacion_pfis ? event.value : "";
      validacion_pfis ? this.validator.correctoInput(event, "Escriba su rfc con Homoclave") : this.validator.errorInput(event, "rfc del cliente no es correcto");
      if (event.value == "") {
        this.validator.errorInput(event, "Rfc incorrecto (13 caracteres Ej. ABCD000000XXX)");
      }
    }
  }

  checkNombreClient(valor: any) {
    const validacion = valor.value != "" && this.validator.filtroAlfaNumerico(valor.value) && valor.value.length >= 4;
    this.modeloCliente.name_client = validacion ? valor.value : "";
    validacion ? this.validator.correctoInput(valor, "Nombre completo / razón social del cliente") : this.validator.errorInput(valor, "Ingresa nombre completo / razón social del cliente");
  }

  especificacionesInputRfcClient() {
    if (this.modeloCliente.tipoClient != "" && this.modeloCliente.subtipoClient != "") {
      if (this.modeloCliente.subtipoClient == "clientFisica") {
        $("#lbl_cliente").html("Escriba su rfc con Homoclave (13 caracteres Ej. ABCD000000XXX)");
        $("#verif_rfcClient").attr("data-length", "13").attr("placeholder", "Ej. ABCD000000XXX").attr("maxlength", "13");
      } else if (this.modeloCliente.subtipoClient == "clientMoral") {
        $("#lbl_cliente").html("");
        $("#verif_rfcClient").attr("data-length", "12").attr("placeholder", "Ej. ABC000000XXX").attr("maxlength", "12");
      }
      $("#btnBuscaClientDB").removeClass("noneView");
    }
  }

  funtcBuscaClientDBNac() {
    let verifNameCliente_reg: any = document.getElementById("verifNameCliente_reg");
    let verif_rfcClient: any = document.getElementById("verif_rfcClient");
    var rfcKlient: any = this.modeloCliente.rfc != "" ? this.modeloCliente.rfc : this.modeloCliente.rfc_generico;

    const name_client_validacion = this.modeloCliente.name_client != "" && this.validator.filtroAlfaNumerico(this.modeloCliente.name_client) && this.modeloCliente.name_client.length >= 4;
    const name_frc_fisica = this.vSubClasificacionClient == "clientFisica" && this.validator.filtroRfcPersFisica(rfcKlient) && rfcKlient.length == 13;
    const name_frc_moral = this.vSubClasificacionClient == "clientMoral" && this.validator.filtroRfcPersMoral(rfcKlient) && rfcKlient.length == 12;

    if (this.vSubClasificacionClient == "") {
      this.messageService.add({ severity: 'error', summary: 'SOS-México informa: ', detail: 'Seleccione persona física o moral', life: 3000 });
      return;
    }

    if (this.vClasificacionClient != "" && this.vSubClasificacionClient != "" && this.vClasificacionClient == "nacional") {
      const valida_rfc_gral = rfcKlient != "" && (name_frc_fisica || name_frc_moral);
      if (name_client_validacion && valida_rfc_gral) {
        Swal.fire({
          title: this.translate.instant("swal_attenc"),
          text: this.vSubClasificacionClient == "clientFisica" ? "¿Su cliente es Persona Física?" : "¿Su cliente es Persona Moral?",
          icon: "warning",
          confirmButtonColor: "#388E3C",
          confirmButtonText: "Sí, verificar si se encuentra registrado",
          showCancelButton: true,
          cancelButtonColor: "#D32F2F",
        }).then((result) => {
          if (result.isConfirmed) {
            this.validaClientMySQL(this.modeloCliente.rfc_generico, this.modeloCliente.rfc, this.modeloCliente.name_client);
          }
        });
      } else {
        if (!name_client_validacion) {
          this.validator.errorInput(verifNameCliente_reg, "Ingresa nombre completo / razón social del cliente");
          this.messageService.add({ severity: 'error', summary: 'SOS-México informa: ', detail: 'Ingresa nombre del cliente', life: 3000 });
        }
        if (this.modeloCliente.rfc == "") {
          this.validator.errorInput(verif_rfcClient, "Inserta Rfc de su cliente");
          this.messageService.add({ severity: 'error', summary: 'SOS-México informa: ', detail: 'Debe registrar rfc', life: 3000 });
        }
        if (!name_frc_fisica) {
          this.validator.errorInput(verif_rfcClient, "Su rfc debe contener 13 caracteres");
          this.messageService.add({ severity: 'error', summary: 'SOS-México informa: ', detail: 'su RFC no es correcto', life: 3000 });
        }
        if (!name_frc_moral) {
          this.validator.errorInput(verif_rfcClient, "Su rfc debe contener 12 caracteres");
          this.messageService.add({ severity: 'error', summary: 'SOS-México informa: ', detail: 'su RFC no es correcto', life: 3000 });
        }
      }
    }
  }

  validaClientMySQL(rfc_generico:string,rfc:string,nombre:string) {
    this._client.comprobarRegistroClienteMXAllData(this.vClasificacionClient, this.vSubClasificacionClient, rfc_generico, rfc, nombre).subscribe(
      response => {
        let translate_response = this.translate.instant(response.message);
        if (response.status == "success") {
          Swal.fire({ position: "center", icon: "success", title: translate_response, showConfirmButton: false, timer: 3000 });
          this.validateFoundClient = true;
          this.modeloCliente.name_client = nombre;
          this.modeloCliente.rfc_back = rfc;
          this.modeloCliente.name_client_back = nombre;
          this.cuenta_contable_preliminar = response.cuenta_clave_preliminar;
          this.listandoRegimenFiscal();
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
    const validacion = valor.value != "" && valor.value.length >= 4 && this.validator.strFilter(valor.value) && valor.value != this.modeloCliente.name_client;
    this.modeloCliente.name_client_back = validacion ? valor.value : "";
    validacion ? this.validator.correctoInput(valor, "Nombre completo / razón social del cliente") : this.validator.errorInput(valor, "Ingresa nombre completo / razón social del cliente");
  }

  validaNewRfcClient(event: any) {
    if (this.vSubClasificacionClient == "clientFisica") {
      const validacion = event.value != "" && this.validator.filtroRfcPersFisica(event.value) && event.value.length == 13
      this.modeloCliente.rfc_back = validacion ? event.value : "";
      validacion ? this.validator.correctoInput(event, "Escriba su rfc con Homoclave") : this.validator.errorInput(event, "Rfc incorrecto (13 caracteres Ej. ABCD000000XXX)");
    } 
    
    if (this.vSubClasificacionClient == "clientMoral") {
      const validacion = event.value != "" && this.validator.filtroRfcPersMoral(event.value) && event.value.length == 12;
      this.modeloCliente.rfc_back = validacion ? event.value : "";
      validacion ? this.validator.correctoInput(event, "Escriba su rfc con Homoclave") : this.validator.errorInput(event, "Rfc incorrecto (12 caracteres Ej. ABC000000XXX)");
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
        this._client.comprobarRegistroClienteMXAllData(this.vClasificacionClient, this.vSubClasificacionClient, this.modeloCliente.rfc_generico, this.modeloCliente.rfc_back, this.modeloCliente.name_client_back).subscribe(
          response => {
            let translate_response = this.translate.instant(response.message);
            if (response.status == "success") {
              Swal.fire({ position: "center", icon: "success", title: translate_response, showConfirmButton: false, timer: 3000 });
              this.modeloCliente.name_client = this.modeloCliente.name_client_back;
              this.modeloCliente.rfc = this.modeloCliente.rfc_back;
              this.decisionEditNombre = false;
              this.cuenta_contable_preliminar = response.cuenta_clave_preliminar;
            } else {
              Swal.fire({ position: "top-end", icon: "warning", title: translate_response, showConfirmButton: false, timer: 3000 });
            }
          },
          error => {
            console.log(error);
          }
        );
      }
    });
  }

  comeBackPrincipalMenu() {
    this.validateFoundClient = false;
    this.vClasificacionClient = "nacional";
    this.vSubClasificacionClient = "";
    this.rfcGenericoPF = "xaxx010101000";
    this.rfcGenericoPM = "xax010101000";
    this.validatePersonales = false;
    this.validateUbicacion = false;

    this.modeloCliente = new clienteModelo(
      //datos generales
      "nacional", "", "", "", "", "", "", "", "",
      //datos comerciales
      "", "", "", "", "", "", "",
      //contacto
      false, [],
      //informacion fiscal
      false, "", 
      null, null, undefined as SafeResourceUrl | undefined, undefined as SafeUrl | undefined,
      null, null, undefined as SafeResourceUrl | undefined, undefined as SafeUrl | undefined,
      null, null, undefined as SafeResourceUrl | undefined, undefined as SafeUrl | undefined,
      //credito
      false, "MXN", 0, 0, 0, "",
      //forma de pago
      false, null, null, undefined as SafeResourceUrl | undefined, undefined as SafeUrl | undefined, "", "", "", "", "", "", "000-000-00000000000-0",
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

  keyupCurp(event: any) {
    const validacion = event.value != "" && /^[a-zA-Z0-9]+$/.test(event.value) && event.value.length == 18;
    this.modeloCliente.curp = validacion ? event.value : "";
    validacion ? this.validator.correctoInputRow(event) : this.validator.errorInputRow(event);
    this.validateAllPersonales();
  }

  changeSitioWeb(event: any) {
    const validacion = event.value != "" && this.validator.filtroUrl("https://" + event.value);
    this.modeloCliente.sitio_web = validacion ? event.value : '';
    validacion ? this.validator.correctoInputRow(event) : this.validator.errorInputRow(event);
    this.validateAllPersonales();
  }

  selectListaPrecios(lista_precios_id: any) {
    var selListaPrecios = document.getElementById("selListaPrecios");
    const lprec = this.catalogo_listas_precios.find((row: any) => row.token_lista_precios === lista_precios_id);
    const validacion = lista_precios_id != "" && typeof lprec !== 'undefined';
    this.modeloCliente.listaPreciosVinculada = validacion ? lprec.token_lista_precios : '';
    validacion ? this.validator.correctoSelectBrowser(selListaPrecios) : this.validator.errorSelectBrowser(selListaPrecios);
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

  validateAllPersonales() {
    var txtComercial_name: any = document.getElementById("txtnomCom_regPF");
    var txt_curp: any = document.getElementById("txtcurpPF_reg");
    var txtsitWebPF_reg: any = document.getElementById("txtsitWebPF_reg");
    var selRegimenFiscal: any = document.getElementById("selRegimenFiscal");

    this.validatePersonales = true;

    if (this.modeloCliente.comercial_nombre && !this.validator.strFilEmp(this.modeloCliente.comercial_nombre)) {
      this.validator.errorInputRow(txtComercial_name);
      this.validatePersonales = false;
      return;
    }

    if (this.modeloCliente.subtipoClient == "clientFisica" && this.modeloCliente.curp) {
      const OKCurp = /^[a-zA-Z0-9]+$/.test(this.modeloCliente.curp) && this.modeloCliente.curp.length == 18;
      if (!OKCurp) {
        this.validator.errorInputRow(txt_curp);
        this.validatePersonales = false;
      }
    }

    if (this.modeloCliente.sitio_web && !this.validator.filtroUrl("https://" + this.modeloCliente.sitio_web)) {
      this.validator.errorInputRow(txtsitWebPF_reg);
      this.validatePersonales = false;
    }

    if (!this.modeloCliente.tknRegimenFiscal) {
      this.validator.errorSelectBrowser(selRegimenFiscal);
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
    this.modeloContactoCL.contactoPaterno = validacion ? event.value : '';
    validacion ? this.validator.correctoInputRow(event) : this.validator.errorInputRow(event);
    this.validaFormContacto();
  }

  keyupPersContMaterno(event: any) {
    const validacion = event.value != "" && this.validator.strFilter(event.value) && event.value.length >= 2;
    this.modeloContactoCL.contactoMaterno = validacion ? event.value : '';
    validacion ? this.validator.correctoInputRow(event) : this.validator.errorInputRow(event);
    this.validaFormContacto();
  }

  keyupPersContNombres(event: any) {
    const validacion = event.value != "" && this.validator.strFilter(event.value) && event.value.length >= 2;
    this.modeloContactoCL.contactoNombres = validacion ? event.value : '';
    validacion ? this.validator.correctoInputRow(event) : this.validator.errorInputRow(event);
    this.validaFormContacto();
  }

  keyupPersContArea(event: any) {
    const validacion = event.value != '' && this.validator.strFilEmp(event.value);
    this.modeloContactoCL.contactoArea = validacion ? event.value : '';
    validacion ? this.validator.correctoInputRow(event) : this.validator.errorInputRow(event);
    this.validaFormContacto();
  }

  keyupPersContCargo(event: any) {
    const validacion = event.value != '' && this.validator.strFilEmp(event.value);
    this.modeloContactoCL.contactoCargo = validacion ? event.value : '';
    validacion ? this.validator.correctoInputRow(event) : this.validator.errorInputRow(event);
    this.validaFormContacto();
  }

  verModalContEmail() {
    this.viewMailContModal = true;
  }

  keyupPersContEmail(event: any) {
    const validacion = event.value != '' && this.validator.filtroCorreo(event.value);
    this.modeloContactoCL.emailContactoReg = validacion ? event.value : '';
    validacion ? this.validator.correctoInputRow(event) : this.validator.errorInputRow(event);
  }

  addMailContacto() {
    var contPersEmail: any = document.getElementById("contPersClientEmail");
    const validacion = this.modeloContactoCL.emailContactoReg != '' && this.validator.filtroCorreo(this.modeloContactoCL.emailContactoReg);
    if (validacion) {
      this.modeloContactoCL.contactoListMail.push({
        "email":this.modeloContactoCL.emailContactoReg
      });
      this.modeloContactoCL.emailContactoReg = '';
      this.validator.limpiaInputRow(contPersEmail);
      this.validaMailTelContacto();
    } else {
      this.validator.errorInputRow(contPersEmail);
      this.validaMailTelContacto();
    }
    this.cd.detectChanges();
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
        this.modeloContactoCL.contactoListMail.splice(position, 1);
        this.cd.detectChanges();
        if (this.modeloContactoCL.contactoListMail.length == 0) {
          this.validaMailTelContacto();
        }
        this.validaFormContacto();
      }
    });
  }

  verModalContTelefono() {
    this.viewTelefonoContModal = true;
  }

  telefonoTipoCont_regChange(valor:any) {
    var etiquetaCont_regClient = document.getElementById("etiquetaCont_regClient");
    const tip_tel = this.tipos_telefonos.find((row:any) => row.valor === valor);
    const validacion = valor != "" && this.validator.filtroAlfaNumerico(tip_tel?.valor) && typeof tip_tel !== 'undefined';
    this.modeloContactoCL.phoneContactoEtiqueta = validacion ? tip_tel.valor : '';
    validacion ? this.validator.correctoSelectBrowser(etiquetaCont_regClient) : this.validator.errorSelectBrowser(etiquetaCont_regClient);
    this.validaFormContacto();
  }

  probarTextPhone() {
    if (this.phoneForm.valid) {
      //console.log(this.phoneForm);
      //const phone = this.phoneForm.get('telefono')?.value;
      //console.log(this.phoneForm.value.telefono);
      const phone = this.phoneForm.value.telefono;
      if (phone) {
        //console.log('Número internacional:', phone.internationalNumber);
        //console.log('Número nacional:', phone.nationalNumber);
        //console.log('Código de país:', phone.countryCode);
        //console.log('Dial code:', phone.dialCode);
      }
    }
  }

  telefonoKeyupNumeroCont_reg(event: any) {
    var telefonoCliente = document.getElementById("txtTelefonoCont_regCliente");
    const phone = this.phoneForm.value.phone;
    const validacion = this.phoneForm.valid && phone.length >= 5 && this.validator.filtroPhone(phone);
    this.modeloContactoCL.phoneContactoPhoneNumber = validacion ? phone : '';
    validacion ? this.validator.correctoTelefonos(telefonoCliente) : this.validator.errorTelefonos(telefonoCliente);
    this.validaFormContacto();
  }

  telefonoKeyupExtension_reg(event: any) {
    const validacion = event.value != "" && event.value.length >= 1 && this.validator.filtroNum(event.value);
    this.modeloContactoCL.phoneContactoExtension = validacion ? event.value : '';
    validacion ? this.validator.correctoInputRow(event) : this.validator.errorInputRow(event);
    this.validaFormContacto();
  }

  get validaPhoneContacto(): Boolean {
    const valida_etiqueta = this.modeloContactoCL.phoneContactoEtiqueta != '' && this.validator.strFilter(this.modeloContactoCL.phoneContactoEtiqueta);
    const valida_Phone = this.modeloContactoCL.phoneContactoPhoneNumber != '';
    const valida_Ext = this.modeloContactoCL.phoneContactoExtension == '' || (this.modeloContactoCL.phoneContactoExtension != '' && this.validator.filtroPhone(this.modeloContactoCL.phoneContactoExtension));
    return valida_etiqueta && valida_Phone && valida_Ext;
  }

  addPhoneContacto() {
    var etiquetaCont_regClient: any = document.getElementById("etiquetaCont_regClient");
    var txtTelefonoCont_reg: any = document.getElementById("txtTelefonoCont_regClient");
    var txtExtension_reg: any = document.getElementById("txtExtension_regClient");
    this.modeloContactoCL.contactoListTelefono.push({
      "etiqueta": this.modeloContactoCL.phoneContactoEtiqueta,
      "telefono_complete": this.modeloContactoCL.phoneContactoPhoneNumber,
      "extension": this.modeloContactoCL.phoneContactoExtension,
    });
    this.modeloContactoCL.phoneContactoEtiqueta = '';
    this.modeloContactoCL.phoneContactoPhoneNumber = '';
    this.modeloContactoCL.phoneContactoExtension = '';
    this.validator.limpiaSelect(etiquetaCont_regClient);
    this.validator.limpiaInputRow(txtTelefonoCont_reg);
    this.validator.limpiaInputRow(txtExtension_reg);
    this.cd.detectChanges();
    this.validaMailTelContacto();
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
        this.modeloContactoCL.contactoListTelefono.splice(position, 1);
        this.cd.detectChanges();
        if (this.modeloContactoCL.contactoListTelefono.length == 0) {
          this.validaMailTelContacto();
        }
        this.validaFormContacto();
      }
    });
  }

  validaFormContacto() {
    var contPersPaterno: any = document.getElementById("contPersClientPaterno");
    var contPersMaterno: any = document.getElementById("contPersClientMaterno");
    var contPersNombres: any = document.getElementById("contPersClientNombres");
    var contPersArea: any = document.getElementById("contPersClientArea");
    var contPersCargo: any = document.getElementById("contPersClientCargo");

    const validacionContactoPaterno = this.modeloContactoCL.contactoPaterno != "" && this.validator.strFilter(this.modeloContactoCL.contactoPaterno) && this.modeloContactoCL.contactoPaterno.length >= 2;
    const validacionContactoMaterno = this.modeloContactoCL.contactoMaterno != "" && this.validator.strFilter(this.modeloContactoCL.contactoMaterno) && this.modeloContactoCL.contactoMaterno.length >= 2;
    const validacionContactoNombres = this.modeloContactoCL.contactoNombres != "" && this.validator.strFilter(this.modeloContactoCL.contactoNombres) && this.modeloContactoCL.contactoNombres.length >= 2;
    const validacionContactoArea = this.modeloContactoCL.contactoArea != "" && this.validator.strFilEmp(this.modeloContactoCL.contactoArea);
    const validacionContactoCargo = this.modeloContactoCL.contactoCargo != "" && this.validator.strFilEmp(this.modeloContactoCL.contactoCargo);
    const validacionContactoMailTelefono = this.modeloContactoCL.contactoListMail.length > 0 || this.modeloContactoCL.contactoListTelefono.length > 0;

    if (!validacionContactoPaterno) this.validator.errorInputRow(contPersPaterno);
    if (!validacionContactoMaterno) this.validator.errorInputRow(contPersMaterno);
    if (!validacionContactoNombres) this.validator.errorInputRow(contPersNombres);
    if (!validacionContactoArea) this.validator.errorInputRow(contPersArea);
    if (!validacionContactoCargo) this.validator.errorInputRow(contPersCargo);
    if (!validacionContactoMailTelefono) this.validaMailTelContacto();
  }

  get enableBtnContacto(): Boolean {
    const validacionContactoPaterno = this.modeloContactoCL.contactoPaterno != "" && this.validator.strFilter(this.modeloContactoCL.contactoPaterno) && this.modeloContactoCL.contactoPaterno.length >= 2;
    const validacionContactoMaterno = this.modeloContactoCL.contactoMaterno != "" && this.validator.strFilter(this.modeloContactoCL.contactoMaterno) && this.modeloContactoCL.contactoMaterno.length >= 2;
    const validacionContactoNombres = this.modeloContactoCL.contactoNombres != "" && this.validator.strFilter(this.modeloContactoCL.contactoNombres) && this.modeloContactoCL.contactoNombres.length >= 2;
    const validacionContactoArea = this.modeloContactoCL.contactoArea != '' && this.validator.strFilEmp(this.modeloContactoCL.contactoArea);
    const validacionContactoCargo = this.modeloContactoCL.contactoCargo != '' && this.validator.strFilEmp(this.modeloContactoCL.contactoCargo);
    const validacionContactoMailTelefono = this.modeloContactoCL.contactoListMail.length > 0 || this.modeloContactoCL.contactoListTelefono.length > 0;
    return validacionContactoPaterno && validacionContactoMaterno && validacionContactoNombres && validacionContactoArea && validacionContactoCargo && validacionContactoMailTelefono;
  }

  validaMailTelContacto() {
    var btnModalPersMailMain = document.getElementById("btnModalPersMailMain");
    var btnModalPersTelMain = document.getElementById("btnModalPersTelMain");
    this.modeloContactoCL.contactoListMail.length > 0 ? this.validator.contactoCorrectoBtn(btnModalPersMailMain) : this.validator.contactoErrorBtn(btnModalPersMailMain);
    this.modeloContactoCL.contactoListTelefono.length > 0 ? this.validator.contactoCorrectoBtn(btnModalPersTelMain) : this.validator.contactoErrorBtn(btnModalPersTelMain);
  }

  clickfunctionaddInfoContacto() {
    var contPersPaterno: any = document.getElementById("contPersClientPaterno");
    var contPersMaterno: any = document.getElementById("contPersClientMaterno");
    var contPersNombres: any = document.getElementById("contPersClientNombres");
    var contPersArea: any = document.getElementById("contPersClientArea");
    var contPersCargo: any = document.getElementById("contPersClientCargo");
    Swal.fire({
      title: this.translate.instant("swal_attenc"),
      text: this.translate.instant("swal_insert"),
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
          "paterno": this.modeloContactoCL.contactoPaterno,
          "materno": this.modeloContactoCL.contactoMaterno,
          "nombre": this.modeloContactoCL.contactoNombres,
          "area": this.modeloContactoCL.contactoArea,
          "cargo": this.modeloContactoCL.contactoCargo,
          "emails": [...this.modeloContactoCL.contactoListMail],
          "telefonos": [...this.modeloContactoCL.contactoListTelefono],
        });
        this.validator.limpiaInputRow(contPersPaterno);
        this.validator.limpiaInputRow(contPersMaterno);
        this.validator.limpiaInputRow(contPersNombres);
        this.validator.limpiaInputRow(contPersArea);
        this.validator.limpiaInputRow(contPersCargo);
        this.modeloContactoCL = new contactoDatosModelo('','','','','','',[],'','','',[]);
        this.cd.detectChanges();
      }
    });
  }

  toggleMails(event: any) {
    this.popOverMails.toggle(event);
  }

  togglePhone(event: any) {
    this.popOverPhone.toggle(event);
  }

  clickfunctiondeleteRegCont(index:number) {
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
        this.modeloCliente.listaContactoPersonal.splice(index, 1);
        this.cd.detectChanges();
      }
    });
  }

  // informacion fiscal
  decide_docs_fiscales(event: any) {
    this.modeloCliente.tiene_docs_fiscales = event.checked ? true : false;
    event.checked ? $("#decidedocs_fiscales").removeClass("noneView") : $("#decidedocs_fiscales").addClass("noneView");
  }

  cargaDocssitfiscal(e: any) {
    for (let i = 0; i < e.target.files.length; i++) {
      const archivoSitFiscal = e.target.files[i];
      if (archivoSitFiscal.size <= 2000000 && this.validator.filtroTipoArchivo(archivoSitFiscal.type)) {
        this.modeloCliente.typoSituacionFiscal = archivoSitFiscal.type;
        this.validator.correctoTR("#trDocSitFiscal");
        this.modeloCliente.docSituacionFiscal = archivoSitFiscal;
        const objectUrl = URL.createObjectURL(archivoSitFiscal);

        setTimeout(() => {
          this.regresaHtmlSitfiscal(objectUrl);
        });
      } else {
        this.validator.errorTR("#trDocSitFiscal");
        this.modeloCliente.typoSituacionFiscal = "";
        this.modeloCliente.htmlSituacionFiscalPdf = null;
        this.modeloCliente.htmlSituacionFiscalImg = null;
        if (archivoSitFiscal.size > 2000000) {
          this.messageService.add({ severity: 'error', summary: 'SOS-México informa: ', detail: 'Este documento excede el tamaño permitido (2MB)', life: 3000 });
        }
        if (!this.validator.filtroTipoArchivo(archivoSitFiscal.type)) {
          this.messageService.add({ severity: 'error', summary: 'SOS-México informa: ', detail: 'Formato de documento es incorrecto, debe ser Pdf ó imagenes tipo jpg o png', life: 3000 });
        }
      }
    }
  }

  verModalDocSitFiscal() {
    this.viewConstanciaSitFiscal = true;
  }

  regresaHtmlSitfiscal(objectUrl: string) {
    //this.modeloCliente.htmlSituacionFiscal = this.sanitizer.bypassSecurityTrustResourceUrl(text_document);
    if (this.modeloCliente.typoSituacionFiscal === 'application/pdf') {
      // Contexto de Resource URL para el <iframe>
      this.modeloCliente.htmlSituacionFiscalPdf = this.sanitizer.bypassSecurityTrustResourceUrl(objectUrl);
      this.modeloCliente.htmlSituacionFiscalImg = null;
    } else {
      // Contexto de URL normal para la etiqueta <img> (jpg, png, etc.)
      this.modeloCliente.htmlSituacionFiscalImg = this.sanitizer.bypassSecurityTrustUrl(objectUrl);
      this.modeloCliente.htmlSituacionFiscalPdf = null;
    }
    this.cd.detectChanges();
  }

  deleteDocSitfiscal() {
    var file_situacion_fiscal = document.getElementById("file_situacion_fiscal");
    this.modeloCliente.htmlSituacionFiscalPdf = null;
    this.modeloCliente.htmlSituacionFiscalImg = null;
    this.modeloCliente.docSituacionFiscal = null;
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

  cargaDocscumplimiento(e: any) {
    for (let i = 0; i < e.target.files.length; i++) {
      const archivoCumpObFisc = e.target.files[i];
      if (archivoCumpObFisc.size <= 2000000 && this.validator.filtroTipoArchivo(archivoCumpObFisc.type)) {
        this.modeloCliente.typoCumplimientoObFiscales = archivoCumpObFisc.type;
        this.validator.correctoTR("#trDocCumplimientoObFiscales");
        this.modeloCliente.docCumplimientoObFiscales = archivoCumpObFisc;
        const objectCumpObFiscUrl = URL.createObjectURL(archivoCumpObFisc);

        setTimeout(() => {
          this.regresaHtmlCumplimientoObFiscales(objectCumpObFiscUrl);
        });
      } else {
        this.validator.errorTR("#trDocCumplimientoObFiscales");
        this.modeloCliente.htmlCumplimientoObFiscalesPdf = null;
        this.modeloCliente.htmlCumplimientoObFiscalesImg = null;
        if (archivoCumpObFisc.size > 2000000) {
          this.messageService.add({ severity: 'error', summary: 'SOS-México informa: ', detail: 'Este documento excede el tamaño permitido (2MB)', life: 3000 });
        }
        if (!this.validator.filtroTipoArchivo(archivoCumpObFisc.type)) {
          this.messageService.add({ severity: 'error', summary: 'SOS-México informa: ', detail: 'Formato de documento es incorrecto, debe ser Pdf ó imagenes tipo jpg o png', life: 3000 });
        }
      }
    }
  }

  verModalDocCumplimObligFisc() {
    this.viewConstanciaCumplimObligFisc = true;
  }

  regresaHtmlCumplimientoObFiscales(objectUrl: string) {
    if (this.modeloCliente.typoCumplimientoObFiscales === 'application/pdf') {
      // Contexto de Resource URL para el <iframe>
      this.modeloCliente.htmlCumplimientoObFiscalesPdf = this.sanitizer.bypassSecurityTrustResourceUrl(objectUrl);
      this.modeloCliente.htmlCumplimientoObFiscalesImg = null;
    } else {
      // Contexto de URL normal para la etiqueta <img> (jpg, png, etc.)
      this.modeloCliente.htmlCumplimientoObFiscalesImg = this.sanitizer.bypassSecurityTrustUrl(objectUrl);
      this.modeloCliente.htmlCumplimientoObFiscalesPdf = null;
    }
    this.cd.detectChanges();
  }

  deleteDocCumplimientoObFiscales() {
    var file_cumplimiento_obfisc = document.getElementById("file_cumplimiento_obfisc");
    this.modeloCliente.htmlCumplimientoObFiscalesPdf = null;
    this.modeloCliente.htmlCumplimientoObFiscalesImg = null;
    this.modeloCliente.docCumplimientoObFiscales = null;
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

  cargaDocsContratos(e: any) {
    var local = this;
    for (let i = 0; i < e.target.files.length; i++) {
      const archivoContratos = e.target.files[i];
      if (archivoContratos.size <= 2000000 && this.validator.filtroTipoArchivo(archivoContratos.type)) {
        this.modeloCliente.typoContratos = archivoContratos.type;
        this.validator.correctoTR("#trDocContratos");
        this.modeloCliente.docContratos = archivoContratos;
        const objectUrl = URL.createObjectURL(archivoContratos);
        
        setTimeout(() => {
          this.regresaHtmlContratos(objectUrl);
        });
      } else {
        this.validator.errorTR("#trDocContratos");
        this.modeloCliente.htmlContratosPdf = null;
        this.modeloCliente.htmlContratosImg = null;
        if (archivoContratos.size > 2000000) {
          this.messageService.add({ severity: 'error', summary: 'SOS-México informa: ', detail: 'Este documento excede el tamaño permitido (2MB)', life: 3000 });
        }
        if (!this.validator.filtroTipoArchivo(archivoContratos.type)) {
          this.messageService.add({ severity: 'error', summary: 'SOS-México informa: ', detail: 'Formato de documento es incorrecto, debe ser Pdf ó imagenes tipo jpg o png', life: 3000 });
        }
      }
    }
  }

  verModalConstanciaContratos() {
    this.viewConstanciaContratos = true;
  }

  regresaHtmlContratos(objectUrl: string) {
    if (this.modeloCliente.typoContratos === 'application/pdf') {
      // Contexto de Resource URL para el <iframe>
      this.modeloCliente.htmlContratosPdf = this.sanitizer.bypassSecurityTrustResourceUrl(objectUrl);
      this.modeloCliente.htmlContratosImg = null;
    } else {
      // Contexto de URL normal para la etiqueta <img> (jpg, png, etc.)
      this.modeloCliente.htmlContratosImg = this.sanitizer.bypassSecurityTrustUrl(objectUrl);
      this.modeloCliente.htmlContratosPdf = null;
    }
    this.cd.detectChanges();
  }

  deleteDocContratos() {
    var file_contratos = document.getElementById("file_contratos");
    this.modeloCliente.htmlContratosPdf = null;
    this.modeloCliente.htmlContratosImg = null;
    this.modeloCliente.docContratos = null;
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

  public dropped(files: NgxFileDropEntry[]) {
    this.files = files;
    for (let i = 0; i < files.length; i++) {
      const droppedFile = files[i];
      if (droppedFile.fileEntry.isFile) {
        const fileEntry = droppedFile.fileEntry as FileSystemFileEntry;
        fileEntry.file((file: File) => {
          if (file.size <= 2000000 && this.validator.filtroTipoArchivo(file.type) == true) {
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

  // credito
  activaLineaCreditoClient(event: any) {
    this.modeloCliente.decideaceptcredito = event.checked ? true : false;
    event.checked ? $("#decidecredito").removeClass("noneView") : $("#decidecredito").addClass("noneView");
    if (this.modeloCliente.decideaceptcredito && this.catalogo_monedas_api.length === 0) this.listarMonedas();
  }

  monedaChange(opcion: any) {
    var creditoMonedaClient = document.getElementById("creditoMonedaClient");
    const mnd = this.catalogo_monedas_api.find((row: any) => row._filtro_busqueda === opcion._filtro_busqueda);
    this.modeloCliente.moneda_code = typeof mnd !== 'undefined' ? mnd.code : '';
    this.modeloCliente.moneda_decimales = typeof mnd !== 'undefined' ? mnd.decimales : '';
    typeof mnd !== 'undefined' ? this.validator.correctoSelectBrowser(creditoMonedaClient) : this.validator.errorSelectBrowser(creditoMonedaClient);
  }

  keyupLimiteCredito(event: any) {
    const validacion = event.value != "" && this.validator.filtroNum(event.value);
    this.modeloCliente.limite_credito = validacion ? event.value : 0;
    validacion ? this.validator.correctoInputRow(event) : this.validator.errorInputRow(event);
  }

  keypressLimiteCredito(event: any) {
    var clave = String.fromCharCode(!event.charCode ? event.which : event.charCode);
    if (!(/^[0-9$.,]+$/.test(clave))) {
      this.validator.deten(event);
    }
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

  // forma de pago
  tieneFormaCobroClient(event: any) {
    this.modeloCliente.decideformacobro = event.checked ? true : false;
    event.checked ? $("#decideformacobro").removeClass("noneView") : $("#decideformacobro").addClass("noneView");
    if (this.modeloCliente.decideformacobro && this.listaFormasCobro.length === 0) this.listFormaCobro();
  }

  listFormaCobro() {
    this._fcobro.getformapago().subscribe((data: InterfPagoForma[]) => {
      this.listaFormasCobro = data;
    });
  }

  changeFormaCobroAltaClient(event: any) {
    let fpag = this.listaFormasCobro.find((row: any) => row.forma === event.value);
    const validacion = event.value != "" && this.validator.filtroAlfaNumerico(event.value) && typeof fpag !== 'undefined';
    this.modeloCliente.tknFormaCobroClient = validacion ? fpag.token_formapago : "";
    validacion ? this.validator.correctoInputRow(event) : this.validator.errorInputRow(event);
    this.cd.detectChanges();
    if (!validacion) this.messageService.add({ severity: 'error', summary: 'SOS-México informa: ', detail: 'forma de cobro invalida, revisa tu información o comunicate a soporte', life: 3000 });
  }

  cargaDocsEstadoCuenta(e: any) {
    for (let i = 0; i < e.target.files.length; i++) {
      const archivoEstadoCuenta = e.target.files[i];
      if (archivoEstadoCuenta.size <= 2000000 && this.validator.filtroTipoArchivo(archivoEstadoCuenta.type) == true) {
        this.modeloCliente.typoEstadoCuenta = archivoEstadoCuenta.type;
        this.validator.correctoTR("#trDocEstadoCuenta");
        this.modeloCliente.docEstadoCuenta = archivoEstadoCuenta;
        const objectUrl = URL.createObjectURL(archivoEstadoCuenta);

        setTimeout(() => {
          this.regresaHtmlEstadoCuenta(objectUrl);
        });
      } else {
        this.validator.errorTR("#trDocEstadoCuenta");
        this.modeloCliente.typoEstadoCuenta = "";
        this.modeloCliente.htmlEstadoCuentaPdf = null;
        this.modeloCliente.htmlEstadoCuentaImg = null;
        if (archivoEstadoCuenta.size > 2000000) {
          this.messageService.add({ severity: 'error', summary: 'SOS-México informa: ', detail: 'Este documento excede el tamaño permitido (2MB)', life: 3000 });
        }
        if (!this.validator.filtroTipoArchivo(archivoEstadoCuenta.type)) {
          this.messageService.add({ severity: 'error', summary: 'SOS-México informa: ', detail: 'Formato de documento es incorrecto, debe ser Pdf ó imagenes tipo jpg o png', life: 3000 });
        }
      }
    }
  }

  regresaHtmlEstadoCuenta(objectUrl: string) {
    if (this.modeloCliente.typoEstadoCuenta === 'application/pdf') {
      // Contexto de Resource URL para el <iframe>
      this.modeloCliente.htmlEstadoCuentaPdf = this.sanitizer.bypassSecurityTrustResourceUrl(objectUrl);
      this.modeloCliente.htmlEstadoCuentaImg = null;
    } else {
      // Contexto de URL normal para la etiqueta <img> (jpg, png, etc.)
      this.modeloCliente.htmlEstadoCuentaImg = this.sanitizer.bypassSecurityTrustUrl(objectUrl);
      this.modeloCliente.htmlEstadoCuentaPdf = null;
    }
    this.cd.detectChanges();
  }

  verModalDocEstadoCuenta() {
    this.viewEstadoCuentaDoc = true;
  }

  deleteDocEstadoCuenta() {
    var file_estado_cuenta = document.getElementById("file_estado_cuenta");
    this.modeloCliente.htmlEstadoCuentaPdf = null;
    this.modeloCliente.htmlEstadoCuentaImg = null;
    this.modeloCliente.docEstadoCuenta = null;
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

  decideTipoReferenciaPago(event: any, referenciaPago: any) {
    $("#txtClabeInt").prop("checked", false);
    $("#txtConvenio").prop("checked", false);
    $("#txtLineaCap").prop("checked", false);

    if (referenciaPago != '' && this.validator.strFilEmp(referenciaPago)) {
      if (referenciaPago == "clabeInterbancaria") {
        this.modeloCliente.tipoReferenciaPago = 'ci';
      } else if (referenciaPago == "convenio") {
        this.modeloCliente.tipoReferenciaPago = 'co';
        this.modeloCliente.clabeInterbancariaPago = "000-000-00000000000-0";
      } else if (referenciaPago == "lineaCaptura") {
        this.modeloCliente.tipoReferenciaPago = 'lc';
        this.modeloCliente.clabeInterbancariaPago = "000-000-00000000000-0";
      }
      $(event).prop("checked", true);
    } else {
      this.modeloCliente.tipoReferenciaPago = "";
      this.messageService.add({ severity: 'error', summary: 'SOS-México informa: ', detail: 'Error en elección', life: 3000 });
    }
  }

  keyupClabeIntBanc_banco(event: any) {
    const validacion = event.value != '' && this.validator.filtroCuenta(event.value) && event.value.length == 3;
    this.modeloCliente.clabeInterbancariaBanco = validacion ? event.value : "";
    validacion ? this.validator.correctoInputRow(event) : this.validator.errorInputRow(event);
    this.llenaClabeInterbancaria();
  }

  keyupClabeIntBanc_plaza(event: any) {
    const validacion = event.value != '' && this.validator.filtroCuenta(event.value) && event.value.length == 3;
    this.modeloCliente.clabeInterbancariaPlaza = validacion ? event.value : "";
    validacion ? this.validator.correctoInputRow(event) : this.validator.errorInputRow(event);
    this.llenaClabeInterbancaria();
  }

  keyupClabeIntBanc_cuenta(event: any) {
    const validacion = event.value != '' && this.validator.filtroCuenta(event.value) && event.value.length == 11;
    this.modeloCliente.clabeInterbancariaCuenta = validacion ? event.value : "";
    validacion ? this.validator.correctoInputRow(event) : this.validator.errorInputRow(event);
    this.llenaClabeInterbancaria();
  }

  keyupClabeIntBanc_control(event: any) {
    const validacion = event.value != '' && this.validator.filtroCuenta(event.value) && event.value.length == 1;
    this.modeloCliente.clabeInterbancariaControl = validacion ? event.value : "";
    validacion ? this.validator.correctoInputRow(event) : this.validator.errorInputRow(event);
    this.llenaClabeInterbancaria();
  }

  llenaClabeInterbancaria() {
    const valida_clabeIntbBanco = this.modeloCliente.clabeInterbancariaBanco != '' && this.validator.filtroCuenta(this.modeloCliente.clabeInterbancariaBanco) && this.modeloCliente.clabeInterbancariaBanco.length == 3;
    const valida_clabeIntbPlaza = this.modeloCliente.clabeInterbancariaPlaza != '' && this.validator.filtroCuenta(this.modeloCliente.clabeInterbancariaPlaza) && this.modeloCliente.clabeInterbancariaPlaza.length == 3;
    const valida_clabeIntbCuenta = this.modeloCliente.clabeInterbancariaCuenta != '' && this.validator.filtroCuenta(this.modeloCliente.clabeInterbancariaCuenta) && this.modeloCliente.clabeInterbancariaCuenta.length == 11;
    const valida_clabeIntbControl = this.modeloCliente.clabeInterbancariaControl != '' && this.validator.filtroCuenta(this.modeloCliente.clabeInterbancariaControl) && this.modeloCliente.clabeInterbancariaControl.length == 1;
    const allClabeInterbancaria = valida_clabeIntbBanco && valida_clabeIntbPlaza && valida_clabeIntbCuenta && valida_clabeIntbControl;
    this.modeloCliente.clabeInterbancariaPago = allClabeInterbancaria ? this.modeloCliente.clabeInterbancariaBanco + '-' + this.modeloCliente.clabeInterbancariaPlaza + '-' + this.modeloCliente.clabeInterbancariaCuenta + '-' + this.modeloCliente.clabeInterbancariaControl : "000-000-00000000000-0";
  }

  keypressClabeIntBanc(event: any) {
    var clave = String.fromCharCode(!event.charCode ? event.which : event.charCode);
    if (!/^[0-9]*$/.test(clave)) {
      this.validator.deten(event);
    }
  }

  // facturacion
  emitirFactAntesDespues(event: any) {
    this.modeloCliente.emitirFactura = event.checked == true;
  }

  entregaDeProdAntesDespues(event: any) {
    this.modeloCliente.classEntregaArtPago = event.checked == true;
  }

  // ubicacion nacional
  keyupCPostal_EstName(event: any) {
    const validacion = event.value != "" && this.validator.filtroAlfaNumerico(event.value);
    this.modeloCliente.new_cod_postal_estado_name = validacion ? event.value : '';
    validacion ? this.validator.correctoInputRow(event) : this.validator.errorInputRow(event);
  }

  keyupCPostal_Municipio(event: any) {
    const validacion = event.value != "" && this.validator.filtroAlfaNumerico(event.value);
    this.modeloCliente.new_cod_postal_municipio = validacion ? event.value : '';
    validacion ? this.validator.correctoInputRow(event) : this.validator.errorInputRow(event);
  }

  keyupCPostal_CP(event: any) {
    const validacion = event.value != "" && this.validator.filtroNum(event.value) && event.value.length == 5;
    this.modeloCliente.new_cod_postal_cp = validacion ? event.value : '';
    validacion ? this.validator.correctoInputRow(event) : this.validator.errorInputRow(event);
  }

  keyupCPostal_Colonia(event: any) {
    const validacion = event.value != "" && this.validator.filtroAlfaNumerico(event.value);
    this.modeloCliente.new_cod_postal_colonia_vinculada = validacion ? event.value : '';
    validacion ? this.validator.correctoInputRow(event) : this.validator.errorInputRow(event);
  }

  get validateCPostalDesconocido(): boolean {
    const validanewcp_estado = this.modeloCliente.new_cod_postal_estado_name != "" && this.validator.filtroAlfaNumerico(this.modeloCliente.new_cod_postal_estado_name);
    const validanewcp_municipio = this.modeloCliente.new_cod_postal_municipio != "" && this.validator.filtroAlfaNumerico(this.modeloCliente.new_cod_postal_municipio);
    const validanewcp_cpostal = this.modeloCliente.new_cod_postal_cp != "" && this.validator.filtroNum(this.modeloCliente.new_cod_postal_cp) && this.modeloCliente.new_cod_postal_cp.length == 5;
    const validanewcp_colonia = this.modeloCliente.new_cod_postal_colonia_vinculada != "" && this.validator.filtroAlfaNumerico(this.modeloCliente.new_cod_postal_colonia_vinculada);

    return validanewcp_estado && validanewcp_municipio && validanewcp_cpostal && validanewcp_colonia;
  }

  addListPostalPrime(event: Event) {
    this.popUpAccept = this.translate.instant("swal_yes_insert");
    this.popUpReject = this.translate.instant("swal_cancel");
    this.confirmationService.confirm({
      target: event.currentTarget as EventTarget,
      message: this.translate.instant("swal_insert"),
      icon: 'pi pi-exclamation-triangle',
      rejectButtonProps: { label: 'Cancel', severity: 'secondary', outlined: true },
      acceptButtonProps: { label: 'Save' },
      accept: () => {
        this.messageService.add({ severity: 'info', summary: 'Confirmed', detail: 'You have accepted', life: 3000 });
        this.modeloCliente.listnewdireccionNac.push({
          "estado": this.modeloCliente.new_cod_postal_estado_name,
          "municipio": this.modeloCliente.new_cod_postal_municipio,
          "codigo_postal": this.modeloCliente.new_cod_postal_cp,
          "colonia": this.modeloCliente.new_cod_postal_colonia_vinculada
        });
        this.validateUbicacion = true;
        this.validator.limpiaInputRow(document.getElementById("newDipoMexEstado"));
        this.validator.limpiaInputRow(document.getElementById("newDipoMexMunicipio"));
        this.validator.limpiaInputRow(document.getElementById("newDipoMexCP"));
        this.validator.limpiaInputRow(document.getElementById("newDipoMexColonia"));
        this.modeloCliente.new_cod_postal_estado_name = "";
        this.modeloCliente.new_cod_postal_municipio = "";
        this.modeloCliente.new_cod_postal_cp = "";
        this.modeloCliente.new_cod_postal_colonia_vinculada = "";
      }
    });
  }

  deleteListCPostal(event: Event, posicion: any) {
    this.popUpAccept = this.translate.instant("swal_yes_delete");
    this.popUpReject = this.translate.instant("swal_cancel");
    this.confirmationService.confirm({
      target: event.currentTarget as EventTarget,
      message: this.translate.instant("swal_delete"),
      icon: 'pi pi-exclamation-triangle',
      rejectButtonProps: { label: 'Cancel', severity: 'secondary', outlined: true },
      acceptButtonProps: { label: 'Save' },
      accept: () => {
        this.modeloCliente.listnewdireccionNac.splice(posicion, 1);
        if (this.modeloCliente.listnewdireccionNac.length == 0) {
          this.validateUbicacion = false;
        }
      }
    });
  }

  // registro final
  //get validateToRegistro(): Boolean {
  //  const v_contacto = !this.modeloCliente.decideinfocontacto || (this.modeloCliente.decideinfocontacto && this.modeloCliente.listaContactoPersonal.length > 0);
  //  const v_fiscales = !this.modeloCliente.tiene_docs_fiscales || (this.modeloCliente.tiene_docs_fiscales && this.modeloCliente.docSituacionFiscal != null && this.modeloCliente.docCumplimientoObFiscales != null);
  //  const v_credito = !this.modeloCliente.decideaceptcredito || (this.modeloCliente.decideaceptcredito && this.modeloCliente.moneda_code != "" && this.modeloCliente.limite_credito > 0 && this.modeloCliente.dias_pago_credito != 0 && this.validator.filtroNum(this.modeloCliente.dias_pago_credito));
  //  const v_fpag = !this.modeloCliente.decideformacobro || (this.modeloCliente.decideformacobro && this.modeloCliente.tknFormaCobroClient != "" && this.modeloCliente.docEstadoCuenta != null && this.modeloCliente.docSituacionFiscal != null && this.modeloCliente.tipoReferenciaPago != '' && this.validator.strFilEmp(this.modeloCliente.tipoReferenciaPago));
  //  return this.validatePersonales && v_contacto && v_fiscales && v_credito && v_fpag && this.validateUbicacion;
  //}
  /*get validateToRegistro(): Boolean {
    if (!this.validatePersonales) {
      return false;
    }

    if (this.modeloCliente.decideinfocontacto && this.modeloCliente.listaContactoPersonal.length == 0) {
      return false;
    }

    if (this.modeloCliente.tiene_docs_fiscales && !this.modeloCliente.docSituacionFiscal && !this.modeloCliente.docCumplimientoObFiscales && !this.modeloCliente.docContratos) {
      return false;
    }

    if (this.modeloCliente.decideaceptcredito && (this.modeloCliente.moneda_code == "" || this.modeloCliente.limite_credito == 0 || this.modeloCliente.dias_pago_credito == 0 || !this.validator.filtroNum(this.modeloCliente.dias_pago_credito))) {
      return false;
    }

    if (this.modeloCliente.decideformacobro && this.modeloCliente.tknFormaCobroClient == "") {
      return false;
    }

    if (this.modeloCliente.decideformacobro && this.modeloCliente.tknFormaCobroClient == "RkxGMTRidG44ZWJJYVh0dUlDK1o4Zz09OjoxMjM0NTY3ODEyMzQ1Njc4") {
      const tipoReferencia = this.modeloCliente.tipoReferenciaPago != '' && this.validator.strFilEmp(this.modeloCliente.tipoReferenciaPago);
      //this.modeloCliente.clabeInterbancariaPago = "000-000-00000000000-0";
      if (!this.modeloCliente.docEstadoCuenta || !tipoReferencia) {
        return false;
      }
      if (this.modeloCliente.tipoReferenciaPago == 'ci' && this.modeloCliente.clabeInterbancariaPago == '') {
        return false;
      }
    }

    if (!this.validateUbicacion) {
      return false;
    }

    return true;
  }*/
  get validateToRegistro(): boolean {
    // 1. Validaciones base generales
    const baseValido = this.validatePersonales && this.validateUbicacion;
    if (!baseValido) return false;
  
    // 2. Bloque de contacto
    const v_contacto = !this.modeloCliente.decideinfocontacto || 
      (this.modeloCliente.listaContactoPersonal.length > 0);
  
    // 3. Bloque fiscal (incluyendo docContratos que estaba en la opción 2)
    const v_fiscales = !this.modeloCliente.tiene_docs_fiscales ||  (
      this.modeloCliente.docSituacionFiscal != null || 
      this.modeloCliente.docCumplimientoObFiscales != null || 
      this.modeloCliente.docContratos != null
    );
  
    // 4. Bloque de crédito
    const v_credito = !this.modeloCliente.decideaceptcredito || (
      this.modeloCliente.moneda_code !== "" && 
      this.modeloCliente.limite_credito > 0 && 
      this.modeloCliente.dias_pago_credito !== 0 && 
      this.validator.filtroNum(this.modeloCliente.dias_pago_credito)
    );
  
    // 5. Bloque de forma de cobro / pago (con la regla especial del token)
    let v_fpag = true;
    if (this.modeloCliente.decideformacobro) {
      if (this.modeloCliente.tknFormaCobroClient === "") {
        v_fpag = false;
      } else if (this.modeloCliente.tknFormaCobroClient === "RkxGMTRidG44ZWJJYVh0dUlDK1o4Zz09OjoxMjM0NTY3ODEyMzQ1Njc4") {
        const tipoReferenciaValido = this.modeloCliente.tipoReferenciaPago !== '' && 
          this.validator.strFilEmp(this.modeloCliente.tipoReferenciaPago);
        
        const clabeValida = this.modeloCliente.tipoReferenciaPago !== 'ci' || 
          this.modeloCliente.clabeInterbancariaPago !== '';
  
        v_fpag = tipoReferenciaValido && clabeValida;
      }
    }
  
    // Resultado final consolidado
    return v_contacto && v_fiscales && v_credito && v_fpag;
  }
  
  solicitaRegistroCliente(form:{reset:() => void;}): void {
    if (this.validatePersonales && this.validateUbicacion) {
      Swal.fire({
        title: this.translate.instant("swal_attenc"),
        text: this.translate.instant("swal_insert"),
        icon: "warning",
        confirmButtonColor: "#388E3C",
        confirmButtonText: this.translate.instant("swal_yes_insert"),
        showCancelButton: true,
        cancelButtonColor: "#D32F2F",
      }).then((result) => {
        if (result.isConfirmed) {
          this._client.clienteMXRegistrar(
            this.modeloCliente.rfc_generico,
            this.modeloCliente.rfc,
            this.vClasificacionClient,
            this.vSubClasificacionClient,
            this.modeloCliente.name_client,
            
            this.modeloCliente.comercial_nombre,
            this.modeloCliente.curp,
            this.modeloCliente.sitio_web,
            this.modeloCliente.listaPreciosVinculada,
            this.modeloCliente.tknRegimenFiscal,
            
            this.modeloCliente.decideinfocontacto,
            this.modeloCliente.listaContactoPersonal,

            this.modeloCliente.tiene_docs_fiscales,
            this.modeloCliente.docSituacionFiscal,
            global.imagenUrlClFrvQrFiscal,

            this.modeloCliente.docCumplimientoObFiscales,
            global.imagenUrlClFrvQrCumplim,

            this.modeloCliente.docContratos,
            global.imagenUrlClFrvQrContratos,
            
            this.files_anexos,
            this.modeloCliente.noCargaDocsFiscalesRazon,

            this.modeloCliente.decideaceptcredito,
            this.modeloCliente.moneda_code,
            this.modeloCliente.limite_credito,
            this.modeloCliente.dias_pago_credito,
            this.modeloCliente.comienzacomputo_credito,

            this.modeloCliente.decideformacobro,
            this.modeloCliente.tknFormaCobroClient,
            this.modeloCliente.tipoReferenciaPago,
            this.modeloCliente.clabeInterbancariaPago,
            this.modeloCliente.docEstadoCuenta,//
            this.modeloCliente.emitirFactura,
            this.modeloCliente.classEntregaArtPago,

            this.modeloCliente.dipomex_cod_postal_estado,
            this.modeloCliente.dipomex_cod_postal_municipio,
            this.modeloCliente.dipomex_cod_postal_cp,
            this.modeloCliente.dipomex_cod_postal_colonia_vinculada,
            this.modeloCliente.listnewdireccionNac
          ).subscribe(
            response => {
              //console.log(response.message);
              let translate_response = this.translate.instant(response.message);
              if (response.status == "success") {
                this.messageService.add({ severity: 'success', summary: 'SOS-México informa: ', detail: translate_response, life: 3000 });
                this.comeBackPrincipalMenu();
                form.reset();
                this.frmAddClient.resetForm();
                this.relInterna.mensajeClienteRegistro("registro aprobado");
              }
              if (response.status == "error") {
                this.messageService.add({ severity: 'error', summary: 'SOS-México informa: ', detail: translate_response, life: 3000 });
              }
            },
            error => console.log(error)
          );
        }
      });
    }
  }
}
