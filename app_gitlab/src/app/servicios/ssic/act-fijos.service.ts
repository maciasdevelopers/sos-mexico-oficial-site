import { Injectable } from '@angular/core';
import { HttpClient, HttpHeaders } from '@angular/common/http';
import { Observable, throwError } from 'rxjs';
import { catchError } from 'rxjs/operators';
import { InterfActFijos } from '../../interfaces/interf-act-fijos';
import { global } from '../global_ssic';
import { Usuarios } from '../../modelos/Usuarios';
import { activoFijoAngularModelo } from '../../modelos/activoFijoAngularModelo';

@Injectable({
  providedIn: 'root'
})
export class ActFijosService {
  public url: string;
  httpOptions = {
    Headers: new HttpHeaders({
      'Content-Type': 'application/json'
    })
  } 

  constructor(private _httpClient: HttpClient) {
    this.url = global.urlApi;
  }

  registraActivoFijo(activoFijo:activoFijoAngularModelo):Observable<any>{
    let headers = new HttpHeaders().set('Content-Type','application/x-www-form-urlencoded'); //cabeceras
    let json = JSON.stringify({
      "user_token":sessionStorage.getItem('inside_session_code'),
      "categoria":activoFijo.categoria,
      "categoriaCuentaContable" :activoFijo.categoriaCuentaContable,
      "depreciacionContableTipo":activoFijo.depreciacionContableTipo,
      "depreciacionContablePeriodo":activoFijo.depreciacionContablePeriodo,
      "depreciacionContableImporte":activoFijo.depreciacionContableImporte,
      "depreciacionContableCuenta":activoFijo.depreciacionContableCuentaUno,
      "depreciacionContableCuentaDos":activoFijo.depreciacionContableCuentaDos,
      "depreciacionFiscalTipo":activoFijo.depreciacionFiscalTipo,
      "depreciacionFiscalPeriodo":activoFijo.depreciacionFiscalPeriodo,
      "depreciacionFiscalImporte":activoFijo.depreciacionFiscalImporte,
      "depreciacionFiscalCuenta":activoFijo.depreciacionFiscalCuentaUno,
      "depreciacionFiscalCuentaDos":activoFijo.depreciacionFiscalCuentaDos,
      "observaciones":activoFijo.observaciones
    });
    console.log(json);
    let parametros = 'json='+json;
    return this._httpClient.post(this.url+'inventarios_catalogos_appendactivofijo',parametros, {headers: headers})
    .pipe(catchError(this.handlerError));
  }

  clasificacionAct():Observable<any>{
    let headers = new HttpHeaders().set('Content-Type','application/x-www-form-urlencoded'); //cabeceras
    let json = JSON.stringify({"user_token":sessionStorage.getItem('inside_session_code')});
    //console.log(json);
    let parametros = 'json='+json;
    return this._httpClient.post(this.url+'inventarios_catalogos_clasificacionfijosactv',parametros, {headers: headers})
    .pipe(catchError(this.handlerError));
  }

  activosFijosEsteMes():Observable<any>{
    return this._httpClient.post(this.url+'inventarios_catalogos_listaActivosFijosEsteMes',null)
    .pipe(catchError(this.handlerError));
  }

  activosFijosMesAnterior():Observable<any>{
    return this._httpClient.post(this.url+'inventarios_catalogos_listaActivosFijosMesAnterior',null)
    .pipe(catchError(this.handlerError));
  }

  activosFijosPeriodoFechas(periodo_inicio:any,periodo_fin:any):Observable<any>{
    let data = {
      "periodo_inicio":periodo_inicio,
      "periodo_fin":periodo_fin
    };
    console.log(data);
    return this._httpClient.post(this.url+'inventarios_catalogos_listaActivosFijosPeriodoFechas',data)
    .pipe(catchError(this.handlerError));
  }

  activosFijosAllRegistros():Observable<any>{
    let headers = new HttpHeaders().set('Content-Type','application/x-www-form-urlencoded'); //cabeceras
    let json = JSON.stringify({"user_token":sessionStorage.getItem('inside_session_code')});
    console.log(json);
    let parametros = 'json='+json;
    return this._httpClient.post(this.url+'inventarios_catalogos_listaActivosFijosAllRegistros',parametros, {headers: headers})
    .pipe(catchError(this.handlerError));
  }

  activoscomprasFijosGet(cant_art_prorrateo:any):Observable<any>{
    let data = {"cant_art_prorrateo":cant_art_prorrateo};
    return this._httpClient.post(this.url+'egresos_compras_prorrateos_prorratear_activos_fijos',data)
    .pipe(catchError(this.handlerError));
  }

