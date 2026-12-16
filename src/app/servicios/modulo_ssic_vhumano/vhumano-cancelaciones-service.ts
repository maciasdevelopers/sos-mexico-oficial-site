import { Injectable } from '@angular/core';
import { HttpClient, HttpHeaders } from '@angular/common/http';
import { Observable, throwError } from 'rxjs';
import { catchError, shareReplay } from 'rxjs/operators';
import { global } from '../shared/configuracion/global_ssic';

@Injectable({
  providedIn: 'root'
})
export class VhumanoCancelacionesService {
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

  listando_soli_cancelacion_vhum(filtro:any,periodo_inicio:string = '',periodo_fin:string = '') :Observable<any>{
    let data = {"periodo":filtro,"periodo_inicio":periodo_inicio,"periodo_fin":periodo_fin};
    const link = this.url + 'vhumano_cancelaciones_lista_general';
    const cacheKlave = link+'|'+data;
    this.cache.delete(link + '|' + data);

    if (this.cache.has(cacheKlave)) {
      return this.cache.get(cacheKlave)!;
    }

    const peticion$ = this.httpClient.post(link,data).pipe(
      shareReplay(1),
      catchError(err => {
        console.error('Error en la petición:', err);
        return this.handlerError(err);
      })
    );
    this.cache.set(cacheKlave,peticion$);
    return peticion$;
  }

  //nomina en efectivo
  nominaSolicitarCancelacion(nomina:any,contabilizacion:any,observaciones:any):Observable<any>{
    let data = {"nomina":nomina,"solicitud_fecha_contabilizacion":contabilizacion,"solicitud_observaciones":observaciones};
    //console.log(data);
    return this.httpClient.post(this.url+'valor_humano_nomina_solicitar_cancelacion',data)
    .pipe(catchError(this.handlerError));
  }

  solicitud_cancelacion_nomina(token_soli_cancel:any,nomina:any):Observable<any>{
    let data = {"token_soli_cancel":token_soli_cancel,"nomina":nomina};
    //console.log(data);
    return this.httpClient.post(this.url+'valor_humano_nomina_solicitud_cancelacion',data)
    .pipe(catchError(this.handlerError));
  }

  confirma_cancelacion_nomina(token_soli_cancel:any,fecha_contabilizacion:any,comentarios_confirma_cancelacion:any):Observable<any>{
    let json = JSON.stringify({"token_soli_cancel":token_soli_cancel,"fecha_contabilizacion":fecha_contabilizacion,"comentarios_confirma_cancelacion":comentarios_confirma_cancelacion});
    //console.log(json);
    let data = {"token_soli_cancel":token_soli_cancel,"fecha_contabilizacion":fecha_contabilizacion,"comentarios_confirma_cancelacion":comentarios_confirma_cancelacion};
    return this.httpClient.post(this.url+'valor_humano_nomina_confirmar_cancelacion',data).pipe(
      catchError(this.handlerError)
    );
  }

  //nomina en especie
  solicitud_cancelacion_nomina_especie(token_cancel_nomina_especie:any,token_nomina_efectivo:any):Observable<any>{
    let data = {"token_cancel_nomina_especie":token_cancel_nomina_especie,"token_nomina_efectivo":token_nomina_efectivo};
    //console.log(data);
    return this.httpClient.post(this.url+'vhumano_cancelaciones_solicitud_cancelacion_nomina_especie',data)
    .pipe(catchError(this.handlerError));
  }

  confirma_cancelacion_nomina_especie(token_cancel_nomina_especie:any,fecha_contabilizacion:any,comentarios_confirma_cancelacion:any):Observable<any>{
    let json = JSON.stringify({"token_cancel_nomina_especie":token_cancel_nomina_especie,"fecha_contabilizacion":fecha_contabilizacion,"comentarios_confirma_cancelacion":comentarios_confirma_cancelacion});
    //console.log(json);
    let data = {"token_cancel_nomina_especie":token_cancel_nomina_especie,"fecha_contabilizacion":fecha_contabilizacion,"comentarios_confirma_cancelacion":comentarios_confirma_cancelacion};
    return this.httpClient.post(this.url+'egresos_cancelaciones_confirmar_cancelacion_nomina_especie',data).pipe(
      catchError(this.handlerError)
    );
  }

  //asimilados
  asimiladosSolicitarCancelacion(token_reporte_asim:any,contabilizacion:any,observaciones:any):Observable<any>{
    let data = {"token_reporte_asim":token_reporte_asim,"solicitud_fecha_contabilizacion":contabilizacion,"solicitud_observaciones":observaciones};
    //console.log(data);
    return this.httpClient.post(this.url+'valor_humano_asimilados_solicitar_cancelacion',data)
    .pipe(catchError(this.handlerError));
  }
  
