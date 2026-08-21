import { Injectable } from '@angular/core';
import { HttpClient, HttpHeaders } from '@angular/common/http';
import { Observable,throwError } from 'rxjs';
import { catchError } from 'rxjs/operators';
import { global } from '../global_ssic';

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
