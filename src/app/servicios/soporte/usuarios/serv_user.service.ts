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
export class UsuariosService {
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

  registrar_usuario_nuevo(
    user_nombre_completo:string,
    user_nickname:string,
    user_email:string,
    user_codigo_accseso:string,
    user_password:string,
    user_jerarquia:string,
    user_permiso_crear:boolean,
    user_permiso_editar:boolean,
    user_permiso_consultar:boolean,
    user_permiso_cancelar:boolean,
    user_permiso_eliminar:boolean,
    user_permiso_ver_documentos:boolean,
    user_empresas:any
  ): Observable<any>{
    let data = {
      "user_nombre_completo":user_nombre_completo,
      "user_nickname":user_nickname,
      "user_email":user_email,
      "user_codigo_accseso":user_codigo_accseso,
      "user_password":user_password,
      "user_jerarquia":user_jerarquia,
      "user_permiso_crear":user_permiso_crear,
      "user_permiso_editar":user_permiso_editar,
      "user_permiso_consultar":user_permiso_consultar,
      "user_permiso_cancelar":user_permiso_cancelar,
      "user_permiso_eliminar":user_permiso_eliminar,
      "user_permiso_ver_documentos":user_permiso_ver_documentos,
      "user_empresas":user_empresas
    };
    console.log(data);
    return this.httpcliente.post(this.url+'registrar_usuario_nuevo',data)
    .pipe(catchError(this.handlerError));
  }

  //usuarios
  usuarios_catalogo_general(): Observable<any>{
    return this.httpcliente.post(this.url+'catalogo_usuarios',null)
    .pipe(catchError(this.handlerError));
  }

  usuarios_catalogo_desglose(usuario_token:any): Observable<any>{
    let data = {"usuario_token":usuario_token};
    console.log(data);
    return this.httpcliente.post(this.url+'usuarios_desglose_completo',data)
    .pipe(catchError(this.handlerError));
  }

  //credenciales de acceso SOS
  generaPassCodeUser(access_code:any,password_code:any,usuario_token:any): Observable<any>{
    let data = {"access_code":access_code,"password_code":password_code,"usuario_token":usuario_token};
    return this.httpcliente.post(this.url+'genera_credenciales_acceso_usuario',data)
    .pipe(catchError(this.handlerError));
  }

  revocaPassCodeUser(usuario_token:any): Observable<any>{
    let data = {"usuario_token":usuario_token};
    return this.httpcliente.post(this.url+'revoca_credenciales_acceso_usuario',data)
    .pipe(catchError(this.handlerError));
  }

  devilJerarquiaPermisoIngr(token_personal:any): Observable<any>{
    let headers = new HttpHeaders().set('Content-Type','application/x-www-form-urlencoded');
    let json = JSON.stringify({"user_token":sessionStorage.getItem('inside_session_code'),"token_personal":token_personal});
    console.log(json);
    let parametros = 'json='+json;
    return this.httpcliente.post(this.url+'actualizapaternopersonal',parametros, {headers: headers}).pipe(
      catchError(this.handlerError)
    );
  }

  powerJerarquiaPermisoIngr(token_personal:any): Observable<any>{
    let headers = new HttpHeaders().set('Content-Type','application/x-www-form-urlencoded');
    let json = JSON.stringify({"user_token":sessionStorage.getItem('inside_session_code'),"token_personal":token_personal});
    console.log(json);
    let parametros = 'json='+json;
    return this.httpcliente.post(this.url+'actualizapaternopersonal',parametros, {headers: headers}).pipe(
      catchError(this.handlerError)
    );
  }

  user_acceso_modulo_ssic(usuario_empresa:any,usuario_user:any,acceso:any): Observable<any>{
    let headers = new HttpHeaders().set('Content-Type','application/x-www-form-urlencoded');
    let json = JSON.stringify({"user_token":sessionStorage.getItem('inside_session_code'),"usuario_empresa":usuario_empresa,"usuario_user":usuario_user,"acceso":acceso});
    console.log(json);
    let parametros = 'json='+json;
    return this.httpcliente.post(this.url+'user_acceso_modulo_ssic',parametros, {headers: headers}).pipe(catchError(this.handlerError));
  }

  user_acceso_modulo_descarga_xml(usuario_empresa:any,usuario_user:any,acceso:any): Observable<any>{
    let headers = new HttpHeaders().set('Content-Type','application/x-www-form-urlencoded');
    let json = JSON.stringify({"user_token":sessionStorage.getItem('inside_session_code'),"usuario_empresa":usuario_empresa,"usuario_user":usuario_user,"acceso":acceso});
    console.log(json);
    let parametros = 'json='+json;
    return this.httpcliente.post(this.url+'user_acceso_modulo_descarga_xml',parametros, {headers: headers}).pipe(catchError(this.handlerError));
  }

