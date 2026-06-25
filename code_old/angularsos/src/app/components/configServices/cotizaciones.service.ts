import { Injectable } from '@angular/core';
import { HttpClient, HttpHeaders } from '@angular/common/http';
import { Observable,throwError } from 'rxjs';
import { catchError } from 'rxjs/operators';
import { InterfCotizaciones } from '../interfaces/interf-cotizaciones'; 
import { global } from 'src/app/components/configServices/global';
import { Usuarios } from 'src/app/modelos/usuarios';

@Injectable({
  providedIn: 'root'
})
export class CotizacionesService {
  public url: string;
  public user:any;
  httpOptions = {
    Headers: new HttpHeaders({
      'Content-Type': 'application/json'
    })
  }

  constructor(private _httpClient:HttpClient) { 
    this.url = global.urlApi;
    this.user = localStorage.getItem('tokenUsuario');
  }

  cotPendientes(usuarioArray: Usuarios): Observable<any>{
    usuarioArray.user_token = this.user;
    let headers = new HttpHeaders().set('Content-Type','application/x-www-form-urlencoded'); //cabeceras
    let json = JSON.stringify(usuarioArray);
    //console.log(json);
    let parametros = 'json='+json;
    return this._httpClient.post(this.url+'totalCotizacionesPend',parametros, {headers: headers}).pipe(
      catchError(this.errorHandler)
    ); // enviar las peticiones ajax
  }


  cotFolioMax(usuarioArray: Usuarios): Observable<any>{
    usuarioArray.user_token = this.user;
    let headers = new HttpHeaders().set('Content-Type','application/x-www-form-urlencoded'); //cabeceras
    let json = JSON.stringify(usuarioArray);
    //console.log(json);
    let parametros = 'json='+json;
    return this._httpClient.post(this.url+'folioCotMax',parametros, {headers: headers})
    .pipe(catchError(this.errorHandler));
  }

  cotVigentes():Observable<InterfCotizaciones[]>{
    return this._httpClient.get<InterfCotizaciones[]>(this.url+'catalogoCotizaciones')
    .pipe(catchError(this.errorHandler));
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
