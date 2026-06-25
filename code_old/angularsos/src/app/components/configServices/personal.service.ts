import { Injectable } from '@angular/core';
import { HttpClient, HttpHeaders } from '@angular/common/http';
import { Observable,throwError } from 'rxjs';
import { catchError } from 'rxjs/operators';
import { global } from './global';
import { Usuarios } from 'src/app/modelos/usuarios';

@Injectable({
  providedIn: 'root'
})
export class PersonalService {
  public url:string;
  public user:any;
  httpOptions = {
    Headers: new HttpHeaders({
      'Content-type': 'Aplication/json'
    })
  }

  constructor(public httpcliente:HttpClient) { 
    this.url = global.urlApi;
    this.user = localStorage.getItem('tokenUsuario');
  }

  listaResponsables(tkmalm:string): Observable<any>{
    let headers = new HttpHeaders().set('Content-Type','application/x-www-form-urlencoded'); //cabeceras
    let json = JSON.stringify({"user_token":this.user,"datalmpers":tkmalm});
    //console.log(json);
    let parametros = 'json='+json;
    return this.httpcliente.post(this.url+'listapersonal',parametros, {headers: headers}).pipe(
      catchError(this.errorHandler)
    );
  }

  errorHandler(error: { error: { message: string; }; status: any; message: any; }){
		let errorMensaje = '';
		if(error.error instanceof ErrorEvent){
			errorMensaje = error.error.message;
		} else {
			errorMensaje = `Error code: ${error.status}\nMessage: ${error.message}`;
		}
		return throwError(errorMensaje);
	}


}
