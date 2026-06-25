import { Injectable } from '@angular/core';
import { HttpClient, HttpHeaders, HttpParams } from '@angular/common/http';
import { Observable,throwError } from 'rxjs';
import { catchError } from 'rxjs/operators';
import { InterfRequisiciones } from '../interfaces/requisiciones'; 
import { global } from 'src/app/components/configServices/global';
import { Usuarios } from 'src/app/modelos/usuarios';

@Injectable({
  providedIn: 'root'
})
export class RequisicionesService {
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
  

  reqFolioMax(usuarioArray: Usuarios): Observable<any>{
    usuarioArray.user_token = this.user;
    let headers = new HttpHeaders().set('Content-Type','application/x-www-form-urlencoded'); //cabeceras
    let json = JSON.stringify(usuarioArray);
    //console.log(json);
    let parametros = 'json='+json;
    return this._httpClient.post(this.url+'folioReqMax',parametros, {headers: headers})
    .pipe(catchError(this.errorHandler));
  }

  reqPendientes(usuarioArray: Usuarios): Observable<any>{
    usuarioArray.user_token = this.user;
    let headers = new HttpHeaders().set('Content-Type','application/x-www-form-urlencoded'); //cabeceras
    let json = JSON.stringify(usuarioArray);
    //console.log(json);
    let parametros = 'json='+json;
    return this._httpClient.post(this.url+'totalRequisicionesPend',parametros, {headers: headers}).pipe(
      catchError(this.errorHandler)
    ); // enviar las peticiones ajax
  }

  reqVigentes(usuarioArray: Usuarios): Observable<any>{
    usuarioArray.user_token = this.user;
    let headers = new HttpHeaders().set('Content-Type','application/x-www-form-urlencoded'); //cabeceras
    let json = JSON.stringify(usuarioArray);
    //console.log(json);
    let parametros = 'json='+json;
    return this._httpClient.post(this.url+'catalogoRequisiciones',parametros, {headers: headers}).pipe(
      catchError(this.errorHandler)
    ); // enviar las peticiones ajax
  }

  reqEliminados():Observable<InterfRequisiciones[]>{
    return this._httpClient.get<InterfRequisiciones[]>(this.url+'getCatalogoProvDel')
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
