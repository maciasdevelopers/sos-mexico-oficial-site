import { HttpClient, HttpHeaders } from '@angular/common/http';
import { Injectable } from '@angular/core';
import { catchError, Observable, throwError } from 'rxjs';

@Injectable({
  providedIn: 'root'
})
export class SecurityArkManager {
   constructor(
    private http: HttpClient
   ){}

  //logins
  inicia_session_usuario_main(usuarioArray: sessionModelo) :Observable<any>{
    console.log(JSON.stringify(usuarioArray));
    const url_completa = 'http://support.sos-mexico.com.mx/api/usuario_login_main';
    let headers = new HttpHeaders().set('Content-Type','application/json');
    return this.http.post(url_completa,usuarioArray, {headers: headers,withCredentials: true})
    .pipe(catchError(this.handlerError));
  }
  
  handlerError(error: { error: { message: string; }; status: any; message: any; }){
		let errorMessage = 'Ocurrió un error inesperado. Intente más tarde.';
		if(error.error instanceof ErrorEvent){
			errorMessage = Error: ${error.error.message};
		} else {
      errorMessage = error.error.message;
		}
		return throwError(errorMessage);
	}
}
