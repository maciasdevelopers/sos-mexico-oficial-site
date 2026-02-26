import { Injectable } from '@angular/core';
import { HttpClient, HttpHeaders } from '@angular/common/http';
import { Observable, throwError } from 'rxjs';
import { catchError, shareReplay } from 'rxjs/operators';
import { global } from '../global_ssic';
import { Usuarios } from '../../modelos/Usuarios';

@Injectable({
  providedIn: 'root'
})
export class OrdenPagoService {
  public url: string;
  private cache = new Map<string, Observable<any>>();
  httpOptions = {
    Headers: new HttpHeaders({
      'Content-Type': 'application/json'
    })
  }

  constructor(private httpClient: HttpClient) {
    this.url = global.urlApi;
  }

  countOrdenesPago():Observable<any>{
    let headers = new HttpHeaders().set('Content-Type','application/x-www-form-urlencoded');
    let json = JSON.stringify({"user_token":sessionStorage.getItem('inside_session_code')});
    //console.log(json);
    let parametros = 'json='+json;
    return this.httpClient.post(this.url+'finanzas_orden_pago_countordenespago',parametros, {headers: headers}).pipe(
      catchError(this.handlerError)
    );
  }

  testgeneralordenespago(page: number = 1,perPage:number = 10):Observable<any>{
    let headers = new HttpHeaders().set('Content-Type','application/x-www-form-urlencoded');
    let json = JSON.stringify({
      "user_token":sessionStorage.getItem('inside_session_code'),
      "page": page,
      "per_page": perPage
    });
    console.log(json);
    let parametros = 'json='+json;
    //finanzas_orden_pago_listageneralordenespago
    return this.httpClient.post(this.url+'finanzas_orden_pago_pruebalistageneralordenespago',parametros, {headers: headers}).pipe(
      catchError(this.handlerError)
    );
  }

  listageneralordenespagoMes():Observable<any>{
    let headers = new HttpHeaders().set('Content-Type','application/x-www-form-urlencoded');
    let json = JSON.stringify({"user_token":sessionStorage.getItem('inside_session_code')});
    console.log(json);
    let parametros = 'json='+json;
    return this.httpClient.post(this.url+'finanzas_orden_pago_listageneralordenespago_mes',parametros, {headers: headers}).pipe(
      catchError(this.handlerError)
    );
  }

  listageneralordenespagoAnteriorMes():Observable<any>{
    let headers = new HttpHeaders().set('Content-Type','application/x-www-form-urlencoded');
    let json = JSON.stringify({"user_token":sessionStorage.getItem('inside_session_code')});
    console.log(json);
    let parametros = 'json='+json;
    return this.httpClient.post(this.url+'finanzas_orden_pago_listageneralordenespago_anterior_mes',parametros, {headers: headers}).pipe(
      catchError(this.handlerError)
    );
  }

  listageneralordenespagoPeriodoFechas(periodo_inicio:any,periodo_fin:any):Observable<any>{
    let headers = new HttpHeaders().set('Content-Type','application/x-www-form-urlencoded'); //cabeceras
    let json = JSON.stringify({
      "user_token":sessionStorage.getItem('inside_session_code'),
      "periodo_inicio":periodo_inicio,
      "periodo_fin":periodo_fin
    });
    console.log(json);
    let parametros = 'json='+json;
    return this.httpClient.post(this.url+'finanzas_orden_pago_listageneralordenespago_periodo_fechas',parametros, {headers: headers}).pipe(
      catchError(this.handlerError)
    );
  }

  listageneralordenespagoAll():Observable<any>{
    let headers = new HttpHeaders().set('Content-Type','application/x-www-form-urlencoded');
    let json = JSON.stringify({"user_token":sessionStorage.getItem('inside_session_code')});
    console.log(json);
    let parametros = 'json='+json;
    return this.httpClient.post(this.url+'finanzas_orden_pago_listageneralordenespago_all',parametros, {headers: headers}).pipe(
      catchError(this.handlerError)
    );
  }

  listaordenespagopendientesMes():Observable<any>{
    let headers = new HttpHeaders().set('Content-Type','application/x-www-form-urlencoded');
    let json = JSON.stringify({"user_token":sessionStorage.getItem('inside_session_code')});
    console.log(json);
    let parametros = 'json='+json;
    return this.httpClient.post(this.url+'finanzas_orden_pago_listaordenespagopendientes_mes',parametros, {headers: headers}).pipe(
      catchError(this.handlerError)
    );
  }

