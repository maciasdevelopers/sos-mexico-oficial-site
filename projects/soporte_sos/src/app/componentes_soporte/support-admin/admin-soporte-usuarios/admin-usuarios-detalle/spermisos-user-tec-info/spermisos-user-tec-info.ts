import { ChangeDetectorRef, Component, Input } from '@angular/core';
import { TranslateService } from '@ngx-translate/core';
import { ConfirmationService, MessageService } from 'primeng/api';
import { SoporteUserServTecInfo } from '../../../../../soporte_services/usuarios/soporte-user-serv-tec-info';

@Component({
  selector: 'app-spermisos-user-tec-info',
  standalone: false,
  templateUrl: './spermisos-user-tec-info.html',
  styleUrls: [
    '../../../../../../css_soporte/explain.css',
    '../../../../../../css_soporte/input_group.css',
    '../../../../../../css_soporte/file_input.css',
    '../../../../../../css_soporte/loading.css',
    '../../../../../../css_soporte/navegador.css',
    '../../../../../../css_soporte/datatable.css',
    '../../../../../../css_soporte/dropdown.css',
    '../../../../../../css_soporte/tabs.css',
    '../../../../../../css_soporte/buttons.css',
    '../../../../../../css_soporte/cards.css',
    '../../../../../../css_soporte/radioButtons.css',
    '../../../../../../css_soporte/paginador.css',
    '../../../../../../css_soporte/colores.css',
    '../../../../../../css_soporte/switches.css',
    './spermisos-user-tec-info.css',
  ],
  providers: [ConfirmationService]
})
export class SpermisosUserTecInfo {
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
    private userTecInfo:SoporteUserServTecInfo,
    private cd: ChangeDetectorRef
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
        menuKey: 'ssic_menu_tec',
        field: fieldKey,
        value: isChecked,
        itemData: item
      });
    }
  }

  userTecInfoValidaAllPerms(teci: any):Boolean {
    return teci.bool_acceso &&
    teci.bool_perm_crear &&
    teci.bool_perm_editar &&
    teci.bool_perm_consulta &&
    teci.bool_perm_cancelar &&
    teci.bool_perm_elimina &&
    teci.bool_perm_ver_docs;
  }

  userTecInfoPermAll(tec_info_module: any,event: Event) {
    this.popUpAccept = this.translate.instant("swal_yes_update");
    this.popUpReject = this.translate.instant("swal_cancel");
    //console.log(tec_info_module);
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
        this.userTecInfo.user_permisos_teci_info_todos(this.empToken, this.userToken).subscribe({
          next: (response) => {
            const translate_response = this.translate.instant(response.message);

            if (response.status === "success") {
              this.primeAlerts.add({ severity: 'success', summary: 'SOS-México informa:', detail: translate_response});

              tec_info_module.bool_acceso = true;
              tec_info_module.bool_perm_crear = true;
              tec_info_module.bool_perm_editar = true;
              tec_info_module.bool_perm_consulta = true;
              tec_info_module.bool_perm_cancelar = true;
              tec_info_module.bool_perm_elimina = true;
              tec_info_module.bool_perm_ver_docs = true;
              this.cd.detectChanges();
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

  userTecInfoPermAcceso(tec_info_module: any,event: Event) {
    this.popUpAccept = this.translate.instant("swal_yes_update");
    this.popUpReject = this.translate.instant("swal_cancel");
    //console.log(tec_info_module);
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
        let permiso_acceso = tec_info_module.bool_acceso ? false : true;
        this.userTecInfo.user_permisos_teci_info_acceso(this.empToken, this.userToken, permiso_acceso).subscribe({
          next: (response) => {
            const translate_response = this.translate.instant(response.message);

            if (response.status === "success") {
              this.primeAlerts.add({ severity: 'success', summary: 'SOS-México informa:', detail: translate_response});

              tec_info_module.bool_acceso = permiso_acceso;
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

  userTecInfoPermCrear(tec_info_module: any,event: Event) {
    this.popUpAccept = this.translate.instant("swal_yes_update");
    this.popUpReject = this.translate.instant("swal_cancel");
    //console.log(tec_info_module);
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
        let permiso_crear = tec_info_module.bool_perm_crear ? false : true;
        this.userTecInfo.user_permisos_teci_info_crear(this.empToken, this.userToken, permiso_crear).subscribe({
          next: (response) => {
            const translate_response = this.translate.instant(response.message);

            if (response.status === "success") {
              this.primeAlerts.add({ severity: 'success', summary: 'SOS-México informa:', detail: translate_response});

              tec_info_module.bool_perm_crear = permiso_crear;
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

  userTecInfoPermEditar(tec_info_module: any,event: Event) {
    this.popUpAccept = this.translate.instant("swal_yes_update");
    this.popUpReject = this.translate.instant("swal_cancel");
    //console.log(tec_info_module);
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
        let permiso_editar = tec_info_module.bool_perm_editar ? false : true;
        this.userTecInfo.user_permisos_teci_info_editar(this.empToken, this.userToken, permiso_editar).subscribe({
          next: (response) => {
            const translate_response = this.translate.instant(response.message);

            if (response.status === "success") {
              this.primeAlerts.add({ severity: 'success', summary: 'SOS-México informa:', detail: translate_response});

              tec_info_module.bool_perm_editar = permiso_editar;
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

  userTecInfoPermConsultar(tec_info_module: any,event: Event) {
    this.popUpAccept = this.translate.instant("swal_yes_update");
    this.popUpReject = this.translate.instant("swal_cancel");
    //console.log(tec_info_module);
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
        let permiso_consulta = tec_info_module.bool_perm_consulta ? false : true;
        this.userTecInfo.user_permisos_teci_info_consultar(this.empToken, this.userToken, permiso_consulta).subscribe({
          next: (response) => {
            const translate_response = this.translate.instant(response.message);

            if (response.status === "success") {
              this.primeAlerts.add({ severity: 'success', summary: 'SOS-México informa:', detail: translate_response});

              tec_info_module.bool_perm_consulta = permiso_consulta;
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

  userTecInfoPermCancelar(tec_info_module: any,event: Event) {
    this.popUpAccept = this.translate.instant("swal_yes_update");
    this.popUpReject = this.translate.instant("swal_cancel");
    //console.log(tec_info_module);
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
        let permiso_cancelar = tec_info_module.bool_perm_cancelar ? false : true;
        this.userTecInfo.user_permisos_teci_info_cancelar(this.empToken, this.userToken, permiso_cancelar).subscribe({
          next: (response) => {
            const translate_response = this.translate.instant(response.message);

            if (response.status === "success") {
              this.primeAlerts.add({ severity: 'success', summary: 'SOS-México informa:', detail: translate_response});

              tec_info_module.bool_perm_cancelar = permiso_cancelar;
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

  userTecInfoPermEliminar(tec_info_module: any,event: Event) {
    this.popUpAccept = this.translate.instant("swal_yes_update");
    this.popUpReject = this.translate.instant("swal_cancel");
    //console.log(tec_info_module);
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
        let permiso_eliminar = tec_info_module.bool_perm_elimina ? false : true;
        this.userTecInfo.user_permisos_teci_info_eliminar(this.empToken, this.userToken, permiso_eliminar).subscribe({
          next: (response) => {
            const translate_response = this.translate.instant(response.message);

            if (response.status === "success") {
              this.primeAlerts.add({ severity: 'success', summary: 'SOS-México informa:', detail: translate_response});

              tec_info_module.bool_perm_elimina = permiso_eliminar;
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

  userTecInfoPermVerDocs(tec_info_module: any,event: Event) {
    this.popUpAccept = this.translate.instant("swal_yes_update");
    this.popUpReject = this.translate.instant("swal_cancel");
    //console.log(tec_info_module);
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
        let permiso_ver_docs = tec_info_module.bool_perm_ver_docs ? false : true;
        this.userTecInfo.user_permisos_teci_info_ver_docs(this.empToken, this.userToken, permiso_ver_docs).subscribe({
          next: (response) => {
            const translate_response = this.translate.instant(response.message);

            if (response.status === "success") {
              this.primeAlerts.add({ severity: 'success', summary: 'SOS-México informa:', detail: translate_response});

              tec_info_module.bool_perm_ver_docs = permiso_ver_docs;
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
