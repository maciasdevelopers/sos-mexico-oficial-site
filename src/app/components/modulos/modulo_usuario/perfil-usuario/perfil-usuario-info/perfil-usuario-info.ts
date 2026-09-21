import { Component, OnInit } from '@angular/core';
import { UsuariosService } from '../../../../../servicios/soporte/usuarios/serv_user.service';
import { TranslateService } from '@ngx-translate/core';
import { ValidatorServService } from '../../../../../servicios/validator-serv.service';
import { ConfirmationService, MessageService } from 'primeng/api';

@Component({
  selector: 'app-perfil-usuario-info',
  standalone: false,
  templateUrl: './perfil-usuario-info.html',
  styleUrls: [
    '../../../../../styles/navegador.css',
    '../../../../../styles/landing.css',
    '../../../../../styles/input_group.css',
    '../../../../../styles/login.css',
    '../../../../../styles/images.css',
    '../../../../../styles/explain.css',
    '../../../../../styles/buttons.css',
    '../../../../../styles/loading.css',
    '../../../../../styles/collection.css',
    '../../../../../styles/collapsible.css',
    '../../../../../styles/passValidate.css',
    '../../../../../styles/parallax.css',
    '../../../../../styles/modals.css',
    './perfil-usuario-info.css',
  ],
  providers: [ConfirmationService]
})

export class PerfilUsuarioInfo implements OnInit{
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
          console.log(this.datos_usuario);
        }
      }, error => {console.log(error)}
    );
  }
}
