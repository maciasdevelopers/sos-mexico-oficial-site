import { Injectable } from '@angular/core';
import { HttpClient, HttpHeaders } from '@angular/common/http';
import { Observable, throwError } from 'rxjs';
import { catchError } from 'rxjs/operators';
import { InterfProductos } from '../../interfaces/interf-productos';
import { global } from '../global_ssic';
import { Usuarios } from '../../modelos/Usuarios';

@Injectable({
  providedIn: 'root'
})
export class ImpuestosServService {
  public url: string;
  constructor(private _httpClient: HttpClient) {
    this.url = global.urlApi;
  }

  registrarImpuestosCatalogo(impuesto_abreviacion:any,impuesto_concepto:any,impuesto_modulo:any,impuesto_nivel:any,impuesto_clave_sat:any,impuesto_tipo:any,impuesto_tasa_cuota:any,impuesto_importe:any,
    impuesto_tipo_cambio:any,impuesto_moneda_aplicada:any,impuesto_aplica_sobre:any,impuesto_desglose:any,impuesto_gl_por_pagar_o_cobrar:any,impuesto_gl_efectivamente_pagada_o_cobrada:any,impuesto_observaciones:any):Observable<any>{
    let headers = new HttpHeaders().set('Content-Type','application/x-www-form-urlencoded');
    let json = JSON.stringify({"user_token":sessionStorage.getItem('inside_session_code'),"impuesto_abreviacion":impuesto_abreviacion,"impuesto_concepto":impuesto_concepto,
      "impuesto_modulo":impuesto_modulo,"impuesto_nivel":impuesto_nivel,"impuesto_clave_sat":impuesto_clave_sat,"impuesto_tipo":impuesto_tipo,"impuesto_tasa_cuota":impuesto_tasa_cuota,
      "impuesto_importe":impuesto_importe,"tipo_cambio":impuesto_tipo_cambio,"moneda_impuesto":impuesto_moneda_aplicada,"impuesto_aplica_sobre":impuesto_aplica_sobre,
      "impuesto_desglose":impuesto_desglose,"impuesto_gl_por_pagar_o_cobrar":impuesto_gl_por_pagar_o_cobrar,"impuesto_gl_efectivamente_pagada_o_cobrada":impuesto_gl_efectivamente_pagada_o_cobrada,"impuesto_observaciones":impuesto_observaciones});
    let parametros = 'json='+json;
    console.log(json);
    return this._httpClient.post(this.url+'contabilidad_catalogoimpuestos_registrar',parametros,{headers:headers}).pipe(catchError(this.handlerError))
  }

  seleccionarImpuestoInfo(token_cat_impuestos:any):Observable<any>{
    let headers = new HttpHeaders().set('Content-Type','application/x-www-form-urlencoded');
    let json = JSON.stringify({"user_token":sessionStorage.getItem('inside_session_code'),"token_catalogo_impuesto":token_cat_impuestos});
    let parametros = 'json='+json;
    console.log(json);
    return this._httpClient.post(this.url+'contabilidad_catalogoimpuestos_detalle',parametros,{headers:headers}).pipe(catchError(this.handlerError))
  }

  catalogoGeneralImpuestosTrue():Observable<any>{
    let headers = new HttpHeaders().set('Content-Type','application/x-www-form-urlencoded');
    let json = JSON.stringify({"user_token":sessionStorage.getItem('inside_session_code')});
    let parametros = 'json='+json;
    return this._httpClient.post(this.url+'contabilidad_catalogo_general_impuestos',parametros,{headers:headers})
    .pipe(catchError(this.handlerError))
  }

  catalogoGeneralImpuestosFalse():Observable<any>{
    let headers = new HttpHeaders().set('Content-Type','application/x-www-form-urlencoded');
    let json = JSON.stringify({"user_token":sessionStorage.getItem('inside_session_code')});
    let parametros = 'json='+json;
    return this._httpClient.post(this.url+'contabilidad_catalogo_general_impuestos',parametros,{headers:headers})
    .pipe(catchError(this.handlerError))
  }

  listaImpuestos():Observable<any>{
    let headers = new HttpHeaders().set('Content-Type','application/x-www-form-urlencoded');
    let json = JSON.stringify({"user_token":sessionStorage.getItem('inside_session_code')});
    let parametros = 'json='+json;
    return this._httpClient.post(this.url+'listaImpuestos',parametros,{headers:headers})
    .pipe(catchError(this.handlerError))
  }

  impuestosVigentes():Observable<any>{
    let headers = new HttpHeaders().set('Content-Type','application/x-www-form-urlencoded');
    let json = JSON.stringify({"user_token":sessionStorage.getItem('inside_session_code')});
    let parametros = 'json='+json;
    return this._httpClient.post(this.url+'contabilidad_catalogo_general_impuestos',parametros,{headers:headers})
    .pipe(catchError(this.handlerError))
  }

