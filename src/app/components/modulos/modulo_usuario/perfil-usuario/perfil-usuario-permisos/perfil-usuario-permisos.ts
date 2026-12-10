import { Component, OnInit } from '@angular/core';
import { ValidatorServService } from '../../../../../servicios/validator-serv.service';
import { TranslateService } from '@ngx-translate/core';
import { ConfirmationService, MessageService } from 'primeng/api';
import { UsuariosService } from '../../../../../servicios/soporte/usuarios/serv_user.service';

@Component({
  selector: 'app-perfil-usuario-permisos',
  standalone: false,
  templateUrl: './perfil-usuario-permisos.html',
  styleUrls: [
    '../../../../../styles/navegador.css',
    '../../../../../styles/landing.css',
    '../../../../../styles/input_group.css',
    '../../../../../styles/login.css',
    '../../../../../styles/images.css',
    '../../../../../styles/field_header.css',
    '../../../../../styles/buttons.css',
    '../../../../../styles/loading.css',
    '../../../../../styles/collection.css',
    '../../../../../styles/collapsible.css',
    '../../../../../styles/passValidate.css',
    '../../../../../styles/switches.css',
    '../../../../../styles/parallax.css',
    '../../../../../styles/modals.css',
    './perfil-usuario-permisos.css'
  ],
  providers: [ConfirmationService]
})
export class PerfilUsuarioPermisos implements OnInit{
  perm_modulos: any = [];
  perm_gerencia: any = [];
  perm_ingresos: any = [];
  perm_egresos: any = [];
  perm_inventarios: any = [];
  perm_produ_process: any = [];
  perm_finanzas: any = [];
  perm_valor_humano: any = [];
  perm_contabilidad: any = [];
  perm_tec_info: any = [];

  public popUpAccept: string = "";
  public popUpReject: string = "";

  constructor(
    private validator: ValidatorServService,
    private translate: TranslateService,
    private primeAlerts: MessageService,
    private confirmationService: ConfirmationService,
    private user_serv: UsuariosService
  ) {
  }

  ngOnInit(): void {
    this.info_usuario();  
  }

  info_usuario(){
    this.user_serv.user_permisos_por_empresa_logueada().subscribe(
      response => {
        if (response.status == 'success') {
          //console.log(response.permisos_user);
          response.permisos_user.forEach((perm:any) => {            
            this.perm_modulos = perm.listModulos;
            this.perm_gerencia = perm.conf_gerencia;
            this.perm_ingresos = perm.conf_ingresos;
            this.perm_egresos = perm.conf_egresos;
            this.perm_inventarios = perm.conf_inventarios;
            this.perm_produ_process = perm.conf_produ_process;
            this.perm_finanzas = perm.conf_finanzas;
            this.perm_valor_humano = perm.conf_valor_humano;
            this.perm_contabilidad = perm.conf_contabilidad;
            this.perm_tec_info = perm.conf_tec_info;
          });
        }
      }, error => {
        console.log(error)
      }
    );
  }

  userSolicitaPermModules(modulo: string,permiso: string,event: Event) {
    this.popUpAccept = this.translate.instant("swal_yes_update");
    this.popUpReject = this.translate.instant("swal_cancel");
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
        this.user_serv.user_modulo_solicita_permiso(modulo,permiso).subscribe({
          next: (response) => {
            const translate_response = this.translate.instant(response.message);

            if (response.status === "success") {
              this.primeAlerts.add({ severity: 'success', summary: 'SOS-México informa:', detail: translate_response});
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
