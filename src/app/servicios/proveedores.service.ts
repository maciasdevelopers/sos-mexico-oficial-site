import { Injectable } from '@angular/core';
import { HttpClient, HttpHeaders } from '@angular/common/http';
import { Observable,throwError } from 'rxjs';
import { catchError, shareReplay, tap} from 'rxjs/operators';
import { InterfProveedores } from '../interfaces/interf-proveedores';
import { global } from './global_ssic';
import { Usuarios } from '../modelos/Usuarios';
import { __setFunctionName } from 'tslib';
import { AsYouType } from 'libphonenumber-js';
import { ServEncryptService } from './ssic/serv-encrypt.service';

@Injectable({
  providedIn: 'root'
})
export class ProveedoresService {
  public url: string;
  private cache = new Map<string, Observable<any>>();
  httpOptions = {
    Headers: new HttpHeaders({
      'Content-Type': 'application/json'
    })
  }

  constructor(
    private _httpClient: HttpClient,
    private encryptor:ServEncryptService
  ) {
    this.url = global.urlApi;
  }

  catalogoProveedoresGeneral(filtro:any,periodo_inicio:string = '',periodo_fin:string = '') :Observable<any>{
    let json = JSON.stringify({"periodo":filtro,"periodo_inicio":periodo_inicio,"periodo_fin":periodo_fin});
    console.log(json);
    let data = {
      "periodo":filtro,
      "periodo_inicio":periodo_inicio,
      "periodo_fin":periodo_fin
    };
    return this._httpClient.post(this.url+'egresos_catalogos_proveedores_general',data).pipe(
      catchError(this.handlerError)
    ); // enviar las peticiones ajax
  }

  catalogoProveedoresForProcesos():Observable<any>{
    const link = this.url + 'egresos_catalogos_proveedores_for_procesos';
    const token = sessionStorage.getItem('inside_session_code');
    const body = 'json=' + JSON.stringify({ user_token: token });
    const cacheKlave = link+'|'+token;
    //this.cache.delete(link + '|' + token);

    if (this.cache.has(cacheKlave)) {
      return this.cache.get(cacheKlave)!;
    }

    const headers = new HttpHeaders().set('Content-Type','application/x-www-form-urlencoded');

    const peticion$ = this._httpClient.post(link,body, {headers}).pipe(
      shareReplay(1),
      catchError(err => {
        console.error('Error en la petición:', err);
        return this.handlerError(err);
      })
    );
    this.cache.set(cacheKlave,peticion$);
    return peticion$;
  }

  catalogoProveedoresMX(filtro:any,periodo_inicio:string = '',periodo_fin:string = '') :Observable<any>{
    let json = JSON.stringify({"periodo":filtro,"periodo_inicio":periodo_inicio,"periodo_fin":periodo_fin});
    console.log(json);
    let data = {
      "periodo":filtro,
      "periodo_inicio":periodo_inicio,
      "periodo_fin":periodo_fin
    };
    return this._httpClient.post(this.url+'egresos_catalogos_proveedores_mx',data).pipe(
      catchError(this.handlerError)
    ); //
    /*const link = this.url + 'egresos_catalogos_proveedores_mx';
    const token = sessionStorage.getItem('inside_session_code');
    const body = 'json=' + JSON.stringify({ user_token: token });
    const cacheKlave = link+'|'+token;
    this.cache.delete(link + '|' + token);
    if (this.cache.has(cacheKlave)) {
      return this.cache.get(cacheKlave)!;
    }

    const headers = new HttpHeaders().set('Content-Type','application/x-www-form-urlencoded');

    const peticion$ = this._httpClient.post(link,body, {headers}).pipe(
      shareReplay(1),
      catchError(err => {
        console.error('Error en la petición:', err);
        return this.handlerError(err);
      })
    );
    this.cache.set(cacheKlave,peticion$);
    return peticion$;*/
  }

  catalogoProveedoresExtranjeros(filtro:any,periodo_inicio:string = '',periodo_fin:string = '') :Observable<any>{
    let json = JSON.stringify({"periodo":filtro,"periodo_inicio":periodo_inicio,"periodo_fin":periodo_fin});
    console.log(json);
    let data = {
      "periodo":filtro,
      "periodo_inicio":periodo_inicio,
      "periodo_fin":periodo_fin
    };
    return this._httpClient.post(this.url+'egresos_catalogos_proveedores_extranjeros',data).pipe(
      catchError(this.handlerError)
    );
    /*const link = this.url + 'egresos_catalogos_proveedores_extranjeros';
    const token = sessionStorage.getItem('inside_session_code');
    const body = 'json=' + JSON.stringify({ user_token: token });
    const cacheKlave = link+'|'+token;
    this.cache.delete(link + '|' + token);
    if (this.cache.has(cacheKlave)) {
      return this.cache.get(cacheKlave)!;
    }

    const headers = new HttpHeaders().set('Content-Type','application/x-www-form-urlencoded');

    const peticion$ = this._httpClient.post(link,body, {headers}).pipe(
      shareReplay(1),
      catchError(err => {
        console.error('Error en la petición:', err);
        return this.handlerError(err);
      })
    );
    this.cache.set(cacheKlave,peticion$);
    return peticion$;*/
  }

  catalogoProveedoresBitacora():Observable<any>{
    const link = this.url + 'egresos_catalogos_proveedores_bitacora';
    const token = sessionStorage.getItem('inside_session_code');
    const body = 'json=' + JSON.stringify({ user_token: token });
    const cacheKlave = link+'|'+token;

    if (this.cache.has(cacheKlave)) {
      return this.cache.get(cacheKlave)!;
    }

    const headers = new HttpHeaders().set('Content-Type','application/x-www-form-urlencoded');

    const peticion$ = this._httpClient.post(link,body, {headers}).pipe(
      shareReplay(1),
      catchError(err => {
        console.error('Error en la petición:', err);
        return this.handlerError(err);
      })
    );
    this.cache.set(cacheKlave,peticion$);
    return peticion$;
  }

  catalogoProvedoresForClaves():Observable<any>{
    const link = this.url + 'egresos_catalogos_proveedoresforclaves';
    const token = sessionStorage.getItem('inside_session_code');
    const body = 'json=' + JSON.stringify({ user_token: token });
    const cacheKlave = link+'|'+token;

    if (this.cache.has(cacheKlave)) {
      return this.cache.get(cacheKlave)!;
    }

    const headers = new HttpHeaders().set('Content-Type','application/x-www-form-urlencoded');

    const peticion$ = this._httpClient.post(link,body, {headers}).pipe(shareReplay(1),catchError(this.handlerError));
    this.cache.set(cacheKlave,peticion$);
    return peticion$;
  }

  verDetalleProveedor(token_proveedor:any):Observable<any>{
    let headers = new HttpHeaders().set('Content-Type','application/x-www-form-urlencoded'); //cabeceras
    let json = JSON.stringify({"user_token":sessionStorage.getItem('inside_session_code'),"token_proveedor":token_proveedor});
    console.log(json);
    let parametros = 'json='+json;
    return this._httpClient.post(this.url+'egresos_catalogos_detalle_proveedores',parametros, {headers: headers}).pipe(
      catchError(this.handlerError)
    ); // enviar las peticiones ajax
  }

  habilitaProvForReembolsos(token_cat_proveedores:any,email_para_reembolsos:any):Observable<any>{
    let headers = new HttpHeaders().set('Content-Type','application/x-www-form-urlencoded'); //cabeceras
    let json = JSON.stringify({
      "user_token":sessionStorage.getItem('inside_session_code'),
      "token_cat_proveedores":token_cat_proveedores,
      "email_para_reembolsos":email_para_reembolsos
    });
    console.log(json);
    let parametros = 'json='+json;
    return this._httpClient.post(this.url+'egresos_catalogos_proveedores_habilita_para_reembolsos',parametros, {headers: headers}).pipe(
      catchError(this.handlerError)
    );
  }

  deshabilitaProvForReembolsos(token_cat_proveedores:any):Observable<any>{
    let headers = new HttpHeaders().set('Content-Type','application/x-www-form-urlencoded'); //cabeceras
    let json = JSON.stringify({"user_token":sessionStorage.getItem('inside_session_code'),"token_cat_proveedores":token_cat_proveedores});
    console.log(json);
    let parametros = 'json='+json;
    return this._httpClient.post(this.url+'egresos_catalogos_proveedores_cancela_para_reembolsos',parametros, {headers: headers}).pipe(
      catchError(this.handlerError)
    );
  }

  updateGeneralesProveedor(token_cat_proveedores:any,radioProv:any,subtipoProv:any,prov_rfc:any,id_tax:any,nombre:any,nombre_comercial:any,sitio_web:any,regimen_fiscal:any,cuenta_contable:any):Observable<any>{
    let headers = new HttpHeaders().set('Content-Type','application/x-www-form-urlencoded'); //cabeceras
    let json = JSON.stringify({
      "user_token":sessionStorage.getItem('inside_session_code'),
      "token_cat_proveedores":token_cat_proveedores,
      "radioProv":radioProv,
      "subtipoProv":subtipoProv,
      "prov_rfc":prov_rfc,
      "id_tax":id_tax,
      "nombre":nombre,
      "nombre_comercial":nombre_comercial,
      "sitio_web":sitio_web,
      "regimen_fiscal":regimen_fiscal,
      "cuenta_contable":cuenta_contable
    });
    console.log(json);
    let parametros = 'json='+json;
    return this._httpClient.post(this.url+'egresos_catalogos_verify_exist_proveedor_two',parametros, {headers: headers}).pipe(
      catchError(this.handlerError)
    );
  }

  registraNuevoContactoProv(token_cat_proveedores:any,paterno_edit:any,materno_edit:any,nombre_edit:any,area_contacto_edit:any,cargo_contacto_edit:any,lista_emails:any,lista_telefonos:any):Observable<any>{
    let headers = new HttpHeaders().set('Content-Type','application/x-www-form-urlencoded'); //cabeceras
    let json = JSON.stringify({
      "user_token":sessionStorage.getItem('inside_session_code'),
      "token_cat_proveedores":token_cat_proveedores,
      "paterno":paterno_edit,
      "materno":materno_edit,
      "nombre":nombre_edit,
      "area_contacto":area_contacto_edit,
      "cargo_contacto":cargo_contacto_edit,
      "emails_contacto":lista_emails,
      "telefonos_contacto":lista_telefonos
    });
    console.log(json);
    let parametros = 'json='+json;
    return this._httpClient.post(this.url+'ingresos_catalogos_proveedor_registra_contacto',parametros, {headers: headers}).pipe(
      catchError(this.handlerError)
    );
  }

