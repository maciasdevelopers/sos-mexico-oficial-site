import { Injectable } from '@angular/core';
import { HttpClient, HttpHeaders } from '@angular/common/http';
import { Observable, throwError } from 'rxjs';
import { catchError } from 'rxjs/operators';
import { global } from '../global_ssic';

@Injectable({
  providedIn: 'root'
})
export class ImpuestosServService {
  public url: string;
  constructor(private _httpClient: HttpClient) {
    this.url = global.urlApi;
  }

//esquemas
  esquemaImpuestosRegistro(impuesto_esquema:any,impuestos_lista:any):Observable<any>{
    let headers = new HttpHeaders().set('Content-Type','application/x-www-form-urlencoded');
    let json = JSON.stringify({"user_token":sessionStorage.getItem('inside_session_code'),"impuesto_esquema":impuesto_esquema,"impuestos_lista":impuestos_lista});
    let parametros = 'json='+json;
    console.log(json);
    return this._httpClient.post(this.url+'contabilidad_catalogoimpuestos_esquema_registro',parametros,{headers:headers}).pipe(catchError(this.handlerError))
  }

  esquemaImpuestosCatalogo():Observable<any>{
    let headers = new HttpHeaders().set('Content-Type','application/x-www-form-urlencoded');
    let json = JSON.stringify({"user_token":sessionStorage.getItem('inside_session_code')});
    let parametros = 'json='+json;
    console.log(json);
    return this._httpClient.post(this.url+'contabilidad_catalogoimpuestos_esquema_catalogo',parametros,{headers:headers}).pipe(catchError(this.handlerError))
  }

  esquemaImpuestosParaVentas():Observable<any>{
    let headers = new HttpHeaders().set('Content-Type','application/x-www-form-urlencoded');
    let json = JSON.stringify({"user_token":sessionStorage.getItem('inside_session_code')});
    let parametros = 'json='+json;
    console.log(json);
    return this._httpClient.post(this.url+'contabilidad_catalogoimpuestos_esquema_catalogo_forventas',parametros,{headers:headers}).pipe(catchError(this.handlerError))
  }

  esquemaImpuestosCatalogoEnabled():Observable<any>{
    let headers = new HttpHeaders().set('Content-Type','application/x-www-form-urlencoded');
    let json = JSON.stringify({"user_token":sessionStorage.getItem('inside_session_code')});
    let parametros = 'json='+json;
    console.log(json);
    return this._httpClient.post(this.url+'contabilidad_catalogoimpuestos_esquema_catalogo_enabled',parametros,{headers:headers}).pipe(catchError(this.handlerError))
  }

  enableEsquemaImpuestos(esquema_token:any):Observable<any>{
    let headers = new HttpHeaders().set('Content-Type','application/x-www-form-urlencoded');
    let json = JSON.stringify({"user_token":sessionStorage.getItem('inside_session_code'),"esquema_token":esquema_token});
    let parametros = 'json='+json;
    console.log(json);
    return this._httpClient.post(this.url+'contabilidad_catalogoimpuestos_esquema_enable',parametros,{headers:headers}).pipe(catchError(this.handlerError))
  }

  disableEsquemaImpuestos(esquema_token:any):Observable<any>{
    let headers = new HttpHeaders().set('Content-Type','application/x-www-form-urlencoded');
    let json = JSON.stringify({"user_token":sessionStorage.getItem('inside_session_code'),"esquema_token":esquema_token});
    let parametros = 'json='+json;
    console.log(json);
    return this._httpClient.post(this.url+'contabilidad_catalogoimpuestos_esquema_disable',parametros,{headers:headers}).pipe(catchError(this.handlerError))
  }

  seleccionarEsquemaImpuestosInfo(esquema_token:any):Observable<any>{
    let headers = new HttpHeaders().set('Content-Type','application/x-www-form-urlencoded');
    let json = JSON.stringify({"user_token":sessionStorage.getItem('inside_session_code'),"esquema_token":esquema_token});
    let parametros = 'json='+json;
    console.log(json);
    return this._httpClient.post(this.url+'contabilidad_catalogoimpuestos_esquema_detalle',parametros,{headers:headers}).pipe(catchError(this.handlerError))
  }

  actualizarEsquemaImpuestosSelected(esquema_token:any,impuesto_esquema:any):Observable<any>{
    let headers = new HttpHeaders().set('Content-Type','application/x-www-form-urlencoded');
    let json = JSON.stringify({"user_token":sessionStorage.getItem('inside_session_code'),"esquema_token":esquema_token,"impuesto_esquema":impuesto_esquema});
    console.log(json)
    let parametros = 'json='+json;
    return this._httpClient.post(this.url+'contabilidad_catalogoimpuestos_esquema_actualizar',parametros,{headers:headers})
    .pipe(catchError(this.handlerError))
  }

