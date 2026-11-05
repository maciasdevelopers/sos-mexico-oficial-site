import { ChangeDetectorRef, Component, Input, OnInit } from '@angular/core';
import { ServiciosService } from '../../../../../../servicios/ssic/servicios.service';
import { MonedasService } from '../../../../../../servicios/monedas.service';
import { FormaPagoService } from '../../../../../../servicios/ssic/forma-pago.service';
import { DomSanitizer } from '@angular/platform-browser';
import { TranslateService } from '@ngx-translate/core';
import { ClientesService } from '../../../../../../servicios/ssic/clientes.service';
import { ValidatorServService } from '../../../../../../servicios/validator-serv.service';
import { RegimenFiscalService } from '../../../../../../servicios/regimen-fiscal.service';
import { FormBuilder, FormGroup, Validators } from '@angular/forms';
import { PaisService } from '../../../../../../servicios/ssic/pais.service';
import { DireccionesService } from '../../../../../../servicios/ssic/direcciones.service';
import { CountryISO } from 'ngx-material-intl-tel-input';
import { PhoneNumberUtil, PhoneNumberFormat } from 'google-libphonenumber';
import Swal from 'sweetalert2';
import { InterfPagoForma } from '../../../../../../interfaces/interf-pago-forma';
import { InterfUmedida } from '../../../../../../interfaces/interf-umedida';
import { InterfPais } from '../../../../../../interfaces/interf-pais';
import numeral from 'numeral';
import { contactoDatosModelo } from '../../../../../../modelos/clientes/contactoDatosModelo';
import { MessageService } from 'primeng/api';
import { Html5QrcodeScanner, Html5Qrcode } from "html5-qrcode";
import { global } from '../../../../../../servicios/global_ssic';
import { NgxFileDropEntry, FileSystemFileEntry, FileSystemDirectoryEntry } from "ngx-file-drop";
import { clientesDocFiscalModelo } from '../../../../../../modelos/clientesDocFiscalModelo';
//<qrcode [qrdata]="'Tu cadena de datos'" [width]="256" [errorCorrectionLevel]="'M'"></qrcode> imports QRCodeComponent,

@Component({
  selector: 'ingresos_cliente_info',
  standalone: false,
  templateUrl: './clientes-info.html',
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
    './clientes-info.css'
  ]
})
export class ClientesInfo implements OnInit{
  AllRegFisArray:any = [];
  PfAllRegFisArray:any = [];
  PmAllRegFisArray:any = [];
  arrayMonedas:any = [];
  arrayUmedida: InterfUmedida[] = [];
  arraYpais: InterfPais[] = [];
  arraycolonias:any = [];
  arraycpostales:any = [];
  listaFormasCobroIn: InterfPagoForma[] = [];
  public imagenPerfilPdfFiscal:any;
  public imagenPerfilPdfEstCuenta:any;
  nuevo_contacto_form:any = [{"paterno":"","materno":"","nombre":"","area":"","cargo":"","emails":"","telefonos":""}]; 
  nuevoContactoPhone:string = "";
  nuevoContactoEmails:string = "";
  
  public tokenInfoCliente:string = "";
  detalleClienteArray:any = [];

  //contacto
  tipos_telefonos: any = [];
  public viewMailContModal: boolean = false;
  public viewTelefonoContModal: boolean = false;

  public modeloContactoCL: contactoDatosModelo;
  //public personal_contacto_paterno:string = "";
  //public personal_contacto_materno:string = "";
  //public personal_contacto_nombres:string = "";
  //public personal_contacto_area:string = "";
  //public personal_contacto_cargo:string = "";
  //public personal_contacto_email:string = "";
  //contPersMailList:any = []; 
  //public personal_contacto_phone_etiqueta:string = "";
  //public personal_contacto_phone_numero:string = "";
  //public personal_contacto_phone_extension:string = "";
  //contPersTelefonoList:any = []; 

  public clientContactoRegistNewEMail:string = "";
  public clientContactoRegistNewPhoneEtiqueta:string = "";
  public clientContactoRegistNewPhoneNumero:string = "";
  public clientContactoRegistNewPhoneExtension:string = "";

  separateDialCode = false;
  CountryISO = CountryISO.Mexico;
  preferredCountries: CountryISO[] = [CountryISO.Mexico, CountryISO.UnitedStates];
  formInsideData: FormGroup;
  existingPhoneNumber: string = '+1234567890';

  //documentación fiscal 
  public modeloDocFiscalesCL: clientesDocFiscalModelo;
  // informacion fiscal
  public files: NgxFileDropEntry[] = [];
  public files_anexos: any[] = [];

  //creditos
  public decideaceptcredito:boolean = false; 
  cred_comienza_cobro: any = [];

  public decideformacobroDetail:boolean = false;
  public bool_valida_creditos:boolean = false;

  //ubicacion
  editUbicacionSeccion:string = "";
  public cod_postal:string = "";
  //dipomex
  public dipomex_cod_postal_estado:string = "---";
  public dipomex_cod_postal_municipio:string = "---";
  public dipomex_cod_postal_cp:string = "---";
  public dipomex_cod_postal_colonias:any = [];
  public dipomex_cod_postal_colonia_vinculada:string = "";
  public validaCPNew:boolean = false;
  listnewdireccionNac:any = [];
  options = {};
  public validateDipoMexUbica:boolean = false;

  constructor(
    //private renderer: Renderer2,
    private dirServ:DireccionesService,
    private _pais:PaisService,
    private _servicioServ:ServiciosService,
    private monedasServ: MonedasService,
    private _fpago: FormaPagoService,
    private sanitizer:DomSanitizer,
    private translate:TranslateService,
    private _clientServ: ClientesService,
    private validator: ValidatorServService,
    private _monedasServ: MonedasService,
    private _regimen:RegimenFiscalService,
    private fb: FormBuilder,
    private cd: ChangeDetectorRef,
    private messageService: MessageService
  ) {
    this.modeloContactoCL = new contactoDatosModelo('','','','','','',[],'','','',[]);
    this.modeloDocFiscalesCL = new clientesDocFiscalModelo(false, "", null, null, null, null, null, null, null, null, null);
    this.formInsideData = this.fb.group({
      phone: ['', [Validators.required]],
      regimen_fiscal: null,
    });
  }

  @Input() set desglose_info_cliente(valor: string){
    if (valor) {
      this.tokenInfoCliente = valor;
      this.extraerClienteData();
    }
  }

  ngOnInit(): void {
    this.listFormaCobro();
    this.listarMonedas();
    this.reg_fiscal_all();
    this.reg_fiscal_pf();
    this.reg_fiscal_pm();
    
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
  }

  reg_fiscal_all(){
    this._regimen.getAllRegimenFiscal().subscribe((data) => {
      if (data.status == 'success') {
        this.AllRegFisArray = data.listRegFisc;
      }
      console.log(this.AllRegFisArray);
    });
  }

