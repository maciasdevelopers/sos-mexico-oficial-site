import { Injectable } from '@angular/core';
import { HttpClient, HttpHeaders } from '@angular/common/http';
import { Observable,throwError } from 'rxjs';
import { catchError } from 'rxjs/operators';
import { InterfMetodoPago } from '../interfaces/interf-metodo-pago'; 
import { global } from 'src/app/components/configServices/global';

@Injectable({
  providedIn: 'root'
})
export class MetodoPagoServService {
  public url: string;
  httpOptions = {
    Headers: new HttpHeaders({
      'Content-Type': 'application/json'
    })
  }

  constructor(private _httpClient: HttpClient) { 
    this.url = global.urlApi;
  }

  getMetodo():Observable<InterfMetodoPago[]>{
    return this._httpClient.get<InterfMetodoPago[]>(this.url+'getmetodopago').pipe(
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
