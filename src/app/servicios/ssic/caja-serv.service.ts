import { Injectable } from '@angular/core';
import { HttpClient, HttpHeaders, HttpParams } from '@angular/common/http';
import { Observable,throwError } from 'rxjs';
import { catchError } from 'rxjs/operators';
import { global } from '../global_ssic';
import { Usuarios } from '../../modelos/Usuarios';
import { cajaAngularModelo } from '../../modelos/cajaAngularModelo';
import { perfilCajaAngularModelo } from '../../modelos/perfilCajaAngularModelo';

@Injectable({
  providedIn: 'root'
})
export class CajaServService {
  public url: string;
  httpOptions:any = {
    Headers: new HttpHeaders({
      'Content-Type': 'application/json'
    })
  }

  constructor(private _httpClient: HttpClient) {
    this.url = global.urlApi;
  }

  verListaCajas(): Observable<any>{
    let headers = new HttpHeaders().set('Content-Type','application/x-www-form-urlencoded');
    let json = JSON.stringify({"user_token":sessionStorage.getItem('inside_session_code')});
    console.log(json);
    let parametros = 'json='+json;
    return this._httpClient.post(this.url+'finanzas_catalogos_catalogo_cajas_true',parametros, {headers: headers}).pipe(
      catchError(this.handlerError)
    );
  }

  folioCaja(): Observable<any>{
    let headers = new HttpHeaders().set('Content-Type','application/x-www-form-urlencoded');
    let json = JSON.stringify({"user_token":sessionStorage.getItem('inside_session_code')});
    //console.log(json);
    let parametros = 'json='+json;
    return this._httpClient.post(this.url+'finanzas_catalogos_foliocaja',parametros, {headers: headers}).pipe(
      catchError(this.handlerError)
    );
  }

  detalleCaja(tokenCaja:any): Observable<any>{
    let headers = new HttpHeaders().set('Content-Type','application/x-www-form-urlencoded');
    let json = JSON.stringify({"user_token":sessionStorage.getItem('inside_session_code'),"token_caja":tokenCaja});
    console.log(json);
    let parametros = 'json='+json;
    return this._httpClient.post(this.url+'finanzas_catalogos_detallecaja',parametros, {headers: headers}).pipe(
      catchError(this.handlerError)
    );
  }

  verListaDeleteCaja(): Observable<any>{
    let headers = new HttpHeaders().set('Content-Type','application/x-www-form-urlencoded');
    let json = JSON.stringify({"user_token":sessionStorage.getItem('inside_session_code')});
    //console.log(json);
    let parametros = 'json='+json;
    return this._httpClient.post(this.url+'finanzas_catalogos_catalogo_cajas_deleted',parametros, {headers: headers}).pipe(
      catchError(this.handlerError)
    );
  }

  deleteCaja(tokenCaja:any): Observable<any>{
    let headers = new HttpHeaders().set('Content-Type','application/x-www-form-urlencoded');
    let json = JSON.stringify({"user_token":sessionStorage.getItem('inside_session_code'),"token_caja":tokenCaja});
    console.log(json);
    let parametros = 'json='+json;
    return this._httpClient.post(this.url+'finanzas_catalogos_eliminacaja',parametros, {headers: headers}).pipe(
      catchError(this.handlerError)
    );
  }

  restaurarCaja(tokenCaja:any): Observable<any>{
    let headers = new HttpHeaders().set('Content-Type','application/x-www-form-urlencoded');
    let json = JSON.stringify({"user_token":sessionStorage.getItem('inside_session_code'),"token_caja":tokenCaja});
    console.log(json);
    let parametros = 'json='+json;
    return this._httpClient.post(this.url+'finanzas_catalogos_restauracaja',parametros, {headers: headers}).pipe(
      catchError(this.handlerError)
    );
  }

  deletePermCaja(tokenCaja:any): Observable<any>{
    let headers = new HttpHeaders().set('Content-Type','application/x-www-form-urlencoded');
    let json = JSON.stringify({"user_token":sessionStorage.getItem('inside_session_code'),"token_caja":tokenCaja});
    console.log(json);
    let parametros = 'json='+json;
    return this._httpClient.post(this.url+'finanzas_catalogos_eliminapermcj',parametros, {headers: headers}).pipe(
      catchError(this.handlerError)
    );
  }

  desvinculaResponsable(almacen:any,toknRespons:any,tokenCaja:any): Observable<any>{
    //alert("desvinculacionServ");
    let headers = new HttpHeaders().set('Content-Type','application/x-www-form-urlencoded');
    let json = JSON.stringify({"user_token":sessionStorage.getItem('inside_session_code'),"token_diralmacen":almacen,"token_responsable":toknRespons,"token_caja":tokenCaja});
    //console.log(json);
    let parametros = 'json='+json;
    return this._httpClient.post(this.url+'finanzas_catalogos_chngperscja',parametros, {headers: headers}).pipe(
      catchError(this.handlerError)
    );
  }

  vinculaResponsable(almacen:any,toknRespons:any,tokenCaja:any): Observable<any>{
    //alert("vinculacionServ");
    let headers = new HttpHeaders().set('Content-Type','application/x-www-form-urlencoded');
    let json = JSON.stringify({"user_token":sessionStorage.getItem('inside_session_code'),"token_diralmacen":almacen,"token_responsable":toknRespons,"token_caja":tokenCaja});
    //console.log(json);
    let parametros = 'json='+json;
    return this._httpClient.post(this.url+'finanzas_catalogos_vnculspnbcaja',parametros, {headers: headers}).pipe(
      catchError(this.handlerError)
    );
  }