  updateGeneralesContactoProv(token_cat_proveedores:any,token_contacto:any,paterno_edit:any,materno_edit:any,nombre_edit:any,area_contacto_edit:any,cargo_contacto_edit:any):Observable<any>{
    let headers = new HttpHeaders().set('Content-Type','application/x-www-form-urlencoded'); //cabeceras
    let json = JSON.stringify({"user_token":sessionStorage.getItem('inside_session_code'),"token_cat_proveedores":token_cat_proveedores,"token_contacto":token_contacto,"paterno":paterno_edit,"materno":materno_edit,
      "nombre":nombre_edit,"area_contacto":area_contacto_edit,"cargo_contacto":cargo_contacto_edit});
    console.log(json);
    let parametros = 'json='+json;
    return this._httpClient.post(this.url+'ingresos_catalogos_update_contacto_generales',parametros, {headers: headers}).pipe(
      catchError(this.handlerError)
    );
  }

  agregaPhoneContactoProv(token_cat_proveedores:any,token_contacto:any,etiqueta:any,numero_telefono:any,extension:any):Observable<any>{
    let headers = new HttpHeaders().set('Content-Type','application/x-www-form-urlencoded'); //cabeceras
    let json = JSON.stringify({"user_token":sessionStorage.getItem('inside_session_code'),"token_cat_proveedores":token_cat_proveedores,"token_contacto":token_contacto,"etiqueta":etiqueta,"numero_telefono":numero_telefono,"extension":extension});
    console.log(json);
    let parametros = 'json='+json;
    return this._httpClient.post(this.url+'egresos_catalogos_proveedores_contacto_telefono_agregar',parametros, {headers: headers}).pipe(
      catchError(this.handlerError)
    );
  }

  updatePhoneContactoProv(token_cat_proveedores:any,token_contacto:any,token_telefono:any,etiqueta:any,numero_telefono:any,extension:any):Observable<any>{
    let headers = new HttpHeaders().set('Content-Type','application/x-www-form-urlencoded'); //cabeceras
    let json = JSON.stringify({"user_token":sessionStorage.getItem('inside_session_code'),"token_cat_proveedores":token_cat_proveedores,"token_contacto":token_contacto,
      "token_telefono":token_telefono,"etiqueta":etiqueta,"numero_telefono":numero_telefono,"extension":extension});
    console.log(json);
    let parametros = 'json='+json;
    return this._httpClient.post(this.url+'egresos_catalogos_proveedores_contacto_telefono_update',parametros, {headers: headers}).pipe(
      catchError(this.handlerError)
    );
  }

  deletePhoneContactoProv(token_cat_proveedores:any,token_contacto:any,token_telefono:any):Observable<any>{
    let headers = new HttpHeaders().set('Content-Type','application/x-www-form-urlencoded'); //cabeceras
    let json = JSON.stringify({"user_token":sessionStorage.getItem('inside_session_code'),"token_cat_proveedores":token_cat_proveedores,"token_contacto":token_contacto,"token_telefono":token_telefono});
    console.log(json);
    let parametros = 'json='+json;
    return this._httpClient.post(this.url+'egresos_catalogos_proveedores_contacto_telefono_delete',parametros, {headers: headers}).pipe(
      catchError(this.handlerError)
    );
  }

  agregaEMailContactoProv(token_cat_proveedores:any,token_contacto:any,correo:any):Observable<any>{
    let headers = new HttpHeaders().set('Content-Type','application/x-www-form-urlencoded'); //cabeceras
    let json = JSON.stringify({"user_token":sessionStorage.getItem('inside_session_code'),"token_cat_proveedores":token_cat_proveedores,"token_contacto":token_contacto,"correo":correo});
    console.log(json);
    let parametros = 'json='+json;
    return this._httpClient.post(this.url+'egresos_catalogos_proveedores_contacto_email_agregar',parametros, {headers: headers}).pipe(
      catchError(this.handlerError)
    );
  }

  updateEMailContactoProv(token_cat_proveedores:any,token_contacto:any,token_correo:any,correo:any):Observable<any>{
    let headers = new HttpHeaders().set('Content-Type','application/x-www-form-urlencoded'); //cabeceras
    let json = JSON.stringify({"user_token":sessionStorage.getItem('inside_session_code'),"token_cat_proveedores":token_cat_proveedores,"token_contacto":token_contacto,"token_correo":token_correo,"correo":correo});
    console.log(json);
    let parametros = 'json='+json;
    return this._httpClient.post(this.url+'egresos_catalogos_proveedores_contacto_email_update',parametros, {headers: headers}).pipe(
      catchError(this.handlerError)
    );
  }

  deleteEMailContactoProv(token_cat_proveedores:any,token_contacto:any,token_correo:any):Observable<any>{
    let headers = new HttpHeaders().set('Content-Type','application/x-www-form-urlencoded'); //cabeceras
    let json = JSON.stringify({"user_token":sessionStorage.getItem('inside_session_code'),"token_cat_proveedores":token_cat_proveedores,"token_contacto":token_contacto,"token_correo":token_correo});
    console.log(json);
    let parametros = 'json='+json;
    return this._httpClient.post(this.url+'egresos_catalogos_proveedores_contacto_correo_delete',parametros, {headers: headers}).pipe(
      catchError(this.handlerError)
    );
  }

  actualizaCreditosProv(token_cat_proveedores:any,token_creditos:any,acepta:any,data_moneda_code:any,data_moneda_decimales:any,data_limite_credito:any,
    data_dias_cobro_credito:any,data_comienzacomputo_credito:any):Observable<any>{
    let headers = new HttpHeaders().set('Content-Type','application/x-www-form-urlencoded'); //cabeceras
    let json = JSON.stringify({"user_token":sessionStorage.getItem('inside_session_code'),"token_cat_proveedores":token_cat_proveedores,"token_creditos":token_creditos,"aceptcredito":acepta,"data_moneda_code":data_moneda_code,
      "data_moneda_decimales":data_moneda_decimales,"txtlimiteCredito":data_limite_credito,"txtdiasCobroCredit":data_dias_cobro_credito,"selectComienzaCobroClient":data_comienzacomputo_credito});
    console.log(json);
    let parametros = 'json='+json;
    return this._httpClient.post(this.url+'egresos_catalogos_proveedores_creditos_update',parametros, {headers: headers}).pipe(
      catchError(this.handlerError)
    );
  }

  registraCreditosProv(
    token_cat_proveedores:any,    
    data_decideaceptcredito:any,
    data_moneda_code:any,
    data_moneda_decimales:any,
    data_limite_credito:any,
    data_dias_cobro_credito:any,
    data_comienzacomputo_credito:any,):Observable<any>{
    let headers = new HttpHeaders().set('Content-Type','application/x-www-form-urlencoded'); //cabeceras
    let json = JSON.stringify({
      "user_token":sessionStorage.getItem('inside_session_code'),
      "token_cat_proveedores":token_cat_proveedores,
      "creditoAsignado":data_decideaceptcredito,
      "data_moneda_code":data_moneda_code,
      "data_moneda_decimales":data_moneda_decimales,
      "txtlimiteCredito":data_limite_credito,
      "txtdiasCobroCredit":data_dias_cobro_credito,
      "selectComienzaCobroClient":data_comienzacomputo_credito
    });
    console.log(json);
    let parametros = 'json='+json;
    return this._httpClient.post(this.url+'egresos_catalogos_proveedores_creditos_registro',parametros, {headers: headers}).pipe(
      catchError(this.handlerError)
    );
  }
  
  eliminaCreditosProv(token_cat_proveedores:any,token_creditos:any):Observable<any>{
    let headers = new HttpHeaders().set('Content-Type','application/x-www-form-urlencoded'); //cabeceras
    let json = JSON.stringify({"user_token":sessionStorage.getItem('inside_session_code'),"token_cat_proveedores":token_cat_proveedores,"token_creditos":token_creditos});
    console.log(json);
    let parametros = 'json='+json;
    return this._httpClient.post(this.url+'egresos_catalogos_proveedores_creditos_delete',parametros, {headers: headers}).pipe(
      catchError(this.handlerError)
    );
  }

  actualizaFormaPagoProv(token_cat_proveedores:any,data_tiene_forma_pago:any,data_token_forma_pago:any):Observable<any>{
    let headers = new HttpHeaders().set('Content-Type','application/x-www-form-urlencoded'); //cabeceras
    let json = JSON.stringify({"user_token":sessionStorage.getItem('inside_session_code'),"token_cat_proveedores":token_cat_proveedores,"tiene_forma_pago":data_tiene_forma_pago,"formaCobroAltaClient":data_token_forma_pago});
    console.log(json);
    let parametros = 'json='+json;
    return this._httpClient.post(this.url+'egresos_catalogos_proveedores_fcobro_update',parametros, {headers: headers}).pipe(
      catchError(this.handlerError)
    );
  }

  registraFormaCobroProv(token_cat_proveedores:any,data_token_forma_pago:any):Observable<any>{
    let headers = new HttpHeaders().set('Content-Type','application/x-www-form-urlencoded'); //cabeceras
    let json = JSON.stringify({"user_token":sessionStorage.getItem('inside_session_code'),"token_cat_proveedores":token_cat_proveedores,"formaCobroAltaClient":data_token_forma_pago});
    console.log(json);
    let parametros = 'json='+json;
    return this._httpClient.post(this.url+'egresos_catalogos_proveedores_fcobro_registro',parametros, {headers: headers}).pipe(
      catchError(this.handlerError)
    );
  }

  habilitaEmitirFacturaAntesPago(token_cat_proveedores:any):Observable<any>{
    let headers = new HttpHeaders().set('Content-Type','application/x-www-form-urlencoded'); //cabeceras
    let json = JSON.stringify({"user_token":sessionStorage.getItem('inside_session_code'),"token_cat_proveedores":token_cat_proveedores});
    console.log(json);
    let parametros = 'json='+json;
    return this._httpClient.post(this.url+'egresos_catalogos_proveedores_habilita_emitir_fact_antes_cobro',parametros, {headers: headers}).pipe(
      catchError(this.handlerError)
    );
  }

  deshabilitaEmitirFacturaAntesPago(token_cat_proveedores:any):Observable<any>{
    let headers = new HttpHeaders().set('Content-Type','application/x-www-form-urlencoded'); //cabeceras
    let json = JSON.stringify({"user_token":sessionStorage.getItem('inside_session_code'),"token_cat_proveedores":token_cat_proveedores});
    console.log(json);
    let parametros = 'json='+json;
    return this._httpClient.post(this.url+'egresos_catalogos_proveedores_cancela_emitir_fact_antes_cobro',parametros, {headers: headers}).pipe(
      catchError(this.handlerError)
    );
  }

