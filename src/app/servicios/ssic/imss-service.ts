import { Injectable } from '@angular/core';
import { HttpClient, HttpHeaders } from '@angular/common/http';
import { Observable,throwError } from 'rxjs';
import { catchError } from 'rxjs/operators';
import { global } from '../global_ssic';
import { aportacionesIMSSModelo } from '../../modelos/aportacionesIMSSModelo';

@Injectable({
  providedIn: 'root'
})
export class ImssService {
  public url:string;
  httpOptions = {
    Headers: new HttpHeaders({
      'Content-type': 'Aplication/json'
    })
  }

  constructor(public httpcliente:HttpClient) {
    this.url = global.urlApi;
  }
  
  private agregaSiExiste(formData: FormData, key: string, value: any) {
    if (value !== undefined && value !== null) {
      formData.append(key, value);
    }
  }

  registra_aportacion_seg_social(modelIMSSAport:aportacionesIMSSModelo,desglose_total_cuotas:any,documentos_evidencia:any):Observable<any>{
    const formDataPago = new FormData();
    formDataPago.append("fecha_contabilizacion",modelIMSSAport.fecha_contabilizacion);
    formDataPago.append("fecha_presentacion",modelIMSSAport.fecha_presentacion);
    formDataPago.append("registro_patronal",modelIMSSAport.registro_patronal);

    this.agregaSiExiste(formDataPago,"periodo_pago_seguros_imss_anio",modelIMSSAport.periodo_pago_seguros_imss_anio);
    //formDataPago.append("periodo_pago_seguros_imss_anio",modelIMSSAport.periodo_pago_seguros_imss_anio);

    this.agregaSiExiste(formDataPago,"periodo_pago_seguros_imss_mes",modelIMSSAport.periodo_pago_seguros_imss_mes);
    //formDataPago.append("periodo_pago_seguros_imss_mes",modelIMSSAport.periodo_pago_seguros_imss_mes);

    this.agregaSiExiste(formDataPago,"pago_rcv_infonavit_inicio",modelIMSSAport.pago_rcv_infonavit_inicio);
    //formDataPago.append("pago_rcv_infonavit_inicio",modelIMSSAport.pago_rcv_infonavit_inicio);

    this.agregaSiExiste(formDataPago,"pago_rcv_infonavit_fin",modelIMSSAport.pago_rcv_infonavit_fin);
    //formDataPago.append("pago_rcv_infonavit_fin",modelIMSSAport.pago_rcv_infonavit_fin);
    
    formDataPago.append("folio_sua",modelIMSSAport.folio_sua); 
    formDataPago.append("clave_recepcion_archivo_pago",modelIMSSAport.clave_recepcion_archivo_pago); 
    formDataPago.append("propuesta_fecha_limite_pago",modelIMSSAport.propuesta_fecha_limite_pago); 
    formDataPago.append("linea_captura_sipare",modelIMSSAport.linea_captura_sipare); 
    formDataPago.append("propuesta_s_m_g_d_f",modelIMSSAport.propuesta_s_m_g_d_f); 
    formDataPago.append("propuesta_fecha_salario_minimo_pago",modelIMSSAport.propuesta_fecha_salario_minimo_pago); 
    formDataPago.append("propuesta_valor_uma",modelIMSSAport.propuesta_valor_uma); 
    formDataPago.append("propuesta_num_de_cotizantes",modelIMSSAport.propuesta_num_de_cotizantes); 
    formDataPago.append("propuesta_num_dias_a_cotizar",modelIMSSAport.propuesta_num_dias_a_cotizar); 
    formDataPago.append("propuesta_num_de_acreditados",modelIMSSAport.propuesta_num_de_acreditados);
    formDataPago.append("desglose_total_cuotas", JSON.stringify(desglose_total_cuotas)); 
    formDataPago.append("observaciones",modelIMSSAport.observaciones);
    for (var i = 0; i < documentos_evidencia.length; i++) {
      formDataPago.append("documentos_evidencia[]", documentos_evidencia[i]);
    }
    return this.httpcliente.post(this.url+'valor_humano_aportaciones_seguridad_social_registro',formDataPago).pipe(
      catchError(this.handlerError)
    );
  }

