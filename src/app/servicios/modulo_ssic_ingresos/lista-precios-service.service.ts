import { Injectable } from '@angular/core';
import { HttpClient, HttpHeaders } from '@angular/common/http';
import { Observable, throwError } from 'rxjs';
import { catchError } from 'rxjs/operators';
import { global } from '../shared/configuracion/global_ssic';

@Injectable({
  providedIn: 'root'
})
export class ListaPreciosServiceService {
  public url: string;
  httpOptions = {
    Headers: new HttpHeaders({
      'Content-Type': 'application/json'
    })
  }

  constructor(private _httpClient: HttpClient) {
    this.url = global.urlApi;
  }

  getCatalogoListaPrecios():Observable<any>{
    return this._httpClient.post(this.url+'ingresos_catalogos_getlistaprecios',null)
    .pipe(catchError(this.handlerError));
  }

  getGralListaPrecios():Observable<any>{
    return this._httpClient.post(this.url+'ingresos_catalogos_lista_precios_general',null)
    .pipe(catchError(this.handlerError));
  }

  getListaPreciosUpdated(token_det_list_precios:string):Observable<any>{
    let data = {"token_det_list_precios": token_det_list_precios};
    return this._httpClient.post(this.url+'ingresos_catalogos_lista_precios_updated',data)
    .pipe(catchError(this.handlerError));
  }

  //mercancias
    getProductosListaPrecios():Observable<any>{
      return this._httpClient.post(this.url+'ingresos_catalogos_lista_precios_mercancias',null)
      .pipe(catchError(this.handlerError));
    }

    registraListaPreciosProd(
      token_articulo:string,
      moneda_homologada:string,
      esquema_impuestos:any,
      precio_base:string,
      pub_gen_precio:string,
      medio_mayoreo_precio:string,
      mayoreo_distribuidor_precio:string,
      esp_corpo_precio:string,
      promo_liquida_precio:string
    ):Observable<any>{
      let data = {
        "token_articulo":token_articulo,
        "moneda_homologada":moneda_homologada,
        "esquema_impuestos":esquema_impuestos,
        "precio_base":precio_base,
        "pub_gen_precio":pub_gen_precio,
        "medio_mayoreo_precio":medio_mayoreo_precio,
        "mayoreo_distribuidor_precio":mayoreo_distribuidor_precio,
        "esp_corpo_precio":esp_corpo_precio,
        "promo_liquida_precio":promo_liquida_precio
      };
      return this._httpClient.post(this.url+'ingresos_catalogos_registralistapreciosmercancias',data)
      .pipe(catchError(this.handlerError));
    }

    actualizaListaPreciosProd(
      token_articulo:string,
      token_det_list_precios:string,
      moneda_homologada:string,
      esquema_impuestos:any,
      precio_base:string,
      pub_gen_precio:string,
      medio_mayoreo_precio:string,
      mayoreo_distribuidor_precio:string,
      esp_corpo_precio:string,
      promo_liquida_precio:string
    ):Observable<any>{
      let data = {
        "token_articulo":token_articulo,
        "token_det_list_precios":token_det_list_precios,
        "moneda_homologada":moneda_homologada,
        "esquema_impuestos":esquema_impuestos,
        "precio_base":precio_base,
        "pub_gen_precio":pub_gen_precio,
        "medio_mayoreo_precio":medio_mayoreo_precio,
        "mayoreo_distribuidor_precio":mayoreo_distribuidor_precio,
        "esp_corpo_precio":esp_corpo_precio,
        "promo_liquida_precio":promo_liquida_precio
      };
      return this._httpClient.post(this.url+'ingresos_catalogos_updatelistapreciosmercancias',data)
      .pipe(catchError(this.handlerError));
    }

  //servicios
    getServiciosListaPrecios():Observable<any>{
      return this._httpClient.post(this.url+'ingresos_catalogos_lista_precios_servicios',null)
      .pipe(catchError(this.handlerError));
    }

    simulaprecioservicio(token_cat_servicios:any,precio_base:any):Observable<any>{
      let data = {
        "token_cat_servicios":token_cat_servicios,
        "precio_base":precio_base
      };
      return this._httpClient.post(this.url+'ingresos_catalogos_simulaprecioservicio',data)
      .pipe(catchError(this.handlerError));
    }

    registraListaPreciosServ(
      token_articulo:string,
      moneda_homologada:string,
      esquema_impuestos:any,
      precio_base:string,
      pub_gen_precio:string,
      medio_mayoreo_precio:string,
      mayoreo_distribuidor_precio:string,
      esp_corpo_precio:string,
      promo_liquida_precio:string
    ):Observable<any>{
      let data = {
        "token_articulo":token_articulo,
        "moneda_homologada":moneda_homologada,
        "esquema_impuestos":esquema_impuestos,
        "precio_base":precio_base,
        "pub_gen_precio":pub_gen_precio,
        "medio_mayoreo_precio":medio_mayoreo_precio,
        "mayoreo_distribuidor_precio":mayoreo_distribuidor_precio,
        "esp_corpo_precio":esp_corpo_precio,
        "promo_liquida_precio":promo_liquida_precio
      };
      return this._httpClient.post(this.url+'ingresos_catalogos_registralistapreciosserv',data)
      .pipe(catchError(this.handlerError));
    }

    actualizaListaPreciosServ(
      token_articulo:string,
      token_det_list_precios:string,
      moneda_homologada:string,
      esquema_impuestos:any,
      precio_base:string,
      pub_gen_precio:string,
      medio_mayoreo_precio:string,
      mayoreo_distribuidor_precio:string,
      esp_corpo_precio:string,
      promo_liquida_precio:string
    ):Observable<any>{
      let data = {
        "token_articulo":token_articulo,
        "token_det_list_precios":token_det_list_precios,
        "moneda_homologada":moneda_homologada,
        "esquema_impuestos":esquema_impuestos,
        "precio_base":precio_base,
        "pub_gen_precio":pub_gen_precio,
        "medio_mayoreo_precio":medio_mayoreo_precio,
        "mayoreo_distribuidor_precio":mayoreo_distribuidor_precio,
        "esp_corpo_precio":esp_corpo_precio,
        "promo_liquida_precio":promo_liquida_precio
      };
      return this._httpClient.post(this.url+'ingresos_catalogos_updatelistapreciosserv',data)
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