  reg_fiscal_pf(){
    this._regimen.getPfRegimenFiscal().subscribe((data) => {
      if (data.status == 'success') {
        this.PfAllRegFisArray = data.listRegFisc;
      }
      console.log(this.PfAllRegFisArray);
    });
  }

  reg_fiscal_pm(){
    this._regimen.getPmRegimenFiscal().subscribe((data) => {
      if (data.status == 'success') {
        this.PmAllRegFisArray = data.listRegFisc;
      }
      console.log(this.PmAllRegFisArray);
      //
    });
  }

  listFormaCobro(){
    this._fpago.getformapago().subscribe((data:InterfPagoForma[]) => {
      this.listaFormasCobroIn = data;
      console.log(this.listaFormasCobroIn);
    })
  }

  extraerClienteData(){
    const phoneUtil = PhoneNumberUtil.getInstance();
    const parsedPhone = phoneUtil.parseAndKeepRawInput(this.existingPhoneNumber);
    const formattedPhone = phoneUtil.format(parsedPhone, PhoneNumberFormat.E164);
    this.detalleClienteArray = [];
    this._clientServ.getViewcliente(this.tokenInfoCliente).subscribe(
      response => {
        if (response.status == 'success') {
          console.log(response.datosCliente);
          this.detalleClienteArray = response.datosCliente;

          this.detalleClienteArray.forEach((cli:any) => {
            //this.imagenPerfilPdfFiscal = this.sanitizer.bypassSecurityTrustHtml(cli.const_sit_fiscal);
            //this.imagenPerfilPdfEstCuenta = this.sanitizer.bypassSecurityTrustHtml(cli.forma_cobro_preferencial[0]['doc_estado_cuenta']);

           this.formInsideData.patchValue({
              regimen_fiscal: cli.regimen_fiscal_token// prv.regimen_fiscal_descripcion
            });
            
            console.log(cli.nombre_cliente_edit.length);
            cli.contacto_registrado.forEach((cont:any) => {
              cont.telefonos.forEach((tels:any) => {
                console.log(tels.telefono);
                tels.phoneForm = this.fb.group({phone: [formattedPhone, [Validators.required]]});
                tels.phoneForm.get('phone')?.setValue(tels.telefono);
              });
              for (let b = 0; b < cont.telefonos.length; b++) {
                const tel = cont.telefonos[b];
              }
            });
  
            cli.tiene_contacto_registrado ? $("#decideinfocontacto").removeClass("noneView") : $("#decideinfocontacto").addClass("noneView");
            cli.tieneCreditoAsignado ? $("#decidecredito").removeClass("noneView") : $("#decidecredito").addClass("noneView");
            cli.forma_cobro_pref_tiene ? $("#decideformacobroDetail").removeClass("noneView") : $("#decideformacobroDetail").addClass("noneView");
  
            cli.ubicaciones.forEach((ubica:any) => {
              if (ubica.adicional == "api") {
                this.dipomex_cod_postal_colonias.length = 0;
                this.dipomex_cod_postal_estado = "";
                this.dipomex_cod_postal_municipio = "";
                this.dipomex_cod_postal_cp = "";
                this.dipomex_cod_postal_colonia_vinculada = "";
                this.dipomexGetCodPostal(ubica.c_postal_edit,ubica.colonia_edit);
              }
            });
          });
        }
      },
      error => {
        console.log(error);
      }
    );
  }

  dipomexGetCodPostal(c_postal_edit:any,colonia_edit:any){
    this.dirServ.postCodPostalDipomex(c_postal_edit).subscribe(
      response => {
        if (response.status == "success") {
          console.log(response.cod_postal);
          response.cod_postal.forEach((postalCode:any) => {
            this.dipomex_cod_postal_estado = postalCode.estado+" ("+postalCode.estado_abreviatura+")";
            this.dipomex_cod_postal_municipio = postalCode.municipio != '---' ? postalCode.municipio : this.translate.instant("unk_nown");
            this.dipomex_cod_postal_cp = postalCode.codigo_postal;
  
            this.dipomex_cod_postal_colonia_vinculada = postalCode.colonias.find((col:any) => col === colonia_edit);
  
            this.dipomex_cod_postal_colonias = postalCode.colonias;
            if (postalCode.colonias.length == 1) {
              this.dipomex_cod_postal_colonia_vinculada = postalCode.colonias[0];
              this.validateDipoMexUbica = true;
            } else {
              this.dipomex_cod_postal_colonia_vinculada = "";
              this.validateDipoMexUbica = false;
            }
          });
        } else {
          this.validateDipoMexUbica = false;
          Swal.fire({position:"top-end",icon: "warning",title: this.translate.instant(response.message),showConfirmButton:false,timer: 3000})
          if (response.message == "postal_empty") {
            this.dipomex_cod_postal_estado = this.translate.instant("unk_nown");
            this.dipomex_cod_postal_municipio = this.translate.instant("unk_nown");
            this.dipomex_cod_postal_cp = this.translate.instant("unk_nown");
          }
        }
      },
      error => {
        console.log(error);
      }
    );
  }

  validaNewNombreClient(valor:any,clientInfo:any){
    clientInfo.nombre_cliente_edit = valor.value;
    const validacion = valor.value != "" && valor.value.length >= 4 && this.validator.strFilter(valor.value) && valor.value != clientInfo.nombre_cliente; 
    validacion ? this.validator.correctoInput(valor,"Nombre completo / razón social del cliente") : this.validator.errorInput(valor,"Ingresa nombre completo / razón social del cliente");
  }

  validaNewRfcClient(event:any,clientInfo:any){
    clientInfo.rfc_client_edit = event.value;
    if (clientInfo.subClasificacionSimple == "PF") {
      const validacion = event.value != "" && this.validator.filtroRFCGeneral(event.value) && event.value.length == 13 && event.value != clientInfo.rfc_client;
      validacion ? this.validator.correctoInput(event,"Escriba su rfc con Homoclave") : this.validator.errorInput(event,"Rfc incorrecto (13 caracteres Ej. ABCD000000XXX)");
    }
    if (clientInfo.subClasificacionSimple == "PM") {
      const validacion = event.value != "" && this.validator.filtroRFCGeneral(event.value) && event.value.length == 12 && event.value != clientInfo.rfc_client;
      validacion ? this.validator.correctoInput(event,"Escriba su rfc con Homoclave") : this.validator.errorInput(event,"Rfc incorrecto (12 caracteres Ej. ABC000000XXX)");
    }
  }

