import { Component, Input } from '@angular/core';
import { TranslateService } from '@ngx-translate/core';
import { ConfirmationService, MessageService } from 'primeng/api';
import { UserGerenciaService } from '../../../../../../servicios/soporte/usuarios/serv_usuario_gerencia';

@Component({
  selector: 'app-user-permisos-gerencia',
  standalone: false,
  templateUrl: './user-permisos-gerencia.html',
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
    './user-permisos-gerencia.css',
  ],
  providers: [ConfirmationService, MessageService]
})
export class UserPermisosGerencia {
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
    private userGeren:UserGerenciaService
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

  userGerenciaPermAcceso(gerencia_module: any,event: Event) {
    this.popUpAccept = this.translate.instant("swal_yes_update");
    this.popUpReject = this.translate.instant("swal_cancel");
    console.log(gerencia_module);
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
        let permiso_acceso = gerencia_module.bool_acceso ? false : true;
        this.userGeren.user_permisos_gerencia_acceso(this.empToken, this.userToken, permiso_acceso).subscribe({
          next: (response) => {
            const translate_response = this.translate.instant(response.message);

            if (response.status === "success") {
              this.messageService.add({
                severity: 'success',
                summary: this.translate.instant("swal_attenc"),
                detail: translate_response,
                life: 3000
              });

              gerencia_module.bool_acceso = permiso_acceso;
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

  userGerenciaPermCrear(gerencia_module: any,event: Event) {
    this.popUpAccept = this.translate.instant("swal_yes_update");
    this.popUpReject = this.translate.instant("swal_cancel");
    console.log(gerencia_module);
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
        let permiso_crear = gerencia_module.bool_perm_crear ? false : true;
        this.userGeren.user_permisos_gerencia_crear(this.empToken, this.userToken, permiso_crear).subscribe({
          next: (response) => {
            const translate_response = this.translate.instant(response.message);

            if (response.status === "success") {
              this.messageService.add({
                severity: 'success',
                summary: this.translate.instant("swal_attenc"),
                detail: translate_response,
                life: 3000
              });

              gerencia_module.bool_perm_crear = permiso_crear;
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

  userGerenciaPermEditar(gerencia_module: any,event: Event) {
    this.popUpAccept = this.translate.instant("swal_yes_update");
    this.popUpReject = this.translate.instant("swal_cancel");
    console.log(gerencia_module);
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
        let permiso_editar = gerencia_module.bool_perm_editar ? false : true;
        this.userGeren.user_permisos_gerencia_editar(this.empToken, this.userToken, permiso_editar).subscribe({
          next: (response) => {
            const translate_response = this.translate.instant(response.message);

            if (response.status === "success") {
              this.messageService.add({
                severity: 'success',
                summary: this.translate.instant("swal_attenc"),
                detail: translate_response,
                life: 3000
              });

              gerencia_module.bool_perm_editar = permiso_editar;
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

  userGerenciaPermConsultar(gerencia_module: any,event: Event) {
    this.popUpAccept = this.translate.instant("swal_yes_update");
    this.popUpReject = this.translate.instant("swal_cancel");
    console.log(gerencia_module);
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
        let permiso_consulta = gerencia_module.bool_perm_consulta ? false : true;
        this.userGeren.user_permisos_gerencia_consultar(this.empToken, this.userToken, permiso_consulta).subscribe({
          next: (response) => {
            const translate_response = this.translate.instant(response.message);

            if (response.status === "success") {
              this.messageService.add({
                severity: 'success',
                summary: this.translate.instant("swal_attenc"),
                detail: translate_response,
                life: 3000
              });

              gerencia_module.bool_perm_consulta = permiso_consulta;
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

  userGerenciaPermCancelar(gerencia_module: any,event: Event) {
    this.popUpAccept = this.translate.instant("swal_yes_update");
    this.popUpReject = this.translate.instant("swal_cancel");
    console.log(gerencia_module);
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
        let permiso_cancelar = gerencia_module.bool_perm_cancelar ? false : true;
        this.userGeren.user_permisos_gerencia_cancelar(this.empToken, this.userToken, permiso_cancelar).subscribe({
          next: (response) => {
            const translate_response = this.translate.instant(response.message);

            if (response.status === "success") {
              this.messageService.add({
                severity: 'success',
                summary: this.translate.instant("swal_attenc"),
                detail: translate_response,
                life: 3000
              });

              gerencia_module.bool_perm_cancelar = permiso_cancelar;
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

  userGerenciaPermEliminar(gerencia_module: any,event: Event) {
    this.popUpAccept = this.translate.instant("swal_yes_update");
    this.popUpReject = this.translate.instant("swal_cancel");
    console.log(gerencia_module);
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
        let permiso_elimina = gerencia_module.bool_perm_elimina ? false : true;
        this.userGeren.user_permisos_gerencia_eliminar(this.empToken, this.userToken, permiso_elimina).subscribe({
          next: (response) => {
            const translate_response = this.translate.instant(response.message);

            if (response.status === "success") {
              this.messageService.add({
                severity: 'success',
                summary: this.translate.instant("swal_attenc"),
                detail: translate_response,
                life: 3000
              });

              gerencia_module.bool_perm_elimina = permiso_elimina;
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

  userGerenciaPermVerDocs(gerencia_module: any,event: Event) {
    this.popUpAccept = this.translate.instant("swal_yes_update");
    this.popUpReject = this.translate.instant("swal_cancel");
    console.log(gerencia_module);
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
        let permiso_ver_docs = gerencia_module.bool_perm_ver_docs ? false : true;
        this.userGeren.user_permisos_gerencia_ver_docs(this.empToken, this.userToken, permiso_ver_docs).subscribe({
          next: (response) => {
            const translate_response = this.translate.instant(response.message);

            if (response.status === "success") {
              this.messageService.add({
                severity: 'success',
                summary: this.translate.instant("swal_attenc"),
                detail: translate_response,
                life: 3000
              });

              gerencia_module.bool_perm_ver_docs = permiso_ver_docs;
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
