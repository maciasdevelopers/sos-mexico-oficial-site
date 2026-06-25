import { Injectable } from '@angular/core';
import { HttpClient, HttpHeaders } from '@angular/common/http';
import { Observable,throwError } from 'rxjs';
import { catchError } from 'rxjs/operators';
import { global } from './global';
import { Usuarios } from 'src/app/modelos/usuarios';
import { cuentasModelo } from 'src/app/modelos/cuentasModelo';

@Injectable({
  providedIn: 'root'
})
export class CuentbancService {
  public url:string;
  public user:any;
  httpOptions = {
    Headers: new HttpHeaders({
      'Content-type': 'Aplication/json'
    })
  }

  constructor(public httpcliente:HttpClient) { 
    this.url = global.urlApi;
    this.user = localStorage.getItem('tokenUsuario');
  }
  
  catCuentasBanc(arrayUsuarios:Usuarios):Observable<any>{
    arrayUsuarios.user_token = this.user;
    let headers = new HttpHeaders().set('Content-Type','application/x-www-form-urlencoded'); //cabeceras
    let json = JSON.stringify(arrayUsuarios);
    //console.log(json);
    let parametros = 'json='+json;
    return this.httpcliente.post(this.url+'cuentasvig',parametros, {headers: headers}).pipe(
      catchError(this.errorHandler)
    );
  }

  registroCuentBanc(cuentasBanc:cuentasModelo):Observable<any>{ 
    let cuenta = JSON.stringify({"user_token":this.user,cuentasBanc});
    //console.log(cuenta);
    let parametros = 'json='+cuenta;
    let headers = new HttpHeaders().set('Content-Type','application/x-www-form-urlencoded');
    return this.httpcliente.post(this.url+'registracuentabancaria',parametros, {headers: headers}).pipe(
      catchError(this.errorHandler)
    );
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
