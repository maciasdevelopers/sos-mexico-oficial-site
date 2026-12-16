import { Injectable } from '@angular/core';
import { HttpClient, HttpHeaders } from '@angular/common/http';
import { Observable,throwError } from 'rxjs';
import { catchError } from 'rxjs/operators';
import { Usuarios } from '../../modelos/Usuarios';
import { global } from '../shared/configuracion/global_ssic';
import { reemNewFaseUnoModelo } from '../../modelos/reembolsos/reemNewFaseUnoModelo';
import { reemNewFaseDosModelo } from '../../modelos/reembolsos/reemNewFaseDosModelo';
import { reemNewFaseDosCFDIModelo } from '../../modelos/reembolsos/reemNewFaseDosCFDIModelo';

@Injectable({
  providedIn: 'root'
})
export class ReembolsosService {
  public url: string;
  public identif: any;
  public token: any;
  public parsed: any;

  httpOptions = {
    Headers: new HttpHeaders({
      'Content-Type': 'application/json'
    })
  }

  constructor(public _http: HttpClient) {
    this.url = global.urlApi;
  }

  list_reembolsos_true() :Observable<any>{
    return this._http.post(this.url+'reembolso_lista',null)
    .pipe(catchError(this.handlerError));
  }

  list_reembolsos_two() :Observable<any>{
    return this._http.post(this.url+'reembolso_lista_deleted',null)
    .pipe(catchError(this.handlerError));
  }

  reembolso_deshabilitar(token_reem:any) :Observable<any>{
    let data = {"token_reem":token_reem};
    return this._http.post(this.url+'reembolso_deshabilitar',data)
    .pipe(catchError(this.handlerError));
  }

  reembolso_rehabilitar(token_reem:any) :Observable<any>{
    let data = {"token_reem":token_reem};
    return this._http.post(this.url+'reembolso_rehabilitar',data)
    .pipe(catchError(this.handlerError));
  }

  reembolso_detalle(token_reem:any) :Observable<any>{
    let data = {"token_reem":token_reem};
    return this._http.post(this.url+'reembolso_detalle',data)
    .pipe(catchError(this.handlerError));
  }

  reembolsos_load_xml_fact(token_reem:any,partida:any,factura_xml:any,newFaseDOS:reemNewFaseDosCFDIModelo) :Observable<any>{
    const formDataReem = new FormData();
    formDataReem.append("tokenReembolso", token_reem);
    formDataReem.append("tkn_solicitud", partida);
    formDataReem.append("proveedor_tkn", newFaseDOS.dataCFDI_emisor_Token);
    formDataReem.append("dataCFDI_comprobante", newFaseDOS.dataCFDI_comprobante);
    formDataReem.append("dataCFDIRelacionados", newFaseDOS.dataCFDIRelacionados);
    formDataReem.append("dataCFDIEmisor", newFaseDOS.dataCFDIEmisor);
    formDataReem.append("dataCFDIReceptor", newFaseDOS.dataCFDIReceptor);
    formDataReem.append("dataCFDI_conceptos", newFaseDOS.dataCFDI_conceptos);
    formDataReem.append("dataCFDI_impuestos_retenidos_lista", newFaseDOS.dataCFDI_impuestos_retenidos_lista);
    formDataReem.append("dataCFDI_impuestos_trasladados_lista", newFaseDOS.dataCFDI_impuestos_trasladados_lista);
    formDataReem.append("dataCFDIComplemento", newFaseDOS.dataCFDIComplemento);

    formDataReem.append("factura_xml", factura_xml);
    return this._http.post(this.url+'reembolso_load_xml_fact',formDataReem).pipe(
      catchError(this.handlerError)
    );
  }

  reembolsos_load_pdf_fact(token_reem:any,partida:any,factura_pdf:any) :Observable<any>{
    const formDataReem = new FormData();
    formDataReem.append("tokenReembolso", token_reem);
    formDataReem.append("tkn_solicitud", partida);
    
    formDataReem.append("factura_pdf", factura_pdf);
    return this._http.post(this.url+'reembolso_load_pdf_fact',formDataReem)
    .pipe(catchError(this.handlerError));
  }

