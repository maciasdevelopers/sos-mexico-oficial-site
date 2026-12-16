import { Injectable } from '@angular/core';
import { HttpClient, HttpHeaders } from '@angular/common/http';
import { Observable,throwError } from 'rxjs';
import { catchError } from 'rxjs/operators';
import { InterfBancos } from '../../interfaces/interf-bancos';
import { global } from '../shared/configuracion/global_ssic';
import { Usuarios } from '../../modelos/Usuarios';

@Injectable({
  providedIn: 'root'
})
export class PuntoVentaService {
  public url:string;
  httpOptions = {
    Headers: new HttpHeaders({
      'Content-type': 'Aplication/json'
    })
  }

  constructor(public httpcliente:HttpClient) {
    this.url = global.urlApi;
  }

  newPuntoVentaFinanzas(
    alias:string,
    establecimiento:string,
    responsable:string,

    vinculado_con_fondo_caja:boolean,
    cajas_vinculadas:any,
        
    vinculado_con_cuentas_banc:boolean,
    cuentas_banc_vinculadas:any,
        
    vinculado_con_monederos_electr:boolean,
    monederos_electr_vinculados:any,
        
    vinculado_con_dispositivos:boolean,
    dispositivos_vinculados:any,

    observaciones:string
  ): Observable<any>{
    let data = {
      "punto_venta_alias":alias,
      "punto_venta_establecimiento":establecimiento,
      "punto_venta_responsable":responsable,

      "vinculado_con_fondo_caja":vinculado_con_fondo_caja,
      "punto_venta_cajas_vinculadas":cajas_vinculadas,
        
      "vinculado_con_cuentas_banc":vinculado_con_cuentas_banc,
      "punto_venta_cuentas_banc_vinculadas":cuentas_banc_vinculadas,
        
      "vinculado_con_monederos_electr":vinculado_con_monederos_electr,
      "punto_venta_monederos_electr_vinculados":monederos_electr_vinculados,
        
      "vinculado_con_dispositivos":vinculado_con_dispositivos,
      "punto_venta_dispositivos_vinculados":dispositivos_vinculados,

      "punto_venta_observaciones":observaciones
    };
    //console.log(JSON.stringify(data))
    return this.httpcliente.post(this.url+'finanzas_catalogos_puntodeventa_registrar',data)
    .pipe(catchError(this.handlerError));
  }

  catalogoPuntoDeVenta(filtro: any, periodo_inicio: string = '', periodo_fin: string = ''): Observable<any> {
    let data = {
      "periodo": filtro,
      "periodo_inicio": periodo_inicio,
      "periodo_fin": periodo_fin
    };
    return this.httpcliente.post(this.url+'finanzas_catalogos_puntodeventa_lista',data)
    .pipe(catchError(this.handlerError));
  }

  verPuntoVenta(token_puntodeventa:any):Observable<any>{
    let data = {"token_puntodeventa":token_puntodeventa};
    return this.httpcliente.post(this.url+'finanzas_catalogos_puntodeventa_detalle',data)
    .pipe(catchError(this.handlerError))
  }

  actualizarPuntoVenta(
    token_puntodeventa:any,
    alias:string,
    establecimiento:string,
    responsable:string,

    vinculado_con_fondo_caja:boolean,
    cajasEliminar:any,
    cajasNuevas:any,
        
    vinculado_con_cuentas_banc:boolean,
    cuentasBankEliminar:any,
    cuentasBankNuevas:any,
        
    vinculado_con_monederos_electr:boolean,
    moneEleEliminar:any,
    monederosNuevos:any,
        
    vinculado_con_dispositivos:boolean,
    dispositivosEliminar:any,
    dispositivosNuevos:any,

    observaciones:string
  ):Observable<any>{
    let data = {
      "token_puntodeventa":token_puntodeventa,
      "punto_venta_alias":alias,
      "punto_venta_establecimiento":establecimiento,
      "punto_venta_responsable":responsable,

      "vinculado_con_fondo_caja":vinculado_con_fondo_caja,
      "cajas_eliminar":cajasEliminar,
      "cajas_nuevas":cajasNuevas,
        
      "vinculado_con_cuentas_banc":vinculado_con_cuentas_banc,
      "cuentas_banc_eliminar":cuentasBankEliminar,
      "cuentas_banc_nuevas":cuentasBankNuevas,
        
      "vinculado_con_monederos_electr":vinculado_con_monederos_electr,
      "monederos_electr_eliminar":moneEleEliminar,
      "monederos_electr_nuevas":monederosNuevos,
        
      "vinculado_con_dispositivos":vinculado_con_dispositivos,
      "dispositivos_eliminar":dispositivosEliminar,
      "dispositivos_nuevas":dispositivosNuevos,

      "punto_venta_observaciones":observaciones
    };
    //console.log(data);
    return this.httpcliente.post(this.url+'finanzas_catalogos_puntodeventa_actualizar',data)
    .pipe(catchError(this.handlerError))
  }

