import { ChangeDetectorRef, Component, OnInit } from '@angular/core';
import { TranslateService } from '@ngx-translate/core';
import { UsuariosService } from '../../../../soporte_services/usuarios/usuarios-service';
import { ValidationService } from '../../../../soporte_services/validation-service';
import { SecurityArkManager } from '../../../../soporte_services/sesiones/security-ark-manager';
import { SSIC_MENU_REGISTRY, MenuTabConfig } from './catalogo_usuarios_menu';
import Swal from 'sweetalert2';

@Component({
  selector: 'soporte_admin_usuarios',
  standalone: false,
  templateUrl: './admin-usuarios-catalogo.html',
  styleUrls: [
    '../../../../../css_soporte/loading.css',
    '../../../../../css_soporte/datatable.css',
    '../../../../../css_soporte/dropdown.css',
    '../../../../../css_soporte/tabs.css',
    '../../../../../css_soporte/input_group.css',
    '../../../../../css_soporte/file_input.css',
    '../../../../../css_soporte/buttons.css',
    '../../../../../css_soporte/cards.css',
    '../../../../../css_soporte/encabezados.css',
    '../../../../../css_soporte/radioButtons.css',
    '../../../../../css_soporte/paginador.css',
    '../../../../../css_soporte/colores.css',
    '../../../../../css_soporte/switches.css',
    '../../../../../css_soporte/navegador.css',
    '../../../../../css_soporte/explain.css',
    './admin-usuarios-catalogo.css'
  ],
})
export class AdminSoporteUsuarios implements OnInit{
  public window_registo_usuarios:boolean = false;
  usuarios_cat_general: any = [];
  usuarios_cat_activos: any = [];
  usuarios_cat_eliminados: any = [];

  // Lista de componentes para las pestañas
  menuRegistry: MenuTabConfig[] = SSIC_MENU_REGISTRY;

  public window_detalle_usuario:boolean = false;
  selectedUser: any = null;
  user_desglose_info: any = [];
  public token_de_usuario:string = "";
  expandedRowsUsuarios: { [s: string]: boolean } = {};

  empresaSeleccionada:any = null;
  user_desglose_empresa_permisos: any = [];

  constructor(
    public validacion_serv:ValidationService,
    private ark_security:SecurityArkManager,
    private cd: ChangeDetectorRef,
    private translate: TranslateService,
    private users:UsuariosService
  ) { }

  ngOnInit(): void {
    this.listando_catalogo_de_usuarios();
    this.usuarios_activos_function();
    this.usuarios_eliminados_function();
  }

  verRegistroUsuarios() {
    this.window_registo_usuarios = true;
  }