  validaNewTaxIdClient(event:any,clientInfo:any){
    clientInfo.tax_id_client_edit = event.value;
    const validacion = event.value != "" && event.value.length >= 9 && event.value.length <= 40 && this.validator.strFilEmp(event.value) && event.value != clientInfo.tax_id_client;
    validacion ? this.validator.correctoInput(event,"Escriba Tax ID del cliente") : this.validator.errorInput(event,"Tax ID del cliente no es correcto");
  }

  keyupComercialName(event:any,clientInfo:any){
    clientInfo.nombre_comercial_edit = event.value;
    const validacion = event.value != "" && this.validator.strFilEmp(event.value) && event.value != clientInfo.nombre_comercial;
    validacion ? this.validator.correctoInputRow(event) : this.validator.errorInputRow(event);
  }

  changeSitioWeb(event:any,clientInfo:any){
    clientInfo.sitio_web_edit = event.value;
    const validacion = event.value != "" && this.validator.filtroUrl("https://"+event.value) && event.value != clientInfo.sitio_web;
    validacion ? this.validator.correctoInputRow(event) : this.validator.errorInputRow(event);
  }

  changeRegimenFiscal(token_regimen_fiscal:any,clientInfo:any){
    var selRegimenFiscal = document.getElementById("selRegimenFiscal");
    const regfis = this.AllRegFisArray.find((row:any) => row.token_regimen_fiscal === token_regimen_fiscal);
    clientInfo.regimen_fiscal_token_edit = regfis.token_regimen_fiscal;

    const validacion = token_regimen_fiscal != "" && this.validator.filtroAlfaNumerico(regfis?.regimen) && typeof regfis !== 'undefined' && clientInfo.regimen_fiscal_token_edit != clientInfo.regimen_fiscal_token;
    validacion ? this.validator.correctoSelectBrowser(selRegimenFiscal) : this.validator.errorSelectBrowser(selRegimenFiscal);
  }

  validaGeneralesCliente(clientInfo:any){
    return (
      (clientInfo.nombre_cliente_edit == '' || clientInfo.nombre_cliente_edit == clientInfo.nombre_cliente) &&
      (clientInfo.rfc_client == clientInfo.rfc_client_edit) && 
      (clientInfo.id_tax_back == '' || clientInfo.id_tax == clientInfo.id_tax_back) &&
      (clientInfo.nombre_comercial_edit == '' || clientInfo.nombre_comercial_edit == clientInfo.nombre_comercial) &&
      (clientInfo.sitio_web_edit == '' || clientInfo.sitio_web_edit == clientInfo.sitio_web) &&
      (clientInfo.regimen_fiscal_token_edit == '' || clientInfo.regimen_fiscal_token_edit == clientInfo.regimen_fiscal_token)
    );
  }

