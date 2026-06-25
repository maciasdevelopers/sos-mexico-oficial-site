import { Injectable } from '@angular/core';
import { HttpClient, HttpHeaders } from '@angular/common/http';
import { Observable,throwError } from 'rxjs';
import { catchError } from 'rxjs/operators';
import { InterfUmedida } from '../interfaces/interf-umedida';
import { global } from './global';

@Injectable({
  providedIn: 'root'
})
export class UniMedServService {
  public url: string;
  httpOptions = {
    Headers: new HttpHeaders({
      'Content-Type': 'application/json'
    })
  }
  constructor(private _httpClient: HttpClient) { 
    this.url = global.urlApi;
  }

  /*getCatUMedida():Observable<InterfUmedida[]>{
    return this._httpClient.get<InterfUmedida[]>(this.url+'medidasat')
    .pipe(catchError(this.errorHandler))
  }*/

  getCatUMedida():Observable<any>{
    let headers = new HttpHeaders().set('Content-Type','application/x-www-form-urlencoded'); //cabeceras
    return this._httpClient.get(this.url+'medidasat',{headers: headers})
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