  listando_catalogo_de_usuarios() {
    this.users.usuarios_catalogo_general().subscribe(
      response => {
        //console.log(response);
        if (response.status == 'success') {
          this.usuarios_cat_general = response.usuarios;
          //console.log(this.usuarios_cat_general);
          this.cd.detectChanges();
        }
      }, error => { //console.log(error); }
    );
  }

  usuarios_activos_function() {
    this.users.usuarios_activos().subscribe(
      response => {
        //console.log(response);
        if (response.status == 'success') {
          this.usuarios_cat_activos = response.usuarios;
          //console.log(this.usuarios_cat_activos);
          this.cd.detectChanges();
        }
      }, error => { //console.log(error); }
    );
  }

  usuarios_eliminados_function() {
    this.users.usuarios_eliminados().subscribe(
      response => {
        //console.log(response);
        if (response.status == 'success') {
          this.usuarios_cat_eliminados = response.usuarios;
          //console.log(this.usuarios_cat_eliminados);
          this.cd.detectChanges();
        }
      }, error => { //console.log(error); }
    );
  }

  desgloseUsuario(usuario: any) {
    this.window_detalle_usuario = true;
    this.token_de_usuario = usuario.usuario_token;
    this.selectedUser = usuario;

    this.users.usuarios_catalogo_desglose(usuario.usuario_token).subscribe(
      response => {
        //console.log(response);
        if (response.status == 'success') {
          this.user_desglose_info = response.usuario;
          this.cd.detectChanges();
        }
      }, error => { //console.log(error); }
    );
  }

  verEmpresa(row: any) {
    if (this.empresaSeleccionada === row) {
      this.empresaSeleccionada = null; 
    } else {
      this.empresaSeleccionada = row;
      
      const rawUser = row;
      const menusMap: Record<string, any> = {
        'solicitudes_permisos': rawUser.solicitudes_permisos || [],
        'modules_permisos': rawUser.listModulos || [],
        'ssic_menu_ger': rawUser.conf_gerencia || [],
        'ssic_menu_ing': rawUser.conf_ingresos || [],
        'ssic_menu_egr': rawUser.conf_egresos || [],
        'ssic_menu_inven': rawUser.conf_inventarios || [],
        'ssic_menu_prod': rawUser.conf_produ_process || [],
        'ssic_menu_fnzs': rawUser.conf_finanzas || [],
        'ssic_menu_vhn': rawUser.conf_valor_humano || [],
        'ssic_menu_con': rawUser.conf_contabilidad || [],
        'ssic_menu_tec': rawUser.conf_tec_info || []
      };

      this.user_desglose_empresa_permisos= {
        ...rawUser,
        menus: menusMap
      };
      //console.log('Información formateada:', this.user_desglose_empresa_permisos);
      this.cd.detectChanges();
    }
  }

  getComponentInputs(menuKey: string) {
    return {
      userToken: this.selectedUser?.usuario_token,
      empToken: this.empresaSeleccionada?.empresa_token,
      permisosArea: this.user_desglose_empresa_permisos?.menus[menuKey] || [],
      // Función callback para que el componente hijo notifique cambios de permisos
      onPermissionChange: (payload: any) => this.handleSinglePermissionUpdate(payload)
    };
  }

  handleSinglePermissionUpdate(payload: any) {
    // Procesa actualizaciones individuales emitidas desde cualquiera de los 10 componentes
    //console.log('Permiso cambiado:', payload);
  }

  recrearEmailAccess(user: any) {
    Swal.fire({
      title: this.translate.instant("swal_attenc"),
      text: this.translate.instant("swal_insert"),
      icon: 'question',
      confirmButtonColor: '#388E3C',
      confirmButtonText: this.translate.instant("swal_yes_insert"),
      showCancelButton: true,
      cancelButtonColor: '#D32F2F',
      cancelButtonText: this.translate.instant("swal_cancel"),
    }).then(
      (result) => {
        if (result.isConfirmed) {
          var possible_letter = 'ABCDEFGHIJKLMNÑOPQRSTUVWXYZ';
          var possible_char = '.,#$%&/()=';
          //var email_encriptado = user.usuario_token + user.usuario_alias;
          var email_encriptado = this.ark_security.creadentialEncryptCode(user.usuario_alias);

          this.users.recrea_user_email_access(user.usuario_token,email_encriptado).subscribe(
            response => {
              if (response.status == 'success') {
                this.listando_catalogo_de_usuarios();
                  Swal.fire({
                    position: 'center',
                    icon: 'success',
                    title: response.text,
                    showConfirmButton: false,
                    timer: 3000
                  });
              }
            }, error => { //console.log(error); }
          );
        }
      }
    );
  }

  generaCodigosAccessAndPass(user: any) {
    /*Swal.fire({
      title: this.translate.instant("swal_attenc"),
      text: this.translate.instant("swal_insert"),
      icon: 'question',
      confirmButtonColor: '#388E3C',
      confirmButtonText: this.translate.instant("swal_yes_insert"),
      showCancelButton: true,
      cancelButtonColor: '#D32F2F',
      cancelButtonText: this.translate.instant("swal_cancel"),
    }).then(
      (result) => {
        if (result.isConfirmed) {
          var possible_letter = 'ABCDEFGHIJKLMNÑOPQRSTUVWXYZ';
          var possible_char = '.,#$%&/()=';
          var stringDataCode = user.usuario_token + user.usuario_alias + "code_access";
          var primerDataCode = this.encryptor.santoEncryptCode(stringDataCode).substring(0, 7);
          for (let a = 0; a < 1; a++) {
            primerDataCode = possible_letter.charAt(Math.floor(Math.random() * possible_letter.length)) + primerDataCode;
          }
          var segundaDataCode = this.encryptor.santoEncryptCode(primerDataCode);

          var stringDataPass = user.usuario_token + Math.random() + user.usuario_alias;
          var primerDataPass = this.encryptor.santoEncryptPass(stringDataPass).substring(0, 8);
          for (let i = 0; i < 2; i++) {
            primerDataPass = primerDataPass + possible_char.charAt(Math.floor(Math.random() * possible_char.length));
          }
          for (let j = 0; j < 1; j++) {
            primerDataPass = possible_letter.charAt(Math.floor(Math.random() * possible_letter.length)) + primerDataPass;
          }
          var segundaDataPass = this.encryptor.santoEncryptPass(primerDataPass);
          //console.log(primerDataCode);
          //console.log(primerDataPass);
          this.users.generaPassCodeUser(segundaDataCode, segundaDataPass, user.usuario_token).subscribe(
            response => {
              if (response.status == 'success') {
                this.listando_catalogo_de_usuarios();
                var contenidoHtml = '<html><head><title>titulo de la página</title></head>' +
                  '<body><div style="background-color: #d3d3d3;display:flex;justify-content:center">' +
                  '<h4 style="width: 100%;font-size: 35px;font-weight: bold;"></h4>' +
                  '<h6 style="width: 100%;font-weight: 600;"></h6><br>' +
                  '<p style="width: 100%;margin: 0;padding: 20px;"></p>' +
                  '<p style="width: 100%;margin: 0;padding-left: 20px;">Código de acceso: <strong>' + primerDataCode + '</strong></p>' +
                  '<p style="width: 100%;margin: 0;padding-left: 20px;">Contraseña: <strong>' + primerDataPass + '</strong></p>' +
                  '</div></body></html>';
                const parametros = {
                  from_name: 'SOPORTE SOS',
                  from_email: 'soporte@sos-mexico.com.mx',
                  to_name: user.usuario_alias + ' <' + user.usuario_alias + '>',
                  to_email: user.usuario_alias,
                  access_code: primerDataCode,
                  pass_code: primerDataPass,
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
            }, error => { //console.log(error); }
          );
        }
      }
    );*/
  }

  revocarCodigosAccessAndPass(user: any) {
    /*Swal.fire({
      title: this.translate.instant("swal_attenc"),
      text: this.translate.instant("swal_delete"),
      icon: 'warning',
      confirmButtonColor: '#388E3C',
      confirmButtonText: this.translate.instant("swal_yes_delete"),
      showCancelButton: true,
      cancelButtonColor: '#D32F2F',
      cancelButtonText: this.translate.instant("swal_cancel"),
    }).then(
      (result) => {
        if (result.isConfirmed) {
          this.users.revocaPassCodeUser(user.usuario_token).subscribe(
            response => {
              let translate_response = this.translate.instant(response.message);
              if (response.status == 'success') {
                setTimeout(() => {
                  Swal.fire({
                    position: 'center',
                    icon: 'success',
                    title: translate_response,
                    showConfirmButton: false,
                    timer: 3000
                  });
                }, 3000);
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
          );
        }
      }
    );*/
  }

  eliminarUsuarioPapelera(user: any) {
    Swal.fire({
      title: this.translate.instant("swal_attenc"),
      text: this.translate.instant("swal_delete"),
      icon: 'warning',
      confirmButtonColor: '#388E3C',
      confirmButtonText: 'Sí, actualizar',
      showCancelButton: true,
      cancelButtonColor: '#D32F2F',
      cancelButtonText: this.translate.instant("swal_cancel"),
    }).then((result) => {
      if (result.isConfirmed) {
        this.users.usuarios_eliminar_papelera(user.usuario_token).subscribe(
          response => {
            let translate_response = this.translate.instant(response.message);
            if (response.status == 'success') {
              Swal.fire({
                position: 'center',
                icon: 'success',
                title: translate_response,
                showConfirmButton: false,
                timer: 3000
              })
              this.listando_catalogo_de_usuarios();
              this.usuarios_activos_function();
              this.usuarios_eliminados_function();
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
    });
  }

  restauraUsuario(user: any) {
    Swal.fire({
      title: this.translate.instant("swal_attenc"),
      text: this.translate.instant("swal_restore"),
      icon: 'warning',
      confirmButtonColor: '#388E3C',
      confirmButtonText: 'Sí, actualizar',
      showCancelButton: true,
      cancelButtonColor: '#D32F2F',
      cancelButtonText: this.translate.instant("swal_cancel"),
    }).then((result) => {
      if (result.isConfirmed) {
        this.users.usuarios_restaurar(user.usuario_token).subscribe(
          response => {
            let translate_response = this.translate.instant(response.message);
            if (response.status == 'success') {
              Swal.fire({
                position: 'center',
                icon: 'success',
                title: translate_response,
                showConfirmButton: false,
                timer: 3000
              })
              this.listando_catalogo_de_usuarios();
              this.usuarios_activos_function();
              this.usuarios_eliminados_function();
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

      }
    });
  }
}
