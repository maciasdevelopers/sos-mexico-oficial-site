import { Component } from '@angular/core';
import { TranslateService } from '@ngx-translate/core';

@Component({
  selector: 'app-pruebacomponent',
  standalone:false,
  templateUrl: './iniciar_sesion_component.html',
  styleUrls:[
    './iniciar_sesion_component.css',
    '../../../css_soporte/input_group.css',
    '../../../css_soporte/login.css'
  ] 
})
export class IniciarSesionComponent {

  constructor(
    private translate: TranslateService
  ) {
    //this.usuario = new sessionModelo("", "", "", "");
    //this.contras = new passwordsAngularModelo('', '', '');
  }

}