  habilitaEntregaDeProdAntesPago(token_cat_proveedores:any):Observable<any>{
    let headers = new HttpHeaders().set('Content-Type','application/x-www-form-urlencoded'); //cabeceras
    let json = JSON.stringify({"user_token":sessionStorage.getItem('inside_session_code'),"token_cat_proveedores":token_cat_proveedores});
    console.log(json);
    let parametros = 'json='+json;
    return this._httpClient.post(this.url+'egresos_catalogos_proveedores_entrega_de_prod_antes_cobro',parametros, {headers: headers}).pipe(
      catchError(this.handlerError)
    );
  }

  deshabilitaEntregaDeProdAntesPago(token_cat_proveedores:any):Observable<any>{
    let headers = new HttpHeaders().set('Content-Type','application/x-www-form-urlencoded'); //cabeceras
    let json = JSON.stringify({"user_token":sessionStorage.getItem('inside_session_code'),"token_cat_proveedores":token_cat_proveedores});
    console.log(json);
    let parametros = 'json='+json;
    return this._httpClient.post(this.url+'egresos_catalogos_proveedores_cancela_entrega_de_prod_antes_cobro',parametros, {headers: headers}).pipe(
      catchError(this.handlerError)
    );
  }

  dipoMexUpdateUbicaProv(token_cat_proveedores:any,token_direccion:any,estado:any,municipio:any,codigo_postal:any,colonia:any):Observable<any>{
    let headers = new HttpHeaders().set('Content-Type','application/x-www-form-urlencoded'); //cabeceras
    let json = JSON.stringify({"user_token":sessionStorage.getItem('inside_session_code'),"token_cat_proveedores":token_cat_proveedores,"token_direccion":token_direccion,"estado":estado,"municipio":municipio,"codigo_postal":codigo_postal,"colonia":colonia,"api":"api"});
    console.log(json);
    let parametros = 'json='+json;
    return this._httpClient.post(this.url+'egresos_catalogos_proveedores_update_ubicacion_dipomex',parametros, {headers: headers}).pipe(
      catchError(this.handlerError)
    );
  }

  noApiUpdateUbicaProv(token_cat_proveedores:any,token_direccion:any,estado:any,municipio:any,codigo_postal:any,colonia:any):Observable<any>{
    let headers = new HttpHeaders().set('Content-Type','application/x-www-form-urlencoded'); //cabeceras
    let json = JSON.stringify({"user_token":sessionStorage.getItem('inside_session_code'),"token_cat_proveedores":token_cat_proveedores,"token_direccion":token_direccion,"estado":estado,"municipio":municipio,"codigo_postal":codigo_postal,"colonia":colonia,"api":"no_api_found"});
    console.log(json);
    let parametros = 'json='+json;
    return this._httpClient.post(this.url+'egresos_catalogos_proveedores_update_ubicacion_no_api',parametros, {headers: headers}).pipe(
      catchError(this.handlerError)
    );
  }

  catalogo_prov_autorizados():Observable<any>{
    let headers = new HttpHeaders().set('Content-Type','application/x-www-form-urlencoded'); //cabeceras
    let json = JSON.stringify({"user_token":sessionStorage.getItem('inside_session_code')});
    //console.log(json);
    let parametros = 'json='+json;
    return this._httpClient.post(this.url+'egresos_catalogos_proveedores_autorizados',parametros, {headers: headers}).pipe(
      catchError(this.handlerError)
    ); // enviar las peticiones ajax
  }

  catalogo_prov_no_autorizados():Observable<any>{
    let headers = new HttpHeaders().set('Content-Type','application/x-www-form-urlencoded'); //cabeceras
    let json = JSON.stringify({"user_token":sessionStorage.getItem('inside_session_code')});
    //console.log(json);
    let parametros = 'json='+json;
    return this._httpClient.post(this.url+'egresos_catalogos_catalogo_prov_no_autorizados',parametros, {headers: headers}).pipe(
      catchError(this.handlerError)
    ); // enviar las peticiones ajax
  }

  solicitarValidateProveedor(token_proveedor:any):Observable<any>{
    let headers = new HttpHeaders().set('Content-Type','application/x-www-form-urlencoded'); //cabeceras
    let json = JSON.stringify({"user_token":sessionStorage.getItem('inside_session_code'),"token_proveedor":token_proveedor});
    console.log(json);
    let parametros = 'json='+json;
    return this._httpClient.post(this.url+'egresos_catalogos_solicitar_validacion_proveedores',parametros, {headers: headers}).pipe(
      catchError(this.handlerError)
    ); // enviar las peticiones ajax
  }

  validarProveedor(token_proveedor:any):Observable<any>{
    let headers = new HttpHeaders().set('Content-Type','application/x-www-form-urlencoded'); //cabeceras
    let json = JSON.stringify({"user_token":sessionStorage.getItem('inside_session_code'),"token_proveedor":token_proveedor});
    console.log(json);
    let parametros = 'json='+json;
    return this._httpClient.post(this.url+'egresos_catalogos_validacion_proceso_proveedores',parametros, {headers: headers}).pipe(
      catchError(this.handlerError)
    ); // enviar las peticiones ajax
  }

  provNotVincUser():Observable<any>{
    let headers = new HttpHeaders().set('Content-Type','application/x-www-form-urlencoded'); //cabeceras
    let json = JSON.stringify({"user_token":sessionStorage.getItem('inside_session_code')});
    console.log(json);
    let parametros = 'json='+json;
    return this._httpClient.post(this.url+'egresos_catalogos_proveedores_prov_not_vinc_user',parametros, {headers: headers}).pipe(
      catchError(this.handlerError)
    ); // enviar las peticiones ajax
  }

  proveedorVincularExistenteUser(soli_vinculo_token:any,token_proveedor:any):Observable<any>{
    let headers = new HttpHeaders().set('Content-Type','application/x-www-form-urlencoded'); //cabeceras
    let json = JSON.stringify({
      "user_token":sessionStorage.getItem('inside_session_code'),
      "soli_vinculo_token":soli_vinculo_token,
      "token_proveedor":token_proveedor
    });
    console.log(json);
    let parametros = 'json='+json;
    return this._httpClient.post(this.url+'egresos_catalogos_proveedores_prov_vincular_existente_usuario',parametros, {headers: headers}).pipe(
      catchError(this.handlerError)
    ); // enviar las peticiones ajax
  }

  proveedorVincularNuevoUser(soli_vinculo_token:any,token_proveedor:any,access_code:any,password_code:any):Observable<any>{
    let headers = new HttpHeaders().set('Content-Type','application/x-www-form-urlencoded'); //cabeceras
    let json = JSON.stringify({
      "user_token":sessionStorage.getItem('inside_session_code'),
      "soli_vinculo_token":soli_vinculo_token,
      "token_proveedor":token_proveedor,
      "access_code":access_code,
      "password_code":password_code
    });
    console.log(json);
    let parametros = 'json='+json;
    return this._httpClient.post(this.url+'egresos_catalogos_proveedores_prov_vincular_nuevo_usuario',parametros, {headers: headers}).pipe(
      catchError(this.handlerError)
    ); // enviar las peticiones ajax
  }

  actualizaRfcProv(token_proveedor:any,rfc_generico:any,rfc_prov:any):Observable<any>{
    let headers = new HttpHeaders().set('Content-Type','application/x-www-form-urlencoded'); //cabeceras
    let json = JSON.stringify({"user_token":sessionStorage.getItem('inside_session_code'),"token_proveedor":token_proveedor,"rfc_generico":rfc_generico,"rfc_prov":rfc_prov});
    console.log(json);
    let parametros = 'json='+json;
    return this._httpClient.post(this.url+'egresos_catalogos_actualizarfcproveedor',parametros, {headers: headers}).pipe(
      catchError(this.handlerError)
    ); // enviar las peticiones ajax
  }

  actualizaIdTaxProv(token_proveedor:any,tax_id_prov:any):Observable<any>{
    let headers = new HttpHeaders().set('Content-Type','application/x-www-form-urlencoded'); //cabeceras
    let json = JSON.stringify({"user_token":sessionStorage.getItem('inside_session_code'),"token_proveedor":token_proveedor,"tax_id_prov":tax_id_prov});
    console.log(json);
    let parametros = 'json='+json;
    return this._httpClient.post(this.url+'egresos_catalogos_actualizaidtaxproveedor',parametros, {headers: headers}).pipe(
      catchError(this.handlerError)
    ); // enviar las peticiones ajax
  }

  actualizaGeneralesPF(
    token_proveedor:any,paternoPersonales:any,maternoPersonales:any,nombrePersonales:any,
    nombreComPersonales:any,curpTaxPersonales:any,selectPaisPersonales:any,sitWebPersonales:any
    ):Observable<any>{

    let headers = new HttpHeaders().set('Content-Type','application/x-www-form-urlencoded'); //cabeceras
    let json = JSON.stringify({"user_token":sessionStorage.getItem('inside_session_code'),
      "token_proveedor":token_proveedor,"paternoPersonales":paternoPersonales,"maternoPersonales":maternoPersonales,
      "nombrePersonales":nombrePersonales,"nombreComPersonales":nombreComPersonales,"curpTaxPersonales":curpTaxPersonales,
      "selectPaisPersonales":selectPaisPersonales,"sitWebPersonales":sitWebPersonales
    });
    console.log(json);
    let parametros = 'json='+json;
    return this._httpClient.post(this.url+'egresos_catalogos_actualizageneralespfproveedor',parametros, {headers: headers}).pipe(
      catchError(this.handlerError)
    ); // enviar las peticiones ajax
  }

  actualizaGeneralesPM(token_proveedor:any,empresaPersonales:any,
    nombreComPersonales:any,curpTaxPersonales:any,selectPaisPersonales:any,sitWebPersonales:any
    ):Observable<any>{

    let headers = new HttpHeaders().set('Content-Type','application/x-www-form-urlencoded'); //cabeceras
    let json = JSON.stringify({"user_token":sessionStorage.getItem('inside_session_code'),
      "token_proveedor":token_proveedor,"empresaPersonales":empresaPersonales,"nombreComPersonales":nombreComPersonales,"curpTaxPersonales":curpTaxPersonales,
      "selectPaisPersonales":selectPaisPersonales,"sitWebPersonales":sitWebPersonales
    });
    console.log(json);
    let parametros = 'json='+json;
    return this._httpClient.post(this.url+'egresos_catalogos_actualizageneralespmproveedor',parametros, {headers: headers}).pipe(
      catchError(this.handlerError)
    ); // enviar las peticiones ajax
  }

