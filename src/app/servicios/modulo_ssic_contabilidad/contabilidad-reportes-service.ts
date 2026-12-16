import { Injectable } from '@angular/core';
import { HttpClient, HttpHeaders } from '@angular/common/http';
import { Observable,throwError } from 'rxjs';
import { catchError } from 'rxjs/operators';
import { global } from '../shared/configuracion/global_ssic';

@Injectable({
  providedIn: 'root'
})

export class ContabilidadReportesService {
  public url:string;
  httpOptions = {
    Headers: new HttpHeaders({
      'Content-type': 'Aplication/json'
    })
  }

  constructor(public httpcliente:HttpClient) {
    this.url = global.urlApi;
  }
  
  //Compras relacionadas a CFDI
  reporte_de_compras_cfdi(filtro: any, periodo_inicio: string = '', periodo_fin: string = ''): Observable<any> {
    let data = {"periodo": filtro,"periodo_inicio": periodo_inicio,"periodo_fin": periodo_fin};
    return this.httpcliente.post(this.url+'contabilidad_reporte_de_compras_cfdi',data)
    .pipe(catchError(this.handlerError));
  }

  reporte_de_contabilidad_by_cfdi(cfdi_complemento_uuid:string): Observable<any> {
    let data = {"cfdi_complemento_uuid": cfdi_complemento_uuid};
    return this.httpcliente.post(this.url+'contabilidad_reporte_de_contabilidad_by_cfdi',data)
    .pipe(catchError(this.handlerError));
  }

  //Compras no relacionadas a CFDI
  reporte_de_compras_no_cfdi(filtro: any, periodo_inicio: string = '', periodo_fin: string = ''): Observable<any> {
    let data = {"periodo": filtro,"periodo_inicio": periodo_inicio,"periodo_fin": periodo_fin};
    return this.httpcliente.post(this.url+'contabilidad_reporte_de_compras_no_cfdi',data)
    .pipe(catchError(this.handlerError));
  }
  
  //Nóminas
  reporte_de_nominas_cfdi(filtro: any, periodo_inicio: string = '', periodo_fin: string = ''): Observable<any> {
    let data = {"periodo": filtro,"periodo_inicio": periodo_inicio,"periodo_fin": periodo_fin};
    return this.httpcliente.post(this.url+'contabilidad_reporte_de_nominas_cfdi',data)
    .pipe(catchError(this.handlerError));
  }
  
  //Impuestos Sobre nómina
  reporte_de_isn_cfdi(filtro: any, periodo_inicio: string = '', periodo_fin: string = ''): Observable<any> {
    let data = {"periodo": filtro,"periodo_inicio": periodo_inicio,"periodo_fin": periodo_fin};
    return this.httpcliente.post(this.url+'contabilidad_reporte_de_isn_cfdi',data)
    .pipe(catchError(this.handlerError));
  }
  
  //Aportaciones de seguridad social
  reporte_de_imss_cfdi(filtro: any, periodo_inicio: string = '', periodo_fin: string = ''): Observable<any> {
    let data = {"periodo": filtro,"periodo_inicio": periodo_inicio,"periodo_fin": periodo_fin};
    return this.httpcliente.post(this.url+'contabilidad_reporte_de_imss_cfdi',data)
    .pipe(catchError(this.handlerError));
  }
  
  //Depreciaciones
  reporte_de_depreciaciones(filtro: any, periodo_inicio: string = '', periodo_fin: string = ''): Observable<any> {
    let data = {"periodo": filtro,"periodo_inicio": periodo_inicio,"periodo_fin": periodo_fin};
    return this.httpcliente.post(this.url+'contabilidad_reporte_de_depreciaciones',data)
    .pipe(catchError(this.handlerError));
  }
  
  //Amortizaciones
  reporte_de_amortizaciones(filtro: any, periodo_inicio: string = '', periodo_fin: string = ''): Observable<any> {
    let data = {"periodo": filtro,"periodo_inicio": periodo_inicio,"periodo_fin": periodo_fin};
    return this.httpcliente.post(this.url+'contabilidad_reporte_de_amortizaciones',data)
    .pipe(catchError(this.handlerError));
  }
  
  //Pagos
  reporte_de_pagos_cfdi(filtro: any, periodo_inicio: string = '', periodo_fin: string = ''): Observable<any> {
    let data = {"periodo": filtro,"periodo_inicio": periodo_inicio,"periodo_fin": periodo_fin};
    return this.httpcliente.post(this.url+'contabilidad_reporte_de_pagos_cfdi',data)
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