  user_acceso_modulo_logistica(usuario_empresa:any,usuario_user:any,acceso:any): Observable<any>{
    let headers = new HttpHeaders().set('Content-Type','application/x-www-form-urlencoded');
    let json = JSON.stringify({"user_token":sessionStorage.getItem('inside_session_code'),"usuario_empresa":usuario_empresa,"usuario_user":usuario_user,"acceso":acceso});
    console.log(json);
    let parametros = 'json='+json;
    return this.httpcliente.post(this.url+'user_acceso_modulo_logistica',parametros, {headers: headers}).pipe(catchError(this.handlerError));
  }

  user_acceso_modulo_compras(usuario_empresa:any,usuario_user:any,acceso:any): Observable<any>{
    let headers = new HttpHeaders().set('Content-Type','application/x-www-form-urlencoded');
    let json = JSON.stringify({"user_token":sessionStorage.getItem('inside_session_code'),"usuario_empresa":usuario_empresa,"usuario_user":usuario_user,"acceso":acceso});
    console.log(json);
    let parametros = 'json='+json;
    return this.httpcliente.post(this.url+'user_acceso_modulo_compras',parametros, {headers: headers}).pipe(catchError(this.handlerError));
  }

  user_acceso_modulo_proyectos(usuario_empresa:any,usuario_user:any,acceso:any): Observable<any>{
    let headers = new HttpHeaders().set('Content-Type','application/x-www-form-urlencoded');
    let json = JSON.stringify({"user_token":sessionStorage.getItem('inside_session_code'),"usuario_empresa":usuario_empresa,"usuario_user":usuario_user,"acceso":acceso});
    console.log(json);
    let parametros = 'json='+json;
    return this.httpcliente.post(this.url+'user_acceso_modulo_proyectos',parametros, {headers: headers}).pipe(catchError(this.handlerError));
  }

  user_acceso_modulo_terceros(usuario_empresa:any,usuario_user:any,acceso:any): Observable<any>{
    let headers = new HttpHeaders().set('Content-Type','application/x-www-form-urlencoded');
    let json = JSON.stringify({"user_token":sessionStorage.getItem('inside_session_code'),"usuario_empresa":usuario_empresa,"usuario_user":usuario_user,"acceso":acceso});
    console.log(json);
    let parametros = 'json='+json;
    return this.httpcliente.post(this.url+'user_acceso_modulo_terceros',parametros, {headers: headers}).pipe(catchError(this.handlerError));
  }

  user_acceso_modulo_terceros_associates(usuario_empresa:any,usuario_user:any,acceso:any): Observable<any>{
    let headers = new HttpHeaders().set('Content-Type','application/x-www-form-urlencoded');
    let json = JSON.stringify({"user_token":sessionStorage.getItem('inside_session_code'),"usuario_empresa":usuario_empresa,"usuario_user":usuario_user,"acceso":acceso});
    console.log(json);
    let parametros = 'json='+json;
    return this.httpcliente.post(this.url+'user_acceso_modulo_terceros_associates',parametros, {headers: headers}).pipe(catchError(this.handlerError));
  }

  user_acceso_modulo_terceros_clientes(usuario_empresa:any,usuario_user:any,acceso:any): Observable<any>{
    let headers = new HttpHeaders().set('Content-Type','application/x-www-form-urlencoded');
    let json = JSON.stringify({"user_token":sessionStorage.getItem('inside_session_code'),"usuario_empresa":usuario_empresa,"usuario_user":usuario_user,"acceso":acceso});
    console.log(json);
    let parametros = 'json='+json;
    return this.httpcliente.post(this.url+'user_acceso_modulo_terceros_clientes',parametros, {headers: headers}).pipe(catchError(this.handlerError));
  }

  user_acceso_modulo_terceros_proveedores(usuario_empresa:any,usuario_user:any,acceso:any): Observable<any>{
    let headers = new HttpHeaders().set('Content-Type','application/x-www-form-urlencoded');
    let json = JSON.stringify({"user_token":sessionStorage.getItem('inside_session_code'),"usuario_empresa":usuario_empresa,"usuario_user":usuario_user,"acceso":acceso});
    console.log(json);
    let parametros = 'json='+json;
    return this.httpcliente.post(this.url+'user_acceso_modulo_terceros_proveedores',parametros, {headers: headers}).pipe(catchError(this.handlerError));
  }

