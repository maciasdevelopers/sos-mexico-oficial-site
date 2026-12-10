import { Inject, Injectable, PLATFORM_ID } from '@angular/core';
import { HttpClient, HttpHeaders } from '@angular/common/http';
import { Observable,throwError } from 'rxjs';
import { catchError } from 'rxjs/operators';
import { environment } from '../../../environments/environment';

@Injectable({
  providedIn: 'root'
})
export class SoporteUserServInventarios {
  private apiUrl = environment.apiUrl;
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
    @Inject(PLATFORM_ID) private platformId: Object) {
  }

  user_permisos_inventarios_todos(usuario_empresa:any,usuario_user:any): Observable<any>{
    let data = {"usuario_empresa":usuario_empresa,"usuario_user":usuario_user};
    return this.httpcliente.post(`${this.apiUrl}user_permisos_inventarios_todos`,data)
    .pipe(catchError(this.handlerError));
  }

  user_permisos_inventarios_acceso(usuario_empresa:any,usuario_user:any,acceso:any): Observable<any>{
    let data = {"usuario_empresa":usuario_empresa,"usuario_user":usuario_user,"acceso":acceso};
    return this.httpcliente.post(`${this.apiUrl}user_permisos_inventarios_acceso`,data)
    .pipe(catchError(this.handlerError));
  }

  user_permisos_inventarios_jerarquia(usuario_empresa:any,usuario_user:any,jerarquia:any): Observable<any>{
    let data = {"usuario_empresa":usuario_empresa,"usuario_user":usuario_user,"jerarquia":jerarquia};
    return this.httpcliente.post(`${this.apiUrl}user_permisos_inventarios_jerarquia`,data)
    .pipe(catchError(this.handlerError));
  }
  
  user_permisos_inventarios_crear(usuario_empresa:any,usuario_user:any,perm_crear:any): Observable<any>{
    let data = {"usuario_empresa":usuario_empresa,"usuario_user":usuario_user,"perm_crear":perm_crear};
    return this.httpcliente.post(`${this.apiUrl}user_permisos_inventarios_crear`,data)
    .pipe(catchError(this.handlerError));
  }

  user_permisos_inventarios_editar(usuario_empresa:any,usuario_user:any,perm_editar:any): Observable<any>{
    let data = {"usuario_empresa":usuario_empresa,"usuario_user":usuario_user,"perm_editar":perm_editar};
    //console.log(data);
    return this.httpcliente.post(`${this.apiUrl}user_permisos_inventarios_editar`,data)
    .pipe(catchError(this.handlerError));
  }

  user_permisos_inventarios_consultar(usuario_empresa:any,usuario_user:any,perm_consulta:any): Observable<any>{
    let data = {"usuario_empresa":usuario_empresa,"usuario_user":usuario_user,"perm_consulta":perm_consulta};
    return this.httpcliente.post(`${this.apiUrl}user_permisos_inventarios_consultar`,data)
    .pipe(catchError(this.handlerError));
  }

  user_permisos_inventarios_cancelar(usuario_empresa:any,usuario_user:any,perm_cancelar:any): Observable<any>{
    let data = {"usuario_empresa":usuario_empresa,"usuario_user":usuario_user,"perm_cancelar":perm_cancelar};
    return this.httpcliente.post(`${this.apiUrl}user_permisos_inventarios_cancelar`,data)
    .pipe(catchError(this.handlerError));
  }

  user_permisos_inventarios_eliminar(usuario_empresa:any,usuario_user:any,perm_eliminar:any): Observable<any>{
    let data = {"usuario_empresa":usuario_empresa,"usuario_user":usuario_user,"perm_eliminar":perm_eliminar};
    return this.httpcliente.post(`${this.apiUrl}user_permisos_inventarios_eliminar`,data)
    .pipe(catchError(this.handlerError));
  }

  user_permisos_inventarios_ver_docs(usuario_empresa:any,usuario_user:any,perm_ver_docs:any): Observable<any>{
    let data = {"usuario_empresa":usuario_empresa,"usuario_user":usuario_user,"perm_ver_docs":perm_ver_docs};
    return this.httpcliente.post(`${this.apiUrl}user_permisos_inventarios_ver_docs`,data)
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
