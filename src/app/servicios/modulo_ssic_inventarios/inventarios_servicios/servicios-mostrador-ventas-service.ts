import { Injectable } from '@angular/core';
import { HttpClient, HttpHeaders } from '@angular/common/http';
import { Observable, throwError } from 'rxjs';
import { catchError } from 'rxjs/operators';
import { global } from '../../shared/configuracion/global_ssic';
import { servicioVentasAngularModelo } from '../../../modelos/servicios/servicioVentasAngularModelo';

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
    let data = {
      "concepto": concepto, 
      "precio": precio,
      "unidad_medida": unidad_medida, 
      "moneda_codigo": moneda_codigo, 
      "impuestos": impuestos
    };
    return this._httpClient.post(this.url + 'inventarios_servicios_mostrador_registro', data)
    .pipe(catchError(this.errorHandler));
  }

  servicioMostradorVentasCatalogo(filtro:any,periodo_inicio:string = '',periodo_fin:string = ''): Observable<any>{
    let data = {"periodo":filtro,"periodo_inicio":periodo_inicio,"periodo_fin":periodo_fin};
    return this._httpClient.post(this.url + 'inventarios_servicios_mostrador_catalogo', data)
    .pipe(catchError(this.errorHandler));
  }

  servicioMostradorVentasDesglose(token_cat_servicios: any): Observable<any> {
    let data = { "token_cat_servicios": token_cat_servicios };
    return this._httpClient.post(this.url + 'inventarios_servicios_mostrador_detalle', data)
    .pipe(catchError(this.errorHandler));
  }

  servicioMostradorVentasActualizar(token_cat_servicios: any, concepto: any, precio: any, unidad_medida: any, moneda_codigo: any): Observable<any> {
    let data = {
      "token_cat_servicios": token_cat_servicios,
      "concepto": concepto, 
      "precio": precio, 
      "moneda_codigo": moneda_codigo, 
      "unidad_medida": unidad_medida
    };
    return this._httpClient.post(this.url + 'inventarios_servicios_mostrador_update', data)
    .pipe(catchError(this.errorHandler));
  }

  servicioMostradorVentasEliminar(token_cat_servicios: any): Observable<any> {
    let data = { "token_cat_servicios": token_cat_servicios };
    return this._httpClient.post(this.url + 'inventarios_servicios_mostrador_enviar_papelera', data)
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
