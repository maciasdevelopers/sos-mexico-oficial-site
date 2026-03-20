import { Injectable } from '@angular/core';
import { HttpClient, HttpHeaders } from '@angular/common/http';
import { Observable, throwError } from 'rxjs';
import { catchError, shareReplay } from 'rxjs/operators';
import { global } from '../global_ssic';
import { Usuarios } from '../../modelos/Usuarios';

@Injectable({
  providedIn: 'root'
})
export class NominaDispersionService {
  public url: string;
  private cache = new Map<string, Observable<any>>();
  httpOptions = {
    Headers: new HttpHeaders({
      'Content-Type': 'application/json'
    })
  }

  constructor(private httpClient: HttpClient) {
    this.url = global.urlApi;
  }

//general
  lista_general_ordenes_dispersion(filtro:any,periodo_inicio:string = '',periodo_fin:string = '') :Observable<any>{
    let json = JSON.stringify({"periodo":filtro,"periodo_inicio":periodo_inicio,"periodo_fin":periodo_fin});
    console.log(json);
    let data = {"periodo":filtro,"periodo_inicio":periodo_inicio,"periodo_fin":periodo_fin};
    return this.httpClient.post(this.url+'finanzas_orden_dispersion_lista_general',data).pipe(
      catchError(this.handlerError)
    );
  }

//pendientes
  lista_pendientes_ordenes_dispersion(filtro:any,periodo_inicio:string = '',periodo_fin:string = '') :Observable<any>{
    let json = JSON.stringify({"periodo":filtro,"periodo_inicio":periodo_inicio,"periodo_fin":periodo_fin});
    console.log(json);
    let data = {"periodo":filtro,"periodo_inicio":periodo_inicio,"periodo_fin":periodo_fin};
    return this.httpClient.post(this.url+'finanzas_orden_dispersion_lista_pendientes_mes',data).pipe(
      catchError(this.handlerError)
    );
  }

//liberedas
  lista_liberadas_ordenes_dispersion(filtro:any,periodo_inicio:string = '',periodo_fin:string = '') :Observable<any>{
    let json = JSON.stringify({"periodo":filtro,"periodo_inicio":periodo_inicio,"periodo_fin":periodo_fin});
    console.log(json);
    let data = {"periodo":filtro,"periodo_inicio":periodo_inicio,"periodo_fin":periodo_fin};
    return this.httpClient.post(this.url+'finanzas_orden_dispersion_lista_liberadas_mes',data).pipe(
      catchError(this.handlerError)
    );
  }

//liberedas
  lista_concluidas_ordenes_dispersion(filtro:any,periodo_inicio:string = '',periodo_fin:string = '') :Observable<any>{
    let json = JSON.stringify({"periodo":filtro,"periodo_inicio":periodo_inicio,"periodo_fin":periodo_fin});
    console.log(json);
    let data = {"periodo":filtro,"periodo_inicio":periodo_inicio,"periodo_fin":periodo_fin};
    return this.httpClient.post(this.url+'finanzas_orden_dispersion_lista_concluidas_mes',data).pipe(
      catchError(this.handlerError)
    );
  }

//pagos realizados
  lista_general_ordenes_pagosMes():Observable<any>{
    let headers = new HttpHeaders().set('Content-Type','application/x-www-form-urlencoded');
    let json = JSON.stringify({"user_token":sessionStorage.getItem('inside_session_code')});
    console.log(json);
    let parametros = 'json='+json;
    return this.httpClient.post(this.url+'finanzas_orden_dispersion_lista_pagos_done',parametros, {headers: headers}).pipe(
      catchError(this.handlerError)
    );
  }

  catalogoNominaTrabajadores(): Observable<any>{
    let headers = new HttpHeaders().set('Content-Type','application/x-www-form-urlencoded'); //cabeceras
    let json = JSON.stringify({"user_token":sessionStorage.getItem('inside_session_code')});
    console.log(json);
    let parametros = 'json='+json;
    return this.httpClient.post(this.url+'finanzas_orden_dispersion_catalogo_trabajadores',parametros, {headers: headers}).pipe(
      catchError(this.handlerError)
    );
  }

  dispersion_pagos_trabajador(token_empleado_vhum:any): Observable<any>{
    let headers = new HttpHeaders().set('Content-Type','application/x-www-form-urlencoded'); //cabeceras
    let json = JSON.stringify({"user_token":sessionStorage.getItem('inside_session_code'),"token_empleado_vhum":token_empleado_vhum});
    console.log(json);
    let parametros = 'json='+json;
    return this.httpClient.post(this.url+'finanzas_orden_dispersion_lista_pagos_trabajador',parametros, {headers: headers}).pipe(
      catchError(this.handlerError)
    );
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