  reembolsos_load_anexos_docs(docsReemAnexos:any,reemAnexosNames:any,token_reem:any,partida:any) :Observable<any>{
    //console.log(docsReemAnexos);

    const formData = new FormData();
    formData.append("tokenReembolso", token_reem);
    formData.append("tkn_solicitud", partida);
    formData.append("reemAnexosNames", reemAnexosNames);
    for (var i = 0; i < docsReemAnexos.length; i++) {
      formData.append("docsReemAnexos[]", docsReemAnexos[i]);
    }
    //console.log(formData);
    return this._http.post(this.url+'reembolso_load_docs',formData).pipe(
      catchError(this.handlerError)
    );
  }

  delete_reembolso_docs(tokenReembolso:any,tkn_solicitud:any,token_docs:any) :Observable<any>{
    let data = {"tokenReembolso":tokenReembolso,"tkn_solicitud":tkn_solicitud,"token_docs":token_docs};
    return this._http.post(this.url+'reembolso_delete_docs',data)
    .pipe(catchError(this.handlerError));
  }

  update_reembolso(
    tokenReembolso:any,
    tkn_solicitud:any,
    fecha_gasto:any,
    ticket_gasto:any,
    pagado_a:any,
    tkn_proveedor:any,
    forma_pago:any,
    importe_requerido:any,
    reem_moneda_tkn:any,
    reem_tipo_cambio_string:any,
    motivo_reem:any
  ) :Observable<any>{
    let data = {
      "tokenReembolso":tokenReembolso,
      "tkn_solicitud":tkn_solicitud,
      "fecha_gasto":fecha_gasto,
      "ticket_gasto":ticket_gasto,
      "pagado_a":pagado_a,
      "tkn_proveedor":tkn_proveedor,
      "forma_pago":forma_pago,
      "importe_requerido":importe_requerido,
      "reem_moneda_tkn":reem_moneda_tkn,
      "reem_tipo_cambio_string":reem_tipo_cambio_string,
      "motivo_reem":motivo_reem
    };

    return this._http.post(this.url+'reembolso_update',data)
    .pipe(catchError(this.handlerError));
  }

  agrega_new_reembolso(
    docsReemAnexos:any,
    tokenReembolso:any,
    fecha_gasto:any,
    ticket_gasto:any,
    pagado_a:any,
    tkn_proveedor:any,
    forma_pago:any,
    importe_requerido:any,
    motivo_reem:any
  ) :Observable<any>{
    const formData = new FormData();
    formData.append("tokenReembolso", tokenReembolso);
    formData.append("fecha_gasto", fecha_gasto);
    formData.append("ticket_gasto", ticket_gasto);
    formData.append("pagado_a", pagado_a);
    formData.append("tkn_proveedor", tkn_proveedor);
    formData.append("forma_pago", forma_pago);
    formData.append("importe_requerido", importe_requerido);
    formData.append("motivo_reem", motivo_reem);
    
    for (var i = 0; i < docsReemAnexos.length; i++) {
      formData.append("docsReemAnexos[]", docsReemAnexos[i]);
    }
    //console.log(formData);
    return this._http.post(this.url+'reembolso_add_new',formData).pipe(
      catchError(this.handlerError)
    );
  }

  save_reembolsos_fase_uno(newFaseUNO: reemNewFaseUnoModelo) :Observable<any>{
    let data = {"acreedor":newFaseUNO.usuario_acreedor_token,"comisiones":newFaseUNO.comisionesSelected,"tiempo_respuesta_reem_comi":newFaseUNO.tiempo_respuesta_reem_comi};
    return this._http.post(this.url+'reembolso_registro_fase_uno',data)
    .pipe(catchError(this.handlerError));
  }

