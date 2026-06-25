import { Injectable } from '@angular/core';
import { HttpClient, HttpHeaders } from '@angular/common/http';
import { Observable, throwError } from 'rxjs';
import { catchError } from 'rxjs/operators';
import { InterfNavSuperior } from '../interfaces/interf-nav-superior'; 
import { global } from './global';
import { Usuarios } from 'src/app/modelos/usuarios';

@Injectable({
  providedIn: 'root'
})
export class ServNavSuperiorService {
  private urlhorarioUso = 'horarioUso';
  public url: string;
  public user:any;
  httpOptions:any = {
    Headers: new HttpHeaders({
      'Content-Type': 'application/json'
    })
  }

  constructor(private _httpClient: HttpClient) { 
    this.url = global.urlApi;
    this.user = localStorage.getItem('tokenUsuario');
  }

  getRelojAutomatico(usuarioArray: Usuarios): Observable<any>{
    //return this.httpClient.get<InterfNavSuperior[]>(this.url+this.urlhorarioUso)
    //.pipe(catchError(this.errorHandler))
      usuarioArray.user_token = this.user;
      let headers = new HttpHeaders().set('Content-Type','application/x-www-form-urlencoded'); //cabeceras
      let json = JSON.stringify(usuarioArray);
      //console.log(json);
      let parametros = 'json='+json;
      return this._httpClient.post(this.url+this.urlhorarioUso,parametros, {headers: headers}).pipe(
        catchError(this.errorHandler)
      ); // enviar las peticiones ajax
  }


  getFechaInput(usuarioArray: Usuarios): Observable<any>{
      usuarioArray.user_token = this.user;
      let headers = new HttpHeaders().set('Content-Type','application/x-www-form-urlencoded'); //cabeceras
      let json = JSON.stringify(usuarioArray);
      //console.log(json);
      let parametros = 'json='+json;
      return this._httpClient.post(this.url+'getFechaInput',parametros, {headers: headers}).pipe(
        catchError(this.errorHandler)
      ); // enviar las peticiones ajax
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
