import { Injectable } from '@angular/core';
import { HttpClient, HttpHeaders } from '@angular/common/http';
import { Observable, throwError } from 'rxjs';
import { catchError } from 'rxjs/operators';
import { global } from '../../shared/configuracion/global_ssic';
import { servicioAngularModelo } from '../../../modelos/servicioAngularModelo';

@Injectable({
  providedIn: 'root'
})
export class ServiciosMostradorVentasService {
  public url: string;
  httpOptions = {
    Headers: new HttpHeaders({
      'Content-Type': 'application/json'
    })
  }

  constructor(private _httpClient: HttpClient) {
    this.url = global.urlApi;
  }
  
  servicioMostradorVentasRegistro(concepto: any, precio: any, unidad_medida: any, moneda_codigo: any, impuestos: any): Observable<any> {
    let headers = new HttpHeaders().set('Content-Type', 'application/x-www-form-urlencoded'); //cabeceras
    let json: any = JSON.stringify({
      "user_token": sessionStorage.getItem('inside_session_code'), "concepto": concepto, "precio": precio,
      "unidad_medida": unidad_medida, "moneda_codigo": moneda_codigo, "impuestos": impuestos
    });
    //console.log(json);
    let parametros = 'json=' + json;
    //createarticulo_asociados
    return this._httpClient.post(this.url + 'inventarios_servicios_mostrador_registro', parametros, { headers: headers })
      .pipe(catchError(this.errorHandler));
  }

  servicioMostradorVentasCatalogo(): Observable<any> {
    let headers = new HttpHeaders().set('Content-Type', 'application/x-www-form-urlencoded'); //cabeceras
    let json = JSON.stringify({ "user_token": sessionStorage.getItem('inside_session_code') });
    //console.log(json);
    let parametros = 'json=' + json;
    return this._httpClient.post(this.url + 'inventarios_servicios_mostrador_catalogo', parametros, { headers: headers })
      .pipe(catchError(this.errorHandler));
  }

  servicioMostradorVentasDesglose(token_cat_servicios: any): Observable<any> {
    let headers = new HttpHeaders().set('Content-Type', 'application/x-www-form-urlencoded'); //cabeceras
    let json: any = JSON.stringify({ "user_token": sessionStorage.getItem('inside_session_code'), "token_cat_servicios": token_cat_servicios });
    //console.log(json);
    let parametros = 'json=' + json;
    //createarticulo_asociados
    return this._httpClient.post(this.url + 'inventarios_servicios_mostrador_detalle', parametros, { headers: headers })
      .pipe(catchError(this.errorHandler));
  }

  servicioMostradorVentasActualizar(token_cat_servicios: any, concepto: any, precio: any, unidad_medida: any, moneda_codigo: any): Observable<any> {
    let headers = new HttpHeaders().set('Content-Type', 'application/x-www-form-urlencoded'); //cabeceras
    let json = JSON.stringify({
      "user_token": sessionStorage.getItem('inside_session_code'), "token_cat_servicios": token_cat_servicios,
      "concepto": concepto, "precio": precio, "moneda_codigo": moneda_codigo, "unidad_medida": unidad_medida
    });
    //console.log(json);
    let parametros = 'json=' + json;
    return this._httpClient.post(this.url + 'inventarios_servicios_mostrador_update', parametros, { headers: headers })
      .pipe(catchError(this.errorHandler));
  }

  servicioMostradorVentasEliminar(token_cat_servicios: any): Observable<any> {
    let headers = new HttpHeaders().set('Content-Type', 'application/x-www-form-urlencoded'); //cabeceras
    let json: any = JSON.stringify({ "user_token": sessionStorage.getItem('inside_session_code'), "token_cat_servicios": token_cat_servicios });
    //console.log(json);
    let parametros = 'json=' + json;
    return this._httpClient.post(this.url + 'inventarios_servicios_mostrador_enviar_papelera', parametros, { headers: headers })
      .pipe(catchError(this.errorHandler));
  }

  servicioMostradorVentasRestaurar(token_servicio: any): Observable<any> {
    let data = {"token_servicio": token_servicio};
    return this._httpClient.post(this.url + 'inventarios_servicios_mostrador_restaurar', data)
    .pipe(catchError(this.errorHandler));
  }

  servicioMostradorVentasDeletePerm(token_servicio: any): Observable<any> {
    let data = { "token_servicio": token_servicio };
    return this._httpClient.post(this.url + 'inventarios_servicios_mostrador_delete_perm', data)
    .pipe(catchError(this.errorHandler));
  }

  errorHandler(error: { error: { message: string; }; status: any; message: any; }) {
    let errorMensaje = '';
    if (error.error instanceof ErrorEvent) {
      errorMensaje = error.error.message;
    } else {
      errorMensaje = `Error code: ${error.status}\nMessage: ${error.message}`;
    }
    return throwError(errorMensaje);
  }
}
