import { Component, OnInit } from '@angular/core';
import { ServEncryptService } from '../../../../../servicios/shared/security/serv-encrypt.service';
import { ValidatorServService } from '../../../../../servicios/shared/forms/validator-serv.service';
import { EmpresasServService } from '../../../../../servicios/modulo_configuracion_general/empresas-serv.service';
import { TranslateService } from '@ngx-translate/core';
import { UsuariosService } from '../../../../../servicios/modulo_configuracion_general/usuarios/permisos/serv_user.service';
import Swal from 'sweetalert2';
import emailjs from '@emailjs/browser';

@Component({
  selector: 'config_gral_usuario_registro',
  standalone: false,
  templateUrl: './registro-usuarios.html',
  styleUrls: [
    '../../../../../styles/input_group.css',
    '../../../../../styles/file_input.css',
    '../../../../../styles/loading.css',
    '../../../../../styles/navegador.css',
    '../../../../../styles/listas_ps.css',
    '../../../../../styles/datatable.css',
    '../../../../../styles/dropdown.css',
    '../../../../../styles/tabs.css',
    '../../../../../styles/buttons.css',
    '../../../../../styles/modals.css',
    '../../../../../styles/cabecera.css',
    '../../../../../styles/cards.css',
    '../../../../../styles/clientes.css',
    '../../../../../styles/collapsible.css',
    '../../../../../styles/row.css',
    '../../../../../styles/encabezados.css',
    '../../../../../styles/buscador.css',
    '../../../../../styles/radioButtons.css',
    '../../../../../styles/paginador.css',
    '../../../../../styles/landing.css',
    '../../../../../styles/colores.css',
    '../../../../../styles/switches.css',
    '../../../../../styles/field_header.css',
    '../../tec_info.css',
    './registro-usuarios.css',
  ]
})
export class RegistroUsuarios implements OnInit{
  catalogo_general_empresas: any = [];
  public new_user_nombre_completo: string = "";
  public new_user_jerarquia:string="";
  public new_user_email: string = "";
  public new_user_empresas_vinculadas: any = [];

  public jerarquias_usuario: any = [
    { code: 'SGL1', title: 'Usuario Single', descripcion:'Puede crear registros nuevos y editar solo borradores propios. No puede autorizar, cancelar ni cerrar periodos.',selected: false},
    { code: 'SNR2', title: 'Usuario Senior', descripcion:'Puede autorizar registros de usuarios SGL1, aprobar solicitudes de cancelación y ejecutar cierres operativos parciales.',selected: false},
    { code: 'MADM', title: 'Usuario Master', descripcion:'Puede ejecutar cancelaciones definitivas de CFDI, reabrir/cerrar periodos contables, hacer ajustes de auditoría y timbrar nóminas.',selected: false},
    { code: 'CODM', title: 'Usuario Counter', descripcion:'Puede ejecutar cancelaciones definitivas de CFDI, reabrir/cerrar periodos contables, hacer ajustes de auditoría y timbrar nóminas.',selected: false},
    { code: 'ONWR', title: 'Usuario Owner', descripcion:'Puede alternar entre empresas vinculadas y asignar qué usuarios colaboran en cada una.',selected: false},
    { code: 'RADM', title: 'Usuario RootAdmin', descripcion:'Administra altas/bajas de empresas en la plataforma y mantenimientos globales.',selected: false}
  ];

  public user_permiso_crear:boolean = false;
  public user_permiso_editar:boolean = false;
  public user_permiso_consultar:boolean = false;
  public user_permiso_cancelar:boolean = false;
  public user_permiso_eliminar:boolean = false;
  public user_permiso_ver_documentos:boolean = false;
  private access_code_real:string = "";
  private password_real:string = "";

  constructor(
    private encryptor: ServEncryptService,
    private validator: ValidatorServService,
    private emp_serv: EmpresasServService,
    private translate: TranslateService,
    private users:UsuariosService
  ) { }

  ngOnInit(): void {
    this.listando_catalogo_general_emp();
    //this.catalogoAreasEmp();
    //this.listando_catalogo_de_usuarios();
  }