  guardaNew_DataCliente(clientInfo:any){
    //token_cliente:any,clasificacion:any,subClasificacion:any,rfc_client:any,tax_id_client:any,nombre_cliente_edit:any,nombre_comercial_edit:any,sitio_web_edit:any,regimen_fiscal_token_edit:any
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
        this._clientServ.updateGeneralesCliente(clientInfo).subscribe(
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
              //this.listaGeneralClientes();
              //this.listaMXClientes();
              //this.listaEXTClientes();
              this.extraerClienteData();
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

  decideocupaContacto(event:any){
    event.checked == true ? $("#decideinfocontacto").removeClass("noneView") : $("#decideinfocontacto").addClass("noneView");
    this.detalleClienteArray[0]["tiene_contacto_registrado_edit"] = event.checked == true ? true : false;
  }

  //contactos registrados
  contRegistradoApePaterno(contacto:any,event:any){
    contacto.paterno_edit = event.value;
    const validacion = event.value != "" && this.validator.strFilter(event.value) && event.value.length >= 4 && event.value != contacto.paterno;
    validacion ? this.validator.correctoInputRow(event) : this.validator.errorInputRow(event);
  }

  contRegistradoApeMaterno(contacto:any,event:any){
    contacto.materno_edit = event.value;
    const validacion = event.value != "" && this.validator.strFilter(event.value) && event.value.length >= 4 && event.value != contacto.materno;
    validacion ? this.validator.correctoInputRow(event) : this.validator.errorInputRow(event);
  }

  contRegistradoNombres(contacto:any,event:any){
    contacto.nombre_edit = event.value;
    const validacion = event.value != "" && this.validator.strFilter(event.value) == true && event.value.length >= 3 && event.value != contacto.nombre;
    validacion ? this.validator.correctoInputRow(event) : this.validator.errorInputRow(event);
  }

  contRegistradoArea(contacto:any,event:any){
    contacto.area_contacto_edit = event.value;
    const validacion = event.value != '' && this.validator.strFilEmp(event.value) == true && event.value != contacto.area_contacto;
    validacion ? this.validator.correctoInputRow(event) : this.validator.errorInputRow(event);
  }

  contRegistradoCargo(contacto:any,event:any){
    contacto.cargo_contacto_edit = event.value;
    const validacion = event.value != '' && this.validator.strFilEmp(event.value) == true && event.value != contacto.cargo_contacto;
    validacion ? this.validator.correctoInputRow(event) : this.validator.errorInputRow(event);
  }

  validaBtnUpdateContPers(contacto:any): boolean{
    return (
      contacto.paterno_edit != contacto.paterno ||
      contacto.materno_edit != contacto.materno ||
      contacto.nombre_edit != contacto.nombre ||
      contacto.area_contacto_edit != contacto.area_contacto ||
      contacto.cargo_contacto_edit != contacto.cargo_contacto
    );
  }

  guardaNombresContacto(token_cliente:any,token_contacto:any,paterno_edit:any,materno_edit:any,nombre_edit:any,area_contacto_edit:any,cargo_contacto_edit:any){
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
        this._clientServ.updateGeneralesContactoCliente(token_cliente,token_contacto,paterno_edit,materno_edit,nombre_edit,area_contacto_edit,cargo_contacto_edit).subscribe(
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
              //this.listaGeneralClientes();
              //this.listaMXClientes();
              //this.listaEXTClientes();
              this.extraerClienteData();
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
        );
      }
    })  
  }

  verEmails(contacto:any) {
    contacto.ver_correos = contacto.ver_correos ? false : true;
  }

  contRegistradoNewEmail(event:any){
    const validacion = event.value != '' && this.validator.filtroCorreo(event.value);
    this.clientContactoRegistNewEMail = validacion ? event.value : '';
    validacion ? this.validator.correctoInputRow(event) : this.validator.errorInputRow(event);
  }

  addMailContacto(token_cliente:any,token_contacto:any) {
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
        this._clientServ.agregaEMailContactoCliente(token_cliente,token_contacto,this.clientContactoRegistNewEMail).subscribe(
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
              //this.listaGeneralClientes();
              //this.listaMXClientes();
              //this.listaEXTClientes();
              this.extraerClienteData();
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
        );
      }
    });
  }

  contactoEmailListMailEdit(mail:any,event:any){
    mail.correo_edit = event.value;
    const validacion = event.value != '' && this.validator.filtroCorreo(event.value) == true && event.value != mail.correo;
    validacion ? this.validator.correctoInputRow(event) : this.validator.errorInputRow(event);
  }

  updateEMailContacto(token_cliente:any,token_contacto:any,token_correo:any,correo:any) {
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
        this._clientServ.updateEMailContactoCliente(token_cliente,token_contacto,token_correo,correo).subscribe(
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
              //this.listaGeneralClientes();
              //this.listaMXClientes();
              //this.listaEXTClientes();
              this.extraerClienteData();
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
        );
      }
    });
  }

  deleteEMailContacto(token_cliente:any,token_contacto:any,token_correo:any) {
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
        this._clientServ.deleteEMailContactoCliente(token_cliente,token_contacto,token_correo).subscribe(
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
              //this.listaGeneralClientes();
              //this.listaMXClientes();
              //this.listaEXTClientes();
              this.extraerClienteData();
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
        );
      }
    });
  }

  verTelefonos(contacto:any) {
    contacto.ver_telefonos = contacto.ver_telefonos ? false : true;
  }

  contRegistradoNewPhoneTipo(valor:any){
    var newTelContRegistradoEtiqueta = document.getElementById("newTelContRegistradoEtiqueta");
    const tip_tel = this.tipos_telefonos.find((row:any) => row.valor === valor);
    const validacion = valor != "" && this.validator.filtroAlfaNumerico(tip_tel?.valor) && typeof tip_tel !== 'undefined';
    this.clientContactoRegistNewPhoneEtiqueta = validacion ? tip_tel.valor : '';
    validacion ? this.validator.correctoSelectBrowser(newTelContRegistradoEtiqueta) : this.validator.errorSelectBrowser(newTelContRegistradoEtiqueta);
  }

  contRegistradoNewPhoneProbar(){
    if (this.formInsideData.valid) {
      console.log(this.formInsideData);
      //const phone = this.formInsideData.get('telefono')?.value;
      console.log(this.formInsideData.value.telefono);
      const phone = this.formInsideData.value.telefono;
      if (phone) {
        console.log('Número internacional:', phone.internationalNumber);
        console.log('Número nacional:', phone.nationalNumber);
        console.log('Código de país:', phone.countryCode);
        console.log('Dial code:', phone.dialCode);
      }
    }
  }

  contRegistradoNewPhoneNumero(event:any){
    var txtTelefonoForContRegClient = document.getElementById("txtTelefonoForContRegClient");
    const phone = this.formInsideData.value.phone;
    const validacion = this.formInsideData.valid && phone.length >= 5 && this.validator.filtroPhone(phone);
    this.clientContactoRegistNewPhoneNumero = validacion ? phone : '';
    validacion ? this.validator.correctoTelefonos(txtTelefonoForContRegClient) : this.validator.errorTelefonos(txtTelefonoForContRegClient);
  }

  contRegistradoNewPhoneExtension(event:any){
    const validacion = event.value != "" && event.value.length >= 1 && this.validator.filtroNum(event.value);
    this.clientContactoRegistNewPhoneExtension = validacion ? event.value : '';
    validacion ? this.validator.correctoInputRow(event) : this.validator.errorInputRow(event);
  }

  addPhoneContacto(token_cliente:any,token_contacto:any) {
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
        var etiquetaCont_regClient:any = document.getElementById("etiquetaCont_regClient");
        var txtTelefonoCont_reg:any = document.getElementById("txtTelefonoCont_regClient");
        var txtExtension_reg:any = document.getElementById("txtExtension_regClient");
        if ((this.clientContactoRegistNewPhoneEtiqueta != '' && this.validator.strFilter(this.clientContactoRegistNewPhoneEtiqueta) == true) && this.clientContactoRegistNewPhoneNumero != '' && 
          ((this.clientContactoRegistNewPhoneExtension == '') || (this.clientContactoRegistNewPhoneExtension != '' && this.clientContactoRegistNewPhoneExtension.length >= 1 && this.validator.filtroNum(this.clientContactoRegistNewPhoneExtension) == true))) {

          this._clientServ.agregaPhoneContactoCliente(token_cliente,token_contacto,this.clientContactoRegistNewPhoneEtiqueta,this.clientContactoRegistNewPhoneNumero,this.clientContactoRegistNewPhoneExtension).subscribe(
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
                this.clientContactoRegistNewPhoneEtiqueta = '';
                this.clientContactoRegistNewPhoneNumero = '';
                this.clientContactoRegistNewPhoneExtension = '';
                this.validator.limpiaSelect(etiquetaCont_regClient);
                this.validator.limpiaInputRow(txtTelefonoCont_reg);
                this.validator.limpiaInputRow(txtExtension_reg);
                //this.listaGeneralClientes();
                //this.listaMXClientes();
                //this.listaEXTClientes();
                this.extraerClienteData();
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
          );

        } else {
          if(this.clientContactoRegistNewPhoneEtiqueta == '' || this.validator.strFilter(this.clientContactoRegistNewPhoneEtiqueta) == false){
            this.validator.errorInputRow(etiquetaCont_regClient);
          }
          if(this.clientContactoRegistNewPhoneNumero == ''){
            this.validator.errorInputRow(txtTelefonoCont_reg);
          }
        }
      }
    });
  }

  contactoPhoneListTipoEdit(tel:any,event:any){
    tel.etiqueta_edit = event.value;
    const validacion = event.value != "" && event.value.length >= 1 && this.validator.filtroAlfaNumerico(event.value) && event.value != tel.etiqueta;
    validacion ? this.validator.correctoInputRow(event) : this.validator.errorInputRow(event);
  }

  contactoPhoneListProbar(tel:any){
    const phoneNumber = tel.phoneForm.get('phone')?.value;
    tel.telefono_edit = phoneNumber;

    if (tel.phoneForm.valid) {
      const phoneNumber = tel.phoneForm.get('phone')?.value;
      console.log('Número de teléfono registrado:',phoneNumber);
    }
  }

  contactoPhoneListNumeroEdit(tel:any,event:any,index:number){
    var telefonoCliente = document.getElementById("contactoTelefonoEditar"+index);
    const phoneNumber = tel.phoneForm.get('phone')?.value;
    tel.telefono_edit = phoneNumber;

    const validacion = event.value != "" && event.value.length >= 5 && this.validator.filtroPhone(event.value) == true && tel.phoneForm.valid && tel.telefono_edit != tel.telefono;
    validacion ? this.validator.correctoTelefonos(telefonoCliente) : this.validator.errorTelefonos(telefonoCliente);
  }

  contactoPhoneListExtensionEdit(tel:any,event:any){
    tel.extension_edit = event.value;
    const validacion = event.value != "" && event.value.length >= 1 && this.validator.filtroNum(event.value) == true && event.value != tel.extension;
    validacion ? this.validator.correctoInputRow(event) : this.validator.errorInputRow(event);
  }

  validaBtnUpdateTelContPers(tel:any): boolean{
    return (
      tel.etiqueta_edit != tel.etiqueta ||
      tel.telefono_edit != tel.telefono ||
      tel.extension_edit != tel.extension
    );
  }

  updatePhoneContacto(token_cliente:any,token_contacto:any,token_telefono:any,etiqueta:any,numero_telefono:any,extension:any) {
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
        this._clientServ.updatePhoneContactoCliente(token_cliente,token_contacto,token_telefono,etiqueta,numero_telefono,extension).subscribe(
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
              //this.listaGeneralClientes();
              //this.listaMXClientes();
              //this.listaEXTClientes();
              this.extraerClienteData();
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
        );
      }
    });
  }

  deletePhoneContacto(token_cliente:any,token_contacto:any,token_telefono:any) {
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
        this._clientServ.deletePhoneContactoCliente(token_cliente,token_contacto,token_telefono).subscribe(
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
              //this.listaGeneralClientes();
              //this.listaMXClientes();
              //this.listaEXTClientes();
              this.extraerClienteData();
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
        );
      }
    });
  }

  //registro de nuevos contactos
  nuevoContactoClienteApePaterno(event:any){
    const validacion = event.value != "" && this.validator.strFilter(event.value) && event.value.length >= 2;
    this.modeloContactoCL.contactoPaterno = validacion ? event.value : '';
    validacion ? this.validator.correctoInputRow(event) : this.validator.errorInputRow(event);
  }

  nuevoContactoClienteApeMaterno(event:any){
    const validacion = event.value != "" && this.validator.strFilter(event.value) && event.value.length >= 2;
    this.modeloContactoCL.contactoMaterno = validacion ? event.value : '';
    validacion ? this.validator.correctoInputRow(event) : this.validator.errorInputRow(event);
  }

  nuevoContactoClienteNombres(event:any){
    const validacion = event.value != "" && this.validator.strFilter(event.value) && event.value.length >= 2;
    this.modeloContactoCL.contactoNombres = validacion ? event.value : '';
    validacion ? this.validator.correctoInputRow(event) : this.validator.errorInputRow(event);
  }

  nuevoContactoClienteArea(event:any){
    const validacion = event.value != '' && this.validator.strFilEmp(event.value);
    this.modeloContactoCL.contactoArea = validacion ? event.value : '';
    validacion ? this.validator.correctoInputRow(event) : this.validator.errorInputRow(event);
  }

  nuevoContactoClienteCargo(event:any){
    const validacion = event.value != '' && this.validator.strFilEmp(event.value);
    this.modeloContactoCL.contactoCargo = validacion ? event.value : '';
    validacion ? this.validator.correctoInputRow(event) : this.validator.errorInputRow(event);
  }

  verModalContEmail() {
    this.viewMailContModal = true;
  }

  nuevoContactoClienteEmail(event:any){
    const validacion = event.value != '' && this.validator.filtroCorreo(event.value);
    this.modeloContactoCL.emailContactoReg = validacion ? event.value : '';
    validacion ? this.validator.correctoInputRow(event) : this.validator.errorInputRow(event);
  }

  nuevoContactoClienteAddEmail(){
    var contPersEmail:any = document.getElementById("contPersClientNewEmail");
    const validacion = this.modeloContactoCL.emailContactoReg != '' && this.validator.filtroCorreo(this.modeloContactoCL.emailContactoReg);
    if (validacion) {
      this.modeloContactoCL.contactoListMail.push(this.modeloContactoCL.emailContactoReg);
      this.modeloContactoCL.emailContactoReg = '';
      this.validator.limpiaInputRow(contPersEmail);
    } else {
      this.validator.errorInputRow(contPersEmail);
    }
  }

  nuevoContactoClienteDeleteEmail(position:any) {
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
        this.modeloContactoCL.contactoListMail.splice(position,1);
      }
    });
  }

  verModalContTelefono() {
    this.viewTelefonoContModal = true;
  }

  nuevoContactoClienteTelefonoTipo(valor:any){
    var etiquetaCont_regClient = document.getElementById("etiquetaCont_regClient");
    const tip_tel = this.tipos_telefonos.find((row:any) => row.valor === valor);
    const validacion = valor != "" && this.validator.filtroAlfaNumerico(tip_tel?.valor) && typeof tip_tel !== 'undefined';
    this.modeloContactoCL.phoneContactoEtiqueta = validacion ? tip_tel.valor : '';
    validacion ? this.validator.correctoSelectBrowser(etiquetaCont_regClient) : this.validator.errorSelectBrowser(etiquetaCont_regClient);
  }

  probarNewTextPhone(){
    if (this.formInsideData.valid) {
      console.log(this.formInsideData);
      //const phone = this.formInsideData.get('telefono')?.value;
      console.log(this.formInsideData.value.telefono);
      const phone = this.formInsideData.value.telefono;
      if (phone) {
        console.log('Número internacional:', phone.internationalNumber);
        console.log('Número nacional:', phone.nationalNumber);
        console.log('Código de país:', phone.countryCode);
        console.log('Dial code:', phone.dialCode);
      }
    }
  }

  nuevoContactoClienteTelefonoNumero(event:any){
    var telefonoCliente = document.getElementById("txtTelefonoNewCont_regClient");
    const phone = this.formInsideData.value.phone;
    const validacion = this.formInsideData.valid && phone.length >= 5 && this.validator.filtroPhone(phone);
    this.modeloContactoCL.phoneContactoPhoneNumber = validacion ? phone : '';
    validacion ? this.validator.correctoTelefonos(telefonoCliente) : this.validator.errorTelefonos(telefonoCliente);
  }

  nuevoContactoClienteTelefonoExtension(event:any){
    const validacion = event.value != "" && event.value.length >= 1 && this.validator.filtroNum(event.value);
    this.modeloContactoCL.phoneContactoExtension = validacion ? event.value : '';
    validacion ? this.validator.correctoInputRow(event) : this.validator.errorInputRow(event);
  }

  get validaPhoneContacto(): Boolean {
    const valida_etiqueta = this.modeloContactoCL.phoneContactoEtiqueta != '' && this.validator.strFilter(this.modeloContactoCL.phoneContactoEtiqueta);
    const valida_Phone = this.modeloContactoCL.phoneContactoPhoneNumber != '';
    const valida_Ext = this.modeloContactoCL.phoneContactoExtension == '' || (this.modeloContactoCL.phoneContactoExtension != '' && this.validator.filtroPhone(this.modeloContactoCL.phoneContactoExtension));
    return valida_etiqueta && valida_Phone && valida_Ext;
  }

  addPhoneNewContacto() {
    var etiquetaCont_regClient:any = document.getElementById("etiquetaNewCont_regClient");
    var txtTelefonoCont_reg:any = document.getElementById("txtTelefonoNewCont_regClient");
    var txtExtension_reg:any = document.getElementById("txtExtensionNewCont_regClient");
    this.modeloContactoCL.contactoListTelefono.push({
      "etiqueta":this.modeloContactoCL.phoneContactoEtiqueta,
      "telefono_complete":this.modeloContactoCL.phoneContactoPhoneNumber,
      "extension":this.modeloContactoCL.phoneContactoExtension,
    });
    this.modeloContactoCL.phoneContactoEtiqueta = '';
    this.modeloContactoCL.phoneContactoPhoneNumber = '';
    this.modeloContactoCL.phoneContactoExtension = '';
    this.validator.limpiaSelect(etiquetaCont_regClient);
    this.validator.limpiaInputRow(txtTelefonoCont_reg);
    this.validator.limpiaInputRow(txtExtension_reg);
  }

  deleteNewPhoneContacto(position:any) {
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
        this.modeloContactoCL.contactoListTelefono.splice(position,1);
      }
    });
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

  registraNuevoContacto(token_cliente:any) {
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
        this._clientServ.registraNuevoContactoCliente(
          token_cliente,
          this.modeloContactoCL.contactoPaterno,
          this.modeloContactoCL.contactoMaterno,
          this.modeloContactoCL.contactoNombres,
          this.modeloContactoCL.contactoArea,
          this.modeloContactoCL.contactoCargo,
          this.modeloContactoCL.contactoListMail,
          this.modeloContactoCL.contactoListTelefono
        ).subscribe(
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
              //this.listaGeneralClientes();
              //this.listaMXClientes();
              //this.listaEXTClientes();
              this.extraerClienteData();

              this.modeloContactoCL = new contactoDatosModelo('','','','','','',[],'','','',[]);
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
          error => {console.log(error);}
        );
      }
    })
  }

  verNewTelefonosReg(contacto:any) {
    this.nuevoContactoPhone = this.nuevoContactoPhone === contacto ? null : contacto;
  }

  verNewEmailsReg(contacto:any) {
    this.nuevoContactoEmails = this.nuevoContactoEmails === contacto ? null : contacto;
  }

  // informacion fiscal
  decide_docs_fiscales(event: any) {
    this.detalleClienteArray[0]["tiene_docs_fiscales_edit"] = event.checked == true ? true : false;
    event.checked ? $("#decidedocs_fiscales").removeClass("noneView") : $("#decidedocs_fiscales").addClass("noneView");
  }
  
    cargaDocssitfiscal(e: any) {
      var local = this;
      for (let i = 0; i < e.target.files.length; i++) {
        const document = e.target.files[i];
        let reader = new FileReader();
        reader.readAsDataURL(document);
        if (document.size <= 2000000 && this.validator.filtroTipoArchivo(document.type) == true) {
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
        if (document.size <= 2000000 && this.validator.filtroTipoArchivo(document.type) == true) {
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
        if (document.size <= 2000000 && this.validator.filtroTipoArchivo(document.type) == true) {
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

//creditos
  aceptaCreditoClient(event:any){
    event.checked == true ? $("#decidecredito").removeClass("noneView") : $("#decidecredito").addClass("noneView");
    this.detalleClienteArray[0]["tieneCreditoAsignado_edit"] = event.checked == true ? true : false;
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

  keypressLimiteCredito(event:any){
    var clave = String.fromCharCode(!event.charCode ? event.which :event.charCode);
    if (!(/^[0-9$.,]+$/.test(clave))) {
      this.validator.deten(event);
    }
  }

  keypressDiasPagoCredito(event:any){
    var clave = String.fromCharCode(!event.charCode ? event.which :event.charCode);
    if (!(/^[0-9$.,]+$/.test(clave))) {
      this.validator.deten(event);
    }
  }

  credMonedaChange(event:any){
    const index = this.detalleClienteArray[0];
    console.log(event.value);
    if(event.value != "" && this.validator.filtroAlfaNumerico(event.value)){
      for (let i = 0; i < this.arrayMonedas.length; i++) {
        const money = this.arrayMonedas[i];
        if (money['langEN'] == event.value) {
          this.validator.correctoInputRow(event);
          console.log(money["code"]);
          index["creditos_moneda_code_edit"] = money['code'];
          index["creditos_moneda_decimales_edit"] = money['decimales'];
          this.creditosValidate();
          return;
        } else {
          this.validator.errorInputRow(event);
          index["creditos_moneda_code_edit"] = '';
          index["creditos_moneda_decimales_edit"] = 0;
          this.creditosValidate();
        }
      }
    } else {
      this.validator.errorInputRow(event);
      index["creditos_moneda_code_edit"] = '';
      index["creditos_moneda_decimales_edit"] = 0;
      this.creditosValidate();
    }
  }

  credLimiteCredito(event:any){
    const index = this.detalleClienteArray[0];
    index["creditos_limite_edit"] = numeral(event.value).format('$0,0.00');
    if (event.value != "" && this.validator.filtroNum(event.value) == true && index["creditos_limite_edit"] != index["creditos_limite"]) {
      this.validator.correctoInputRow(event);
    } else {
      this.validator.errorInputRow(event);
    }
    this.creditosValidate();
  }

  credDiasPagoCredito(event:any){
    const index = this.detalleClienteArray[0];
    index["creditos_dias_edit"] = event.value;
    if (event.value != '' && this.validator.filtroNum(event.value) == true && index["creditos_dias_edit"] != index["creditos_dias"]) {
      this.validator.correctoInputRow(event);
    } else {
      this.validator.errorInputRow(event);
    }
    this.creditosValidate();
  }

  credComienzaPagoClient(event:any){
    const index = this.detalleClienteArray[0];
    index["creditos_comienza_edit"] = event.value;
    if (event.value != '' && this.validator.strFilEmp(event.value) == true && index["creditos_comienza_edit"] != index["creditos_comienza"]) {
      this.validator.correctoSelectBrowser(event);
    } else {
      this.validator.errorSelectBrowser(event);
    }
    this.creditosValidate();
  }

  creditosValidate(){
    const index = this.detalleClienteArray[0];

    this.bool_valida_creditos = index["creditos_token_creditos"] != "" && ((index["creditos_moneda_code_edit"] != "" && this.validator.filtroAlfaNumerico(index["creditos_moneda_code_edit"]) == true && index["creditos_moneda_code_edit"] != index["creditos_moneda_code"]) ||
      (index["creditos_limite_edit"] != "" && this.validator.filtroNum(index["creditos_limite_edit"]) == true && index["creditos_limite_edit"] != index["creditos_limite"]) ||
      (index["creditos_dias_edit"] != 0 && this.validator.filtroNum(index["creditos_dias_edit"]) == true && index["creditos_dias_edit"] != index["creditos_dias"]) ||
      (index["creditos_comienza_edit"] != "" && this.validator.strFilEmp(index["creditos_comienza_edit"]) == true && index["creditos_comienza_edit"] != index["creditos_comienza"])) || 
    
      index["creditos_token_creditos"] == "" && (index["creditos_moneda_code_edit"] != "" && this.validator.filtroAlfaNumerico(index["creditos_moneda_code_edit"]) == true && 
      index["creditos_moneda_decimales_edit"] != 0 && this.validator.filtroAlfaNumerico(index["creditos_moneda_decimales_edit"]) == true &&
      index["creditos_limite_edit"] != "" && this.validator.filtroNum(index["creditos_limite_edit"]) == true && 
      index["creditos_dias_edit"] != 0 && this.validator.filtroNum(index["creditos_dias_edit"]) == true &&
      index["creditos_comienza_edit"] != "" && this.validator.strFilEmp(index["creditos_comienza_edit"]) == true) ? true : false;
  }

  seccionCreditosCliente(token_cliente:any){
    const index = this.detalleClienteArray[0];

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

        if (index["creditos_token_creditos"] != "") {
          console.log(index["creditos_dias_edit"]);
          this._clientServ.actualizaCreditosCliente(
            token_cliente,
            index["creditos_token_creditos"],
            index["creditos_moneda_code_edit"],
            index["creditos_moneda_decimales_edit"],
            index["creditos_limite_edit"],
            index["creditos_dias_edit"],
            index["creditos_comienza_edit"],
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
                //this.listaGeneralClientes();
                //this.listaMXClientes();
                //this.listaEXTClientes();
                this.bool_valida_creditos = false;
                this.extraerClienteData();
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
        } else {
          this._clientServ.registraCreditosCliente(
            token_cliente,
            this.decideaceptcredito,
            index["creditos_moneda_code_edit"],
            index["creditos_moneda_decimales_edit"],
            index["creditos_limite_edit"],
            index["creditos_dias_edit"],
            index["creditos_comienza_edit"],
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
                //this.listaGeneralClientes();
                //this.listaMXClientes();
                //this.listaEXTClientes();
                this.bool_valida_creditos = false;
                this.extraerClienteData();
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
      }
    })
  }

  elimninaCreditosCliente(token_cliente:any,creditos_token_creditos:any){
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
        this._clientServ.eliminaCreditosCliente(token_cliente,creditos_token_creditos).subscribe(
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
              //this.listaGeneralClientes();
              //this.listaMXClientes();
              //this.listaEXTClientes();
              this.bool_valida_creditos = false;
              this.extraerClienteData();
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
        );
      }
    })
  }

//forma de cobro
  tieneFormaCobroClient(event:any){
    event.checked == true ? $("#decideformacobroDetail").removeClass("noneView") : $("#decideformacobroDetail").addClass("noneView");
    this.detalleClienteArray[0]["forma_cobro_pref_tiene_edit"] = event.checked == true ? true : false;
  }

  changeFormaCobroAltaClient(event:any){
    if (this.detalleClienteArray[0]["forma_cobro_pref_tiene_edit"] == true) {
      if (event.value != "" && this.validator.filtroAlfaNumerico(event.value)) {
        for (let i = 0; i < this.listaFormasCobroIn.length; i++) {
          const row = this.listaFormasCobroIn[i];
          if (row["forma"] == event.value) {
            this.validator.correctoInputRow(event);
            this.detalleClienteArray[0]["forma_cobro_pref_token_edit"] = row["token_formapago"];
            return;
          } else {
            this.validator.errorInputRow(event);
            this.detalleClienteArray[0]["forma_cobro_pref_token_edit"] = "";
          }
        } 
      } else {
        this.validator.errorInputRow(event);
        this.detalleClienteArray[0]["forma_cobro_pref_token_edit"] = "";
        //M.toast({html: "forma de pago invalida, revisa tu información o comunicate a soporte", classes: 'rounded'});
      }
    } else {
      if (event.value != "" && this.validator.filtroAlfaNumerico(event.value)) {
        for (let i = 0; i < this.listaFormasCobroIn.length; i++) {
          const row = this.listaFormasCobroIn[i];
          if (row["forma"] == event.value) {
            this.validator.correctoInputRow(event);
            this.detalleClienteArray[0]["forma_cobro_pref_token_edit"] = row["token_formapago"];
            return;
          } else {
            this.validator.errorInputRow(event);
            this.detalleClienteArray[0]["forma_cobro_pref_token_edit"] = "";
          }
        } 
      } else {
        this.validator.errorInputRow(event);
        this.detalleClienteArray[0]["forma_cobro_pref_token_edit"] = "";
        //M.toast({html: "forma de pago invalida, revisa tu información o comunicate a soporte", classes: 'rounded'});
      }
    }
  }

  validaFormaCobro(){
    return (
      (this.detalleClienteArray[0]["forma_cobro_pref_tiene"] == true && this.detalleClienteArray[0]["forma_cobro_pref_tiene_edit"] == false) ||
      (this.detalleClienteArray[0]["forma_cobro_pref_tiene"] == false && this.detalleClienteArray[0]["forma_cobro_pref_tiene_edit"] == true && this.detalleClienteArray[0]["forma_cobro_pref_token_edit"] != this.detalleClienteArray[0]["forma_cobro_pref_token"]) ||
      (this.detalleClienteArray[0]["forma_cobro_pref_tiene"] == true && this.detalleClienteArray[0]["forma_cobro_pref_tiene_edit"] == true && this.detalleClienteArray[0]["forma_cobro_pref_token_edit"] != this.detalleClienteArray[0]["forma_cobro_pref_token"])
    );
  }

  saveFormaCobroCliente(token_cliente:any){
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
        this._clientServ.actualizaFormaCobroCliente(token_cliente,this.detalleClienteArray[0]["forma_cobro_pref_tiene_edit"],this.detalleClienteArray[0]["forma_cobro_pref_token_edit"]).subscribe(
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
              //this.listaGeneralClientes();
              //this.listaMXClientes();
              //this.listaEXTClientes();
              this.extraerClienteData();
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
        );
      }
    })
  }

  //facturacion
  emitirFactAntesDespues(token_cliente:any,event:any){
    console.log(event.checked);
    if (event.checked == true) {
      this._clientServ.habilitaEmitirFacturaAntesCobro(token_cliente).subscribe(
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
            //this.listaGeneralClientes();
            //this.listaMXClientes();
            //this.listaEXTClientes();
            this.extraerClienteData();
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
    } else {
      this._clientServ.deshabilitaEmitirFacturaAntesCobro(token_cliente).subscribe(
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
            //this.listaGeneralClientes();
            //this.listaMXClientes();
            //this.listaEXTClientes();
            this.extraerClienteData();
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
    //
  }

  entregaDeProdAntesDespues(token_cliente:any,event:any){
    console.log(event.checked);
    if (event.checked == true) {
      this._clientServ.habilitaEntregaDeProdAntesCobro(token_cliente).subscribe(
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
            //this.listaGeneralClientes();
            //this.listaMXClientes();
            //this.listaEXTClientes();
            this.extraerClienteData();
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
    } else {
      this._clientServ.deshabilitaEntregaDeProdAntesCobro(token_cliente).subscribe(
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
            //this.listaGeneralClientes();
            //this.listaMXClientes();
            //this.listaEXTClientes();
            this.extraerClienteData();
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
  }

  //ubicacion nacional
  verEditUbicacion(ubicacion:any) {
    this.editUbicacionSeccion = this.editUbicacionSeccion === ubicacion ? null : ubicacion;
  }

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
                this.validateDipoMexUbica = true;
              } else {
                this.validateDipoMexUbica = false;
              }
            } else {
              this.validateDipoMexUbica = false;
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
    }
  
    seleccionaColoniaCPDipomex(colonia_name:any){
      if (colonia_name != "") {
        for (let i = 0; i < this.dipomex_cod_postal_colonias.length; i++) {
          if (this.dipomex_cod_postal_colonias[i] == colonia_name) {
            this.dipomex_cod_postal_colonia_vinculada = colonia_name;
            this.validateDipoMexUbica = true;
          }
        }
      } else {
        this.validateDipoMexUbica = false;
      }
    }
  
    actualizaUbicaDipoMexCliente(token_cliente:any,token_direccion:any){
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
          this._clientServ.dipoMexUpdateUbicaCliente(token_cliente,token_direccion,this.dipomex_cod_postal_estado,this.dipomex_cod_postal_municipio,this.dipomex_cod_postal_cp,this.dipomex_cod_postal_colonia_vinculada).subscribe(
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
                //this.listaGeneralClientes();
                //this.listaMXClientes();
                //this.listaEXTClientes();
                this.extraerClienteData();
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
          );
        }
      });
    }

    keyupCPostal_EstName(event:any,token_direccion:any){
      const index = this.detalleClienteArray[0]["ubicaciones"].findIndex((dir:any) => dir.token_direccion === token_direccion);
      let pos_dir = this.detalleClienteArray[0]["ubicaciones"][index];
      pos_dir["estado_edit"] = event.value;
      if (event.value != "" && this.validator.filtroAlfaNumerico(event.value) && pos_dir["estado_edit"] != pos_dir["estado_main"]) {
        this.validator.correctoInputRow(event);
      } else {
        this.validator.errorInputRow(event);
      }
    }
  
    keyupCPostal_Municipio(event:any,token_direccion:any){
      const index = this.detalleClienteArray[0]["ubicaciones"].findIndex((dir:any) => dir.token_direccion === token_direccion);
      let pos_dir = this.detalleClienteArray[0]["ubicaciones"][index];
      pos_dir["municipio_edit"] = event.value;
      if (event.value != "" && this.validator.filtroAlfaNumerico(event.value) && pos_dir["municipio_edit"] != pos_dir["municipio_main"]) {
        this.validator.correctoInputRow(event);
      } else {
        this.validator.errorInputRow(event);
      }
    }
  
    keyupCPostal_CP(event:any,token_direccion:any){
      const index = this.detalleClienteArray[0]["ubicaciones"].findIndex((dir:any) => dir.token_direccion === token_direccion);
      let pos_dir = this.detalleClienteArray[0]["ubicaciones"][index];
      pos_dir["c_postal_edit"] = event.value;
      if (event.value != "" && this.validator.filtroNum(event.value) == true && event.value.length == 5 && pos_dir["c_postal_edit"] != pos_dir["c_postal_main"]) {
        this.validator.correctoInputRow(event);
      } else {
        this.validator.errorInputRow(event);
      }
    }
  
    keyupCPostal_Colonia(event:any,token_direccion:any){
      const index = this.detalleClienteArray[0]["ubicaciones"].findIndex((dir:any) => dir.token_direccion === token_direccion);
      let pos_dir = this.detalleClienteArray[0]["ubicaciones"][index];
      pos_dir["colonia_edit"] = event.value;
      if (event.value != "" && this.validator.filtroAlfaNumerico(event.value) && pos_dir["colonia_edit"] != pos_dir["colonia_main"]) {
        this.validator.correctoInputRow(event);
      } else {
        this.validator.errorInputRow(event);
      }
    }
  
    validatecPostal(token_direccion:any){
      const index = this.detalleClienteArray[0]["ubicaciones"].findIndex((dir:any) => dir.token_direccion === token_direccion);
      let pos_dir = this.detalleClienteArray[0]["ubicaciones"][index];
      return (
        (pos_dir["estado_edit"] != "" && this.validator.filtroAlfaNumerico(pos_dir["estado_edit"]) == true && pos_dir["estado_edit"] != pos_dir["estado_main"]) ||
        (pos_dir["municipio_edit"] != "" && this.validator.filtroAlfaNumerico(pos_dir["municipio_edit"]) == true && pos_dir["estado_edit"] != pos_dir["estado_main"]) ||
        (pos_dir["c_postal_edit"] != "" && this.validator.filtroNum(pos_dir["c_postal_edit"]) == true && pos_dir["c_postal_edit"].length == 5 && pos_dir["c_postal_edit"] != pos_dir["c_postal_main"]) ||
        (pos_dir["colonia_edit"] != "" && this.validator.filtroAlfaNumerico(pos_dir["colonia_edit"]) == true && pos_dir["colonia_edit"] != pos_dir["colonia_main"])
      );
    }
  
    actualizaUbicacionCliente(token_cliente:any,token_direccion:any){
      const index = this.detalleClienteArray[0]["ubicaciones"].findIndex((dir:any) => dir.token_direccion === token_direccion);
      let pos_dir = this.detalleClienteArray[0]["ubicaciones"][index];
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
          this._clientServ.noApiUpdateUbicaCliente(token_cliente,token_direccion,pos_dir["estado_edit"],pos_dir["municipio_edit"],pos_dir["c_postal_edit"],pos_dir["colonia_edit"]).subscribe(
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
                //this.listaGeneralClientes();
                //this.listaMXClientes();
                //this.listaEXTClientes();
                this.extraerClienteData();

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
          );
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
            this.validateDipoMexUbica = false;
            //this.activaFunctionRegistro();
          }
        }
      });
    }
}