  actualizarEsquemaImpuestosAadSelected(esquema_token:any,token_catalogo_impuesto:any):Observable<any>{
    let headers = new HttpHeaders().set('Content-Type','application/x-www-form-urlencoded');
    let json = JSON.stringify({"user_token":sessionStorage.getItem('inside_session_code'),"esquema_token":esquema_token,"token_catalogo_impuesto":token_catalogo_impuesto});
    console.log(json)
    let parametros = 'json='+json;
    return this._httpClient.post(this.url+'contabilidad_catalogoimpuestos_esquema_actualizar_agregar',parametros,{headers:headers})
    .pipe(catchError(this.handlerError))
  }

  actualizarEsquemaImpuestosRemoveSelected(esquema_token:any,token_catalogo_impuesto:any):Observable<any>{
    let headers = new HttpHeaders().set('Content-Type','application/x-www-form-urlencoded');
    let json = JSON.stringify({"user_token":sessionStorage.getItem('inside_session_code'),"esquema_token":esquema_token,"token_catalogo_impuesto":token_catalogo_impuesto});
    console.log(json)
    let parametros = 'json='+json;
    return this._httpClient.post(this.url+'contabilidad_catalogoimpuestos_esquema_actualizar_remove',parametros,{headers:headers})
    .pipe(catchError(this.handlerError))
  }

  papeleraSaveEsquemaImpuestosSelected(esquema_token:any):Observable<any>{
    let headers = new HttpHeaders().set('Content-Type','application/x-www-form-urlencoded');
    let json = JSON.stringify({"user_token":sessionStorage.getItem('inside_session_code'),"esquema_token":esquema_token});
    console.log(json)
    let parametros = 'json='+json;
    return this._httpClient.post(this.url+'contabilidad_catalogoimpuestos_esquema_papelera_save',parametros,{headers:headers}).pipe(catchError(this.handlerError))
  }

  esquemaImpuestosCatalogoEliminados():Observable<any>{
    let headers = new HttpHeaders().set('Content-Type','application/x-www-form-urlencoded');
    let json = JSON.stringify({"user_token":sessionStorage.getItem('inside_session_code')});
    let parametros = 'json='+json;
    console.log(json);
    return this._httpClient.post(this.url+'contabilidad_catalogoimpuestos_esquema_eliminados',parametros,{headers:headers}).pipe(catchError(this.handlerError))
  }

  restaurarEsquemaImpuestosSelected(esquema_token:any):Observable<any>{
    let headers = new HttpHeaders().set('Content-Type','application/x-www-form-urlencoded');
    let json = JSON.stringify({"user_token":sessionStorage.getItem('inside_session_code'),"esquema_token":esquema_token});
    console.log(json)
    let parametros = 'json='+json;
    return this._httpClient.post(this.url+'contabilidad_catalogoimpuestos_esquema_restaurar',parametros,{headers:headers}).pipe(catchError(this.handlerError))
  }

  eliminarPermEsquemaImpuestosSelected(esquema_token:any):Observable<any>{
    let headers = new HttpHeaders().set('Content-Type','application/x-www-form-urlencoded');
    let json = JSON.stringify({"user_token":sessionStorage.getItem('inside_session_code'),"esquema_token":esquema_token});
    console.log(json)
    let parametros = 'json='+json;
    return this._httpClient.post(this.url+'contabilidad_catalogoimpuestos_esquema_eliminar',parametros,{headers:headers}).pipe(catchError(this.handlerError))
  }

//impuestos
  registrarImpuestosCatalogo(impuesto_abreviacion:any,impuesto_concepto:any,impuesto_modulo:any,impuesto_nivel:any,impuesto_clave_sat:any,impuesto_tipo:any,impuesto_exento:any,impuesto_tasa_cuota:any,impuesto_importe:any,
    impuesto_tipo_cambio:any,impuesto_moneda_aplicada:any,impuesto_aplica_sobre:any,impuesto_desglose:any,impuesto_gl_por_pagar_o_cobrar:any,impuesto_gl_efectivamente_pagada_o_cobrada:any,impuesto_observaciones:any):Observable<any>{
    let headers = new HttpHeaders().set('Content-Type','application/x-www-form-urlencoded');
    let json = JSON.stringify({
      "user_token":sessionStorage.getItem('inside_session_code'),
      "impuesto_abreviacion":impuesto_abreviacion,
      "impuesto_concepto":impuesto_concepto,
      "impuesto_modulo":impuesto_modulo,
      "impuesto_nivel":impuesto_nivel,
      "impuesto_clave_sat":impuesto_clave_sat,
      "impuesto_exento":impuesto_exento,
      "impuesto_tipo":impuesto_tipo,
      "impuesto_tasa_cuota":impuesto_tasa_cuota,
      "impuesto_importe":impuesto_importe,
      "tipo_cambio":impuesto_tipo_cambio,
      "moneda_impuesto":impuesto_moneda_aplicada,
      "impuesto_aplica_sobre":impuesto_aplica_sobre,
      "impuesto_desglose":impuesto_desglose,
      "impuesto_gl_por_pagar_o_cobrar":impuesto_gl_por_pagar_o_cobrar,
      "impuesto_gl_efectivamente_pagada_o_cobrada":impuesto_gl_efectivamente_pagada_o_cobrada,
      "impuesto_observaciones":impuesto_observaciones
    });
    let parametros = 'json='+json;
    console.log(json);
    return this._httpClient.post(this.url+'contabilidad_catalogoimpuestos_registrar',parametros,{headers:headers}).pipe(catchError(this.handlerError))
  }

