import { ChangeDetectorRef, Component, Input } from '@angular/core';
import { TranslateService } from '@ngx-translate/core';
import { ConfirmationService, MessageService } from 'primeng/api';
import { SoporteUserServModulos } from '../../../../../soporte_services/usuarios/soporte-user-serv-modulos';

@Component({
  selector: 'app-spermisos-user-modules',
  standalone: false,
  templateUrl: './spermisos-user-modules.html',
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
    './spermisos-user-modules.css',
  ],
  providers: [ConfirmationService]
})
export class SpermisosUserModules {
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
    private userModule:SoporteUserServModulos,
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
    //console.log(module_perm);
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
        let permiso_acceso = module_perm.acceso_ssic ? false : true;
        this.userModule.user_acceso_modulo_ssic(this.empToken, this.userToken, permiso_acceso).subscribe({
          next: (response) => {
            const translate_response = this.translate.instant(response.message);
            //console.log(translate_response);
            if (response.status === "success") {
              this.primeAlerts.add({ severity: 'success', summary: 'SOS-México informa:', detail: translate_response});
              //console.log(response.status);
              module_perm.acceso_ssic = permiso_acceso;
              //this.sessionContext.loadModulosList();
            } else if (response.status === "error") {
              // Notificación Toast de Advertencia/Error
              this.primeAlerts.add({ severity: 'warn', summary: 'SOS-México informa:', detail: translate_response});
            }
          },
          error: (error) => {
            console.error(error);
            this.primeAlerts.add({ severity: 'warn', summary: 'SOS-México informa:', detail: 'Ocurrió un error en el servidor'});
          }
        });
      }
    });
  }

  //Descarga de XML
  userDescargaXMLValidaAllPerms(xml: any):Boolean {
    return xml.bool_acceso &&
    xml.bool_perm_crear &&
    xml.bool_perm_editar &&
    xml.bool_perm_consulta &&
    xml.bool_perm_cancelar &&
    xml.bool_perm_elimina &&
    xml.bool_perm_ver_docs;
  }

  userDescargaXMLPermAll(xml: any,event: Event) {
    this.popUpAccept = this.translate.instant("swal_yes_update");
    this.popUpReject = this.translate.instant("swal_cancel");
    //console.log(xml);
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
        this.userModule.user_modulo_descarga_xml_todos(this.empToken, this.userToken).subscribe({
          next: (response) => {
            const translate_response = this.translate.instant(response.message);

            if (response.status === "success") {
              this.primeAlerts.add({ severity: 'success', summary: 'SOS-México informa:', detail: translate_response});

              xml.bool_acceso = true;
              xml.bool_perm_crear = true;
              xml.bool_perm_editar = true;
              xml.bool_perm_consulta = true;
              xml.bool_perm_cancelar = true;
              xml.bool_perm_elimina = true;
              xml.bool_perm_ver_docs = true;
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

  userDescargaXMLAcceso(down_xml: any,event: Event) {
    this.popUpAccept = this.translate.instant("swal_yes_update");
    this.popUpReject = this.translate.instant("swal_cancel");
    //console.log(down_xml);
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
        let permiso_acceso = down_xml.bool_acceso ? false : true;
        this.userModule.user_modulo_descarga_xml_acceso(this.empToken, this.userToken, permiso_acceso).subscribe({
          next: (response) => {
            const translate_response = this.translate.instant(response.message);

            if (response.status === "success") {
              this.primeAlerts.add({ severity: 'success', summary: 'SOS-México informa:', detail: translate_response});

              down_xml.bool_acceso = permiso_acceso;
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

  userDescargaXMLPermCrear(down_xml: any,event: Event) {
    this.popUpAccept = this.translate.instant("swal_yes_update");
    this.popUpReject = this.translate.instant("swal_cancel");
    //console.log(down_xml);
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
        let permiso_crear = down_xml.bool_perm_crear ? false : true;
        this.userModule.user_modulo_descarga_xml_crear(this.empToken, this.userToken, permiso_crear).subscribe({
          next: (response) => {
            const translate_response = this.translate.instant(response.message);

            if (response.status === "success") {
              this.primeAlerts.add({ severity: 'success', summary: 'SOS-México informa:', detail: translate_response});

              down_xml.bool_perm_crear = permiso_crear;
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

  userDescargaXMLPermEditar(down_xml: any,event: Event) {
    this.popUpAccept = this.translate.instant("swal_yes_update");
    this.popUpReject = this.translate.instant("swal_cancel");
    //console.log(down_xml);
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
        let permiso_editar = down_xml.bool_perm_editar ? false : true;
        this.userModule.user_modulo_descarga_xml_editar(this.empToken, this.userToken, permiso_editar).subscribe({
          next: (response) => {
            const translate_response = this.translate.instant(response.message);

            if (response.status === "success") {
              this.primeAlerts.add({ severity: 'success', summary: 'SOS-México informa:', detail: translate_response});

              down_xml.bool_perm_editar = permiso_editar;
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

  userDescargaXMLPermConsultar(down_xml: any,event: Event) {
    this.popUpAccept = this.translate.instant("swal_yes_update");
    this.popUpReject = this.translate.instant("swal_cancel");
    //console.log(down_xml);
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
        let permiso_consulta = down_xml.bool_perm_consulta ? false : true;
        this.userModule.user_modulo_descarga_xml_consultar(this.empToken, this.userToken, permiso_consulta).subscribe({
          next: (response) => {
            const translate_response = this.translate.instant(response.message);

            if (response.status === "success") {
              this.primeAlerts.add({ severity: 'success', summary: 'SOS-México informa:', detail: translate_response});

              down_xml.bool_perm_consulta = permiso_consulta;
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

  userDescargaXMLPermCancelar(down_xml: any,event: Event) {
    this.popUpAccept = this.translate.instant("swal_yes_update");
    this.popUpReject = this.translate.instant("swal_cancel");
    //console.log(down_xml);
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
        let permiso_cancelar = down_xml.bool_perm_cancelar ? false : true;
        this.userModule.user_modulo_descarga_xml_cancelar(this.empToken, this.userToken, permiso_cancelar).subscribe({
          next: (response) => {
            const translate_response = this.translate.instant(response.message);

            if (response.status === "success") {
              this.primeAlerts.add({ severity: 'success', summary: 'SOS-México informa:', detail: translate_response});

              down_xml.bool_perm_cancelar = permiso_cancelar;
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

  userDescargaXMLPermEliminar(down_xml: any,event: Event) {
    this.popUpAccept = this.translate.instant("swal_yes_update");
    this.popUpReject = this.translate.instant("swal_cancel");
    //console.log(down_xml);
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
        let permiso_eliminar = down_xml.bool_perm_elimina ? false : true;
        this.userModule.user_modulo_descarga_xml_eliminar(this.empToken, this.userToken, permiso_eliminar).subscribe({
          next: (response) => {
            const translate_response = this.translate.instant(response.message);

            if (response.status === "success") {
              this.primeAlerts.add({ severity: 'success', summary: 'SOS-México informa:', detail: translate_response});

              down_xml.bool_perm_elimina = permiso_eliminar;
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

  userDescargaXMLPermVerDocs(down_xml: any,event: Event) {
    this.popUpAccept = this.translate.instant("swal_yes_update");
    this.popUpReject = this.translate.instant("swal_cancel");
    //console.log(down_xml);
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
        let permiso_ver_docs = down_xml.bool_perm_ver_docs ? false : true;
        this.userModule.user_modulo_descarga_xml_ver_docs(this.empToken, this.userToken, permiso_ver_docs).subscribe({
          next: (response) => {
            const translate_response = this.translate.instant(response.message);

            if (response.status === "success") {
              this.primeAlerts.add({ severity: 'success', summary: 'SOS-México informa:', detail: translate_response});

              down_xml.bool_perm_ver_docs = permiso_ver_docs;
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
  
  //Logistica
  userLogisticaValidaAllPerms(logis: any):Boolean {
    return logis.bool_acceso &&
    logis.bool_perm_crear &&
    logis.bool_perm_editar &&
    logis.bool_perm_consulta &&
    logis.bool_perm_cancelar &&
    logis.bool_perm_elimina &&
    logis.bool_perm_ver_docs;
  }

  userLogisticaPermAll(logis: any,event: Event) {
    this.popUpAccept = this.translate.instant("swal_yes_update");
    this.popUpReject = this.translate.instant("swal_cancel");
    //console.log(logis);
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
        this.userModule.user_modulo_logistica_todos(this.empToken, this.userToken).subscribe({
          next: (response) => {
            const translate_response = this.translate.instant(response.message);

            if (response.status === "success") {
              this.primeAlerts.add({ severity: 'success', summary: 'SOS-México informa:', detail: translate_response});

              logis.bool_acceso = true;
              logis.bool_perm_crear = true;
              logis.bool_perm_editar = true;
              logis.bool_perm_consulta = true;
              logis.bool_perm_cancelar = true;
              logis.bool_perm_elimina = true;
              logis.bool_perm_ver_docs = true;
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

  userLogisticaAcceso(logistics_perm: any,event: Event) {
    this.popUpAccept = this.translate.instant("swal_yes_update");
    this.popUpReject = this.translate.instant("swal_cancel");
    //console.log(logistics_perm);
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
        let permiso_acceso = logistics_perm.acceso_permitido ? false : true;
        this.userModule.user_modulo_logistica_acceso(this.empToken, this.userToken, permiso_acceso).subscribe({
          next: (response) => {
            const translate_response = this.translate.instant(response.message);

            if (response.status === "success") {
              this.primeAlerts.add({ severity: 'success', summary: 'SOS-México informa:', detail: translate_response});

              logistics_perm.acceso_permitido = permiso_acceso;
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

  userLogisticaPermCrear(logistics_perm: any,event: Event) {
    this.popUpAccept = this.translate.instant("swal_yes_update");
    this.popUpReject = this.translate.instant("swal_cancel");
    //console.log(logistics_perm);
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
        let permiso_crear = logistics_perm.bool_perm_crear ? false : true;
        this.userModule.user_modulo_logistica_crear(this.empToken, this.userToken, permiso_crear).subscribe({
          next: (response) => {
            const translate_response = this.translate.instant(response.message);

            if (response.status === "success") {
              this.primeAlerts.add({ severity: 'success', summary: 'SOS-México informa:', detail: translate_response});

              logistics_perm.bool_perm_crear = permiso_crear;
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

  userLogisticaPermEditar(logistics_perm: any,event: Event) {
    this.popUpAccept = this.translate.instant("swal_yes_update");
    this.popUpReject = this.translate.instant("swal_cancel");
    //console.log(logistics_perm);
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
        let permiso_editar = logistics_perm.bool_perm_editar ? false : true;
        this.userModule.user_modulo_logistica_editar(this.empToken, this.userToken, permiso_editar).subscribe({
          next: (response) => {
            const translate_response = this.translate.instant(response.message);

            if (response.status === "success") {
              this.primeAlerts.add({ severity: 'success', summary: 'SOS-México informa:', detail: translate_response});

              logistics_perm.bool_perm_editar = permiso_editar;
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

  userLogisticaPermConsultar(logistics_perm: any,event: Event) {
    this.popUpAccept = this.translate.instant("swal_yes_update");
    this.popUpReject = this.translate.instant("swal_cancel");
    //console.log(logistics_perm);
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
        let permiso_consulta = logistics_perm.bool_perm_consulta ? false : true;
        this.userModule.user_modulo_logistica_consultar(this.empToken, this.userToken, permiso_consulta).subscribe({
          next: (response) => {
            const translate_response = this.translate.instant(response.message);

            if (response.status === "success") {
              this.primeAlerts.add({ severity: 'success', summary: 'SOS-México informa:', detail: translate_response});

              logistics_perm.bool_perm_consulta = permiso_consulta;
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

  userLogisticaPermCancelar(logistics_perm: any,event: Event) {
    this.popUpAccept = this.translate.instant("swal_yes_update");
    this.popUpReject = this.translate.instant("swal_cancel");
    //console.log(logistics_perm);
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
        let permiso_cancelar = logistics_perm.bool_perm_cancelar ? false : true;
        this.userModule.user_modulo_logistica_cancelar(this.empToken, this.userToken, permiso_cancelar).subscribe({
          next: (response) => {
            const translate_response = this.translate.instant(response.message);

            if (response.status === "success") {
              this.primeAlerts.add({ severity: 'success', summary: 'SOS-México informa:', detail: translate_response});

              logistics_perm.bool_perm_cancelar = permiso_cancelar;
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

  userLogisticaPermEliminar(logistics_perm: any,event: Event) {
    this.popUpAccept = this.translate.instant("swal_yes_update");
    this.popUpReject = this.translate.instant("swal_cancel");
    //console.log(logistics_perm);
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
        let permiso_eliminar = logistics_perm.bool_perm_elimina ? false : true;
        this.userModule.user_modulo_logistica_eliminar(this.empToken, this.userToken, permiso_eliminar).subscribe({
          next: (response) => {
            const translate_response = this.translate.instant(response.message);

            if (response.status === "success") {
              this.primeAlerts.add({ severity: 'success', summary: 'SOS-México informa:', detail: translate_response});

              logistics_perm.bool_perm_elimina = permiso_eliminar;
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

  userLogisticaPermVerDocs(logistics_perm: any,event: Event) {
    this.popUpAccept = this.translate.instant("swal_yes_update");
    this.popUpReject = this.translate.instant("swal_cancel");
    //console.log(logistics_perm);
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
        let permiso_ver_docs = logistics_perm.bool_perm_ver_docs ? false : true;
        this.userModule.user_modulo_logistica_ver_docs(this.empToken, this.userToken, permiso_ver_docs).subscribe({
          next: (response) => {
            const translate_response = this.translate.instant(response.message);

            if (response.status === "success") {
              this.primeAlerts.add({ severity: 'success', summary: 'SOS-México informa:', detail: translate_response});

              logistics_perm.bool_perm_ver_docs = permiso_ver_docs;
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
  
  //Cotizaciones
  userCotizacionesValidaAllPerms(cotiza: any):Boolean {
    return cotiza.bool_acceso &&
    cotiza.bool_perm_crear &&
    cotiza.bool_perm_editar &&
    cotiza.bool_perm_consulta &&
    cotiza.bool_perm_cancelar &&
    cotiza.bool_perm_elimina &&
    cotiza.bool_perm_ver_docs;
  }

  userCotizacionesPermAll(cotiza: any,event: Event) {
    this.popUpAccept = this.translate.instant("swal_yes_update");
    this.popUpReject = this.translate.instant("swal_cancel");
    //console.log(cotiza);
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
        this.userModule.user_modulo_cotizaciones_todos(this.empToken, this.userToken).subscribe({
          next: (response) => {
            const translate_response = this.translate.instant(response.message);

            if (response.status === "success") {
              this.primeAlerts.add({ severity: 'success', summary: 'SOS-México informa:', detail: translate_response});

              cotiza.bool_acceso = true;
              cotiza.bool_perm_crear = true;
              cotiza.bool_perm_editar = true;
              cotiza.bool_perm_consulta = true;
              cotiza.bool_perm_cancelar = true;
              cotiza.bool_perm_elimina = true;
              cotiza.bool_perm_ver_docs = true;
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

  userCotizacionesAcceso(cotiza_perm: any,event: Event) {
    this.popUpAccept = this.translate.instant("swal_yes_update");
    this.popUpReject = this.translate.instant("swal_cancel");
    //console.log(cotiza_perm);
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
        let permiso_acceso = cotiza_perm.acceso_permitido ? false : true;
        this.userModule.user_modulo_cotizaciones_acceso(this.empToken, this.userToken, permiso_acceso).subscribe({
          next: (response) => {
            const translate_response = this.translate.instant(response.message);

            if (response.status === "success") {
              this.primeAlerts.add({ severity: 'success', summary: 'SOS-México informa:', detail: translate_response});

              cotiza_perm.acceso_permitido = permiso_acceso;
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

  userCotizacionesPermCrear(cotiza_perm: any,event: Event) {
    this.popUpAccept = this.translate.instant("swal_yes_update");
    this.popUpReject = this.translate.instant("swal_cancel");
    //console.log(cotiza_perm);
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
        let permiso_crear = cotiza_perm.bool_perm_crear ? false : true;
        this.userModule.user_modulo_cotizaciones_crear(this.empToken, this.userToken, permiso_crear).subscribe({
          next: (response) => {
            const translate_response = this.translate.instant(response.message);

            if (response.status === "success") {
              this.primeAlerts.add({ severity: 'success', summary: 'SOS-México informa:', detail: translate_response});

              cotiza_perm.bool_perm_crear = permiso_crear;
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

  userCotizacionesPermEditar(cotiza_perm: any,event: Event) {
    this.popUpAccept = this.translate.instant("swal_yes_update");
    this.popUpReject = this.translate.instant("swal_cancel");
    //console.log(cotiza_perm);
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
        let permiso_editar = cotiza_perm.bool_perm_editar ? false : true;
        this.userModule.user_modulo_cotizaciones_editar(this.empToken, this.userToken, permiso_editar).subscribe({
          next: (response) => {
            const translate_response = this.translate.instant(response.message);

            if (response.status === "success") {
              this.primeAlerts.add({ severity: 'success', summary: 'SOS-México informa:', detail: translate_response});

              cotiza_perm.bool_perm_editar = permiso_editar;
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

  userCotizacionesPermConsultar(cotiza_perm: any,event: Event) {
    this.popUpAccept = this.translate.instant("swal_yes_update");
    this.popUpReject = this.translate.instant("swal_cancel");
    //console.log(cotiza_perm);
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
        let permiso_consulta = cotiza_perm.bool_perm_consulta ? false : true;
        this.userModule.user_modulo_cotizaciones_consultar(this.empToken, this.userToken, permiso_consulta).subscribe({
          next: (response) => {
            const translate_response = this.translate.instant(response.message);

            if (response.status === "success") {
              this.primeAlerts.add({ severity: 'success', summary: 'SOS-México informa:', detail: translate_response});

              cotiza_perm.bool_perm_consulta = permiso_consulta;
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

  userCotizacionesPermCancelar(cotiza_perm: any,event: Event) {
    this.popUpAccept = this.translate.instant("swal_yes_update");
    this.popUpReject = this.translate.instant("swal_cancel");
    //console.log(cotiza_perm);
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
        let permiso_cancelar = cotiza_perm.bool_perm_cancelar ? false : true;
        this.userModule.user_modulo_cotizaciones_cancelar(this.empToken, this.userToken, permiso_cancelar).subscribe({
          next: (response) => {
            const translate_response = this.translate.instant(response.message);

            if (response.status === "success") {
              this.primeAlerts.add({ severity: 'success', summary: 'SOS-México informa:', detail: translate_response});

              cotiza_perm.bool_perm_cancelar = permiso_cancelar;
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

  userCotizacionesPermEliminar(cotiza_perm: any,event: Event) {
    this.popUpAccept = this.translate.instant("swal_yes_update");
    this.popUpReject = this.translate.instant("swal_cancel");
    //console.log(cotiza_perm);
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
        let permiso_eliminar = cotiza_perm.bool_perm_elimina ? false : true;
        this.userModule.user_modulo_cotizaciones_eliminar(this.empToken, this.userToken, permiso_eliminar).subscribe({
          next: (response) => {
            const translate_response = this.translate.instant(response.message);

            if (response.status === "success") {
              this.primeAlerts.add({ severity: 'success', summary: 'SOS-México informa:', detail: translate_response});

              cotiza_perm.bool_perm_elimina = permiso_eliminar;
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

  userCotizacionesPermVerDocs(cotiza_perm: any,event: Event) {
    this.popUpAccept = this.translate.instant("swal_yes_update");
    this.popUpReject = this.translate.instant("swal_cancel");
    //console.log(cotiza_perm);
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
        let permiso_ver_docs = cotiza_perm.bool_perm_ver_docs ? false : true;
        this.userModule.user_modulo_cotizaciones_ver_docs(this.empToken, this.userToken, permiso_ver_docs).subscribe({
          next: (response) => {
            const translate_response = this.translate.instant(response.message);

            if (response.status === "success") {
              this.primeAlerts.add({ severity: 'success', summary: 'SOS-México informa:', detail: translate_response});

              cotiza_perm.bool_perm_ver_docs = permiso_ver_docs;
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

  //GestionProyectos
  userGestionProyectosValidaAllPerms(proy: any):Boolean {
    return proy.bool_acceso &&
    proy.bool_perm_crear &&
    proy.bool_perm_editar &&
    proy.bool_perm_consulta &&
    proy.bool_perm_cancelar &&
    proy.bool_perm_elimina &&
    proy.bool_perm_ver_docs;
  }

  userGestionProyectosPermAll(proy: any,event: Event) {
    this.popUpAccept = this.translate.instant("swal_yes_update");
    this.popUpReject = this.translate.instant("swal_cancel");
    //console.log(proy);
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
        this.userModule.user_modulo_proyectos_todos(this.empToken, this.userToken).subscribe({
          next: (response) => {
            const translate_response = this.translate.instant(response.message);

            if (response.status === "success") {
              this.primeAlerts.add({ severity: 'success', summary: 'SOS-México informa:', detail: translate_response});

              proy.bool_acceso = true;
              proy.bool_perm_crear = true;
              proy.bool_perm_editar = true;
              proy.bool_perm_consulta = true;
              proy.bool_perm_cancelar = true;
              proy.bool_perm_elimina = true;
              proy.bool_perm_ver_docs = true;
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

  userGestionProyectosAcceso(gest_proy_perm: any,event: Event) {
    this.popUpAccept = this.translate.instant("swal_yes_update");
    this.popUpReject = this.translate.instant("swal_cancel");
    //console.log(gest_proy_perm);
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
        let permiso_acceso = gest_proy_perm.acceso_permitido ? false : true;
        this.userModule.user_modulo_proyectos_acceso(this.empToken, this.userToken, permiso_acceso).subscribe({
          next: (response) => {
            const translate_response = this.translate.instant(response.message);

            if (response.status === "success") {
              this.primeAlerts.add({ severity: 'success', summary: 'SOS-México informa:', detail: translate_response});

              gest_proy_perm.acceso_permitido = permiso_acceso;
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

  userGestionProyectosPermCrear(gest_proy_perm: any,event: Event) {
    this.popUpAccept = this.translate.instant("swal_yes_update");
    this.popUpReject = this.translate.instant("swal_cancel");
    //console.log(gest_proy_perm);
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
        let permiso_crear = gest_proy_perm.bool_perm_crear ? false : true;
        this.userModule.user_modulo_proyectos_crear(this.empToken, this.userToken, permiso_crear).subscribe({
          next: (response) => {
            const translate_response = this.translate.instant(response.message);

            if (response.status === "success") {
              this.primeAlerts.add({ severity: 'success', summary: 'SOS-México informa:', detail: translate_response});

              gest_proy_perm.bool_perm_crear = permiso_crear;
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

  userGestionProyectosPermEditar(gest_proy_perm: any,event: Event) {
    this.popUpAccept = this.translate.instant("swal_yes_update");
    this.popUpReject = this.translate.instant("swal_cancel");
    //console.log(gest_proy_perm);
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
        let permiso_editar = gest_proy_perm.bool_perm_editar ? false : true;
        this.userModule.user_modulo_proyectos_editar(this.empToken, this.userToken, permiso_editar).subscribe({
          next: (response) => {
            const translate_response = this.translate.instant(response.message);

            if (response.status === "success") {
              this.primeAlerts.add({ severity: 'success', summary: 'SOS-México informa:', detail: translate_response});

              gest_proy_perm.bool_perm_editar = permiso_editar;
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

  userGestionProyectosPermConsultar(gest_proy_perm: any,event: Event) {
    this.popUpAccept = this.translate.instant("swal_yes_update");
    this.popUpReject = this.translate.instant("swal_cancel");
    //console.log(gest_proy_perm);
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
        let permiso_consulta = gest_proy_perm.bool_perm_consulta ? false : true;
        this.userModule.user_modulo_proyectos_consultar(this.empToken, this.userToken, permiso_consulta).subscribe({
          next: (response) => {
            const translate_response = this.translate.instant(response.message);

            if (response.status === "success") {
              this.primeAlerts.add({ severity: 'success', summary: 'SOS-México informa:', detail: translate_response});

              gest_proy_perm.bool_perm_consulta = permiso_consulta;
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

  userGestionProyectosPermCancelar(gest_proy_perm: any,event: Event) {
    this.popUpAccept = this.translate.instant("swal_yes_update");
    this.popUpReject = this.translate.instant("swal_cancel");
    //console.log(gest_proy_perm);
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
        let permiso_cancelar = gest_proy_perm.bool_perm_cancelar ? false : true;
        this.userModule.user_modulo_proyectos_cancelar(this.empToken, this.userToken, permiso_cancelar).subscribe({
          next: (response) => {
            const translate_response = this.translate.instant(response.message);

            if (response.status === "success") {
              this.primeAlerts.add({ severity: 'success', summary: 'SOS-México informa:', detail: translate_response});

              gest_proy_perm.bool_perm_cancelar = permiso_cancelar;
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

  userGestionProyectosPermEliminar(gest_proy_perm: any,event: Event) {
    this.popUpAccept = this.translate.instant("swal_yes_update");
    this.popUpReject = this.translate.instant("swal_cancel");
    //console.log(gest_proy_perm);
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
        let permiso_eliminar = gest_proy_perm.bool_perm_elimina ? false : true;
        this.userModule.user_modulo_proyectos_eliminar(this.empToken, this.userToken, permiso_eliminar).subscribe({
          next: (response) => {
            const translate_response = this.translate.instant(response.message);

            if (response.status === "success") {
              this.primeAlerts.add({ severity: 'success', summary: 'SOS-México informa:', detail: translate_response});

              gest_proy_perm.bool_perm_elimina = permiso_eliminar;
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

  userGestionProyectosPermVerDocs(gest_proy_perm: any,event: Event) {
    this.popUpAccept = this.translate.instant("swal_yes_update");
    this.popUpReject = this.translate.instant("swal_cancel");
    //console.log(gest_proy_perm);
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
        let permiso_ver_docs = gest_proy_perm.bool_perm_ver_docs ? false : true;
        this.userModule.user_modulo_proyectos_ver_docs(this.empToken, this.userToken, permiso_ver_docs).subscribe({
          next: (response) => {
            const translate_response = this.translate.instant(response.message);

            if (response.status === "success") {
              this.primeAlerts.add({ severity: 'success', summary: 'SOS-México informa:', detail: translate_response});

              gest_proy_perm.bool_perm_ver_docs = permiso_ver_docs;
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
  
  //TercerosAsociados
  userTercerosAsociadosValidaAllPerms(asoc: any):Boolean {
    return asoc.bool_acceso &&
    asoc.bool_perm_crear &&
    asoc.bool_perm_editar &&
    asoc.bool_perm_consulta &&
    asoc.bool_perm_cancelar &&
    asoc.bool_perm_elimina &&
    asoc.bool_perm_ver_docs;
  }

  userTercerosAsociadosPermAll(asoc: any,event: Event) {
    this.popUpAccept = this.translate.instant("swal_yes_update");
    this.popUpReject = this.translate.instant("swal_cancel");
    //console.log(asoc);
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
        this.userModule.user_modulo_terceros_associates_todos(this.empToken, this.userToken).subscribe({
          next: (response) => {
            const translate_response = this.translate.instant(response.message);

            if (response.status === "success") {
              this.primeAlerts.add({ severity: 'success', summary: 'SOS-México informa:', detail: translate_response});

              asoc.bool_acceso = true;
              asoc.bool_perm_crear = true;
              asoc.bool_perm_editar = true;
              asoc.bool_perm_consulta = true;
              asoc.bool_perm_cancelar = true;
              asoc.bool_perm_elimina = true;
              asoc.bool_perm_ver_docs = true;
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

  userTercerosAsociadosAcceso(asoc_perm: any,event: Event) {
    this.popUpAccept = this.translate.instant("swal_yes_update");
    this.popUpReject = this.translate.instant("swal_cancel");
    //console.log(asoc_perm);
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
        let permiso_acceso = asoc_perm.acceso_permitido ? false : true;
        this.userModule.user_modulo_terceros_associates_acceso(this.empToken, this.userToken, permiso_acceso).subscribe({
          next: (response) => {
            const translate_response = this.translate.instant(response.message);

            if (response.status === "success") {
              this.primeAlerts.add({ severity: 'success', summary: 'SOS-México informa:', detail: translate_response});

              asoc_perm.acceso_permitido = permiso_acceso;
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

  userTercerosAsociadosPermCrear(asoc_perm: any,event: Event) {
    this.popUpAccept = this.translate.instant("swal_yes_update");
    this.popUpReject = this.translate.instant("swal_cancel");
    //console.log(asoc_perm);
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
        let permiso_crear = asoc_perm.bool_perm_crear ? false : true;
        this.userModule.user_modulo_terceros_associates_crear(this.empToken, this.userToken, permiso_crear).subscribe({
          next: (response) => {
            const translate_response = this.translate.instant(response.message);

            if (response.status === "success") {
              this.primeAlerts.add({ severity: 'success', summary: 'SOS-México informa:', detail: translate_response});

              asoc_perm.bool_perm_crear = permiso_crear;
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

  userTercerosAsociadosPermEditar(asoc_perm: any,event: Event) {
    this.popUpAccept = this.translate.instant("swal_yes_update");
    this.popUpReject = this.translate.instant("swal_cancel");
    //console.log(asoc_perm);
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
        let permiso_editar = asoc_perm.bool_perm_editar ? false : true;
        this.userModule.user_modulo_terceros_associates_editar(this.empToken, this.userToken, permiso_editar).subscribe({
          next: (response) => {
            const translate_response = this.translate.instant(response.message);

            if (response.status === "success") {
              this.primeAlerts.add({ severity: 'success', summary: 'SOS-México informa:', detail: translate_response});

              asoc_perm.bool_perm_editar = permiso_editar;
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

  userTercerosAsociadosPermConsultar(asoc_perm: any,event: Event) {
    this.popUpAccept = this.translate.instant("swal_yes_update");
    this.popUpReject = this.translate.instant("swal_cancel");
    //console.log(asoc_perm);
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
        let permiso_consulta = asoc_perm.bool_perm_consulta ? false : true;
        this.userModule.user_modulo_terceros_associates_consultar(this.empToken, this.userToken, permiso_consulta).subscribe({
          next: (response) => {
            const translate_response = this.translate.instant(response.message);

            if (response.status === "success") {
              this.primeAlerts.add({ severity: 'success', summary: 'SOS-México informa:', detail: translate_response});

              asoc_perm.bool_perm_consulta = permiso_consulta;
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

  userTercerosAsociadosPermCancelar(asoc_perm: any,event: Event) {
    this.popUpAccept = this.translate.instant("swal_yes_update");
    this.popUpReject = this.translate.instant("swal_cancel");
    //console.log(asoc_perm);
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
        let permiso_cancelar = asoc_perm.bool_perm_cancelar ? false : true;
        this.userModule.user_modulo_terceros_associates_cancelar(this.empToken, this.userToken, permiso_cancelar).subscribe({
          next: (response) => {
            const translate_response = this.translate.instant(response.message);

            if (response.status === "success") {
              this.primeAlerts.add({ severity: 'success', summary: 'SOS-México informa:', detail: translate_response});

              asoc_perm.bool_perm_cancelar = permiso_cancelar;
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

  userTercerosAsociadosPermEliminar(asoc_perm: any,event: Event) {
    this.popUpAccept = this.translate.instant("swal_yes_update");
    this.popUpReject = this.translate.instant("swal_cancel");
    //console.log(asoc_perm);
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
        let permiso_eliminar = asoc_perm.bool_perm_elimina ? false : true;
        this.userModule.user_modulo_terceros_associates_eliminar(this.empToken, this.userToken, permiso_eliminar).subscribe({
          next: (response) => {
            const translate_response = this.translate.instant(response.message);

            if (response.status === "success") {
              this.primeAlerts.add({ severity: 'success', summary: 'SOS-México informa:', detail: translate_response});

              asoc_perm.bool_perm_elimina = permiso_eliminar;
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

  userTercerosAsociadosPermVerDocs(asoc_perm: any,event: Event) {
    this.popUpAccept = this.translate.instant("swal_yes_update");
    this.popUpReject = this.translate.instant("swal_cancel");
    //console.log(asoc_perm);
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
        let permiso_ver_docs = asoc_perm.bool_perm_ver_docs ? false : true;
        this.userModule.user_modulo_terceros_associates_ver_docs(this.empToken, this.userToken, permiso_ver_docs).subscribe({
          next: (response) => {
            const translate_response = this.translate.instant(response.message);

            if (response.status === "success") {
              this.primeAlerts.add({ severity: 'success', summary: 'SOS-México informa:', detail: translate_response});

              asoc_perm.bool_perm_ver_docs = permiso_ver_docs;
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
  
  //TercerosClientes
  userTercerosClientesValidaAllPerms(klient: any):Boolean {
    return klient.bool_acceso &&
    klient.bool_perm_crear &&
    klient.bool_perm_editar &&
    klient.bool_perm_consulta &&
    klient.bool_perm_cancelar &&
    klient.bool_perm_elimina &&
    klient.bool_perm_ver_docs;
  }

  userTercerosClientesPermAll(klient: any,event: Event) {
    this.popUpAccept = this.translate.instant("swal_yes_update");
    this.popUpReject = this.translate.instant("swal_cancel");
    //console.log(klient);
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
        this.userModule.user_modulo_terceros_clientes_todos(this.empToken, this.userToken).subscribe({
          next: (response) => {
            const translate_response = this.translate.instant(response.message);

            if (response.status === "success") {
              this.primeAlerts.add({ severity: 'success', summary: 'SOS-México informa:', detail: translate_response});

              klient.bool_acceso = true;
              klient.bool_perm_crear = true;
              klient.bool_perm_editar = true;
              klient.bool_perm_consulta = true;
              klient.bool_perm_cancelar = true;
              klient.bool_perm_elimina = true;
              klient.bool_perm_ver_docs = true;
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

  userTercerosClientesAcceso(client_perm: any,event: Event) {
    this.popUpAccept = this.translate.instant("swal_yes_update");
    this.popUpReject = this.translate.instant("swal_cancel");
    //console.log(client_perm);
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
        let permiso_acceso = client_perm.acceso_permitido ? false : true;
        this.userModule.user_modulo_terceros_clientes_acceso(this.empToken, this.userToken, permiso_acceso).subscribe({
          next: (response) => {
            const translate_response = this.translate.instant(response.message);

            if (response.status === "success") {
              this.primeAlerts.add({ severity: 'success', summary: 'SOS-México informa:', detail: translate_response});

              client_perm.acceso_permitido = permiso_acceso;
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

  userTercerosClientesPermCrear(client_perm: any,event: Event) {
    this.popUpAccept = this.translate.instant("swal_yes_update");
    this.popUpReject = this.translate.instant("swal_cancel");
    //console.log(client_perm);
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
        let permiso_crear = client_perm.bool_perm_crear ? false : true;
        this.userModule.user_modulo_terceros_clientes_crear(this.empToken, this.userToken, permiso_crear).subscribe({
          next: (response) => {
            const translate_response = this.translate.instant(response.message);

            if (response.status === "success") {
              this.primeAlerts.add({ severity: 'success', summary: 'SOS-México informa:', detail: translate_response});

              client_perm.bool_perm_crear = permiso_crear;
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

  userTercerosClientesPermEditar(client_perm: any,event: Event) {
    this.popUpAccept = this.translate.instant("swal_yes_update");
    this.popUpReject = this.translate.instant("swal_cancel");
    //console.log(client_perm);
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
        let permiso_editar = client_perm.bool_perm_editar ? false : true;
        this.userModule.user_modulo_terceros_clientes_editar(this.empToken, this.userToken, permiso_editar).subscribe({
          next: (response) => {
            const translate_response = this.translate.instant(response.message);

            if (response.status === "success") {
              this.primeAlerts.add({ severity: 'success', summary: 'SOS-México informa:', detail: translate_response});

              client_perm.bool_perm_editar = permiso_editar;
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

  userTercerosClientesPermConsultar(client_perm: any,event: Event) {
    this.popUpAccept = this.translate.instant("swal_yes_update");
    this.popUpReject = this.translate.instant("swal_cancel");
    //console.log(client_perm);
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
        let permiso_consulta = client_perm.bool_perm_consulta ? false : true;
        this.userModule.user_modulo_terceros_clientes_consultar(this.empToken, this.userToken, permiso_consulta).subscribe({
          next: (response) => {
            const translate_response = this.translate.instant(response.message);

            if (response.status === "success") {
              this.primeAlerts.add({ severity: 'success', summary: 'SOS-México informa:', detail: translate_response});

              client_perm.bool_perm_consulta = permiso_consulta;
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

  userTercerosClientesPermCancelar(client_perm: any,event: Event) {
    this.popUpAccept = this.translate.instant("swal_yes_update");
    this.popUpReject = this.translate.instant("swal_cancel");
    //console.log(client_perm);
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
        let permiso_cancelar = client_perm.bool_perm_cancelar ? false : true;
        this.userModule.user_modulo_terceros_clientes_cancelar(this.empToken, this.userToken, permiso_cancelar).subscribe({
          next: (response) => {
            const translate_response = this.translate.instant(response.message);

            if (response.status === "success") {
              this.primeAlerts.add({ severity: 'success', summary: 'SOS-México informa:', detail: translate_response});

              client_perm.bool_perm_cancelar = permiso_cancelar;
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

  userTercerosClientesPermEliminar(client_perm: any,event: Event) {
    this.popUpAccept = this.translate.instant("swal_yes_update");
    this.popUpReject = this.translate.instant("swal_cancel");
    //console.log(client_perm);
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
        let permiso_eliminar = client_perm.bool_perm_elimina ? false : true;
        this.userModule.user_modulo_terceros_clientes_eliminar(this.empToken, this.userToken, permiso_eliminar).subscribe({
          next: (response) => {
            const translate_response = this.translate.instant(response.message);

            if (response.status === "success") {
              this.primeAlerts.add({ severity: 'success', summary: 'SOS-México informa:', detail: translate_response});

              client_perm.bool_perm_elimina = permiso_eliminar;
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

  userTercerosClientesPermVerDocs(client_perm: any,event: Event) {
    this.popUpAccept = this.translate.instant("swal_yes_update");
    this.popUpReject = this.translate.instant("swal_cancel");
    //console.log(client_perm);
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
        let permiso_ver_docs = client_perm.bool_perm_ver_docs ? false : true;
        this.userModule.user_modulo_terceros_clientes_ver_docs(this.empToken, this.userToken, permiso_ver_docs).subscribe({
          next: (response) => {
            const translate_response = this.translate.instant(response.message);

            if (response.status === "success") {
              this.primeAlerts.add({ severity: 'success', summary: 'SOS-México informa:', detail: translate_response});

              client_perm.bool_perm_ver_docs = permiso_ver_docs;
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
  
  //TercerosProveedores
  userTercerosProveedoresValidaAllPerms(prov: any):Boolean {
    return prov.bool_acceso &&
    prov.bool_perm_crear &&
    prov.bool_perm_editar &&
    prov.bool_perm_consulta &&
    prov.bool_perm_cancelar &&
    prov.bool_perm_elimina &&
    prov.bool_perm_ver_docs;
  }

  userTercerosProveedoresPermAll(prov: any,event: Event) {
    this.popUpAccept = this.translate.instant("swal_yes_update");
    this.popUpReject = this.translate.instant("swal_cancel");
    //console.log(prov);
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
        this.userModule.user_modulo_terceros_proveedores_todos(this.empToken, this.userToken).subscribe({
          next: (response) => {
            const translate_response = this.translate.instant(response.message);

            if (response.status === "success") {
              this.primeAlerts.add({ severity: 'success', summary: 'SOS-México informa:', detail: translate_response});

              prov.bool_acceso = true;
              prov.bool_perm_crear = true;
              prov.bool_perm_editar = true;
              prov.bool_perm_consulta = true;
              prov.bool_perm_cancelar = true;
              prov.bool_perm_elimina = true;
              prov.bool_perm_ver_docs = true;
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

  userTercerosProveedoresAcceso(prov_perm: any,event: Event) {
    this.popUpAccept = this.translate.instant("swal_yes_update");
    this.popUpReject = this.translate.instant("swal_cancel");
    //console.log(prov_perm);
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
        let permiso_acceso = prov_perm.acceso_permitido ? false : true;
        this.userModule.user_modulo_terceros_proveedores_acceso(this.empToken, this.userToken, permiso_acceso).subscribe({
          next: (response) => {
            const translate_response = this.translate.instant(response.message);

            if (response.status === "success") {
              this.primeAlerts.add({ severity: 'success', summary: 'SOS-México informa:', detail: translate_response});

              prov_perm.acceso_permitido = permiso_acceso;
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

  userTercerosProveedoresPermCrear(prov_perm: any,event: Event) {
    this.popUpAccept = this.translate.instant("swal_yes_update");
    this.popUpReject = this.translate.instant("swal_cancel");
    //console.log(prov_perm);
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
        let permiso_crear = prov_perm.bool_perm_crear ? false : true;
        this.userModule.user_modulo_terceros_proveedores_crear(this.empToken, this.userToken, permiso_crear).subscribe({
          next: (response) => {
            const translate_response = this.translate.instant(response.message);

            if (response.status === "success") {
              this.primeAlerts.add({ severity: 'success', summary: 'SOS-México informa:', detail: translate_response});

              prov_perm.bool_perm_crear = permiso_crear;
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

  userTercerosProveedoresPermEditar(prov_perm: any,event: Event) {
    this.popUpAccept = this.translate.instant("swal_yes_update");
    this.popUpReject = this.translate.instant("swal_cancel");
    //console.log(prov_perm);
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
        let permiso_editar = prov_perm.bool_perm_editar ? false : true;
        this.userModule.user_modulo_terceros_proveedores_editar(this.empToken, this.userToken, permiso_editar).subscribe({
          next: (response) => {
            const translate_response = this.translate.instant(response.message);

            if (response.status === "success") {
              this.primeAlerts.add({ severity: 'success', summary: 'SOS-México informa:', detail: translate_response});

              prov_perm.bool_perm_editar = permiso_editar;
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

  userTercerosProveedoresPermConsultar(prov_perm: any,event: Event) {
    this.popUpAccept = this.translate.instant("swal_yes_update");
    this.popUpReject = this.translate.instant("swal_cancel");
    //console.log(prov_perm);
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
        let permiso_consulta = prov_perm.bool_perm_consulta ? false : true;
        this.userModule.user_modulo_terceros_proveedores_consultar(this.empToken, this.userToken, permiso_consulta).subscribe({
          next: (response) => {
            const translate_response = this.translate.instant(response.message);

            if (response.status === "success") {
              this.primeAlerts.add({ severity: 'success', summary: 'SOS-México informa:', detail: translate_response});

              prov_perm.bool_perm_consulta = permiso_consulta;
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

  userTercerosProveedoresPermCancelar(prov_perm: any,event: Event) {
    this.popUpAccept = this.translate.instant("swal_yes_update");
    this.popUpReject = this.translate.instant("swal_cancel");
    //console.log(prov_perm);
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
        let permiso_cancelar = prov_perm.bool_perm_cancelar ? false : true;
        this.userModule.user_modulo_terceros_proveedores_cancelar(this.empToken, this.userToken, permiso_cancelar).subscribe({
          next: (response) => {
            const translate_response = this.translate.instant(response.message);

            if (response.status === "success") {
              this.primeAlerts.add({ severity: 'success', summary: 'SOS-México informa:', detail: translate_response});

              prov_perm.bool_perm_cancelar = permiso_cancelar;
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

  userTercerosProveedoresPermEliminar(prov_perm: any,event: Event) {
    this.popUpAccept = this.translate.instant("swal_yes_update");
    this.popUpReject = this.translate.instant("swal_cancel");
    //console.log(prov_perm);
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
        let permiso_eliminar = prov_perm.bool_perm_elimina ? false : true;
        this.userModule.user_modulo_terceros_proveedores_eliminar(this.empToken, this.userToken, permiso_eliminar).subscribe({
          next: (response) => {
            const translate_response = this.translate.instant(response.message);

            if (response.status === "success") {
              this.primeAlerts.add({ severity: 'success', summary: 'SOS-México informa:', detail: translate_response});

              prov_perm.bool_perm_elimina = permiso_eliminar;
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

  userTercerosProveedoresPermVerDocs(prov_perm: any,event: Event) {
    this.popUpAccept = this.translate.instant("swal_yes_update");
    this.popUpReject = this.translate.instant("swal_cancel");
    //console.log(prov_perm);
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
        let permiso_ver_docs = prov_perm.bool_perm_ver_docs ? false : true;
        this.userModule.user_modulo_terceros_proveedores_ver_docs(this.empToken, this.userToken, permiso_ver_docs).subscribe({
          next: (response) => {
            const translate_response = this.translate.instant(response.message);

            if (response.status === "success") {
              this.primeAlerts.add({ severity: 'success', summary: 'SOS-México informa:', detail: translate_response});

              prov_perm.bool_perm_ver_docs = permiso_ver_docs;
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

  //TercerosEmpleados
  userTercerosEmpleadosValidaAllPerms(trab: any):Boolean {
    return trab.bool_acceso &&
    trab.bool_perm_crear &&
    trab.bool_perm_editar &&
    trab.bool_perm_consulta &&
    trab.bool_perm_cancelar &&
    trab.bool_perm_elimina &&
    trab.bool_perm_ver_docs;
  }

  userTercerosEmpleadosPermAll(trab: any,event: Event) {
    this.popUpAccept = this.translate.instant("swal_yes_update");
    this.popUpReject = this.translate.instant("swal_cancel");
    //console.log(trab);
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
        this.userModule.user_modulo_terceros_empleados_todos(this.empToken, this.userToken).subscribe({
          next: (response) => {
            const translate_response = this.translate.instant(response.message);

            if (response.status === "success") {
              this.primeAlerts.add({ severity: 'success', summary: 'SOS-México informa:', detail: translate_response});

              trab.bool_acceso = true;
              trab.bool_perm_crear = true;
              trab.bool_perm_editar = true;
              trab.bool_perm_consulta = true;
              trab.bool_perm_cancelar = true;
              trab.bool_perm_elimina = true;
              trab.bool_perm_ver_docs = true;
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

  userTercerosEmpleadosAcceso(trab_perm: any,event: Event) {
    this.popUpAccept = this.translate.instant("swal_yes_update");
    this.popUpReject = this.translate.instant("swal_cancel");
    //console.log(trab_perm);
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
        let permiso_acceso = trab_perm.acceso_permitido ? false : true;
        this.userModule.user_modulo_terceros_empleados_acceso(this.empToken, this.userToken, permiso_acceso).subscribe({
          next: (response) => {
            const translate_response = this.translate.instant(response.message);

            if (response.status === "success") {
              this.primeAlerts.add({ severity: 'success', summary: 'SOS-México informa:', detail: translate_response});

              trab_perm.acceso_permitido = permiso_acceso;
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

  userTercerosEmpleadosPermCrear(trab_perm: any,event: Event) {
    this.popUpAccept = this.translate.instant("swal_yes_update");
    this.popUpReject = this.translate.instant("swal_cancel");
    //console.log(trab_perm);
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
        let permiso_crear = trab_perm.bool_perm_crear ? false : true;
        this.userModule.user_modulo_terceros_empleados_crear(this.empToken, this.userToken, permiso_crear).subscribe({
          next: (response) => {
            const translate_response = this.translate.instant(response.message);

            if (response.status === "success") {
              this.primeAlerts.add({ severity: 'success', summary: 'SOS-México informa:', detail: translate_response});

              trab_perm.bool_perm_crear = permiso_crear;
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

  userTercerosEmpleadosPermEditar(trab_perm: any,event: Event) {
    this.popUpAccept = this.translate.instant("swal_yes_update");
    this.popUpReject = this.translate.instant("swal_cancel");
    //console.log(trab_perm);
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
        let permiso_editar = trab_perm.bool_perm_editar ? false : true;
        this.userModule.user_modulo_terceros_empleados_editar(this.empToken, this.userToken, permiso_editar).subscribe({
          next: (response) => {
            const translate_response = this.translate.instant(response.message);

            if (response.status === "success") {
              this.primeAlerts.add({ severity: 'success', summary: 'SOS-México informa:', detail: translate_response});

              trab_perm.bool_perm_editar = permiso_editar;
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

  userTercerosEmpleadosPermConsultar(trab_perm: any,event: Event) {
    this.popUpAccept = this.translate.instant("swal_yes_update");
    this.popUpReject = this.translate.instant("swal_cancel");
    //console.log(trab_perm);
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
        let permiso_consulta = trab_perm.bool_perm_consulta ? false : true;
        this.userModule.user_modulo_terceros_empleados_consultar(this.empToken, this.userToken, permiso_consulta).subscribe({
          next: (response) => {
            const translate_response = this.translate.instant(response.message);

            if (response.status === "success") {
              this.primeAlerts.add({ severity: 'success', summary: 'SOS-México informa:', detail: translate_response});

              trab_perm.bool_perm_consulta = permiso_consulta;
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

  userTercerosEmpleadosPermCancelar(trab_perm: any,event: Event) {
    this.popUpAccept = this.translate.instant("swal_yes_update");
    this.popUpReject = this.translate.instant("swal_cancel");
    //console.log(trab_perm);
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
        let permiso_cancelar = trab_perm.bool_perm_cancelar ? false : true;
        this.userModule.user_modulo_terceros_empleados_cancelar(this.empToken, this.userToken, permiso_cancelar).subscribe({
          next: (response) => {
            const translate_response = this.translate.instant(response.message);

            if (response.status === "success") {
              this.primeAlerts.add({ severity: 'success', summary: 'SOS-México informa:', detail: translate_response});

              trab_perm.bool_perm_cancelar = permiso_cancelar;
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

  userTercerosEmpleadosPermEliminar(trab_perm: any,event: Event) {
    this.popUpAccept = this.translate.instant("swal_yes_update");
    this.popUpReject = this.translate.instant("swal_cancel");
    //console.log(trab_perm);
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
        let permiso_eliminar = trab_perm.bool_perm_elimina ? false : true;
        this.userModule.user_modulo_terceros_empleados_eliminar(this.empToken, this.userToken, permiso_eliminar).subscribe({
          next: (response) => {
            const translate_response = this.translate.instant(response.message);

            if (response.status === "success") {
              this.primeAlerts.add({ severity: 'success', summary: 'SOS-México informa:', detail: translate_response});

              trab_perm.bool_perm_elimina = permiso_eliminar;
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

  userTercerosEmpleadosPermVerDocs(trab_perm: any,event: Event) {
    this.popUpAccept = this.translate.instant("swal_yes_update");
    this.popUpReject = this.translate.instant("swal_cancel");
    //console.log(trab_perm);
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
        let permiso_ver_docs = trab_perm.bool_perm_ver_docs ? false : true;
        this.userModule.user_modulo_terceros_empleados_ver_docs(this.empToken, this.userToken, permiso_ver_docs).subscribe({
          next: (response) => {
            const translate_response = this.translate.instant(response.message);

            if (response.status === "success") {
              this.primeAlerts.add({ severity: 'success', summary: 'SOS-México informa:', detail: translate_response});

              trab_perm.bool_perm_ver_docs = permiso_ver_docs;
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
