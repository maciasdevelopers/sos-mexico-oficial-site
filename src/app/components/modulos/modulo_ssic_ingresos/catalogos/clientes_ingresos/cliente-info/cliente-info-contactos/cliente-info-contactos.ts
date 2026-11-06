import { Component, input, output } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule, ReactiveFormsModule, FormGroup, FormBuilder } from '@angular/forms';
import { DireccionesService } from '../../../../../../../servicios/ssic/direcciones.service';
import { ClientesService } from '../../../../../../../servicios/ssic/clientes.service';
import { TranslateService } from '@ngx-translate/core';
import { ValidatorServService } from '../../../../../../../servicios/validator-serv.service';
import { MessageService } from 'primeng/api';
import { contactoDatosModelo } from '../../../../../../../modelos/clientes/contactoDatosModelo';
import Swal from 'sweetalert2';

@Component({
  selector: 'ingresos_cliente_info_contactos',
  standalone: false,
  templateUrl: './cliente-info-contactos.html',
  styleUrl: './cliente-info-contactos.css'
})
export class ClienteInfoContactos {
  public modeloContactoCL: contactoDatosModelo;
  //clientInfo = input.required<any>();
  
  clientInfoSig = input<any>();
  get clientInfo(): any {
    return this.clientInfoSig();
  }

  formInsideDataSig = input.required<FormGroup>();
  get formInsideData(): any {
    return this.formInsideDataSig();
  }
  
  tipos_telefonos: any = [
    { clave: 'Casa', valor: 'casa' },
    { clave: 'Móvil', valor: 'movil' },
    { clave: 'Trabajo', valor: 'trabajo' },
    { clave: 'Fax', valor: 'fax' },
    { clave: 'Otro', valor: 'otro' }
  ];

  preferredCountriesSig = input.required<string[]>();
  get preferredCountries(): any {
    return this.preferredCountriesSig();
  }

  public clientContactoRegistNewEMail:string = "";
  public clientContactoRegistNewPhoneEtiqueta:string = "";
  public clientContactoRegistNewPhoneNumero:string = "";
  public clientContactoRegistNewPhoneExtension:string = "";
  public viewMailContModal: boolean = false;
  public viewTelefonoContModal: boolean = false;


  // Salidas (Outputs para notificar al componente padre si es necesario recargar)
  contactoActualizado = output<void>();

  constructor(
    //private renderer: Renderer2,
    //private dirServ:DireccionesService,
    //private _pais:PaisService,
    //private _servicioServ:ServiciosService,
    //private monedasServ: MonedasService,
    //private _fpago: FormaPagoService,
    //private sanitizer:DomSanitizer,
    private translate:TranslateService,
    private _clientServ: ClientesService,
    private validator: ValidatorServService,
    //private _monedasServ: MonedasService,
    //private _regimen:RegimenFiscalService,
    private fb: FormBuilder,
    private messageService: MessageService
  ) {
    this.modeloContactoCL = new contactoDatosModelo('','','','','','',[],'','','',[]);
    //this.formInsideData = this.fb.group({
    //  phone: ['', [Validators.required]],
    //  regimen_fiscal: null,
    //  creditos_moneda: null,
    //  comienza_cobro: null
    //});
  }

  decideocupaContacto(event:any,clientInfo:any){
    event.checked == true ? $("#decideinfocontacto").removeClass("noneView") : $("#decideinfocontacto").addClass("noneView");
    clientInfo.tiene_contacto_registrado_edit = event.checked == true ? true : false;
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
    const validacion = event.value != "" && this.validator.strFilter(event.value) && event.value.length >= 3 && event.value != contacto.nombre;
    validacion ? this.validator.correctoInputRow(event) : this.validator.errorInputRow(event);
  }

  contRegistradoArea(contacto:any,event:any){
    contacto.area_contacto_edit = event.value;
    const validacion = event.value != '' && this.validator.strFilEmp(event.value) && event.value != contacto.area_contacto;
    validacion ? this.validator.correctoInputRow(event) : this.validator.errorInputRow(event);
  }