  listando_catalogo_general_emp() {
    this.emp_serv.listaEmpresasAll().subscribe(
      response => {
        //console.log(response);
        if (response.status == 'success') {
          this.catalogo_general_empresas = response.companies;
          //console.log(this.catalogo_general_empresas);
        }
      }, error => {
        console.log(error);
      }
    );
  }

  nombreCompletoUser(event:any) {
    //return this.new_user_nombres != '' && this.validator.strFilter(this.new_user_nombres) && this.new_user_nombres.length >= 3;
    let validacion = event.value != '' && this.validator.strFilter(event.value) && event.value.length >= 3;
    this.new_user_nombre_completo = validacion ? event.value : '';
    validacion ? this.validator.correctoInputRow(event) : this.validator.errorInputRow(event);
  }

  mailUser(event:any) {
    //return this.new_user_email != '' && this.validator.filtroCorreo(this.new_user_email) == true;
    let validacion = event.value != '' && this.validator.filtroCorreo(event.value);
    this.new_user_email = validacion ? event.value : '';
    validacion ? this.validator.correctoInputRow(event) : this.validator.errorInputRow(event);
  }

  jerarquiaUser(level:any){
    var user_jerarquia = document.getElementById("user_jerarquia");
    const validacion = level.code != '' && this.validator.filtroAlfaNumerico(level.code) && typeof level.code !== 'undefined';
    this.new_user_jerarquia = validacion ? level.code : '';
    level.selected = validacion ? true : false;
    validacion ? this.validator.correctoSelectBrowser(user_jerarquia) : this.validator.errorSelectBrowser(user_jerarquia);
  }

  establecerPermisoCrear(event: any) {
    //console.log(event.checked);
    this.user_permiso_crear = event.checked ? true : false;
  }
  
  establecerPermisoEditar(event: any) {
    //console.log(event.checked);
    this.user_permiso_editar = event.checked ? true : false;
  }
  
  establecerPermisoConsultar(event: any) {
    //console.log(event.checked);
    this.user_permiso_consultar = event.checked ? true : false;
  }
  
  establecerPermisoCancelar(event: any) {
    //console.log(event.checked);
    this.user_permiso_cancelar = event.checked ? true : false;
  }

  establecerPermisoEliminar(event: any) {
    //console.log(event.checked);
    this.user_permiso_eliminar = event.checked ? true : false;
  }
  
  establecerPermisoVerDocumentos(event: any) {
    //console.log(event.checked);
    this.user_permiso_ver_documentos = event.checked ? true : false;
  }
  
  get isEmpresasValid(): boolean {
    return this.new_user_empresas_vinculadas && this.new_user_empresas_vinculadas.length > 0;
  }

  get valida_registro_usuario(): Boolean {
    if (!this.user_permiso_crear && !this.user_permiso_editar && !this.user_permiso_consultar && !this.user_permiso_cancelar && !this.user_permiso_eliminar && !this.user_permiso_ver_documentos) {
      return false;
    }
    let nombres = this.new_user_nombre_completo != '' && this.validator.strFilter(this.new_user_nombre_completo) && this.new_user_nombre_completo.length >= 3;
    let email = this.new_user_email != '' && this.validator.filtroCorreo(this.new_user_email);
    let jerar = this.new_user_jerarquia != '' && this.validator.filtroAlfaNumerico(this.new_user_jerarquia);
    return nombres && email && jerar && this.isEmpresasValid;
  }

  generaAccesoCode(){
    var possible_letter = 'ABCDEFGHIJKLMNÑOPQRSTUVWXYZ';
    var possible_char = '.,#$%&/()=';
    var stringDataCode = this.new_user_nombre_completo + this.new_user_email + "code_access";
    var primerDataCode = this.encryptor.santoEncryptCode(stringDataCode).substring(0, 7);
    for (let a = 0; a < 1; a++) {
      primerDataCode = possible_letter.charAt(Math.floor(Math.random() * possible_letter.length)) + primerDataCode;
    }
    this.access_code_real = primerDataCode;
    return this.encryptor.santoEncryptCode(primerDataCode);
  }

