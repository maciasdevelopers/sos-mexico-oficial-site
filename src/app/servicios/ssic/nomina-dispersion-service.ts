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
    let data = {"periodo":filtro,"periodo_inicio":periodo_inicio,"periodo_fin":periodo_fin};
    return this.httpClient.post(this.url+'finanzas_orden_dispersion_lista_general',data).pipe(
      catchError(this.handlerError)
    );
  }

  ordenDispersionEfectivoSolicitarCancelacion(orden_dispersion:any,contabilizacion:any,observaciones:any):Observable<any>{
    let data = {"orden_dispersion":orden_dispersion,"solicitud_fecha_contabilizacion":contabilizacion,"solicitud_observaciones":observaciones};
    console.log(data);
    return this.httpClient.post(this.url+'finanzas_orden_dispersion_nomina_efectivo_solicitar_cancelacion',data)
    .pipe(catchError(this.handlerError));
  }

  ordenDispersionEspecieSolicitarCancelacion(orden_dispersion:any,contabilizacion:any,observaciones:any):Observable<any>{
    let data = {"orden_dispersion":orden_dispersion,"solicitud_fecha_contabilizacion":contabilizacion,"solicitud_observaciones":observaciones};
    console.log(data);
    return this.httpClient.post(this.url+'finanzas_orden_dispersion_nomina_especie_solicitar_cancelacion',data)
    .pipe(catchError(this.handlerError));
  }

//pendientes
  lista_pendientes_ordenes_dispersion(filtro:any,periodo_inicio:string = '',periodo_fin:string = '') :Observable<any>{
    let data = {"periodo":filtro,"periodo_inicio":periodo_inicio,"periodo_fin":periodo_fin};
    return this.httpClient.post(this.url+'finanzas_orden_dispersion_lista_pendientes',data).pipe(
      catchError(this.handlerError)
    );
  }

//liberadas
  lista_liberadas_ordenes_dispersion(filtro:any,periodo_inicio:string = '',periodo_fin:string = '') :Observable<any>{
    let data = {"periodo":filtro,"periodo_inicio":periodo_inicio,"periodo_fin":periodo_fin};
    return this.httpClient.post(this.url+'finanzas_orden_dispersion_lista_liberadas',data).pipe(
      catchError(this.handlerError)
    );
  }

//concluidas
  lista_concluidas_ordenes_dispersion(filtro:any,periodo_inicio:string = '',periodo_fin:string = '') :Observable<any>{
    let data = {"periodo":filtro,"periodo_inicio":periodo_inicio,"periodo_fin":periodo_fin};
    return this.httpClient.post(this.url+'finanzas_orden_dispersion_lista_concluidas',data).pipe(
      catchError(this.handlerError)
    );
  }

//pagos realizados
  lista_general_ordenes_pagos(filtro:any,periodo_inicio:string = '',periodo_fin:string = ''):Observable<any>{
    let data = {"periodo":filtro,"periodo_inicio":periodo_inicio,"periodo_fin":periodo_fin};
    return this.httpClient.post(this.url+'finanzas_orden_dispersion_lista_pagos_done',data).pipe(
      catchError(this.handlerError)
    );
  }

  catalogoNominaTrabajadores(filtro:any,periodo_inicio:string = '',periodo_fin:string = ''): Observable<any>{
    let data = {"periodo":filtro,"periodo_inicio":periodo_inicio,"periodo_fin":periodo_fin};
    return this.httpClient.post(this.url+'finanzas_orden_dispersion_catalogo_trabajadores',data).pipe(
      catchError(this.handlerError)
    );
  }

  dispersion_pagos_trabajador(token_empleado_vhum:any): Observable<any>{
    let data = {"token_empleado_vhum":token_empleado_vhum};
    return this.httpClient.post(this.url+'finanzas_orden_dispersion_lista_pagos_trabajador',data)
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