  listaordenespagopendientesAnteriorMes():Observable<any>{
    let headers = new HttpHeaders().set('Content-Type','application/x-www-form-urlencoded');
    let json = JSON.stringify({"user_token":sessionStorage.getItem('inside_session_code')});
    console.log(json);
    let parametros = 'json='+json;
    return this.httpClient.post(this.url+'finanzas_orden_pago_listaordenespagopendientes_anterior_mes',parametros, {headers: headers}).pipe(
      catchError(this.handlerError)
    );
  }

  listaordenespagopendientesPeriodoFechas(periodo_inicio:any,periodo_fin:any):Observable<any>{
    let headers = new HttpHeaders().set('Content-Type','application/x-www-form-urlencoded'); //cabeceras
    let json = JSON.stringify({
      "user_token":sessionStorage.getItem('inside_session_code'),
      "periodo_inicio":periodo_inicio,
      "periodo_fin":periodo_fin
    });
    console.log(json);
    let parametros = 'json='+json;
    return this.httpClient.post(this.url+'finanzas_orden_pago_listaordenespagopendientes_periodo_fechas',parametros, {headers: headers}).pipe(
      catchError(this.handlerError)
    );
  }

  listaordenespagopendientesAll():Observable<any>{
    let headers = new HttpHeaders().set('Content-Type','application/x-www-form-urlencoded');
    let json = JSON.stringify({"user_token":sessionStorage.getItem('inside_session_code')});
    console.log(json);
    let parametros = 'json='+json;
    return this.httpClient.post(this.url+'finanzas_orden_pago_listaordenespagopendientes_all',parametros, {headers: headers}).pipe(
      catchError(this.handlerError)
    );
  }

  listaordenespagoliberadasMes():Observable<any>{
    let headers = new HttpHeaders().set('Content-Type','application/x-www-form-urlencoded');
    let json = JSON.stringify({"user_token":sessionStorage.getItem('inside_session_code')});
    console.log(json);
    let parametros = 'json='+json;
    return this.httpClient.post(this.url+'finanzas_orden_pago_listaordenespagoliberadas_mes',parametros, {headers: headers}).pipe(
      catchError(this.handlerError)
    );
  }

  listaordenespagoliberadasAnteriorMes():Observable<any>{
    let headers = new HttpHeaders().set('Content-Type','application/x-www-form-urlencoded');
    let json = JSON.stringify({"user_token":sessionStorage.getItem('inside_session_code')});
    console.log(json);
    let parametros = 'json='+json;
    return this.httpClient.post(this.url+'finanzas_orden_pago_listaordenespagoliberadas_anterior_mes',parametros, {headers: headers}).pipe(
      catchError(this.handlerError)
    );
  }

  listaordenespagoliberadasPeriodoFechas(periodo_inicio:any,periodo_fin:any):Observable<any>{
    let headers = new HttpHeaders().set('Content-Type','application/x-www-form-urlencoded'); //cabeceras
    let json = JSON.stringify({
      "user_token":sessionStorage.getItem('inside_session_code'),
      "periodo_inicio":periodo_inicio,
      "periodo_fin":periodo_fin
    });
    console.log(json);
    let parametros = 'json='+json;
    return this.httpClient.post(this.url+'finanzas_orden_pago_listaordenespagoliberadas_periodo_fechas',parametros, {headers: headers}).pipe(
      catchError(this.handlerError)
    );
  }

  listaordenespagoliberadasAll():Observable<any>{
    let headers = new HttpHeaders().set('Content-Type','application/x-www-form-urlencoded');
    let json = JSON.stringify({"user_token":sessionStorage.getItem('inside_session_code')});
    console.log(json);
    let parametros = 'json='+json;
    return this.httpClient.post(this.url+'finanzas_orden_pago_listaordenespagoliberadas_all',parametros, {headers: headers}).pipe(
      catchError(this.handlerError)
    );
  }

  listaordenespagoparacompras(token_compras:any,token_ordenPago:any):Observable<any>{
    let headers = new HttpHeaders().set('Content-Type','application/x-www-form-urlencoded');
    let json = JSON.stringify({"user_token":sessionStorage.getItem('inside_session_code'),token_compras:token_compras,token_ordenPago:token_ordenPago});
    console.log(json);
    let parametros = 'json='+json;
    return this.httpClient.post(this.url+'finanzas_orden_pago_listaordenespagoparacompras',parametros, {headers: headers}).pipe(
      catchError(this.handlerError)
    );
  }

  listaordenespagoconcluidasMes():Observable<any>{
    let headers = new HttpHeaders().set('Content-Type','application/x-www-form-urlencoded');
    let json = JSON.stringify({"user_token":sessionStorage.getItem('inside_session_code')});
    console.log(json);
    let parametros = 'json='+json;
    return this.httpClient.post(this.url+'finanzas_orden_pago_listaordenespagoconcluidas_mes',parametros, {headers: headers}).pipe(
      catchError(this.handlerError)
    );
  }