  actualizaRedes(token_proveedor:any,redes_sociales:any):Observable<any>{
    let headers = new HttpHeaders().set('Content-Type','application/x-www-form-urlencoded'); //cabeceras
    let json = JSON.stringify({"user_token":sessionStorage.getItem('inside_session_code'),"token_proveedor":token_proveedor,"redes_sociales":redes_sociales});
    console.log(json);
    let parametros = 'json='+json;
    return this._httpClient.post(this.url+'egresos_catalogos_actualizaredesproveedor',parametros, {headers: headers}).pipe(
      catchError(this.handlerError)
    ); // enviar las peticiones ajax
  }

  deletePersonalProv(token_proveedor:any,token_personal:any):Observable<any>{
    let headers = new HttpHeaders().set('Content-Type','application/x-www-form-urlencoded'); //cabeceras
    let json = JSON.stringify({"user_token":sessionStorage.getItem('inside_session_code'),"token_proveedor":token_proveedor,"token_personal":token_personal});
    console.log(json);
    let parametros = 'json='+json;
    return this._httpClient.post(this.url+'egresos_catalogos_eliminapersonalproveedor',parametros, {headers: headers}).pipe(
      catchError(this.handlerError)
    ); // enviar las peticiones ajax
  }

  nuevoPersonalProv(token_proveedor:any,arrayContactoPersonalProvv_reg:any):Observable<any>{
    let headers = new HttpHeaders().set('Content-Type','application/x-www-form-urlencoded'); //cabeceras
    let json = JSON.stringify({"user_token":sessionStorage.getItem('inside_session_code'),"token_proveedor":token_proveedor,"list_contacto":arrayContactoPersonalProvv_reg});
    console.log(json);
    let parametros = 'json='+json;
    return this._httpClient.post(this.url+'egresos_catalogos_ingresapersonalproveedor',parametros, {headers: headers}).pipe(
      catchError(this.handlerError)
    ); // enviar las peticiones ajax
  }

  actualizaContPersonal(token_proveedor:any,token_personal:any,personal_cont_paterno:any,personal_cont_materno:any,
    personal_cont_nombre:any,personal_cont_area:any,personal_cont_cargo:any):Observable<any>{
    let headers = new HttpHeaders().set('Content-Type','application/x-www-form-urlencoded'); //cabeceras
    let json = JSON.stringify({"user_token":sessionStorage.getItem('inside_session_code'),"token_proveedor":token_proveedor,"token_personal":token_personal,
      "personal_cont_paterno":personal_cont_paterno,"personal_cont_materno":personal_cont_materno,
      "personal_cont_nombre":personal_cont_nombre,"personal_cont_area":personal_cont_area,
      "personal_cont_cargo":personal_cont_cargo});
    console.log(json);
    let parametros = 'json='+json;
    return this._httpClient.post(this.url+'egresos_catalogos_actualizapersonalgeneralesproveedor',parametros, {headers: headers}).pipe(
      catchError(this.handlerError)
    ); // enviar las peticiones ajax
  }

  nuevoTelefonoPersonal(token_proveedor:any,token_personal:any,personal_etiqueta:any,
    personal_icon:any,personal_telefono:any,personal_extension:any):Observable<any>{
    let headers = new HttpHeaders().set('Content-Type','application/x-www-form-urlencoded'); //cabeceras
    let json = JSON.stringify({"user_token":sessionStorage.getItem('inside_session_code'),"token_proveedor":token_proveedor,"token_personal":token_personal,
      "personal_etiqueta":personal_etiqueta,"personal_icon":personal_icon,
      "personal_telefono":personal_telefono,"personal_extension":personal_extension});
    console.log(json);
    let parametros = 'json='+json;
    return this._httpClient.post(this.url+'egresos_catalogos_agregapersonaltelefonoproveedor',parametros, {headers: headers}).pipe(
      catchError(this.handlerError)
    ); // enviar las peticiones ajax
  }

  actualizaTelefonoPersonal(token_proveedor:any,token_personal:any,token_telefono:any,personal_etiqueta:any,
    personal_icon:any,personal_telefono:any,personal_extension:any):Observable<any>{
    let headers = new HttpHeaders().set('Content-Type','application/x-www-form-urlencoded'); //cabeceras
    let json = JSON.stringify({"user_token":sessionStorage.getItem('inside_session_code'),"token_proveedor":token_proveedor,
      "token_personal":token_personal,"token_telefono":token_telefono,"personal_etiqueta":personal_etiqueta,
      "personal_icon":personal_icon,"personal_telefono":personal_telefono,"personal_extension":personal_extension});

    console.log(json);
    let parametros = 'json='+json;
    return this._httpClient.post(this.url+'egresos_catalogos_actualizapersonaltelefonoproveedor',parametros, {headers: headers}).pipe(
      catchError(this.handlerError)
    ); // enviar las peticiones ajax
  }

  eliminaTelefonoPersonal(token_proveedor:any,token_personal:any,token_telefono:any):Observable<any>{
    let headers = new HttpHeaders().set('Content-Type','application/x-www-form-urlencoded'); //cabeceras
    let json = JSON.stringify({"user_token":sessionStorage.getItem('inside_session_code'),"token_proveedor":token_proveedor,"token_personal":token_personal,
      "token_telefono":token_telefono});

    console.log(json);
    let parametros = 'json='+json;
    return this._httpClient.post(this.url+'egresos_catalogos_eliminapersonaltelefonoproveedor',parametros, {headers: headers}).pipe(
      catchError(this.handlerError)
    ); // enviar las peticiones ajax
  }

  restartTelefonoPersonal(token_proveedor:any,token_personal:any,token_telefono:any):Observable<any>{
    let headers = new HttpHeaders().set('Content-Type','application/x-www-form-urlencoded'); //cabeceras
    let json = JSON.stringify({"user_token":sessionStorage.getItem('inside_session_code'),"token_proveedor":token_proveedor,"token_personal":token_personal,
      "token_telefono":token_telefono});

    console.log(json);
    let parametros = 'json='+json;
    return this._httpClient.post(this.url+'egresos_catalogos_restartpersonaltelefonoproveedor',parametros, {headers: headers}).pipe(
      catchError(this.handlerError)
    ); // enviar las peticiones ajax
  }

  eliminaPermTelefonoPersonal(token_proveedor:any,token_personal:any,token_telefono:any):Observable<any>{
    let headers = new HttpHeaders().set('Content-Type','application/x-www-form-urlencoded'); //cabeceras
    let json = JSON.stringify({"user_token":sessionStorage.getItem('inside_session_code'),"token_proveedor":token_proveedor,"token_personal":token_personal,
      "token_telefono":token_telefono});

    console.log(json);
    let parametros = 'json='+json;
    return this._httpClient.post(this.url+'egresos_catalogos_eliminapermpersonaltelefonoproveedor',parametros, {headers: headers}).pipe(
      catchError(this.handlerError)
    ); // enviar las peticiones ajax
  }

  nuevoCorreoPersonal(token_proveedor:any,token_personal:any,personal_correo:any):Observable<any>{
    let headers = new HttpHeaders().set('Content-Type','application/x-www-form-urlencoded'); //cabeceras
    let json = JSON.stringify({"user_token":sessionStorage.getItem('inside_session_code'),"token_proveedor":token_proveedor,"token_personal":token_personal,
      "personal_correo":personal_correo});

    console.log(json);
    let parametros = 'json='+json;
    return this._httpClient.post(this.url+'egresos_catalogos_agregapersonalemailproveedor',parametros, {headers: headers}).pipe(
      catchError(this.handlerError)
    ); // enviar las peticiones ajax
  }

  actualizaCorreoPersonal(token_proveedor:any,token_personal:any,token_correo:any,personal_correo:any):Observable<any>{
    let headers = new HttpHeaders().set('Content-Type','application/x-www-form-urlencoded'); //cabeceras
    let json = JSON.stringify({"user_token":sessionStorage.getItem('inside_session_code'),"token_proveedor":token_proveedor,"token_personal":token_personal,
      "token_correo":token_correo,"personal_correo":personal_correo});

    console.log(json);
    let parametros = 'json='+json;
    return this._httpClient.post(this.url+'egresos_catalogos_actualizapersonalemailproveedor',parametros, {headers: headers}).pipe(
      catchError(this.handlerError)
    ); // enviar las peticiones ajax
  }

  eliminaCorreoPersonal(token_proveedor:any,token_personal:any,token_correo:any):Observable<any>{
    let headers = new HttpHeaders().set('Content-Type','application/x-www-form-urlencoded'); //cabeceras
    let json = JSON.stringify({"user_token":sessionStorage.getItem('inside_session_code'),"token_proveedor":token_proveedor,"token_personal":token_personal,
      "token_correo":token_correo});

    console.log(json);
    let parametros = 'json='+json;
    return this._httpClient.post(this.url+'egresos_catalogos_eliminapersonalemailproveedor',parametros, {headers: headers}).pipe(
      catchError(this.handlerError)
    ); // enviar las peticiones ajax
  }

  restartCorreoPersonal(token_proveedor:any,token_personal:any,token_correo:any):Observable<any>{
    let headers = new HttpHeaders().set('Content-Type','application/x-www-form-urlencoded'); //cabeceras
    let json = JSON.stringify({"user_token":sessionStorage.getItem('inside_session_code'),"token_proveedor":token_proveedor,"token_personal":token_personal,
      "token_correo":token_correo});

    console.log(json);
    let parametros = 'json='+json;
    return this._httpClient.post(this.url+'egresos_catalogos_restartpersonalemailproveedor',parametros, {headers: headers}).pipe(
      catchError(this.handlerError)
    ); // enviar las peticiones ajax
  }

  eliminaPermCorreoPersonal(token_proveedor:any,token_personal:any,token_correo:any):Observable<any>{
    let headers = new HttpHeaders().set('Content-Type','application/x-www-form-urlencoded'); //cabeceras
    let json = JSON.stringify({"user_token":sessionStorage.getItem('inside_session_code'),"token_proveedor":token_proveedor,"token_personal":token_personal,
      "token_correo":token_correo});

    console.log(json);
    let parametros = 'json='+json;
    return this._httpClient.post(this.url+'egresos_catalogos_eliminapermpersonalemailproveedor',parametros, {headers: headers}).pipe(
      catchError(this.handlerError)
    ); // enviar las peticiones ajax
  }