  solicitud_cancelacion_asimilados(token_cancel_asimilados:any,token_asimilados:any):Observable<any>{
    let data = {"token_cancel_asimilados":token_cancel_asimilados,"token_asimilados":token_asimilados};
    //console.log(data);
    return this.httpClient.post(this.url+'valor_humano_asimilados_solicitud_cancelacion',data)
    .pipe(catchError(this.handlerError));
  }

  confirma_cancelacion_asimilados(token_cancel_asimilados:any,fecha_contabilizacion:any,comentarios_confirma_cancelacion:any):Observable<any>{
    let json = JSON.stringify({"token_cancel_asimilados":token_cancel_asimilados,"fecha_contabilizacion":fecha_contabilizacion,"comentarios_confirma_cancelacion":comentarios_confirma_cancelacion});
    //console.log(json);
    let data = {"token_cancel_asimilados":token_cancel_asimilados,"fecha_contabilizacion":fecha_contabilizacion,"comentarios_confirma_cancelacion":comentarios_confirma_cancelacion};
    return this.httpClient.post(this.url+'valor_humano_asimilados_confirmar_cancelacion',data).pipe(
      catchError(this.handlerError)
    );
  }

  //aportaciones_seguridad_socia
  aportacionSegSocialSolicitarCancelacion(aportacion_seguridad_social:any,contabilizacion:any,observaciones:any):Observable<any>{
    let data = {"aportacion_seguridad_social":aportacion_seguridad_social,"solicitud_fecha_contabilizacion":contabilizacion,"solicitud_observaciones":observaciones};
    //console.log(data);
    return this.httpClient.post(this.url+'valor_humano_aportaciones_seguridad_social_solicitar_cancelacion',data)
    .pipe(catchError(this.handlerError));
  }

  solicitud_cancelacion_imss(token_soli_cancel:any,aport_ssocial_token:any):Observable<any>{
    let data = {"token_soli_cancel":token_soli_cancel,"aport_ssocial_token":aport_ssocial_token};
    //console.log(data);
    return this.httpClient.post(this.url+'valor_humano_aportaciones_seguridad_social_solicitud_cancelacion',data)
    .pipe(catchError(this.handlerError));
  }

  confirma_cancelacion_imss(token_cancel_imss:any,fecha_contabilizacion:any,comentarios_confirma_cancelacion:any):Observable<any>{
    let json = JSON.stringify({"token_soli_cancel":token_cancel_imss,"fecha_contabilizacion":fecha_contabilizacion,"comentarios_confirma_cancelacion":comentarios_confirma_cancelacion});
    //console.log(json);
    let data = {"token_soli_cancel":token_cancel_imss,"fecha_contabilizacion":fecha_contabilizacion,"comentarios_confirma_cancelacion":comentarios_confirma_cancelacion};
    return this.httpClient.post(this.url+'valor_humano_aportaciones_seguridad_social_confirmar_cancelacion',data).pipe(
      catchError(this.handlerError)
    );
  }

  //impuestos sobre nómina
  isnSolicitarCancelacion(nomi_imp_token:any,contabilizacion:any,observaciones:any):Observable<any>{
    let data = {"nomi_imp_token":nomi_imp_token,"solicitud_fecha_contabilizacion":contabilizacion,"solicitud_observaciones":observaciones};
    //console.log(data);
    return this.httpClient.post(this.url+'valor_humano_isn_solicitar_cancelacion',data)
    .pipe(catchError(this.handlerError));
  }

  solicitud_cancelacion_isn(token_cancel_isn:any,token_isn:any):Observable<any>{
    let data = {"token_soli_cancel":token_cancel_isn,"token_isn":token_isn};
    //console.log(data);
    return this.httpClient.post(this.url+'valor_humano_isn_solicitud_cancelacion',data)
    .pipe(catchError(this.handlerError));
  }

  confirma_cancelacion_isn(token_soli_cancel:any,fecha_contabilizacion:any,comentarios_confirma_cancelacion:any):Observable<any>{
    let json = JSON.stringify({"token_soli_cancel":token_soli_cancel,"fecha_contabilizacion":fecha_contabilizacion,"comentarios_confirma_cancelacion":comentarios_confirma_cancelacion});
    //console.log(json);
    let data = {"token_soli_cancel":token_soli_cancel,"fecha_contabilizacion":fecha_contabilizacion,"comentarios_confirma_cancelacion":comentarios_confirma_cancelacion};
    return this.httpClient.post(this.url+'valor_humano_isn_confirmar_cancelacion',data).pipe(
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