  save_reembolsos_fase_dos(
    token_reembolso_main:string,
    autorizacion_vh:any,
    autorizacion_egr:any,
    tiempo_respuesta_autorizacion:any,
    newFaseDOS: reemNewFaseDosModelo,factura_xml:any,factura_pdf:any,reembolsos_anexos:any) :Observable<any>{
    const formDataReem = new FormData();
    formDataReem.append("token_reembolso_main", token_reembolso_main);

    //formDataReem.append("autorizacion_vh", autorizacion_vh);
    if (autorizacion_vh !== null && autorizacion_vh !== undefined) {
      formDataReem.append("autorizacion_vh", autorizacion_vh);
    }

    //formDataReem.append("autorizacion_egr", autorizacion_egr);
    if (autorizacion_egr !== null && autorizacion_egr !== undefined) {
      formDataReem.append("autorizacion_egr", autorizacion_egr);
    }

    formDataReem.append("tiempo_respuesta_autorizacion", tiempo_respuesta_autorizacion);
    formDataReem.append("reem_fecha", newFaseDOS.reem_fecha);
    formDataReem.append("reem_folio_ticket", newFaseDOS.reem_folio_ticket);
    formDataReem.append("reem_pagado_a", newFaseDOS.reem_pagado_a);
    formDataReem.append("proveedor_tkn", newFaseDOS.reem_tkn_proveedor);
    formDataReem.append("tkn_forma_pago", newFaseDOS.reem_forma_pago);
    formDataReem.append("reem_importe_total", newFaseDOS.reem_importe_total);
    formDataReem.append("reem_tipo_cambio", newFaseDOS.reem_tipo_cambio_string);
    formDataReem.append("reem_moneda_nombre", newFaseDOS.reem_moneda_nombre);

    formDataReem.append("dataCFDI_comprobante", JSON.stringify(newFaseDOS.dataCFDI_comprobante));
    formDataReem.append("dataCFDIRelacionados", JSON.stringify(newFaseDOS.dataCFDIRelacionados));
    formDataReem.append("dataCFDIEmisor", JSON.stringify(newFaseDOS.dataCFDIEmisor));
    formDataReem.append("dataCFDIReceptor", JSON.stringify(newFaseDOS.dataCFDIReceptor));
    formDataReem.append("dataCFDI_conceptos", JSON.stringify(newFaseDOS.dataCFDI_conceptos));
    formDataReem.append("dataCFDI_impuestos_retenidos_lista", JSON.stringify(newFaseDOS.dataCFDI_impuestos_retenidos_lista));
    formDataReem.append("dataCFDI_impuestos_trasladados_lista", JSON.stringify(newFaseDOS.dataCFDI_impuestos_trasladados_lista));
    formDataReem.append("dataCFDIComplemento", JSON.stringify(newFaseDOS.dataCFDIComplemento));

    formDataReem.append("reem_observacion", newFaseDOS.reem_observacion);

    formDataReem.append("factura_xml", factura_xml);
    formDataReem.append("factura_pdf", factura_pdf);
    for (let i = 0; i < reembolsos_anexos.length; i++) {
      formDataReem.append('reembolsos_anexos[]',reembolsos_anexos[i],reembolsos_anexos[i].name);
    }
    //let parametros = 'json='+json;
    return this._http.post(this.url+'reembolso_registro_fase_dos',formDataReem).pipe(
      catchError(this.handlerError)
    );
  }

  save_reembolsos_fase_dos_delete(token_reembolso_main:string,token_solicitud_reem:string) :Observable<any>{
    let data = {"token_reembolso_main":token_reembolso_main,"token_solicitud_reem":token_solicitud_reem};
    return this._http.post(this.url+'reembolso_registro_fase_dos_delete',data)
    .pipe(catchError(this.handlerError));
  }

  save_reembolsos_fase_tres(newFaseUNO: reemNewFaseUnoModelo) :Observable<any>{
    let data = {"token_reembolso_main":newFaseUNO.token_reembolso_main,"egresos_valua":newFaseUNO.egresos_valua,"valor_humano_valua":newFaseUNO.valor_humano_valua};
    return this._http.post(this.url+'reembolso_registro_fase_tres',data)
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