  catalogoPuntoVentaEliminados():Observable<any>{
    return this.httpcliente.post(this.url+'finanzas_catalogos_puntodeventa_papelera_catalogo',null)
    .pipe(catchError(this.handlerError))
  }

  eliminarPermPuntoVenta(token_puntodeventa:any):Observable<any>{
    let data = {"token_puntodeventa":token_puntodeventa};
    return this.httpcliente.post(this.url+'finanzas_catalogos_puntodeventa_eliminar',data)
    .pipe(catchError(this.handlerError))
  }

  getMiPuntoDeVenta():Observable<any>{
    return this.httpcliente.post(this.url+'finanzas_catalogos_mi_punto_de_venta',null)
    .pipe(catchError(this.handlerError))
  }

//asociados
  newPuntoVentaAsociados(alias:any,nombre:any,responsable:any,observaciones:any): Observable<any>{
    let data = {
      "punto_venta_alias":alias,
      "punto_venta_nombre":nombre,
      "punto_venta_responsable":responsable,
      "punto_venta_observaciones":observaciones
    };
    return this.httpcliente.post(this.url+'finanzas_catalogos_puntodeventa_registrar',data).pipe(
      catchError(this.handlerError)
    );
  }

  catalogoPuntoDeVentaAsociados(): Observable<any>{
    return this.httpcliente.post(this.url+'finanzas_catalogos_puntodeventa_lista',null)
    .pipe(catchError(this.handlerError));
  }

  verPuntoVentaAsociados(token_puntodeventa:any):Observable<any>{
    let data = {"token_puntodeventa":token_puntodeventa};
    return this.httpcliente.post(this.url+'finanzas_catalogos_puntodeventa_actualizar',data)
    .pipe(catchError(this.handlerError))
  }

  actualizarPuntoVentaAsociados(token_puntodeventa:any,alias:any,tipo:any,tasa_tarifa:any,importe:any):Observable<any>{
    let data = {
      "token_puntodeventa":token_puntodeventa,
      "impuesto_alias":alias,
      "impuesto_tipo":tipo,
      "impuesto_tasa_tarifa":tasa_tarifa,
      "impuesto_importe":importe
    };
    return this.httpcliente.post(this.url+'finanzas_catalogos_puntodeventa_actualizar',data)
    .pipe(catchError(this.handlerError))
  }

  catalogoPuntoVentaEliminadosAsociados():Observable<any>{
    return this.httpcliente.post(this.url+'finanzas_catalogos_puntodeventa_papelera_catalogo',null)
    .pipe(catchError(this.handlerError))
  }

  eliminarPermPuntoVentaAsociados(token_puntodeventa:any):Observable<any>{
    let data = {"token_puntodeventa":token_puntodeventa};
    return this.httpcliente.post(this.url+'finanzas_catalogos_puntodeventa_eliminar',data)
    .pipe(catchError(this.handlerError))
  }

  //ambas
  papeleraSavePuntoVenta(token_puntodeventa:any):Observable<any>{
    let data = {"token_puntodeventa":token_puntodeventa};
    return this.httpcliente.post(this.url+'finanzas_catalogos_puntodeventa_papelera_save',data)
    .pipe(catchError(this.handlerError))
  }

  restaurarPuntoVenta(token_puntodeventa:any):Observable<any>{
    let data = {"token_puntodeventa":token_puntodeventa};
    return this.httpcliente.post(this.url+'finanzas_catalogos_puntodeventa_restaurar',data)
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
