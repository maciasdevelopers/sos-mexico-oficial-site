import { Injectable } from '@angular/core';
import { HttpClient, HttpHeaders } from '@angular/common/http';
import { Observable,throwError } from 'rxjs';
import { catchError } from 'rxjs/operators';
import { InterfDescuentos } from '../../interfaces/descuentos';
import { global } from '../global_ssic';
import { Usuarios } from '../../modelos/Usuarios';

@Injectable({
  providedIn: 'root'
})
export class DescuentosService {
  public url: string;
  httpOptions = {
    Headers: new HttpHeaders({
      'Content-Type': 'application/json'
    })
  }
  constructor(private _httpClient: HttpClient) {
    this.url = global.urlApi;
  }

  getMaxfolioDesc():Observable<any>{
    return this._httpClient.post(this.url+'ingresos_catalogos_foliomaxdescuentos',null)
    .pipe(catchError(this.handlerError))
  }

  getfolioDescNewReg():Observable<any>{
    return this._httpClient.post(this.url+'ingresos_catalogos_folionewdescuentos',null)
    .pipe(catchError(this.handlerError))
  }

  getListaDescuentos(filtro:any,periodo_inicio:string = '',periodo_fin:string = ''):Observable<any>{
    let data = {"periodo":filtro,"periodo_inicio":periodo_inicio,"periodo_fin":periodo_fin};
    return this._httpClient.post(this.url+'ingresos_catalogos_listadescuentos',data)
    .pipe(catchError(this.handlerError))
  }

  getListadescuentosdesac(filtro:any,periodo_inicio:string = '',periodo_fin:string = ''):Observable<any>{
    let data = {"periodo":filtro,"periodo_inicio":periodo_inicio,"periodo_fin":periodo_fin};
    return this._httpClient.post(this.url+'ingresos_catalogos_descuentosdesac',data)
    .pipe(catchError(this.handlerError))
  }

  getViewDescuento(token_descuento:any):Observable<any>{
    let data = {"token_descuento":token_descuento};
    return this._httpClient.post<InterfDescuentos[]>(this.url+'ingresos_catalogos_descuentosselected',data)
    .pipe(catchError(this.handlerError))
  }

  getListadescuentosdelete():Observable<InterfDescuentos[]>{
    return this._httpClient.post<InterfDescuentos[]>(this.url+'ingresos_catalogos_descuentosdelete',null)
    .pipe(catchError(this.handlerError))
  }

  registraDescuento(fecha_contab_desc:string,alias:string,concepto:string,aplicacion:string,monto:string,tipo:string,fecha_inicia:string,fecha_termina:string):Observable<any>{
    let data = {
      "fecha_contab_desc":fecha_contab_desc,
      "alias":alias,
      "concepto":concepto,
      "aplicacion":aplicacion,
      "monto":monto,
      "tipo":tipo,
      "fecha_inicia":fecha_inicia,
      "fecha_termina":fecha_termina
    };
    return this._httpClient.post(this.url+'ingresos_catalogos_registranuevodescuento',data)
    .pipe(catchError(this.handlerError));
  }

  updateDescuento(token_descuentos:string,alias:string,concepto:string,aplicacion:string,monto:string,tipo:string,fecha_inicia:string,fecha_termina:string):Observable<any>{
    let data = {
      "token_descuentos":token_descuentos,
      "alias":alias,
      "concepto":concepto,
      "aplicacion":aplicacion,
      "monto":monto,
      "tipo":tipo,
      "fecha_inicia":fecha_inicia,
      "fecha_termina":fecha_termina
    };
    console.log(data);
    return this._httpClient.post(this.url+'ingresos_catalogos_updategeneralesdescuento',data)
    .pipe(catchError(this.handlerError));
  }

  activarDescuento(token_descuento:any):Observable<any>{
    let data = {"token_descuento":token_descuento};
    return this._httpClient.post(this.url+'ingresos_catalogos_habilitadescuento',data)
    .pipe(catchError(this.handlerError));
  }

  desactivarDescuento(token_descuento:any):Observable<any>{
    let data = {"token_descuento":token_descuento};
    return this._httpClient.post(this.url+'ingresos_catalogos_desactivadescuento',data)
    .pipe(catchError(this.handlerError));
  }

  eliminarDescuento(token_descuento:any):Observable<any>{
    let data = {"token_descuento":token_descuento};
    return this._httpClient.post(this.url+'ingresos_catalogos_eliminadescuento',data)
    .pipe(catchError(this.handlerError));
  }

  restaurarDescuento(token_descuento:any):Observable<any>{
    let data = {"token_descuento":token_descuento};
    return this._httpClient.post(this.url+'ingresos_catalogos_restauradescuento',data)
    .pipe(catchError(this.handlerError));
  }

  eliminarPermDescuento(token_descuento:any):Observable<any>{
    let data = {"token_descuento":token_descuento};
    return this._httpClient.post(this.url+'ingresos_catalogos_deadeliminadescuento',data)
    .pipe(catchError(this.handlerError));
  }

  //productos
    registrarProductoDesc(arrayAltaDescuentos:any,token_cat_productos:any):Observable<any>{
      let data = {"arrayAltaDescuentos":arrayAltaDescuentos,"token_cat_productos":token_cat_productos};
      return this._httpClient.post(this.url+'ingresos_catalogos_registradescuentomercancia',data)
      .pipe(catchError(this.handlerError));
    }

    vincularProductoDesc(token_descuento:any,token_cat_productos:any):Observable<any>{
      let data = {"token_descuento":token_descuento,"token_cat_productos":token_cat_productos};
      return this._httpClient.post(this.url+'ingresos_catalogos_vincdescuentomercancia',data)
      .pipe(catchError(this.handlerError));
    }

    desvincularProductoDesc(token_descuento:any,tokenDescDetalle:any,token_cat_productos:any):Observable<any>{
      let data = {"token_descuento":token_descuento,"tokenDescDetalle":tokenDescDetalle,"token_cat_productos":token_cat_productos};
      return this._httpClient.post(this.url+'ingresos_catalogos_desvincdescuentomercancia',data)
      .pipe(catchError(this.handlerError));
    }

  //servicios
    registrarServicioDesc(arrayAltaDescuentos:any,token_cat_servicios:any):Observable<any>{
      let data = {"arrayAltaDescuentos":arrayAltaDescuentos,"token_cat_servicios":token_cat_servicios};
      return this._httpClient.post(this.url+'ingresos_catalogos_registradescuentoservicio',data)
      .pipe(catchError(this.handlerError));
    }

    vincularServicioDesc(token_descuento:any,token_cat_servicios:any):Observable<any>{
      let data = {"token_descuento":token_descuento,"token_cat_servicios":token_cat_servicios};
      console.log(data);
      return this._httpClient.post(this.url+'ingresos_catalogos_vincdescuentoservicio',data)
      .pipe(catchError(this.handlerError));
    }

    desvincularServicioDesc(token_descuento:any,tokenDescDetalle:any,token_cat_servicios:any):Observable<any>{
      let data = {"token_descuento":token_descuento,"tokenDescDetalle":tokenDescDetalle,"token_cat_servicios":token_cat_servicios};
      return this._httpClient.post(this.url+'ingresos_catalogos_desvincdescuentoservicio',data)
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
