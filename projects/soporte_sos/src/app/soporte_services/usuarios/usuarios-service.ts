import { Inject, Injectable, PLATFORM_ID } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Router } from '@angular/router';
import { TranslateService } from '@ngx-translate/core';
import { Observable,throwError } from 'rxjs';
import { catchError } from 'rxjs/operators';
import { environment } from '../../../environments/environment';

@Injectable({
  providedIn: 'root'
})
export class UsuariosService {
  private apiUrl = environment.apiUrl;
  
  constructor(
    private httpcliente: HttpClient,
    @Inject(PLATFORM_ID) private platformId: Object) {
  }

  usuarios_catalogo_general(): Observable<any>{
    return this.httpcliente.post(`${this.apiUrl}catalogo_usuarios`,null)
    .pipe(catchError(this.handlerError));
  }

  usuarios_catalogo_desglose(usuario_token:any): Observable<any>{
    let data = {"usuario_token":usuario_token};
    console.log(data);
    return this.httpcliente.post(`${this.apiUrl}usuarios_desglose_completo`,data)
    .pipe(catchError(this.handlerError));
  }

  handlerError(error: { error: { message: string; }; status: any; message: any; }){
		let errorMessage = 'Ocurrió un error inesperado. Intente más tarde.';
		if(error.error instanceof ErrorEvent){
			errorMessage = `Error: ${error.error.message}`;
		} else {
      errorMessage = error.error.message;
		}
		return throwError(errorMessage);
	}
}
