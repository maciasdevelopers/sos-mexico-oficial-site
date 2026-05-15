import { Injectable } from '@angular/core';
import { HttpClient, HttpHeaders } from '@angular/common/http';
import { Observable,throwError } from 'rxjs';
import { catchError } from 'rxjs/operators';
import { global } from '../global_ssic';
import { declaracionesModelo } from '../../modelos/declaraciones/declaracionesModelo';

@Injectable({
  providedIn: 'root'
})
export class DeclaracionesService {
  public url:string;
  httpOptions = {
    Headers: new HttpHeaders({
      'Content-type': 'Aplication/json'
    })
  }

  constructor(public httpcliente:HttpClient) {
    this.url = global.urlApi;
  }

  registra_declaracion(modelDeclaraciones:declaracionesModelo,documentos_evidencia:any):Observable<any>{
    const formDataPago = new FormData();
    var json_convert = JSON.stringify(
      {  
        "user_token":sessionStorage.getItem('inside_session_code'),
        "fecha_contabilizacion":modelDeclaraciones.fecha_contabilizacion, 
        "tipo_declaracion":modelDeclaraciones.tipo_declaracion, 
        "periodicidad":modelDeclaraciones.periodicidad, 
        "ejercicio":modelDeclaraciones.ejercicio,
        "periodo_inicio":modelDeclaraciones.periodo_inicio,
        "periodo_fin":modelDeclaraciones.periodo_fin,
        "fecha_presentacion":modelDeclaraciones.fecha_presentacion, 
        "medio_presentacion":modelDeclaraciones.medio_presentacion, 
        "fecha_vencimiento":modelDeclaraciones.fecha_vencimiento, 
        "version":modelDeclaraciones.version, 
        "numero_operacion":modelDeclaraciones.numero_operacion, 
        "linea_de_captura":modelDeclaraciones.linea_de_captura,
        "moneda":modelDeclaraciones.moneda, 
        "declaraciones_lista_pagar":modelDeclaraciones.declaraciones_lista_pagar, 
        "observaciones":modelDeclaraciones.observaciones
      }
    );
    for (var i = 0; i < documentos_evidencia.length; i++) {
      formDataPago.append("documentos_evidencia[]", documentos_evidencia[i]);
    }
    formDataPago.append("json",json_convert);
    console.log(json_convert);
    //let parametros = 'json='+json;
    return this.httpcliente.post(this.url+'contabilidad_declaraciones_imp_federales_registro',formDataPago).pipe(
      catchError(this.handlerError)
    );
  }

  catDeclaracionesMain():Observable<any>{
    let headers = new HttpHeaders().set('Content-Type','application/x-www-form-urlencoded'); //cabeceras
    let json = JSON.stringify({"user_token":sessionStorage.getItem('inside_session_code')});
    console.log(json);
    let parametros = 'json='+encodeURIComponent(json);
    return this.httpcliente.post(this.url+'contabilidad_declaraciones_imp_federales_catalogo',parametros, {headers: headers}).pipe(
      catchError(this.handlerError)
    );
  }

  declaracionImpFedSeguimientoOrdPago(declaracion_token:string,dec_ord_pago_token:string):Observable<any>{
    let headers = new HttpHeaders().set('Content-Type','application/x-www-form-urlencoded'); //cabeceras
    let json = JSON.stringify({
      "user_token":sessionStorage.getItem('inside_session_code'),
      "declaracion_token":declaracion_token,
      "dec_ord_pago_token":dec_ord_pago_token
    });
    console.log(json);
    let parametros = 'json='+encodeURIComponent(json);
    return this.httpcliente.post(this.url+'contabilidad_declaraciones_imp_federales_seguimiento_orden_pago',parametros, {headers: headers}).pipe(
      catchError(this.handlerError)
    );
  }

  detalleDeclaracionImpFed(declaracion_token:string):Observable<any>{
    let headers = new HttpHeaders().set('Content-Type','application/x-www-form-urlencoded'); //cabeceras
    let json = JSON.stringify({"user_token":sessionStorage.getItem('inside_session_code'),"declaracion_token":declaracion_token});
    console.log(json);
    let parametros = 'json='+encodeURIComponent(json);
    return this.httpcliente.post(this.url+'contabilidad_declaraciones_imp_federales_desglose',parametros, {headers: headers}).pipe(
      catchError(this.handlerError)
    );
  }

