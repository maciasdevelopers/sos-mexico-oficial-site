import { Component, Input } from '@angular/core';
import { TranslateService } from '@ngx-translate/core';
import { ConfirmationService, MessageService } from 'primeng/api';
import { UserInventariosService } from '../../../../../../servicios/soporte/usuarios/serv_usuario_inventarios';

@Component({
  selector: 'app-user-permisos-inventarios',
  standalone: false,
  templateUrl: './user-permisos-inventarios.html',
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
    './user-permisos-inventarios.css',
  ],
  providers: [ConfirmationService, MessageService]
})
export class UserPermisosInventarios {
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
    private userInvent:UserInventariosService
  ) {}

  // Método helper para disparar la actualización hacia el padre / API
  toggleSwitch(item: any, fieldKey: string, event: Event) {
    const isChecked = (event.target as HTMLInputElement).checked;
    
    item[fieldKey] = isChecked;

    // Disparamos la notificación hacia el componente principal
    if (this.onPermissionChange) {
      this.onPermissionChange({
        empToken: this.empToken,
        userToken: this.userToken,
        menuKey: 'ssic_menu_inven',
        field: fieldKey,
        value: isChecked,
        itemData: item
      });
    }
  }

  userInventariosPermAcceso(invent_module: any,event: Event) {
    this.popUpAccept = this.translate.instant("swal_yes_update");
    this.popUpReject = this.translate.instant("swal_cancel");
    console.log(invent_module);
    this.confirmationService.confirm({
      //header: this.translate.instant("swal_attenc"),
      target: event.currentTarget as EventTarget,
      message: this.translate.instant("swal_update"),
      icon: 'pi pi-exclamation-triangle',
      rejectButtonProps: {
        label: 'Cancel',
        severity: 'secondary',
        outlined: true
      },
      acceptButtonProps: { label: 'Save' },
      accept: () => {
        let permiso_acceso = invent_module.bool_acceso ? false : true;
        this.userInvent.user_permisos_inventarios_acceso(this.empToken, this.userToken, permiso_acceso).subscribe({
          next: (response) => {
            const translate_response = this.translate.instant(response.message);

            if (response.status === "success") {
              this.messageService.add({
                severity: 'success',
                summary: this.translate.instant("swal_attenc"),
                detail: translate_response,
                life: 3000
              });

              invent_module.bool_acceso = permiso_acceso;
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

  userInventariosPermCrear(invent_module: any,event: Event) {
    this.popUpAccept = this.translate.instant("swal_yes_update");
    this.popUpReject = this.translate.instant("swal_cancel");
    console.log(invent_module);
    this.confirmationService.confirm({
      //header: this.translate.instant("swal_attenc"),
      target: event.currentTarget as EventTarget,
      message: this.translate.instant("swal_update"),
      icon: 'pi pi-exclamation-triangle',
      rejectButtonProps: {
        label: 'Cancel',
        severity: 'secondary',
        outlined: true
      },
      acceptButtonProps: { label: 'Save' },
      accept: () => {
        let permiso_crear = invent_module.bool_perm_crear ? false : true;
        this.userInvent.user_permisos_inventarios_crear(this.empToken, this.userToken, permiso_crear).subscribe({
          next: (response) => {
            const translate_response = this.translate.instant(response.message);

            if (response.status === "success") {
              this.messageService.add({
                severity: 'success',
                summary: this.translate.instant("swal_attenc"),
                detail: translate_response,
                life: 3000
              });

              invent_module.bool_perm_crear = permiso_crear;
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

  userInventariosPermEditar(invent_module: any,event: Event) {
    this.popUpAccept = this.translate.instant("swal_yes_update");
    this.popUpReject = this.translate.instant("swal_cancel");
    console.log(invent_module);
    this.confirmationService.confirm({
      //header: this.translate.instant("swal_attenc"),
      target: event.currentTarget as EventTarget,
      message: this.translate.instant("swal_update"),
      icon: 'pi pi-exclamation-triangle',
      rejectButtonProps: {
        label: 'Cancel',
        severity: 'secondary',
        outlined: true
      },
      acceptButtonProps: { label: 'Save' },
      accept: () => {
        let permiso_editar = invent_module.bool_perm_editar ? false : true;
        this.userInvent.user_permisos_inventarios_editar(this.empToken, this.userToken, permiso_editar).subscribe({
          next: (response) => {
            const translate_response = this.translate.instant(response.message);

            if (response.status === "success") {
              this.messageService.add({
                severity: 'success',
                summary: this.translate.instant("swal_attenc"),
                detail: translate_response,
                life: 3000
              });

              invent_module.bool_perm_editar = permiso_editar;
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

  userInventariosPermConsultar(invent_module: any,event: Event) {
    this.popUpAccept = this.translate.instant("swal_yes_update");
    this.popUpReject = this.translate.instant("swal_cancel");
    console.log(invent_module);
    this.confirmationService.confirm({
      //header: this.translate.instant("swal_attenc"),
      target: event.currentTarget as EventTarget,
      message: this.translate.instant("swal_update"),
      icon: 'pi pi-exclamation-triangle',
      rejectButtonProps: {
        label: 'Cancel',
        severity: 'secondary',
        outlined: true
      },
      acceptButtonProps: { label: 'Save' },
      accept: () => {
        let permiso_consulta = invent_module.bool_perm_consulta ? false : true;
        this.userInvent.user_permisos_inventarios_consultar(this.empToken, this.userToken, permiso_consulta).subscribe({
          next: (response) => {
            const translate_response = this.translate.instant(response.message);

            if (response.status === "success") {
              this.messageService.add({
                severity: 'success',
                summary: this.translate.instant("swal_attenc"),
                detail: translate_response,
                life: 3000
              });

              invent_module.bool_perm_consulta = permiso_consulta;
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

  userInventariosPermCancelar(invent_module: any,event: Event) {
    this.popUpAccept = this.translate.instant("swal_yes_update");
    this.popUpReject = this.translate.instant("swal_cancel");
    console.log(invent_module);
    this.confirmationService.confirm({
      //header: this.translate.instant("swal_attenc"),
      target: event.currentTarget as EventTarget,
      message: this.translate.instant("swal_update"),
      icon: 'pi pi-exclamation-triangle',
      rejectButtonProps: {
        label: 'Cancel',
        severity: 'secondary',
        outlined: true
      },
      acceptButtonProps: { label: 'Save' },
      accept: () => {
        let permiso_cancelar = invent_module.bool_perm_cancelar ? false : true;
        this.userInvent.user_permisos_inventarios_cancelar(this.empToken, this.userToken, permiso_cancelar).subscribe({
          next: (response) => {
            const translate_response = this.translate.instant(response.message);

            if (response.status === "success") {
              this.messageService.add({
                severity: 'success',
                summary: this.translate.instant("swal_attenc"),
                detail: translate_response,
                life: 3000
              });

              invent_module.bool_perm_cancelar = permiso_cancelar;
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

  userInventariosPermEliminar(invent_module: any,event: Event) {
    this.popUpAccept = this.translate.instant("swal_yes_update");
    this.popUpReject = this.translate.instant("swal_cancel");
    console.log(invent_module);
    this.confirmationService.confirm({
      //header: this.translate.instant("swal_attenc"),
      target: event.currentTarget as EventTarget,
      message: this.translate.instant("swal_update"),
      icon: 'pi pi-exclamation-triangle',
      rejectButtonProps: {
        label: 'Cancel',
        severity: 'secondary',
        outlined: true
      },
      acceptButtonProps: { label: 'Save' },
      accept: () => {
        let permiso_eliminar = invent_module.bool_perm_elimina ? false : true;
        this.userInvent.user_permisos_inventarios_eliminar(this.empToken, this.userToken, permiso_eliminar).subscribe({
          next: (response) => {
            const translate_response = this.translate.instant(response.message);

            if (response.status === "success") {
              this.messageService.add({
                severity: 'success',
                summary: this.translate.instant("swal_attenc"),
                detail: translate_response,
                life: 3000
              });

              invent_module.bool_perm_elimina = permiso_eliminar;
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

  userInventariosPermVerDocs(invent_module: any,event: Event) {
    this.popUpAccept = this.translate.instant("swal_yes_update");
    this.popUpReject = this.translate.instant("swal_cancel");
    console.log(invent_module);
    this.confirmationService.confirm({
      //header: this.translate.instant("swal_attenc"),
      target: event.currentTarget as EventTarget,
      message: this.translate.instant("swal_update"),
      icon: 'pi pi-exclamation-triangle',
      rejectButtonProps: {
        label: 'Cancel',
        severity: 'secondary',
        outlined: true
      },
      acceptButtonProps: { label: 'Save' },
      accept: () => {
        let permiso_ver_docs = invent_module.bool_perm_ver_docs ? false : true;
        this.userInvent.user_permisos_inventarios_ver_docs(this.empToken, this.userToken, permiso_ver_docs).subscribe({
          next: (response) => {
            const translate_response = this.translate.instant(response.message);

            if (response.status === "success") {
              this.messageService.add({
                severity: 'success',
                summary: this.translate.instant("swal_attenc"),
                detail: translate_response,
                life: 3000
              });

              invent_module.bool_perm_ver_docs = permiso_ver_docs;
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
}