  viewActivoFijo(tknActivo:any):Observable<any>{
    let headers = new HttpHeaders().set('Content-Type','application/x-www-form-urlencoded'); //cabeceras
    let json = JSON.stringify({"user_token":sessionStorage.getItem('inside_session_code'),"activodata":tknActivo});
    console.log(json);
    let parametros = 'json='+json;
    return this._httpClient.post(this.url+'inventarios_catalogos_viewActivoFijo',parametros, {headers: headers})
    .pipe(catchError(this.handlerError));
  }

  actualizaGeneralesActivo(token_act_fijos:string,activoFijo:activoFijoAngularModelo):Observable<any>{
    let headers = new HttpHeaders().set('Content-Type','application/x-www-form-urlencoded'); //cabeceras
    let json = JSON.stringify({
      "user_token":sessionStorage.getItem('inside_session_code'),
      "token_act_fijos":token_act_fijos,
      "categoria":activoFijo.categoria,
      "categoriaCuentaContable" :activoFijo.categoriaCuentaContable,
      "depreciacionContableTipo":activoFijo.depreciacionContableTipo,
      "depreciacionContablePeriodo":activoFijo.depreciacionContablePeriodo,
      "depreciacionContableImporte":activoFijo.depreciacionContableImporte,
      "depreciacionContableCuenta":activoFijo.depreciacionContableCuentaUno,
      "depreciacionContableCuentaDos":activoFijo.depreciacionContableCuentaDos,
      "depreciacionFiscalTipo":activoFijo.depreciacionFiscalTipo,
      "depreciacionFiscalPeriodo":activoFijo.depreciacionFiscalPeriodo,
      "depreciacionFiscalImporte":activoFijo.depreciacionFiscalImporte,
      "depreciacionFiscalCuenta":activoFijo.depreciacionFiscalCuentaUno,
      "depreciacionFiscalCuentaDos":activoFijo.depreciacionFiscalCuentaDos,
      "observaciones":activoFijo.observaciones
    });

    console.log(json);
    let parametros = 'json='+json;
    return this._httpClient.post(this.url+'inventarios_catalogos_actualizageneralesactfijo',parametros, {headers: headers})
    .pipe(catchError(this.handlerError));
  }

  deletepapeleraactivofijo(tknActivo:any):Observable<any>{
    let headers = new HttpHeaders().set('Content-Type','application/x-www-form-urlencoded'); //cabeceras
    let json = JSON.stringify({"user_token":sessionStorage.getItem('inside_session_code'),"activodata":tknActivo});
    console.log(json);
    let parametros = 'json='+json;
    return this._httpClient.post(this.url+'inventarios_catalogos_deletepapeleraactivofijo',parametros, {headers: headers})
    .pipe(catchError(this.handlerError));
  }

  listaActivosFijosDeleted():Observable<any>{
    let headers = new HttpHeaders().set('Content-Type','application/x-www-form-urlencoded'); //cabeceras
    let json = JSON.stringify({"user_token":sessionStorage.getItem('inside_session_code')});
    //console.log(json);
    let parametros = 'json='+json;
    return this._httpClient.post(this.url+'inventarios_catalogos_listaActivosFijosDeleted',parametros, {headers: headers})
    .pipe(catchError(this.handlerError));
  }

  restartActivosFijos(tknActivo:any):Observable<any>{
    let headers = new HttpHeaders().set('Content-Type','application/x-www-form-urlencoded'); //cabeceras
    let json = JSON.stringify({"user_token":sessionStorage.getItem('inside_session_code'),"activodata":tknActivo});
    //console.log(json);
    let parametros = 'json='+json;
    return this._httpClient.post(this.url+'inventarios_catalogos_restartActivosFijos',parametros, {headers: headers})
    .pipe(catchError(this.handlerError));
  }

  deleteDeadActivosFijos(tknActivo:any):Observable<any>{
    let headers = new HttpHeaders().set('Content-Type','application/x-www-form-urlencoded'); //cabeceras
    let json = JSON.stringify({"user_token":sessionStorage.getItem('inside_session_code'),"activodata":tknActivo});
    //console.log(json);
    let parametros = 'json='+json;
    return this._httpClient.post(this.url+'inventarios_catalogos_deleteDeadActivosFijos',parametros, {headers: headers})
    .pipe(catchError(this.handlerError));
  }

