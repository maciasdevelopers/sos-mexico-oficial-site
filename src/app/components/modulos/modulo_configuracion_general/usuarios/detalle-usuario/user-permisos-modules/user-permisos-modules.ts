import { ChangeDetectorRef, Component, Input } from '@angular/core';
import { TranslateService } from '@ngx-translate/core';
import { ConfirmationService, MessageService } from 'primeng/api';
import { ModulosUserService } from '../../../../../../servicios/soporte/usuarios/modulos-user-service';

@Component({
  selector: 'app-user-permisos-modules',
  standalone: false,
  templateUrl: './user-permisos-modules.html',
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
    './user-permisos-modules.css',
  ],
  providers: [ConfirmationService, MessageService]
})
export class UserPermisosModules {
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
    private userModule:ModulosUserService,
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

  userSSICAcceso(module_perm: any,event: Event) {
    this.popUpAccept = this.translate.instant("swal_yes_update");
    this.popUpReject = this.translate.instant("swal_cancel");
    console.log(module_perm);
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
        let permiso_acceso = module_perm.acceso_permitido ? false : true;
        this.userModule.user_acceso_modulo_ssic(this.empToken, this.userToken, permiso_acceso).subscribe({
          next: (response) => {
            const translate_response = this.translate.instant(response.message);

            if (response.status === "success") {
              this.messageService.add({
                severity: 'success',
                summary: this.translate.instant("swal_attenc"),
                detail: translate_response,
                life: 3000
              });

              module_perm.acceso_permitido = permiso_acceso;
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

  userDescargaXMLAcceso(module_perm: any,event: Event) {
    this.popUpAccept = this.translate.instant("swal_yes_update");
    this.popUpReject = this.translate.instant("swal_cancel");
    console.log(module_perm);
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
        let permiso_acceso = module_perm.acceso_permitido ? false : true;
        this.userModule.user_acceso_modulo_descarga_xml(this.empToken, this.userToken, permiso_acceso).subscribe({
          next: (response) => {
            const translate_response = this.translate.instant(response.message);

            if (response.status === "success") {
              this.messageService.add({
                severity: 'success',
                summary: this.translate.instant("swal_attenc"),
                detail: translate_response,
                life: 3000
              });

              module_perm.acceso_permitido = permiso_acceso;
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
  
  userLogisticaAcceso(module_perm: any,event: Event) {
    this.popUpAccept = this.translate.instant("swal_yes_update");
    this.popUpReject = this.translate.instant("swal_cancel");
    console.log(module_perm);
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
        let permiso_acceso = module_perm.acceso_permitido ? false : true;
        this.userModule.user_acceso_modulo_logistica(this.empToken, this.userToken, permiso_acceso).subscribe({
          next: (response) => {
            const translate_response = this.translate.instant(response.message);

            if (response.status === "success") {
              this.messageService.add({
                severity: 'success',
                summary: this.translate.instant("swal_attenc"),
                detail: translate_response,
                life: 3000
              });

              module_perm.acceso_permitido = permiso_acceso;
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
  
  userCotizacionesAcceso(module_perm: any,event: Event) {
    this.popUpAccept = this.translate.instant("swal_yes_update");
    this.popUpReject = this.translate.instant("swal_cancel");
    console.log(module_perm);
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
        let permiso_acceso = module_perm.acceso_permitido ? false : true;
        this.userModule.user_acceso_modulo_cotizaciones(this.empToken, this.userToken, permiso_acceso).subscribe({
          next: (response) => {
            const translate_response = this.translate.instant(response.message);

            if (response.status === "success") {
              this.messageService.add({
                severity: 'success',
                summary: this.translate.instant("swal_attenc"),
                detail: translate_response,
                life: 3000
              });

              module_perm.acceso_permitido = permiso_acceso;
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

  userGestionProyectosAcceso(module_perm: any,event: Event) {
    this.popUpAccept = this.translate.instant("swal_yes_update");
    this.popUpReject = this.translate.instant("swal_cancel");
    console.log(module_perm);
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
        let permiso_acceso = module_perm.acceso_permitido ? false : true;
        this.userModule.user_acceso_modulo_proyectos(this.empToken, this.userToken, permiso_acceso).subscribe({
          next: (response) => {
            const translate_response = this.translate.instant(response.message);

            if (response.status === "success") {
              this.messageService.add({
                severity: 'success',
                summary: this.translate.instant("swal_attenc"),
                detail: translate_response,
                life: 3000
              });

              module_perm.acceso_permitido = permiso_acceso;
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
  
  userTercerosAsociadosAcceso(module_perm: any,event: Event) {
    this.popUpAccept = this.translate.instant("swal_yes_update");
    this.popUpReject = this.translate.instant("swal_cancel");
    console.log(module_perm);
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
        let permiso_acceso = module_perm.acceso_permitido ? false : true;
        this.userModule.user_acceso_modulo_terceros_associates(this.empToken, this.userToken, permiso_acceso).subscribe({
          next: (response) => {
            const translate_response = this.translate.instant(response.message);

            if (response.status === "success") {
              this.messageService.add({
                severity: 'success',
                summary: this.translate.instant("swal_attenc"),
                detail: translate_response,
                life: 3000
              });

              module_perm.acceso_permitido = permiso_acceso;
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
  
  userTercerosClientesAcceso(module_perm: any,event: Event) {
    this.popUpAccept = this.translate.instant("swal_yes_update");
    this.popUpReject = this.translate.instant("swal_cancel");
    console.log(module_perm);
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
        let permiso_acceso = module_perm.acceso_permitido ? false : true;
        this.userModule.user_acceso_modulo_terceros_clientes(this.empToken, this.userToken, permiso_acceso).subscribe({
          next: (response) => {
            const translate_response = this.translate.instant(response.message);

            if (response.status === "success") {
              this.messageService.add({
                severity: 'success',
                summary: this.translate.instant("swal_attenc"),
                detail: translate_response,
                life: 3000
              });

              module_perm.acceso_permitido = permiso_acceso;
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
  
  userTercerosProveedoresAcceso(module_perm: any,event: Event) {
    this.popUpAccept = this.translate.instant("swal_yes_update");
    this.popUpReject = this.translate.instant("swal_cancel");
    console.log(module_perm);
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
        let permiso_acceso = module_perm.acceso_permitido ? false : true;
        this.userModule.user_acceso_modulo_terceros_proveedores(this.empToken, this.userToken, permiso_acceso).subscribe({
          next: (response) => {
            const translate_response = this.translate.instant(response.message);

            if (response.status === "success") {
              this.messageService.add({
                severity: 'success',
                summary: this.translate.instant("swal_attenc"),
                detail: translate_response,
                life: 3000
              });

              module_perm.acceso_permitido = permiso_acceso;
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

  userTercerosEmpleadosAcceso(module_perm: any,event: Event) {
    this.popUpAccept = this.translate.instant("swal_yes_update");
    this.popUpReject = this.translate.instant("swal_cancel");
    console.log(module_perm);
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
        let permiso_acceso = module_perm.acceso_permitido ? false : true;
        this.userModule.user_acceso_modulo_terceros_empleados(this.empToken, this.userToken, permiso_acceso).subscribe({
          next: (response) => {
            const translate_response = this.translate.instant(response.message);

            if (response.status === "success") {
              this.messageService.add({
                severity: 'success',
                summary: this.translate.instant("swal_attenc"),
                detail: translate_response,
                life: 3000
              });

              module_perm.acceso_permitido = permiso_acceso;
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
