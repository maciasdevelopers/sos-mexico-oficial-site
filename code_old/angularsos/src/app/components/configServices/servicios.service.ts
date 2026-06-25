import { Injectable } from '@angular/core';
import { HttpClient, HttpHeaders } from '@angular/common/http';
import { Observable,throwError } from 'rxjs';
import { catchError } from 'rxjs/operators';
import { InterfServicios } from '../interfaces/intef-servicios'; 
import { global } from 'src/app/components/configServices/global';

@Injectable({
  providedIn: 'root'
})
export class ServiciosService {
  public url: string;
  httpOptions = {
    Headers: new HttpHeaders({
      'Content-Type': 'application/json'
    })
  }

  constructor(private _httpClient: HttpClient) { 
    this.url = global.urlApi;
  }

  servVigentes():Observable<InterfServicios[]>{
    return this._httpClient.get<InterfServicios[]>(this.url+'listavntsServiciosVigentes')
    .pipe(catchError(this.errorHandler))
  }

  servEliminados():Observable<InterfServicios[]>{
    return this._httpClient.get<InterfServicios[]>(this.url+'listavntsServiciosEliminados')
    .pipe(catchError(this.errorHandler));
  }

  servEgresosVigentes():Observable<InterfServicios[]>{
    return this._httpClient.get<InterfServicios[]>(this.url+'listaegresosServiciosVigentes')
    .pipe(catchError(this.errorHandler))
  }

  servEgresosEliminados():Observable<InterfServicios[]>{
    return this._httpClient.get<InterfServicios[]>(this.url+'listaegresosServiciosEliminados')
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