  restartPersonalProv(token_proveedor:any,token_personal:any):Observable<any>{
    let headers = new HttpHeaders().set('Content-Type','application/x-www-form-urlencoded'); //cabeceras
    let json = JSON.stringify({"user_token":sessionStorage.getItem('inside_session_code'),"token_proveedor":token_proveedor,"token_personal":token_personal});
    console.log(json);
    let parametros = 'json='+json;
    return this._httpClient.post(this.url+'egresos_catalogos_eliminapersonalproveedor',parametros, {headers: headers}).pipe(
      catchError(this.handlerError)
    ); // enviar las peticiones ajax
  }

  restauraPersonalProv(token_proveedor:any,token_personal:any):Observable<any>{
    let headers = new HttpHeaders().set('Content-Type','application/x-www-form-urlencoded'); //cabeceras
    let json = JSON.stringify({"user_token":sessionStorage.getItem('inside_session_code'),"token_proveedor":token_proveedor,"token_personal":token_personal});
    console.log(json);
    let parametros = 'json='+json;
    return this._httpClient.post(this.url+'egresos_catalogos_restartpersonalproveedor',parametros, {headers: headers}).pipe(
      catchError(this.handlerError)
    ); // enviar las peticiones ajax
  }

  deletePermPersonalProv(token_proveedor:any,token_personal:any):Observable<any>{
    let headers = new HttpHeaders().set('Content-Type','application/x-www-form-urlencoded'); //cabeceras
    let json = JSON.stringify({"user_token":sessionStorage.getItem('inside_session_code'),"token_proveedor":token_proveedor,"token_personal":token_personal});
    console.log(json);
    let parametros = 'json='+json;
    return this._httpClient.post(this.url+'egresos_catalogos_deletepermanentepersonalproveedor',parametros, {headers: headers}).pipe(
      catchError(this.handlerError)
    ); // enviar las peticiones ajax
  }

  updatecontanciafiscalsitload(token_proveedor:any,imagenAltaPdfFiscal:File):Observable<any>{
    const formData = new FormData();
    formData.append('imagenAltaPdfFiscal',imagenAltaPdfFiscal,imagenAltaPdfFiscal.name);
    formData.append('proveedor',JSON.stringify({"user_token":sessionStorage.getItem('inside_session_code'),"token_cat_proveedores":token_proveedor}));
    console.log(formData);
    return this._httpClient.post(this.url+'egresos_catalogos_updatecontanciafiscalsitload',formData).pipe(
      catchError(this.handlerError)
    );
  }

  updatecontanciafiscalsitbase64(token_proveedor:any,base64AltaPdfFiscal:any):Observable<any>{
    let headers = new HttpHeaders().set('Content-Type','application/x-www-form-urlencoded'); //cabeceras
    let json = JSON.stringify({"user_token":sessionStorage.getItem('inside_session_code'),"token_cat_proveedores":token_proveedor,"base64AltaPdfFiscal":base64AltaPdfFiscal});
    console.log(json);
    let parametros = 'json='+json;
    return this._httpClient.post(this.url+'egresos_catalogos_updatecontanciafiscalsitbase64',parametros, {headers: headers}).pipe(
      catchError(this.handlerError)
    ); // enviar las peticiones ajax
  }

  updatecumplimientoload(token_proveedor:any,imagenAltaPdfCumplimientoObFiscales:File):Observable<any>{
    const formData = new FormData();
    formData.append('imagenAltaPdfCumplimientoObFiscales',imagenAltaPdfCumplimientoObFiscales,imagenAltaPdfCumplimientoObFiscales.name);
    formData.append('proveedor',JSON.stringify({"user_token":sessionStorage.getItem('inside_session_code'),"token_cat_proveedores":token_proveedor}));
    console.log(formData);
    return this._httpClient.post(this.url+'egresos_catalogos_updatecumplimientoload',formData).pipe(
      catchError(this.handlerError)
    );
  }

  updatecumplimientobase64(token_proveedor:any,base64AltaPdfCumplimientoObFiscales:any):Observable<any>{
    let headers = new HttpHeaders().set('Content-Type','application/x-www-form-urlencoded'); //cabeceras
    let json = JSON.stringify({"user_token":sessionStorage.getItem('inside_session_code'),"token_cat_proveedores":token_proveedor,"base64AltaPdfCumplimientoObFiscales":base64AltaPdfCumplimientoObFiscales});
    console.log(json);
    let parametros = 'json='+json;
    return this._httpClient.post(this.url+'egresos_catalogos_updatecumplimientobase64',parametros, {headers: headers}).pipe(
      catchError(this.handlerError)
    ); // enviar las peticiones ajax
  }

  updateCreditos(token_cat_proveedores:any,creditos:any,decideaceptcredito:any):Observable<any>{
    let headers = new HttpHeaders().set('Content-Type','application/x-www-form-urlencoded'); //cabeceras
    let json = JSON.stringify({"user_token":sessionStorage.getItem('inside_session_code'),"token_cat_proveedores":token_cat_proveedores,"creditos":creditos,"decideaceptcredito":decideaceptcredito});
    console.log(json);
    let parametros = 'json='+json;
    return this._httpClient.post(this.url+'egresos_catalogos_updatecreditosproveedor',parametros, {headers: headers}).pipe(
      catchError(this.handlerError)
    ); // enviar las peticiones ajax
  }

  updateFormaPagoProveedor(token_cat_proveedores:any,formaPago:any):Observable<any>{
    let headers = new HttpHeaders().set('Content-Type','application/x-www-form-urlencoded'); //cabeceras
    let json = JSON.stringify({"user_token":sessionStorage.getItem('inside_session_code'),"token_cat_proveedores":token_cat_proveedores,"formaPago":formaPago});
    console.log(json);
    let parametros = 'json='+json;
    return this._httpClient.post(this.url+'egresos_catalogos_updateformapagoproveedor',parametros, {headers: headers}).pipe(
      catchError(this.handlerError)
    ); // enviar las peticiones ajax
  }

  updateFormaPagoProveedorEstCuenta(token_cat_proveedores:any,imagenPerfilPdfEstCuenta:File,base64AltaPdfEstCuenta:any):Observable<any>{
    const formData = new FormData();
    console.log(imagenPerfilPdfEstCuenta);
    if (imagenPerfilPdfEstCuenta) {
      formData.append('imagenPerfilPdfEstCuenta',imagenPerfilPdfEstCuenta,imagenPerfilPdfEstCuenta.name);
    }
    formData.append('base64AltaPdfEstCuenta',base64AltaPdfEstCuenta);
    formData.append('proveedor',JSON.stringify({"user_token":sessionStorage.getItem('inside_session_code'),"token_cat_proveedores":token_cat_proveedores}));
    console.log(formData);
    return this._httpClient.post(this.url+'egresos_catalogos_updateformapagoproveedor',formData).pipe(
      catchError(this.handlerError)
    );
  }

  updateFormaPagoProveedorClabeInterb(token_cat_proveedores:any,formaPago:any):Observable<any>{
    let headers = new HttpHeaders().set('Content-Type','application/x-www-form-urlencoded'); //cabeceras
    let json = JSON.stringify({"user_token":sessionStorage.getItem('inside_session_code'),"token_cat_proveedores":token_cat_proveedores,"formaPago":formaPago});
    console.log(json);
    let parametros = 'json='+json;
    return this._httpClient.post(this.url+'egresos_catalogos_updateclabeinterbpagoproveedor',parametros, {headers: headers}).pipe(
      catchError(this.handlerError)
    ); // enviar las peticiones ajax
  }

  registraNuevaUbicacionNac(token_cat_proveedores:any,arrayubicacionNacionalProvv_reg:any):Observable<any>{
    let headers = new HttpHeaders().set('Content-Type','application/x-www-form-urlencoded'); //cabeceras
    let json = JSON.stringify({"user_token":sessionStorage.getItem('inside_session_code'),"token_cat_proveedores":token_cat_proveedores,
      "arrayubicacionNacionalProvv_reg":arrayubicacionNacionalProvv_reg});
    console.log(json);
    let parametros = 'json='+json;
    return this._httpClient.post(this.url+'egresos_catalogos_registranuevaubicacionnacionalproveedor',parametros, {headers: headers}).pipe(
      catchError(this.handlerError)
    ); // enviar las peticiones ajax
  }

  registraNuevaUbicacionExt(token_cat_proveedores:any,pais:any,arrayubicacionExtranjeroProvv_reg:any):Observable<any>{
    let headers = new HttpHeaders().set('Content-Type','application/x-www-form-urlencoded'); //cabeceras
    let json = JSON.stringify({"user_token":sessionStorage.getItem('inside_session_code'),"token_cat_proveedores":token_cat_proveedores,
      "pais":pais,"arrayubicacionExtranjeroProvv_reg":arrayubicacionExtranjeroProvv_reg});
    console.log(json);
    let parametros = 'json='+json;
    return this._httpClient.post(this.url+'egresos_catalogos_registranuevaubicacionextranjeroproveedor',parametros, {headers: headers}).pipe(
      catchError(this.handlerError)
    ); // enviar las peticiones ajax
  }

  deleteUbicacion(token_cat_proveedores:any,token_direccion:any):Observable<any>{
    let headers = new HttpHeaders().set('Content-Type','application/x-www-form-urlencoded'); //cabeceras
    let json = JSON.stringify({"user_token":sessionStorage.getItem('inside_session_code'),"token_cat_proveedores":token_cat_proveedores,"token_direccion":token_direccion});
    console.log(json);
    let parametros = 'json='+json;
    return this._httpClient.post(this.url+'egresos_catalogos_deleteubicacionproveedor',parametros, {headers: headers}).pipe(
      catchError(this.handlerError)
    ); // enviar las peticiones ajax
  }

  updateUbicacionNac(token_cat_proveedores:any,dirUbicacion:any):Observable<any>{
    let headers = new HttpHeaders().set('Content-Type','application/x-www-form-urlencoded'); //cabeceras
    let json = JSON.stringify({"user_token":sessionStorage.getItem('inside_session_code'),"token_cat_proveedores":token_cat_proveedores,"dirUbicacion":dirUbicacion});
    console.log(json);
    let parametros = 'json='+json;
    return this._httpClient.post(this.url+'egresos_catalogos_updateubicacionnacionalproveedor',parametros, {headers: headers}).pipe(
      catchError(this.handlerError)
    ); // enviar las peticiones ajax
  }

