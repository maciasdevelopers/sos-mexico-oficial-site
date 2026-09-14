import { Component, Input } from '@angular/core';
import { TranslateService } from '@ngx-translate/core';
import { ConfirmationService, MessageService } from 'primeng/api';
import { UserFinanzasService } from '../../../../../../servicios/soporte/usuarios/serv_usuario_finanzas';

@Component({
  selector: 'app-user-permisos-finanzas',
  standalone: false,
  templateUrl: './user-permisos-finanzas.html',
  styleUrls: [
    '../../../../../../styles/explain.css',
    '../../../../../../styles/input_group.css',
    '../../../../../../styles/file_input.css',
    '../../../../../../styles/loading.css',
    '../../../../../../styles/navegador.css',
    '../../../../../../styles/listas_ps.css',
    '../../../../../../styles/datatable.css',
    '../../../../../../styles/dropdown.css',
    '../../../../../../styles/tabs.css',
    '../../../../../../styles/buttons.css',
    '../../../../../../styles/modals.css',
    '../../../../../../styles/cabecera.css',
    '../../../../../../styles/cards.css',
    '../../../../../../styles/clientes.css',
    '../../../../../../styles/collapsible.css',
    '../../../../../../styles/row.css',
    '../../../../../../styles/encabezados.css',
    '../../../../../../styles/buscador.css',
    '../../../../../../styles/radioButtons.css',
    '../../../../../../styles/paginador.css',
    '../../../../../../styles/landing.css',
    '../../../../../../styles/colores.css',
    '../../../../../../styles/switches.css',
    '../../../../../../styles/explain.css',
    '../../../tec_info.css',
    './user-permisos-finanzas.css',
  ]
})
export class UserPermisosFinanzas {
  @Input() empToken: string = '';
  @Input() userToken: string = '';
  @Input() permisosArea: any[] = []; 
  @Input() onPermissionChange!: (payload: any) => void;

  public popUpAccept: string = "";
  public popUpReject: string = "";

  constructor(
    private confirmationService: ConfirmationService,
    private messageService: MessageService,
    private translate: TranslateService,
    private userFnzs:UserFinanzasService
  ) {}