  generaPassword(){
    var possible_letter = 'ABCDEFGHIJKLMNÑOPQRSTUVWXYZ';
    var possible_char = '.,#$%&/()=';
    var stringDataPass = Math.random() + this.new_user_nombre_completo + this.new_user_email + "password" + this.new_user_jerarquia;
    var primerDataPass = this.encryptor.santoEncryptPass(stringDataPass).substring(0, 8);
    for (let i = 0; i < 2; i++) {
      primerDataPass = primerDataPass + possible_char.charAt(Math.floor(Math.random() * possible_char.length));
    }
    for (let j = 0; j < 1; j++) {
      primerDataPass = possible_letter.charAt(Math.floor(Math.random() * possible_letter.length)) + primerDataPass;
    }
    this.password_real = primerDataPass; 
    return this.encryptor.santoEncryptPass(primerDataPass);
  }

  registraUsuario() {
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
        const email_encriptado = this.encryptor.santoEncryptCode(this.new_user_email);
        const codigo_acceso = this.generaAccesoCode();
        const user_password = this.generaPassword();
        //console.log(codigo_acceso+" "+this.access_code_real);
        //console.log(user_password+" "+this.password_real);

        this.users.registrar_usuario_nuevo(
          this.new_user_nombre_completo, 
          this.new_user_email,
          email_encriptado,
          codigo_acceso,
          user_password,
          this.new_user_jerarquia, 
          this.user_permiso_crear,
          this.user_permiso_editar,
          this.user_permiso_consultar,
          this.user_permiso_cancelar,
          this.user_permiso_eliminar,
          this.user_permiso_ver_documentos,
          this.new_user_empresas_vinculadas
        ).subscribe(
          response => {
            let translate_response = this.translate.instant(response.message);
            if (response.status == "success") {
              setTimeout(function () {
                Swal.fire({
                  position: "center",
                  icon: "success",
                  title: translate_response,
                  showConfirmButton: false,
                  timer: 3000
                })
              }, 1000);
              //console.log(response.token_user_new);
              this.enviaCredencialesUsuario();
              //this.listando_catalogo_de_usuarios();
              //var token_user_new = response.token_user_new;
              //this.users.generaPassCodeUser(segundaDataCode, segundaDataPass, token_user_new).subscribe(
              //  response => {
              //    if (response.status == 'success') {
              //    }
              //  }, error => {
              //  console.log(error);
              //}
              //);
              //window.location.reload();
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
          }, error => {
        console.log(error);
      }
        );
      }
    });
  }

  enviaCredencialesUsuario(){
    var contenidoHtml = '<html><head><title>titulo de la página</title></head>' +
      '<body><div style="background-color: #d3d3d3;display:flex;justify-content:center">' +
      '<h4 style="width: 100%;font-size: 35px;font-weight: bold;"></h4>' +
      '<h6 style="width: 100%;font-weight: 600;"></h6><br>' +
      '<p style="width: 100%;margin: 0;padding: 20px;"></p>' +
      '<p style="width: 100%;margin: 0;padding-left: 20px;">Código de acceso: <strong>' + this.access_code_real + '</strong></p>' +
      '<p style="width: 100%;margin: 0;padding-left: 20px;">Contraseña: <strong>' + this.password_real + '</strong></p>' +
      '</div></body></html>';
    const parametros = {
      from_name: 'SOPORTE SOS',
      from_email: 'soporte@sos-mexico.com.mx',
      to_name: this.new_user_nombre_completo + ' <' + this.new_user_email + '>',
      to_email: this.new_user_email,
      access_code: this.access_code_real,
      pass_code: this.password_real,
      link: 'https://sos-mexico.com.mx/clientes'
    };

    //emailjs.send(user['email'],contenidoHtml,parametros,'')
    emailjs.send('service_dejznyj', 'template_v1nh0fl', parametros, 'H1Nl6vkZbsBm1MtNF')
    .then((response) => {
      //console.log("success", response.status, response.text);
      Swal.fire({
        position: 'center',
        icon: 'success',
        title: response.text,
        showConfirmButton: false,
        timer: 3000
      });
      setTimeout(function () {
        window.location.reload();
      }, 3000);
    }, (err) => {
      //console.log("falla", err);
      Swal.fire({
        position: 'top-end',
        icon: 'warning',
        title: "falla " + err,
        showConfirmButton: false,
        timer: 3000
      })
    });
  }
}
 