  updateUbicacionExt(token_cat_proveedores:any,dirUbicacion:any):Observable<any>{
    let headers = new HttpHeaders().set('Content-Type','application/x-www-form-urlencoded'); //cabeceras
    let json = JSON.stringify({"user_token":sessionStorage.getItem('inside_session_code'),"token_cat_proveedores":token_cat_proveedores,"dirUbicacion":dirUbicacion});
    console.log(json);
    let parametros = 'json='+json;
    return this._httpClient.post(this.url+'egresos_catalogos_updateubicacionextranjeroproveedor',parametros, {headers: headers}).pipe(
      catchError(this.handlerError)
    ); // enviar las peticiones ajax
  }

  restaurarUbicacion(token_cat_proveedores:any,token_direccion:any):Observable<any>{
    let headers = new HttpHeaders().set('Content-Type','application/x-www-form-urlencoded'); //cabeceras
    let json = JSON.stringify({"user_token":sessionStorage.getItem('inside_session_code'),"token_cat_proveedores":token_cat_proveedores,"token_direccion":token_direccion});
    console.log(json);
    let parametros = 'json='+json;
    return this._httpClient.post(this.url+'egresos_catalogos_restaurarubicacionproveedor',parametros, {headers: headers}).pipe(
      catchError(this.handlerError)
    ); // enviar las peticiones ajax
  }

  deletePermUbicacion(token_cat_proveedores:any,token_direccion:any):Observable<any>{
    let headers = new HttpHeaders().set('Content-Type','application/x-www-form-urlencoded'); //cabeceras
    let json = JSON.stringify({"user_token":sessionStorage.getItem('inside_session_code'),"token_cat_proveedores":token_cat_proveedores,"token_direccion":token_direccion});
    console.log(json);
    let parametros = 'json='+json;
    return this._httpClient.post(this.url+'egresos_catalogos_deletepermubicacionproveedor',parametros, {headers: headers}).pipe(
      catchError(this.handlerError)
    ); // enviar las peticiones ajax
  }

  provEliminados():Observable<any>{
    let headers = new HttpHeaders().set('Content-Type','application/x-www-form-urlencoded'); //cabeceras
    let json = JSON.stringify({"user_token":sessionStorage.getItem('inside_session_code')});
    //console.log(json);
    let parametros = 'json='+json;
    return this._httpClient.post(this.url+'egresos_catalogos_catalogoprovdel',parametros, {headers: headers}).pipe(
      catchError(this.handlerError)
    ); // enviar las peticiones ajax
  }

  movetorecycleprov(token_proveedor:any):Observable<any>{
    let headers = new HttpHeaders().set('Content-Type','application/x-www-form-urlencoded'); //cabeceras
    let json = JSON.stringify({"user_token":sessionStorage.getItem('inside_session_code'),"token_cat_proveedores":token_proveedor});
    console.log(json);
    let parametros = 'json='+json;
    return this._httpClient.post(this.url+'egresos_catalogos_deleteproveedor',parametros, {headers: headers}).pipe(
      catchError(this.handlerError)
    ); // enviar las peticiones ajax
  }

  reviveProveedor(token_proveedor:any):Observable<any>{
    let headers = new HttpHeaders().set('Content-Type','application/x-www-form-urlencoded'); //cabeceras
    let json = JSON.stringify({"user_token":sessionStorage.getItem('inside_session_code'),"token_cat_proveedores":token_proveedor});
    console.log(json);
    let parametros = 'json='+json;
    return this._httpClient.post(this.url+'egresos_catalogos_restaurarproveedor',parametros, {headers: headers}).pipe(
      catchError(this.handlerError)
    ); // enviar las peticiones ajax
  }

  remataProveedor(token_proveedor:any):Observable<any>{
    let headers = new HttpHeaders().set('Content-Type','application/x-www-form-urlencoded'); //cabeceras
    let json = JSON.stringify({"user_token":sessionStorage.getItem('inside_session_code'),"token_cat_proveedores":token_proveedor});
    console.log(json);
    let parametros = 'json='+json;
    return this._httpClient.post(this.url+'egresos_catalogos_deletepermproveedor',parametros, {headers: headers}).pipe(
      catchError(this.handlerError)
    ); // enviar las peticiones ajax
  }

  verificaExistsAllProveedor(radioProv:any,subtipoProv:any,rfc_generico:any,prov_rfc:any,id_tax:any,nombre:any):Observable<any>{
    let headers = new HttpHeaders().set('Content-Type','application/json'); //cabeceras
    let json = {
      "user_token":sessionStorage.getItem('inside_session_code'),
      "radioProv":radioProv,
      "subtipoProv":subtipoProv,
      "rfc_generico":rfc_generico,
      "prov_rfc":prov_rfc,
      "id_tax":id_tax,
      "nombre":nombre
    };
    console.log(json);
    let parametros = 'json='+json;
    return this._httpClient.post(this.url+'egresos_catalogos_verify_exist_proveedor_one',json, {headers: headers}).pipe(
      catchError(this.handlerError)
    );
  }

  verificaExistProveedorByRFC(prov_rfc:any):Observable<any>{
    let headers = new HttpHeaders().set('Content-Type','application/x-www-form-urlencoded'); //cabeceras
    let json = JSON.stringify({
      "user_token":sessionStorage.getItem('inside_session_code'),
      "prov_rfc":prov_rfc
    });
    console.log(json);
    let parametros = 'json='+json;
    return this._httpClient.post(this.url+'egresos_catalogos_verify_exist_proveedor_rfc',parametros, {headers: headers}).pipe(
      catchError(this.handlerError)
    );
  }

  buscaProvExtranjero(proveedorrfc:any):Observable<any>{
    let headers = new HttpHeaders().set('Content-Type','application/x-www-form-urlencoded'); //cabeceras
    let json = JSON.stringify({"user_token":sessionStorage.getItem('inside_session_code'),"proveedorrfc":proveedorrfc});
    console.log(json);
    let parametros = 'json='+json;
    return this._httpClient.post(this.url+'egresos_catalogos_egresos_busquedaextproveedor',parametros, {headers: headers}).pipe(
      catchError(this.handlerError)
    );
  }

  buscaProvMySQLPF(rfcPaterno:any,rfcMaterno:any,rfcNombre:any):Observable<any>{
    let headers = new HttpHeaders().set('Content-Type','application/x-www-form-urlencoded'); //cabeceras
    let json = JSON.stringify({"user_token":sessionStorage.getItem('inside_session_code'),"rfcPaterno":rfcPaterno,"rfcMaterno":rfcMaterno,"rfcNombre":rfcNombre});
    console.log(json);
    let parametros = 'json='+json;
    return this._httpClient.post(this.url+'egresos_catalogos_egresos_busquedapfextproveedor',parametros, {headers: headers}).pipe(
      catchError(this.handlerError)
    );
  }

  proveedor_registrar__compras(
    rfc_generico:any,
    prov_rfc:any,
    id_tax:any,
    radioProv:any,
    subtipoProv:any,
    paterno:any,
    materno:any,
    nombres:any,
    razon_social:any,
    comercial_nombre:any,
    curp:any,
    paistoken:any,
    sitio_web:any,
    tknRegimenFiscal:any,
    decideinfocontacto:any,
    listaContactoPersonal:any,
    tiene_docs_fiscales:any,
    docSituacionFiscal:File,
    docCumplimientoObFiscales:File,
    docContratos:File,

    files_anexos:any,

    decideaceptcredito:any,
    token_moneda:any,
    limite_credito:any,
    dias_pago_credito:any,
    comienzacomputo_credito:any,
    decideformapago:any,
    token_forma_pago:any,
    docEstadoCuenta:File,
    tipoReferenciaPago:any,
    clabeInterbancariaBanco:any,
    receptFactura:any,
    classRecibeArtPago:any,
    cod_postal:any,
    dipomex_cod_postal_estado:any,
    dipomex_cod_postal_municipio:any,
    dipomex_cod_postal_cp:any,
    dipomex_cod_postal_colonia_vinculada:any,
    listnewdireccionNac:any
  ):Observable<any>{
    const formData = new FormData();
    if (docSituacionFiscal) {
      formData.append('docSituacionFiscal',docSituacionFiscal,docSituacionFiscal.name);
    } else {
      formData.append('docSituacionFiscal','');
    }
    if (docCumplimientoObFiscales) {
      formData.append('docCumplimientoObFiscales',docCumplimientoObFiscales,docCumplimientoObFiscales.name);
    } else {
      formData.append('docCumplimientoObFiscales','');
    }
    if (docContratos) {
      formData.append('docContrato',docContratos,docContratos.name);
    } else {
      formData.append('docContrato','');
    }
    if (docEstadoCuenta) {
      formData.append('docEstadoCuenta',docEstadoCuenta,docEstadoCuenta.name);
    } else {
      formData.append('docEstadoCuenta','');
    }
    for (var i = 0; i < files_anexos.length; i++) {
      formData.append("files_anexos[]", files_anexos[i]);
    }
    formData.append('proveedor',JSON.stringify({
      "user_token":sessionStorage.getItem('inside_session_code'),
      "rfc_generico":rfc_generico,
      "prov_rfc":prov_rfc,
      "id_tax":id_tax,
      "radioProv":radioProv,
      "subtipoProv":subtipoProv,
      "paterno":paterno,
      "materno":materno,
      "nombres":nombres,
      "razon_social":razon_social,
      "comercial_nombre":comercial_nombre,
      "curp":curp,
      "paistoken":paistoken,
      "sitio_web":sitio_web,
      "tknRegimenFiscal":tknRegimenFiscal,
      "decideinfocontacto":decideinfocontacto,
      "listaContactoPersonal":listaContactoPersonal,
      "tiene_docs_fiscales":tiene_docs_fiscales,
      "decideaceptcredito":decideaceptcredito,
      "token_moneda":token_moneda,
      "limite_credito":limite_credito,
      "dias_pago_credito":dias_pago_credito,
      "comienzacomputo_credito":comienzacomputo_credito,
      "decideformapago":decideformapago,
      "token_forma_pago":token_forma_pago,
      "tipoReferenciaPago":tipoReferenciaPago,
      "clabe_interbancaria":clabeInterbancariaBanco,
      "receptFactura":receptFactura,
      "classRecibeArtPago":classRecibeArtPago,
      "cod_postal":cod_postal,
      "dipomex_cod_postal_estado":dipomex_cod_postal_estado,
      "dipomex_cod_postal_municipio":dipomex_cod_postal_municipio,
      "dipomex_cod_postal_cp":dipomex_cod_postal_cp,
      "dipomex_cod_postal_colonia_vinculada":dipomex_cod_postal_colonia_vinculada,
      "listnewdireccionNac":listnewdireccionNac
      //"tkn_cod_postal":tkn_cod_postal
    }));
    console.log(formData);
    return this._httpClient.post(this.url+'egresos_catalogos_proveedor_solicitud_registro_compras',formData).pipe(
      catchError(this.handlerError)
    );
  }

