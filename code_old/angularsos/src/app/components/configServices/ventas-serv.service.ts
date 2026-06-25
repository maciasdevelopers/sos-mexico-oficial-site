import { Injectable } from '@angular/core';
import { HttpClient, HttpHeaders, HttpParams } from '@angular/common/http';
import { Observable,throwError } from 'rxjs';
import { catchError } from 'rxjs/operators'; 
import { global } from 'src/app/components/configServices/global';
import { Usuarios } from 'src/app/modelos/usuarios';

@Injectable({
  providedIn: 'root'
})
export class VentasServService {
  public url: string;
  public user:any;
  httpOptions:any = {
    Headers: new HttpHeaders({
      'Content-Type': 'application/json'
    })
  }

  constructor(private _httpClient: HttpClient) { 
    this.url = global.urlApi;
    this.user = localStorage.getItem('tokenUsuario');
  }

  folioNewVenta(usuarioArray:Usuarios):Observable<any>{
    usuarioArray.user_token = this.user;
    let headers = new HttpHeaders().set('Content-Type','application/x-www-form-urlencoded');
    let json = JSON.stringify(usuarioArray);
    let params = 'json='+json;
    return this._httpClient.post(this.url+'newFolioVenta',params,{headers: headers})
    .pipe(catchError(this.errorHandler))
  }

  listaArticulos(usuarioArray:Usuarios):Observable<any>{
    usuarioArray.user_token = this.user;
    let headers = new HttpHeaders().set('Content-Type','application/x-www-form-urlencoded');
    let json = JSON.stringify(usuarioArray);
    let params = 'json='+json;
    return this._httpClient.post(this.url+'cargaArticulosVenta',params,{headers: headers})
    .pipe(catchError(this.errorHandler))
  }

  getArticuloDet(tokenArticulo:any,cantidad:any,valdescuento:any,arrayTokenDescuento:any,valpromocion:any,importePartida:any):Observable<any>{
    //usuarioArray.user_token = this.user;
    //usuarioArray.emp_token = tokenArticulo;
    let headers = new HttpHeaders().set('Content-Type','application/x-www-form-urlencoded');
    let json = JSON.stringify({"user_token":this.user,"tkn_articulo":tokenArticulo,
      "cantidad":cantidad,"descuento":valdescuento,"arrayDescuentos":arrayTokenDescuento,"promocion":valpromocion,"importePartida":importePartida});
      console.log(json);
    let params = 'json='+json;
    return this._httpClient.post(this.url+'descargarttosell',params,{headers: headers})
    .pipe(catchError(this.errorHandler))
  }

  getArticuloDetProd(arrayselectLotSerAdu:any,tokenArticulo:any,cantidad:any,valdescuento:any,arrayTokenDescuento:any,valpromocion:any,importePartida:any):Observable<any>{
    //usuarioArray.user_token = this.user;
    //usuarioArray.emp_token = tokenArticulo;
    let headers = new HttpHeaders().set('Content-Type','application/x-www-form-urlencoded');
    let json = JSON.stringify({"user_token":this.user,"lotSerAdu":arrayselectLotSerAdu,"tkn_articulo":tokenArticulo,
      "cantidad":cantidad,"descuento":valdescuento,"arrayDescuentos":arrayTokenDescuento,"promocion":valpromocion,"importePartida":importePartida});
      console.log(json);
    let params = 'json='+json;
    return this._httpClient.post(this.url+'descargarttosellpr',params,{headers: headers})
    .pipe(catchError(this.errorHandler))
  }

  registraVenta(
    HiddenclienteToken:any,
    ListaPrecV:any,
    MonedaClientV:any,
    TipoCambioClientV:any,
    arrayDesgloseVenta:any,
    datosCaja:any,
    datosCajaAlmacenDir:any,
    responsableEntrega:any,
    arrayFormaPago:any):Observable<any>{
    //usuarioArray.user_token = this.user;
    //usuarioArray.emp_token = tokenArticulo;
    let headers = new HttpHeaders().set('Content-Type','application/x-www-form-urlencoded');
    let json = JSON.stringify({"user_token":this.user,
      "HiddenclienteToken":HiddenclienteToken,
      "ListaPrecV":ListaPrecV,
      "MonedaClientV":MonedaClientV,
      "TipoCambioClientV":TipoCambioClientV,
      "arrayDesgloseVenta":arrayDesgloseVenta,
      "datosCaja":datosCaja,
      "datosCajaAlmacenDir":datosCajaAlmacenDir,
      "responsableEntrega":responsableEntrega,
      "arrayFormaPago":arrayFormaPago});
      console.log(json);
    let params = 'json='+json;
    return this._httpClient.post(this.url+'registraventa',params,{headers: headers}).pipe(catchError(this.errorHandler))
  }

  errorHandler(error: { error: { message: string; }; status: any; message: any; }){
		let errorMensaje = '';
		if(error.error instanceof ErrorEvent){
			errorMensaje = error.error.message;
		} else {
			errorMensaje = `Error code: ${error.status}\nMessage: ${error.message}`;
		}
		return throwError(errorMensaje);
	}

}
