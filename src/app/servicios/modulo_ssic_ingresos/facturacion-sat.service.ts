import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';
import { global } from '../shared/configuracion/global_ssic';

export interface FacturacionSatConfiguracion {
  configured: boolean;
  environment: 'sandbox' | 'production';
  issuer: {
    Rfc: string;
    Name: string;
    FiscalRegime: string;
    ExpeditionPlace: string;
  } | null;
  missing_configuration: string[];
}

export interface FacturacionSatImpuesto {
  name: 'IVA' | 'IEPS' | 'ISR';
  rate: string | number;
  is_retention: boolean;
}

export interface FacturacionSatConcepto {
  product_code: string;
  description: string;
  unit: string;
  unit_code: string;
  quantity: string | number;
  unit_price: string | number;
  discount: string | number;
  tax_object: '01' | '02' | '03';
  taxes: FacturacionSatImpuesto[];
}

export interface FacturacionSatSolicitud {
  request_token: string;
  folio: string;
  serie: string;
  currency: 'MXN' | 'USD' | 'EUR';
  exchange_rate?: string | number;
  payment_form: string;
  payment_method: 'PUE' | 'PPD';
  exportation: '01' | '02' | '03' | '04';
  receiver: {
    rfc: string;
    name: string;
    cfdi_use: string;
    fiscal_regime: string;
    tax_zip_code: string;
  };
  items: FacturacionSatConcepto[];
}

export interface FacturacionSatResultado {
  token_factura: string;
  folio: string;
  serie: string | null;
  fecha_emision: string;
  uuid_sat: string | null;
  estado: 'EN_PROCESO' | 'ERROR' | 'RESPUESTA_INCOMPLETA' | 'TIMBRADO' | 'TIMBRADO_OBSERVADO';
  validacion_xml: 'VALIDADO' | 'OBSERVADO' | 'PENDIENTE';
  currency: 'MXN' | 'USD' | 'EUR';
  total: string;
  entorno: 'sandbox' | 'production';
}

export interface FacturacionSatRegistro extends FacturacionSatResultado {
  emisor_rfc: string;
  receptor_rfc: string;
  mensaje_error: string | null;
}

@Injectable({
  providedIn: 'root'
})
export class FacturacionSatService {
  private readonly url = global.urlApi;

  constructor(private readonly http: HttpClient) {}

  configuracion(): Observable<{ status: string; configuracion: FacturacionSatConfiguracion }> {
    return this.http.post<{ status: string; configuracion: FacturacionSatConfiguracion }>(
      this.url + 'ingresos_facturacion_sat_configuracion',
      {}
    );
  }

  lista(): Observable<{
    status: string;
    facturas: FacturacionSatRegistro[];
    pagination: { current_page: number; per_page: number; total: number; last_page: number };
  }> {
    return this.http.post<{
      status: string;
      facturas: FacturacionSatRegistro[];
      pagination: { current_page: number; per_page: number; total: number; last_page: number };
    }>(this.url + 'ingresos_facturacion_sat_lista', { per_page: 50 });
  }

  emitir(solicitud: FacturacionSatSolicitud): Observable<{
    status: string;
    message: string;
    factura: FacturacionSatResultado;
  }> {
    return this.http.post<{
      status: string;
      message: string;
      factura: FacturacionSatResultado;
    }>(this.url + 'ingresos_facturacion_sat_emitir', solicitud);
  }

  descargarXml(tokenFactura: string): Observable<Blob> {
    return this.http.post(
      this.url + 'ingresos_facturacion_sat_xml',
      { token_factura: tokenFactura },
      { responseType: 'blob' }
    );
  }
}
