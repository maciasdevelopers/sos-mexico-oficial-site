import { Injectable } from '@angular/core';
import { HttpClient, HttpHeaders } from '@angular/common/http';
import { Observable,throwError } from 'rxjs';
import { catchError } from 'rxjs/operators';
import { global } from '../global_ssic';
import { Usuarios } from '../../modelos/Usuarios';
import { monderoElectAngularModelo } from '../../modelos/monderoElectAngularModelo';

@Injectable({
  providedIn: 'root'
})
export class MonederoElectService {
  public url:string;
  httpOptions = {
    Headers: new HttpHeaders({
      'Content-type': 'Aplication/json'
    })
  }

  constructor(public httpcliente:HttpClient) {
    this.url = global.urlApi;
  }

  listaMonederosElectronicos():Observable<any>{
    return this.httpcliente.get(this.url+'catalogomonelect').pipe(catchError(this.handlerError));
  }

  catalogoMonederosElect():Observable<any>{
    let headers = new HttpHeaders().set('Content-Type','application/x-www-form-urlencoded');
    let json = JSON.stringify({"user_token":sessionStorage.getItem('inside_session_code')});
    //console.log(json);
    let parametros = 'json='+json;
    return this.httpcliente.post(this.url+'finanzas_catalogos_verlistamonedero',parametros, {headers: headers}).pipe(
      catchError(this.handlerError)
    );
  }

  folioMonederoElectronico(): Observable<any>{
    let headers = new HttpHeaders().set('Content-Type','application/x-www-form-urlencoded');
    let json = JSON.stringify({"user_token":sessionStorage.getItem('inside_session_code')});
    //console.log(json);
    let parametros = 'json='+json;
    return this.httpcliente.post(this.url+'finanzas_catalogos_foliomonelectronico',parametros, {headers: headers}).pipe(
      catchError(this.handlerError)
    );
  }

  getresponsableCuentaMonedCompras():Observable<any>{
    let headers = new HttpHeaders().set('Content-Type','application/x-www-form-urlencoded');
    let json = JSON.stringify({"user_token":sessionStorage.getItem('inside_session_code')});
    console.log(json);
    let params = 'json='+json;
    return this.httpcliente.post(this.url+'finanzas_catalogos_responsablemonedero',params,{headers: headers})
    .pipe(catchError(this.handlerError))
  }

  getresponsableCuentaMonedVentas():Observable<any>{ // dudosa,posible modificacion 
    let headers = new HttpHeaders().set('Content-Type','application/x-www-form-urlencoded');
    let json = JSON.stringify({"user_token":sessionStorage.getItem('inside_session_code')});
    console.log(json);
    let params = 'json='+json;
    return this.httpcliente.post(this.url+'finanzas_catalogos_responsablemonedero',params,{headers: headers})
    .pipe(catchError(this.handlerError))
  }

  detalleMonederoElectronico(MonederoElect:any):Observable<any>{
    let headers = new HttpHeaders().set('Content-Type','application/x-www-form-urlencoded');
    let monedero = JSON.stringify({"user_token":sessionStorage.getItem('inside_session_code'),"token_monedero":MonederoElect});
    console.log(monedero);
    let parametros = 'json='+monedero;
    return this.httpcliente.post(this.url+'finanzas_catalogos_detallemonedero',parametros, {headers: headers}).pipe(
      catchError(this.handlerError)
    );
  }

  updateMonederoElectronico(token_cuentaMon:any,
    plataforma_electronica:any,
    no_referencia:any,
    cuenta:any,
    clabe_inter:any,
    titularCuenta:any,
    cuenta_contable:any,
    moneda:any,
    areaEgresos:any,
    areaIngresos:any,
    areaValHumano:any,

    listMediosOperacionNew:any,
    mediosOperacionDelete:any,

    token_responsable:any,
    token_cuentaBanc:any,
    token_caja:any
  ):Observable<any>{
    let headers = new HttpHeaders().set('Content-Type','application/x-www-form-urlencoded');

    let json = JSON.stringify({
      "user_token":sessionStorage.getItem('inside_session_code'),
      "token_cuentaMon":token_cuentaMon,

      "plataforma_electronica":plataforma_electronica,
      "no_referencia":no_referencia,
      "cuenta":cuenta,
      "clabe_inter":clabe_inter,
      "titularCuenta":titularCuenta,
      "cuenta_contable":cuenta_contable,
      "moneda":moneda,
      "egresos":areaEgresos,
      "ingresos":areaIngresos,
      "v_Humano":areaValHumano,

      "mediosOperacionNuevos":listMediosOperacionNew,
      "mediosOperacionDelete":mediosOperacionDelete,

      "token_responsable":token_responsable,
      "token_cuenta_bancaria":token_cuentaBanc,
      "caja":token_caja
    });
    console.log(json);
    let parametros = 'json='+json;
    return this.httpcliente.post(this.url+'finanzas_catalogos_actualizamonederoelectronico',parametros, {headers: headers}).pipe(
      catchError(this.handlerError)
    );
  }

