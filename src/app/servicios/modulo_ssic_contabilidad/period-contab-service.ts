import { Injectable } from '@angular/core';
import { HttpClient, HttpHeaders } from '@angular/common/http';
import { Observable,throwError } from 'rxjs';
import { catchError } from 'rxjs/operators';
import { global } from '../shared/configuracion/global_ssic'; 
import { periodoContableModelo } from '../../modelos/infoContable/periodoContableModelo';

@Injectable({
  providedIn: 'root'
})
export class PeriodContabService {
  public url:string;
  httpOptions = {
    Headers: new HttpHeaders({
      'Content-type': 'Aplication/json'
    })
  }

  constructor(public httpcliente:HttpClient) {
    this.url = global.urlApi;
  }

  periodoContableRegistrar(modelPerCont:periodoContableModelo):Observable<any>{
    let data = {
      "ejercicio":modelPerCont.ejercicio, 
      "mes":modelPerCont.mes, 
      "modulo":modelPerCont.modulo, 
      "tipoPeriodo":modelPerCont.tipoPeriodo,
      "subperiodo":modelPerCont.subperiodo,
      "periodo_fecha_inicio":modelPerCont.periodo_fecha_inicio,
      "periodo_fecha_fin":modelPerCont.periodo_fecha_fin,
      "fecha_estimada_cierre":modelPerCont.fecha_estimada_cierre,
      "observaciones":modelPerCont.observaciones 
    };
    console.log(data);
    return this.httpcliente.post(this.url+'contabilidad_periodos_contables_registrar',data)
    .pipe(catchError(this.handlerError));
  }

  periodosContablesLista(filtro:any,periodo_inicio:string = '',periodo_fin:string = ''): Observable<any>{
    let data = {"periodo":filtro,"periodo_inicio":periodo_inicio,"periodo_fin":periodo_fin};
    return this.httpcliente.post(this.url+'contabilidad_periodos_contables_catalogo',data)
    .pipe(catchError(this.handlerError));
  }

  periodoContableBloquear(token_periodo:string): Observable<any>{
    let data = {"token_periodo":token_periodo};
    return this.httpcliente.post(this.url+'contabilidad_periodos_contables_bloquear',data)
    .pipe(catchError(this.handlerError));
  }

  periodoContableCerrar(token_periodo:string): Observable<any>{
    let data = {"token_periodo":token_periodo};
    return this.httpcliente.post(this.url+'contabilidad_periodos_contables_cerrar',data)
    .pipe(catchError(this.handlerError));
  }

  periodoContableAbrir(token_periodo:string): Observable<any>{
    let data = {"token_periodo":token_periodo};
    return this.httpcliente.post(this.url+'contabilidad_periodos_contables_abrir',data)
    .pipe(catchError(this.handlerError));
  }

  periodoContableReabrir(token_periodo:string): Observable<any>{
    let data = {"token_periodo":token_periodo};
    return this.httpcliente.post(this.url+'contabilidad_periodos_contables_reabrir',data)
    .pipe(catchError(this.handlerError));
  }

  periodoContableEnviarAPapelera(token_periodo:string): Observable<any>{
    let data = {"token_periodo":token_periodo};
    return this.httpcliente.post(this.url+'contabilidad_periodos_contables_delete_to_papelera',data)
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
