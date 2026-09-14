import { Inject, Injectable, PLATFORM_ID } from '@angular/core';
import { HttpClient, HttpHeaders } from '@angular/common/http';
import { Observable,throwError } from 'rxjs';
import { catchError } from 'rxjs/operators';
import { Usuarios } from '../../../modelos/Usuarios';
import { global } from '../../global_ssic';
import Swal from "sweetalert2";
import { TranslateService } from '@ngx-translate/core';
import { Router,ActivatedRoute } from '@angular/router';
import { Idle, NotIdle } from 'idlejs';
import { isPlatformBrowser } from '@angular/common';
import { SessionContextService } from '../../session-context';

@Injectable({
  providedIn: 'root'
})
export class UserTecInfoService {
  public url: string;
  public identif: any;
  public token: any;
  public parsed: any;

  public escuchandoMouse:boolean = false;
  public saliendo:boolean = false;
  public checador:any;
  public tiempo_lgout:any;
  public progreso:any;
  public id_interval:any;

  public expanded:boolean = false;
  //public id_interval:any;
  public activo:any;
  public inactivo:any;

  options = {};

  httpOptions = {
    Headers: new HttpHeaders({
      'Content-Type': 'application/json'
    })
  }

  constructor(
    private httpcliente: HttpClient,
    private translate:TranslateService,
    private routerr:Router,
    private sessionContext: SessionContextService,
    @Inject(PLATFORM_ID) private platformId: Object) {
    this.url = global.urlApi;
  }

  user_permisos_teci_info_acceso(usuario_empresa:any,usuario_user:any,acceso:any): Observable<any>{
    let headers = new HttpHeaders().set('Content-Type','application/x-www-form-urlencoded');
    let json = JSON.stringify({"user_token":sessionStorage.getItem('inside_session_code'),"usuario_empresa":usuario_empresa,"usuario_user":usuario_user,"acceso":acceso});
    console.log(json);
    let parametros = 'json='+json;
    return this.httpcliente.post(this.url+'user_permisos_teci_info_acceso',parametros, {headers: headers}).pipe(catchError(this.handlerError));
  }

  user_permisos_teci_info_jerarquia(usuario_empresa:any,usuario_user:any,jerarquia:any): Observable<any>{
    let headers = new HttpHeaders().set('Content-Type','application/x-www-form-urlencoded');
    let json = JSON.stringify({"user_token":sessionStorage.getItem('inside_session_code'),"usuario_empresa":usuario_empresa,"usuario_user":usuario_user,"jerarquia":jerarquia});
    console.log(json);
    let parametros = 'json='+json;
    return this.httpcliente.post(this.url+'user_permisos_teci_info_jerarquia',parametros, {headers: headers}).pipe(catchError(this.handlerError));
  }

  user_permisos_teci_info_crear(usuario_empresa:any,usuario_user:any,perm_crear:any): Observable<any>{
    let headers = new HttpHeaders().set('Content-Type','application/x-www-form-urlencoded');
    let json = JSON.stringify({"user_token":sessionStorage.getItem('inside_session_code'),"usuario_empresa":usuario_empresa,"usuario_user":usuario_user,"perm_crear":perm_crear});
    console.log(json);
    let parametros = 'json='+json;
    return this.httpcliente.post(this.url+'user_permisos_teci_info_crear',parametros, {headers: headers}).pipe(catchError(this.handlerError));
  }

  user_permisos_teci_info_editar(usuario_empresa:any,usuario_user:any,perm_editar:any): Observable<any>{
    let headers = new HttpHeaders().set('Content-Type','application/x-www-form-urlencoded');
    let json = JSON.stringify({"user_token":sessionStorage.getItem('inside_session_code'),"usuario_empresa":usuario_empresa,"usuario_user":usuario_user,"perm_editar":perm_editar});
    console.log(json);
    let parametros = 'json='+json;
    return this.httpcliente.post(this.url+'user_permisos_teci_info_editar',parametros, {headers: headers}).pipe(catchError(this.handlerError));
  }

  user_permisos_teci_info_consultar(usuario_empresa:any,usuario_user:any,perm_consulta:any): Observable<any>{
    let headers = new HttpHeaders().set('Content-Type','application/x-www-form-urlencoded');
    let json = JSON.stringify({"user_token":sessionStorage.getItem('inside_session_code'),"usuario_empresa":usuario_empresa,"usuario_user":usuario_user,"perm_consulta":perm_consulta});
    console.log(json);
    let parametros = 'json='+json;
    return this.httpcliente.post(this.url+'user_permisos_teci_info_consultar',parametros, {headers: headers}).pipe(catchError(this.handlerError));
  }