  listaordenespagoconcluidasAnteriorMes():Observable<any>{
    let headers = new HttpHeaders().set('Content-Type','application/x-www-form-urlencoded');
    let json = JSON.stringify({"user_token":sessionStorage.getItem('inside_session_code')});
    console.log(json);
    let parametros = 'json='+json;
    return this.httpClient.post(this.url+'finanzas_orden_pago_listaordenespagoconcluidas_anterior_mes',parametros, {headers: headers}).pipe(
      catchError(this.handlerError)
    );
  }

  listaordenespagoconcluidasPeriodoFechas(periodo_inicio:any,periodo_fin:any):Observable<any>{
    let headers = new HttpHeaders().set('Content-Type','application/x-www-form-urlencoded'); //cabeceras
    let json = JSON.stringify({
      "user_token":sessionStorage.getItem('inside_session_code'),
      "periodo_inicio":periodo_inicio,
      "periodo_fin":periodo_fin
    });
    let parametros = 'json='+json;
    return this.httpClient.post(this.url+'finanzas_orden_pago_listaordenespagoconcluidas_periodo_fechas',parametros, {headers: headers}).pipe(
      catchError(this.handlerError)
    );
  }

  listaordenespagoconcluidasAll():Observable<any>{
    let headers = new HttpHeaders().set('Content-Type','application/x-www-form-urlencoded');
    let json = JSON.stringify({"user_token":sessionStorage.getItem('inside_session_code')});
    console.log(json);
    let parametros = 'json='+json;
    return this.httpClient.post(this.url+'finanzas_orden_pago_listaordenespagoconcluidas_all',parametros, {headers: headers}).pipe(
      catchError(this.handlerError)
    );
  }

  autorizar_ordenpago(orden_pago:any):Observable<any>{
    let headers = new HttpHeaders().set('Content-Type','application/x-www-form-urlencoded');
    let json = JSON.stringify({"user_token":sessionStorage.getItem('inside_session_code'),"orden_pago":orden_pago});
    console.log(json);
    let parametros = 'json='+json;
    return this.httpClient.post(this.url+'finanzas_orden_pago_autorizar_orden_pago',parametros, {headers: headers}).pipe(
      catchError(this.handlerError)
    );
  }

  autorizar_ordenespago(ordenes:any):Observable<any>{
    let headers = new HttpHeaders().set('Content-Type','application/x-www-form-urlencoded');
    let json = JSON.stringify({"user_token":sessionStorage.getItem('inside_session_code'),"ordenes":ordenes});
    console.log(json);
    let parametros = 'json='+json;
    return this.httpClient.post(this.url+'finanzas_orden_pago_autorizar_ordenes_pago',parametros, {headers: headers}).pipe(
      catchError(this.handlerError)
    );
  }

  desautorizar_ordenespago(orden_pago:any):Observable<any>{
    let headers = new HttpHeaders().set('Content-Type','application/x-www-form-urlencoded');
    let json = JSON.stringify({"user_token":sessionStorage.getItem('inside_session_code'),"orden_pago":orden_pago});
    console.log(json);
    let parametros = 'json='+json;
    return this.httpClient.post(this.url+'finanzas_orden_pago_desautorizar_orden_pago',parametros, {headers: headers}).pipe(
      catchError(this.handlerError)
    );
  }

  listaPagosRealizadosMes():Observable<any>{
    let headers = new HttpHeaders().set('Content-Type','application/x-www-form-urlencoded');
    let json = JSON.stringify({"user_token":sessionStorage.getItem('inside_session_code')});
    console.log(json);
    let parametros = 'json='+json;
    return this.httpClient.post(this.url+'finanzas_orden_pago_catalogo_pagos_done_mes',parametros, {headers: headers}).pipe(
      catchError(this.handlerError)
    );
  }

  listaPagosRealizadosAnteriorMes():Observable<any>{
    let headers = new HttpHeaders().set('Content-Type','application/x-www-form-urlencoded');
    let json = JSON.stringify({"user_token":sessionStorage.getItem('inside_session_code')});
    console.log(json);
    let parametros = 'json='+json;
    return this.httpClient.post(this.url+'finanzas_orden_pago_catalogo_pagos_done_anterior_mes',parametros, {headers: headers}).pipe(
      catchError(this.handlerError)
    );
  }

