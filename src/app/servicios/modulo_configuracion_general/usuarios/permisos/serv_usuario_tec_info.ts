import { Inject, Injectable, PLATFORM_ID } from '@angular/core';
import { HttpClient, HttpHeaders } from '@angular/common/http';
import { Observable,throwError } from 'rxjs';
import { catchError } from 'rxjs/operators';
import { Usuarios } from '../../../../modelos/Usuarios';
import { global } from '../../../shared/configuracion/global_ssic';
import Swal from "sweetalert2";
import { TranslateService } from '@ngx-translate/core';
import { Router,ActivatedRoute } from '@angular/router';
import { Idle, NotIdle } from 'idlejs';
import { isPlatformBrowser } from '@angular/common';
import { SessionContextService } from '../../../shared/security/session-context';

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
    let data = {"usuario_empresa":usuario_empresa,"usuario_user":usuario_user,"acceso":acceso};
    return this.httpcliente.post(this.url+'user_permisos_teci_info_acceso',data)
    .pipe(catchError(this.handlerError));
  }

  user_permisos_teci_info_jerarquia(usuario_empresa:any,usuario_user:any,jerarquia:any): Observable<any>{
    let data = {"usuario_empresa":usuario_empresa,"usuario_user":usuario_user,"jerarquia":jerarquia};
    return this.httpcliente.post(this.url+'user_permisos_teci_info_jerarquia',data)
    .pipe(catchError(this.handlerError));
  }

  user_permisos_teci_info_crear(usuario_empresa:any,usuario_user:any,perm_crear:any): Observable<any>{
    let data = {"usuario_empresa":usuario_empresa,"usuario_user":usuario_user,"perm_crear":perm_crear};
    return this.httpcliente.post(this.url+'user_permisos_teci_info_crear',data)
    .pipe(catchError(this.handlerError));
  }

  user_permisos_teci_info_editar(usuario_empresa:any,usuario_user:any,perm_editar:any): Observable<any>{
    let data = {"usuario_empresa":usuario_empresa,"usuario_user":usuario_user,"perm_editar":perm_editar};
    return this.httpcliente.post(this.url+'user_permisos_teci_info_editar',data)
    .pipe(catchError(this.handlerError));
  }

  user_permisos_teci_info_consultar(usuario_empresa:any,usuario_user:any,perm_consulta:any): Observable<any>{
    let data = {"usuario_empresa":usuario_empresa,"usuario_user":usuario_user,"perm_consulta":perm_consulta};
    return this.httpcliente.post(this.url+'user_permisos_teci_info_consultar',data)
    .pipe(catchError(this.handlerError));
  }

  user_permisos_teci_info_cancelar(usuario_empresa:any,usuario_user:any,perm_cancelar:any): Observable<any>{
    let data = {"usuario_empresa":usuario_empresa,"usuario_user":usuario_user,"perm_cancelar":perm_cancelar};
    return this.httpcliente.post(this.url+'user_permisos_teci_info_cancelar',data)
    .pipe(catchError(this.handlerError));
  }

  user_permisos_teci_info_eliminar(usuario_empresa:any,usuario_user:any,perm_eliminar:any): Observable<any>{
    let data = {"usuario_empresa":usuario_empresa,"usuario_user":usuario_user,"perm_eliminar":perm_eliminar};
    return this.httpcliente.post(this.url+'user_permisos_teci_info_eliminar',data)
    .pipe(catchError(this.handlerError));
  }

  user_permisos_teci_info_ver_docs(usuario_empresa:any,usuario_user:any,perm_ver_docs:any): Observable<any>{
    let data = {"usuario_empresa":usuario_empresa,"usuario_user":usuario_user,"perm_ver_docs":perm_ver_docs};
    return this.httpcliente.post(this.url+'user_permisos_teci_info_ver_docs',data)
    .pipe(catchError(this.handlerError));
  }

  user_permisos_teci_info_apps_complementarias(usuario_empresa:any,usuario_user:any,perm_apps:any): Observable<any>{
    let data = {"usuario_empresa":usuario_empresa,"usuario_user":usuario_user,"perm_apps":perm_apps};
    return this.httpcliente.post(this.url+'user_permisos_teci_info_apps_complementarias',data)
    .pipe(catchError(this.handlerError));
  }

  user_permisos_teci_info_soporte(usuario_empresa:any,usuario_user:any,perm_soporte:any): Observable<any>{
    let data = {"usuario_empresa":usuario_empresa,"usuario_user":usuario_user,"perm_soporte":perm_soporte};
    return this.httpcliente.post(this.url+'user_permisos_teci_info_soporte',data)
    .pipe(catchError(this.handlerError));
  }

  user_permisos_teci_info_comunicacion(usuario_empresa:any,usuario_user:any,perm_comunicacion:any): Observable<any>{
    let data = {"usuario_empresa":usuario_empresa,"usuario_user":usuario_user,"perm_comunicacion":perm_comunicacion};
    return this.httpcliente.post(this.url+'user_permisos_teci_info_comunicacion',data)
    .pipe(catchError(this.handlerError));
  }

  user_permisos_teci_info_publicaciones(usuario_empresa:any,usuario_user:any,perm_publicaciones:any): Observable<any>{
    let data = {"usuario_empresa":usuario_empresa,"usuario_user":usuario_user,"perm_publicaciones":perm_publicaciones};
    return this.httpcliente.post(this.url+'user_permisos_teci_info_publicaciones',data)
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
