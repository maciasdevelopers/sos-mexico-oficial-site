import { Component, OnInit } from '@angular/core';
import { ConfirmationService, MenuItem, MessageService } from 'primeng/api';
import { ValidatorServService } from '../../../../../servicios/validator-serv.service';
import { TranslateService } from '@ngx-translate/core';
import { UsuariosService } from '../../../../../servicios/soporte/usuarios/serv_user.service';

@Component({
  selector: 'app-perfil-usuario',
  templateUrl: './perfil-usuario.component.html',
  standalone:false,
  styleUrls: [
    '../../../../../styles/navegador.css',
    '../../../../../styles/listas_ps.css',
    '../../../../../styles/dropdown.css',
    '../../../../../styles/tabs.css',
    '../../../../../styles/input_group.css',
    '../../../../../styles/file_input.css',
    '../../../../../styles/buttons.css',
    '../../../../../styles/modals.css',
    '../../../../../styles/cabecera.css',
    '../../../../../styles/cards.css',
    '../../../../../styles/clientes.css',
    '../../../../../styles/collapsible.css',
    '../../../../../styles/row.css',
    '../../../../../styles/field_header.css',
    '../../../../../styles/encabezados.css',
    '../../../../../styles/buscador.css',
    '../../../../../styles/radioButtons.css',
    '../../../../../styles/paginador.css',
    '../../../../../styles/loading.css',
    '../../../../../styles/listas_ps.css',
    '../../../../../styles/landing.css',
    '../../../../../styles/colores.css',
    '../../../../../styles/switches.css',
    '../../../../../styles/telefonos.css',
    './perfil-usuario.component.css',
  ],
  providers: [ConfirmationService]
})
export class PerfilUsuarioComponent implements OnInit {
  public seccion_profile_usuario:string = "informacion_general_user";
  datos_usuario:any = [];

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
    this.user_serv.user_datos_generales().subscribe(
      response => {
        if (response.status == 'success') {
          this.datos_usuario = response.info_user; 
          //console.log(this.datos_usuario);
        }
      }, error => {
        console.log(error)
      }
    );
  }

  seleccionaSeccionPerfil(seccion_menu:string){
    this.seccion_profile_usuario = seccion_menu;
  }
}
