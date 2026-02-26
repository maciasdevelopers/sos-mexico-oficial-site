import { Injectable } from '@angular/core';
import { HttpClient, HttpHeaders, HttpParams } from '@angular/common/http';
import { Observable,throwError } from 'rxjs';
import { catchError } from 'rxjs/operators';
import { global } from '../global_ssic';
import { Usuarios } from '../../modelos/Usuarios';
import { loteAngularModelo } from '../../modelos/loteAngularModelo';
import { loteDetailAngularModelo } from '../../modelos/loteDetailAngularModelo';

@Injectable({
  providedIn: 'root'
})
export class LotesServService {
  public url: string;
  httpOptions:any = {
    Headers: new HttpHeaders({
      'Content-Type': 'application/json'
    })
  }

  constructor(private _httpClient: HttpClient) {
    this.url = global.urlApi;
  }

  listaLotesvigentes():Observable<any>{
    let headers = new HttpHeaders().set('Content-Type','application/x-www-form-urlencoded');
    let json = JSON.stringify({"user_token":sessionStorage.getItem('inside_session_code')});
    console.log(json)
    let params = 'json='+json;
    return this._httpClient.post(this.url+'inventarios_catalogos_listalotesvigentes',params,{headers: headers})
    .pipe(catchError(this.handlerError))
  }

  loteseliminacion(token_lote:any):Observable<any>{
    let headers = new HttpHeaders().set('Content-Type','application/x-www-form-urlencoded');
    let json = JSON.stringify({"user_token":sessionStorage.getItem('inside_session_code'),"token_lote":token_lote});
    console.log(json)
    let params = 'json='+json;
    return this._httpClient.post(this.url+'inventarios_catalogos_listalotesdelete',params,{headers: headers})
    .pipe(catchError(this.handlerError))
  }

  listaLotesDetalle(token_lote:any):Observable<any>{
    let headers = new HttpHeaders().set('Content-Type','application/x-www-form-urlencoded');
    let json = JSON.stringify({"user_token":sessionStorage.getItem('inside_session_code'),"token_lote":token_lote});
    let params = 'json='+json;
    console.log(json);
    return this._httpClient.post(this.url+'inventarios_catalogos_detalleegresoslote',params,{headers: headers})
    .pipe(catchError(this.handlerError))
  }

  updateLotes(imagenAltaPdfevidencialote:any,modelLote:loteDetailAngularModelo):Observable<any>{
    const formData = new FormData();
    console.log(imagenAltaPdfevidencialote);
    let sos_tokens:any = sessionStorage.getItem('inside_session_code');
    formData.append('user_token',sos_tokens);
    if (imagenAltaPdfevidencialote != undefined) {
      formData.append('imagenAltaPdfevidencialote', imagenAltaPdfevidencialote, imagenAltaPdfevidencialote.name);
    }
    formData.append('arrayLote',JSON.stringify(modelLote));
    console.log(formData);
    return this._httpClient.post(this.url+'inventarios_catalogos_actualizaegresoslote',formData)
    .pipe(catchError(this.handlerError));
  }

  listaLotesdeleted():Observable<any>{
    let headers = new HttpHeaders().set('Content-Type','application/x-www-form-urlencoded');
    let json = JSON.stringify({"user_token":sessionStorage.getItem('inside_session_code')});
    let params = 'json='+json;
    return this._httpClient.post(this.url+'inventarios_catalogos_listadeletedlotes',params,{headers: headers})
    .pipe(catchError(this.handlerError))
  }

  lotesrestauracion(token_lote:any):Observable<any>{
    let headers = new HttpHeaders().set('Content-Type','application/x-www-form-urlencoded');
    let json = JSON.stringify({"user_token":sessionStorage.getItem('inside_session_code'),"token_lote":token_lote});
    let params = 'json='+json;
    return this._httpClient.post(this.url+'inventarios_catalogos_restartlote',params,{headers: headers})
    .pipe(catchError(this.handlerError))
  }

  loteseliminacionperm(token_lote:any):Observable<any>{
    let headers = new HttpHeaders().set('Content-Type','application/x-www-form-urlencoded');
    let json = JSON.stringify({"user_token":sessionStorage.getItem('inside_session_code'),"token_lote":token_lote});
    let params = 'json='+json;
    return this._httpClient.post(this.url+'inventarios_catalogos_deleteloteperm',params,{headers: headers})
    .pipe(catchError(this.handlerError))
  }

  registroLotes(imagenAltaPdfevidencialote:File,modelLote:loteAngularModelo):Observable<any>{
    const formData = new FormData();
    let sos_tokens:any = sessionStorage.getItem('inside_session_code');
    formData.append('user_token',sos_tokens);
    if (imagenAltaPdfevidencialote) {
      formData.append('imagenAltaPdfevidencialote', imagenAltaPdfevidencialote, imagenAltaPdfevidencialote.name);
    }
    formData.append('arrayLote',JSON.stringify(modelLote));
    console.log(formData);
    return this._httpClient.post(this.url+'inventarios_catalogos_registraLote',formData)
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
