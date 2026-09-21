import { Component, OnInit } from '@angular/core';
import { UsuariosService } from '../../../../../servicios/soporte/usuarios/serv_user.service';
import { TranslateService } from '@ngx-translate/core';
import { ValidatorServService } from '../../../../../servicios/validator-serv.service';
import { ConfirmationService, MessageService } from 'primeng/api';
import { response } from 'express';
import { error } from 'console';

@Component({
  selector: 'app-perfil-usuario-info',
  standalone: false,
  templateUrl: './perfil-usuario-info.html',
  styleUrl: './perfil-usuario-info.css'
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