  catalogo_aportaciones_seg_social(): Observable<any>{
    return this.httpcliente.post(this.url+'valor_humano_aportaciones_seguridad_social_reportes',null).pipe(
      catchError(this.handlerError)
    );
  }

  aportSSocialSeguimientoOrdenPago(aport_ssocial_token:any,aport_ssocial_ord_pago_token:any): Observable<any>{
    let data = {"aport_ssocial_token":aport_ssocial_token,"aport_ssocial_ord_pago_token":aport_ssocial_ord_pago_token};
    return this.httpcliente.post(this.url+'valor_humano_aportaciones_seguridad_social_seguimiento_pagos',data)
    .pipe(catchError(this.handlerError));
  }

  desglose_aportacion_seg_social(aport_ssocial_token:any): Observable<any>{
    let data = {"aport_ssocial_token":aport_ssocial_token};
    return this.httpcliente.post(this.url+'valor_humano_aportaciones_seguridad_social_desglose',data)
    .pipe(catchError(this.handlerError));
  }

  actualiza_aportacion_seg_social(aport_ssocial_token:any,modelIMSSAport:aportacionesIMSSModelo,desglose_total_cuotas:any,documentos_evidencia:any):Observable<any>{
    const formDataPago = new FormData();
    formDataPago.append("aport_ssocial_token",aport_ssocial_token);
    formDataPago.append("fecha_contabilizacion",modelIMSSAport.fecha_contabilizacion);
    formDataPago.append("fecha_presentacion",modelIMSSAport.fecha_presentacion);
    formDataPago.append("registro_patronal",modelIMSSAport.registro_patronal); 
    formDataPago.append("periodo_pago_seguros_imss_anio",modelIMSSAport.periodo_pago_seguros_imss_anio); 
    formDataPago.append("periodo_pago_seguros_imss_mes",modelIMSSAport.periodo_pago_seguros_imss_mes);
    formDataPago.append("pago_rcv_infonavit_inicio",modelIMSSAport.pago_rcv_infonavit_inicio);
    formDataPago.append("pago_rcv_infonavit_fin",modelIMSSAport.pago_rcv_infonavit_fin);
    formDataPago.append("folio_sua",modelIMSSAport.folio_sua); 
    formDataPago.append("clave_recepcion_archivo_pago",modelIMSSAport.clave_recepcion_archivo_pago); 
    formDataPago.append("propuesta_fecha_limite_pago",modelIMSSAport.propuesta_fecha_limite_pago); 
    formDataPago.append("linea_captura_sipare",modelIMSSAport.linea_captura_sipare); 
    formDataPago.append("propuesta_s_m_g_d_f",modelIMSSAport.propuesta_s_m_g_d_f); 
    formDataPago.append("propuesta_fecha_salario_minimo_pago",modelIMSSAport.propuesta_fecha_salario_minimo_pago); 
    formDataPago.append("propuesta_valor_uma",modelIMSSAport.propuesta_valor_uma); 
    formDataPago.append("propuesta_num_de_cotizantes",modelIMSSAport.propuesta_num_de_cotizantes); 
    formDataPago.append("propuesta_num_dias_a_cotizar",modelIMSSAport.propuesta_num_dias_a_cotizar); 
    formDataPago.append("propuesta_num_de_acreditados",modelIMSSAport.propuesta_num_de_acreditados);
    formDataPago.append("desglose_total_cuotas",desglose_total_cuotas); 
    formDataPago.append("observaciones",modelIMSSAport.observaciones); 
    for (var i = 0; i < documentos_evidencia.length; i++) {
      formDataPago.append("documentos_evidencia[]", documentos_evidencia[i]);
    }
    //let parametros = 'json='+json;
    return this.httpcliente.post(this.url+'valor_humano_aportaciones_seguridad_social_actualizar',formDataPago).pipe(
      catchError(this.handlerError)
    );
  }

