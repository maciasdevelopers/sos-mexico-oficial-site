import { ChangeDetectorRef, Component, Input } from '@angular/core';
import { TranslateService } from '@ngx-translate/core';
import { ConfirmationService, MessageService } from 'primeng/api';
import { SoporteUserServFinanzas } from '../../../../../soporte_services/usuarios/soporte-user-serv-finanzas';

@Component({
  selector: 'app-spermisos-user-finanzas',
  standalone: false,
  templateUrl: './spermisos-user-finanzas.html',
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
    './spermisos-user-finanzas.css',
  ],
  providers: [ConfirmationService]
})
export class SpermisosUserFinanzas {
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
    private userFnzs:SoporteUserServFinanzas,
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
        menuKey: 'ssic_menu_fnzs',
        field: fieldKey,
        value: isChecked,
        itemData: item
      });
    }
  }

  userFinanzasValidaAllPerms(fnzs: any):Boolean {
    return fnzs.bool_acceso &&
    fnzs.bool_perm_crear &&
    fnzs.bool_perm_editar &&
    fnzs.bool_perm_consulta &&
    fnzs.bool_perm_cancelar &&
    fnzs.bool_perm_elimina &&
    fnzs.bool_perm_ver_docs;
  }

  userFinanzasPermAll(fnzs_perm: any,event: Event) {
    this.popUpAccept = this.translate.instant("swal_yes_update");
    this.popUpReject = this.translate.instant("swal_cancel");
    //console.log(fnzs_perm);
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
        this.userFnzs.user_permisos_finanzas_todos(this.empToken, this.userToken).subscribe({
          next: (response) => {
            const translate_response = this.translate.instant(response.message);

            if (response.status === "success") {
              this.primeAlerts.add({ severity: 'success', summary: 'SOS-México informa:', detail: translate_response});

              fnzs_perm.bool_acceso = true;
              fnzs_perm.bool_perm_crear = true;
              fnzs_perm.bool_perm_editar = true;
              fnzs_perm.bool_perm_consulta = true;
              fnzs_perm.bool_perm_cancelar = true;
              fnzs_perm.bool_perm_elimina = true;
              fnzs_perm.bool_perm_ver_docs = true;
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

  userFinanzasPermAcceso(fnzs_perm: any,event: Event) {
    this.popUpAccept = this.translate.instant("swal_yes_update");
    this.popUpReject = this.translate.instant("swal_cancel");
    //console.log(fnzs_perm);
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
        let permiso_acceso = fnzs_perm.bool_acceso ? false : true;
        this.userFnzs.user_permisos_finanzas_acceso(this.empToken, this.userToken, permiso_acceso).subscribe({
          next: (response) => {
            const translate_response = this.translate.instant(response.message);

            if (response.status === "success") {
              this.primeAlerts.add({ severity: 'success', summary: 'SOS-México informa:', detail: translate_response});

              fnzs_perm.bool_acceso = permiso_acceso;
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

  userFinanzasPermCrear(fnzs_perm: any,event: Event) {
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
        let permiso_crear = fnzs_perm.bool_perm_crear ? false : true;
        this.userFnzs.user_permisos_finanzas_crear(this.empToken, this.userToken, permiso_crear).subscribe({
          next: (response) => {
            const translate_response = this.translate.instant(response.message);
      
            if (response.status === "success") {
              this.primeAlerts.add({ severity: 'success', summary: 'SOS-México informa:', detail: translate_response});

              fnzs_perm.bool_perm_crear = permiso_crear;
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

  userFinanzasPermEditar(fnzs_perm: any,event: Event) {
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
        let permiso_editar = fnzs_perm.bool_perm_editar ? false : true;
        this.userFnzs.user_permisos_finanzas_editar(this.empToken, this.userToken, permiso_editar).subscribe({
          next: (response) => {
            const translate_response = this.translate.instant(response.message);

            if (response.status === "success") {
              this.primeAlerts.add({ severity: 'success', summary: 'SOS-México informa:', detail: translate_response});

              fnzs_perm.bool_perm_editar = permiso_editar;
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

  userFinanzasPermConsultar(fnzs_perm: any,event: Event) {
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
        let permiso_consultar = fnzs_perm.bool_perm_consulta ? false : true;
        this.userFnzs.user_permisos_finanzas_consultar(this.empToken, this.userToken, permiso_consultar).subscribe({
          next: (response) => {
            const translate_response = this.translate.instant(response.message);

            if (response.status === "success") {
              this.primeAlerts.add({ severity: 'success', summary: 'SOS-México informa:', detail: translate_response});

              fnzs_perm.bool_perm_consulta = permiso_consultar;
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


  userFinanzasPermCancelar(fnzs_perm: any,event: Event) {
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
        let permiso_cancelar = fnzs_perm.bool_perm_cancelar ? false : true;
        this.userFnzs.user_permisos_finanzas_cancelar(this.empToken, this.userToken, permiso_cancelar).subscribe({
          next: (response) => {
            const translate_response = this.translate.instant(response.message);
            
            if (response.status === "success") {
              this.primeAlerts.add({ severity: 'success', summary: 'SOS-México informa:', detail: translate_response});

              fnzs_perm.bool_perm_cancelar = permiso_cancelar;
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

  userFinanzasPermEliminar(fnzs_perm: any,event: Event) {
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
        let permiso_elimina = fnzs_perm.bool_perm_elimina ? false : true;
        this.userFnzs.user_permisos_finanzas_eliminar(this.empToken, this.userToken, permiso_elimina).subscribe({
          next: (response) => {
            const translate_response = this.translate.instant(response.message);
            
            if (response.status === "success") {
              this.primeAlerts.add({ severity: 'success', summary: 'SOS-México informa:', detail: translate_response});

              fnzs_perm.bool_perm_elimina = permiso_elimina;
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

  userFinanzasPermVerDocs(fnzs_perm: any,event: Event) {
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
        let permiso_ver_docs = fnzs_perm.bool_perm_ver_docs ? false : true;
        this.userFnzs.user_permisos_finanzas_ver_docs(this.empToken, this.userToken, permiso_ver_docs).subscribe({
          next: (response) => {
            const translate_response = this.translate.instant(response.message);
            
            if (response.status === "success") {
              this.primeAlerts.add({ severity: 'success', summary: 'SOS-México informa:', detail: translate_response});

              fnzs_perm.bool_perm_ver_docs = permiso_ver_docs;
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