  actualiza_declaracion(declaracion_token:string,modelDeclaraciones:declaracionesModelo,documentos_evidencia:any):Observable<any>{
    const desgloseRegList = modelDeclaraciones.declaraciones_lista_registrada.filter((desg_list:any) => desg_list.proceso_eliminacion === true);
    const anexosRegList = modelDeclaraciones.anexos_registrados.filter((desg_list:any) => desg_list.eliminacion_proceso === true);
    const formDataPago = new FormData();
    var json_convert = JSON.stringify(
      {  
        "user_token":sessionStorage.getItem('inside_session_code'),
        "declaracion_token":declaracion_token,
        "fecha_contabilizacion":modelDeclaraciones.fecha_contabilizacion, 
        "tipo_declaracion":modelDeclaraciones.tipo_declaracion, 
        "periodicidad":modelDeclaraciones.periodicidad, 
        "ejercicio":modelDeclaraciones.ejercicio,
        "periodo_inicio":modelDeclaraciones.periodo_inicio,
        "periodo_fin":modelDeclaraciones.periodo_fin,
        "fecha_presentacion":modelDeclaraciones.fecha_presentacion, 
        "medio_presentacion":modelDeclaraciones.medio_presentacion, 
        "fecha_vencimiento":modelDeclaraciones.fecha_vencimiento, 
        "version":modelDeclaraciones.version, 
        "numero_operacion":modelDeclaraciones.numero_operacion, 
        "linea_de_captura":modelDeclaraciones.linea_de_captura,
        "moneda":modelDeclaraciones.moneda, 
        "declaraciones_lista_eliminar":desgloseRegList, 
        "declaraciones_lista_pagar":modelDeclaraciones.declaraciones_lista_pagar, 
        "observaciones":modelDeclaraciones.observaciones, 
        "anexos_lista_eliminar":anexosRegList,
      }
    );
    for (var i = 0; i < documentos_evidencia.length; i++) {
      formDataPago.append("documentos_evidencia[]", documentos_evidencia[i]);
    }
    formDataPago.append("json",json_convert);
    console.log(json_convert);
    //let parametros = 'json='+json;
    return this.httpcliente.post(this.url+'contabilidad_declaraciones_imp_federales_actualizacion',formDataPago).pipe(
      catchError(this.handlerError)
    );
  }

  carga_cfdi_declaracion_imp_federales(declaracion_token:string,decfec_partida:any): Observable<any>{
    const formData = new FormData();
    formData.append("user_token",sessionStorage.getItem('inside_session_code') || '');
    formData.append("declaracion_token",declaracion_token);
    
    decfec_partida.forEach((row:any,index:number) => {
      Object.keys(row).forEach((key:any) => {
        if (["dec_new_factura_xml","dec_new_factura_pdf"].includes(key)) return;
        const cadenas = row[key];
        if (typeof cadenas === 'object') {
          formData.append(`decfec_partida[${index}][${key}]`,JSON.stringify(cadenas));
        } else {
          formData.append(`decfec_partida[${index}][${key}]`,cadenas);
        } 
      });

      if (row.dec_new_factura_xml) {
        formData.append(`decfec_partida[${index}][dec_new_factura_xml]`,row.dec_new_factura_xml,row.dec_new_factura_xml.name);
      }

      if (row.dec_new_factura_pdf) {
        formData.append(`decfec_partida[${index}][dec_new_factura_pdf]`,row.dec_new_factura_pdf,row.dec_new_factura_pdf.name);
      }
    });
    return this.httpcliente.post(this.url+'contabilidad_declaraciones_imp_federales_carga_cfdis',formData).pipe(
      catchError(this.handlerError)
    );
  }

  deleteDeclaracionImpFed(declaracion_token:string):Observable<any>{
    let headers = new HttpHeaders().set('Content-Type','application/x-www-form-urlencoded'); //cabeceras
    let json = JSON.stringify({"user_token":sessionStorage.getItem('inside_session_code'),"declaracion_token":declaracion_token});
    console.log(json);
    let parametros = 'json='+encodeURIComponent(json);
    return this.httpcliente.post(this.url+'contabilidad_declaraciones_imp_federales_delete',parametros, {headers: headers}).pipe(
      catchError(this.handlerError)
    );
  }

  catDeclaracionesDeleted():Observable<any>{
    let headers = new HttpHeaders().set('Content-Type','application/x-www-form-urlencoded'); //cabeceras
    let json = JSON.stringify({"user_token":sessionStorage.getItem('inside_session_code')});
    console.log(json);
    let parametros = 'json='+encodeURIComponent(json);
    return this.httpcliente.post(this.url+'contabilidad_declaraciones_imp_federales_deleted_catalogo',parametros, {headers: headers}).pipe(
      catchError(this.handlerError)
    );
  }

  restaurarDeclaracionImpFed(declaracion_token:string):Observable<any>{
    let headers = new HttpHeaders().set('Content-Type','application/x-www-form-urlencoded'); //cabeceras
    let json = JSON.stringify({"user_token":sessionStorage.getItem('inside_session_code'),"declaracion_token":declaracion_token});
    console.log(json);
    let parametros = 'json='+encodeURIComponent(json);
    return this.httpcliente.post(this.url+'contabilidad_declaraciones_imp_federales_restaurar',parametros, {headers: headers}).pipe(
      catchError(this.handlerError)
    );
  }

  deletePermDeclaracionImpFed(declaracion_token:string):Observable<any>{
    let headers = new HttpHeaders().set('Content-Type','application/x-www-form-urlencoded'); //cabeceras
    let json = JSON.stringify({"user_token":sessionStorage.getItem('inside_session_code'),"declaracion_token":declaracion_token});
    console.log(json);
    let parametros = 'json='+encodeURIComponent(json);
    return this.httpcliente.post(this.url+'contabilidad_declaraciones_imp_federales_delete_perm',parametros, {headers: headers}).pipe(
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
