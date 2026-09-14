import { Component, Input } from '@angular/core';
import { UsuariosService } from '../../../../../servicios/soporte/usuarios/serv_user.service';
import { EmpleadosService } from '../../../../../servicios/ssic/empleados.service';
import { ServEncryptService } from '../../../../../servicios/ssic/serv-encrypt.service';
import { ValidatorServService } from '../../../../../servicios/validator-serv.service';
import { EmpresasServService } from '../../../../../servicios/ssic/empresas-serv.service';
import { TranslateService } from '@ngx-translate/core';
import Swal from 'sweetalert2';

@Component({
  selector: 'config_gral_usuario_detalle',
  standalone: false,
  templateUrl: './detalle-usuario.html',
  styleUrls: [
    '../../../../../styles/explain.css',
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
    '../../../../../styles/explain.css',
    '../../tec_info.css',
    './detalle-usuario.css',
  ]
})
export class DetalleUsuario {
  user_desglose_info: any = [];
  user_conf_ingresos: any = [];
  public user_id_token:string = "";

  constructor(
    private trab_serv: EmpleadosService,
    private encryptor: ServEncryptService,
    public validator: ValidatorServService,
    public emp_serv: EmpresasServService,
    private translate: TranslateService,
    private users:UsuariosService
  ) { }

  @Input() set usuarioID(value: string) {
    if (value) {
      this.user_id_token = value;
      this.desgloseUsuario();
    }
  }

  desgloseUsuario() {
    this.users.usuarios_catalogo_desglose(this.user_id_token).subscribe(
      response => {
        console.log(response);
        if (response.status == 'success') {
          this.user_desglose_info = response.usuario;
          console.log(this.user_desglose_info)
        }
      }, error => { console.log(error); }
    );
  }

