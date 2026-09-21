import { Component, OnInit } from '@angular/core';

@Component({
  selector: 'app-perfil-usuario-info',
  standalone: false,
  templateUrl: './perfil-usuario-info.html',
  styleUrl: './perfil-usuario-info.css'
})
export class PerfilUsuarioInfo implements OnInit{

  constructor(
    private validator: ValidatorServService,
    private encryptor: ServEncryptService,
    private sentinela: SentinelArkManager,
    //private routerr: Router,
    private translate: TranslateService,
    private primeAlerts: MessageService,
    private confirmationService: ConfirmationService,
    //private relInterna: ComunicacionInternaService,
    //private mensajes: NotificacionesService
  ) {
  }

  ngOnInit(): void {
    
  }
}