  proveedor_solicitar_registro(
    //varriablleRfc:any,
    rfc_generico:any,
    prov_rfc:any,
    id_tax:any,
    radioProv:any,
    subtipoProv:any,
    txtPaternoPF_reg:any,
    txtMaternoPF_reg:any,
    txtnombrePF_reg:any,
    txtnomCom_regPF:any,
    txtcurpPF_reg:any,
    selPaisExtPF_reg:any,
    txtsitWebPF_reg:any,
    arrayRedesPF:any,
    txtempresa_reg:any,
    selPaisExtPM_reg:any,
    txtnomCom_regPM:any,
    txtsitWeb_regPM:any,
    arrayRedesPM:any,
    decideinfocontacto:any,
    arrayContactoPersonalProvv_reg:any,
    tiene_docs_fiscales:any,
    imagenAltaPdfFiscal:File,
    base64AltaPdfFiscal:any,
    imagenAltaPdfCumplimientoObFiscales:File,
    base64AltaPdfCumplimientoObFiscales:any,
    valnoCargaDocsFiscalesRazon:any,
    aceptaCredito:any,
    txtMoneda_reg:any,
    limiteCredito:any,
    txtdiaspagoCredit_reg:any,
    selectComienzaPagoProv:any,
    formaPagoAltaProv:any,
    tipoReferenciaPago:any,
    clabeIntBanc:any,
    imagenAltaPdfEstCuenta:File,
    base64AltaPdfEstCuenta:any,
    arrayubicacionExtranjeraProvv_reg:any,
    arrayubicacionNacionalProvv_reg:any
  ):Observable<any>{

    console.log(imagenAltaPdfFiscal+" "+imagenAltaPdfEstCuenta+" "+imagenAltaPdfCumplimientoObFiscales);

    const formData = new FormData();
    if (imagenAltaPdfFiscal) {
      formData.append('imagenAltaPdfFiscal',imagenAltaPdfFiscal,imagenAltaPdfFiscal.name);
    } else {
      formData.append('imagenAltaPdfFiscal','');
    }
    console.log(base64AltaPdfFiscal);
    formData.append('base64AltaPdfFiscal',base64AltaPdfFiscal);
    if (imagenAltaPdfCumplimientoObFiscales) {
      formData.append('imagenAltaPdfCumplimientoObFiscales',imagenAltaPdfCumplimientoObFiscales,imagenAltaPdfCumplimientoObFiscales.name);
    } else {
      formData.append('imagenAltaPdfCumplimientoObFiscales','');
    }
    formData.append('base64AltaPdfCumplimientoObFiscales',base64AltaPdfCumplimientoObFiscales);

    console.log(imagenAltaPdfEstCuenta);
    if (imagenAltaPdfEstCuenta) {
      formData.append('imagenAltaPdfEstCuenta',imagenAltaPdfEstCuenta,imagenAltaPdfEstCuenta.name);
    }
    formData.append('base64AltaPdfEstCuenta',base64AltaPdfEstCuenta);
    console.log(txtempresa_reg)
    formData.append('proveedor',JSON.stringify({
      "user_token":sessionStorage.getItem('inside_session_code'),
      //"rfc-registro-pf":varriablleRfc,
      "rfc_generico":rfc_generico,
      "prov_rfc":prov_rfc,
      "id_tax":id_tax,
      "radioProv":radioProv,
      "subtipoProv":subtipoProv,
      "txtPaternoPF":txtPaternoPF_reg,
      "txtMaternoPF":txtMaternoPF_reg,
      "txtnombrePF":txtnombrePF_reg,
      "txtcurpPF":txtcurpPF_reg,
      "paisPF":selPaisExtPF_reg,
      "txtNomComercialPF":txtnomCom_regPF,
      "txtSitioWebPF":txtsitWebPF_reg,
      "redesSocialesPF":arrayRedesPF,
      "txtempresa":txtempresa_reg,
      "pais":selPaisExtPM_reg,
      "txtNomComercialPM":txtnomCom_regPM,
      "txtSitioWebPM":txtsitWeb_regPM,
      "redesSocialesPM":arrayRedesPM,
      "decideinfocontacto":decideinfocontacto,
      "arrayContactoPersonalProvv_reg":arrayContactoPersonalProvv_reg,
      "tiene_docs_fiscales":tiene_docs_fiscales,
      "valnoCargaDocsFiscalesRazon":valnoCargaDocsFiscalesRazon,
      "aceptaCredito":aceptaCredito,
      "txtMoneda":txtMoneda_reg,
      "txtlimiteCredito":limiteCredito,
      "txtdiaspagoCredit":txtdiaspagoCredit_reg,
      "selectComienzaPagoProv":selectComienzaPagoProv,
      "formaPagoAltaProv":formaPagoAltaProv,
      "tipoReferenciaPago":tipoReferenciaPago,
      "clabeIntBanc":clabeIntBanc,
      "arrayubicacionExtranjeraProvv_reg":arrayubicacionExtranjeraProvv_reg,
      "arrayubicacionNacionalProvv_reg":arrayubicacionNacionalProvv_reg,
    }));
    console.log(formData);
    return this._httpClient.post(this.url+'egresos_catalogos_proveedor_solicitud_registro',formData).pipe(
      catchError(this.handlerError)
    );
  }

  proveedor_registro_modulos_externos(
    data_rfc_generico:any,
    data_rfc_real:any,
    data_id_tax:any,
    data_tipoProv:any,
    data_subtipoProv:any,
    data_name_prov:any,

    data_nombre_comercial:any,
    data_curp:any,
    data_pais:any,
    data_sitWeb:any,
    data_tknRegimenFiscal:any,

    data_cod_postal:any,
    //tkn_cod_postal:any
    data_dipomex_cod_postal_estado:any,
    data_dipomex_cod_postal_municipio:any,
    data_dipomex_cod_postal_cp:any,
    data_dipomex_cod_postal_colonia_vinculada:any,
    data_listnewdireccionNac:any
  ):Observable<any>{
    let headers = new HttpHeaders().set('Content-Type','application/x-www-form-urlencoded'); //cabeceras
    let json = JSON.stringify({
      "user_token":sessionStorage.getItem('inside_session_code'),
      "rfc_generico":data_rfc_generico,
      "prov_rfc":data_rfc_real,
      "id_tax":data_id_tax,
      "radioProv":data_tipoProv,
      "subtipoProv":data_subtipoProv,
      "name_prov":data_name_prov,
      "comercial_nombre":data_nombre_comercial,
      "curp":data_curp,
      "paistoken":data_pais,
      "sitio_web":data_sitWeb,
      "tknRegimenFiscal":data_tknRegimenFiscal,
      "cod_postal":data_cod_postal,
      "dipomex_cod_postal_estado":data_dipomex_cod_postal_estado,
      "dipomex_cod_postal_municipio":data_dipomex_cod_postal_municipio,
      "dipomex_cod_postal_cp":data_dipomex_cod_postal_cp,
      "dipomex_cod_postal_colonia_vinculada":data_dipomex_cod_postal_colonia_vinculada,
      "listnewdireccionNac":data_listnewdireccionNac
      //"tkn_cod_postal":tkn_cod_postal
    });
    console.log(json);
    let parametros = 'json='+json;
    return this._httpClient.post(this.url+'egresos_catalogos_proveedor_registro_modulos_externos',parametros, {headers: headers}).pipe(
      catchError(this.handlerError)
    );
  }

