import { Injectable } from '@angular/core';
import { HttpClient, HttpHeaders } from '@angular/common/http';
import { Observable,throwError } from 'rxjs';
import { catchError } from 'rxjs/operators';
import { InterfDescuentos } from '../interfaces/descuentos'; 
import { global } from './global';
import { Usuarios } from 'src/app/modelos/usuarios';

@Injectable({
  providedIn: 'root'
})
export class DescuentosService {
  public url: string;
  public user:any;
  httpOptions = {
    Headers: new HttpHeaders({
      'Content-Type': 'application/json'
    })
  }
  constructor(private _httpClient: HttpClient) {
    this.url = global.urlApi;
    this.user = localStorage.getItem('tokenUsuario');
  }

  getMaxfolioDesc(usuarioArray:Usuarios):Observable<any>{
    usuarioArray.user_token = this.user;
    let headers = new HttpHeaders().set('Content-Type','application/x-www-form-urlencoded');
    let json = JSON.stringify(usuarioArray);
    let parametros = 'json='+json;
    return this._httpClient.post(this.url+'foliomaxdescuentos',parametros,{headers: headers})
    .pipe(catchError(this.errorHandler))
  }

  getfolioDescNewReg(usuarioArray:Usuarios):Observable<any>{
    usuarioArray.user_token = this.user;
    let headers = new HttpHeaders().set('Content-Type','application/x-www-form-urlencoded');
    let json = JSON.stringify(usuarioArray);
    let parametros = 'json='+json;
    return this._httpClient.post(this.url+'folionewdescuentos',parametros,{headers: headers})
    .pipe(catchError(this.errorHandler))
  }

  getListaDescuentos(usuarioArray:Usuarios):Observable<InterfDescuentos[]>{
    usuarioArray.user_token = this.user;
    let headers = new HttpHeaders().set('Content-Type','application/x-www-form-urlencoded');
    let json = JSON.stringify(usuarioArray);
    let parametros = 'json='+json;
    return this._httpClient.post<InterfDescuentos[]>(this.url+'listadescuentos',parametros,{headers:headers})
    .pipe(catchError(this.errorHandler))
  }

  getListadescuentosdesac(usuarioArray:Usuarios):Observable<InterfDescuentos[]>{
    usuarioArray.user_token = this.user;
    let headers = new HttpHeaders().set('Content-Type','application/x-www-form-urlencoded');
    let json = JSON.stringify(usuarioArray);
    let parametros = 'json='+json;
    return this._httpClient.post<InterfDescuentos[]>(this.url+'descuentosdesac',parametros,{headers:headers})
    .pipe(catchError(this.errorHandler))
  }

  getListadescuentosdelete(usuarioArray:Usuarios):Observable<InterfDescuentos[]>{
    usuarioArray.user_token = this.user;
    let headers = new HttpHeaders().set('Content-Type','application/x-www-form-urlencoded');
    let json = JSON.stringify(usuarioArray);
    let parametros = 'json='+json;
    return this._httpClient.post<InterfDescuentos[]>(this.url+'descuentosdelete',parametros,{headers:headers})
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