  carga_cfdi_aportacion_seg_social(aport_ssocial_token:any,imss:any): Observable<any>{
    const formData = new FormData();
    formData.append("aport_ssocial_token",aport_ssocial_token);
    
    imss.forEach((row:any,index:number) => {
      Object.keys(row).forEach((key:any) => {
        if (["aport_ssocial_fact_new_xml","aport_ssocial_fact_new_pdf"].includes(key)) return;
        const cadenas = row[key];
        if (typeof cadenas === 'object') {
          formData.append(`imss[${index}][${key}]`,JSON.stringify(cadenas));
        } else {
          formData.append(`imss[${index}][${key}]`,cadenas);
        } 
      });

      if (row.aport_ssocial_fact_new_xml) {
        formData.append(`imss[${index}][aport_ssocial_fact_new_xml]`,row.aport_ssocial_fact_new_xml,row.aport_ssocial_fact_new_xml.name);
      }

      if (row.aport_ssocial_fact_new_pdf) {
        formData.append(`imss[${index}][aport_ssocial_fact_new_pdf]`,row.aport_ssocial_fact_new_pdf,row.aport_ssocial_fact_new_pdf.name);
      }
    });
    return this.httpcliente.post(this.url+'valor_humano_aportaciones_seguridad_social_carga_cfdi',formData).pipe(
      catchError(this.handlerError)
    );
  }

  carga_cfdi_aportacion_infonavit(aport_ssocial_token:any,infonavit:any): Observable<any>{
    const formData = new FormData();
    formData.append("aport_ssocial_token",aport_ssocial_token);
    
    infonavit.forEach((row:any,index:number) => {
      Object.keys(row).forEach((key:any) => {
        if (["aport_infonavit_fact_new_xml","aport_infonavit_fact_new_pdf"].includes(key)) return;
        const cadenas = row[key];
        if (typeof cadenas === 'object') {
          formData.append(`infonavit[${index}][${key}]`,JSON.stringify(cadenas));
        } else {
          formData.append(`infonavit[${index}][${key}]`,cadenas);
        } 
      });

      if (row.aport_infonavit_fact_new_xml) {
        formData.append(`infonavit[${index}][aport_infonavit_fact_new_xml]`,row.aport_infonavit_fact_new_xml,row.aport_infonavit_fact_new_xml.name);
      }

      if (row.aport_infonavit_fact_new_pdf) {
        formData.append(`infonavit[${index}][aport_infonavit_fact_new_pdf]`,row.aport_infonavit_fact_new_pdf,row.aport_infonavit_fact_new_pdf.name);
      }
    });
    return this.httpcliente.post(this.url+'valor_humano_aportaciones_infonavit_carga_cfdi',formData).pipe(
      catchError(this.handlerError)
    );
  }

  eliminar_aportacion_seg_social(aport_ssocial_token:string): Observable<any>{
    let data = {"aport_ssocial_token":aport_ssocial_token};
    return this.httpcliente.post(this.url+'valor_humano_aportaciones_seguridad_social_eliminar',data)
    .pipe(catchError(this.handlerError));
  }

  catalogo_deleted_aportaciones_seg_social(): Observable<any>{
    return this.httpcliente.post(this.url+'valor_humano_aportaciones_seguridad_social_reportes_eliminados',null)
    .pipe(catchError(this.handlerError));
  }

  restaurar_aportacion_seg_social(aport_ssocial_token:string): Observable<any>{
    let data = {"aport_ssocial_token":aport_ssocial_token};
    return this.httpcliente.post(this.url+'valor_humano_aportaciones_seguridad_social_restaurar',data)
    .pipe(catchError(this.handlerError));
  }

  eliminacion_permanente_aportacion_seg_social(aport_ssocial_token:string): Observable<any>{
    let data = {"aport_ssocial_token":aport_ssocial_token};
    return this.httpcliente.post(this.url+'valor_humano_aportaciones_seguridad_social_eliminacion_permanente',data)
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
