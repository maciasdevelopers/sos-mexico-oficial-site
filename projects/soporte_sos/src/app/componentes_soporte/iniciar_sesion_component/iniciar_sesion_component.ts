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

  validateCodAccesoLogin(event: any) {
    const validacion = event.value != "" && ((this.validator.filtroCodAccess(event.value) && 7 < event.value.length && event.value.length < 10) || (this.validator.filtroCorreo(event.value)));
    this.usuario.codigo_acceso = validacion ? this.encryptor.santoEncryptCode(event.value) : '';
    validacion ? this.validator.correctoInputRow(event) : this.validator.errorInputRow(event);
  }

}