  user_permisos_teci_info_cancelar(usuario_empresa:any,usuario_user:any,perm_elimina:any): Observable<any>{
    let headers = new HttpHeaders().set('Content-Type','application/x-www-form-urlencoded');
    let json = JSON.stringify({"user_token":sessionStorage.getItem('inside_session_code'),"usuario_empresa":usuario_empresa,"usuario_user":usuario_user,"perm_elimina":perm_elimina});
    console.log(json);
    let parametros = 'json='+json;
    return this.httpcliente.post(this.url+'user_permisos_teci_info_cancelar',parametros, {headers: headers}).pipe(catchError(this.handlerError));
  }

  user_permisos_teci_info_eliminar(usuario_empresa:any,usuario_user:any,perm_elimina:any): Observable<any>{
    let headers = new HttpHeaders().set('Content-Type','application/x-www-form-urlencoded');
    let json = JSON.stringify({"user_token":sessionStorage.getItem('inside_session_code'),"usuario_empresa":usuario_empresa,"usuario_user":usuario_user,"perm_elimina":perm_elimina});
    console.log(json);
    let parametros = 'json='+json;
    return this.httpcliente.post(this.url+'user_permisos_teci_info_eliminar',parametros, {headers: headers}).pipe(catchError(this.handlerError));
  }

  user_permisos_teci_info_ver_docs(usuario_empresa:any,usuario_user:any,perm_ver_docs:any): Observable<any>{
    let headers = new HttpHeaders().set('Content-Type','application/x-www-form-urlencoded');
    let json = JSON.stringify({"user_token":sessionStorage.getItem('inside_session_code'),"usuario_empresa":usuario_empresa,"usuario_user":usuario_user,"perm_ver_docs":perm_ver_docs});
    console.log(json);
    let parametros = 'json='+json;
    return this.httpcliente.post(this.url+'user_permisos_teci_info_ver_docs',parametros, {headers: headers}).pipe(catchError(this.handlerError));
  }

  user_permisos_teci_info_apps_complementarias(usuario_empresa:any,usuario_user:any,perm_apps:any): Observable<any>{
    let headers = new HttpHeaders().set('Content-Type','application/x-www-form-urlencoded');
    let json = JSON.stringify({"user_token":sessionStorage.getItem('inside_session_code'),"usuario_empresa":usuario_empresa,"usuario_user":usuario_user,"perm_apps":perm_apps});
    console.log(json);
    let parametros = 'json='+json;
    return this.httpcliente.post(this.url+'user_permisos_teci_info_apps_complementarias',parametros, {headers: headers}).pipe(catchError(this.handlerError));
  }

  user_permisos_teci_info_soporte(usuario_empresa:any,usuario_user:any,perm_soporte:any): Observable<any>{
    let headers = new HttpHeaders().set('Content-Type','application/x-www-form-urlencoded');
    let json = JSON.stringify({"user_token":sessionStorage.getItem('inside_session_code'),"usuario_empresa":usuario_empresa,"usuario_user":usuario_user,"perm_soporte":perm_soporte});
    console.log(json);
    let parametros = 'json='+json;
    return this.httpcliente.post(this.url+'user_permisos_teci_info_soporte',parametros, {headers: headers}).pipe(catchError(this.handlerError));
  }

  user_permisos_teci_info_comunicacion(usuario_empresa:any,usuario_user:any,perm_comunicacion:any): Observable<any>{
    let headers = new HttpHeaders().set('Content-Type','application/x-www-form-urlencoded');
    let json = JSON.stringify({"user_token":sessionStorage.getItem('inside_session_code'),"usuario_empresa":usuario_empresa,"usuario_user":usuario_user,"perm_comunicacion":perm_comunicacion});
    console.log(json);
    let parametros = 'json='+json;
    return this.httpcliente.post(this.url+'user_permisos_teci_info_comunicacion',parametros, {headers: headers}).pipe(catchError(this.handlerError));
  }

  user_permisos_teci_info_publicaciones(usuario_empresa:any,usuario_user:any,perm_publicaciones:any): Observable<any>{
    let headers = new HttpHeaders().set('Content-Type','application/x-www-form-urlencoded');
    let json = JSON.stringify({"user_token":sessionStorage.getItem('inside_session_code'),"usuario_empresa":usuario_empresa,"usuario_user":usuario_user,"perm_publicaciones":perm_publicaciones});
    console.log(json);
    let parametros = 'json='+json;
    return this.httpcliente.post(this.url+'user_permisos_teci_info_publicaciones',parametros, {headers: headers}).pipe(catchError(this.handlerError));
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
