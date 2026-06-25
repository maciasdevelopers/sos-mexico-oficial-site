import { Injectable } from '@angular/core';
import { HttpClient, HttpHeaders } from '@angular/common/http';
import { Observable, throwError } from 'rxjs';
import { catchError } from 'rxjs/operators';
import { InterfMonedas } from '../interfaces/interf-monedas';
import { global } from './global';

@Injectable({
  providedIn: 'root'
})
export class MonedasService {
  public url:string;
  httpOptions = {
    Headers: new HttpHeaders({
      'Content-type': 'application/json'
    })
  }
  constructor(private _httpClient: HttpClient) { 
    this.url = global.urlApi;
  }

  getMonedas():Observable<InterfMonedas[]>{
    return this._httpClient.get<InterfMonedas[]>(this.url+'listaMonedas')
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
