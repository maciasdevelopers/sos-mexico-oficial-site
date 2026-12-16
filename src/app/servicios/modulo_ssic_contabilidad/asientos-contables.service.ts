import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';
import { global } from '../shared/configuracion/global_ssic';

export type EstadoAsiento = 'BORRADOR' | 'AUTORIZADO' | 'CANCELADO';
export type TipoMovimientoAsiento = 'DEBE' | 'HABER';

export interface TipoPolizaOption {
  value: string;
  label: string;
}

export interface CuentaContableOption {
  token_cuenta_contable: string;
  numero_cuenta: string;
  nombre_cuenta: string;
  label?: string;
}

export interface MovimientoAsientoPayload {
  token_cuenta_contable: string;
  tipo_movimiento: TipoMovimientoAsiento;
  monto: string;
  concepto?: string;
}

export interface MovimientoAsiento extends MovimientoAsientoPayload {
  numero_cuenta: string;
  nombre_cuenta: string;
}

export interface AsientoListItem {
  token_asiento: string;
  fecha: string;
  tipo_poliza: string;
  folio: string;
  concepto: string;
  total_debe: string;
  total_haber: string;
  estado: EstadoAsiento;
  asiento_reversa_de?: string | number | null;
  tiene_reversa?: boolean;
}

export interface AsientoDetalle extends AsientoListItem {
  observaciones: string | null;
  movimientos: MovimientoAsiento[];
}

export interface AsientoPayload {
  fecha: string;
  tipo_poliza: string;
  concepto: string;
  observaciones: string;
  movimientos: MovimientoAsientoPayload[];
}

export interface ApiResponse {
  status: 'success' | 'error';
  message?: string;
}

export interface AsientoListaResponse extends ApiResponse {
  asientos_contables?: AsientoListItem[];
  pagination?: {
    current_page: number;
    per_page: number;
    total: number;
    last_page: number;
  };
}

export interface AsientoDetalleResponse extends ApiResponse {
  asiento_contable?: AsientoDetalle;
}

export interface TiposPolizaResponse extends ApiResponse {
  tipos_poliza?: TipoPolizaOption[];
}

export interface CuentasContablesResponse extends ApiResponse {
  cuentas_contables?: CuentaContableOption[];
}

export interface EventoContableOption {
  label: string;
  claves: string[];
}

export interface ReglaContable {
  evento: string;
  clave_regla: string;
  cuenta_token: string;
  lado: string;//TipoMovimientoAsiento
  activo: boolean;
}

export interface ConfiguracionContableResponse extends ApiResponse {
  eventos?: Record<string, EventoContableOption>;
  reglas?: ReglaContable[];
}

@Injectable({
  providedIn: 'root'
})
export class AsientosContablesService {
  private readonly url: string;

  constructor(private readonly http: HttpClient) {
    this.url = global.urlApi;
  }

  listaAsientosContables(
    fecha_inicio: string,
    fecha_fin: string,
    tipo_poliza: string,
    page: number,
    per_page: number
  ): Observable<AsientoListaResponse> {
    return this.http.post<AsientoListaResponse>(this.url + 'contabilidad_asientos_contables_lista', {
      fecha_inicio,
      fecha_fin,
      tipo_poliza,
      page,
      per_page
    });
  }

  detalleAsientoContable(token_asiento: string): Observable<AsientoDetalleResponse> {
    return this.http.post<AsientoDetalleResponse>(
      this.url + 'contabilidad_asientos_contables_detalle',
      { token_asiento }
    );
  }

  registrarAsientoContable(payload: AsientoPayload): Observable<AsientoDetalleResponse> {
    return this.http.post<AsientoDetalleResponse>(
      this.url + 'contabilidad_asientos_contables_registra',
      payload
    );
  }

  actualizarAsientoContable(
    token_asiento: string,
    payload: AsientoPayload
  ): Observable<AsientoDetalleResponse> {
    return this.http.post<AsientoDetalleResponse>(
      this.url + 'contabilidad_asientos_contables_actualiza',
      { ...payload, token_asiento }
    );
  }

  eliminarAsientoContable(token_asiento: string): Observable<ApiResponse> {
    return this.http.post<ApiResponse>(
      this.url + 'contabilidad_asientos_contables_elimina',
      { token_asiento }
    );
  }

  autorizarAsientoContable(token_asiento: string): Observable<AsientoDetalleResponse> {
    return this.http.post<AsientoDetalleResponse>(
      this.url + 'contabilidad_asientos_contables_autoriza',
      { token_asiento }
    );
  }

  revertirAsientoContable(
    token_asiento: string,
    fecha: string,
    motivo: string
  ): Observable<AsientoDetalleResponse> {
    return this.http.post<AsientoDetalleResponse>(
      this.url + 'contabilidad_asientos_contables_revierte',
      { token_asiento, fecha, motivo }
    );
  }

  catalogoTiposPoliza(): Observable<TiposPolizaResponse> {
    return this.http.post<TiposPolizaResponse>(
      this.url + 'contabilidad_catalogos_tipos_poliza',
      {}
    );
  }

  catalogoCuentasParaMovimientos(): Observable<CuentasContablesResponse> {
    return this.http.post<CuentasContablesResponse>(
      this.url + 'contabilidad_catalogos_cuentas_movimientos',
      {}
    );
  }

  configuracionContable(): Observable<ConfiguracionContableResponse> {
    return this.http.post<ConfiguracionContableResponse>(
      this.url + 'contabilidad_asientos_configuracion_lista',
      {}
    );
  }

  guardarReglaContable(regla: ReglaContable): Observable<ApiResponse> {
    console.log(regla);
    return this.http.post<ApiResponse>(
      this.url + 'contabilidad_asientos_configuracion_guarda',
      regla
    );
  }
}
