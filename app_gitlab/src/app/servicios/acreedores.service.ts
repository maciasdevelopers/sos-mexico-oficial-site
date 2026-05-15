import { Injectable } from '@angular/core';
import { HttpClient, HttpHeaders } from '@angular/common/http';
import { Observable,throwError } from 'rxjs';
import { catchError, shareReplay, tap} from 'rxjs/operators';
import { global } from './global_ssic';
import { __setFunctionName } from 'tslib';
import { ServEncryptService } from './ssic/serv-encrypt.service';

@Injectable({
  providedIn: 'root'
})
export class AcreedoresService {
  public url: string;
  private cache = new Map<string, Observable<any>>();
  httpOptions = {
    Headers: new HttpHeaders({
      'Content-Type': 'application/json'
    })
  }

  constructor(private _httpClient: HttpClient,private encryptor:ServEncryptService) {
    this.url = global.urlApi;
  }

  acreedoresNombresRelacionados():Observable<any>{
    const link = this.url + 'finanzas_catalogos_acreedores_nombres_relacionados';
    const token = sessionStorage.getItem('inside_session_code');
    const body = 'json=' + JSON.stringify({ user_token: token });
    const cacheKlave = link+'|'+token;
    this.cache.delete(link + '|' + token);

    if (this.cache.has(cacheKlave)) {
      return this.cache.get(cacheKlave)!;
    }

    const headers = new HttpHeaders().set('Content-Type','application/x-www-form-urlencoded');

    const peticion$ = this._httpClient.post(link,body, {headers}).pipe(
      shareReplay(1),
      catchError(err => {
        console.error('Error en la petición:', err);
        return this.handlerError(err);
      })
    );
    this.cache.set(cacheKlave,peticion$);
    return peticion$;
  }

  catalogoAcreedoresGeneral():Observable<any>{
    const link = this.url + 'finanzas_catalogos_acreedores_lista_general';
    const token = sessionStorage.getItem('inside_session_code');
    const body = 'json=' + JSON.stringify({ user_token: token });
    const cacheKlave = link+'|'+token;
    this.cache.delete(link + '|' + token);

    if (this.cache.has(cacheKlave)) {
      return this.cache.get(cacheKlave)!;
    }

    const headers = new HttpHeaders().set('Content-Type','application/x-www-form-urlencoded');

    const peticion$ = this._httpClient.post(link,body, {headers}).pipe(
      shareReplay(1),
      catchError(err => {
        console.error('Error en la petición:', err);
        return this.handlerError(err);
      })
    );
    this.cache.set(cacheKlave,peticion$);
    return peticion$;
  }

  catalogoAcreedoresMX():Observable<any>{
    const link = this.url + 'finanzas_catalogos_acreedores_mx';
    const token = sessionStorage.getItem('inside_session_code');
    const body = 'json=' + JSON.stringify({ user_token: token });
    const cacheKlave = link+'|'+token;
    this.cache.delete(link + '|' + token);
    if (this.cache.has(cacheKlave)) {
      return this.cache.get(cacheKlave)!;
    }

    const headers = new HttpHeaders().set('Content-Type','application/x-www-form-urlencoded');

    const peticion$ = this._httpClient.post(link,body, {headers}).pipe(
      shareReplay(1),
      catchError(err => {
        console.error('Error en la petición:', err);
        return this.handlerError(err);
      })
    );
    this.cache.set(cacheKlave,peticion$);
    return peticion$;
  }

  catalogoAcreedoresExtranjeros():Observable<any>{
    const link = this.url + 'finanzas_catalogos_acreedores_extranjeros';
    const token = sessionStorage.getItem('inside_session_code');
    const body = 'json=' + JSON.stringify({ user_token: token });
    const cacheKlave = link+'|'+token;
    this.cache.delete(link + '|' + token);
    if (this.cache.has(cacheKlave)) {
      return this.cache.get(cacheKlave)!;
    }

    const headers = new HttpHeaders().set('Content-Type','application/x-www-form-urlencoded');

    const peticion$ = this._httpClient.post(link,body, {headers}).pipe(
      shareReplay(1),
      catchError(err => {
        console.error('Error en la petición:', err);
        return this.handlerError(err);
      })
    );
    this.cache.set(cacheKlave,peticion$);
    return peticion$;
  }

  verDetalleAcreedorGenerales(token_cat_acreedores:any):Observable<any>{
    let headers = new HttpHeaders().set('Content-Type','application/x-www-form-urlencoded'); //cabeceras
    let json = JSON.stringify({"user_token":sessionStorage.getItem('inside_session_code'),"token_cat_acreedores":token_cat_acreedores});
    console.log(json);
    let parametros = 'json='+json;
    return this._httpClient.post(this.url+'finanzas_catalogos_acreedores_detalle_generales',parametros, {headers: headers}).pipe(
      catchError(this.handlerError)
    ); // enviar las peticiones ajax
  }

  verDetalleAcreedorPagos(token_cat_acreedores:any):Observable<any>{
    let headers = new HttpHeaders().set('Content-Type','application/x-www-form-urlencoded'); //cabeceras
    let json = JSON.stringify({"user_token":sessionStorage.getItem('inside_session_code'),"token_cat_acreedores":token_cat_acreedores});
    console.log(json);
    let parametros = 'json='+json;
    return this._httpClient.post(this.url+'finanzas_catalogos_acreedores_detalle_pagos',parametros, {headers: headers}).pipe(
      catchError(this.handlerError)
    ); // enviar las peticiones ajax
  }

