import { Component, Input } from '@angular/core';
import { TranslateService } from '@ngx-translate/core';
import { ConfirmationService, MessageService } from 'primeng/api';
import { UserProdProcessService } from '../../../../../../servicios/modulo_configuracion_general/usuarios/permisos/serv_usuario_prod_process';

@Component({
  selector: 'app-user-permisos-prodprocess',
  standalone: false,
  templateUrl: './user-permisos-prodprocess.html',
  styleUrls: [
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
    '../../../../../../styles/field_header.css',
    '../../../tec_info.css',
    './user-permisos-prodprocess.css',
  ],
  providers: [ConfirmationService]
})
export class UserPermisosProdprocess {
  @Input() empToken: string = '';
  @Input() userToken: string = '';
  @Input() permisosArea: any[] = []; 
  @Input() onPermissionChange!: (payload: any) => void;

  public popUpAccept: string = "";
  public popUpReject: string = "";

  constructor(
    private confirmationService: ConfirmationService,
    private primeAlerts: MessageService,
    private translate: TranslateService,
    private userProdProcess:UserProdProcessService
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
        menuKey: 'ssic_menu_prod',
        field: fieldKey,
        value: isChecked,
        itemData: item
      });
    }
  }

  userProdProcessPermAcceso(prod_process_module: any,event: Event) {
    this.popUpAccept = this.translate.instant("swal_yes_update");
    this.popUpReject = this.translate.instant("swal_cancel");
    //console.log(prod_process_module);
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
        let bool_acceso = prod_process_module.bool_acceso ? false : true;
        this.userProdProcess.user_permisos_prod_process_acceso(this.empToken, this.userToken, bool_acceso).subscribe({
          next: (response) => {
            const translate_response = this.translate.instant(response.message);

            if (response.status === "success") {
              this.primeAlerts.add({ severity: 'success', summary: 'SOS-México informa:', detail: translate_response});

              prod_process_module.bool_acceso = bool_acceso;
            } else if (response.status === "error") {
              // Notificación Toast de Advertencia/Error
              this.primeAlerts.add({ severity: 'warn', summary: 'SOS-México informa:', detail: translate_response});
            }
          },
          error: (error) => {
            console.error(error);
            this.primeAlerts.add({ severity: 'error', summary: 'SOS-México informa:', detail: 'Ocurrió un error en el servidor'});
          }
        });
      }
    });
  }

  userProdProcessPermCrear(prod_process_module: any,event: Event) {
    this.popUpAccept = this.translate.instant("swal_yes_update");
    this.popUpReject = this.translate.instant("swal_cancel");
    //console.log(prod_process_module);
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
        let permiso_crear = prod_process_module.bool_perm_crear ? false : true;
        this.userProdProcess.user_permisos_prod_process_crear(this.empToken, this.userToken, permiso_crear).subscribe({
          next: (response) => {
            const translate_response = this.translate.instant(response.message);

            if (response.status === "success") {
              this.primeAlerts.add({ severity: 'success', summary: 'SOS-México informa:', detail: translate_response});

              prod_process_module.bool_perm_crear = permiso_crear;
            } else if (response.status === "error") {
              // Notificación Toast de Advertencia/Error
              this.primeAlerts.add({ severity: 'warn', summary: 'SOS-México informa:', detail: translate_response});
            }
          },
          error: (error) => {
            console.error(error);
            this.primeAlerts.add({ severity: 'error', summary: 'SOS-México informa:', detail: 'Ocurrió un error en el servidor'});
          }
        });
      }
    });
  }

  userProdProcessPermEditar(prod_process_module: any,event: Event) {
    this.popUpAccept = this.translate.instant("swal_yes_update");
    this.popUpReject = this.translate.instant("swal_cancel");
    //console.log(prod_process_module);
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
        let permiso_editar = prod_process_module.bool_perm_editar ? false : true;
        this.userProdProcess.user_permisos_prod_process_editar(this.empToken, this.userToken, permiso_editar).subscribe({
          next: (response) => {
            const translate_response = this.translate.instant(response.message);

            if (response.status === "success") {
              this.primeAlerts.add({ severity: 'success', summary: 'SOS-México informa:', detail: translate_response});

              prod_process_module.bool_perm_editar = permiso_editar;
            } else if (response.status === "error") {
              // Notificación Toast de Advertencia/Error
              this.primeAlerts.add({ severity: 'warn', summary: 'SOS-México informa:', detail: translate_response});
            }
          },
          error: (error) => {
            console.error(error);
            this.primeAlerts.add({ severity: 'error', summary: 'SOS-México informa:', detail: 'Ocurrió un error en el servidor'});
          }
        });
      }
    });
  }

  userProdProcessPermConsultar(prod_process_module: any,event: Event) {
    this.popUpAccept = this.translate.instant("swal_yes_update");
    this.popUpReject = this.translate.instant("swal_cancel");
    //console.log(prod_process_module);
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
        let permiso_consulta = prod_process_module.bool_perm_consulta ? false : true;
        this.userProdProcess.user_permisos_prod_process_consultar(this.empToken, this.userToken, permiso_consulta).subscribe({
          next: (response) => {
            const translate_response = this.translate.instant(response.message);

            if (response.status === "success") {
              this.primeAlerts.add({ severity: 'success', summary: 'SOS-México informa:', detail: translate_response});

              prod_process_module.bool_perm_consulta = permiso_consulta;
            } else if (response.status === "error") {
              // Notificación Toast de Advertencia/Error
              this.primeAlerts.add({ severity: 'warn', summary: 'SOS-México informa:', detail: translate_response});
            }
          },
          error: (error) => {
            console.error(error);
            this.primeAlerts.add({ severity: 'error', summary: 'SOS-México informa:', detail: 'Ocurrió un error en el servidor'});
          }
        });
      }
    });
  }

  userProdProcessPermCancelar(prod_process_module: any,event: Event) {
    this.popUpAccept = this.translate.instant("swal_yes_update");
    this.popUpReject = this.translate.instant("swal_cancel");
    //console.log(prod_process_module);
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
        let permiso_cancelar = prod_process_module.bool_perm_cancelar ? false : true;
        this.userProdProcess.user_permisos_prod_process_cancelar(this.empToken, this.userToken, permiso_cancelar).subscribe({
          next: (response) => {
            const translate_response = this.translate.instant(response.message);

            if (response.status === "success") {
              this.primeAlerts.add({ severity: 'success', summary: 'SOS-México informa:', detail: translate_response});

              prod_process_module.bool_perm_cancelar = permiso_cancelar;
            } else if (response.status === "error") {
              // Notificación Toast de Advertencia/Error
              this.primeAlerts.add({ severity: 'warn', summary: 'SOS-México informa:', detail: translate_response});
            }
          },
          error: (error) => {
            console.error(error);
            this.primeAlerts.add({ severity: 'error', summary: 'SOS-México informa:', detail: 'Ocurrió un error en el servidor'});
          }
        });
      }
    });
  }

  userProdProcessPermEliminar(prod_process_module: any,event: Event) {
    this.popUpAccept = this.translate.instant("swal_yes_update");
    this.popUpReject = this.translate.instant("swal_cancel");
    //console.log(prod_process_module);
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
        let permiso_eliminar = prod_process_module.bool_perm_elimina ? false : true;
        this.userProdProcess.user_permisos_prod_process_eliminar(this.empToken, this.userToken, permiso_eliminar).subscribe({
          next: (response) => {
            const translate_response = this.translate.instant(response.message);

            if (response.status === "success") {
              this.primeAlerts.add({ severity: 'success', summary: 'SOS-México informa:', detail: translate_response});

              prod_process_module.bool_perm_elimina = permiso_eliminar;
            } else if (response.status === "error") {
              // Notificación Toast de Advertencia/Error
              this.primeAlerts.add({ severity: 'warn', summary: 'SOS-México informa:', detail: translate_response});
            }
          },
          error: (error) => {
            console.error(error);
            this.primeAlerts.add({ severity: 'error', summary: 'SOS-México informa:', detail: 'Ocurrió un error en el servidor'});
          }
        });
      }
    });
  }

  userProdProcessPermVerDocs(prod_process_module: any,event: Event) {
    this.popUpAccept = this.translate.instant("swal_yes_update");
    this.popUpReject = this.translate.instant("swal_cancel");
    //console.log(prod_process_module);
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
        let permiso_ver_docs = prod_process_module.bool_perm_ver_docs ? false : true;
        this.userProdProcess.user_permisos_prod_process_ver_docs(this.empToken, this.userToken, permiso_ver_docs).subscribe({
          next: (response) => {
            const translate_response = this.translate.instant(response.message);

            if (response.status === "success") {
              this.primeAlerts.add({ severity: 'success', summary: 'SOS-México informa:', detail: translate_response});

              prod_process_module.bool_perm_ver_docs = permiso_ver_docs;
            } else if (response.status === "error") {
              // Notificación Toast de Advertencia/Error
              this.primeAlerts.add({ severity: 'warn', summary: 'SOS-México informa:', detail: translate_response});
            }
          },
          error: (error) => {
            console.error(error);
            this.primeAlerts.add({ severity: 'error', summary: 'SOS-México informa:', detail: 'Ocurrió un error en el servidor'});
          }
        });
      }
    });
  }
}
