import { Injectable } from '@angular/core';
import { HttpClient, HttpHeaders } from '@angular/common/http';
import { Observable,throwError } from 'rxjs';
import { catchError } from 'rxjs/operators';
import { InterfProveedores } from '../interfaces/interf-proveedores';
import { global } from 'src/app/components/configServices/global';
import { Usuarios } from 'src/app/modelos/usuarios';

@Injectable({
  providedIn: 'root'
})
export class ProveedoresService {
  public url: string;
  public user:any;
  httpOptions = {
    Headers: new HttpHeaders({
      'Content-Type': 'application/json'
    })
  }

  constructor(private _httpClient: HttpClient) { 
    this.url = global.urlApi;
    this.user = localStorage.getItem('tokenUsuario');
  }

  provVigentes(usuarioArray: Usuarios):Observable<any>{
    usuarioArray.user_token = this.user;
    let headers = new HttpHeaders().set('Content-Type','application/x-www-form-urlencoded'); //cabeceras
    let json = JSON.stringify(usuarioArray);
    //console.log(json);
    let parametros = 'json='+json;
    return this._httpClient.post(this.url+'listaproveedoresgen',parametros, {headers: headers}).pipe(
      catchError(this.errorHandler)
    ); // enviar las peticiones ajax
  }

  provEliminados():Observable<InterfProveedores[]>{
    return this._httpClient.get<InterfProveedores[]>(this.url+'getCatalogoProvDel')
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