  userAccesoModuloSsic(usuario_empresa: any, usuario_user: any, acceso: any) {
    Swal.fire({
      title: this.translate.instant("swal_attenc"),
      text: this.translate.instant("swal_update"),
      icon: "warning",
      confirmButtonColor: "#388E3C",
      confirmButtonText: this.translate.instant("swal_yes_update"),
      showCancelButton: true,
      cancelButtonColor: "#D32F2F",
    }).then((result) => {
      if (result.isConfirmed) {
        this.users.user_acceso_modulo_ssic(usuario_empresa, usuario_user, acceso).subscribe(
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
          }, error => { console.log(error); }
        );
      }
    })
  }
  
  userAccesoModuloDescargaXml(usuario_empresa: any, usuario_user: any, acceso: any) {
    Swal.fire({
      title: this.translate.instant("swal_attenc"),
      text: this.translate.instant("swal_update"),
      icon: "warning",
      confirmButtonColor: "#388E3C",
      confirmButtonText: this.translate.instant("swal_yes_update"),
      showCancelButton: true,
      cancelButtonColor: "#D32F2F",
    }).then((result) => {
      if (result.isConfirmed) {
        this.users.user_acceso_modulo_descarga_xml(usuario_empresa, usuario_user, acceso).subscribe(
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
          }, error => { console.log(error); }
        );
      }
    })
  }

  userAccesoModuloLogistica(usuario_empresa: any, usuario_user: any, acceso: any) {
    Swal.fire({
      title: this.translate.instant("swal_attenc"),
      text: this.translate.instant("swal_update"),
      icon: "warning",
      confirmButtonColor: "#388E3C",
      confirmButtonText: this.translate.instant("swal_yes_update"),
      showCancelButton: true,
      cancelButtonColor: "#D32F2F",
    }).then((result) => {
      if (result.isConfirmed) {
        this.users.user_acceso_modulo_logistica(usuario_empresa, usuario_user, acceso).subscribe(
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
          }, error => { console.log(error); }
        );
      }
    })
  }

  userAccesoModuloCompras(usuario_empresa: any, usuario_user: any, acceso: any) {
    Swal.fire({
      title: this.translate.instant("swal_attenc"),
      text: this.translate.instant("swal_update"),
      icon: "warning",
      confirmButtonColor: "#388E3C",
      confirmButtonText: this.translate.instant("swal_yes_update"),
      showCancelButton: true,
      cancelButtonColor: "#D32F2F",
    }).then((result) => {
      if (result.isConfirmed) {
        this.users.user_acceso_modulo_compras(usuario_empresa, usuario_user, acceso).subscribe(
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
          }, error => { console.log(error); }
        );
      }
    })
  }

  userAccesoModuloProyectos(usuario_empresa: any, usuario_user: any, acceso: any) {
    Swal.fire({
      title: this.translate.instant("swal_attenc"),
      text: this.translate.instant("swal_update"),
      icon: "warning",
      confirmButtonColor: "#388E3C",
      confirmButtonText: this.translate.instant("swal_yes_update"),
      showCancelButton: true,
      cancelButtonColor: "#D32F2F",
    }).then((result) => {
      if (result.isConfirmed) {
        this.users.user_acceso_modulo_proyectos(usuario_empresa, usuario_user, acceso).subscribe(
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
          }, error => { console.log(error); }
        );
      }
    })
  }
  
  userAccesoModuloTerceros(usuario_empresa: any, usuario_user: any, acceso: any) {
    Swal.fire({
      title: this.translate.instant("swal_attenc"),
      text: this.translate.instant("swal_update"),
      icon: "warning",
      confirmButtonColor: "#388E3C",
      confirmButtonText: this.translate.instant("swal_yes_update"),
      showCancelButton: true,
      cancelButtonColor: "#D32F2F",
    }).then((result) => {
      if (result.isConfirmed) {
        this.users.user_acceso_modulo_terceros(usuario_empresa, usuario_user, acceso).subscribe(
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
          }, error => { console.log(error); }
        );
      }
    })
  }

  userAccesoModuloTercerosAssociates(usuario_empresa: any, usuario_user: any, acceso: any) {
    Swal.fire({
      title: this.translate.instant("swal_attenc"),
      text: this.translate.instant("swal_update"),
      icon: "warning",
      confirmButtonColor: "#388E3C",
      confirmButtonText: this.translate.instant("swal_yes_update"),
      showCancelButton: true,
      cancelButtonColor: "#D32F2F",
    }).then((result) => {
      if (result.isConfirmed) {
        this.users.user_acceso_modulo_terceros_associates(usuario_empresa, usuario_user, acceso).subscribe(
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
          }, error => { console.log(error); }
        );
      }
    })
  }

  userAccesoModuloTercerosClientes(usuario_empresa: any, usuario_user: any, acceso: any) {
    Swal.fire({
      title: this.translate.instant("swal_attenc"),
      text: this.translate.instant("swal_update"),
      icon: "warning",
      confirmButtonColor: "#388E3C",
      confirmButtonText: this.translate.instant("swal_yes_update"),
      showCancelButton: true,
      cancelButtonColor: "#D32F2F",
    }).then((result) => {
      if (result.isConfirmed) {
        this.users.user_acceso_modulo_terceros_clientes(usuario_empresa, usuario_user, acceso).subscribe(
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
          }, error => { console.log(error); }
        );
      }
    })
  }

  userAccesoModuloTercerosProveedores(usuario_empresa: any, usuario_user: any, acceso: any) {
    Swal.fire({
      title: this.translate.instant("swal_attenc"),
      text: this.translate.instant("swal_update"),
      icon: "warning",
      confirmButtonColor: "#388E3C",
      confirmButtonText: this.translate.instant("swal_yes_update"),
      showCancelButton: true,
      cancelButtonColor: "#D32F2F",
    }).then((result) => {
      if (result.isConfirmed) {
        this.users.user_acceso_modulo_terceros_proveedores(usuario_empresa, usuario_user, acceso).subscribe(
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
          }, error => { console.log(error); }
        );
      }
    })
  }

  userAccesoModuloTercerosEmpleados(usuario_empresa: any, usuario_user: any, acceso: any) {
    Swal.fire({
      title: this.translate.instant("swal_attenc"),
      text: this.translate.instant("swal_update"),
      icon: "warning",
      confirmButtonColor: "#388E3C",
      confirmButtonText: this.translate.instant("swal_yes_update"),
      showCancelButton: true,
      cancelButtonColor: "#D32F2F",
    }).then((result) => {
      if (result.isConfirmed) {
        this.users.user_acceso_modulo_terceros_empleados(usuario_empresa, usuario_user, acceso).subscribe(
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
          }, error => { console.log(error); }
        );
      }
    })
  }
  
  //ingresos
  userIngresosPermAcceso(usuario_empresa: any, usuario_user: any, acceso: any) {
    Swal.fire({
      title: this.translate.instant("swal_attenc"),
      text: this.translate.instant("swal_update"),
      icon: "warning",
      confirmButtonColor: "#388E3C",
      confirmButtonText: this.translate.instant("swal_yes_update"),
      showCancelButton: true,
      cancelButtonColor: "#D32F2F",
    }).then((result) => {
      if (result.isConfirmed) {
        this.users.user_permisos_ingresos_acceso(usuario_empresa, usuario_user, acceso).subscribe(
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

              this.user_conf_ingresos["jerarquia"] = response.new_jerarquia;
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
          }, error => { console.log(error); }
        );
      }
    })
  }

  userIngresosPermJerarquia(usuario_empresa: any, usuario_user: any, jerarquia: any) {
    Swal.fire({
      title: this.translate.instant("swal_attenc"),
      text: this.translate.instant("swal_update"),
      icon: "warning",
      confirmButtonColor: "#388E3C",
      confirmButtonText: this.translate.instant("swal_yes_update"),
      showCancelButton: true,
      cancelButtonColor: "#D32F2F",
    }).then((result) => {
      if (result.isConfirmed) {
        this.users.user_permisos_ingresos_jerarquia(usuario_empresa, usuario_user, jerarquia).subscribe(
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

              this.user_conf_ingresos["jerarquia"] = response.new_jerarquia;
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
          }, error => { console.log(error); }
        );
      }
    })
  }

  userIngresosPermCrear(usuario_empresa: any, usuario_user: any, perm_crear: any) {
    Swal.fire({
      title: this.translate.instant("swal_attenc"),
      text: this.translate.instant("swal_update"),
      icon: "warning",
      confirmButtonColor: "#388E3C",
      confirmButtonText: this.translate.instant("swal_yes_update"),
      showCancelButton: true,
      cancelButtonColor: "#D32F2F",
    }).then((result) => {
      if (result.isConfirmed) {
        this.users.user_permisos_ingresos_crear(usuario_empresa, usuario_user, perm_crear).subscribe(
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

              this.user_conf_ingresos["bool_ingr_perm_crear"] = response.new_crear;

              //for (let i = 0; i < this.usuarios_catalogo.length; i++) {
              //  const user = this.usuarios_catalogo[i];
              //  if (user["user_token"] == usuario_user) {
              //    console.log(response.new_crear);
              //    if (user["permisos_solicitud"].length > 0) {
              //      for (let b = 0; b < user["permisos_solicitud"].length; b++) {
              //        const soli_user = user["permisos_solicitud"][b];
              //        if (soli_user["modulo"] == "ingr" && soli_user["permiso"] == "crear") {
              //          user["permisos_solicitud"].splice(b);
              //          if (user["permisos_solicitud"].length == 0) {
              //            user["class_perm"] = "col-12 noneView";
              //            user["class_user"] = "col-12";
              //          }
              //        }
              //      }
              //    }
              //  }
              //}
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
          }, error => { console.log(error); }
        );
      }
    })
  }

  userIngresosPermEditar(usuario_empresa: any, usuario_user: any, perm_editar: any) {
    Swal.fire({
      title: this.translate.instant("swal_attenc"),
      text: this.translate.instant("swal_update"),
      icon: "warning",
      confirmButtonColor: "#388E3C",
      confirmButtonText: this.translate.instant("swal_yes_update"),
      showCancelButton: true,
      cancelButtonColor: "#D32F2F",
    }).then((result) => {
      if (result.isConfirmed) {
        this.users.user_permisos_ingresos_editar(usuario_empresa, usuario_user, perm_editar).subscribe(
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

              //for (let i = 0; i < this.usuarios_catalogo.length; i++) {
              //  const user = this.usuarios_catalogo[i];
              //  if (user["user_token"] == usuario_user) {
              //    console.log(response.new_editar);
              //    user["conf_ingresos"][0]["bool_ingr_perm_editar"] = response.new_editar;
              //    if (user["permisos_solicitud"].length > 0) {
              //      for (let b = 0; b < user["permisos_solicitud"].length; b++) {
              //        const soli_user = user["permisos_solicitud"][b];
              //        if (soli_user["modulo"] == "ingr" && soli_user["permiso"] == "editar") {
              //          user["permisos_solicitud"].splice(b);
              //          if (user["permisos_solicitud"].length == 0) {
              //            user["class_perm"] = "col-12 noneView";
              //            user["class_user"] = "col-12";
              //          }
              //        }
              //      }
              //    }
              //  }
              //}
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
          }, error => { console.log(error); }
        );
      }
    })
  }

  userIngresosPermConsultar(usuario_empresa: any, usuario_user: any, perm_consulta: any) {
    Swal.fire({
      title: this.translate.instant("swal_attenc"),
      text: this.translate.instant("swal_update"),
      icon: "warning",
      confirmButtonColor: "#388E3C",
      confirmButtonText: this.translate.instant("swal_yes_update"),
      showCancelButton: true,
      cancelButtonColor: "#D32F2F",
    }).then((result) => {
      if (result.isConfirmed) {
        this.users.user_permisos_ingresos_consultar(usuario_empresa, usuario_user, perm_consulta).subscribe(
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

              //for (let i = 0; i < this.usuarios_catalogo.length; i++) {
              //  const user = this.usuarios_catalogo[i];
              //  if (user["user_token"] == usuario_user) {
              //    console.log(response.new_editar);
              //    user["conf_ingresos"][0]["bool_ingr_perm_consulta"] = response.new_consultar;
              //    if (user["permisos_solicitud"].length > 0) {
              //      for (let b = 0; b < user["permisos_solicitud"].length; b++) {
              //        const soli_user = user["permisos_solicitud"][b];
              //        if (soli_user["modulo"] == "ingr" && soli_user["permiso"] == "consulta") {
              //          user["permisos_solicitud"].splice(b);
              //          if (user["permisos_solicitud"].length == 0) {
              //            user["class_perm"] = "col-12 noneView";
              //            user["class_user"] = "col-12";
              //          }
              //        }
              //      }
              //    }
              //  }
              //}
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
          }, error => { console.log(error); }
        );
      }
    })
  }

  userIngresosPermEliminar(usuario_empresa: any, usuario_user: any, perm_elimina: any) {
    Swal.fire({
      title: this.translate.instant("swal_attenc"),
      text: this.translate.instant("swal_update"),
      icon: "warning",
      confirmButtonColor: "#388E3C",
      confirmButtonText: this.translate.instant("swal_yes_update"),
      showCancelButton: true,
      cancelButtonColor: "#D32F2F",
    }).then((result) => {
      if (result.isConfirmed) {
        this.users.user_permisos_ingresos_eliminar(usuario_empresa, usuario_user, perm_elimina).subscribe(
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

              //for (let i = 0; i < this.usuarios_catalogo.length; i++) {
              //  const user = this.usuarios_catalogo[i];
              //  if (user["user_token"] == usuario_user) {
              //    console.log(response.new_editar);
              //    user["conf_ingresos"][0]["bool_ingr_perm_elimina"] = response.new_eliminar;
              //    if (user["permisos_solicitud"].length > 0) {
              //      for (let b = 0; b < user["permisos_solicitud"].length; b++) {
              //        const soli_user = user["permisos_solicitud"][b];
              //        if (soli_user["modulo"] == "ingr" && soli_user["permiso"] == "eliminar") {
              //          user["permisos_solicitud"].splice(b);
              //          if (user["permisos_solicitud"].length == 0) {
              //            user["class_perm"] = "col-12 noneView";
              //            user["class_user"] = "col-12";
              //          }
              //        }
              //      }
              //    }
              //  }
              //}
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
          }, error => { console.log(error); }
        );
      }
    })
  }

  userIngresosPermVerDocs(usuario_empresa: any, usuario_user: any, perm_ver_docs: any) {
    Swal.fire({
      title: this.translate.instant("swal_attenc"),
      text: this.translate.instant("swal_update"),
      icon: "warning",
      confirmButtonColor: "#388E3C",
      confirmButtonText: this.translate.instant("swal_yes_update"),
      showCancelButton: true,
      cancelButtonColor: "#D32F2F",
    }).then((result) => {
      if (result.isConfirmed) {
        this.users.user_permisos_ingresos_ver_docs(usuario_empresa, usuario_user, perm_ver_docs).subscribe(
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

              //for (let i = 0; i < this.usuarios_catalogo.length; i++) {
              //  const user = this.usuarios_catalogo[i];
              //  if (user["user_token"] == usuario_user) {
              //    console.log(response.new_editar);
              //    user["conf_ingresos"][0]["bool_ingr_perm_ver_docs"] = response.new_ver_docs;
              //    if (user["permisos_solicitud"].length > 0) {
              //      for (let b = 0; b < user["permisos_solicitud"].length; b++) {
              //        const soli_user = user["permisos_solicitud"][b];
              //        if (soli_user["modulo"] == "ingr" && soli_user["permiso"] == "ver_docs") {
              //          user["permisos_solicitud"].splice(b);
              //          if (user["permisos_solicitud"].length == 0) {
              //            user["class_perm"] = "col-12 noneView";
              //            user["class_user"] = "col-12";
              //          }
              //        }
              //      }
              //    }
              //  }
              //}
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
          }, error => { console.log(error); }
        );
      }
    })
  }

  //Catalogos
  //Route::post("user_permisos_ingresos_catalogos_modulo",[MAIN_UsuarioController::class,"userPermisosIngresosCatalogosModulo"]);
  //Route::post("user_permisos_ingresos_mercancias",[MAIN_UsuarioController::class,"userPermisosIngresosMercancias"]);
  //Route::post("user_permisos_ingresos_servicios",[MAIN_UsuarioController::class,"userPermisosIngresosServicios"]);
  //Route::post("user_permisos_ingresos_lista_precios",[MAIN_UsuarioController::class,"userPermisosIngresosListaPrecios"]);
  //Route::post("user_permisos_ingresos_descuentos",[MAIN_UsuarioController::class,"userPermisosIngresosDescuentos"]);
  //Route::post("user_permisos_ingresos_promociones",[MAIN_UsuarioController::class,"userPermisosIngresosPromociones"]);
  //Route::post("user_permisos_ingresos_impuestos",[MAIN_UsuarioController::class,"userPermisosIngresosImpuestos"]);
  //Route::post("user_permisos_ingresos_clientes",[MAIN_UsuarioController::class,"userPermisosIngresosClientes"]);
  //Route::post("user_permisos_ingresos_ventas_modulo",[MAIN_UsuarioController::class,"userPermisosIngresosVentasModulo"]);
  //Route::post("user_permisos_ingresos_pedidos",[MAIN_UsuarioController::class,"userPermisosIngresosPedidos"]);
  //Route::post("user_permisos_ingresos_ventas",[MAIN_UsuarioController::class,"userPermisosIngresosVentas"]);
  //Route::post("user_permisos_ingresos_seguimiento_ventas",[MAIN_UsuarioController::class,"userPermisosIngresosSeguimientoVentas"]);
  //Route::post("user_permisos_ingresos_devoluciones",[MAIN_UsuarioController::class,"userPermisosIngresosDevoluciones"]);
  //Route::post("user_permisos_ingresos_facturacion",[MAIN_UsuarioController::class,"userPermisosIngresosFacturacion"]);
  //Route::post("user_permisos_ingresos_reportes",[MAIN_UsuarioController::class,"userPermisosIngresosReportes"]);
  //egresos
  userEgresosPermAcceso(usuario_empresa: any, usuario_user: any, acceso: any) {
    Swal.fire({
      title: this.translate.instant("swal_attenc"),
      text: this.translate.instant("swal_update"),
      icon: "warning",
      confirmButtonColor: "#388E3C",
      confirmButtonText: this.translate.instant("swal_yes_update"),
      showCancelButton: true,
      cancelButtonColor: "#D32F2F",
    }).then((result) => {
      if (result.isConfirmed) {
        this.users.user_permisos_egresos_acceso(usuario_empresa, usuario_user, acceso).subscribe(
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

              //for (let i = 0; i < this.usuarios_catalogo.length; i++) {
              //  const user = this.usuarios_catalogo[i];
              //  if (user["user_token"] == usuario_user) {
              //    console.log(response.new_jerarquia);
              //    user["conf_ingresos"][0]["jerarquia"] = response.new_jerarquia;
              //  }
              //}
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
          }, error => { console.log(error); }
        );
      }
    })
  }

  userEgresosPermJerarquia(usuario_empresa: any, usuario_user: any, jerarquia: any) {
    Swal.fire({
      title: this.translate.instant("swal_attenc"),
      text: this.translate.instant("swal_update"),
      icon: "warning",
      confirmButtonColor: "#388E3C",
      confirmButtonText: this.translate.instant("swal_yes_update"),
      showCancelButton: true,
      cancelButtonColor: "#D32F2F",
    }).then((result) => {
      if (result.isConfirmed) {
        this.users.user_permisos_egresos_jerarquia(usuario_empresa, usuario_user, jerarquia).subscribe(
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

              //for (let i = 0; i < this.usuarios_catalogo.length; i++) {
              //  const user = this.usuarios_catalogo[i];
              //  if (user["user_token"] == usuario_user) {
              //    console.log(response.new_jerarquia);
              //    //user["conf_ingresos"][0]["jerarquia"] = response.new_jerarquia; 
              //    user["conf_egresos"][0]["jerarquia"] = response.new_jerarquia;
              //  }
              //}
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
          }, error => { console.log(error); }
        );
      }
    })
  }

  userEgresosPermCrear(usuario_empresa: any, usuario_user: any, perm_crear: any) {
     console.log(usuario_user);
    Swal.fire({
      title: this.translate.instant("swal_attenc"),
      text: this.translate.instant("swal_update"),
      icon: "warning",
      confirmButtonColor: "#388E3C",
      confirmButtonText: this.translate.instant("swal_yes_update"),
      showCancelButton: true,
      cancelButtonColor: "#D32F2F",
    }).then((result) => {
      if (result.isConfirmed) {
        this.users.user_permisos_egresos_crear(usuario_empresa, usuario_user, perm_crear).subscribe(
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

              //for (let i = 0; i < this.usuarios_catalogo.length; i++) {
              //  const user = this.usuarios_catalogo[i];
              //  if (user["user_token"] == usuario_user) {
              //    console.log(response.new_crear);
              //    user["conf_egresos"][0]["bool_eegr_perm_crear"] = response.new_crear;
              //    if (user["permisos_solicitud"].length > 0) {
              //      for (let b = 0; b < user["permisos_solicitud"].length; b++) {
              //        const soli_user = user["permisos_solicitud"][b];
              //        if (soli_user["modulo"] == "eegr" && soli_user["permiso"] == "crear") {
              //          user["permisos_solicitud"].splice(b);
              //          if (user["permisos_solicitud"].length == 0) {
              //            user["class_perm"] = "col-12 noneView";
              //            user["class_user"] = "col-12";
              //          }
              //        }
              //      }
              //    }
              //  }
              //}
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
          }, error => { console.log(error); }
        );
      }
    })
  }

  userEgresosPermEditar(usuario_empresa: any, usuario_user: any, perm_editar: any) {
    Swal.fire({
      title: this.translate.instant("swal_attenc"),
      text: this.translate.instant("swal_update"),
      icon: "warning",
      confirmButtonColor: "#388E3C",
      confirmButtonText: this.translate.instant("swal_yes_update"),
      showCancelButton: true,
      cancelButtonColor: "#D32F2F",
    }).then((result) => {
      if (result.isConfirmed) {
        this.users.user_permisos_egresos_editar(usuario_empresa, usuario_user, perm_editar).subscribe(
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

              //for (let i = 0; i < this.usuarios_catalogo.length; i++) {
              //  const user = this.usuarios_catalogo[i];
              //  if (user["user_token"] == usuario_user) {
              //    console.log(response.new_editar);
              //    user["conf_egresos"][0]["bool_eegr_perm_editar"] = response.new_editar;
              //    if (user["permisos_solicitud"].length > 0) {
              //      for (let b = 0; b < user["permisos_solicitud"].length; b++) {
              //        const soli_user = user["permisos_solicitud"][b];
              //        if (soli_user["modulo"] == "eegr" && soli_user["permiso"] == "editar") {
              //          user["permisos_solicitud"].splice(b);
              //          if (user["permisos_solicitud"].length == 0) {
              //            user["class_perm"] = "col-12 noneView";
              //            user["class_user"] = "col-12";
              //          }
              //        }
              //      }
              //    }
              //  }
              //}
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
          }, error => { console.log(error); }
        );
      }
    })
  }

  userEgresosPermConsultar(usuario_empresa: any, usuario_user: any, perm_consulta: any) {
    Swal.fire({
      title: this.translate.instant("swal_attenc"),
      text: this.translate.instant("swal_update"),
      icon: "warning",
      confirmButtonColor: "#388E3C",
      confirmButtonText: this.translate.instant("swal_yes_update"),
      showCancelButton: true,
      cancelButtonColor: "#D32F2F",
    }).then((result) => {
      if (result.isConfirmed) {
        this.users.user_permisos_egresos_consultar(usuario_empresa, usuario_user, perm_consulta).subscribe(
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

              //for (let i = 0; i < this.usuarios_catalogo.length; i++) {
              //  const user = this.usuarios_catalogo[i];
              //  if (user["user_token"] == usuario_user) {
              //    console.log(response.new_editar);
              //    user["conf_egresos"][0]["bool_eegr_perm_consulta"] = response.new_consultar;
              //    if (user["permisos_solicitud"].length > 0) {
              //      for (let b = 0; b < user["permisos_solicitud"].length; b++) {
              //        const soli_user = user["permisos_solicitud"][b];
              //        if (soli_user["modulo"] == "eegr" && soli_user["permiso"] == "consulta") {
              //          user["permisos_solicitud"].splice(b);
              //          if (user["permisos_solicitud"].length == 0) {
              //            user["class_perm"] = "col-12 noneView";
              //            user["class_user"] = "col-12";
              //          }
              //        }
              //      }
              //    }
              //  }
              //}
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
          }, error => { console.log(error); }
        );
      }
    })
  }

  userEgresosPermEliminar(usuario_empresa: any, usuario_user: any, perm_elimina: any) {
    Swal.fire({
      title: this.translate.instant("swal_attenc"),
      text: this.translate.instant("swal_update"),
      icon: "warning",
      confirmButtonColor: "#388E3C",
      confirmButtonText: this.translate.instant("swal_yes_update"),
      showCancelButton: true,
      cancelButtonColor: "#D32F2F",
    }).then((result) => {
      if (result.isConfirmed) {
        this.users.user_permisos_egresos_eliminar(usuario_empresa, usuario_user, perm_elimina).subscribe(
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

              //for (let i = 0; i < this.usuarios_catalogo.length; i++) {
              //  const user = this.usuarios_catalogo[i];
              //  if (user["user_token"] == usuario_user) {
              //    console.log(response.new_editar);
              //    user["conf_egresos"][0]["bool_eegr_perm_elimina"] = response.new_eliminar;
              //    if (user["permisos_solicitud"].length > 0) {
              //      for (let b = 0; b < user["permisos_solicitud"].length; b++) {
              //        const soli_user = user["permisos_solicitud"][b];
              //        if (soli_user["modulo"] == "eegr" && soli_user["permiso"] == "eliminar") {
              //          user["permisos_solicitud"].splice(b);
              //          if (user["permisos_solicitud"].length == 0) {
              //            user["class_perm"] = "col-12 noneView";
              //            user["class_user"] = "col-12";
              //          }
              //        }
              //      }
              //    }
              //  }
              //}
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
          }, error => { console.log(error); }
        );
      }
    })
  }

  userEgresosPermVerDocs(usuario_empresa: any, usuario_user: any, perm_ver_docs: any) {
    Swal.fire({
      title: this.translate.instant("swal_attenc"),
      text: this.translate.instant("swal_update"),
      icon: "warning",
      confirmButtonColor: "#388E3C",
      confirmButtonText: this.translate.instant("swal_yes_update"),
      showCancelButton: true,
      cancelButtonColor: "#D32F2F",
    }).then((result) => {
      if (result.isConfirmed) {
        this.users.user_permisos_egresos_ver_docs(usuario_empresa, usuario_user, perm_ver_docs).subscribe(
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

              //for (let i = 0; i < this.usuarios_catalogo.length; i++) {
              //  const user = this.usuarios_catalogo[i];
              //  if (user["user_token"] == usuario_user) {
              //    console.log(response.new_editar);
              //    user["conf_egresos"][0]["bool_perm_ver_docs"] = response.new_ver_docs;
              //    if (user["permisos_solicitud"].length > 0) {
              //      for (let b = 0; b < user["permisos_solicitud"].length; b++) {
              //        const soli_user = user["permisos_solicitud"][b];
              //        if (soli_user["modulo"] == "eegr" && soli_user["permiso"] == "ver_docs") {
              //          user["permisos_solicitud"].splice(b);
              //          if (user["permisos_solicitud"].length == 0) {
              //            user["class_perm"] = "col-12 noneView";
              //            user["class_user"] = "col-12";
              //          }
              //        }
              //      }
              //    }
              //  }
              //}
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
          }, error => { console.log(error); }
        );
      }
    })
  }

  //Route::post("user_permisos_egresos_catalogos_modulo",[MAIN_UsuarioController::class,"userPermisosEgresosCatalogosModulo"]);
  //Route::post("user_permisos_egresos_productos",[MAIN_UsuarioController::class,"userPermisosEgresosProductos"]);
  //Route::post("user_permisos_egresos_servicios",[MAIN_UsuarioController::class,"userPermisosEgresosServicios"]);
  //Route::post("user_permisos_egresos_activos_fijos",[MAIN_UsuarioController::class,"userPermisosEgresosActivosFijos"]);
  //Route::post("user_permisos_egresos_activos_intang",[MAIN_UsuarioController::class,"userPermisosEgresosActivosIntang"]);
  //Route::post("user_permisos_egresos_proveedores",[MAIN_UsuarioController::class,"userPermisosEgresosProveedores"]);
  //Route::post("user_permisos_egresos_establecimientos",[MAIN_UsuarioController::class,"userPermisosEgresosEstablecimientos"]);
  //Compras
  //Route::post("user_permisos_egresos_compras_modulo",[MAIN_UsuarioController::class,"userPermisosEgresosComprasModulo"]);
  //Route::post("user_permisos_egresos_requisiciones",[MAIN_UsuarioController::class,"userPermisosEgresosRequisiciones"]);
  //Route::post("user_permisos_egresos_cotizaciones",[MAIN_UsuarioController::class,"userPermisosEgresosCotizaciones"]);
  //Route::post("user_permisos_egresos_compra_directa",[MAIN_UsuarioController::class,"userPermisosEgresosCompraDirecta"]);
  //Route::post("user_permisos_egresos_compra_seguimiento",[MAIN_UsuarioController::class,"userPermisosEgresosCompraSeguimiento"]);
  
  //finanzas
  userFinanzasPermAcceso(usuario_empresa: any, usuario_user: any, acceso: any) {
    Swal.fire({
      title: this.translate.instant("swal_attenc"),
      text: this.translate.instant("swal_update"),
      icon: "warning",
      confirmButtonColor: "#388E3C",
      confirmButtonText: this.translate.instant("swal_yes_update"),
      showCancelButton: true,
      cancelButtonColor: "#D32F2F",
    }).then((result) => {
      if (result.isConfirmed) {
        this.users.user_permisos_finanzas_acceso(usuario_empresa, usuario_user, acceso).subscribe(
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

              //for (let i = 0; i < this.usuarios_catalogo.length; i++) {
              //  const user = this.usuarios_catalogo[i];
              //  if (user["user_token"] == usuario_user) {
              //    console.log(response.new_jerarquia);
              //    user["conf_ingresos"][0]["jerarquia"] = response.new_jerarquia;
              //  }
              //}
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
          }, error => { console.log(error); }
        );
      }
    })
  }

  userFinanzasPermJerarquia(usuario_empresa: any, usuario_user: any, jerarquia: any) {
    Swal.fire({
      title: this.translate.instant("swal_attenc"),
      text: this.translate.instant("swal_update"),
      icon: "warning",
      confirmButtonColor: "#388E3C",
      confirmButtonText: this.translate.instant("swal_yes_update"),
      showCancelButton: true,
      cancelButtonColor: "#D32F2F",
    }).then((result) => {
      if (result.isConfirmed) {
        this.users.user_permisos_finanzas_jerarquia(usuario_empresa, usuario_user, jerarquia).subscribe(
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

              //for (let i = 0; i < this.usuarios_catalogo.length; i++) {
              //  const user = this.usuarios_catalogo[i];
              //  if (user["user_token"] == usuario_user) {
              //    console.log(response.new_jerarquia);
              //    //user["conf_finanzas"][0]["jerarquia"] = response.new_jerarquia; 
              //    user["conf_finanzas"][0]["jerarquia"] = response.new_jerarquia;
              //  }
              //}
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
          }, error => { console.log(error); }
        );
      }
    })
  }

  userFinanzasPermCrear(usuario_empresa: any, usuario_user: any, perm_crear: any) {
    Swal.fire({
      title: this.translate.instant("swal_attenc"),
      text: this.translate.instant("swal_update"),
      icon: "warning",
      confirmButtonColor: "#388E3C",
      confirmButtonText: this.translate.instant("swal_yes_update"),
      showCancelButton: true,
      cancelButtonColor: "#D32F2F",
    }).then((result) => {
      if (result.isConfirmed) {
        this.users.user_permisos_finanzas_crear(usuario_empresa, usuario_user, perm_crear).subscribe(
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

              //for (let i = 0; i < this.usuarios_catalogo.length; i++) {
              //  const user = this.usuarios_catalogo[i];
              //  if (user["user_token"] == usuario_user) {
              //    console.log(response.new_crear);
              //    user["conf_finanzas"][0]["bool_fnzs_perm_crear"] = response.new_crear;
              //    if (user["permisos_solicitud"].length > 0) {
              //      for (let b = 0; b < user["permisos_solicitud"].length; b++) {
              //        const soli_user = user["permisos_solicitud"][b];
              //        if (soli_user["modulo"] == "fnzs" && soli_user["permiso"] == "crear") {
              //          user["permisos_solicitud"].splice(b);
              //          if (user["permisos_solicitud"].length == 0) {
              //            user["class_perm"] = "col-12 noneView";
              //            user["class_user"] = "col-12";
              //          }
              //        }
              //      }
              //    }
              //  }
              //}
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
          }, error => { console.log(error); }
        );
      }
    })
  }

  userFinanzasPermEditar(usuario_empresa: any, usuario_user: any, perm_editar: any) {
    Swal.fire({
      title: this.translate.instant("swal_attenc"),
      text: this.translate.instant("swal_update"),
      icon: "warning",
      confirmButtonColor: "#388E3C",
      confirmButtonText: this.translate.instant("swal_yes_update"),
      showCancelButton: true,
      cancelButtonColor: "#D32F2F",
    }).then((result) => {
      if (result.isConfirmed) {
        this.users.user_permisos_finanzas_editar(usuario_empresa, usuario_user, perm_editar).subscribe(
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

              //for (let i = 0; i < this.usuarios_catalogo.length; i++) {
              //  const user = this.usuarios_catalogo[i];
              //  if (user["user_token"] == usuario_user) {
              //    console.log(response.new_editar);
              //    user["conf_finanzas"][0]["bool_fnzs_perm_editar"] = response.new_editar;
              //    if (user["permisos_solicitud"].length > 0) {
              //      for (let b = 0; b < user["permisos_solicitud"].length; b++) {
              //        const soli_user = user["permisos_solicitud"][b];
              //        if (soli_user["modulo"] == "fnzs" && soli_user["permiso"] == "editar") {
              //          user["permisos_solicitud"].splice(b);
              //          if (user["permisos_solicitud"].length == 0) {
              //            user["class_perm"] = "col-12 noneView";
              //            user["class_user"] = "col-12";
              //          }
              //        }
              //      }
              //    }
              //  }
              //}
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
          }, error => { console.log(error); }
        );
      }
    })
  }

  userFinanzasPermConsultar(usuario_empresa: any, usuario_user: any, perm_consulta: any) {
    Swal.fire({
      title: this.translate.instant("swal_attenc"),
      text: this.translate.instant("swal_update"),
      icon: "warning",
      confirmButtonColor: "#388E3C",
      confirmButtonText: this.translate.instant("swal_yes_update"),
      showCancelButton: true,
      cancelButtonColor: "#D32F2F",
    }).then((result) => {
      if (result.isConfirmed) {
        this.users.user_permisos_finanzas_consultar(usuario_empresa, usuario_user, perm_consulta).subscribe(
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

              //for (let i = 0; i < this.usuarios_catalogo.length; i++) {
              //  const user = this.usuarios_catalogo[i];
              //  if (user["user_token"] == usuario_user) {
              //    console.log(response.new_editar);
              //    user["conf_finanzas"][0]["bool_fnzs_perm_consulta"] = response.new_consultar;
              //    if (user["permisos_solicitud"].length > 0) {
              //      for (let b = 0; b < user["permisos_solicitud"].length; b++) {
              //        const soli_user = user["permisos_solicitud"][b];
              //        if (soli_user["modulo"] == "fnzs" && soli_user["permiso"] == "consulta") {
              //          user["permisos_solicitud"].splice(b);
              //          if (user["permisos_solicitud"].length == 0) {
              //            user["class_perm"] = "col-12 noneView";
              //            user["class_user"] = "col-12";
              //          }
              //        }
              //      }
              //    }
              //  }
              //}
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
          }, error => { console.log(error); }
        );
      }
    })
  }

  userFinanzasPermEliminar(usuario_empresa: any, usuario_user: any, perm_elimina: any) {
    Swal.fire({
      title: this.translate.instant("swal_attenc"),
      text: this.translate.instant("swal_update"),
      icon: "warning",
      confirmButtonColor: "#388E3C",
      confirmButtonText: this.translate.instant("swal_yes_update"),
      showCancelButton: true,
      cancelButtonColor: "#D32F2F",
    }).then((result) => {
      if (result.isConfirmed) {
        this.users.user_permisos_finanzas_eliminar(usuario_empresa, usuario_user, perm_elimina).subscribe(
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

              //for (let i = 0; i < this.usuarios_catalogo.length; i++) {
              //  const user = this.usuarios_catalogo[i];
              //  if (user["user_token"] == usuario_user) {
              //    console.log(response.new_editar);
              //    user["conf_finanzas"][0]["bool_fnzs_perm_elimina"] = response.new_eliminar;
              //    if (user["permisos_solicitud"].length > 0) {
              //      for (let b = 0; b < user["permisos_solicitud"].length; b++) {
              //        const soli_user = user["permisos_solicitud"][b];
              //        if (soli_user["modulo"] == "fnzs" && soli_user["permiso"] == "eliminar") {
              //          user["permisos_solicitud"].splice(b);
              //          if (user["permisos_solicitud"].length == 0) {
              //            user["class_perm"] = "col-12 noneView";
              //            user["class_user"] = "col-12";
              //          }
              //        }
              //      }
              //    }
              //  }
              //}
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
          }, error => { console.log(error); }
        );
      }
    })
  }

  userFinanzasPermVerDocs(usuario_empresa: any, usuario_user: any, perm_ver_docs: any) {
    Swal.fire({
      title: this.translate.instant("swal_attenc"),
      text: this.translate.instant("swal_update"),
      icon: "warning",
      confirmButtonColor: "#388E3C",
      confirmButtonText: this.translate.instant("swal_yes_update"),
      showCancelButton: true,
      cancelButtonColor: "#D32F2F",
    }).then((result) => {
      if (result.isConfirmed) {
        this.users.user_permisos_finanzas_ver_docs(usuario_empresa, usuario_user, perm_ver_docs).subscribe(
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

              //for (let i = 0; i < this.usuarios_catalogo.length; i++) {
              //  const user = this.usuarios_catalogo[i];
              //  if (user["user_token"] == usuario_user) {
              //    console.log(response.new_editar);
              //    user["conf_finanzas"][0]["bool_fnzs_perm_ver_docs"] = response.new_ver_docs;
              //    if (user["permisos_solicitud"].length > 0) {
              //      for (let b = 0; b < user["permisos_solicitud"].length; b++) {
              //        const soli_user = user["permisos_solicitud"][b];
              //        if (soli_user["modulo"] == "fnzs" && soli_user["permiso"] == "ver_docs") {
              //          user["permisos_solicitud"].splice(b);
              //          if (user["permisos_solicitud"].length == 0) {
              //            user["class_perm"] = "col-12 noneView";
              //            user["class_user"] = "col-12";
              //          }
              //        }
              //      }
              //    }
              //  }
              //}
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
          }, error => { console.log(error); }
        );
      }
    })
  }

  //Route::post("user_permisos_finanzas_catalogos_modulo",[MAIN_UsuarioController::class,"userPermisosFinanzasCatalogosModulo"]);
  //Route::post("user_permisos_finanzas_cuentas_bancarias",[MAIN_UsuarioController::class,"userPermisosFinanzasCuentasBancarias"]);
  //Route::post("user_permisos_finanzas_caja",[MAIN_UsuarioController::class,"userPermisosFinanzasCaja"]);
  //Route::post("user_permisos_finanzas_monederos_electronicos",[MAIN_UsuarioController::class,"userPermisosFinanzasMonederosElectronicos"]);
  //Route::post("user_permisos_finanzas_dispositivos_electronicos",[MAIN_UsuarioController::class,"userPermisosFinanzasDispositivosElectronicos"]);
  //Route::post("user_permisos_finanzas_control_mov_bancarios",[MAIN_UsuarioController::class,"userPermisosFinanzasControlMovBancarios"]);
  //Route::post("user_permisos_finanzas_control_mov_efectivo",[MAIN_UsuarioController::class,"userPermisosFinanzasControlMovEfectivo"]);
  //Route::post("user_permisos_finanzas_ordenes_pago",[MAIN_UsuarioController::class,"userPermisosFinanzasOrdenesPago"]);
  //Route::post("user_permisos_finanzas_ajustes_ycpr",[MAIN_UsuarioController::class,"userPermisosFinanzasAjustesyCPR"]);
  //Route::post("user_permisos_finanzas_info_bancaria",[MAIN_UsuarioController::class,"userPermisosFinanzasInfoBancaria"]);

  //valor_humano
  userValorHumanoPermAcceso(usuario_empresa: any, usuario_user: any, acceso: any) {
    Swal.fire({
      title: this.translate.instant("swal_attenc"),
      text: this.translate.instant("swal_update"),
      icon: "warning",
      confirmButtonColor: "#388E3C",
      confirmButtonText: this.translate.instant("swal_yes_update"),
      showCancelButton: true,
      cancelButtonColor: "#D32F2F",
    }).then((result) => {
      if (result.isConfirmed) {
        this.users.user_permisos_valor_humano_acceso(usuario_empresa, usuario_user, acceso).subscribe(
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

              //for (let i = 0; i < this.usuarios_catalogo.length; i++) {
              //  const user = this.usuarios_catalogo[i];
              //  if (user["user_token"] == usuario_user) {
              //    console.log(response.new_jerarquia);
              //    user["conf_ingresos"][0]["jerarquia"] = response.new_jerarquia;
              //  }
              //}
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
          }, error => { console.log(error); }
        );
      }
    })
  }

  userValorHumanoPermJerarquia(usuario_empresa: any, usuario_user: any, jerarquia: any) {
    Swal.fire({
      title: this.translate.instant("swal_attenc"),
      text: this.translate.instant("swal_update"),
      icon: "warning",
      confirmButtonColor: "#388E3C",
      confirmButtonText: this.translate.instant("swal_yes_update"),
      showCancelButton: true,
      cancelButtonColor: "#D32F2F",
    }).then((result) => {
      if (result.isConfirmed) {
        this.users.user_permisos_valor_humano_jerarquia(usuario_empresa, usuario_user, jerarquia).subscribe(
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

              //for (let i = 0; i < this.usuarios_catalogo.length; i++) {
              //  const user = this.usuarios_catalogo[i];
              //  if (user["user_token"] == usuario_user) {
              //    console.log(response.new_jerarquia);
              //    //user["conf_valor_humano"][0]["jerarquia"] = response.new_jerarquia; 
              //    user["conf_valor_humano"][0]["jerarquia"] = response.new_jerarquia;
              //  }
              //}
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
          }, error => { console.log(error); }
        );
      }
    })
  }

  userValorHumanoPermCrear(usuario_empresa: any, usuario_user: any, perm_crear: any) {
    Swal.fire({
      title: this.translate.instant("swal_attenc"),
      text: this.translate.instant("swal_update"),
      icon: "warning",
      confirmButtonColor: "#388E3C",
      confirmButtonText: this.translate.instant("swal_yes_update"),
      showCancelButton: true,
      cancelButtonColor: "#D32F2F",
    }).then((result) => {
      if (result.isConfirmed) {
        this.users.user_permisos_valor_humano_crear(usuario_empresa, usuario_user, perm_crear).subscribe(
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

              //for (let i = 0; i < this.usuarios_catalogo.length; i++) {
              //  const user = this.usuarios_catalogo[i];
              //  if (user["user_token"] == usuario_user) {
              //    console.log(response.new_crear);
              //    user["conf_valor_humano"][0]["bool_vhum_perm_crear"] = response.new_crear;
              //    if (user["permisos_solicitud"].length > 0) {
              //      for (let b = 0; b < user["permisos_solicitud"].length; b++) {
              //        const soli_user = user["permisos_solicitud"][b];
              //        if (soli_user["modulo"] == "vhum" && soli_user["permiso"] == "crear") {
              //          user["permisos_solicitud"].splice(b);
              //          if (user["permisos_solicitud"].length == 0) {
              //            user["class_perm"] = "col-12 noneView";
              //            user["class_user"] = "col-12";
              //          }
              //        }
              //      }
              //    }
              //  }
              //}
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
          }, error => { console.log(error); }
        );
      }
    })
  }

  userValorHumanoPermEditar(usuario_empresa: any, usuario_user: any, perm_editar: any) {
    Swal.fire({
      title: this.translate.instant("swal_attenc"),
      text: this.translate.instant("swal_update"),
      icon: "warning",
      confirmButtonColor: "#388E3C",
      confirmButtonText: this.translate.instant("swal_yes_update"),
      showCancelButton: true,
      cancelButtonColor: "#D32F2F",
    }).then((result) => {
      if (result.isConfirmed) {
        this.users.user_permisos_valor_humano_editar(usuario_empresa, usuario_user, perm_editar).subscribe(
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

              //for (let i = 0; i < this.usuarios_catalogo.length; i++) {
              //  const user = this.usuarios_catalogo[i];
              //  if (user["user_token"] == usuario_user) {
              //    console.log(response.new_editar);
              //    user["conf_valor_humano"][0]["bool_vhum_perm_editar"] = response.new_editar;
              //    if (user["permisos_solicitud"].length > 0) {
              //      for (let b = 0; b < user["permisos_solicitud"].length; b++) {
              //        const soli_user = user["permisos_solicitud"][b];
              //        if (soli_user["modulo"] == "vhum" && soli_user["permiso"] == "editar") {
              //          user["permisos_solicitud"].splice(b);
              //          if (user["permisos_solicitud"].length == 0) {
              //            user["class_perm"] = "col-12 noneView";
              //            user["class_user"] = "col-12";
              //          }
              //        }
              //      }
              //    }
              //  }
              //}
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
          }, error => { console.log(error); }
        );
      }
    })
  }

  userValorHumanoPermConsultar(usuario_empresa: any, usuario_user: any, perm_consulta: any) {
    Swal.fire({
      title: this.translate.instant("swal_attenc"),
      text: this.translate.instant("swal_update"),
      icon: "warning",
      confirmButtonColor: "#388E3C",
      confirmButtonText: this.translate.instant("swal_yes_update"),
      showCancelButton: true,
      cancelButtonColor: "#D32F2F",
    }).then((result) => {
      if (result.isConfirmed) {
        this.users.user_permisos_valor_humano_consultar(usuario_empresa, usuario_user, perm_consulta).subscribe(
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

              //for (let i = 0; i < this.usuarios_catalogo.length; i++) {
              //  const user = this.usuarios_catalogo[i];
              //  if (user["user_token"] == usuario_user) {
              //    console.log(response.new_consultar);
              //    user["conf_valor_humano"][0]["bool_vhum_perm_consulta"] = response.new_consultar;
              //    if (user["permisos_solicitud"].length > 0) {
              //      for (let b = 0; b < user["permisos_solicitud"].length; b++) {
              //        const soli_user = user["permisos_solicitud"][b];
              //        if (soli_user["modulo"] == "vhum" && soli_user["permiso"] == "consulta") {
              //          user["permisos_solicitud"].splice(b);
              //          if (user["permisos_solicitud"].length == 0) {
              //            user["class_perm"] = "col-12 noneView";
              //            user["class_user"] = "col-12";
              //          }
              //        }
              //      }
              //    }
              //  }
              //}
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
          }, error => { console.log(error); }
        );
      }
    })
  }

  userValorHumanoPermEliminar(usuario_empresa: any, usuario_user: any, perm_elimina: any) {
    Swal.fire({
      title: this.translate.instant("swal_attenc"),
      text: this.translate.instant("swal_update"),
      icon: "warning",
      confirmButtonColor: "#388E3C",
      confirmButtonText: this.translate.instant("swal_yes_update"),
      showCancelButton: true,
      cancelButtonColor: "#D32F2F",
    }).then((result) => {
      if (result.isConfirmed) {
        this.users.user_permisos_valor_humano_eliminar(usuario_empresa, usuario_user, perm_elimina).subscribe(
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

              //for (let i = 0; i < this.usuarios_catalogo.length; i++) {
              //  const user = this.usuarios_catalogo[i];
              //  if (user["user_token"] == usuario_user) {
              //    console.log(response.new_editar);
              //    user["conf_valor_humano"][0]["bool_vhum_perm_elimina"] = response.new_eliminar;
              //    if (user["permisos_solicitud"].length > 0) {
              //      for (let b = 0; b < user["permisos_solicitud"].length; b++) {
              //        const soli_user = user["permisos_solicitud"][b];
              //        if (soli_user["modulo"] == "vhum" && soli_user["permiso"] == "eliminar") {
              //          user["permisos_solicitud"].splice(b);
              //          if (user["permisos_solicitud"].length == 0) {
              //            user["class_perm"] = "col-12 noneView";
              //            user["class_user"] = "col-12";
              //          }
              //        }
              //      }
              //    }
              //  }
              //}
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
          }, error => { console.log(error); }
        );
      }
    })
  }

  userValorHumanoPermVerDocs(usuario_empresa: any, usuario_user: any, perm_ver_docs: any) {
    Swal.fire({
      title: this.translate.instant("swal_attenc"),
      text: this.translate.instant("swal_update"),
      icon: "warning",
      confirmButtonColor: "#388E3C",
      confirmButtonText: this.translate.instant("swal_yes_update"),
      showCancelButton: true,
      cancelButtonColor: "#D32F2F",
    }).then((result) => {
      if (result.isConfirmed) {
        this.users.user_permisos_valor_humano_ver_docs(usuario_empresa, usuario_user, perm_ver_docs).subscribe(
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

              //for (let i = 0; i < this.usuarios_catalogo.length; i++) {
              //  const user = this.usuarios_catalogo[i];
              //  if (user["user_token"] == usuario_user) {
              //    console.log(response.new_editar);
              //    user["conf_valor_humano"][0]["bool_vhum_perm_ver_docs"] = response.new_ver_docs;
              //    if (user["permisos_solicitud"].length > 0) {
              //      for (let b = 0; b < user["permisos_solicitud"].length; b++) {
              //        const soli_user = user["permisos_solicitud"][b];
              //        if (soli_user["modulo"] == "vhum" && soli_user["permiso"] == "ver_docs") {
              //          user["permisos_solicitud"].splice(b);
              //          if (user["permisos_solicitud"].length == 0) {
              //            user["class_perm"] = "col-12 noneView";
              //            user["class_user"] = "col-12";
              //          }
              //        }
              //      }
              //    }
              //  }
              //}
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
          }, error => { console.log(error); }
        );
      }
    })
  }

  //Route::post("user_permisos_valor_humano_catalogos",[MAIN_UsuarioController::class,"userPermisosValorHumanoCatalogos"]);
  //Route::post("user_permisos_valor_humano_reembolsos",[MAIN_UsuarioController::class,"userPermisosValorHumanoReembolsos"]);
  //Route::post("user_permisos_valor_humano_justificacion_gastos",[MAIN_UsuarioController::class,"userPermisosValorHumanoJustificacionGastos"]);
  //Route::post("user_permisos_valor_humano_reportes",[MAIN_UsuarioController::class,"userPermisosValorHumanoReportes"]);

  //contabilidad
  userContabilidadPermAcceso(usuario_empresa: any, usuario_user: any, acceso: any) {
    Swal.fire({
      title: this.translate.instant("swal_attenc"),
      text: this.translate.instant("swal_update"),
      icon: "warning",
      confirmButtonColor: "#388E3C",
      confirmButtonText: this.translate.instant("swal_yes_update"),
      showCancelButton: true,
      cancelButtonColor: "#D32F2F",
    }).then((result) => {
      if (result.isConfirmed) {
        this.users.user_permisos_contabilidad_acceso(usuario_empresa, usuario_user, acceso).subscribe(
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

              //for (let i = 0; i < this.usuarios_catalogo.length; i++) {
              //  const user = this.usuarios_catalogo[i];
              //  if (user["user_token"] == usuario_user) {
              //    console.log(response.new_jerarquia);
              //    user["conf_ingresos"][0]["jerarquia"] = response.new_jerarquia;
              //  }
              //}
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
          }, error => { console.log(error); }
        );
      }
    })
  }

  userContabilidadPermJerarquia(usuario_empresa: any, usuario_user: any, jerarquia: any) {
    Swal.fire({
      title: this.translate.instant("swal_attenc"),
      text: this.translate.instant("swal_update"),
      icon: "warning",
      confirmButtonColor: "#388E3C",
      confirmButtonText: this.translate.instant("swal_yes_update"),
      showCancelButton: true,
      cancelButtonColor: "#D32F2F",
    }).then((result) => {
      if (result.isConfirmed) {
        this.users.user_permisos_contabilidad_jerarquia(usuario_empresa, usuario_user, jerarquia).subscribe(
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

              //for (let i = 0; i < this.usuarios_catalogo.length; i++) {
              //  const user = this.usuarios_catalogo[i];
              //  if (user["user_token"] == usuario_user) {
              //    console.log(response.new_jerarquia);
              //    //user["conf_contabilidad"][0]["jerarquia"] = response.new_jerarquia; 
              //    user["conf_contabilidad"][0]["jerarquia"] = response.new_jerarquia;
              //  }
              //}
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
          }, error => { console.log(error); }
        );
      }
    })
  }

  userContabilidadPermCrear(usuario_empresa: any, usuario_user: any, perm_crear: any) {
    Swal.fire({
      title: this.translate.instant("swal_attenc"),
      text: this.translate.instant("swal_update"),
      icon: "warning",
      confirmButtonColor: "#388E3C",
      confirmButtonText: this.translate.instant("swal_yes_update"),
      showCancelButton: true,
      cancelButtonColor: "#D32F2F",
    }).then((result) => {
      if (result.isConfirmed) {
        this.users.user_permisos_contabilidad_crear(usuario_empresa, usuario_user, perm_crear).subscribe(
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

              //for (let i = 0; i < this.usuarios_catalogo.length; i++) {
              //  const user = this.usuarios_catalogo[i];
              //  if (user["user_token"] == usuario_user) {
              //    console.log(response.new_crear);
              //    user["conf_contabilidad"][0]["bool_cont_perm_crear"] = response.new_crear;
              //    if (user["permisos_solicitud"].length > 0) {
              //      for (let b = 0; b < user["permisos_solicitud"].length; b++) {
              //        const soli_user = user["permisos_solicitud"][b];
              //        if (soli_user["modulo"] == "cont" && soli_user["permiso"] == "crear") {
              //          user["permisos_solicitud"].splice(b);
              //          if (user["permisos_solicitud"].length == 0) {
              //            user["class_perm"] = "col-12 noneView";
              //            user["class_user"] = "col-12";
              //          }
              //        }
              //      }
              //    }
              //  }
              //}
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
          }, error => { console.log(error); }
        );
      }
    })
  }

  userContabilidadPermEditar(usuario_empresa: any, usuario_user: any, perm_editar: any) {
    Swal.fire({
      title: this.translate.instant("swal_attenc"),
      text: this.translate.instant("swal_update"),
      icon: "warning",
      confirmButtonColor: "#388E3C",
      confirmButtonText: this.translate.instant("swal_yes_update"),
      showCancelButton: true,
      cancelButtonColor: "#D32F2F",
    }).then((result) => {
      if (result.isConfirmed) {
        this.users.user_permisos_contabilidad_editar(usuario_empresa, usuario_user, perm_editar).subscribe(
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

              //for (let i = 0; i < this.usuarios_catalogo.length; i++) {
              //  const user = this.usuarios_catalogo[i];
              //  if (user["user_token"] == usuario_user) {
              //    console.log(response.new_editar);
              //    user["conf_contabilidad"][0]["bool_cont_perm_editar"] = response.new_editar;
              //    if (user["permisos_solicitud"].length > 0) {
              //      for (let b = 0; b < user["permisos_solicitud"].length; b++) {
              //        const soli_user = user["permisos_solicitud"][b];
              //        if (soli_user["modulo"] == "cont" && soli_user["permiso"] == "editar") {
              //          user["permisos_solicitud"].splice(b);
              //          if (user["permisos_solicitud"].length == 0) {
              //            user["class_perm"] = "col-12 noneView";
              //            user["class_user"] = "col-12";
              //          }
              //        }
              //      }
              //    }
              //  }
              //}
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
          }, error => { console.log(error); }
        );
      }
    })
  }

  userContabilidadPermConsultar(usuario_empresa: any, usuario_user: any, perm_consulta: any) {
    Swal.fire({
      title: this.translate.instant("swal_attenc"),
      text: this.translate.instant("swal_update"),
      icon: "warning",
      confirmButtonColor: "#388E3C",
      confirmButtonText: this.translate.instant("swal_yes_update"),
      showCancelButton: true,
      cancelButtonColor: "#D32F2F",
    }).then((result) => {
      if (result.isConfirmed) {
        this.users.user_permisos_contabilidad_consultar(usuario_empresa, usuario_user, perm_consulta).subscribe(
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

              //for (let i = 0; i < this.usuarios_catalogo.length; i++) {
              //  const user = this.usuarios_catalogo[i];
              //  if (user["user_token"] == usuario_user) {
              //    console.log(response.new_editar);
              //    user["conf_contabilidad"][0]["bool_cont_perm_consulta"] = response.new_consultar;
              //    if (user["permisos_solicitud"].length > 0) {
              //      for (let b = 0; b < user["permisos_solicitud"].length; b++) {
              //        const soli_user = user["permisos_solicitud"][b];
              //        if (soli_user["modulo"] == "cont" && soli_user["permiso"] == "consulta") {
              //          user["permisos_solicitud"].splice(b);
              //          if (user["permisos_solicitud"].length == 0) {
              //            user["class_perm"] = "col-12 noneView";
              //            user["class_user"] = "col-12";
              //          }
              //        }
              //      }
              //    }
              //  }
              //}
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
          }, error => { console.log(error); }
        );
      }
    })
  }

  userContabilidadPermEliminar(usuario_empresa: any, usuario_user: any, perm_elimina: any) {
    Swal.fire({
      title: this.translate.instant("swal_attenc"),
      text: this.translate.instant("swal_update"),
      icon: "warning",
      confirmButtonColor: "#388E3C",
      confirmButtonText: this.translate.instant("swal_yes_update"),
      showCancelButton: true,
      cancelButtonColor: "#D32F2F",
    }).then((result) => {
      if (result.isConfirmed) {
        this.users.user_permisos_contabilidad_eliminar(usuario_empresa, usuario_user, perm_elimina).subscribe(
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

              //for (let i = 0; i < this.usuarios_catalogo.length; i++) {
              //  const user = this.usuarios_catalogo[i];
              //  if (user["user_token"] == usuario_user) {
              //    console.log(response.new_editar);
              //    user["conf_contabilidad"][0]["bool_cont_perm_elimina"] = response.new_eliminar;
              //    if (user["permisos_solicitud"].length > 0) {
              //      for (let b = 0; b < user["permisos_solicitud"].length; b++) {
              //        const soli_user = user["permisos_solicitud"][b];
              //        if (soli_user["modulo"] == "cont" && soli_user["permiso"] == "eliminar") {
              //          user["permisos_solicitud"].splice(b);
              //          if (user["permisos_solicitud"].length == 0) {
              //            user["class_perm"] = "col-12 noneView";
              //            user["class_user"] = "col-12";
              //          }
              //        }
              //      }
              //    }
              //  }
              //}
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
          }, error => { console.log(error); }
        );
      }
    })
  }

  userContabilidadPermVerDocs(usuario_empresa: any, usuario_user: any, perm_ver_docs: any) {
    Swal.fire({
      title: this.translate.instant("swal_attenc"),
      text: this.translate.instant("swal_update"),
      icon: "warning",
      confirmButtonColor: "#388E3C",
      confirmButtonText: this.translate.instant("swal_yes_update"),
      showCancelButton: true,
      cancelButtonColor: "#D32F2F",
    }).then((result) => {
      if (result.isConfirmed) {
        this.users.user_permisos_contabilidad_ver_docs(usuario_empresa, usuario_user, perm_ver_docs).subscribe(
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

              //for (let i = 0; i < this.usuarios_catalogo.length; i++) {
              //  const user = this.usuarios_catalogo[i];
              //  if (user["user_token"] == usuario_user) {
              //    console.log(response.new_editar);
              //    user["conf_contabilidad"][0]["bool_cont_perm_ver_docs"] = response.new_ver_docs;
              //    if (user["permisos_solicitud"].length > 0) {
              //      for (let b = 0; b < user["permisos_solicitud"].length; b++) {
              //        const soli_user = user["permisos_solicitud"][b];
              //        if (soli_user["modulo"] == "cont" && soli_user["permiso"] == "ver_docs") {
              //          user["permisos_solicitud"].splice(b);
              //          if (user["permisos_solicitud"].length == 0) {
              //            user["class_perm"] = "col-12 noneView";
              //            user["class_user"] = "col-12";
              //          }
              //        }
              //      }
              //    }
              //  }
              //}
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
          }, error => { console.log(error); }
        );
      }
    })
  }

  //Route::post("user_permisos_contabilidad_catalogos",[MAIN_UsuarioController::class,"userPermisosContabilidadCatalogos"]);
  //Route::post("user_permisos_contabilidad_politicas",[MAIN_UsuarioController::class,"userPermisosContabilidadPoliticas"]);
  //Route::post("user_permisos_contabilidad_catalogo_cuentas",[MAIN_UsuarioController::class,"userPermisosContabilidadCatalogoCuentas"]);
  //Route::post("user_permisos_contabilidad_estados_financieros",[MAIN_UsuarioController::class,"userPermisosContabilidadEstadosFinancieros"]);
  //Route::post("user_permisos_contabilidad_reportes",[MAIN_UsuarioController::class,"userPermisosContabilidadReportes"]);

  //tec_info
  userTecInfoPermAcceso(usuario_empresa: any, usuario_user: any, acceso: any) {
    Swal.fire({
      title: this.translate.instant("swal_attenc"),
      text: this.translate.instant("swal_update"),
      icon: "warning",
      confirmButtonColor: "#388E3C",
      confirmButtonText: this.translate.instant("swal_yes_update"),
      showCancelButton: true,
      cancelButtonColor: "#D32F2F",
    }).then((result) => {
      if (result.isConfirmed) {
        this.users.user_permisos_teci_info_acceso(usuario_empresa, usuario_user, acceso).subscribe(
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

              //for (let i = 0; i < this.usuarios_catalogo.length; i++) {
              //  const user = this.usuarios_catalogo[i];
              //  if (user["user_token"] == usuario_user) {
              //    console.log(response.new_jerarquia);
              //    user["conf_ingresos"][0]["jerarquia"] = response.new_jerarquia;
              //  }
              //}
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
          }, error => { console.log(error); }
        );
      }
    })
  }

  userTecInfoPermJerarquia(usuario_empresa: any, usuario_user: any, jerarquia: any) {
    Swal.fire({
      title: this.translate.instant("swal_attenc"),
      text: this.translate.instant("swal_update"),
      icon: "warning",
      confirmButtonColor: "#388E3C",
      confirmButtonText: this.translate.instant("swal_yes_update"),
      showCancelButton: true,
      cancelButtonColor: "#D32F2F",
    }).then((result) => {
      if (result.isConfirmed) {
        this.users.user_permisos_teci_info_jerarquia(usuario_empresa, usuario_user, jerarquia).subscribe(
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

              //for (let i = 0; i < this.usuarios_catalogo.length; i++) {
              //  const user = this.usuarios_catalogo[i];
              //  if (user["user_token"] == usuario_user) {
              //    console.log(response.new_jerarquia);
              //    //user["conf_tec_info"][0]["jerarquia"] = response.new_jerarquia; 
              //    user["conf_tec_info"][0]["jerarquia"] = response.new_jerarquia;
              //  }
              //}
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
          }, error => { console.log(error); }
        );
      }
    })
  }

  userTecInfoPermCrear(usuario_empresa: any, usuario_user: any, perm_crear: any) {
    Swal.fire({
      title: this.translate.instant("swal_attenc"),
      text: this.translate.instant("swal_update"),
      icon: "warning",
      confirmButtonColor: "#388E3C",
      confirmButtonText: this.translate.instant("swal_yes_update"),
      showCancelButton: true,
      cancelButtonColor: "#D32F2F",
    }).then((result) => {
      if (result.isConfirmed) {
        this.users.user_permisos_teci_info_crear(usuario_empresa, usuario_user, perm_crear).subscribe(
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

              //for (let i = 0; i < this.usuarios_catalogo.length; i++) {
              //  const user = this.usuarios_catalogo[i];
              //  if (user["user_token"] == usuario_user) {
              //    console.log(response.new_crear);
              //    user["conf_tec_info"][0]["bool_teci_perm_crear"] = response.new_crear;
              //    if (user["permisos_solicitud"].length > 0) {
              //      for (let b = 0; b < user["permisos_solicitud"].length; b++) {
              //        const soli_user = user["permisos_solicitud"][b];
              //        if (soli_user["modulo"] == "teci" && soli_user["permiso"] == "crear") {
              //          user["permisos_solicitud"].splice(b);
              //          if (user["permisos_solicitud"].length == 0) {
              //            user["class_perm"] = "col-12 noneView";
              //            user["class_user"] = "col-12";
              //          }
              //        }
              //      }
              //    }
              //  }
              //}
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
          }, error => { console.log(error); }
        );
      }
    })
  }

  userTecInfoPermEditar(usuario_empresa: any, usuario_user: any, perm_editar: any) {
    Swal.fire({
      title: this.translate.instant("swal_attenc"),
      text: this.translate.instant("swal_update"),
      icon: "warning",
      confirmButtonColor: "#388E3C",
      confirmButtonText: this.translate.instant("swal_yes_update"),
      showCancelButton: true,
      cancelButtonColor: "#D32F2F",
    }).then((result) => {
      if (result.isConfirmed) {
        this.users.user_permisos_teci_info_editar(usuario_empresa, usuario_user, perm_editar).subscribe(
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

              //for (let i = 0; i < this.usuarios_catalogo.length; i++) {
              //  const user = this.usuarios_catalogo[i];
              //  if (user["user_token"] == usuario_user) {
              //    console.log(response.new_editar);
              //    user["conf_tec_info"][0]["bool_teci_perm_editar"] = response.new_editar;
              //    if (user["permisos_solicitud"].length > 0) {
              //      for (let b = 0; b < user["permisos_solicitud"].length; b++) {
              //        const soli_user = user["permisos_solicitud"][b];
              //        if (soli_user["modulo"] == "teci" && soli_user["permiso"] == "editar") {
              //          user["permisos_solicitud"].splice(b);
              //          if (user["permisos_solicitud"].length == 0) {
              //            user["class_perm"] = "col-12 noneView";
              //            user["class_user"] = "col-12";
              //          }
              //        }
              //      }
              //    }
              //  }
              //}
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
          }, error => { console.log(error); }
        );
      }
    })
  }

  userTecInfoPermConsultar(usuario_empresa: any, usuario_user: any, perm_consulta: any) {
    Swal.fire({
      title: this.translate.instant("swal_attenc"),
      text: this.translate.instant("swal_update"),
      icon: "warning",
      confirmButtonColor: "#388E3C",
      confirmButtonText: this.translate.instant("swal_yes_update"),
      showCancelButton: true,
      cancelButtonColor: "#D32F2F",
    }).then((result) => {
      if (result.isConfirmed) {
        this.users.user_permisos_teci_info_consultar(usuario_empresa, usuario_user, perm_consulta).subscribe(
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

              //for (let i = 0; i < this.usuarios_catalogo.length; i++) {
              //  const user = this.usuarios_catalogo[i];
              //  if (user["user_token"] == usuario_user) {
              //    console.log(response.new_editar);
              //    user["conf_tec_info"][0]["bool_teci_perm_consulta"] = response.new_consultar;
              //    if (user["permisos_solicitud"].length > 0) {
              //      for (let b = 0; b < user["permisos_solicitud"].length; b++) {
              //        const soli_user = user["permisos_solicitud"][b];
              //        if (soli_user["modulo"] == "teci" && soli_user["permiso"] == "consulta") {
              //          user["permisos_solicitud"].splice(b);
              //          if (user["permisos_solicitud"].length == 0) {
              //            user["class_perm"] = "col-12 noneView";
              //            user["class_user"] = "col-12";
              //          }
              //        }
              //      }
              //    }
              //  }
              //}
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
          }, error => { console.log(error); }
        );
      }
    })
  }

  userTecInfoPermEliminar(usuario_empresa: any, usuario_user: any, perm_elimina: any) {
    Swal.fire({
      title: this.translate.instant("swal_attenc"),
      text: this.translate.instant("swal_update"),
      icon: "warning",
      confirmButtonColor: "#388E3C",
      confirmButtonText: this.translate.instant("swal_yes_update"),
      showCancelButton: true,
      cancelButtonColor: "#D32F2F",
    }).then((result) => {
      if (result.isConfirmed) {
        this.users.user_permisos_teci_info_eliminar(usuario_empresa, usuario_user, perm_elimina).subscribe(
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

              //for (let i = 0; i < this.usuarios_catalogo.length; i++) {
              //  const user = this.usuarios_catalogo[i];
              //  if (user["user_token"] == usuario_user) {
              //    console.log(response.new_editar);
              //    user["conf_tec_info"][0]["bool_teci_perm_elimina"] = response.new_eliminar;
              //    if (user["permisos_solicitud"].length > 0) {
              //      for (let b = 0; b < user["permisos_solicitud"].length; b++) {
              //        const soli_user = user["permisos_solicitud"][b];
              //        if (soli_user["modulo"] == "teci" && soli_user["permiso"] == "eliminar") {
              //          user["permisos_solicitud"].splice(b);
              //          if (user["permisos_solicitud"].length == 0) {
              //            user["class_perm"] = "col-12 noneView";
              //            user["class_user"] = "col-12";
              //          }
              //        }
              //      }
              //    }
              //  }
              //}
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
          }, error => { console.log(error); }
        );
      }
    })
  }

  userTecInfoPermVerDocs(usuario_empresa: any, usuario_user: any, perm_ver_docs: any) {
    Swal.fire({
      title: this.translate.instant("swal_attenc"),
      text: this.translate.instant("swal_update"),
      icon: "warning",
      confirmButtonColor: "#388E3C",
      confirmButtonText: this.translate.instant("swal_yes_update"),
      showCancelButton: true,
      cancelButtonColor: "#D32F2F",
    }).then((result) => {
      if (result.isConfirmed) {
        this.users.user_permisos_teci_info_ver_docs(usuario_empresa, usuario_user, perm_ver_docs).subscribe(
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

              //for (let i = 0; i < this.usuarios_catalogo.length; i++) {
              //  const user = this.usuarios_catalogo[i];
              //  if (user["user_token"] == usuario_user) {
              //    console.log(response.new_editar);
              //    user["conf_tec_info"][0]["bool_teci_perm_ver_docs"] = response.new_ver_docs;
              //    if (user["permisos_solicitud"].length > 0) {
              //      for (let b = 0; b < user["permisos_solicitud"].length; b++) {
              //        const soli_user = user["permisos_solicitud"][b];
              //        if (soli_user["modulo"] == "teci" && soli_user["permiso"] == "ver_docs") {
              //          user["permisos_solicitud"].splice(b);
              //          if (user["permisos_solicitud"].length == 0) {
              //            user["class_perm"] = "col-12 noneView";
              //            user["class_user"] = "col-12";
              //          }
              //        }
              //      }
              //    }
              //  }
              //}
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
          }, error => { console.log(error); }
        );
      }
    })
  }

  userTecInfoPermAppsComplementarias(usuario_empresa: any, usuario_user: any, perm_apps: any) {
    Swal.fire({
      title: this.translate.instant("swal_attenc"),
      text: this.translate.instant("swal_update"),
      icon: "warning",
      confirmButtonColor: "#388E3C",
      confirmButtonText: this.translate.instant("swal_yes_update"),
      showCancelButton: true,
      cancelButtonColor: "#D32F2F",
    }).then((result) => {
      if (result.isConfirmed) {
        this.users.user_permisos_teci_info_apps_complementarias(usuario_empresa, usuario_user, perm_apps).subscribe(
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

              //for (let i = 0; i < this.usuarios_catalogo.length; i++) {
              //  const user = this.usuarios_catalogo[i];
              //  if (user["user_token"] == usuario_user) {
              //    console.log(response.new_apps);
              //    user["conf_tec_info"][0]["bool_teci_apps_complement"] = response.new_apps;
              //    if (user["permisos_solicitud"].length > 0) {
              //      for (let b = 0; b < user["permisos_solicitud"].length; b++) {
              //        const soli_user = user["permisos_solicitud"][b];
              //        if (soli_user["modulo"] == "teci" && soli_user["permiso"] == "apps_complementarias") {
              //          user["permisos_solicitud"].splice(b);
              //          if (user["permisos_solicitud"].length == 0) {
              //            user["class_perm"] = "col-12 noneView";
              //            user["class_user"] = "col-12";
              //          }
              //        }
              //      }
              //    }
              //  }
              //}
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
          }, error => { console.log(error); }
        );
      }
    })
  }

  userTecInfoPermSoporte(usuario_empresa: any, usuario_user: any, perm_soporte: any) {
    Swal.fire({
      title: this.translate.instant("swal_attenc"),
      text: this.translate.instant("swal_update"),
      icon: "warning",
      confirmButtonColor: "#388E3C",
      confirmButtonText: this.translate.instant("swal_yes_update"),
      showCancelButton: true,
      cancelButtonColor: "#D32F2F",
    }).then((result) => {
      if (result.isConfirmed) {
        this.users.user_permisos_teci_info_soporte(usuario_empresa, usuario_user, perm_soporte).subscribe(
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

              //for (let i = 0; i < this.usuarios_catalogo.length; i++) {
              //  const user = this.usuarios_catalogo[i];
              //  if (user["user_token"] == usuario_user) {
              //    console.log(response.new_soporte);
              //    user["conf_tec_info"][0]["bool_teci_soporte"] = response.new_soporte;
              //    if (user["permisos_solicitud"].length > 0) {
              //      for (let b = 0; b < user["permisos_solicitud"].length; b++) {
              //        const soli_user = user["permisos_solicitud"][b];
              //        if (soli_user["modulo"] == "teci" && soli_user["permiso"] == "soporte") {
              //          user["permisos_solicitud"].splice(b);
              //          if (user["permisos_solicitud"].length == 0) {
              //            user["class_perm"] = "col-12 noneView";
              //            user["class_user"] = "col-12";
              //          }
              //        }
              //      }
              //    }
              //  }
              //}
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
          }, error => { console.log(error); }
        );
      }
    })
  }

  userTecInfoPermComunicacion(usuario_empresa: any, usuario_user: any, perm_comunicacion: any) {
    Swal.fire({
      title: this.translate.instant("swal_attenc"),
      text: this.translate.instant("swal_update"),
      icon: "warning",
      confirmButtonColor: "#388E3C",
      confirmButtonText: this.translate.instant("swal_yes_update"),
      showCancelButton: true,
      cancelButtonColor: "#D32F2F",
    }).then((result) => {
      if (result.isConfirmed) {
        this.users.user_permisos_teci_info_comunicacion(usuario_empresa, usuario_user, perm_comunicacion).subscribe(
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

              //for (let i = 0; i < this.usuarios_catalogo.length; i++) {
              //  const user = this.usuarios_catalogo[i];
              //  if (user["user_token"] == usuario_user) {
              //    console.log(response.new_comunicacion);
              //    user["conf_tec_info"][0]["bool_teci_comunicacion"] = response.new_comunicacion;
              //    if (user["permisos_solicitud"].length > 0) {
              //      for (let b = 0; b < user["permisos_solicitud"].length; b++) {
              //        const soli_user = user["permisos_solicitud"][b];
              //        if (soli_user["modulo"] == "teci" && soli_user["permiso"] == "comunicacion") {
              //          user["permisos_solicitud"].splice(b);
              //          if (user["permisos_solicitud"].length == 0) {
              //            user["class_perm"] = "col-12 noneView";
              //            user["class_user"] = "col-12";
              //          }
              //        }
              //      }
              //    }
              //  }
              //}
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
          }, error => { console.log(error); }
        );
      }
    })
  }

  userTecInfoPermPublicaciones(usuario_empresa: any, usuario_user: any, perm_publicaciones: any) {
    Swal.fire({
      title: this.translate.instant("swal_attenc"),
      text: this.translate.instant("swal_update"),
      icon: "warning",
      confirmButtonColor: "#388E3C",
      confirmButtonText: this.translate.instant("swal_yes_update"),
      showCancelButton: true,
      cancelButtonColor: "#D32F2F",
    }).then((result) => {
      if (result.isConfirmed) {
        this.users.user_permisos_teci_info_publicaciones(usuario_empresa, usuario_user, perm_publicaciones).subscribe(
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

              //for (let i = 0; i < this.usuarios_catalogo.length; i++) {
              //  const user = this.usuarios_catalogo[i];
              //  if (user["user_token"] == usuario_user) {
              //    console.log(response.new_publicaciones);
              //    user["conf_tec_info"][0]["bool_teci_publicaciones"] = response.new_publicaciones;
              //    if (user["permisos_solicitud"].length > 0) {
              //      for (let b = 0; b < user["permisos_solicitud"].length; b++) {
              //        const soli_user = user["permisos_solicitud"][b];
              //        if (soli_user["modulo"] == "teci" && soli_user["permiso"] == "publicaciones") {
              //          user["permisos_solicitud"].splice(b);
              //          if (user["permisos_solicitud"].length == 0) {
              //            user["class_perm"] = "col-12 noneView";
              //            user["class_user"] = "col-12";
              //          }
              //        }
              //      }
              //    }
              //  }
              //}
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
          }, error => { console.log(error); }
        );
      }
    })
  }
}