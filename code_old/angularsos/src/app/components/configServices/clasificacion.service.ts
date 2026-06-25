import { Injectable } from '@angular/core';
import { HttpClient, HttpHeaders } from '@angular/common/http';
import { Observable, throwError } from 'rxjs';
import { catchError } from 'rxjs/operators';
import { InterfClasificacion } from '../interfaces/interf-clasificacion'; 
import { global } from './global'; 

@Injectable({
  providedIn: 'root'
})
export class ClasificacionService {
  public url: string;
  httpOptions = {
    Headers: new HttpHeaders({
      'Content-Type': 'application/json'
    })
  }

  constructor(private _httpClient: HttpClient) {
    this.url = global.urlApi;
  }

  getClassifProd():Observable<InterfClasificacion[]>{
    return this._httpClient.get<InterfClasificacion[]>(this.url+'getClasificacionProductos')
    .pipe(catchError(this.errorHandler));
  }

  getGeneroProd(clasificacion:string): Observable<any>{
    let headers = new HttpHeaders().set('Content-Type','application/x-www-form-urlencoded'); //cabeceras
    let json = JSON.stringify({"clasificacion":clasificacion});
    let parametros = 'json='+json;
    return this._httpClient.post(this.url+'getGeneroProductos',parametros, {headers: headers}).pipe(
      catchError(this.errorHandler)
    ); // enviar las peticiones ajax
  }

  getClasificacionCompleta(clasificacion:string, genero:string): Observable<any>{
    let headers = new HttpHeaders().set('Content-Type','application/x-www-form-urlencoded'); //cabeceras
    let json = JSON.stringify({"clasificacion":clasificacion,"genero":genero});
    //console.log("getClasificacionCompleta "+json)
    let parametros = 'json='+json;
    return this._httpClient.post(this.url+'getClasificacionFull',parametros, {headers: headers}).pipe(
      catchError(this.errorHandler)
    ); // enviar las peticiones ajax
  }

  getGeneroClassifServ():Observable<InterfClasificacion[]>{
    return this._httpClient.get<InterfClasificacion[]>(this.url+'getClasificacionServicios')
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