  listaPagosRealizadosPeriodoFechas(periodo_inicio:any,periodo_fin:any):Observable<any>{
    let headers = new HttpHeaders().set('Content-Type','application/x-www-form-urlencoded'); //cabeceras
    let json = JSON.stringify({
      "user_token":sessionStorage.getItem('inside_session_code'),
      "periodo_inicio":periodo_inicio,
      "periodo_fin":periodo_fin
    });
    let parametros = 'json='+json;
    return this.httpClient.post(this.url+'finanzas_orden_pago_catalogo_pagos_done_periodo_fechas',parametros, {headers: headers}).pipe(
      catchError(this.handlerError)
    );
  }

  listaPagosRealizadosAll():Observable<any>{
    let headers = new HttpHeaders().set('Content-Type','application/x-www-form-urlencoded');
    let json = JSON.stringify({"user_token":sessionStorage.getItem('inside_session_code')});
    console.log(json);
    let parametros = 'json='+json;
    return this.httpClient.post(this.url+'finanzas_orden_pago_catalogo_pagos_done_all',parametros, {headers: headers}).pipe(
      catchError(this.handlerError)
    );
  }

  listaOrdenesPagoProveedor():Observable<any>{
    let headers = new HttpHeaders().set('Content-Type','application/x-www-form-urlencoded');
    let json = JSON.stringify({"user_token":sessionStorage.getItem('inside_session_code')});
    //console.log(json);
    let parametros = 'json='+json;
    return this.httpClient.post(this.url+'finanzas_orden_pago_listaordenespagocompras',parametros, {headers: headers}).pipe(
      catchError(this.handlerError)
    );
  }

  listaOrdenesPagoCliente():Observable<any>{ //no existe
    let headers = new HttpHeaders().set('Content-Type','application/x-www-form-urlencoded');
    let json = JSON.stringify({"user_token":sessionStorage.getItem('inside_session_code')});
    //console.log(json);
    let parametros = 'json='+json;
    return this.httpClient.post(this.url+'listaordenespagoventas',parametros, {headers: headers}).pipe(
      catchError(this.handlerError)
    );
  }

  verOrdenesPagoProveedor(token_proveedor:any):Observable<any>{
    let headers = new HttpHeaders().set('Content-Type','application/x-www-form-urlencoded');
    let json = JSON.stringify({"user_token":sessionStorage.getItem('inside_session_code'),"token_proveedor":token_proveedor});
    console.log(json);
    let parametros = 'json='+json;
    return this.httpClient.post(this.url+'finanzas_orden_pago_detalleordenpagocompras',parametros, {headers: headers}).pipe(
      catchError(this.handlerError)
    );
  }

  desglosePagoRealizado(pago_realizado:any):Observable<any>{
    let headers = new HttpHeaders().set('Content-Type','application/x-www-form-urlencoded');
    let json = JSON.stringify({"user_token":sessionStorage.getItem('inside_session_code'),"pago_realizado":pago_realizado});
    console.log(json);
    let parametros = 'json='+json;
    return this.httpClient.post(this.url+'finanzas_orden_pago_catalogo_pagos_desglose',parametros, {headers: headers}).pipe(
      catchError(this.handlerError)
    );
  }

  confirmaPagoSimpleOLD(
    order_importe:any,
    saldo_a_favor:any,
    order_moneda:any,
    order_tipo_cambio:any,
    order_forma_pago:any,
    order_metodo_de_pago:any,
    order_caja:any,
    order_cuenta_bancaria:any,
    order_ordenes_pago:any,
    order_observacion:any,
    evidencias_pagos:any):Observable<any>{
    let headers = new HttpHeaders().set('Content-Type','application/x-www-form-urlencoded');
    let json = JSON.stringify({
      "user_token":sessionStorage.getItem('inside_session_code'),
      "order_importe":order_importe,
      "saldo_a_favor":saldo_a_favor,
      "order_moneda":order_moneda,
      "order_tipo_cambio":order_tipo_cambio,
      "order_forma_pago":order_forma_pago,
      "order_metodo_de_pago":order_metodo_de_pago,
      "order_caja":order_caja,
      "order_cuenta_bancaria":order_cuenta_bancaria,
      "order_ordenes_pago":order_ordenes_pago,
      "order_observacion":order_observacion
    });
    console.log(json);
    let parametros = 'json='+json;
    return this.httpClient.post(this.url+'finanzas_orden_pago_ordenpago_registrapagosimple',parametros, {headers: headers}).pipe(
      catchError(this.handlerError)
    );
  }

  pagoNominaDesglose(token_ordenPago:string,token_nominas_periodos:string):Observable<any>{
    let headers = new HttpHeaders().set('Content-Type','application/x-www-form-urlencoded');
    let json = JSON.stringify({
      "user_token":sessionStorage.getItem('inside_session_code'),
      "token_ordenPago":token_ordenPago,
      "token_nominas_periodos":token_nominas_periodos
    });
    console.log(json);
    let parametros = 'json='+json;
    return this.httpClient.post(this.url+'finanzas_orden_pago_nomina_desglose',parametros, {headers: headers}).pipe(
      catchError(this.handlerError)
    );
  }