  user_acceso_modulo_terceros_empleados(usuario_empresa:any,usuario_user:any,acceso:any): Observable<any>{
    let headers = new HttpHeaders().set('Content-Type','application/x-www-form-urlencoded');
    let json = JSON.stringify({"user_token":sessionStorage.getItem('inside_session_code'),"usuario_empresa":usuario_empresa,"usuario_user":usuario_user,"acceso":acceso});
    console.log(json);
    let parametros = 'json='+json;
    return this.httpcliente.post(this.url+'user_acceso_modulo_terceros_empleados',parametros, {headers: headers}).pipe(catchError(this.handlerError));
  }

//permisos
  user_solicitar_permiso_jerarquia(usuario_empresa:any,usuario_user:any,modulo:any): Observable<any>{
    let headers = new HttpHeaders().set('Content-Type','application/x-www-form-urlencoded');
    let json = JSON.stringify({"user_token":sessionStorage.getItem('inside_session_code'),"usuario_empresa":usuario_empresa,"usuario_user":usuario_user,"modulo":modulo});
    console.log(json);
    let parametros = 'json='+json;
    return this.httpcliente.post(this.url+'user_solicitar_permiso_jerarquia',parametros, {headers: headers}).pipe(catchError(this.handlerError));
  }

  user_solicitar_permiso_crear(usuario_empresa:any,usuario_user:any,modulo:any): Observable<any>{
    let headers = new HttpHeaders().set('Content-Type','application/x-www-form-urlencoded');
    let json = JSON.stringify({"user_token":sessionStorage.getItem('inside_session_code'),"usuario_empresa":usuario_empresa,"usuario_user":usuario_user,"modulo":modulo});
    console.log(json);
    let parametros = 'json='+json;
    return this.httpcliente.post(this.url+'user_solicitar_permiso_crear',parametros, {headers: headers}).pipe(catchError(this.handlerError));
  }

  user_solicitar_permiso_editar(usuario_empresa:any,usuario_user:any,modulo:any): Observable<any>{
    let headers = new HttpHeaders().set('Content-Type','application/x-www-form-urlencoded');
    let json = JSON.stringify({"user_token":sessionStorage.getItem('inside_session_code'),"usuario_empresa":usuario_empresa,"usuario_user":usuario_user,"modulo":modulo});
    console.log(json);
    let parametros = 'json='+json;
    return this.httpcliente.post(this.url+'user_solicitar_permiso_editar',parametros, {headers: headers}).pipe(catchError(this.handlerError));
  }

  user_solicitar_permiso_consulta(usuario_empresa:any,usuario_user:any,modulo:any): Observable<any>{
    let headers = new HttpHeaders().set('Content-Type','application/x-www-form-urlencoded');
    let json = JSON.stringify({"user_token":sessionStorage.getItem('inside_session_code'),"usuario_empresa":usuario_empresa,"usuario_user":usuario_user,"modulo":modulo});
    console.log(json);
    let parametros = 'json='+json;
    return this.httpcliente.post(this.url+'user_solicitar_permiso_consulta',parametros, {headers: headers}).pipe(catchError(this.handlerError));
  }

  user_solicitar_permiso_eliminar(usuario_empresa:any,usuario_user:any,modulo:any): Observable<any>{
    let headers = new HttpHeaders().set('Content-Type','application/x-www-form-urlencoded');
    let json = JSON.stringify({"user_token":sessionStorage.getItem('inside_session_code'),"usuario_empresa":usuario_empresa,"usuario_user":usuario_user,"modulo":modulo});
    console.log(json);
    let parametros = 'json='+json;
    return this.httpcliente.post(this.url+'user_solicitar_permiso_eliminar',parametros, {headers: headers}).pipe(catchError(this.handlerError));
  }

  user_solicitar_permiso_ver_docs(usuario_empresa:any,usuario_user:any,modulo:any): Observable<any>{
    let headers = new HttpHeaders().set('Content-Type','application/x-www-form-urlencoded');
    let json = JSON.stringify({"user_token":sessionStorage.getItem('inside_session_code'),"usuario_empresa":usuario_empresa,"usuario_user":usuario_user,"modulo":modulo});
    console.log(json);
    let parametros = 'json='+json;
    return this.httpcliente.post(this.url+'user_solicitar_permiso_ver_docs',parametros, {headers: headers}).pipe(catchError(this.handlerError));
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
