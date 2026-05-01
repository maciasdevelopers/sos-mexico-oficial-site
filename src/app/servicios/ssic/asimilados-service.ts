import { Injectable } from '@angular/core';
import { HttpClient, HttpHeaders } from '@angular/common/http';
import { Observable,throwError } from 'rxjs';
import { catchError } from 'rxjs/operators';
import { global } from '../global_ssic';
import { asimiladosModelo } from '../../modelos/asimiladosModelo';

@Injectable({
  providedIn: 'root'
})
export class AsimiladosService {
  public url:string;
  httpOptions = {
    Headers: new HttpHeaders({
      'Content-type': 'Aplication/json'
    })
  }

  constructor(public httpcliente:HttpClient) {
    this.url = global.urlApi;
  }

  registra_reporte_asimilados(
    fecha_contabilizacion:any,
    asimilado:any,
    desglose:asimiladosModelo,
    observaciones:any,
    documentos_evidencia:any
  ): Observable<any>{
    const formDataPago = new FormData();
    formDataPago.append("fecha_contabilizacion",fecha_contabilizacion); 
    formDataPago.append("asimilado",asimilado);
    formDataPago.append("periodo_inicio",desglose.periodo_inicio);
    formDataPago.append("periodo_fin",desglose.periodo_fin);
    formDataPago.append("fecha_pago",desglose.fecha_pago);
    formDataPago.append("moneda_code",desglose.moneda_code);
    formDataPago.append("dias_pagados",desglose.dias_pagados);
    formDataPago.append("total_percepciones",desglose.total_percepciones.toString());
    formDataPago.append("total_deducciones",desglose.total_deducciones.toString());
    formDataPago.append("observaciones",observaciones);

    for (var i = 0; i < documentos_evidencia.length; i++) {
      formDataPago.append("documentos_evidencia[]", documentos_evidencia[i]);
    }

    return this.httpcliente.post(this.url+'valor_humano_asimilados_genera_registro',formDataPago)
    .pipe(catchError(this.handlerError));
  }

  catalogo_reportes_asimilados(filtro:any,periodo_inicio:string = '',periodo_fin:string = ''): Observable<any>{
    let data = {"periodo":filtro,"periodo_inicio":periodo_inicio,"periodo_fin":periodo_fin};
    return this.httpcliente.post(this.url+'valor_humano_asimilados_reportes',data)
    .pipe(catchError(this.handlerError));
  }

  carga_cfdi_asim(token_reporte_asim:any,asim:any): Observable<any>{
    const formData = new FormData();
    formData.append("token_reporte_asim",token_reporte_asim);
    
    asim.forEach((row:any,index:number) => {
      Object.keys(row).forEach((key:any) => {
        if (["asim_factura_xml","asim_factura_pdf"].includes(key)) return;
        const cadenas = row[key];
        if (typeof cadenas === 'object') {
          formData.append(`isn[${index}][${key}]`,JSON.stringify(cadenas));
        } else {
          formData.append(`isn[${index}][${key}]`,cadenas);
        } 
      });

      if (row.asim_factura_xml) {
        formData.append(`isn[${index}][asim_factura_xml]`,row.asim_factura_xml,row.asim_factura_xml.name);
      }

      if (row.asim_factura_pdf) {
        formData.append(`isn[${index}][asim_factura_pdf]`,row.asim_factura_pdf,row.asim_factura_pdf.name);
      }
    });
    return this.httpcliente.post(this.url+'valor_humano_asimilados_carga_cfdi',formData).pipe(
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