  catalogoGeneralImpuestosTrue():Observable<any>{
    let headers = new HttpHeaders().set('Content-Type','application/x-www-form-urlencoded');
    let json = JSON.stringify({"user_token":sessionStorage.getItem('inside_session_code')});
    let parametros = 'json='+json;
    return this._httpClient.post(this.url+'contabilidad_catalogo_general_impuestos',parametros,{headers:headers})
    .pipe(catchError(this.handlerError))
  }

  catalogoImpuestosTrueDeclaracion():Observable<any>{
    let headers = new HttpHeaders().set('Content-Type','application/x-www-form-urlencoded');
    let json = JSON.stringify({"user_token":sessionStorage.getItem('inside_session_code')});
    let parametros = 'json='+json;
    return this._httpClient.post(this.url+'contabilidad_catalogo_impuestos_declaracion',parametros,{headers:headers})
    .pipe(catchError(this.handlerError))
  }

  catalogoGeneralImpuestosRetencionesTrue():Observable<any>{
    let headers = new HttpHeaders().set('Content-Type','application/x-www-form-urlencoded');
    let json = JSON.stringify({"user_token":sessionStorage.getItem('inside_session_code')});
    let parametros = 'json='+json;
    return this._httpClient.post(this.url+'contabilidad_catalogo_general_impuestos_retenciones',parametros,{headers:headers})
    .pipe(catchError(this.handlerError))
  }

  catalogoGeneralImpuestosTrasladosTrue():Observable<any>{
    let headers = new HttpHeaders().set('Content-Type','application/x-www-form-urlencoded');
    let json = JSON.stringify({"user_token":sessionStorage.getItem('inside_session_code')});
    let parametros = 'json='+json;
    return this._httpClient.post(this.url+'contabilidad_catalogo_general_impuestos_traslados',parametros,{headers:headers})
    .pipe(catchError(this.handlerError))
  }

  catalogoGeneralImpuestosEnabled():Observable<any>{
    let headers = new HttpHeaders().set('Content-Type','application/x-www-form-urlencoded');
    let json = JSON.stringify({"user_token":sessionStorage.getItem('inside_session_code')});
    let parametros = 'json='+json;
    return this._httpClient.post(this.url+'contabilidad_catalogo_general_impuestos_enabled',parametros,{headers:headers})
    .pipe(catchError(this.handlerError))
  }

  enableImpuestoSelected(token_catalogo_impuesto:any):Observable<any>{
    let headers = new HttpHeaders().set('Content-Type','application/x-www-form-urlencoded');
    let json = JSON.stringify({"user_token":sessionStorage.getItem('inside_session_code'),"token_catalogo_impuesto":token_catalogo_impuesto});
    let parametros = 'json='+json;
    console.log(json);
    return this._httpClient.post(this.url+'contabilidad_catalogoimpuestos_enable',parametros,{headers:headers})
    .pipe(catchError(this.handlerError))
  }

  disableImpuestoSelected(token_catalogo_impuesto:any):Observable<any>{
    let headers = new HttpHeaders().set('Content-Type','application/x-www-form-urlencoded');
    let json = JSON.stringify({"user_token":sessionStorage.getItem('inside_session_code'),"token_catalogo_impuesto":token_catalogo_impuesto});
    let parametros = 'json='+json;
    console.log(json);
    return this._httpClient.post(this.url+'contabilidad_catalogoimpuestos_disable',parametros,{headers:headers})
    .pipe(catchError(this.handlerError))
  }

