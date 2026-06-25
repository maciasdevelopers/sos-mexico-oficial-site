import { Injectable } from '@angular/core';
import { HttpClient, HttpHeaders } from '@angular/common/http';
import { Observable, throwError } from 'rxjs';
import { catchError } from 'rxjs/operators';
import { InterfPagoForma } from '../interfaces/interf-pago-forma'; 
import { global } from './global'; 

@Injectable({
  providedIn: 'root'
})
export class FormaPagoService {
  public url: string;
  httpOptions = {
    Headers: new HttpHeaders({
      'Content-Type': 'application/json'
    })
  }

  constructor(private _httpClient: HttpClient) {
    this.url = global.urlApi;
  }

  getformapago():Observable<InterfPagoForma[]>{
    return this._httpClient.get<InterfPagoForma[]>(this.url+'getformapago')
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
