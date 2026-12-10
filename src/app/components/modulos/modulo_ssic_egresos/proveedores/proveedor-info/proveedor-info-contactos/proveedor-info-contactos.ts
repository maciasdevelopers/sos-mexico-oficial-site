import { ChangeDetectorRef, Component, input, OnInit, output } from '@angular/core';
import { ValidatorServService } from '../../../../../../servicios/validator-serv.service';
import { ProveedoresService } from '../../../../../../servicios/proveedores.service';
import { TranslateService } from '@ngx-translate/core';
import { FormBuilder, FormGroup } from '@angular/forms';
import Swal from 'sweetalert2';
import { provDatosContactoModelo } from '../../../../../../modelos/proveedores/provDatosContactoModelo';

@Component({
  selector: 'egresos_proveedor_info_contactos',
  standalone: false,
  templateUrl: './proveedor-info-contactos.html',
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
    './proveedor-info-contactos.css'
  ]
})
export class ProveedorInfoContactos {
  public modeloContactoProv: provDatosContactoModelo;
  provInfoSig = input<any>();
  get provInfo(): any {
    return this.provInfoSig();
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

  public provContactoRegistNewEMail:string = "";

  public provContactoRegistNewPhoneEtiqueta:string = "";
  public provContactoRegistNewPhoneNumero:string = "";
  public provContactoRegistNewPhoneExtension:string = "";
  public viewMailContModal: boolean = false;
  public viewTelefonoContModal: boolean = false;

  //contacto
  //nuevoRegistro = { apellidoPaterno: '', apellidoMaterno: '', nombres: '', area: '', cargo: '' };
  //nuevo_contacto_form: any = [{ "paterno": "", "materno": "", "nombre": "", "area": "", "cargo": "", "emails": "", "telefonos": "" }];

  //public personal_contacto_paterno: string = "";
  //public personal_contacto_materno: string = "";
  //public personal_contacto_nombres: string = "";
  //public personal_contacto_area: string = "";
  //public personal_contacto_cargo: string = "";
  //personal_contacto_email_lista: any = [];

  //public provContactoRegistNewPhoneEtiqueta: string = "";
  //public provContactoRegistNewPhoneNumero: string = "";
  //public provContactoRegistNewPhoneExtension: string = "";
  //personal_contacto_telefono_lista: any = [];

  //nuevoContactoPhone: string = "";
  //nuevoContactoEmails: string = "";

  //contactoSeleccionadoPhone: string = "";
  //contactoSeleccionadoEmails: string = "";
  //separateDialCode = false;
  ////CountryISO = CountryISO.Mexico;
  ////preferredCountries: CountryISO[] = [CountryISO.Mexico, CountryISO.UnitedStates];
  ////formInsideData: FormGroup;
  //public view_bool_deleted_catalogos: boolean = false;
  //catClientEliminados: any = [];
  //public txtEtiquetaPersonal: string = "";
  //public txtPhonePersonalAll: string = "";
  //public txtPhoneExtPersonal: string = "";
  //public txtMailPersonalClient_reg: string = "";
  //existingPhoneNumber: string = '+1234567890';

  contactoProvActualizado = output<void>();

  constructor(
    private validator: ValidatorServService,
    private proveedorServ: ProveedoresService,
    private translate: TranslateService,
    private fb: FormBuilder,
    private cd: ChangeDetectorRef
  ) {
    this.modeloContactoProv = new provDatosContactoModelo('','','','','','',[],'','','',[]);
  }

  decideocupaContacto(event: any) {
    event.checked == true ? $("#decideinfocontacto").removeClass("noneView") : $("#decideinfocontacto").addClass("noneView");
    //this.provDetalleData[0]["tiene_contacto_registrado_edit"] = event.checked == true ? true : false;
  }

  keyupPersListContPaterno(contacto: any, event: any) {
    //const index = this.provDetalleData[0]["contacto_registrado"].findIndex((cont: any) => cont.token_contacto === token_contacto);
    //let pos_contacto = this.provDetalleData[0]["contacto_registrado"][index];
    contacto.paterno_edit = event.value;
    if (event.value != "" && this.validator.strFilter(event.value) == true && event.value.length >= 4 && event.value != contacto.paterno) {
      this.validator.correctoInputRow(event);
    } else {
      this.validator.errorInputRow(event);
    }
  }

  keyupPersListContMaterno(contacto: any, event: any) {
    contacto.materno_edit = event.value;
    if (event.value != "" && this.validator.strFilter(event.value) == true && event.value.length >= 4 && event.value != contacto.materno) {
      this.validator.correctoInputRow(event);
    } else {
      this.validator.errorInputRow(event);
    }
  }

  keyupPersListContNombres(contacto: any, event: any) {
    contacto.nombre_edit = event.value;
    if (event.value != "" && this.validator.strFilter(event.value) == true && event.value.length >= 3 && event.value != contacto.nombre) {
      this.validator.correctoInputRow(event);
    } else {
      this.validator.errorInputRow(event);
    }
  }

  keyupPersListContArea(contacto: any, event: any) {
    contacto.area_contacto_edit = event.value;
    if (event.value != '' && this.validator.strFilEmp(event.value) == true && event.value != contacto.area_contacto) {
      this.validator.correctoInputRow(event);
    } else {
      this.validator.errorInputRow(event);
    }
  }

  keyupPersListContCargo(contacto: any, event: any) {
    contacto.cargo_contacto_edit = event.value;
    if (event.value != '' && this.validator.strFilEmp(event.value) == true && event.value != contacto.cargo_contacto) {
      this.validator.correctoInputRow(event);
    } else {
      this.validator.errorInputRow(event);
    }
  }

  validaBtnUpdateContPers(contacto: any): boolean {
    return (
      contacto.paterno_edit != contacto.paterno ||
      contacto.materno_edit != contacto.materno ||
      contacto.nombre_edit != contacto.nombre ||
      contacto.area_contacto_edit != contacto.ar ||
      contacto.cargo_contacto_edit != contacto.c
    );
  }

  guardaNombresContacto(token_cat_proveedores: any, token_contacto: any, paterno_edit: any, materno_edit: any, nombre_edit: any, area_contacto_edit: any, cargo_contacto_edit: any) {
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
        this.proveedorServ.updateGeneralesContactoProv(token_cat_proveedores, token_contacto, paterno_edit, materno_edit, nombre_edit, area_contacto_edit, cargo_contacto_edit).subscribe(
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
              this.contactoProvActualizado.emit();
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

  verEmails(contacto:any) {
    contacto.ver_correos = contacto.ver_correos ? false : true;
  }

  contProvRegistradoNewEmail(event: any) {
    if (event.value != '' && this.validator.filtroCorreo(event.value) == true) {
      this.provContactoRegistNewEMail = event.value;
      this.validator.correctoInputRow(event);
    } else {
      this.validator.errorInputRow(event);
    }
  }

  addMailContacto(token_cat_proveedores: any, token_contacto: any) {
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
        this.proveedorServ.agregaEMailContactoProv(token_cat_proveedores, token_contacto, this.provContactoRegistNewEMail).subscribe(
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
              this.contactoProvActualizado.emit();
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
    });
  }

  contactoEmailListMailEdit(mail: any, event: any) {
    mail.correo_edit = event.value;
    if (event.value != '' && this.validator.filtroCorreo(event.value) == true && event.value != mail.correo) {
      this.validator.correctoInputRow(event);
    } else {
      this.validator.errorInputRow(event);
    }
  }

  updateEMailContacto(token_cat_proveedores: any, token_contacto: any, token_correo: any, correo: any) {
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
        this.proveedorServ.updateEMailContactoProv(token_cat_proveedores, token_contacto, token_correo, correo).subscribe(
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
              this.contactoProvActualizado.emit();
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
    });
  }

  deleteEMailContacto(token_cat_proveedores: any, token_contacto: any, token_correo: any) {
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
        this.proveedorServ.deleteEMailContactoProv(token_cat_proveedores, token_contacto, token_correo).subscribe(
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
              this.contactoProvActualizado.emit();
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
    });
  }

