import { Inject, Injectable, PLATFORM_ID } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Router } from '@angular/router';
import { TranslateService } from '@ngx-translate/core';
import { Observable,throwError } from 'rxjs';
import { catchError } from 'rxjs/operators';
import { environment } from '../../../environments/environment';

@Injectable({
  providedIn: 'root'
})
export class UsuariosService {
  private apiUrl = environment.apiUrl;
  
  constructor(
    private httpcliente: HttpClient,
    @Inject(PLATFORM_ID) private platformId: Object) {
  }

  usuarios_catalogo_general(): Observable<any>{
    return this.httpcliente.post(`${this.apiUrl}catalogo_usuarios`,null)
    .pipe(catchError(this.handlerError));
  }

  usuarios_activos(): Observable<any>{
    return this.httpcliente.post(`${this.apiUrl}catalogo_usuarios_activos`,null)
    .pipe(catchError(this.handlerError));
  }

  usuarios_eliminados(): Observable<any>{
    return this.httpcliente.post(`${this.apiUrl}catalogo_usuarios_eliminados`,null)
    .pipe(catchError(this.handlerError));
  }

  usuarios_catalogo_desglose(usuario_token:any): Observable<any>{
    let data = {"usuario_token":usuario_token};
    //console.log(data);
    return this.httpcliente.post(`${this.apiUrl}usuarios_desglose_completo`,data)
    .pipe(catchError(this.handlerError));
  }

  recrea_user_email_access(usuario_token:string,email_encriptado:string): Observable<any>{
    let data = {"usuario_token":usuario_token,"email_encriptado":email_encriptado};
    //console.log(data);
    return this.httpcliente.post(`${this.apiUrl}usuario_recrea_access_email`,data)
    .pipe(catchError(this.handlerError));
  }

  usuarios_eliminar_papelera(usuario_token:string): Observable<any>{
    let data = {"usuario_token":usuario_token}
    return this.httpcliente.post(`${this.apiUrl}usuario_eliminar_a_papelera`,data)
    .pipe(catchError(this.handlerError));
  }

  usuarios_restaurar(usuario_token:string): Observable<any>{
    let data = {"usuario_token":usuario_token}
    return this.httpcliente.post(`${this.apiUrl}usuario_restaurar`,data)
    .pipe(catchError(this.handlerError));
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
    //console.log(data);
    return this.httpcliente.post(`${this.apiUrl}registrar_usuario_nuevo`,data)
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
