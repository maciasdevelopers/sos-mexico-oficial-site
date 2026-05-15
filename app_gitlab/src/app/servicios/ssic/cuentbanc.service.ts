import { Injectable } from '@angular/core';
import { HttpClient, HttpHeaders } from '@angular/common/http';
import { Observable,throwError } from 'rxjs';
import { catchError, shareReplay } from 'rxjs/operators';
import { global } from '../global_ssic';
import { Usuarios } from '../../modelos/Usuarios';
import { cuentasModelo } from '../../modelos/cuentasModelo';
import { ServEncryptService } from './serv-encrypt.service';

@Injectable({
  providedIn: 'root'
})
export class CuentbancService {
  public url:string;
  private cache$?: Observable<any>;
  httpOptions = {
    Headers: new HttpHeaders({
      'Content-type': 'Aplication/json'
    })
  }

  constructor(public httpcliente:HttpClient,public encryptor:ServEncryptService) {
    this.url = global.urlApi;
  }

  getresponsableCuentaCompras():Observable<any>{
    let headers = new HttpHeaders().set('Content-Type','application/x-www-form-urlencoded');
    let json = JSON.stringify({"user_token":sessionStorage.getItem('inside_session_code')});
    console.log(json);
    let params = 'json='+json;
    return this.httpcliente.post(this.url+'finanzas_catalogos_responsablecuenta',params,{headers: headers})
    .pipe(catchError(this.handlerError))
  }

  getresponsableCuentaVentas():Observable<any>{
    let headers = new HttpHeaders().set('Content-Type','application/x-www-form-urlencoded');
    let json = JSON.stringify({"user_token":sessionStorage.getItem('inside_session_code')});
    console.log(json);
    let params = 'json='+json;
    return this.httpcliente.post(this.url+'finanzas_catalogos_responsablecaja',params,{headers: headers})
    .pipe(catchError(this.handlerError))
  }

  catCuentasBancariasMain():Observable<any>{
    let headers = new HttpHeaders().set('Content-Type','application/x-www-form-urlencoded'); //cabeceras
    let json = JSON.stringify({"user_token":sessionStorage.getItem('inside_session_code')});
    console.log(json);
    let parametros = 'json='+encodeURIComponent(json);
    return this.httpcliente.post(this.url+'finanzas_catalogos_cuentasvig',parametros, {headers: headers}).pipe(
      catchError(this.handlerError)
    );
  }

  catCuentasBancariasCompras():Observable<any>{
    if (!this.cache$) {
      const headers = new HttpHeaders().set(
        'Content-Type',
        'application/x-www-form-urlencoded'
      );

      const json = JSON.stringify({
        user_token: sessionStorage.getItem('inside_session_code')
      });

      const parametros = 'json=' + encodeURIComponent(json);

      this.cache$ = this.httpcliente.post(
        this.url + 'finanzas_catalogos_cuentasvig',
        parametros,
        { headers }
      ).pipe(
        shareReplay(1), // 🔑 cachea el resultado para todos
        catchError(this.handlerError)
      );
    }
    return this.cache$;
  }

  folioCuentaBancaria(): Observable<any>{
    let headers = new HttpHeaders().set('Content-Type','application/x-www-form-urlencoded');
    let json = JSON.stringify({"user_token":sessionStorage.getItem('inside_session_code')});
    //console.log(json);
    let parametros = 'json='+json;
    return this.httpcliente.post(this.url+'finanzas_catalogos_foliocuentabanc',parametros, {headers: headers}).pipe(
      catchError(this.handlerError)
    );
  }

  registroCuentBanc(cuentasBanc:cuentasModelo):Observable<any>{
    let cuenta = JSON.stringify({"user_token":sessionStorage.getItem('inside_session_code'),cuentasBanc});
    console.log(cuenta);
    let parametros = 'json='+encodeURIComponent(cuenta);
    let headers = new HttpHeaders().set('Content-Type','application/x-www-form-urlencoded');
    return this.httpcliente.post(this.url+'finanzas_catalogos_registracuentabancaria',parametros, {headers: headers}).pipe(
      catchError(this.handlerError)
    );
  }

  verCuentaBancariaCompleta(cuentaBanc:any):Observable<any>{
    let headers = new HttpHeaders().set('Content-Type','application/x-www-form-urlencoded');
    let cuenta = JSON.stringify({user_token:sessionStorage.getItem('inside_session_code'),token_cuenta:cuentaBanc});
    console.log(cuenta);
    let parametros = 'json='+encodeURIComponent(cuenta);
    return this.httpcliente.post(this.url+'finanzas_catalogos_ver_cuenta_bancaria_completa',parametros, {headers: headers}).pipe(
      catchError(this.handlerError)
    );
  }