  verTelefonos(contacto:any) {
    contacto.ver_telefonos = contacto.ver_telefonos ? false : true;
  }

  contRegistradoNewPhoneTipo(valor:any,index:number){
    var listContactProvNewTelEtiqueta = document.getElementById("listContactProvNewTelEtiqueta"+index);
    const tip_tel = this.tipos_telefonos.find((row:any) => row.valor === valor);
    const validacion = valor != "" && this.validator.filtroAlfaNumerico(tip_tel?.valor) && typeof tip_tel !== 'undefined';
    this.provContactoRegistNewPhoneEtiqueta = validacion ? tip_tel.valor : '';
    validacion ? this.validator.correctoSelectBrowser(listContactProvNewTelEtiqueta) : this.validator.errorSelectBrowser(listContactProvNewTelEtiqueta);
  }

  contRegistradoNewPhoneProbar(){
    if (this.formInsideData.valid) {
      //console.log(this.formInsideData);
      //const phone = this.formInsideData.get('telefono')?.value;
      //console.log(this.formInsideData.value.telefono);
      const phone = this.formInsideData.value.telefono;
      if (phone) {
        //console.log('Número internacional:', phone.internationalNumber);
        //console.log('Número nacional:', phone.nationalNumber);
        //console.log('Código de país:', phone.countryCode);
        //console.log('Dial code:', phone.dialCode);
      }
    }
  }

