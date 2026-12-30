import { Injectable } from '@angular/core';
import { HttpClient, HttpHeaders } from '@angular/common/http';
import { Observable, throwError } from 'rxjs';
import { catchError } from 'rxjs/operators';
import { global } from '../../shared/configuracion/global_ssic';
import { Usuarios } from '../../../modelos/Usuarios';
import { servicioAngularModelo } from '../../../modelos/servicioAngularModelo';
import { fileAngularModelo } from '../../../modelos/fileAngularModelo';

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

  inventariosServiciosNotAutorizados(): Observable<any> {
    let headers = new HttpHeaders().set('Content-Type', 'application/x-www-form-urlencoded'); //cabeceras
    let json = JSON.stringify({ "user_token": sessionStorage.getItem('inside_session_code') });
    //console.log(json);
    let parametros = 'json=' + json;
    return this._httpClient.post(this.url + 'inventarios_catalogos_servicios_no_autorizados', parametros, { headers: headers })
      .pipe(catchError(this.errorHandler));
  }

  solicitarValidateServicio(token_cat_servicios: any): Observable<any> {
    let headers = new HttpHeaders().set('Content-Type', 'application/x-www-form-urlencoded'); //cabeceras
    let json = JSON.stringify({ "user_token": sessionStorage.getItem('inside_session_code'), "token_cat_servicios": token_cat_servicios });
    //console.log(json);
    let parametros = 'json=' + json;
    return this._httpClient.post(this.url + 'inventarios_catalogos_servicios_solicita_valid', parametros, { headers: headers })
      .pipe(catchError(this.errorHandler));
  }

  servicioAutorizar(token_cat_servicios: any): Observable<any> {
    let headers = new HttpHeaders().set('Content-Type', 'application/x-www-form-urlencoded'); //cabeceras
    let json = JSON.stringify({ "user_token": sessionStorage.getItem('inside_session_code'), "token_cat_servicios": token_cat_servicios });
    //console.log(json);
    let parametros = 'json=' + json;
    return this._httpClient.post(this.url + 'inventarios_catalogos_validacion_proceso_servicios', parametros, { headers: headers })
      .pipe(catchError(this.errorHandler));
  }

  serviciosCatalogoGeneral(filtro:any,periodo_inicio:string = '',periodo_fin:string = ''): Observable<any>{
    let data = {"periodo":filtro,"periodo_inicio":periodo_inicio,"periodo_fin":periodo_fin};
    return this._httpClient.post(this.url + 'inventarios_servicios_catalogo_general', data)
    .pipe(catchError(this.errorHandler));
  }

  viewInventariosServEgresosDetalleByCodeBarras(servicio_bar_code: any): Observable<any> {
    let data = {"servicio_bar_code":servicio_bar_code};
    return this._httpClient.post(this.url + 'inventarios_catalogos_detalleservicioegresos', data)
    .pipe(catchError(this.errorHandler));
  }

  getQrServImagen(token_cat_servicios:any):Observable<Blob>{
    let data = {"token_cat_servicios":token_cat_servicios};
    console.log(data);
    return this._httpClient.post(this.url+'inventarios_catalogos_qr_servicio',data, { responseType: 'blob' })// ingresos_catalogos_qr_cliente
    .pipe(catchError(this.errorHandler))
  }
  
  verificarQrServ(
    payload: string,
    contexto: string = 'servicio',
    evento: string = 'consulta'
  ): Observable<any> {
    const data = { payload, contexto, evento };
    return this._httpClient
      .post(this.url + 'inventarios_catalogos_verificar_qr_servicio', data)
      .pipe(catchError(this.errorHandler));
  }

  servEgresosEliminados(): Observable<any> {
    return this._httpClient.post(this.url + 'inventarios_servicios_catalogo_eliminados', null)
    .pipe(catchError(this.errorHandler));
  }

  //procesos relacionados con ventas
  vinculaImpuestoServicio(token_cat_servicio: any, token_cat_impuestos: any): Observable<any> {
    let headers = new HttpHeaders().set('Content-Type', 'application/x-www-form-urlencoded'); //cabeceras
    let json = JSON.stringify({ "user_token": sessionStorage.getItem('inside_session_code'), "token_cat_servicio": token_cat_servicio, "token_cat_impuestos": token_cat_impuestos });
    //console.log(json);
    let parametros = 'json=' + json;
    return this._httpClient.post(this.url + 'ingresos_catalogos_vincimpuestoservicio', parametros, { headers: headers })
      .pipe(catchError(this.errorHandler));
  }

  desvinculaImpuestoServicio(token_cat_servicio: any, token_cat_impuestos: any, imp_art_token: any): Observable<any> {
    let headers = new HttpHeaders().set('Content-Type', 'application/x-www-form-urlencoded'); //cabeceras
    let json = JSON.stringify({
      "user_token": sessionStorage.getItem('inside_session_code'), "token_cat_servicio": token_cat_servicio,
      "token_cat_impuestos": token_cat_impuestos, "imp_art_token": imp_art_token
    });
    //console.log(json);
    let parametros = 'json=' + json;
    return this._httpClient.post(this.url + 'ingresos_catalogos_desvincimpuestoservicio', parametros, { headers: headers })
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