  pagoNominaEspecieDesglose(token_ordenPago:string,token_nominas_especie:string):Observable<any>{
    let headers = new HttpHeaders().set('Content-Type','application/x-www-form-urlencoded');
    let json = JSON.stringify({
      "user_token":sessionStorage.getItem('inside_session_code'),
      "token_ordenPago":token_ordenPago,
      "token_nominas_especie":token_nominas_especie
    });
    console.log(json);
    let parametros = 'json='+json;
    return this.httpClient.post(this.url+'finanzas_orden_pago_nomina_especie_desglose',parametros, {headers: headers}).pipe(
      catchError(this.handlerError)
    );
  }

  confirmaPagoSimple(
    order_importe:any,fecha_contabilizacion:any,order_caja:any,order_cuenta_bancaria:any,order_monedero_electronico:any,anticipos:any,saldos:any,prv_token:any,
    saldo_a_favor:any,order_moneda:any,order_tipo_cambio:any,order_forma_pago:any,order_ordenes_pago:any,order_observacion:any,evidencias_pagos:any):Observable<any>{
    const formDataPago = new FormData();
    var json_convert = JSON.stringify(
      {  
        "user_token":sessionStorage.getItem('inside_session_code'),
        "order_importe":order_importe,
        "fecha_contabilizacion":fecha_contabilizacion,
        "order_caja":order_caja,
        "order_cuenta_bancaria":order_cuenta_bancaria,
        "order_monedero_electronico":order_monedero_electronico,
        "anticipos":anticipos,
        "saldos":saldos,
        "prv_token":prv_token,
        "saldo_a_favor":saldo_a_favor,
        "order_moneda":order_moneda,
        "order_tipo_cambio":order_tipo_cambio,
        "order_forma_pago":order_forma_pago,
        "order_ordenes_pago":order_ordenes_pago,
        "order_observacion":order_observacion
      }
    );
    for (var i = 0; i < evidencias_pagos.length; i++) {
      formDataPago.append("evidencias_pagos[]", evidencias_pagos[i]);
    }
    formDataPago.append("json",json_convert);
    console.log(json_convert);
    //let parametros = 'json='+json;
    return this.httpClient.post(this.url+'finanzas_orden_pago_ordenpago_registrapagosimple',formDataPago).pipe(
      catchError(this.handlerError)
    );
  }

  confirmaDispersionNomina(
    orden_pago_token:string,
    nomina_periodo_token:string,
    order_importe:number,
    fecha_contabilizacion:string,
    order_caja:any,
    order_cuenta_bancaria:any,
    order_monedero_electronico:any,
    saldo_a_favor:any,
    order_moneda:any,
    order_tipo_cambio:any,
    order_forma_pago:any,
    trabajadores_dispersados:any,
    order_observacion:any,
    evidencias_pagos:any):Observable<any>{
    const formDataPago = new FormData();
    var json_convert = JSON.stringify(
      {  
        "user_token":sessionStorage.getItem('inside_session_code'),
        "orden_pago_token":orden_pago_token,
        "nomina_periodo_token":nomina_periodo_token,
        "order_importe":order_importe,
        "fecha_contabilizacion":fecha_contabilizacion,
        "order_caja":order_caja,
        "order_cuenta_bancaria":order_cuenta_bancaria,
        "order_monedero_electronico":order_monedero_electronico,
        "saldo_a_favor":saldo_a_favor,
        "order_moneda":order_moneda,
        "order_tipo_cambio":order_tipo_cambio,
        "order_forma_pago":order_forma_pago,
        "trabajadores_dispersados":trabajadores_dispersados,
        "order_observacion":order_observacion
      }
    );
    for (var i = 0; i < evidencias_pagos.length; i++) {
      formDataPago.append("evidencias_pagos[]", evidencias_pagos[i]);
    }
    formDataPago.append("json",json_convert);
    console.log(json_convert);
    //let parametros = 'json='+json;
    return this.httpClient.post(this.url+'finanzas_orden_pago_ordenpago_registra_dispersion_nomina',formDataPago).pipe(
      catchError(this.handlerError)
    );
  }

