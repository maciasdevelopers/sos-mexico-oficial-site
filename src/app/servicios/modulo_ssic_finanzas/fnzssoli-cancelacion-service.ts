import { Injectable } from '@angular/core';
import { HttpClient, HttpHeaders } from '@angular/common/http';
import { ConnectableObservable, Observable, throwError } from 'rxjs';
import { catchError, shareReplay } from 'rxjs/operators';
import { global } from '../shared/configuracion/global_ssic';

@Injectable({
  providedIn: 'root'
})
export class FNZSSoliCancelacionService {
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
  
  listando_solicitudes_cancelacion(filtro:any,periodo_inicio:string = '',periodo_fin:string = '') :Observable<any>{
    let data = {"periodo":filtro,"periodo_inicio":periodo_inicio,"periodo_fin":periodo_fin};
    const link = this.url + 'finanzas_orden_pago_solicitudes_de_cancelacion';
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

  actualiza_solicitud_de_cancelacion(cancel_soli_token:string) :Observable<any>{
    let data = {"cancel_soli_token":cancel_soli_token};
    //console.log(data);
    return this.httpClient.post(this.url+'finanzas_orden_pago_actualiza_solicitud_de_cancelacion',data)
    .pipe(catchError(this.handlerError));
  }

  solicitud_cancelacion_pago(token_cancel_solip:string,token_pagos:string):Observable<any>{
    let data = {"token_cancel_solip":token_cancel_solip,"token_pagos":token_pagos};
    //console.log(data);
    return this.httpClient.post(this.url+'finanzas_orden_pago_solicitud_cancelacion_pago',data)
    .pipe(catchError(this.handlerError));
  }

  confirma_cancelacion_pago(cancel_soli_token:string,afectar_ordenes_pago:boolean,fecha_contabilizacion:string,comentarios_confirma_cancelacion:string):Observable<any>{
    let json = JSON.stringify({
      "cancel_soli_token":cancel_soli_token,
      "afectar_ordenes_pago":afectar_ordenes_pago,
      "fecha_contabilizacion":fecha_contabilizacion,
      "comentarios_confirma_cancelacion":comentarios_confirma_cancelacion
    });
    //console.log(json);
    let data = {"cancel_soli_token":cancel_soli_token,"afectar_ordenes_pago":afectar_ordenes_pago,"fecha_contabilizacion":fecha_contabilizacion,"comentarios_confirma_cancelacion":comentarios_confirma_cancelacion};
    return this.httpClient.post(this.url+'finanzas_orden_pago_confirmar_cancelacion_pago',data).pipe(
      catchError(this.handlerError)
    );
  }

  solicitud_cancelacion_orden_pago(token_cancel_soliordp:any,token_orden_pago:any):Observable<any>{
    let data = {"token_cancel_soliordp":token_cancel_soliordp,"token_orden_pago":token_orden_pago};
    //console.log(data);
    return this.httpClient.post(this.url+'finanzas_orden_pago_solicitud_cancelacion_orden_pago',data)
    .pipe(catchError(this.handlerError));
  }

  confirma_cancelacion_orden_pago(token_cancel_soliordp:any,fecha_contabilizacion:any,comentarios_confirma_cancelacion:any):Observable<any>{
    let json = JSON.stringify({"token_cancel_soliordp":token_cancel_soliordp,"fecha_contabilizacion":fecha_contabilizacion,"comentarios_confirma_cancelacion":comentarios_confirma_cancelacion});
    //console.log(json);
    let data = {"token_cancel_soliordp":token_cancel_soliordp,"fecha_contabilizacion":fecha_contabilizacion,"comentarios_confirma_cancelacion":comentarios_confirma_cancelacion};
    return this.httpClient.post(this.url+'finanzas_orden_pago_confirmar_cancelacion_orden_pago',data).pipe(
      catchError(this.handlerError)
    );
  }

  solicitud_cancelacion_reembolso_orden_pago(token_cancel_reem:any,reem_cancel_main_token:any,reem_cancel_soli_token:any,reem_cancel_compra_vinc_token:any):Observable<any>{
    let data = {
      "token_cancel_reem":token_cancel_reem,
      "reem_token":reem_cancel_main_token,
      "reem_soli_token":reem_cancel_soli_token,
      "compra_token":reem_cancel_compra_vinc_token
    };
    return this.httpClient.post(this.url+'finanzas_orden_pago_solicitud_cancelacion_reembolso_orden_pago',data)
    .pipe(catchError(this.handlerError));
  }

  confirma_cancelacion_reembolso_orden_pago(ordenes_de_pago:any,token_cancel_reem:any,fecha_contabilizacion:any,comentarios_confirma_cancelacion:any):Observable<any>{
    let json = JSON.stringify({"ordenes_de_pago":ordenes_de_pago,"token_cancel_reem":token_cancel_reem,"fecha_contabilizacion":fecha_contabilizacion,"comentarios_confirma_cancelacion":comentarios_confirma_cancelacion});
    //console.log(json);
    let data = {"ordenes_de_pago":ordenes_de_pago,"token_cancel_reem":token_cancel_reem,"fecha_contabilizacion":fecha_contabilizacion,"comentarios_confirma_cancelacion":comentarios_confirma_cancelacion};
    return this.httpClient.post(this.url+'finanzas_orden_pago_confirmar_cancelacion_reembolso_orden_pago',data).pipe(
      catchError(this.handlerError)
    );
  }

  solicitud_cancelacion_mcp(token_cancel_mcp:any,movimiento_cp_token:any):Observable<any>{
    let data = {"token_cancel_mcp":token_cancel_mcp,"movimiento_cp_token":movimiento_cp_token};
    //console.log(data);
    return this.httpClient.post(this.url+'finanzas_orden_pago_solicitud_cancelacion_mcp',data)
    .pipe(catchError(this.handlerError));
  }

  confirma_cancelacion_mcp(token_cancel_mcp:any,movimiento_cp_token:any,fecha_contabilizacion:any,observaciones:any):Observable<any>{
    let json = JSON.stringify({"token_cancel_mcp":token_cancel_mcp,"movimiento_cp_token":movimiento_cp_token,"fecha_contabilizacion":fecha_contabilizacion,"observaciones":observaciones});
    //console.log(json);
    let data = {
      "token_cancel_mcp":token_cancel_mcp,
      "movimiento_cp_token":movimiento_cp_token,
      "fecha_contabilizacion":fecha_contabilizacion,
      "observaciones":observaciones
    };
    return this.httpClient.post(this.url+'finanzas_orden_pago_confirmar_cancelacion_mcp',data).pipe(
      catchError(this.handlerError)
    );
  }

  solicitud_cancelacion_anticipo(token_cancel_soliant:string,anticipo_uuid:string):Observable<any>{
    let data = {"token_cancel_soliant":token_cancel_soliant,"anticipo_uuid":anticipo_uuid};
    //console.log(data);
    return this.httpClient.post(this.url+'finanzas_orden_pago_solicitud_cancelacion_anticipo',data)
    .pipe(catchError(this.handlerError));
  }

  confirma_cancelacion_anticipo(token_cancel_soliant:string,fecha_contabilizacion:string,comentarios_confirma_cancelacion:string):Observable<any>{
    let json = JSON.stringify({"token_cancel_soliant":token_cancel_soliant,"fecha_contabilizacion":fecha_contabilizacion,"comentarios_confirma_cancelacion":comentarios_confirma_cancelacion});
    //console.log(json);
    let data = {"token_cancel_soliant":token_cancel_soliant,"fecha_contabilizacion":fecha_contabilizacion,"comentarios_confirma_cancelacion":comentarios_confirma_cancelacion};
    return this.httpClient.post(this.url+'finanzas_orden_pago_confirmar_cancelacion_anticipo',data).pipe(
      catchError(this.handlerError)
    );
  }

  solicitud_cancelacion_movimiento_acreedor(token_cancel_soli_acr_mov:string,token_acre_mov:string):Observable<any>{
    let data = {"token_cancel_soli_acr_mov":token_cancel_soli_acr_mov,"token_acre_mov":token_acre_mov};
    //console.log(data);
    return this.httpClient.post(this.url+'finanzas_acreedor_movimiento_solicitud_cancelacion',data)
    .pipe(catchError(this.handlerError));
  }

  confirma_cancelacion_movimiento_acreedor(token_cancel_soli_acr_mov:string,fecha_contabilizacion:string,comentarios_confirma_cancelacion:string):Observable<any>{
    let json = JSON.stringify({"token_cancel_soli_acr_mov":token_cancel_soli_acr_mov,"fecha_contabilizacion":fecha_contabilizacion,"comentarios_confirma_cancelacion":comentarios_confirma_cancelacion});
    //console.log(json);
    let data = {"token_cancel_soli_acr_mov":token_cancel_soli_acr_mov,"fecha_contabilizacion":fecha_contabilizacion,"comentarios_confirma_cancelacion":comentarios_confirma_cancelacion};
    return this.httpClient.post(this.url+'finanzas_acreedor_movimiento_confirmar_cancelacion',data).pipe(
      catchError(this.handlerError)
    );
  }

  solicitud_cancelacion_movimiento_deudor(token_cancel_soli_deu_mov:string,token_deu_mov:string):Observable<any>{
    let data = {"token_cancel_soli_deu_mov":token_cancel_soli_deu_mov,"token_deu_mov":token_deu_mov};
    //console.log(data);
    return this.httpClient.post(this.url+'finanzas_deudor_movimiento_solicitud_cancelacion',data)
    .pipe(catchError(this.handlerError));
  }

  confirma_cancelacion_movimiento_deudor(token_cancel_soli_deu_mov:string,fecha_contabilizacion:string,comentarios_confirma_cancelacion:string):Observable<any>{
    let json = JSON.stringify({"token_cancel_soli_deu_mov":token_cancel_soli_deu_mov,"fecha_contabilizacion":fecha_contabilizacion,"comentarios_confirma_cancelacion":comentarios_confirma_cancelacion});
    //console.log(json);
    let data = {"token_cancel_soli_deu_mov":token_cancel_soli_deu_mov,"fecha_contabilizacion":fecha_contabilizacion,"comentarios_confirma_cancelacion":comentarios_confirma_cancelacion};
    return this.httpClient.post(this.url+'finanzas_deudor_movimiento_confirmar_cancelacion',data).pipe(
      catchError(this.handlerError)
    );
  }

  //nominas
  solicitud_cancelacion_pago_nomina(token_cancel_solip:string,token_pagos:string):Observable<any>{
    let data = {"token_cancel_solip":token_cancel_solip,"token_pagos":token_pagos};
    //console.log(data);
    return this.httpClient.post(this.url+'finanzas_orden_dispersion_nomina_pago_solicitud_cancelacion',data)
    .pipe(catchError(this.handlerError));
  }

  confirmar_cancelacion_pago_nomina(cancel_soli_token:string,afectar_ordenes_pago:boolean,fecha_contabilizacion:string,comentarios_confirma_cancelacion:string):Observable<any>{
    let json = JSON.stringify({"cancel_soli_token":cancel_soli_token,"afectar_ordenes_pago":afectar_ordenes_pago,"fecha_contabilizacion":fecha_contabilizacion,"comentarios_confirma_cancelacion":comentarios_confirma_cancelacion});
    //console.log(json);
    let data = {"cancel_soli_token":cancel_soli_token,"afectar_ordenes_pago":afectar_ordenes_pago,"fecha_contabilizacion":fecha_contabilizacion,"comentarios_confirma_cancelacion":comentarios_confirma_cancelacion};
    return this.httpClient.post(this.url+'finanzas_orden_dispersion_nomina_pago_confirmar_cancelacion',data)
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
