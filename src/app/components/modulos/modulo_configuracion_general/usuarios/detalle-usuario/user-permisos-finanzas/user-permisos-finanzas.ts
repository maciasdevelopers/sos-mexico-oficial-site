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

  userFinanzasPermAcceso(fnzs_seccion: any,event: Event) {
    this.popUpAccept = this.translate.instant("swal_yes_update");
    this.popUpReject = this.translate.instant("swal_cancel");
    console.log(fnzs_seccion);
    this.confirmationService.confirm({
      //header: this.translate.instant("swal_attenc"),
      target: event.currentTarget as EventTarget,
      message: this.translate.instant("swal_update"),
      icon: "warning",
      rejectButtonProps: {
        label: 'Cancel',
        severity: 'secondary',
        outlined: true
      },
      acceptButtonProps: { label: 'Save' },
      accept: () => {
        let permiso_crear = fnzs_seccion.bool_acceso ? false : true;
        this.userFnzs.user_permisos_finanzas_crear(this.empToken, this.userToken, permiso_crear).subscribe({
          next: (response) => {
            const translate_response = this.translate.instant(response.message);

            if (response.status === "success") {
              this.messageService.add({
                severity: 'success',
                summary: this.translate.instant("swal_attenc"),
                detail: translate_response,
                life: 3000
              });
              fnzs_seccion.bool_perm_crear = permiso_crear;
            } else if (response.status === "error") {
              // Notificación Toast de Advertencia/Error
              this.messageService.add({
                severity: 'warn',
                summary: 'Error',
                detail: translate_response,
                life: 3000
              });
            }
          },
          error: (error) => {
            console.error(error);
            this.messageService.add({
              severity: 'error',
              summary: 'Error',
              detail: 'Ocurrió un error en el servidor',
              life: 3000
            });
          }
        });
      }
    });
  }

  userFinanzasPermCrear(fnzs_seccion: any,event: Event) {
    this.popUpAccept = this.translate.instant("swal_yes_update");
    this.popUpReject = this.translate.instant("swal_cancel");
    this.confirmationService.confirm({
      target: event.currentTarget as EventTarget,
      message: this.translate.instant("swal_update"),
      icon: 'pi pi-exclamation-triangle',
      rejectButtonProps: {
        label: 'Cancel',
        severity: 'secondary',
        outlined: true
      },
      accept: () => {
        let permiso_crear = fnzs_seccion.bool_perm_crear ? false : true;
        this.userFnzs.user_permisos_finanzas_crear(this.empToken, this.userToken, permiso_crear).subscribe({
          next: (response) => {
            const translate_response = this.translate.instant(response.message);
      
            if (response.status === "success") {
              this.messageService.add({
                severity: 'success',
                summary: this.translate.instant("swal_attenc"),
                detail: translate_response,
                life: 3000
              });
              fnzs_seccion.bool_perm_crear = permiso_crear;
            } else if (response.status === "error") {
              // Notificación Toast de Advertencia/Error
              this.messageService.add({
                severity: 'warn',
                summary: 'Error',
                detail: translate_response,
                life: 3000
              });
            }
          },
          error: (error) => {
            console.error(error);
            this.messageService.add({
              severity: 'error',
              summary: 'Error',
              detail: 'Ocurrió un error en el servidor',
              life: 3000
            });
          }
        });
      }
    });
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
