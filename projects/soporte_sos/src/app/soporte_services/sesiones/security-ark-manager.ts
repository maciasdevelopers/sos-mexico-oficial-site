import { Injectable } from '@angular/core';
//import { sessionModelo } from '../modelos/sessionModelo';
import { catchError, Observable, throwError } from 'rxjs';
import { HttpClient, HttpHeaders } from '@angular/common/http';
import { Idle, NotIdle } from 'idlejs';
import Swal from "sweetalert2";
import { TranslateService } from '@ngx-translate/core';
import { Router } from '@angular/router';
import { sessionSupportModelo } from '../../soporte_models/sessionSupportModelo';
import * as CryptoJS from 'crypto-js';
import { environment } from '../../../environments/environment';

@Injectable({
  providedIn: 'root'
})
export class SecurityArkManager {
  public user_activo:any;
  public user_inactivo:any;
  private relojJuicio: any;
  public parsed: any;
  public identif: any;
  public token: any;
  private apiUrl = environment.apiUrl;

  constructor(
    private http: HttpClient,
    //private encryptor:ServEncryptService,
    private translate:TranslateService,
    //private sessionContext:SessionContextService,
    private routerr:Router,
  ){}

  //cifrado
  creadentialEncryptCode(codigo:any){
    var md5 = CryptoJS.MD5(codigo).toString();
    var sha256 = CryptoJS.SHA256(md5).toString();
    var cifradoOf = CryptoJS.SHA512(sha256).toString();
    return cifradoOf;
  }

  creadentialEncryptPass(password:any){
    //var cifradoOf = CryptoJS.SHA512(CryptoJS.MD5(CryptoJS.SHA256(password))).toString();
    var md5 = CryptoJS.MD5(password).toString();
    var sha256 = CryptoJS.SHA256(md5).toString();
    var cifradoOf = CryptoJS.SHA512(sha256).toString();
    //console.log(cifradoOf);
    return cifradoOf;
  }

  //login
  acceso_soporte_user_credencials(session: sessionSupportModelo) :Observable<any>{
    let credenciales = {
      "support_code_access":session.support_code_access,
      "support_password":session.support_password,
      "support_token_device":session.support_token_device
    };
    //console.log(credenciales);
      
    let headers = new HttpHeaders().set('Content-Type','application/json');
    return this.http.post(`${this.apiUrl}support-sign-in`,credenciales, {headers: headers,withCredentials: true})
    .pipe(catchError(this.handlerError));
  }

  time_activity_count():void{
    this.parar_actividad_vigilancia();
    //console.log('inactivo');
    this.user_activo = new NotIdle()
      .whenInteractive()
      .within(5, 1000)
      .do(() => this.registra_actividad())
      .start();

    this.user_inactivo = new Idle()
      .whenNotInteractive()
      .within(3)
      .do(() => this.inactividad_alerta())
      .start();
  }

  parar_actividad_vigilancia():void{
    this.user_activo?.stop();
    this.user_inactivo?.stop();
    clearInterval(this.relojJuicio);
  }

  registra_actividad():void{
    localStorage.setItem('last_actividad',""+Math.floor(new Date().getTime()/1000.0));
    if (this.user_inactivo) {
      this.user_inactivo.stop();
      this.user_inactivo.restart();
    }
  }

  inactividad_alerta():void{
    //console.log('inactivo');
    if (localStorage.getItem('user_code')) {
      this.parar_actividad_vigilancia();
      let segundosRestantes = 60;
      Swal.fire({
        title: this.translate.instant("swal_attenc"),
        html: `Por su seguridad su sesión se cerrará en <b id="timer-b" style="font-size: 20px;">${segundosRestantes}</b> segundos.`,
        timer: 60000,
        timerProgressBar: true,
        icon: 'warning',
        confirmButtonColor: '#388E3C',
        confirmButtonText: this.translate.instant("swal_cancel"),
        showCancelButton: true,
        cancelButtonColor: '#D32F2F',
        cancelButtonText: this.translate.instant("swal_yes_logout"),
        didOpen: () => {
          const b_tag = Swal.getHtmlContainer()?.querySelector('#timer-b');
          this.relojJuicio = setInterval(() => {
            segundosRestantes--;
            if (b_tag) b_tag.textContent = `${segundosRestantes}`;
          }, 1000);
        },
        willClose: () => clearInterval(this.relojJuicio)
      }).then((result) => {
        if (result.isConfirmed) {
          this.time_activity_count();
        } else {
          this.apocalipsisSesion();
        }
      }); 
    }
  }

  apocalipsisSesion(){
    this.parar_actividad_vigilancia();
    localStorage.clear();
    sessionStorage.clear();
    //this.sessionContext.clear();
    this.translate.use('es');
    this.routerr.navigate(['./']);
  }
  
  getIdentifUsuario(){
    this.parsed = localStorage.getItem('user_info');
    let identify = JSON.parse(this.parsed);
    this.identif = identify && identify != 'undefined' ? identify : null;
    return this.identif;
  }

  getTokenStorage(){
    let token = sessionStorage.getItem('inside_session_code');
    this.token = token && token != 'undefined' ? token : null;
    return this.token;
  }

  //logout
  support_logout() :Observable<any>{
    const url_completa = `${this.apiUrl}support-logout`;
    return this.http.post(url_completa, {}, {withCredentials: true})
    .pipe(catchError(this.handlerError));
  }

  handlerError(error: { error: { message: string; }; status: any; message: any; }){
		let errorMessage = 'Ocurrió un error inesperado. Intente más tarde.';
		if(error.error instanceof ErrorEvent){
			errorMessage = `Error: ${error.error.message}`;
		} else {
      errorMessage = error.error.message;
		}
		return throwError(errorMessage);
	}
}
