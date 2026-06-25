import { Injectable } from '@angular/core';
import { HttpClient, HttpHeaders, HttpParams } from '@angular/common/http';
import { Observable,throwError } from 'rxjs';
import { catchError } from 'rxjs/operators'; 
import { global } from 'src/app/components/configServices/global';
import { Usuarios } from 'src/app/modelos/usuarios';
import { cajaAngularModelo } from 'src/app/modelos/cajaAngularModelo';

@Injectable({
  providedIn: 'root'
})
export class CajaServService {
  public url: string;
  public user:any;
  httpOptions:any = {
    Headers: new HttpHeaders({
      'Content-Type': 'application/json'
    })
  }

  constructor(private _httpClient: HttpClient) { 
    this.url = global.urlApi;
    this.user = localStorage.getItem('tokenUsuario');
  }

  verListaCaja(arrayUsuarios:Usuarios): Observable<any>{
    arrayUsuarios.user_token = this.user;
    let headers = new HttpHeaders().set('Content-Type','application/x-www-form-urlencoded'); 
    let json = JSON.stringify(arrayUsuarios);
    //console.log(json);
    let parametros = 'json='+json;
    return this._httpClient.post(this.url+'listacaja',parametros, {headers: headers}).pipe(
      catchError(this.errorHandler)
    );
  }

  detalleCaja(tokenCaja:any): Observable<any>{
    let headers = new HttpHeaders().set('Content-Type','application/x-www-form-urlencoded'); 
    let json = JSON.stringify({"user_token":this.user,"token_caja":tokenCaja});
    //console.log(json);
    let parametros = 'json='+json;
    return this._httpClient.post(this.url+'detallecaja',parametros, {headers: headers}).pipe(
      catchError(this.errorHandler)
    );
  }

  updateDirResponsCaja(regCaja:cajaAngularModelo,tokenCaja:any):Observable<any>{
    //usuarioArray.user_token = this.user;
    //usuarioArray.emp_token = tokenArticulo;
    let headers = new HttpHeaders().set('Content-Type','application/x-www-form-urlencoded');
    let json = JSON.stringify({"user_token":this.user,"regCaja":regCaja,"token_caja":tokenCaja});
    console.log(json);
    let params = 'json='+json;
    return this._httpClient.put(this.url+'updatealmacencaja',params,{headers: headers})
    .pipe(catchError(this.errorHandler))
  }

  getresponsableCajaVentas():Observable<any>{
    //usuarioArray.user_token = this.user;
    //usuarioArray.emp_token = tokenArticulo;
    let headers = new HttpHeaders().set('Content-Type','application/x-www-form-urlencoded');
    let json = JSON.stringify({"user_token":this.user});
    //console.log(json);
    let params = 'json='+json;
    return this._httpClient.post(this.url+'responsablecaja',params,{headers: headers})
    .pipe(catchError(this.errorHandler))
  }

  registraCaja(regCaja:cajaAngularModelo):Observable<any>{ 
    let caja = JSON.stringify({"user_token":this.user,regCaja});
    console.log(caja);
    let parametros = 'json='+caja;
    let headers = new HttpHeaders().set('Content-Type','application/x-www-form-urlencoded');
    return this._httpClient.post(this.url+'registracaja',parametros, {headers: headers}).pipe(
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