  catalogoMonederosElectDelete():Observable<any>{
    let headers = new HttpHeaders().set('Content-Type','application/x-www-form-urlencoded'); //cabeceras
    let json = JSON.stringify({"user_token":sessionStorage.getItem('inside_session_code')});
    //console.log(json);
    let parametros = 'json='+json;
    return this.httpcliente.post(this.url+'finanzas_catalogos_verlistamonederodel',parametros, {headers: headers}).pipe(
      catchError(this.handlerError)
    );
  }

  deleteMonedero(tokenMonedero:any): Observable<any>{
    let headers = new HttpHeaders().set('Content-Type','application/x-www-form-urlencoded');
    let json = JSON.stringify({"user_token":sessionStorage.getItem('inside_session_code'),"token_monedero":tokenMonedero});
    //console.log(json);
    let parametros = 'json='+json;
    return this.httpcliente.post(this.url+'finanzas_catalogos_eliminamonelectronico',parametros, {headers: headers}).pipe(
      catchError(this.handlerError)
    );
  }

  restauraMonedero(tokenMonedero:any): Observable<any>{
    let headers = new HttpHeaders().set('Content-Type','application/x-www-form-urlencoded');
    let json = JSON.stringify({"user_token":sessionStorage.getItem('inside_session_code'),"token_monedero":tokenMonedero});
    //console.log(json);
    let parametros = 'json='+json;
    return this.httpcliente.post(this.url+'finanzas_catalogos_restauramonelectronico',parametros, {headers: headers}).pipe(
      catchError(this.handlerError)
    );
  }

  deletePermMonedero(tokenMonedero:any): Observable<any>{
    let headers = new HttpHeaders().set('Content-Type','application/x-www-form-urlencoded');
    let json = JSON.stringify({"user_token":sessionStorage.getItem('inside_session_code'),"token_monedero":tokenMonedero});
    //console.log(json);
    let parametros = 'json='+json;
    return this.httpcliente.post(this.url+'finanzas_catalogos_deletPermmonederoelctrnico',parametros, {headers: headers}).pipe(
      catchError(this.handlerError)
    );
  }

  registraMonderoElectronico(monedero:monderoElectAngularModelo):Observable<any>{
    let monederoElectronico = JSON.stringify({
      "user_token":sessionStorage.getItem('inside_session_code'),
      "plataforma_electronica":monedero.plataforma_electronica,
      "no_referencia":monedero.no_referencia,
      "cuenta":monedero.cuenta,
      "clabe_inter":monedero.clabe_inter,
      "titularCuenta":monedero.titularCuenta,
      "cuenta_contable":monedero.cuenta_contable,
      "moneda":monedero.moneda,
      "egresos":monedero.areaEgresos,
      "ingresos":monedero.areaIngresos,
      "v_Humano":monedero.areaValHumano,
      "mediosOperacion":monedero.opciones_adicionales,
      "token_responsable":monedero.token_responsable,
      "token_cuenta_bancaria":monedero.token_cuentaBanc,
      "caja":monedero.token_caja
    });
    console.log(monederoElectronico);
    let parametros = 'json='+monederoElectronico;
    let headers = new HttpHeaders().set('Content-Type','application/x-www-form-urlencoded');
    return this.httpcliente.post(this.url+'finanzas_catalogos_registramonederoelctrnico',parametros, {headers: headers}).pipe(
      catchError(this.handlerError)
    );
  }

  registraManejoCuestas(token_cuentaMon:any,arrayManejo:any):Observable<any>{ //no existe
    let monederoElectronico = JSON.stringify({"user_token":sessionStorage.getItem('inside_session_code'),'token_cuentaMon':token_cuentaMon,'arrayManejo':arrayManejo});
    console.log(monederoElectronico);
    let parametros = 'json='+monederoElectronico;
    let headers = new HttpHeaders().set('Content-Type','application/x-www-form-urlencoded');
    return this.httpcliente.post(this.url+'registranewcuentamanejo',parametros, {headers: headers}).pipe(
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