  confirmaPagoEspecieNomina(
    orden_pago_token:string,
    nomina_especie_token:string,
    order_importe:number,
    fecha_contabilizacion:string,
    order_caja:any,
    order_cuenta_bancaria:any,
    order_monedero_electronico:any,
    saldo_a_favor:any,
    order_moneda:any,
    order_tipo_cambio:any,
    order_forma_pago:any,
    trabajadores_dispersados:any,
    order_observacion:any,
    evidencias_pagos:any):Observable<any>{
    const formDataPago = new FormData();
    var json_convert = JSON.stringify(
      {  
        "user_token":sessionStorage.getItem('inside_session_code'),
        "orden_pago_token":orden_pago_token,
        "nomina_especie_token":nomina_especie_token,
        "order_importe":order_importe,
        "fecha_contabilizacion":fecha_contabilizacion,
        "order_caja":order_caja,
        "order_cuenta_bancaria":order_cuenta_bancaria,
        "order_monedero_electronico":order_monedero_electronico,
        "saldo_a_favor":saldo_a_favor,
        "order_moneda":order_moneda,
        "order_tipo_cambio":order_tipo_cambio,
        "order_forma_pago":order_forma_pago,
        "trabajadores_dispersados":trabajadores_dispersados,
        "order_observacion":order_observacion
      }
    );
    for (var i = 0; i < evidencias_pagos.length; i++) {
      formDataPago.append("evidencias_pagos[]", evidencias_pagos[i]);
    }
    formDataPago.append("json",json_convert);
    console.log(json_convert);
    //let parametros = 'json='+json;
    return this.httpClient.post(this.url+'finanzas_orden_pago_ordenpago_registra_pago_nomina_especie',formDataPago).pipe(
      catchError(this.handlerError)
    );
  }

  confirmaMovimientoAcreedor(
    token_cat_acreedores:any,
    fecha_contabilizacion:any,
    pay_moneda:any,
    pay_tipo_cambio:any,
    pay_forma_pago:any,
    deudor_vinculado_token:any,
    movi_debe_haber:any,
    pay_importe:any,
    pay_caja:any,
    pay_cuenta_bancaria:any,
    pay_monedero_electronico:any,
    lista_movimientos:any,
    deu_saldo_aplicar:any,
    pay_observacion:any,
    evidencias_pagos:any):Observable<any>{
    console.log(deu_saldo_aplicar);
    const formDataPago = new FormData();
    var json_convert = JSON.stringify(
      {  
        "user_token":sessionStorage.getItem('inside_session_code'),
        "token_cat_acreedores":token_cat_acreedores,
        "fecha_contabilizacion":fecha_contabilizacion,
        "pay_moneda":pay_moneda,
        "pay_tipo_cambio":pay_tipo_cambio,
        "pay_forma_pago":pay_forma_pago,
        "deudor_vinculado_token":deudor_vinculado_token,
        "movi_debe_haber":movi_debe_haber,
        "pay_importe":pay_importe,
        "pay_caja":pay_caja,
        "pay_cuenta_bancaria":pay_cuenta_bancaria,
        "pay_monedero_electronico":pay_monedero_electronico,
        "lista_movimientos":lista_movimientos,
        "deu_total_saldo_aplicar": typeof deu_saldo_aplicar !== 'undefined' ? deu_saldo_aplicar.deu_total_saldo_aplicar : 0,
        "pay_observacion":pay_observacion
      }
    );
    for (var i = 0; i < evidencias_pagos.length; i++) {
      formDataPago.append("evidencias_pagos[]", evidencias_pagos[i]);
    }
    formDataPago.append("json",json_convert);
    console.log(json_convert);
    //let parametros = 'json='+json;
    return this.httpClient.post(this.url+'finanzas_orden_pago_ordenpago_registra_movimiento_acreedor',formDataPago).pipe(
      catchError(this.handlerError)
    );
  }

  confirmaMovimientoDeudor(
    token_cat_deudores:any,
    fecha_contabilizacion:any,
    pay_moneda:any,
    pay_tipo_cambio:any,
    pay_forma_pago:any,
    acreedor_vinculado_token:any,
    movi_debe_haber:any,
    pay_importe:any,
    pay_caja:any,
    pay_cuenta_bancaria:any,
    pay_monedero_electronico:any,
    lista_movimientos:any,
    acr_saldo_aplicar:any,
    pay_observacion:any,
    evidencias_pagos:any):Observable<any>{
    const formDataPago = new FormData();
    var json_convert = JSON.stringify(
      {  
        "user_token":sessionStorage.getItem('inside_session_code'),
        "token_cat_deudores":token_cat_deudores,
        "fecha_contabilizacion":fecha_contabilizacion,
        "pay_moneda":pay_moneda,
        "pay_tipo_cambio":pay_tipo_cambio,
        "pay_forma_pago":pay_forma_pago,
        "acreedor_vinculado_token":acreedor_vinculado_token,
        "movi_debe_haber":movi_debe_haber,
        "pay_importe":pay_importe,
        "pay_caja":pay_caja,
        "pay_cuenta_bancaria":pay_cuenta_bancaria,
        "pay_monedero_electronico":pay_monedero_electronico,
        "lista_movimientos":lista_movimientos,
        "acr_total_saldo_aplicar": typeof acr_saldo_aplicar !== 'undefined' ? acr_saldo_aplicar.acr_total_saldo_aplicar : 0,
        "pay_observacion":pay_observacion
      }
    );
    for (var i = 0; i < evidencias_pagos.length; i++) {
      formDataPago.append("evidencias_pagos[]", evidencias_pagos[i]);
    }
    formDataPago.append("json",json_convert);
    console.log(json_convert);
    return this.httpClient.post(this.url+'finanzas_orden_pago_ordenpago_registra_movimiento_deudor',formDataPago).pipe(
      catchError(this.handlerError)
    );
  }