  registraProveedor(
    data_rfc_generico:any,
    data_rfc_real:any,
    data_id_tax:any,
    data_tipoProv:any,
    data_subtipoProv:any,
    data_name_prov:any,
    data_habilitado_para_reembolsos:any,
    data_email_para_reembolsos:any,

    data_nombre_comercial:any,
    data_curp:any,
    data_pais:any,
    data_sitWeb:any,
    data_redesSociales:any,
    data_tknRegimenFiscal:any,
    data_cuenta_contable:any,

    data_decideinfocontacto:any,
    data_arrayContactoPersonalProvv_reg:any,

    data_tiene_docs_fiscales:any,
    data_docSituacionFiscal:File,
    data_base64CodeSitFical:any,
    data_docCumplimientoObFiscales:File,
    data_base64CodeCumplimientoObFiscales:any,
    docContratos:File,
    data_files_anexos:any,
    data_valnoCargaDocsFiscalesRazon:any,

    data_decideaceptcredito:any,
    data_token_moneda:any,
    data_limite_credito:any,
    data_dias_pago_credito:any,
    data_comienzacomputo_credito:any,

    data_decideformapago:any,
    data_token_forma_pago:any,
    data_docEstadoCuenta:File,
    data_base64CodeEstadoCuenta:any,
    data_tipoReferenciaPago:any,
    data_clabeInterbancariaBanco:any,
    data_receptFactura:any,
    data_classRecibeArtPago:any,
    data_cod_postal:any,
    data_dipomex_cod_postal_estado:any,
    data_dipomex_cod_postal_municipio:any,
    data_dipomex_cod_postal_cp:any,
    data_dipomex_cod_postal_colonia_vinculada:any,
    data_listnewdireccionNac:any
  ):Observable<any>{
    const formData = new FormData();
    console.log(data_docSituacionFiscal+" "+data_docEstadoCuenta+" "+data_docCumplimientoObFiscales);
    console.log(data_base64CodeSitFical);

    data_docSituacionFiscal ? formData.append('imagenAltaPdfFiscal',data_docSituacionFiscal,data_docSituacionFiscal.name) : formData.append('imagenAltaPdfFiscal','');
    formData.append('base64AltaPdfFiscal',data_base64CodeSitFical);
    
    console.log(data_base64CodeCumplimientoObFiscales);
    data_docCumplimientoObFiscales ? formData.append('imagenAltaPdfCumplimientoObFiscales',data_docCumplimientoObFiscales,data_docCumplimientoObFiscales.name) : formData.append('imagenAltaPdfCumplimientoObFiscales','');
    formData.append('base64AltaPdfCumplimientoObFiscales',data_base64CodeCumplimientoObFiscales);
    
    docContratos ? formData.append('imagenAltaContratos',docContratos,docContratos.name) : formData.append('imagenAltaContratos','');

    data_docEstadoCuenta ? formData.append('imagenAltaPdfEstCuenta',data_docEstadoCuenta,data_docEstadoCuenta.name) : formData.append('imagenAltaPdfEstCuenta','');
    formData.append('base64AltaPdfEstCuenta',data_base64CodeEstadoCuenta);

    for (var i = 0; i < data_files_anexos.length; i++) {
      formData.append("files_anexos[]", data_files_anexos[i]);
    }

    let json_registro = JSON.stringify({
      "user_token":sessionStorage.getItem('inside_session_code'),
      //"rfc-registro-pf":varriablleRfc,
      "rfc_generico":data_rfc_generico,
      "prov_rfc":data_rfc_real,
      "id_tax":data_id_tax,
      "radioProv":data_tipoProv,
      "subtipoProv":data_subtipoProv,
      "name_prov":data_name_prov,
      "habilitado_para_reembolsos":data_habilitado_para_reembolsos,
      "email_para_reembolsos": data_habilitado_para_reembolsos ? data_email_para_reembolsos : '',
      "info_comparativa": data_habilitado_para_reembolsos ? this.encryptor.santoEncryptCode(data_email_para_reembolsos) : '',
      "comercial_nombre":data_nombre_comercial,
      "curp":data_curp,
      "paistoken":data_pais,
      "sitio_web":data_sitWeb,
      "redesSociales":data_redesSociales,
      "tknRegimenFiscal":data_tknRegimenFiscal,
      "cuenta_contable":data_cuenta_contable,

      "decideinfocontacto":data_decideinfocontacto,
      "arrayContactoPersonalProvv_reg":data_arrayContactoPersonalProvv_reg,

      "tiene_docs_fiscales":data_tiene_docs_fiscales,
      "valnoCargaDocsFiscalesRazon":data_valnoCargaDocsFiscalesRazon,
      "aceptaCredito":data_decideaceptcredito,
      "txtMoneda":data_token_moneda,
      "txtlimiteCredito":data_limite_credito,
      "txtdiaspagoCredit":data_dias_pago_credito,
      "selectComienzaPagoProv":data_comienzacomputo_credito,
      
      "decideformapago":data_decideformapago,
      "formaPagoAltaProv":data_token_forma_pago,
      "tipoReferenciaPago":data_tipoReferenciaPago,
      "clabeIntBanc":data_clabeInterbancariaBanco,

      "receptFactura":data_receptFactura,
      "classRecibeArtPago":data_classRecibeArtPago,
      "cod_postal":data_cod_postal,
      "dipomex_cod_postal_estado":data_dipomex_cod_postal_estado,
      "dipomex_cod_postal_municipio":data_dipomex_cod_postal_municipio,
      "dipomex_cod_postal_cp":data_dipomex_cod_postal_cp,
      "dipomex_cod_postal_colonia_vinculada":data_dipomex_cod_postal_colonia_vinculada,
      "listnewdireccionNac":data_listnewdireccionNac
    });

    console.log(data_name_prov)
    console.log(json_registro);
    formData.append('proveedor',json_registro);
    console.log(formData);
    return this._httpClient.post(this.url+'egresos_catalogos_egresos_registraproveedor',formData).pipe(
      catchError(this.handlerError)
    );
  }

  listarAnticiposProvSolicitudes():Observable<any>{
    let headers = new HttpHeaders().set('Content-Type','application/x-www-form-urlencoded'); //cabeceras
    let json = JSON.stringify({"user_token":sessionStorage.getItem('inside_session_code')});
    console.log(json);
    let parametros = 'json='+json;
    return this._httpClient.post(this.url+'egresos_catalogos_proveedores_anticipos_solicitudes',parametros, {headers: headers}).pipe(
      catchError(this.handlerError)
    );
  }

  listarAnticiposProvCatalogoGeneral():Observable<any>{
    let headers = new HttpHeaders().set('Content-Type','application/x-www-form-urlencoded'); //cabeceras
    let json = JSON.stringify({"user_token":sessionStorage.getItem('inside_session_code')});
    console.log(json);
    let parametros = 'json='+json;
    return this._httpClient.post(this.url+'egresos_catalogos_proveedores_anticipos_catalogo',parametros, {headers: headers}).pipe(
      catchError(this.handlerError)
    );
  }

  listarAnticiposProveedor(token_cat_proveedores:any):Observable<any>{
    let headers = new HttpHeaders().set('Content-Type','application/x-www-form-urlencoded'); //cabeceras
    let json = JSON.stringify({"user_token":sessionStorage.getItem('inside_session_code'),"token_cat_proveedores":token_cat_proveedores});
    console.log(json);
    let parametros = 'json='+json;
    return this._httpClient.post(this.url+'egresos_catalogos_proveedores_anticipos_by_prov',parametros, {headers: headers}).pipe(
      catchError(this.handlerError)
    );
  }

  autorizarAnticipo(ant_soli:any,anticipo_caja:any,anticipo_cuenta_bancaria:any,anticipo_cuenta_monedero:any,evidencias_anticipo:any):Observable<any>{
    const formDataPago = new FormData();
    var json_convert = JSON.stringify(
      {  
        "user_token":sessionStorage.getItem('inside_session_code'),
        "anticipo_uuid":ant_soli.anticipo_uuid,
        "anticipo_proveedor":ant_soli.proveedor_token,
        "anticipo_fecha_contabilizacion":ant_soli.anticipo_procesos_fecha_contabilizacion,
        "anticipo_moneda":ant_soli.anticipo_procesos_moneda,
        "anticipo_moneda_decimales":ant_soli.anticipo_procesos_moneda_decimales,
        "anticipo_importe":ant_soli.anticipo_procesos_importe,
        "anticipo_tipo_cambio_number":ant_soli.anticipo_procesos_tipo_cambio_number,
        "anticipo_f_pago":ant_soli.anticipo_procesos_f_pago,
        "anticipo_caja":anticipo_caja,
        "anticipo_cuenta_bancaria":anticipo_cuenta_bancaria,
        "anticipo_cuenta_monedero":anticipo_cuenta_monedero,
        "anticipo_comentarios":ant_soli.anticipo_procesos_comentarios
      }
    );
    for (var i = 0; i < evidencias_anticipo.length; i++) {
      formDataPago.append("evidencias_anticipo[]", evidencias_anticipo[i]);
    }
    formDataPago.append("json",json_convert);
    console.log(json_convert);
    //let parametros = 'json='+json;
    return this._httpClient.post(this.url+'egresos_catalogos_proveedores_anticipos_autorizar',formDataPago).pipe(
      catchError(this.handlerError)
    );
  }

  rechazarAnticipo(anticipo_uuid:any,comentarios_por_soli:any):Observable<any>{
    let headers = new HttpHeaders().set('Content-Type','application/x-www-form-urlencoded'); //cabeceras
    let json = JSON.stringify({"user_token":sessionStorage.getItem('inside_session_code'),anticipo_uuid:anticipo_uuid,comentarios:comentarios_por_soli});
    console.log(json);
    let parametros = 'json='+json;
    return this._httpClient.post(this.url+'egresos_catalogos_proveedores_anticipos_rechazar',parametros, {headers: headers}).pipe(
      catchError(this.handlerError)
    );
  }

  desgloseAnticipo(anticipo_uuid:any):Observable<any>{
    let headers = new HttpHeaders().set('Content-Type','application/x-www-form-urlencoded'); //cabeceras
    let json = JSON.stringify({"user_token":sessionStorage.getItem('inside_session_code'),anticipo_uuid:anticipo_uuid});
    console.log(json);
    let parametros = 'json='+json;
    return this._httpClient.post(this.url+'egresos_catalogos_proveedores_anticipos_catalogo',parametros, {headers: headers}).pipe(
      catchError(this.handlerError)
    );
  }

  listarAnticiposDisponiblesProveedor(token_cat_proveedores:any):Observable<any>{
    let headers = new HttpHeaders().set('Content-Type','application/x-www-form-urlencoded'); //cabeceras
    let json = JSON.stringify({"user_token":sessionStorage.getItem('inside_session_code'),"token_cat_proveedores":token_cat_proveedores});
    console.log(json);
    let parametros = 'json='+json;
    return this._httpClient.post(this.url+'egresos_catalogos_proveedores_anticipos_disponibles',parametros, {headers: headers}).pipe(
      catchError(this.handlerError)
    );
  }

  registraAnticipoProveedor(token_cat_proveedores:any,fecha_contabilizacion:any,forma_pago:any,moneda_codigo:any,moneda_decimales:any,tipo_cambio:any,cantidad_anticipo:any,observaciones:any):Observable<any>{
    let headers = new HttpHeaders().set('Content-Type','application/x-www-form-urlencoded'); //cabeceras
    let json = JSON.stringify({"user_token":sessionStorage.getItem('inside_session_code'),"token_cat_proveedores":token_cat_proveedores,"moneda_codigo":moneda_codigo,"fecha_contabilizacion":fecha_contabilizacion,
      "forma_pago":forma_pago,"moneda_decimales":moneda_decimales,"tipo_cambio":tipo_cambio,"cantidad_anticipo":cantidad_anticipo,"observaciones":observaciones});
    console.log(json);
    let parametros = 'json='+json;
    return this._httpClient.post(this.url+'egresos_catalogos_proveedores_anticipos_registro',parametros, {headers: headers}).pipe(
      catchError(this.handlerError)
    );
  }

  listarSaldosProveedor(token_cat_proveedores:any):Observable<any>{
    let headers = new HttpHeaders().set('Content-Type','application/x-www-form-urlencoded'); //cabeceras
    let json = JSON.stringify({"user_token":sessionStorage.getItem('inside_session_code'),"token_cat_proveedores":token_cat_proveedores});
    console.log(json);
    let parametros = 'json='+json;
    return this._httpClient.post(this.url+'egresos_catalogos_proveedores_saldos_catalogo',parametros, {headers: headers}).pipe(
      catchError(this.handlerError)
    );
  }

  listarSaldosDisponiblesProveedor(token_cat_proveedores:any):Observable<any>{
    let headers = new HttpHeaders().set('Content-Type','application/x-www-form-urlencoded'); //cabeceras
    let json = JSON.stringify({"user_token":sessionStorage.getItem('inside_session_code'),"token_cat_proveedores":token_cat_proveedores});
    console.log(json);
    let parametros = 'json='+json;
    return this._httpClient.post(this.url+'egresos_catalogos_proveedores_saldos_disponible',parametros, {headers: headers}).pipe(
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