  contRegistradoNewPhoneNumero(index:number){
    var listContactProvNewTelNumber = document.getElementById("listContactProvNewTelNumber"+index);
    const phone = this.formInsideData.value.phone;
    const validacion = this.formInsideData.valid && phone.length >= 5 && this.validator.filtroPhone(phone);
    this.provContactoRegistNewPhoneNumero = validacion ? phone : '';
    validacion ? this.validator.correctoTelefonos(listContactProvNewTelNumber) : this.validator.errorTelefonos(listContactProvNewTelNumber);
  }

  contRegistradoNewPhoneExtension(event:any){
    const validacion = event.value != "" && event.value.length >= 1 && this.validator.filtroNum(event.value);
    this.provContactoRegistNewPhoneExtension = validacion ? event.value : '';
    validacion ? this.validator.correctoInputRow(event) : this.validator.errorInputRow(event);
  }

  addPhoneContacto(token_cat_proveedores: any, token_contacto: any) {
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
        var etiquetaCont_regClient: any = document.getElementById("etiquetaCont_regClient");
        var txtTelefonoCont_reg: any = document.getElementById("txtTelefonoCont_regClient");
        var txtExtension_reg: any = document.getElementById("txtExtension_regClient");
        if ((this.provContactoRegistNewPhoneEtiqueta != '' && this.validator.strFilter(this.provContactoRegistNewPhoneEtiqueta) == true) && this.provContactoRegistNewPhoneNumero != '' &&
          ((this.provContactoRegistNewPhoneExtension == '') || (this.provContactoRegistNewPhoneExtension != '' && this.provContactoRegistNewPhoneExtension.length >= 1 && this.validator.filtroNum(this.provContactoRegistNewPhoneExtension)))) {

          this.proveedorServ.agregaPhoneContactoProv(
            token_cat_proveedores, 
            token_contacto, 
            this.provContactoRegistNewPhoneEtiqueta, 
            this.provContactoRegistNewPhoneNumero, 
            this.provContactoRegistNewPhoneExtension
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
                this.provContactoRegistNewPhoneEtiqueta = '';
                this.provContactoRegistNewPhoneNumero = '';
                this.provContactoRegistNewPhoneExtension = '';
                this.validator.limpiaSelect(etiquetaCont_regClient);
                this.validator.limpiaInputRow(txtTelefonoCont_reg);
                this.validator.limpiaInputRow(txtExtension_reg);
                this.contactoProvActualizado.emit();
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

        } else {
          if (this.provContactoRegistNewPhoneEtiqueta == '' || this.validator.strFilter(this.provContactoRegistNewPhoneEtiqueta) == false) {
            this.validator.errorInputRow(etiquetaCont_regClient);
          }
          if (this.provContactoRegistNewPhoneNumero == '') {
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
      //console.log('Número de teléfono registrado:',phoneNumber);
    }
  }

  contactoPhoneListNumeroEdit(tel:any,event:any,index:number){
    var telefonoProveedor = document.getElementById("contactoTelefonoEditar"+index);
    const phoneNumber = tel.phoneForm.get('phone')?.value;
    tel.telefono_edit = phoneNumber;

    const validacion = event.value != "" && event.value.length >= 5 && this.validator.filtroPhone(event.value) && tel.phoneForm.valid && tel.telefono_edit != tel.telefono;
    validacion ? this.validator.correctoTelefonos(telefonoProveedor) : this.validator.errorTelefonos(telefonoProveedor);
  }

  contactoPhoneListExtensionEdit(tel: any, event: any) {
    tel.extension_edit = event.value;
    if (event.value != "" && event.value.length >= 1 && this.validator.filtroNum(event.value) == true && event.value != tel.extension) {
      this.validator.correctoInputRow(event);
    } else {
      this.validator.errorInputRow(event);
    }
  }

  validaBtnUpdateTelContPers(tel: any): boolean {
    return (
      tel.etiqueta_edit != tel.etiqueta ||
      tel.telefono_edit != tel.telefono ||
      tel.extension_edit != tel.extension
    );
  }

  updatePhoneContacto(token_proveedor:any, token_contacto: any, telefono: any) {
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
        this.proveedorServ.updatePhoneContactoProv(
          token_proveedor, 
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
                position: "center",
                icon: "success",
                title: translate_response,
                showConfirmButton: false,
                timer: 3000
              });
              this.contactoProvActualizado.emit();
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
    });
  }

  deletePhoneContacto(token_cat_proveedores: any, token_contacto: any, token_telefono: any) {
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
        this.proveedorServ.deletePhoneContactoProv(token_cat_proveedores, token_contacto, token_telefono).subscribe(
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
              this.contactoProvActualizado.emit();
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
    });
  }

  //registro de nuevos contactos
  nuevoContactoProveedorApePaterno(event: any) {
    const validacion = event.value != "" && this.validator.strFilter(event.value) && event.value.length >= 2;
    this.modeloContactoProv.contactoPaterno = validacion ? event.value : '';
    validacion ? this.validator.correctoInputRow(event) : this.validator.errorInputRow(event);
  }

  nuevoContactoProveedorApeMaterno(event: any) {
    const validacion = event.value != "" && this.validator.strFilter(event.value) && event.value.length >= 2;
    this.modeloContactoProv.contactoMaterno = validacion ? event.value : '';
    validacion ? this.validator.correctoInputRow(event) : this.validator.errorInputRow(event);
  }

  nuevoContactoProveedorNombres(event: any) {
    const validacion = event.value != "" && this.validator.strFilter(event.value) && event.value.length >= 2;
    this.modeloContactoProv.contactoNombres = validacion ? event.value : '';
    validacion ? this.validator.correctoInputRow(event) : this.validator.errorInputRow(event);
  }

  nuevoContactoProveedorArea(event: any) {
    const validacion = event.value != '' && this.validator.strFilEmp(event.value);
    this.modeloContactoProv.contactoArea = validacion ? event.value : '';
    validacion ? this.validator.correctoInputRow(event) : this.validator.errorInputRow(event);
  }

  nuevoContactoProveedorCargo(event: any) {
    const validacion = event.value != '' && this.validator.strFilEmp(event.value);
    this.modeloContactoProv.contactoCargo = validacion ? event.value : '';
    validacion ? this.validator.correctoInputRow(event) : this.validator.errorInputRow(event);
  }

  verModalContEmail() {
    this.viewMailContModal = true;
  }

  nuevoContactoClienteEmail(event: any) {
    const validacion = event.value != '' && this.validator.filtroCorreo(event.value);
    this.modeloContactoProv.emailContactoReg = validacion ? event.value : '';
    validacion ? this.validator.correctoInputRow(event) : this.validator.errorInputRow(event);
  }

  nuevoContactoProveedorAddEmail() {
    var newContactProvEmailNew:any = document.getElementById("newContactProvEmailNew");
    const validacion = this.modeloContactoProv.emailContactoReg != '' && this.validator.filtroCorreo(this.modeloContactoProv.emailContactoReg);
    if (validacion) {
      this.modeloContactoProv.contactoListMail.push(this.modeloContactoProv.emailContactoReg);
      this.modeloContactoProv.emailContactoReg = '';
      this.validator.limpiaInputRow(newContactProvEmailNew);
    } else {
      this.validator.errorInputRow(newContactProvEmailNew);
    }
  }

  nuevoContactoProveedorDeleteEmail(position: any) {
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
        this.modeloContactoProv.contactoListMail.splice(position, 1);
      }
    });
  }

  verModalContTelefono() {
    this.viewTelefonoContModal = true;
  }

  nuevoContactoClienteTelefonoTipo(valor:any){
    var newContactProvPhoneNewEtiqueta = document.getElementById("newContactProvPhoneNewEtiqueta");
    const tip_tel = this.tipos_telefonos.find((row:any) => row.valor === valor);
    const validacion = valor != "" && this.validator.filtroAlfaNumerico(tip_tel?.valor) && typeof tip_tel !== 'undefined';
    this.modeloContactoProv.phoneContactoEtiqueta = validacion ? tip_tel.valor : '';
    validacion ? this.validator.correctoSelectBrowser(newContactProvPhoneNewEtiqueta) : this.validator.errorSelectBrowser(newContactProvPhoneNewEtiqueta);
  }

  probarNewTextPhone() {
    if (this.formInsideData.valid) {
      //console.log(this.formInsideData);
      //const phone = this.formInsideData.get('telefono')?.value;
      //console.log(this.formInsideData.value.telefono);
      const phone = this.formInsideData.value.telefono;
      if (phone) {
        //console.log('Número internacional:', phone.internationalNumber);
        //console.log('Número nacional:', phone.nationalNumber);
        //console.log('Código de país:', phone.countryCode);
        //console.log('Dial code:', phone.dialCode);
      }
    }
  }

  nuevoContactoProveedorTelefonoNumero(event: any) {
    var newContactProvPhoneNewNumero = document.getElementById("newContactProvPhoneNewNumero");
    const phone = this.formInsideData.value.phone;
    const validacion = this.formInsideData.valid && phone.length >= 5 && this.validator.filtroPhone(phone);
    this.modeloContactoProv.phoneContactoPhoneNumber = validacion ? phone : '';
    validacion ? this.validator.correctoTelefonos(newContactProvPhoneNewNumero) : this.validator.errorTelefonos(newContactProvPhoneNewNumero);
  }

  nuevoContactoProveedorTelefonoExtension(event: any) {
    const validacion = event.value != "" && event.value.length >= 1 && this.validator.filtroNum(event.value);
    this.modeloContactoProv.phoneContactoExtension = validacion ? event.value : '';
    validacion ? this.validator.correctoInputRow(event) : this.validator.errorInputRow(event);
  }

  get validaPhoneContacto(): Boolean {
    const valida_etiqueta = this.modeloContactoProv.phoneContactoEtiqueta != '' && this.validator.strFilter(this.modeloContactoProv.phoneContactoEtiqueta);
    const valida_Phone = this.modeloContactoProv.phoneContactoPhoneNumber != '';
    const valida_Ext = this.modeloContactoProv.phoneContactoExtension == '' || (this.modeloContactoProv.phoneContactoExtension != '' && this.validator.filtroPhone(this.modeloContactoProv.phoneContactoExtension));
    return valida_etiqueta && valida_Phone && valida_Ext;
  }

  addPhoneNewContacto() {
    var etiquetaCont_regClient: any = document.getElementById("newContactProvPhoneNewEtiqueta");
    var txtTelefonoCont_reg: any = document.getElementById("newContactProvPhoneNewNumero");
    var txtExtension_reg: any = document.getElementById("newContactProvPhoneNewExtension");
    
    this.modeloContactoProv.contactoListTelefono.push({
      "etiqueta":this.modeloContactoProv.phoneContactoEtiqueta,
      "telefono_complete":this.modeloContactoProv.phoneContactoPhoneNumber,
      "extension":this.modeloContactoProv.phoneContactoExtension,
    });
    this.modeloContactoProv.phoneContactoEtiqueta = '';
    this.modeloContactoProv.phoneContactoPhoneNumber = '';
    this.modeloContactoProv.phoneContactoExtension = '';
    this.validator.limpiaSelect(etiquetaCont_regClient);
    this.validator.limpiaInputRow(txtTelefonoCont_reg);
    this.validator.limpiaInputRow(txtExtension_reg);
  }

  deleteNewPhoneContacto(position: any) {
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
        this.modeloContactoProv.contactoListTelefono.splice(position,1);
      }
    });
  }

  //validaMailTelContacto() {
  //  if (this.provContactoRegistNewEMail_lista.length > 0 && this.personal_contacto_telefono_lista.length > 0) {
  //    $("#btnModalPersMailTelMain").removeClass("btnError");
  //  } else {
  //    $("#btnModalPersMailTelMain").addClass("btnError");
  //  }
  //}

  get enableBtnContacto(): Boolean {
    const validacionContactoPaterno = this.modeloContactoProv.contactoPaterno != "" && this.validator.strFilter(this.modeloContactoProv.contactoPaterno) && this.modeloContactoProv.contactoPaterno.length >= 2;
    const validacionContactoMaterno = this.modeloContactoProv.contactoMaterno != "" && this.validator.strFilter(this.modeloContactoProv.contactoMaterno) && this.modeloContactoProv.contactoMaterno.length >= 2;
    const validacionContactoNombres = this.modeloContactoProv.contactoNombres != "" && this.validator.strFilter(this.modeloContactoProv.contactoNombres) && this.modeloContactoProv.contactoNombres.length >= 2;
    const validacionContactoArea = this.modeloContactoProv.contactoArea != '' && this.validator.strFilEmp(this.modeloContactoProv.contactoArea);
    const validacionContactoCargo = this.modeloContactoProv.contactoCargo != '' && this.validator.strFilEmp(this.modeloContactoProv.contactoCargo);
    const validacionContactoMailTelefono = this.modeloContactoProv.contactoListMail.length > 0 || this.modeloContactoProv.contactoListTelefono.length > 0;
    return validacionContactoPaterno && validacionContactoMaterno && validacionContactoNombres && validacionContactoArea && validacionContactoCargo && validacionContactoMailTelefono;
  }

  registraNuevoContacto(token_proveedor:string) {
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
        this.proveedorServ.registraNuevoContactoProv(
          token_proveedor,
          this.modeloContactoProv.contactoPaterno,
          this.modeloContactoProv.contactoMaterno,
          this.modeloContactoProv.contactoNombres,
          this.modeloContactoProv.contactoArea,
          this.modeloContactoProv.contactoCargo,
          this.modeloContactoProv.contactoListMail,
          this.modeloContactoProv.contactoListTelefono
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
              this.contactoProvActualizado.emit();

              this.modeloContactoProv = new provDatosContactoModelo('','','','','','',[],'','','',[]);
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
          error => { //console.log(error); }
        );
      }
    })
  }










}
