import { Component, OnInit } from '@angular/core';
import { TranslateService } from '@ngx-translate/core';
import { sessionSupportModelo } from '../../soporte_models/sessionSupportModelo';
import { ValidationService } from '../../soporte_services/validation-service';
import { SecurityArkManager } from '../../soporte_services/sesiones/security-ark-manager';

import Swal from 'sweetalert2';
import { Router } from '@angular/router';
import { CookieService } from 'ngx-cookie-service';
//import { NotificacionesService } from '../../servicios/notificaciones.service';
//import emailjs from '@emailjs/browser';
//import { passwordsAngularModelo } from '../../modelos/passwordsAngularModelo';
declare var zxcvbn: any;
import '../../../assets/js/zxcvbn.js';
import { NotificationsService } from '../../soporte_services/notifications-service.js';
import { MessageService } from 'primeng/api';
//import { ComunicacionInternaService } from '../../servicios/comunicacion-interna.service';
//import { BehaviorSubject } from 'rxjs';

@Component({
  selector: 'app-pruebacomponent',
  standalone:false,
  templateUrl: './iniciar_sesion_component.html',
  styleUrls:[
    './iniciar_sesion_component.css',
    '../../../css_soporte/input_group.css',
    '../../../css_soporte/buttons.css',
    '../../../css_soporte/login.css'
  ] 
})
export class IniciarSesionComponent {
  public credenciales: sessionSupportModelo;
  public visor_pass_active: boolean = false;
    public porcentaje_barra: number = 0;

  constructor(
    private ark_security:SecurityArkManager,
    private validacion_serv:ValidationService,
    private mensajes: NotificationsService,
    private primeAlerts: MessageService,
    private routerr: Router,
    private translate: TranslateService
  ) {
    this.credenciales = new sessionSupportModelo("", "", "");
    //this.contras = new passwordsAngularModelo('', '', '');
  }

  ngOnInit(): void {
    this.getTokenDeviceFire();
  }

  getTokenDeviceFire() {
    this.mensajes.tokenSalida$.subscribe(data => {
      this.credenciales.support_token_device = data;
    });
    (window as any).receiveFCMToken = (token: string) => {
      //console.log('Token recibido desde Android:', token);
      this.credenciales.support_token_device = token;
    }
  }

  loginValidaCredentialCode(event: any) {
    const validacion = event.value != "" && this.validacion_serv.filtroCredencialesCodAccess(event.value);
    this.credenciales.support_code_access = validacion ? this.ark_security.creadentialEncryptCode(event.value) : '';
    validacion ? this.validacion_serv.input_valido(event) : this.validacion_serv.input_invalido(event);
  }

  viewPassword(input: any) {
    var password_input: any = document.getElementById(input);
    if (password_input.type == "password") {
      password_input.type = "text";
    } else {
      password_input.type = "password";
    }
  }

  loginValidaCredentialPassword(event: any) {
    this.visor_pass_active = true;
    const validacion = event.value != '' && this.validacion_serv.filtroCredencialesPassword(event.value) && event.value.length >= 8;
    this.credenciales.support_password = validacion ? this.ark_security.creadentialEncryptPass(event.value) : "";
    validacion ? this.validacion_serv.input_valido(event) : this.validacion_serv.input_invalido(event);
    if (event.value == '') {
      this.visor_pass_active = false;
    }
  }

  get enableSendLoginData():Boolean{
    return this.credenciales.support_code_access != '' && this.credenciales.support_password != '';
  }

  async soporteLogin(form: { reset: () => void; }): Promise<void> {
    $("#progress_login").removeClass("noneView");
    this.porcentaje_barra = 0;

    this.ark_security.acceso_soporte_user_credencials(this.credenciales).subscribe({
      next:(response) => {
        if (response.status == 'success') {
          this.procesarSesionExitosa(response, form);
        } else {
          this.manejarErrorLogin(response.message || 'Error al iniciar sesión');
        }
      },
      error:(err) => {
        $("#progress_login").addClass("noneView");
        //console.log('Error login:', err);
        this.manejarErrorLogin(err || 'Error al iniciar sesión');
      }
    });
  }

  private procesarSesionExitosa(response: any, form: { reset: () => void; }){
    //this.currentUserSubject.next(response.dataUsers);
    const userData = response.userData;
    const token = response.large_token_access;
    localStorage.setItem('user_code', token);
    localStorage.setItem('system_lenguaje', response.lenguaje);
    localStorage.setItem('user_info', JSON.stringify(userData));
    localStorage.setItem('last_actividad', "" + Math.floor(Date.now() / 1000));
    localStorage.setItem('session_active', 'true');
    sessionStorage.setItem('inside_session_code', token);
    this.ark_security.time_activity_count();
    
    var intervalo = setInterval(() => {
      this.porcentaje_barra += 2;
      $("#progress_login").css("width", this.porcentaje_barra + '%');
      $("#progress_login").attr("aria-valuenow", this.porcentaje_barra);
      if (this.porcentaje_barra >= 100) {
        clearInterval(intervalo);
        setTimeout(() => {
          $("#progress_login").addClass("noneView");
          form.reset();
          this.primeAlerts.add({ severity: 'success', summary: 'SOS-México informa:', detail: "Bienvenido" });
          this.routerr.navigate([response.modulo_destino]);
        },500);
      }
    }, 30);
  } 

  private manejarErrorLogin(mensaje: string) {
    $("#progress_login").addClass("noneView");
    const translate_response = this.translate.instant(mensaje);
    this.primeAlerts.add({ severity: 'error', summary: 'SOS-México informa:', detail: translate_response });
  }
}