  actualizaAcreedor(token_cat_acreedores:any,acreedor_data:any):Observable<any>{
    const nombre = acreedor_data.nombre;
    const correo_electronico = acreedor_data.correo_electronico;
    let headers = new HttpHeaders().set('Content-Type','application/x-www-form-urlencoded'); //cabeceras

    let json = JSON.stringify({
      "user_token":sessionStorage.getItem('inside_session_code'),
      "token_cat_acreedores":token_cat_acreedores,
      "tipo":acreedor_data.tipoAcree,
      "subtipo":acreedor_data.subtipoAcree,
      "rfc":acreedor_data.rfc,
      "taxID":acreedor_data.taxID,
      "nombre":nombre,
      "nombre_comercial":acreedor_data.nombre_comercial,

      "email_encrypt":correo_electronico ? this.encryptor.santoEncryptCode(correo_electronico) : '',
      "cuenta_contable":acreedor_data.cuenta_contable,
      "habilita_reembolsos":acreedor_data.habilita_reembolsos,
      "regimen_fiscal":acreedor_data.regimen_fiscal,
      "trabajador_vinculado":acreedor_data.trabajador_vinculado,
      "proveedor_vinculado":acreedor_data.proveedor_vinculado,
      "deudor_vinculado":acreedor_data.deudor_vinculado,
    });

    console.log(json);
    let parametros = 'json='+json;
    return this._httpClient.post(this.url+'finanzas_catalogos_acreedores_actualiza',parametros, {headers: headers}).pipe(
      catchError(this.handlerError)
    );
  }

  acredoresEliminados():Observable<any>{
    let headers = new HttpHeaders().set('Content-Type','application/x-www-form-urlencoded'); //cabeceras
    let json = JSON.stringify({"user_token":sessionStorage.getItem('inside_session_code')});
    //console.log(json);
    let parametros = 'json='+json;
    return this._httpClient.post(this.url+'finanzas_catalogos_acreedores_eliminados',parametros, {headers: headers}).pipe(
      catchError(this.handlerError)
    ); // enviar las peticiones ajax
  }

  moverAPapeleraAcree(token_acreedor:any):Observable<any>{
    let headers = new HttpHeaders().set('Content-Type','application/x-www-form-urlencoded'); //cabeceras
    let json = JSON.stringify({"user_token":sessionStorage.getItem('inside_session_code'),"token_cat_acreedores":token_acreedor});
    console.log(json);
    let parametros = 'json='+json;
    return this._httpClient.post(this.url+'finanzas_catalogos_acreedores_elimina_papelera',parametros, {headers: headers}).pipe(
      catchError(this.handlerError)
    ); // enviar las peticiones ajax
  }

  restaurarAcreedor(token_cat_acreedores:any):Observable<any>{
    let headers = new HttpHeaders().set('Content-Type','application/x-www-form-urlencoded'); //cabeceras
    let json = JSON.stringify({"user_token":sessionStorage.getItem('inside_session_code'),"token_cat_acreedores":token_cat_acreedores});
    console.log(json);
    let parametros = 'json='+json;
    return this._httpClient.post(this.url+'finanzas_catalogos_acreedores_restaurar',parametros, {headers: headers}).pipe(
      catchError(this.handlerError)
    ); // enviar las peticiones ajax
  }

  eliminarAcreedor(token_cat_acreedores:any):Observable<any>{
    let headers = new HttpHeaders().set('Content-Type','application/x-www-form-urlencoded'); //cabeceras
    let json = JSON.stringify({"user_token":sessionStorage.getItem('inside_session_code'),"token_cat_acreedores":token_cat_acreedores});
    console.log(json);
    let parametros = 'json='+json;
    return this._httpClient.post(this.url+'finanzas_catalogos_acreedores_elimina_permanente',parametros, {headers: headers}).pipe(
      catchError(this.handlerError)
    ); // enviar las peticiones ajax
  }

  registraAcreedor(acreedor_data:any,access_code:any,password_code:any):Observable<any>{
    const nombre = acreedor_data.nombre;
    const correo_electronico = acreedor_data.correo_electronico;
    let headers = new HttpHeaders().set('Content-Type','application/x-www-form-urlencoded'); //cabeceras

    let json = JSON.stringify({
      "user_token":sessionStorage.getItem('inside_session_code'),
      "tipo":acreedor_data.tipoAcree,
      "subtipo":acreedor_data.subtipoAcree,
      "rfc":acreedor_data.rfc,
      "taxID":acreedor_data.taxID,
      "nombre":nombre,
      "nombre_comercial":acreedor_data.nombre_comercial,
      "trabajador_vinculado":acreedor_data.trabajador_vinculado,
      "proveedor_vinculado":acreedor_data.proveedor_vinculado,
      "deudor_vinculado":acreedor_data.deudor_vinculado,
      "email":correo_electronico ? this.encryptor.santoEncryptCode(correo_electronico) : '',
      "email_encrypt":correo_electronico ? this.encryptor.santoEncryptCode(correo_electronico) : '',
      "access_code":access_code,
      "password_code":password_code,
      "habilita_reembolsos":acreedor_data.habilita_reembolsos,
      "cuenta_contable":acreedor_data.cuenta_contable,
      "regimen_fiscal":acreedor_data.regimen_fiscal,
    });

    console.log(json);
    let parametros = 'json='+json;
    return this._httpClient.post(this.url+'finanzas_catalogos_acreedores_registra',parametros, {headers: headers}).pipe(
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