  agregaClassActivo(imgActClassCaarga:File,cActConcepto:any,cActContable:any,cActFiscal:any):Observable<any>{
    const formData = new FormData();
    let sos_tokens:any = sessionStorage.getItem('inside_session_code');
    formData.append('user_token',sos_tokens);
    formData.append('imgActClassCaarga', imgActClassCaarga, imgActClassCaarga.name);
    formData.append('datosclass',JSON.stringify({"cActConcepto":cActConcepto,"cActContable":cActContable,"cActFiscal":cActFiscal}));
    console.log(formData);
    return this._httpClient.post(this.url+'inventarios_catalogos_agregaclassactivo',formData)
    .pipe(catchError(this.handlerError));
  }

  actualizaActivoProv(token_act_fijos:any,proveedor:any,activo_claveTkn:any,clave:any):Observable<any>{
    let headers = new HttpHeaders().set('Content-Type','application/x-www-form-urlencoded'); //cabeceras
    let json = JSON.stringify({"user_token":sessionStorage.getItem('inside_session_code'),"token_act_fijos":token_act_fijos,
      "tknProveedor":proveedor,"activo_claveTkn":activo_claveTkn,"clave":clave});
    console.log(json);
    let parametros = 'json='+json;
    return this._httpClient.post(this.url+'inventarios_catalogos_updateactivofijoprov',parametros, {headers: headers})
    .pipe(catchError(this.handlerError));
  }

  eliminarActivoProv(token_act_fijos:any,proveedor:any,activo_claveTkn:any):Observable<any>{
    let headers = new HttpHeaders().set('Content-Type','application/x-www-form-urlencoded'); //cabeceras
    let json = JSON.stringify({"user_token":sessionStorage.getItem('inside_session_code'),"token_act_fijos":token_act_fijos,
    "tknProveedor":proveedor,"activo_claveTkn":activo_claveTkn});
    console.log(json);
    let parametros = 'json='+json;
    return this._httpClient.post(this.url+'inventarios_catalogos_deleteactivofijoprov',parametros, {headers: headers})
    .pipe(catchError(this.handlerError));
  }

  addNewActivoProv(token_act_fijos:any,proveedor:any,clave:any):Observable<any>{
    let headers = new HttpHeaders().set('Content-Type','application/x-www-form-urlencoded'); //cabeceras
    let json = JSON.stringify({"user_token":sessionStorage.getItem('inside_session_code'),"token_act_fijos":token_act_fijos,
      "tknProveedor":proveedor,"clave":clave});
    console.log(json);
    let parametros = 'json='+json;
    return this._httpClient.post(this.url+'inventarios_catalogos_newactivofijoprov',parametros, {headers: headers})
    .pipe(catchError(this.handlerError));
  }

  //recepción
  guardarRecepcionActFijos(token_compras:any,arrayActFijos:any,imagenEvidenciaXMl:File,imagenEvidenciaPdf:File):Observable<any>{
    const formdataCompra = new FormData();
    if (imagenEvidenciaXMl) {
      formdataCompra.append('imagenEvidenciaXMl',imagenEvidenciaXMl,imagenEvidenciaXMl.name);
    } else {
      formdataCompra.append('imagenEvidenciaXMl','');
    }
    if (imagenEvidenciaPdf) {
      formdataCompra.append('imagenEvidenciaPdf',imagenEvidenciaPdf,imagenEvidenciaPdf.name);
    } else {
      formdataCompra.append('imagenEvidenciaPdf','');
    }
    console.log(arrayActFijos);
    formdataCompra.append('dataCompra',JSON.stringify({"user_token":sessionStorage.getItem('inside_session_code'),"token_compra":token_compras,"arrayActFijos":arrayActFijos}));

    return this._httpClient.post(this.url+'egresos_compras_buyrecibeactfijos',formdataCompra).pipe(
      catchError(this.handlerError)
    ); // enviar las peticiones ajax
  }

  guardarRecepcionActivos(token_compras:any,activos_fijos:any):Observable<any>{
    let json = JSON.stringify({"token_compra":token_compras,"activos_fijos":activos_fijos});
    console.log(json);
    let data = {"token_compra":token_compras,"activos_fijos":activos_fijos};
    return this._httpClient.post(this.url+'inventarios_movimientos_recibe_activo',data).pipe(
      catchError(this.handlerError)
    ); // enviar las peticiones ajax
  }

  //contabilidad
  contabActFijosEsteMes():Observable<any>{
    return this._httpClient.post(this.url+'contabilidad_activos_fijos_este_mes',null)
    .pipe(catchError(this.handlerError));
  }