  seleccionarImpuestoInfo(token_catalogo_impuesto:any):Observable<any>{
    let headers = new HttpHeaders().set('Content-Type','application/x-www-form-urlencoded');
    let json = JSON.stringify({"user_token":sessionStorage.getItem('inside_session_code'),"token_catalogo_impuesto":token_catalogo_impuesto});
    let parametros = 'json='+json;
    console.log(json);
    return this._httpClient.post(this.url+'contabilidad_catalogoimpuestos_detalle',parametros,{headers:headers}).pipe(catchError(this.handlerError))
  }

  actualizarPermImpuestoSelected(
    token_catalogo_impuesto:any,
    impuesto_modulo:any,
    impuesto_nivel:any,
    impuesto_clave_sat:any,
    impuesto_tipo:any,
    impuesto_tasa_cuota:any,
    impuesto_importe:any,
    impuesto_tipo_cambio:any,
    impuesto_moneda_aplicada:any,
    impuesto_aplica_sobre:any,
    impuesto_desglose:any,
    impuesto_gl_por_pagar_o_cobrar:any,
    impuesto_gl_efectivamente_pagada_o_cobrada:any,
    impuesto_observaciones:any):Observable<any>{
    let headers = new HttpHeaders().set('Content-Type','application/x-www-form-urlencoded');
    let json = JSON.stringify({"user_token":sessionStorage.getItem('inside_session_code'),"token_catalogo_impuesto":token_catalogo_impuesto,
      "impuesto_modulo":impuesto_modulo,"impuesto_nivel":impuesto_nivel,"impuesto_clave_sat":impuesto_clave_sat,"impuesto_tipo":impuesto_tipo,"impuesto_tasa_cuota":impuesto_tasa_cuota,
      "impuesto_importe":impuesto_importe,"tipo_cambio":impuesto_tipo_cambio,"moneda_impuesto":impuesto_moneda_aplicada,"impuesto_aplica_sobre":impuesto_aplica_sobre,
      "impuesto_desglose":impuesto_desglose,"impuesto_gl_por_pagar_o_cobrar":impuesto_gl_por_pagar_o_cobrar,"impuesto_gl_efectivamente_pagada_o_cobrada":impuesto_gl_efectivamente_pagada_o_cobrada,"impuesto_observaciones":impuesto_observaciones});
    let parametros = 'json='+json;
    console.log(json);
    return this._httpClient.post(this.url+'contabilidad_catalogoimpuestos_actualizar',parametros,{headers:headers})
    .pipe(catchError(this.handlerError))
  }

  papeleraSaveImpuestoSelected(token_catalogo_impuesto:any):Observable<any>{
    let headers = new HttpHeaders().set('Content-Type','application/x-www-form-urlencoded');
    let json = JSON.stringify({"user_token":sessionStorage.getItem('inside_session_code'),"token_catalogo_impuesto":token_catalogo_impuesto});
    console.log(json)
    let parametros = 'json='+json;
    return this._httpClient.post(this.url+'contabilidad_catalogoimpuestos_papelera_save',parametros,{headers:headers})
    .pipe(catchError(this.handlerError))
  }

  catalogoGeneralImpuestosFalse():Observable<any>{
    let headers = new HttpHeaders().set('Content-Type','application/x-www-form-urlencoded');
    let json = JSON.stringify({"user_token":sessionStorage.getItem('inside_session_code')});
    let parametros = 'json='+json;
    return this._httpClient.post(this.url+'contabilidad_catalogoimpuestos_eliminados',parametros,{headers:headers})
    .pipe(catchError(this.handlerError))
  }

  restaurarImpuestoSelected(token_catalogo_impuesto:any):Observable<any>{
    let headers = new HttpHeaders().set('Content-Type','application/x-www-form-urlencoded');
    let json = JSON.stringify({"user_token":sessionStorage.getItem('inside_session_code'),"token_catalogo_impuesto":token_catalogo_impuesto});
    console.log(json)
    let parametros = 'json='+json;
    return this._httpClient.post(this.url+'contabilidad_catalogoimpuestos_restaurar',parametros,{headers:headers})
    .pipe(catchError(this.handlerError))
  }

  eliminarPermImpuestoSelected(token_catalogo_impuesto:any):Observable<any>{
    let headers = new HttpHeaders().set('Content-Type','application/x-www-form-urlencoded');
    let json = JSON.stringify({"user_token":sessionStorage.getItem('inside_session_code'),"token_catalogo_impuesto":token_catalogo_impuesto});
    console.log(json)
    let parametros = 'json='+json;
    return this._httpClient.post(this.url+'contabilidad_catalogoimpuestos_eliminar',parametros,{headers:headers})
    .pipe(catchError(this.handlerError))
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
