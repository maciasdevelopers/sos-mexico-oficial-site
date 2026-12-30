import { Injectable } from '@angular/core';
import { HttpClient, HttpHeaders } from '@angular/common/http';
import { Observable, throwError } from 'rxjs';
import { catchError } from 'rxjs/operators';
import { global } from '../../shared/configuracion/global_ssic';
import { servicioAngularModelo } from '../../../modelos/servicioAngularModelo';

@Injectable({
  providedIn: 'root'
})
export class ServiciosVentasService {
  public url: string;
  httpOptions = {
    Headers: new HttpHeaders({
      'Content-Type': 'application/json'
    })
  }

  constructor(private _httpClient: HttpClient) {
    this.url = global.urlApi;
  }
  
  servicioVentasRegistro(concepto: any, precio: any, unidad_medida: any, moneda_token: any, impuestos: any): Observable<any> {
    let headers = new HttpHeaders().set('Content-Type', 'application/x-www-form-urlencoded'); //cabeceras
    let json: any = JSON.stringify({
      "user_token": sessionStorage.getItem('inside_session_code'), "concepto": concepto, "precio": precio,
      "unidad_medida": unidad_medida, "moneda_codigo": moneda_token, "impuestos": impuestos
    });
    //console.log(json);
    let parametros = 'json=' + json;
    //createarticulo_asociados
    return this._httpClient.post(this.url + 'inventarios_servicios_ventas_registrar', parametros, { headers: headers })
      .pipe(catchError(this.errorHandler));
  }

  servicioVentasCatalogo(): Observable<any> {
    let headers = new HttpHeaders().set('Content-Type', 'application/x-www-form-urlencoded'); //cabeceras
    let json = JSON.stringify({ "user_token": sessionStorage.getItem('inside_session_code') });
    //console.log(json);
    let parametros = 'json=' + json;
    return this._httpClient.post(this.url + 'inventarios_servicios_ventas_catalogo', parametros, { headers: headers })
      .pipe(catchError(this.errorHandler));
  }

  servicioVentasDesglose(servicio_token: string): Observable<any> {
    let data = { "servicio_token": servicio_token };
    //console.log(data);
    return this._httpClient.post(this.url + 'inventarios_servicios_ventas_detalle', data)
    .pipe(catchError(this.errorHandler));
  }

  servicioVentasActualizar(
    token_cat_servicio: any, 
    concepto: any, 
    clasificacion: any, 
    genero: any, 
    clave_sat: any, 
    unidad_medida_clave: any, 
    vinc_prov_update: any, 
    vinc_prov_delete: any,  
    nuevo_proveedor: any
  ): Observable<any> {
    let data = {
      "token_cat_servicio": token_cat_servicio, 
      "concepto": concepto, 
      "clasificacion": clasificacion, 
      "genero": genero,
      "clave_sat": clave_sat, 
      "unidad_medida_clave": unidad_medida_clave, 
      "vinc_prov_update": vinc_prov_update, 
      "vinc_prov_delete": vinc_prov_delete,  
      "nuevo_proveedor": nuevo_proveedor
    };
    return this._httpClient.post(this.url + 'inventarios_servicios_ventas_update', data)
    .pipe(catchError(this.errorHandler));
  }

  servicioVentasEliminar(token_servicio: any): Observable<any> {
    let data = { "token_servicio": token_servicio };
    return this._httpClient.post(this.url + 'inventarios_servicios_ventas_enviar_papelera', data)
    .pipe(catchError(this.errorHandler));
  }

  servicioVentasRestaurar(token_servicio: any): Observable<any> {
    let data = {"token_servicio": token_servicio};
    return this._httpClient.post(this.url + 'inventarios_servicios_compras_restaurar', data)
    .pipe(catchError(this.errorHandler));
  }

  servicioVentasDeletePerm(token_servicio: any): Observable<any> {
    let data = { "token_servicio": token_servicio };
    return this._httpClient.post(this.url + 'inventarios_servicios_ventas_delete_perm', data)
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