  contRegistradoCargo(contacto:any,event:any){
    contacto.cargo_contacto_edit = event.value;
    const validacion = event.value != '' && this.validator.strFilEmp(event.value) && event.value != contacto.cargo_contacto;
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

  guardaNombresContacto(token_cliente:string,contacto:any){
    //clientInfo.token_cliente,cont.token_contacto,cont.paterno_edit,cont.materno_edit,cont.nombre_edit,cont.area_contacto_edit,cont.cargo_contacto_edit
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
        this._clientServ.updateGeneralesContactoCliente(
          token_cliente,
          contacto.token_contacto,
          contacto.paterno_edit,
          contacto.materno_edit,
          contacto.nombre_edit,
          contacto.area_contacto_edit,
          contacto.cargo_contacto_edit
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
              //this.extraerClienteData();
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

  addMailContacto(token_cliente:string,token_contacto:string) {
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
              //this.extraerClienteData();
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
    const validacion = event.value != '' && this.validator.filtroCorreo(event.value) && event.value != mail.correo;
    validacion ? this.validator.correctoInputRow(event) : this.validator.errorInputRow(event);
  }

  updateEMailContacto(token_cliente:string,token_contacto:string,token_correo:any,correo:any) {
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
              //this.extraerClienteData();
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

  deleteEMailContacto(token_cliente:string,token_contacto:string,token_correo:any) {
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
              //this.extraerClienteData();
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

  addPhoneContacto(token_cliente:string,token_contacto:string) {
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
        if ((this.clientContactoRegistNewPhoneEtiqueta != '' && this.validator.strFilter(this.clientContactoRegistNewPhoneEtiqueta)) && this.clientContactoRegistNewPhoneNumero != '' && 
          ((this.clientContactoRegistNewPhoneExtension == '') || (this.clientContactoRegistNewPhoneExtension != '' && this.clientContactoRegistNewPhoneExtension.length >= 1 && this.validator.filtroNum(this.clientContactoRegistNewPhoneExtension)))) {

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
                //this.extraerClienteData();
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

    const validacion = event.value != "" && event.value.length >= 5 && this.validator.filtroPhone(event.value) && tel.phoneForm.valid && tel.telefono_edit != tel.telefono;
    validacion ? this.validator.correctoTelefonos(telefonoCliente) : this.validator.errorTelefonos(telefonoCliente);
  }

  contactoPhoneListExtensionEdit(tel:any,event:any){
    tel.extension_edit = event.value;
    const validacion = event.value != "" && event.value.length >= 1 && this.validator.filtroNum(event.value) && event.value != tel.extension;
    validacion ? this.validator.correctoInputRow(event) : this.validator.errorInputRow(event);
  }

  validaBtnUpdateTelContPers(tel:any): boolean{
    return (
      tel.etiqueta_edit != tel.etiqueta ||
      tel.telefono_edit != tel.telefono ||
      tel.extension_edit != tel.extension
    );
  }

  updatePhoneContacto(token_cliente:string,token_contacto:string,telefono:any) {
    //tel.token_telefono,tel.etiqueta_edit,tel.telefono_edit,tel.extension_edit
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
        this._clientServ.updatePhoneContactoCliente(
          token_cliente,
          token_contacto,
          telefono.token_telefono,
          telefono.etiqueta_edit,
          telefono.telefono_edit,
          telefono.extension_edit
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
              //this.extraerClienteData();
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

  deletePhoneContacto(token_cliente:string,token_contacto:string,token_telefono:any) {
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
              //this.extraerClienteData();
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
              //this.extraerClienteData();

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

  //verNewTelefonosReg(contacto:any) {
  //  this.nuevoContactoPhone = this.nuevoContactoPhone === contacto ? null : contacto;
  //}

  //verNewEmailsReg(contacto:any) {
  //  this.nuevoContactoEmails = this.nuevoContactoEmails === contacto ? null : contacto;
  //}
}