  contabActFijosMesAnterior():Observable<any>{
    return this._httpClient.post(this.url+'contabilidad_activos_fijos_mes_anterior',null)
    .pipe(catchError(this.handlerError));
  }

  contabActFijosPeriodoFechas(periodo_inicio:any,periodo_fin:any):Observable<any>{
    let data = {"periodo_inicio":periodo_inicio,"periodo_fin":periodo_fin};
    console.log(data);
    return this._httpClient.post(this.url+'contabilidad_activos_fijos_periodo_fechas',data)
    .pipe(catchError(this.handlerError));
  }

  contabActFijosAllRegistros():Observable<any>{
    let headers = new HttpHeaders().set('Content-Type','application/x-www-form-urlencoded'); //cabeceras
    let json = JSON.stringify({"user_token":sessionStorage.getItem('inside_session_code')});
    console.log(json);
    let parametros = 'json='+json;
    return this._httpClient.post(this.url+'contabilidad_activos_fijos_all_registros',parametros, {headers: headers})
    .pipe(catchError(this.handlerError));
  }

  activoFijoDetalleToDeprec(token_activof_unidad:string):Observable<any>{
    let json = JSON.stringify({"token_activof_unidad":token_activof_unidad});
    console.log(json);
    let data = {"token_activof_unidad":token_activof_unidad};
    return this._httpClient.post(this.url+'contabilidad_activos_fijos_detalle_to_deprec',data)
    .pipe(catchError(this.handlerError));
  }

  activoFijoDepreciar(token_activof_unidad:string):Observable<any>{
    let json = JSON.stringify({"token_activof_unidad":token_activof_unidad});
    console.log(json);
    let data = {"token_activof_unidad":token_activof_unidad};
    return this._httpClient.post(this.url+'contabilidad_activos_fijos_depreciar_activo',data)
    .pipe(catchError(this.handlerError));
  }
  
  activoFijoDeprecionesRegistradas(token_activof_unidad:string):Observable<any>{
    let json = JSON.stringify({"token_activof_unidad":token_activof_unidad});
    console.log(json);
    let data = {"token_activof_unidad":token_activof_unidad};
    return this._httpClient.post(this.url+'contabilidad_activos_fijos_depreciaciones_registradas',data)
    .pipe(catchError(this.handlerError));
  }

  activoFijoMejorasRegistradas(token_activof_unidad:string):Observable<any>{
    let json = JSON.stringify({"token_activof_unidad":token_activof_unidad});
    console.log(json);
    let data = {"token_activof_unidad":token_activof_unidad};
    return this._httpClient.post(this.url+'contabilidad_activos_fijos_mejoras_registradas',data)
    .pipe(catchError(this.handlerError));
  }

  guardarFechaDepreciacionActivos(token_activof_unidad:string,fecha_iniciar_depreciacion:string):Observable<any>{
    let json = JSON.stringify({"token_activof_unidad":token_activof_unidad,"fecha_iniciar_depreciacion":fecha_iniciar_depreciacion});
    console.log(json);
    let data = {"token_activof_unidad":token_activof_unidad,"fecha_iniciar_depreciacion":fecha_iniciar_depreciacion};
    return this._httpClient.post(this.url+'contabilidad_activos_fijos_inicia_depreciacion',data).pipe(
      catchError(this.handlerError)
    ); // enviar las peticiones ajax
  }

  bloqueaDepreciacionActivos(token_activof_unidad:string):Observable<any>{
    let json = JSON.stringify({"token_activof_unidad":token_activof_unidad});
    console.log(json);
    let data = {"token_activof_unidad":token_activof_unidad};
    return this._httpClient.post(this.url+'contabilidad_activos_fijos_bloquea_depreciacion',data).pipe(
      catchError(this.handlerError)
    ); // enviar las peticiones ajax
  }

  desbloqueaDepreciacionActivos(token_activof_unidad:string,fecha_reinicio_deprec:string):Observable<any>{
    let json = JSON.stringify({"token_activof_unidad":token_activof_unidad,"fecha_reinicio_deprec":fecha_reinicio_deprec});
    console.log(json);
    let data = {"token_activof_unidad":token_activof_unidad,fecha_reinicio_deprec:fecha_reinicio_deprec};
    return this._httpClient.post(this.url+'contabilidad_activos_fijos_desbloquea_depreciacion',data).pipe(
      catchError(this.handlerError)
    ); // enviar las peticiones ajax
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