  pagoDirecto(token_proveedor:any,tokenCaja:any,tokenCuenta:any,tokenMonedero:any,
    token_formaPago:any,token_metodoPago:any,token_moneda:any,
    tipoCambio:any,selectedOrdenPagoCompra:any,imagenEvidenciaPagos:any,divEvidenciaVencidos:any):Observable<any>{
    console.log(token_proveedor);
    const formDataPago = new FormData();

    for (let a = 0; a < imagenEvidenciaPagos.length; a++) {
      console.log(imagenEvidenciaPagos[a].name);
      formDataPago.append("imagenEvidenciaPagos"+a,imagenEvidenciaPagos[a],imagenEvidenciaPagos[a].name)
    }
    formDataPago.append("length",imagenEvidenciaPagos.length)

    formDataPago.append("dataPago",JSON.stringify({"user_token":sessionStorage.getItem('inside_session_code'),"token_proveedor":token_proveedor,"tokenCaja":tokenCaja,
      "tokenCuenta":tokenCuenta,"tokenMonedero":tokenMonedero,"token_formaPago":token_formaPago,
      "token_metodoPago":token_metodoPago,"token_moneda":token_moneda,"tipo_cambio":tipoCambio,
      "selectedOrdenPagoCompra":selectedOrdenPagoCompra,"imagenEvidenciaPagos":imagenEvidenciaPagos}));

    //console.log(json);
    //let parametros = 'json='+json;
    return this.httpClient.post(this.url+'finanzas_orden_pago_registrapagodirecto',formDataPago).pipe(
      catchError(this.handlerError)
    );
  }

  //,this.arraySistemasContables,this.observacionesPago
  pagoReembolsoSinAuth(token_reembolso:any,saldo_pago_total:any,facturas_seleccionadas:any,evidencias_pagos:any):Observable<any>{
    const formData = new FormData();
    console.log(JSON.stringify({"user_token":sessionStorage.getItem('inside_session_code'),"saldo_pago_total":saldo_pago_total,"token_reembolso":token_reembolso,"facturas_seleccionadas":facturas_seleccionadas}));
    for (var i = 0; i < evidencias_pagos.length; i++) {
      formData.append("evidencias_pagos[]", evidencias_pagos[i]);
    }
    formData.append('json',JSON.stringify({"user_token":sessionStorage.getItem('inside_session_code'),"saldo_pago_total":saldo_pago_total,"token_reembolso":token_reembolso,"facturas_seleccionadas":facturas_seleccionadas}));
    console.log(formData);
    return this.httpClient.post(this.url+'finanzas_orden_pago_registrapagoreembolso_nivel_uno',formData).pipe(
      catchError(this.handlerError)
    );
  }
//,this.arraySistemasContables,this.observacionesPago
  pagoDirectoReembolso(token_reembolso:any,saldo_pago_total:any,facturas_seleccionadas:any,evidencias_pagos:any):Observable<any>{
    const formData = new FormData();
    console.log(JSON.stringify({"user_token":sessionStorage.getItem('inside_session_code'),"saldo_pago_total":saldo_pago_total,"token_reembolso":token_reembolso,"facturas_seleccionadas":facturas_seleccionadas}));
    for (var i = 0; i < evidencias_pagos.length; i++) {
      formData.append("evidencias_pagos[]", evidencias_pagos[i]);
    }
    formData.append('json',JSON.stringify({"user_token":sessionStorage.getItem('inside_session_code'),"saldo_pago_total":saldo_pago_total,"token_reembolso":token_reembolso,"facturas_seleccionadas":facturas_seleccionadas}));
    console.log(formData);
    return this.httpClient.post(this.url+'finanzas_orden_pago_registrapagoreembolso_directo',formData).pipe(
      catchError(this.handlerError)
    );
  }