  updatePersonalCj(tokenCaja:any,almacenOld:any,almacenNew:any,toknRespons:any): Observable<any>{
    let headers = new HttpHeaders().set('Content-Type','application/x-www-form-urlencoded');
    let json = JSON.stringify({"user_token":sessionStorage.getItem('inside_session_code'),"token_caja":tokenCaja,"token_almacenOld":almacenOld,
      "token_almacenNew":almacenNew,"token_responsables":toknRespons});
    //console.log(json);
    let parametros = 'json='+json;
    return this._httpClient.post(this.url+'finanzas_catalogos_updtpersnew',parametros, {headers: headers}).pipe(
      catchError(this.handlerError)
    );
  }

  updateDirResponsCaja(regCaja:cajaAngularModelo,tokenCaja:any):Observable<any>{
    let headers = new HttpHeaders().set('Content-Type','application/x-www-form-urlencoded');
    let json = JSON.stringify({"user_token":sessionStorage.getItem('inside_session_code'),"regCaja":regCaja,"token_caja":tokenCaja});
    //console.log(json);
    let params = 'json='+json;
    return this._httpClient.put(this.url+'finanzas_catalogos_updatealmacencaja',params,{headers: headers})
    .pipe(catchError(this.handlerError))
  }

  getresponsableCajaCompras():Observable<any>{
    let headers = new HttpHeaders().set('Content-Type','application/x-www-form-urlencoded');
    let json = JSON.stringify({"user_token":sessionStorage.getItem('inside_session_code')});
    console.log(json);
    let params = 'json='+json;
    return this._httpClient.post(this.url+'finanzas_catalogos_responsablecaja',params,{headers: headers})
    .pipe(catchError(this.handlerError))
  }

  getresponsableCajaVentas():Observable<any>{
    let headers = new HttpHeaders().set('Content-Type','application/x-www-form-urlencoded');
    let json = JSON.stringify({"user_token":sessionStorage.getItem('inside_session_code')});
    console.log(json);
    let params = 'json='+json;
    return this._httpClient.post(this.url+'finanzas_catalogos_responsablecaja',params,{headers: headers})
    .pipe(catchError(this.handlerError))
  }

  updateCaja(regCaja:cajaAngularModelo,tokCaja:any):Observable<any>{
    let caja = JSON.stringify({"user_token":sessionStorage.getItem('inside_session_code'),"token_caja":tokCaja,regCaja});
    console.log(caja);
    let parametros = 'json='+caja;
    let headers = new HttpHeaders().set('Content-Type','application/x-www-form-urlencoded');
    return this._httpClient.post(this.url+'finanzas_catalogos_updatecaja',parametros, {headers: headers}).pipe(
      catchError(this.handlerError)
    );
  }

  editaCorteCaja(tokCaja:any,tokenCortecaja:any,horarioCorteCaja:any):Observable<any>{
    let caja = JSON.stringify({"user_token":sessionStorage.getItem('inside_session_code'),"token_caja":tokCaja,"token_cortecaja":tokenCortecaja,"horario_cortecaja":horarioCorteCaja});
    //console.log(caja);
    let parametros = 'json='+caja;
    let headers = new HttpHeaders().set('Content-Type','application/x-www-form-urlencoded');
    return this._httpClient.post(this.url+'finanzas_catalogos_editacortecja',parametros, {headers: headers}).pipe(
      catchError(this.handlerError)
    );
  }

  eliminaCorteCaja(tokCaja:any,tokenCortecaja:any):Observable<any>{
    let caja = JSON.stringify({"user_token":sessionStorage.getItem('inside_session_code'),"token_caja":tokCaja,"token_cortecaja":tokenCortecaja});
    //console.log(caja);
    let parametros = 'json='+caja;
    let headers = new HttpHeaders().set('Content-Type','application/x-www-form-urlencoded');
    return this._httpClient.post(this.url+'finanzas_catalogos_eliminacortecja',parametros, {headers: headers}).pipe(
      catchError(this.handlerError)
    );
  }

  guardarNewCorteCaja(tokCaja:any,horarioCortCaja:any):Observable<any>{
    let caja = JSON.stringify({"user_token":sessionStorage.getItem('inside_session_code'),"token_caja":tokCaja,"horario_cortecaja":horarioCortCaja});
    //console.log(caja);
    let parametros = 'json='+caja;
    let headers = new HttpHeaders().set('Content-Type','application/x-www-form-urlencoded');
    return this._httpClient.post(this.url+'finanzas_catalogos_newcortecja',parametros, {headers: headers}).pipe(
      catchError(this.handlerError)
    );
  }

  registraCaja(regCaja:cajaAngularModelo):Observable<any>{
    let caja = JSON.stringify({
      "user_token":sessionStorage.getItem('inside_session_code'),
      "descripcion":regCaja.descripcion,
      "establecimiento_token":regCaja.establecimiento_token,
      "vendedor":regCaja.vendedor,
      "moneda":regCaja.moneda,
      "cuenta_contable":regCaja.cuenta_contable,
      "servegresos":regCaja.servegresos,
      "servingresos":regCaja.servingresos,
      "servpropias":regCaja.servpropias,
      //"turnos":regCaja.t,
    });
    console.log(caja);
    let parametros = 'json='+caja;
    let headers = new HttpHeaders().set('Content-Type','application/x-www-form-urlencoded');
    return this._httpClient.post(this.url+'finanzas_catalogos_registracaja',parametros, {headers: headers}).pipe(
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