  // Método helper para disparar la actualización hacia el padre / API
  toggleSwitch(item: any, fieldKey: string, event: Event) {
    const isChecked = (event.target as HTMLInputElement).checked;
    
    // Actualizamos el valor local del campo (ej: item.bool_acceso = true)
    item[fieldKey] = isChecked;

    // Disparamos la notificación hacia el componente principal
    if (this.onPermissionChange) {
      this.onPermissionChange({
        empToken: this.empToken,
        userToken: this.userToken,
        menuKey: 'ssic_menu_ger',
        field: fieldKey,
        value: isChecked,
        itemData: item
      });
    }
  }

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
        this.userFnzs.user_permisos_finanzas_acceso(usuario_empresa, usuario_user, acceso).subscribe(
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

              for (let i = 0; i < this.usuarios_catalogo.length; i++) {
                const user = this.usuarios_catalogo[i];
                if (user["user_token"] == usuario_user) {
                  console.log(response.new_jerarquia);
                  user["conf_ingresos"][0]["jerarquia"] = response.new_jerarquia;
                }
              }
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
        this.userFnzs.user_permisos_finanzas_crear(usuario_empresa, usuario_user, perm_crear).subscribe(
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

              for (let i = 0; i < this.usuarios_catalogo.length; i++) {
                const user = this.usuarios_catalogo[i];
                if (user["user_token"] == usuario_user) {
                  console.log(response.new_crear);
                  user["conf_finanzas"][0]["bool_fnzs_perm_crear"] = response.new_crear;
                  if (user["permisos_solicitud"].length > 0) {
                    for (let b = 0; b < user["permisos_solicitud"].length; b++) {
                      const soli_user = user["permisos_solicitud"][b];
                      if (soli_user["modulo"] == "fnzs" && soli_user["permiso"] == "crear") {
                        user["permisos_solicitud"].splice(b);
                        if (user["permisos_solicitud"].length == 0) {
                          user["class_perm"] = "col-12 noneView";
                          user["class_user"] = "col-12";
                        }
                      }
                    }
                  }

                }
              }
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
        this.userFnzs.user_permisos_finanzas_editar(usuario_empresa, usuario_user, perm_editar).subscribe(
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

              for (let i = 0; i < this.usuarios_catalogo.length; i++) {
                const user = this.usuarios_catalogo[i];
                if (user["user_token"] == usuario_user) {
                  console.log(response.new_editar);
                  user["conf_finanzas"][0]["bool_fnzs_perm_editar"] = response.new_editar;
                  if (user["permisos_solicitud"].length > 0) {
                    for (let b = 0; b < user["permisos_solicitud"].length; b++) {
                      const soli_user = user["permisos_solicitud"][b];
                      if (soli_user["modulo"] == "fnzs" && soli_user["permiso"] == "editar") {
                        user["permisos_solicitud"].splice(b);
                        if (user["permisos_solicitud"].length == 0) {
                          user["class_perm"] = "col-12 noneView";
                          user["class_user"] = "col-12";
                        }
                      }
                    }
                  }

                }
              }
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
        this.userFnzs.user_permisos_finanzas_consultar(usuario_empresa, usuario_user, perm_consulta).subscribe(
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

              for (let i = 0; i < this.usuarios_catalogo.length; i++) {
                const user = this.usuarios_catalogo[i];
                if (user["user_token"] == usuario_user) {
                  console.log(response.new_editar);
                  user["conf_finanzas"][0]["bool_fnzs_perm_consulta"] = response.new_consultar;
                  if (user["permisos_solicitud"].length > 0) {
                    for (let b = 0; b < user["permisos_solicitud"].length; b++) {
                      const soli_user = user["permisos_solicitud"][b];
                      if (soli_user["modulo"] == "fnzs" && soli_user["permiso"] == "consulta") {
                        user["permisos_solicitud"].splice(b);
                        if (user["permisos_solicitud"].length == 0) {
                          user["class_perm"] = "col-12 noneView";
                          user["class_user"] = "col-12";
                        }
                      }
                    }
                  }
                }
              }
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

  userFinanzasPermCancelar(usuario_empresa: any, usuario_user: any, perm_elimina: any) {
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
        this.userFnzs.user_permisos_finanzas_cancelar(usuario_empresa, usuario_user, perm_elimina).subscribe(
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

              for (let i = 0; i < this.usuarios_catalogo.length; i++) {
                const user = this.usuarios_catalogo[i];
                if (user["user_token"] == usuario_user) {
                  console.log(response.new_editar);
                  user["conf_finanzas"][0]["bool_fnzs_perm_elimina"] = response.new_eliminar;
                  if (user["permisos_solicitud"].length > 0) {
                    for (let b = 0; b < user["permisos_solicitud"].length; b++) {
                      const soli_user = user["permisos_solicitud"][b];
                      if (soli_user["modulo"] == "fnzs" && soli_user["permiso"] == "eliminar") {
                        user["permisos_solicitud"].splice(b);
                        if (user["permisos_solicitud"].length == 0) {
                          user["class_perm"] = "col-12 noneView";
                          user["class_user"] = "col-12";
                        }
                      }
                    }
                  }
                }
              }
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
        this.userFnzs.user_permisos_finanzas_eliminar(usuario_empresa, usuario_user, perm_elimina).subscribe(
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

              for (let i = 0; i < this.usuarios_catalogo.length; i++) {
                const user = this.usuarios_catalogo[i];
                if (user["user_token"] == usuario_user) {
                  console.log(response.new_editar);
                  user["conf_finanzas"][0]["bool_fnzs_perm_elimina"] = response.new_eliminar;
                  if (user["permisos_solicitud"].length > 0) {
                    for (let b = 0; b < user["permisos_solicitud"].length; b++) {
                      const soli_user = user["permisos_solicitud"][b];
                      if (soli_user["modulo"] == "fnzs" && soli_user["permiso"] == "eliminar") {
                        user["permisos_solicitud"].splice(b);
                        if (user["permisos_solicitud"].length == 0) {
                          user["class_perm"] = "col-12 noneView";
                          user["class_user"] = "col-12";
                        }
                      }
                    }
                  }
                }
              }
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
        this.userFnzs.user_permisos_finanzas_ver_docs(usuario_empresa, usuario_user, perm_ver_docs).subscribe(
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

              for (let i = 0; i < this.usuarios_catalogo.length; i++) {
                const user = this.usuarios_catalogo[i];
                if (user["user_token"] == usuario_user) {
                  console.log(response.new_editar);
                  user["conf_finanzas"][0]["bool_fnzs_perm_ver_docs"] = response.new_ver_docs;
                  if (user["permisos_solicitud"].length > 0) {
                    for (let b = 0; b < user["permisos_solicitud"].length; b++) {
                      const soli_user = user["permisos_solicitud"][b];
                      if (soli_user["modulo"] == "fnzs" && soli_user["permiso"] == "ver_docs") {
                        user["permisos_solicitud"].splice(b);
                        if (user["permisos_solicitud"].length == 0) {
                          user["class_perm"] = "col-12 noneView";
                          user["class_user"] = "col-12";
                        }
                      }
                    }
                  }
                }
              }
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
