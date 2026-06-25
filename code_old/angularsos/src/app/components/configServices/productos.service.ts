import { Injectable } from '@angular/core';
import { HttpClient, HttpHeaders } from '@angular/common/http';
import { Observable, throwError } from 'rxjs';
import { catchError } from 'rxjs/operators';
import { InterfProductos } from '../interfaces/interf-productos';
import { global } from './global'; 
import { Usuarios } from 'src/app/modelos/usuarios';

@Injectable({
  providedIn: 'root'
})
export class ProductosService {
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

  prodEgresosVigentes(usuarioArray: Usuarios):Observable<InterfProductos[]>{
    usuarioArray.user_token = this.user;
    let headers = new HttpHeaders().set('Content-Type','application/x-www-form-urlencoded'); //cabeceras
    let json = JSON.stringify(usuarioArray);
    //console.log(json);
    let parametros = 'json='+json;
    return this._httpClient.post<InterfProductos[]>(this.url+'listaegresosProductosVigentes',parametros, {headers: headers})
    .pipe(catchError(this.errorHandler));
  }

  modalDetalleProducto(dattknprod:any):Observable<any>{
    let headers = new HttpHeaders().set('Content-Type','application/x-www-form-urlencoded'); //cabeceras
    let json = JSON.stringify({"user_token":this.user,"proddata":dattknprod});
    //console.log(json);
    let parametros = 'json='+json;
    return this._httpClient.post(this.url+'detalleproducto',parametros, {headers: headers})
    .pipe(catchError(this.errorHandler));
  }

  registraProducto(dattknprod:any):Observable<any>{
    let headers = new HttpHeaders().set('Content-Type','application/x-www-form-urlencoded'); //cabeceras
    let json = JSON.stringify({"user_token":this.user,"proddata":dattknprod});
    //console.log(json);
    let parametros = 'json='+json;
    return this._httpClient.post(this.url+'detalleproducto',parametros, {headers: headers})
    .pipe(catchError(this.errorHandler));
  }

  prodPorProveedor(proveedor:any): Observable<any>{
    let headers = new HttpHeaders().set('Content-Type','application/x-www-form-urlencoded'); //cabeceras
    let json = JSON.stringify({"user_token":this.user,"provv":proveedor});
    //console.log(json);
    let parametros = 'json='+json;
    return this._httpClient.post<InterfProductos[]>(this.url+'prodPorProveedor',parametros, {headers: headers})
    .pipe(catchError(this.errorHandler));
  }

  prodEgresosEliminados():Observable<InterfProductos[]>{
    return this._httpClient.get<InterfProductos[]>(this.url+'listaegresosProductosEliminados')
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