  verCuentaBancaria4Digitos(cuentaBanc:any):Observable<any>{
    let headers = new HttpHeaders().set('Content-Type','application/x-www-form-urlencoded');
    let cuenta = JSON.stringify({user_token:sessionStorage.getItem('inside_session_code'),token_cuenta:cuentaBanc});
    console.log(cuenta);
    let parametros = 'json='+encodeURIComponent(cuenta);
    return this.httpcliente.post(this.url+'finanzas_catalogos_ver_cuenta_bancaria_4_digitos',parametros, {headers: headers}).pipe(
      catchError(this.handlerError)
    );
  }

  detalleCuentaBancaria(cuentaBanc:any):Observable<any>{
    let headers = new HttpHeaders().set('Content-Type','application/x-www-form-urlencoded');
    let cuenta = JSON.stringify({user_token:sessionStorage.getItem('inside_session_code'),token_cuenta:cuentaBanc});
    console.log(cuenta);
    let parametros = 'json='+encodeURIComponent(cuenta);
    return this.httpcliente.post(this.url+'finanzas_catalogos_detallecuentavig',parametros, {headers: headers}).pipe(
      catchError(this.handlerError)
    );
  }

  updateCuentBanc(
    token_cuenta:any,
    token_banco:any,
    contrato:any,
    cuenta:any,
    clabe_inter:any,
    sucursal:any,
    titularCuenta:any,
    moneda_code:any,
    cuenta_contable:any,
    areaEgresos:any,
    areaIngresos:any,
    areaValHumano:any,
    eliminacion_proceso:any,
    medios_operacion:any):Observable<any>{
    let json = JSON.stringify({
      "user_token":sessionStorage.getItem('inside_session_code'),
      "token_cuenta":token_cuenta,
      "token_banco":token_banco,
      "contrato":contrato,
      "cuenta":cuenta,
      "clabe_inter":clabe_inter,
      "sucursal":sucursal,
      "titularCuenta":titularCuenta,
      "moneda_code":moneda_code,
      "cuenta_contable":cuenta_contable,
      "areaEgresos":areaEgresos,
      "areaIngresos":areaIngresos,
      "areaValHumano":areaValHumano,
      "eliminacion_proceso":eliminacion_proceso,
      "medios_operacion":medios_operacion
    });
    console.log(json);
    let parametros = 'json='+encodeURIComponent(json);
    let headers = new HttpHeaders().set('Content-Type','application/x-www-form-urlencoded');
    return this.httpcliente.post(this.url+'finanzas_catalogos_updatecuentbncaria',parametros, {headers: headers}).pipe(
      catchError(this.handlerError)
    );
  }

  cuentasDelete():Observable<any>{
    let headers = new HttpHeaders().set('Content-Type','application/x-www-form-urlencoded');
    let json = JSON.stringify({"user_token":sessionStorage.getItem('inside_session_code')});
    //console.log(json);
    let parametros = 'json='+json;
    return this.httpcliente.post(this.url+'finanzas_catalogos_cuentasdel',parametros, {headers: headers}).pipe(
      catchError(this.handlerError)
    );
  }

  deleteCuentaBancaria(tokenCuenta:any): Observable<any>{
    let headers = new HttpHeaders().set('Content-Type','application/x-www-form-urlencoded');
    let json = JSON.stringify({"user_token":sessionStorage.getItem('inside_session_code'),"token_cuenta":tokenCuenta});
    console.log(json);
    let parametros = 'json='+json;
    return this.httpcliente.post(this.url+'finanzas_catalogos_eliminacuentaban',parametros, {headers: headers}).pipe(
      catchError(this.handlerError)
    );
  }

  restauraCuentaBancaria(tokenCuenta:any): Observable<any>{
    let headers = new HttpHeaders().set('Content-Type','application/x-www-form-urlencoded');
    let json = JSON.stringify({"user_token":sessionStorage.getItem('inside_session_code'),"token_cuenta":tokenCuenta});
    console.log(json);
    let parametros = 'json='+json;
    return this.httpcliente.post(this.url+'finanzas_catalogos_restauracuentaban',parametros, {headers: headers}).pipe(
      catchError(this.handlerError)
    );
  }

  eliminaPermCuentaBancaria(tokenCuenta:any): Observable<any>{
    let headers = new HttpHeaders().set('Content-Type','application/x-www-form-urlencoded');
    let json = JSON.stringify({"user_token":sessionStorage.getItem('inside_session_code'),"token_cuenta":tokenCuenta});
    console.log(json);
    let parametros = 'json='+json;
    return this.httpcliente.post(this.url+'finanzas_catalogos_deltepermcuentaban',parametros, {headers: headers}).pipe(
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