  getImpuestosSelected(token_impuesto:any):Observable<any>{
    let headers = new HttpHeaders().set('Content-Type','application/x-www-form-urlencoded');
    let json = JSON.stringify({"user_token":sessionStorage.getItem('inside_session_code'),"token_impuesto":token_impuesto});
    console.log(json);
    let parametros = 'json='+json;
    return this._httpClient.post(this.url+'contabilidad_viewimpuestoselected',parametros,{headers:headers})
    .pipe(catchError(this.handlerError))
  }

  impuestosDeleted():Observable<any>{
    let headers = new HttpHeaders().set('Content-Type','application/x-www-form-urlencoded');
    let json = JSON.stringify({"user_token":sessionStorage.getItem('inside_session_code')});
    let parametros = 'json='+json;
    return this._httpClient.post(this.url+'contabilidad_catalogoimpuestos_eliminados',parametros,{headers:headers})
    .pipe(catchError(this.handlerError))
  }

//asociados
  impuestosAssocVigentes():Observable<any>{ //no funciona, proceso de eliminacion
    let headers = new HttpHeaders().set('Content-Type','application/x-www-form-urlencoded');
    let json = JSON.stringify({"user_token":sessionStorage.getItem('inside_session_code')});
    let parametros = 'json='+json;
    return this._httpClient.post(this.url+'modulo_mostrador_impuestos_catalogo',parametros,{headers:headers})
    .pipe(catchError(this.handlerError))
  }

  actualizarImpuestosAsociados(token_cat_impuestos:any,alias:any,tipo:any,tasa_tarifa:any,importe:any):Observable<any>{ //no funciona, proceso de eliminacion
    let headers = new HttpHeaders().set('Content-Type','application/x-www-form-urlencoded');
    let json = JSON.stringify({"user_token":sessionStorage.getItem('inside_session_code'),"token_cat_impuestos":token_cat_impuestos,
      "impuesto_alias":alias,"impuesto_tipo":tipo,"impuesto_tasa_tarifa":tasa_tarifa,"impuesto_importe":importe});
    console.log(json)
    let parametros = 'json='+json;
    return this._httpClient.post(this.url+'modulo_mostrador_actualizarimpuesto',parametros,{headers:headers})
    .pipe(catchError(this.handlerError))
  }

  papeleraSaveImpuestosAsociados(token_cat_impuestos:any):Observable<any>{
    let headers = new HttpHeaders().set('Content-Type','application/x-www-form-urlencoded');
    let json = JSON.stringify({"user_token":sessionStorage.getItem('inside_session_code'),"token_cat_impuestos":token_cat_impuestos});
    console.log(json)
    let parametros = 'json='+json;
    return this._httpClient.post(this.url+'modulo_mostrador_impuestos_papelera_save',parametros,{headers:headers})
    .pipe(catchError(this.handlerError))
  }

  impuestosAssocEliminados():Observable<any>{// no funciona, proceso de eliminacion
    let headers = new HttpHeaders().set('Content-Type','application/x-www-form-urlencoded');
    let json = JSON.stringify({"user_token":sessionStorage.getItem('inside_session_code')});
    let parametros = 'json='+json;
    return this._httpClient.post(this.url+'modulo_mostrador_impuestos_papelera_catalogo',parametros,{headers:headers})
    .pipe(catchError(this.handlerError))
  }

  restaurarImpuestosAsociados(token_cat_impuestos:any):Observable<any>{ // no funciona, proceso de eliminacion
    let headers = new HttpHeaders().set('Content-Type','application/x-www-form-urlencoded');
    let json = JSON.stringify({"user_token":sessionStorage.getItem('inside_session_code'),"token_cat_impuestos":token_cat_impuestos});
    console.log(json)
    let parametros = 'json='+json;
    return this._httpClient.post(this.url+'modulo_mostrador_impuestos_restaurar',parametros,{headers:headers})
    .pipe(catchError(this.handlerError))
  }

  eliminarPermImpuestosAsociados(token_cat_impuestos:any):Observable<any>{ // no funciona, proceso de eliminacion
    let headers = new HttpHeaders().set('Content-Type','application/x-www-form-urlencoded');
    let json = JSON.stringify({"user_token":sessionStorage.getItem('inside_session_code'),"token_cat_impuestos":token_cat_impuestos});
    console.log(json)
    let parametros = 'json='+json;
    return this._httpClient.post(this.url+'modulo_mostrador_impuestos_eliminar',parametros,{headers:headers})
    .pipe(catchError(this.handlerError))
  }

  registrarImpuestosAsociados(alias:any,tipo:any,tasa_tarifa:any,importe:any):Observable<any>{ // no funciona, proceso de eliminacion
    let headers = new HttpHeaders().set('Content-Type','application/x-www-form-urlencoded');
    let json = JSON.stringify({"user_token":sessionStorage.getItem('inside_session_code'),
      "impuesto_alias":alias,"impuesto_tipo":tipo,"impuesto_tasa_tarifa":tasa_tarifa,"impuesto_importe":importe});
    console.log(json)
    let parametros = 'json='+json;
    return this._httpClient.post(this.url+'modulo_mostrador_impuestos_registrar',parametros,{headers:headers})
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
