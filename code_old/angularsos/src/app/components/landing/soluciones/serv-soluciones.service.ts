import { Injectable } from '@angular/core';
import { HttpClient, HttpHeaders } from '@angular/common/http';

import { Observable,throwError } from 'rxjs';
import { catchError } from 'rxjs/operators';

import { InterfSoluciones } from './interf-soluciones';

@Injectable({
  providedIn: 'root'
})
export class ServSolucionesService {
  	private urlDescargaServ = 'http://localhost:8080/landingSoluciones';

  	httpOptions = {
  	  	Headers: new HttpHeaders({
			'Content-Type': 'application/json'
  	  	})
  	}

  	constructor(private httpClient: HttpClient) { }
	
	traeTodosServLanding(): Observable<InterfSoluciones[]>{
		return this.httpClient.get<InterfSoluciones[]>(this.urlDescargaServ)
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
