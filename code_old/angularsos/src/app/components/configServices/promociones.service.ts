import { Injectable } from '@angular/core';
import { HttpClient, HttpHeaders } from '@angular/common/http';
import { Observable,throwError } from 'rxjs';
import { catchError } from 'rxjs/operators';
import { IntefPromociones } from '../interfaces/intef-promociones';  
import { global } from './global';
import { Usuarios } from 'src/app/modelos/usuarios';

@Injectable({
  providedIn: 'root'
})
export class PromocionesService {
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

  getMaxfolioPromo(usuarioArray:Usuarios):Observable<any>{
    usuarioArray.user_token = this.user;
    let headers = new HttpHeaders().set('Content-Type','application/x-www-form-urlencoded');
    let json = JSON.stringify(usuarioArray);
    let parametros = 'json='+json;
    return this._httpClient.post(this.url+'foliomaxpromocion',parametros,{headers: headers})
    .pipe(catchError(this.errorHandler))
  }

  getListaPromociones(usuarioArray:Usuarios):Observable<IntefPromociones[]>{
    let headers = new HttpHeaders().set('Content-Type','application/x-www-form-urlencoded');
    let json = JSON.stringify(usuarioArray);
    let params = 'json='+json;
    return this._httpClient.post<IntefPromociones[]>(this.url+'listapromociones',params,{headers:headers})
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
