import { Injectable } from '@angular/core';
import { HttpClient, HttpHeaders } from '@angular/common/http';
import { Observable, throwError } from 'rxjs';
import { catchError } from 'rxjs/operators';
import { InterfProductos } from '../interfaces/interf-productos';
import { global } from './global'; 
import { Usuarios } from 'src/app/modelos/usuarios';

@Injectable({
  providedIn: 'root'
})
export class ImpuestosServService {
  public url: string;
  public user:any;
  constructor(private _httpClient: HttpClient) {
    this.url = global.urlApi;
    this.user = localStorage.getItem('tokenUsuario');
  }

  listaImpuestos(usuarioArray:Usuarios):Observable<any>{
    usuarioArray.user_token = this.user;
    let headers = new HttpHeaders().set('Content-Type','application/x-www-form-urlencoded');
    let json = JSON.stringify(usuarioArray);
    let parametros = 'json='+json;
    return this._httpClient.post(this.url+'listaImpuestos',parametros,{headers:headers})
    .pipe(catchError(this.errorHandler))
  }

  impuestosVigentes(usuarioArray:Usuarios):Observable<any>{
    usuarioArray.user_token = this.user;
    let headers = new HttpHeaders().set('Content-Type','application/x-www-form-urlencoded');
    let json = JSON.stringify(usuarioArray);
    let parametros = 'json='+json;
    return this._httpClient.post(this.url+'catalogoimpuestos',parametros,{headers:headers})
    .pipe(catchError(this.errorHandler))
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
