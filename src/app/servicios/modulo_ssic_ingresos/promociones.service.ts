import { Injectable } from '@angular/core';
import { HttpClient, HttpHeaders } from '@angular/common/http';
import { Observable,throwError } from 'rxjs';
import { catchError } from 'rxjs/operators';
import { global } from '../shared/configuracion/global_ssic';
import { promocionesAngularModelo } from '../../modelos/promocionesAngularModelo';

@Injectable({
  providedIn: 'root'
})
export class PromocionesService {
  public url: string;
  httpOptions = {
    Headers: new HttpHeaders({
      'Content-Type': 'application/json'
    })
  }
  constructor(private _httpClient: HttpClient) {
    this.url = global.urlApi;
  }

  getMaxfolioPromo():Observable<any>{
    return this._httpClient.post(this.url+'ingresos_catalogos_foliomaxpromocion',null)
    .pipe(catchError(this.handlerError))
  }

  getfolioPromoNewReg():Observable<any>{
    return this._httpClient.post(this.url+'ingresos_catalogos_folionewpromocion',null)
    .pipe(catchError(this.handlerError))
  }

  getListaPromociones(filtro:any,periodo_inicio:string = '',periodo_fin:string = ''):Observable<any>{
    let data = {"periodo":filtro,"periodo_inicio":periodo_inicio,"periodo_fin":periodo_fin};
    return this._httpClient.post(this.url+'ingresos_catalogos_listapromociones',data)
    .pipe(catchError(this.handlerError))
  }

  getListapromocionesdesac(filtro:any,periodo_inicio:string = '',periodo_fin:string = ''):Observable<any>{
    let data = {"periodo":filtro,"periodo_inicio":periodo_inicio,"periodo_fin":periodo_fin};
    return this._httpClient.post(this.url+'ingresos_catalogos_promocionesdesac',data)
    .pipe(catchError(this.handlerError))
  }

  getViewPromociones(token_promocion:any):Observable<any>{
    let data = {"token_promocion":token_promocion};
    return this._httpClient.post(this.url+'ingresos_catalogos_promocionesselected',data)
    .pipe(catchError(this.handlerError))
  }

  getListapromocionesdelete():Observable<any>{
    return this._httpClient.post(this.url+'ingresos_catalogos_promocionesdelete',null)
    .pipe(catchError(this.handlerError))
  }

  registraPromocion(promocionesModelo:promocionesAngularModelo):Observable<any>{
    let data = {
      "fecha_contab_promo":promocionesModelo.fecha_contab_promo,
      "alias":promocionesModelo.alias,
      "concepto":promocionesModelo.concepto,
      "aplicacion":promocionesModelo.aplicacion,
      "monto":promocionesModelo.monto,
      "tipo":promocionesModelo.tipo,
      "fecha_inicia":promocionesModelo.fecha_inicia,
      "fecha_termina":promocionesModelo.fecha_termina
    };
    return this._httpClient.post(this.url+'ingresos_catalogos_registranuevopromocion',data)
    .pipe(catchError(this.handlerError));
  }

  updatePromocion(
    alias:any,
    concepto:any,
    aplicacion:any,
    monto:any,
    tipo:any,
    fecha_inicia:any,
    fecha_termina:any,
    token_promocion:any
  ):Observable<any>{
    let data = {
      "token_promocion":token_promocion,
      //"fecha_contab_promo":fecha_contab_promo,
      "alias":alias,
      "concepto":concepto,
      "aplicacion":aplicacion,
      "monto":monto,
      "tipo":tipo,
      "fecha_inicia":fecha_inicia,
      "fecha_termina":fecha_termina
    };
    return this._httpClient.post(this.url+'ingresos_catalogos_updategeneralespromocion',data)
    .pipe(catchError(this.handlerError));
  }

  activarPromocion(token_promocion:any):Observable<any>{
    let data = {"token_promocion":token_promocion};
    return this._httpClient.post(this.url+'ingresos_catalogos_habilitapromocion',data)
    .pipe(catchError(this.handlerError));
  }

  desactivarPromocion(token_promocion:any):Observable<any>{
    let data = {"token_promocion":token_promocion};
    return this._httpClient.post(this.url+'ingresos_catalogos_desactivapromocion',data)
    .pipe(catchError(this.handlerError));
  }

  eliminarPromocion(token_promocion:any):Observable<any>{
    let data = {"token_promocion":token_promocion};
    return this._httpClient.post(this.url+'ingresos_catalogos_eliminapromocion',data)
    .pipe(catchError(this.handlerError));
  }

  restaurarPromocion(token_promocion:any):Observable<any>{
    let data = {"token_promocion":token_promocion};
    return this._httpClient.post(this.url+'ingresos_catalogos_restaurapromocion',data)
    .pipe(catchError(this.handlerError));
  }

  eliminarPermPromocion(token_promocion:any):Observable<any>{
    let data = {"token_promocion":token_promocion};
    return this._httpClient.post(this.url+'ingresos_catalogos_deadeliminapromocion',data)
    .pipe(catchError(this.handlerError));
  }

  //productos
    registrarProductoPromo(arrayAltaPromociones:any,token_cat_productos:any):Observable<any>{
      let data = {"arrayAltaPromociones":arrayAltaPromociones,"token_cat_productos":token_cat_productos};
      return this._httpClient.post(this.url+'ingresos_catalogos_registrapromocionmercancia',data)
      .pipe(catchError(this.handlerError));
    }

    vincularProductoPromo(token_promocion:any,token_cat_productos:any):Observable<any>{
      let data = {"token_promocion":token_promocion,"token_cat_productos":token_cat_productos};
      return this._httpClient.post(this.url+'ingresos_catalogos_vincpromocionmercancia',data)
      .pipe(catchError(this.handlerError));
    }

    desvincularProductoPromo(token_promocion:any,tokenPromoDetalle:any,token_cat_productos:any):Observable<any>{
      let data = {"token_promocion":token_promocion,"tokenPromoDetalle":tokenPromoDetalle,"token_cat_productos":token_cat_productos};
      return this._httpClient.post(this.url+'ingresos_catalogos_desvincpromocionmercancia',data)
      .pipe(catchError(this.handlerError));
    }

  //servicios
    registrarServicioPromo(arrayAltaPromociones:any,token_cat_servicios:any):Observable<any>{
      let data = {"arrayAltaPromociones":arrayAltaPromociones,"token_cat_servicios":token_cat_servicios};
      return this._httpClient.post(this.url+'ingresos_catalogos_registrapromocionservicio',data)
      .pipe(catchError(this.handlerError));
    }

    vincularServicioPromo(token_promocion:any,token_cat_servicios:any):Observable<any>{
      let data = {"token_promocion":token_promocion,"token_cat_servicios":token_cat_servicios};
      return this._httpClient.post(this.url+'ingresos_catalogos_vincpromocionservicio',data)
      .pipe(catchError(this.handlerError));
    }

    desvincularServicioPromo(token_promocion:any,tokenPromoDetalle:any,token_cat_servicios:any):Observable<any>{
      let data = {"token_promocion":token_promocion,"tokenPromoDetalle":tokenPromoDetalle,"token_cat_servicios":token_cat_servicios};
      return this._httpClient.post(this.url+'ingresos_catalogos_desvincpromocionservicio',data)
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
