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
  ],
  providers: [ConfirmationService, MessageService]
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
        menuKey: 'ssic_menu_fnzs',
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
      icon: 'pi pi-exclamation-triangle',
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

  userFinanzasPermEditar(fnzs_seccion: any,event: Event) {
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
        let permiso_editar = fnzs_seccion.bool_perm_editar ? false : true;
        this.userFnzs.user_permisos_finanzas_editar(this.empToken, this.userToken, permiso_editar).subscribe({
          next: (response) => {
            const translate_response = this.translate.instant(response.message);

            if (response.status === "success") {
              this.messageService.add({
                severity: 'success',
                summary: this.translate.instant("swal_attenc"),
                detail: translate_response,
                life: 3000
              });
              fnzs_seccion.bool_perm_editar = permiso_editar;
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

  userFinanzasPermConsultar(fnzs_seccion: any,event: Event) {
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
        let permiso_consultar = fnzs_seccion.bool_perm_consulta ? false : true;
        this.userFnzs.user_permisos_finanzas_consultar(this.empToken, this.userToken, permiso_consultar).subscribe({
          next: (response) => {
            const translate_response = this.translate.instant(response.message);

            if (response.status === "success") {
              this.messageService.add({
                severity: 'success',
                summary: this.translate.instant("swal_attenc"),
                detail: translate_response,
                life: 3000
              });
              fnzs_seccion.bool_perm_consulta = permiso_consultar;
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


  userFinanzasPermCancelar(fnzs_seccion: any,event: Event) {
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
        let permiso_cancelar = fnzs_seccion.bool_perm_cancelar ? false : true;
        this.userFnzs.user_permisos_finanzas_cancelar(this.empToken, this.userToken, permiso_cancelar).subscribe({
          next: (response) => {
            const translate_response = this.translate.instant(response.message);
            
            if (response.status === "success") {
              this.messageService.add({
                severity: 'success',
                summary: this.translate.instant("swal_attenc"),
                detail: translate_response,
                life: 3000
              });
              fnzs_seccion.bool_perm_cancelar = permiso_cancelar;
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

  userFinanzasPermEliminar(fnzs_seccion: any,event: Event) {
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
        let permiso_elimina = fnzs_seccion.bool_perm_elimina ? false : true;
        this.userFnzs.user_permisos_finanzas_eliminar(this.empToken, this.userToken, permiso_elimina).subscribe({
          next: (response) => {
            const translate_response = this.translate.instant(response.message);
            
            if (response.status === "success") {
              this.messageService.add({
                severity: 'success',
                summary: this.translate.instant("swal_attenc"),
                detail: translate_response,
                life: 3000
              });
              fnzs_seccion.bool_perm_elimina = permiso_elimina;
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

  userFinanzasPermVerDocs(fnzs_seccion: any,event: Event) {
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
        let permiso_ver_docs = fnzs_seccion.bool_perm_ver_docs ? false : true;
        this.userFnzs.user_permisos_finanzas_ver_docs(this.empToken, this.userToken, permiso_ver_docs).subscribe({
          next: (response) => {
            const translate_response = this.translate.instant(response.message);
            
            if (response.status === "success") {
              this.messageService.add({
                severity: 'success',
                summary: this.translate.instant("swal_attenc"),
                detail: translate_response,
                life: 3000
              });
              fnzs_seccion.bool_perm_ver_docs = permiso_ver_docs;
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