  detenerPagoReembolso(token_reembolso:any,solicitud_reembolso:any,orden_pago:any,token_pago:any,name_caja:any,name_cuenta_banc:any,name_cuenta_mone:any):Observable<any>{
    let headers = new HttpHeaders().set('Content-Type','application/x-www-form-urlencoded');
    let json = JSON.stringify({
      "user_token":sessionStorage.getItem('inside_session_code'),
      "token_reembolso":token_reembolso,
      "solicitud_reembolso":solicitud_reembolso,
      "orden_pago":orden_pago,
      "token_pago":token_pago,
      "name_caja":name_caja,
      "name_cuenta_banc":name_cuenta_banc,
      "name_cuenta_mone":name_cuenta_mone
    });
    console.log(json);
    let parametros = 'json='+json;
    return this.httpClient.post(this.url+'finanzas_orden_pago_detenerpagoreembolso',parametros, {headers: headers}).pipe(
      catchError(this.handlerError)
    );
  }

  autorizarPagoReembolso(token_reembolso:any,solicitud_reembolso:any,orden_pago:any,token_pago:any,name_caja:any,name_cuenta_banc:any,name_cuenta_mone:any):Observable<any>{
    let headers = new HttpHeaders().set('Content-Type','application/x-www-form-urlencoded');
    let json = JSON.stringify({
      "user_token":sessionStorage.getItem('inside_session_code'),
      "token_reembolso":token_reembolso,
      "solicitud_reembolso":solicitud_reembolso,
      "orden_pago":orden_pago,
      "token_pago":token_pago,
      "name_caja":name_caja,
      "name_cuenta_banc":name_cuenta_banc,
      "name_cuenta_mone":name_cuenta_mone
    });
    console.log(json);
    let parametros = 'json='+json;
    return this.httpClient.post(this.url+'finanzas_orden_pago_autorizarpagoreembolso',parametros, {headers: headers}).pipe(
      catchError(this.handlerError)
    );
  }
//
  listando_soli_cancelacion_mov_acreedor():Observable<any>{ //no existe
    const link = this.url + 'finanzas_orden_pago_solicitudes_de_cancelacion_mov_acreedor';
    const token = sessionStorage.getItem('inside_session_code');
    const body = 'json=' + JSON.stringify({ user_token: token });
    const cacheKlave = link+'|'+token;
    this.cache.delete(link + '|' + token);

    if (this.cache.has(cacheKlave)) {
      return this.cache.get(cacheKlave)!;
    }

    const headers = new HttpHeaders().set('Content-Type','application/x-www-form-urlencoded');

    const peticion$ = this.httpClient.post(link,body, {headers}).pipe(
      shareReplay(1),
      catchError(err => {
        console.error('Error en la petición:', err);
        return this.handlerError(err);
      })
    );
    this.cache.set(cacheKlave,peticion$);
    return peticion$;
  }

  solicitud_cancelacion_orden_pago(token_cancel_reem:any,reem_cancel_main_token:any,reem_cancel_soli_token:any,reem_cancel_compra_vinc_token:any):Observable<any>{
    let headers = new HttpHeaders().set('Content-Type','application/x-www-form-urlencoded');
    let json = JSON.stringify({
      "user_token":sessionStorage.getItem('inside_session_code'),
      "token_cancel_reem":token_cancel_reem,
      "reem_token":reem_cancel_main_token,
      "reem_soli_token":reem_cancel_soli_token,
      "compra_token":reem_cancel_compra_vinc_token,
    });
    console.log(json);
    let parametros = 'json='+json;
    return this.httpClient.post(this.url+'finanzas_orden_pago_solicitud_cancelacion_orden_pago',parametros, {headers: headers}).pipe(
      catchError(this.handlerError)
    );
  }

  confirma_cancelacion_orden_pago(orden_pago_token:any,token_cancel_reem:any,fecha_contabilizacion:any,comentarios_confirma_cancelacion:any):Observable<any>{
    let headers = new HttpHeaders().set('Content-Type','application/x-www-form-urlencoded');
    let json = JSON.stringify({
      user_token:sessionStorage.getItem('inside_session_code'),
      orden_pago_token:orden_pago_token,
      token_cancel_reem:token_cancel_reem,
      fecha_contabilizacion:fecha_contabilizacion,
      comentarios_confirma_cancelacion:comentarios_confirma_cancelacion,
    });
    console.log(json);
    let parametros = 'json='+json;
    return this.httpClient.post(this.url+'finanzas_orden_pago_confirmar_cancelacion_orden_pago',parametros, {headers: headers}).pipe(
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
