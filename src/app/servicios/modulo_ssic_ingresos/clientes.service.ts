import { Injectable } from '@angular/core';
import { HttpClient, HttpHeaders, HttpParams } from '@angular/common/http';
import { Observable,throwError } from 'rxjs';
import { catchError, shareReplay, tap} from 'rxjs/operators';
import { global } from '../shared/configuracion/global_ssic';
import { Usuarios } from '../../modelos/Usuarios';

@Injectable({
  providedIn: 'root'
})
export class ClientesService {
  public url: string;
  private cache = new Map<string, Observable<any>>();

  httpOptions:any = {
    Headers: new HttpHeaders({
      'Content-Type': 'application/json'
    })
  }

  constructor(private _httpClient: HttpClient) {
    this.url = global.urlApi;
  }

  //registro para cliente MX 
  comprobarRegistroClienteMXAllData(radioClient:any,subtipoClient:any,rfc_generico:any,client_rfc:any,nombre:any):Observable<any>{
    let data = {"radioClient":radioClient,"subtipoClient":subtipoClient,"rfc_generico":rfc_generico,"client_rfc":client_rfc,"nombre":nombre};
    return this._httpClient.post(this.url+'ingresos_catalogos_cliente_mx_verify_exist',data)
    .pipe(catchError(this.handlerError));
  }

  clienteMXRegistrar(
    data_rfc_generico:any,
    data_rfc_real:any,
    data_tipoClient:any,
    data_subtipoClient:any,
    data_name_cliente:any,
    data_nombre_comercial:any,
    data_curp:any,
    data_sitWeb:any,
    data_listaPreciosTkn:any,
    data_tknRegimenFiscal:any,

    data_decideinfocontacto:any,
    listaContactoPersonal:any,

    data_tiene_docs_fiscales:any,
    data_docSituacionFiscal:File,
    data_base64CodeSitFical:any,
    data_docCumplimientoObFiscales:File,
    data_base64CodeCumplimientoObFiscales:any,
    docContratos:File,
    data_base64CodeContratos:any,
    data_files_anexos:any,
    data_valnoCargaDocsFiscalesRazon:any,

    data_decideaceptcredito:any,
    data_moneda_code:any,
    data_limite_credito:any,
    data_dias_cobro_credito:any,
    data_comienzacomputo_credito:any,

    data_decideformacobro:any,
    data_token_forma_cobro:any,
    data_tipoReferenciacobro:any,
    data_clabeInterbancariaBanco:any,
    docEstadoCuenta:File,
    data_EmitirFactura:any,
    data_classRecibeArtcobro:any,
    
    data_dipomex_cod_postal_estado:any,
    data_dipomex_cod_postal_municipio:any,
    data_dipomex_cod_postal_cp:any,
    data_dipomex_cod_postal_colonia_vinculada:any,
    data_listnewdireccionNac:any
  ):Observable<any>{
    const formData = new FormData();
    //console.log(data_docSituacionFiscal+" "+data_docCumplimientoObFiscales);
    //console.log(data_base64CodeSitFical);

    data_docSituacionFiscal ? formData.append('docSituacionFiscal',data_docSituacionFiscal,data_docSituacionFiscal.name) : formData.append('docSituacionFiscal','');
    formData.append('base64AltaPdfFiscal',data_base64CodeSitFical);
    
    data_docCumplimientoObFiscales ? formData.append('docCumplimientoObFiscales',data_docCumplimientoObFiscales,data_docCumplimientoObFiscales.name) : formData.append('docCumplimientoObFiscales','');
    formData.append('base64AltaPdfCumplimientoObFiscales',data_base64CodeCumplimientoObFiscales);
    
    docContratos ? formData.append('docContratos',docContratos,docContratos.name) : formData.append('docContratos','');
    formData.append('base64AltaPdfContratos',data_base64CodeContratos);

    docEstadoCuenta ? formData.append('docEstadoCuenta',docEstadoCuenta,docEstadoCuenta.name) : formData.append('docEstadoCuenta','');

    for (var i = 0; i < data_files_anexos.length; i++) {
      formData.append("files_anexos[]", data_files_anexos[i]);
    }

    formData.append('rfc_generico',data_rfc_generico);
    formData.append('client_rfc',data_rfc_real);
    formData.append('radioClient',data_tipoClient);
    formData.append('subtipoClient',data_subtipoClient);
    formData.append('name_cliente',data_name_cliente);
    formData.append('comercial_nombre',data_nombre_comercial);
    formData.append('curp',data_curp);
    formData.append('sitio_web',data_sitWeb);
    formData.append('listaPrecios',data_listaPreciosTkn);
    formData.append('tknRegimenFiscal',data_tknRegimenFiscal);

    formData.append('decideinfocontacto',data_decideinfocontacto ? 'true' : 'false');
    formData.append("arrayContactoPersonal", JSON.stringify(listaContactoPersonal));
    
    formData.append('tiene_docs_fiscales',data_tiene_docs_fiscales ? 'true' : 'false');
    formData.append('valnoCargaDocsFiscalesRazon',data_valnoCargaDocsFiscalesRazon);

    formData.append('creditoAsignado',data_decideaceptcredito ? 'true' : 'false');
    formData.append('data_moneda_code',data_moneda_code);
    formData.append('txtlimiteCredito',data_limite_credito);
    formData.append('txtdiasCobroCredit',data_dias_cobro_credito);
    formData.append('comienzaCobroClient',data_comienzacomputo_credito);

    formData.append('decideformaCobro',data_decideformacobro ? 'true' : 'false');
    formData.append('formaCobroAltaClient',data_token_forma_cobro);
    formData.append('tipoReferenciaCobro',data_tipoReferenciacobro);
    formData.append('clabeInterbancariaBanco',data_clabeInterbancariaBanco);

    formData.append('emisionFacturas',data_EmitirFactura ? 'true' : 'false');
    formData.append('classRecibeArtcobro',data_classRecibeArtcobro ? 'true' : 'false');

    formData.append('dipomex_cod_postal_estado',data_dipomex_cod_postal_estado);
    formData.append('dipomex_cod_postal_municipio',data_dipomex_cod_postal_municipio);
    formData.append('dipomex_cod_postal_cp',data_dipomex_cod_postal_cp);
    formData.append('dipomex_cod_postal_colonia_vinculada',data_dipomex_cod_postal_colonia_vinculada);

    formData.append("listnewdireccionNac", JSON.stringify(data_listnewdireccionNac));

    //console.log(data_name_cliente);
    //console.log(formData);
    return this._httpClient.post(this.url+'ingresos_catalogos_cliente_mx_registrar',formData)
    .pipe(catchError(this.handlerError));
  }

  //registro para cliente EXT
  comprobarRegistroClienteEXTByAllData(radioClient:any,subtipoClient:any,rfc_generico:any,nombre:any):Observable<any>{
    let data = {"radioClient":radioClient,"subtipoClient":subtipoClient,"rfc_generico":rfc_generico,"nombre":nombre};
    return this._httpClient.post(this.url+'ingresos_catalogos_cliente_ext_verify_exist',data)
    .pipe(catchError(this.handlerError));
  } 

  clienteEXTRegistrar(
    data_rfc_generico:any,
    data_rfc_real:any,
    data_id_tax:any,
    data_tipoClient:any,
    data_subtipoClient:any,
    data_name_cliente:any,
    
    data_nombre_comercial:any,
    data_pais:any,
    data_sitWeb:any,
    data_listaPreciosTkn:any,
    data_tknRegimenFiscal:any,

    data_decideinfocontacto:any,
    listaContactoPersonal:any,

    data_tiene_docs_fiscales:any,
    data_docSituacionFiscal:File,
    data_base64CodeSitFical:any,
    data_docCumplimientoObFiscales:File,
    data_base64CodeCumplimientoObFiscales:any,
    docContratos:File,
    data_base64CodeContratos:any,
    data_files_anexos:any,
    data_valnoCargaDocsFiscalesRazon:any,

    data_decideaceptcredito:any,
    data_moneda_code:any,
    data_limite_credito:any,
    data_dias_cobro_credito:any,
    data_comienzacomputo_credito:any,

    data_decideformacobro:any,
    data_token_forma_cobro:any,
    data_tipoReferenciacobro:any,
    data_clabeInterbancariaBanco:any,
    docEstadoCuenta:File,
    data_EmitirFactura:any,
    data_classRecibeArtcobro:any,
    data_cod_postal:any
  ):Observable<any>{
    const formData = new FormData();
    //console.log(data_docSituacionFiscal+" "+data_docCumplimientoObFiscales);
    //console.log(data_base64CodeSitFical);

    data_docSituacionFiscal ? formData.append('docSituacionFiscal',data_docSituacionFiscal,data_docSituacionFiscal.name) : formData.append('docSituacionFiscal','');
    formData.append('base64AltaPdfFiscal',data_base64CodeSitFical);
    
    data_docCumplimientoObFiscales ? formData.append('docCumplimientoObFiscales',data_docCumplimientoObFiscales,data_docCumplimientoObFiscales.name) : formData.append('docCumplimientoObFiscales','');
    formData.append('base64AltaPdfCumplimientoObFiscales',data_base64CodeCumplimientoObFiscales);
    
    docContratos ? formData.append('docContratos',docContratos,docContratos.name) : formData.append('docContratos','');
    formData.append('base64AltaPdfContratos',data_base64CodeContratos);

    docEstadoCuenta ? formData.append('docEstadoCuenta',docEstadoCuenta,docEstadoCuenta.name) : formData.append('docEstadoCuenta','');

    for (var i = 0; i < data_files_anexos.length; i++) {
      formData.append("files_anexos[]", data_files_anexos[i]);
    }

    formData.append('rfc_generico',data_rfc_generico);
    formData.append('client_rfc',data_rfc_real);
    formData.append('id_tax',data_id_tax);
    formData.append('radioClient',data_tipoClient);
    formData.append('subtipoClient',data_subtipoClient);
    formData.append('name_cliente',data_name_cliente);
    formData.append('comercial_nombre',data_nombre_comercial);
    formData.append('paistoken',data_pais);
    formData.append('sitio_web',data_sitWeb);
    formData.append('listaPrecios',data_listaPreciosTkn);
    formData.append('tknRegimenFiscal',data_tknRegimenFiscal);

    formData.append('decideinfocontacto',data_decideinfocontacto ? 'true' : 'false');
    formData.append("arrayContactoPersonal", JSON.stringify(listaContactoPersonal));
    
    formData.append('tiene_docs_fiscales',data_tiene_docs_fiscales ? 'true' : 'false');
    formData.append('valnoCargaDocsFiscalesRazon',data_valnoCargaDocsFiscalesRazon);

    formData.append('creditoAsignado',data_decideaceptcredito ? 'true' : 'false');
    formData.append('data_moneda_code',data_moneda_code);
    formData.append('txtlimiteCredito',data_limite_credito);
    formData.append('txtdiasCobroCredit',data_dias_cobro_credito);
    formData.append('comienzaCobroClient',data_comienzacomputo_credito);

    formData.append('decideformaCobro',data_decideformacobro ? 'true' : 'false');
    formData.append('formaCobroAltaClient',data_token_forma_cobro);
    formData.append('tipoReferenciaCobro',data_tipoReferenciacobro);
    formData.append('clabeInterbancariaBanco',data_clabeInterbancariaBanco);

    formData.append('emisionFacturas',data_EmitirFactura ? 'true' : 'false');
    formData.append('classRecibeArtcobro',data_classRecibeArtcobro ? 'true' : 'false');

    formData.append('cod_postal',data_cod_postal ? 'true' : 'false');

    //console.log(data_name_cliente);
    //console.log(formData);
    return this._httpClient.post(this.url+'ingresos_catalogos_cliente_ext_registrar',formData).pipe(
      catchError(this.handlerError)
    );
  }

  catalogoClientesGeneral(filtro:any,periodo_inicio:string = '',periodo_fin:string = '') :Observable<any>{
    let data = {"periodo":filtro,"periodo_inicio":periodo_inicio,"periodo_fin":periodo_fin};
    return this._httpClient.post(this.url+'ingresos_catalogos_clientes_general',data)
    .pipe(catchError(this.handlerError));
    //ingresos_catalogos_listaclientes
  }

  catalogoClientesMX(filtro:any,periodo_inicio:string = '',periodo_fin:string = '') :Observable<any>{
    let data = {"periodo":filtro,"periodo_inicio":periodo_inicio,"periodo_fin":periodo_fin};
    return this._httpClient.post(this.url+'ingresos_catalogos_clientes_mx',data)
    .pipe(catchError(this.handlerError))
  }

  catalogoClientesExtranjeros(filtro:any,periodo_inicio:string = '',periodo_fin:string = '') :Observable<any>{
    let data = {"periodo":filtro,"periodo_inicio":periodo_inicio,"periodo_fin":periodo_fin};
    return this._httpClient.post(this.url+'ingresos_catalogos_clientes_extranjeros',data)
    .pipe(catchError(this.handlerError))
  }

  catalogoClientesForProcesos() :Observable<any>{
    const link = this.url + 'ingresos_catalogos_clientes_general';//egresos_catalogos_proveedores_for_procesos
    //const token = sessionStorage.getItem('inside_session_code');
    //const body = 'json=' + JSON.stringify({ user_token: token });
    //const headers = new HttpHeaders().set('Content-Type','application/x-www-form-urlencoded');
    //const cacheKlave = link+'|'+token;
    //this.cache.delete(link + '|' + token);
    let data = {"periodo":'all_partidas',"periodo_inicio":'',"periodo_fin":''};
    const cacheKlave = link;    

    if (this.cache.has(cacheKlave)) {
      return this.cache.get(cacheKlave)!;
    }

    const peticion$ = this._httpClient.post(link,data).pipe(
      shareReplay(1),
      catchError(err => {
        console.error('Error en la petición:', err);
        return this.handlerError(err);
      })
    );
    this.cache.set(cacheKlave,peticion$);
    return peticion$;
  }

  listaclientesPublicoGeneral():Observable<any>{
    return this._httpClient.post(this.url+'ingresos_catalogos_listaclientes_publicogeneral',null)
    .pipe(catchError(this.handlerError))
  }

  listaclientesVentasMostrador():Observable<any>{
    return this._httpClient.post(this.url+'ingresos_catalogos_listaclientes_publicogeneralVentasMostrador',null)
    .pipe(catchError(this.handlerError))
  }

  getQrClienteImagen(token_clientes:any):Observable<Blob>{
    let data = {"token_clientes":token_clientes};
    console.log(data);
    return this._httpClient.post(this.url+'ingresos_catalogos_qr_cliente',data, { responseType: 'blob' })
    .pipe(catchError(this.handlerError))
  }
  
  verificarQrCliente(
    payload: string,
    contexto: string = 'cliente',
    evento: string = 'consulta'
  ): Observable<any> {
    const data = { payload, contexto, evento };
    return this._httpClient
      .post(this.url + 'ingresos_catalogos_verificar_qr_cliente', data)
      .pipe(catchError(this.handlerError));
  }

  getViewcliente(token_clientes:any):Observable<any>{
    let data = {"token_clientes":token_clientes};
    //console.log(data);
    return this._httpClient.post(this.url+'ingresos_catalogos_verclientes',data)
    .pipe(catchError(this.handlerError))
  }

  solicitaValidacionCliente(token_cat_clientes:any):Observable<any>{
    let data = {"token_cat_clientes":token_cat_clientes};
    return this._httpClient.post(this.url+'ingresos_catalogos_listaclientes_validacion_request',data)
    .pipe(catchError(this.handlerError));
  }

  procesoValidacionCliente(token_cat_clientes:any):Observable<any>{
    let data = {"token_cat_clientes":token_cat_clientes};
    return this._httpClient.post(this.url+'ingresos_catalogos_listaclientes_validar',data)
    .pipe(catchError(this.handlerError));
  }

  eliminaCliente(token_cat_clientes:any):Observable<any>{
    let data = {"token_cat_clientes":token_cat_clientes};
    return this._httpClient.post(this.url+'ingresos_catalogos_cliente_papelera_save',data)
    .pipe(catchError(this.handlerError));
  }

  catalogoEliminadosClientes():Observable<any>{
    return this._httpClient.post(this.url+'ingresos_catalogos_listaclienteseliminados',null)
    .pipe(catchError(this.handlerError));
  }

  restaurarCliente(token_cat_clientes:any):Observable<any>{
    let data = {"token_cat_clientes":token_cat_clientes};
    return this._httpClient.post(this.url+'ingresos_catalogos_cliente_restaurar',data)
    .pipe(catchError(this.handlerError));
  }

  eliminacionPermanenteCliente(token_cat_clientes:any):Observable<any>{
    let data = {"token_cat_clientes":token_cat_clientes};
    return this._httpClient.post(this.url+'ingresos_catalogos_cliente_eliminar',data)
    .pipe(catchError(this.handlerError));
  }

  updateGeneralesCliente(clientInfo:any):Observable<any>{
    let data = {
      "token_cliente":clientInfo.token_cliente,
      "radioClient":clientInfo.clasificacion,
      "subtipoClient":clientInfo.subClasificacionSimple,
      "client_rfc":clientInfo.rfc_client_edit,
      "id_tax":clientInfo.tax_id_client,
      "nombre":clientInfo.nombre_cliente_edit,
      "nombre_comercial":clientInfo.nombre_comercial_edit,
      "sitio_web":clientInfo.sitio_web_edit,
      "listaPrecios":clientInfo.lista_precios_token_edit,
      "regimen_fiscal":clientInfo.regimen_fiscal_token_edit
    };
    //console.log(data);
    return this._httpClient.post(this.url+'ingresos_catalogos_cliente_update_generales',data).pipe(
      catchError(this.handlerError)
    );
  }

  registraNuevoContactoCliente(token_cliente:any,paterno_edit:any,materno_edit:any,nombre_edit:any,area_contacto_edit:any,cargo_contacto_edit:any,lista_emails:any,lista_telefonos:any):Observable<any>{
    let data = {
      "token_cliente":token_cliente,
      "paterno":paterno_edit,
      "materno":materno_edit,
      "nombre":nombre_edit,
      "area_contacto":area_contacto_edit,
      "cargo_contacto":cargo_contacto_edit,
      "emails_contacto":lista_emails,
      "telefonos_contacto":lista_telefonos
    };
    return this._httpClient.post(this.url+'ingresos_catalogos_cliente_registra_contacto',data).pipe(
      catchError(this.handlerError)
    );
  }

  updateGeneralesContactoCliente(token_cliente:any,token_contacto:any,paterno_edit:any,materno_edit:any,nombre_edit:any,area_contacto_edit:any,cargo_contacto_edit:any):Observable<any>{
    let data = {
      "token_cliente":token_cliente,
      "token_contacto":token_contacto,
      "paterno":paterno_edit,
      "materno":materno_edit,
      "nombre":nombre_edit,
      "area_contacto":area_contacto_edit,
      "cargo_contacto":cargo_contacto_edit
    };
    return this._httpClient.post(this.url+'ingresos_catalogos_update_contacto_generales',data)
    .pipe(catchError(this.handlerError));
  }

  agregaPhoneContactoCliente(token_cliente:any,token_contacto:any,etiqueta:any,numero_telefono:any,extension:any):Observable<any>{
    let data = {
      "token_cliente":token_cliente,
      "token_contacto":token_contacto,
      "etiqueta":etiqueta,
      "numero_telefono":numero_telefono,
      "extension":extension
    };
    return this._httpClient.post(this.url+'ingresos_catalogos_clientes_contacto_telefono_agregar',data).pipe(
      catchError(this.handlerError)
    );
  }

  updatePhoneContactoCliente(token_cliente:any,token_contacto:any,token_telefono:any,etiqueta:any,numero_telefono:any,extension:any):Observable<any>{
    let data = {
      "token_cliente":token_cliente,
      "token_contacto":token_contacto,
      "token_telefono":token_telefono,
      "etiqueta":etiqueta,
      "numero_telefono":numero_telefono,
      "extension":extension
    };
    return this._httpClient.post(this.url+'ingresos_catalogos_clientes_contacto_telefono_update',data)
    .pipe(catchError(this.handlerError));
  }

  deletePhoneContactoCliente(token_cliente:any,token_contacto:any,token_telefono:any):Observable<any>{
    let data = {"token_cliente":token_cliente,"token_contacto":token_contacto,"token_telefono":token_telefono};
    return this._httpClient.post(this.url+'ingresos_catalogos_clientes_contacto_telefono_delete',data)
    .pipe(catchError(this.handlerError));
  }

  agregaEMailContactoCliente(token_cliente:any,token_contacto:any,correo:any):Observable<any>{
    let data = {"token_cliente":token_cliente,"token_contacto":token_contacto,"correo":correo};
    return this._httpClient.post(this.url+'ingresos_catalogos_clientes_contacto_email_agregar',data)
    .pipe(catchError(this.handlerError));
  }

  updateEMailContactoCliente(token_cliente:any,token_contacto:any,token_correo:any,correo:any):Observable<any>{
    let data = {"token_cliente":token_cliente,"token_contacto":token_contacto,"token_correo":token_correo,"correo":correo};
    return this._httpClient.post(this.url+'ingresos_catalogos_clientes_contacto_email_update',data)
    .pipe(catchError(this.handlerError));
  }

  deleteEMailContactoCliente(token_cliente:any,token_contacto:any,token_correo:any):Observable<any>{
    let data = {"token_cliente":token_cliente,"token_contacto":token_contacto,"token_correo":token_correo};
    return this._httpClient.post(this.url+'ingresos_catalogos_clientes_contacto_correo_delete',data)
    .pipe(catchError(this.handlerError));
  }

  actualizaDocSituacionFiscal(
    token_cliente:any,
    docSituacionFiscal:File,
  ):Observable<any>{
    const formData = new FormData();
    formData.append('token_cliente',token_cliente);
    docSituacionFiscal ? formData.append('docSituacionFiscal',docSituacionFiscal,docSituacionFiscal.name) : formData.append('docSituacionFiscal','');

    return this._httpClient.post(this.url+'ingresos_catalogos_clientes_fiscales_update_situacion_fiscal',formData)
    .pipe(catchError(this.handlerError));
  }

  actualizaDocCumplimientoObFiscales(
    token_cliente:any,
    docCumplimientoObFiscales:File,
  ):Observable<any>{
    const formData = new FormData();
    formData.append('token_cliente',token_cliente);
    docCumplimientoObFiscales ? formData.append('docCumplimientoObFiscales',docCumplimientoObFiscales,docCumplimientoObFiscales.name) : formData.append('docCumplimientoObFiscales','');

    return this._httpClient.post(this.url+'ingresos_catalogos_clientes_fiscales_update_cumplimiento_ob_fiscales',formData)
    .pipe(catchError(this.handlerError));
  }

  actualizaDocContratos(
    token_cliente:any,
    docContratos:File,
  ):Observable<any>{
    const formData = new FormData();
    formData.append('token_cliente',token_cliente);
    docContratos ? formData.append('docContratos',docContratos,docContratos.name) : formData.append('docContratos','');

    return this._httpClient.post(this.url+'ingresos_catalogos_clientes_fiscales_update_contratos',formData)
    .pipe(catchError(this.handlerError));
  }

  actualizaCreditosCliente(
    token_cliente:any,
    token_creditos:any,
    data_moneda_code:any,
    data_moneda_decimales:any,
    data_limite_credito:any,
    data_dias_cobro_credito:any,
    data_comienzacomputo_credito:any
  ):Observable<any>{
    let data = {
      "token_cliente":token_cliente,
      "token_creditos":token_creditos,
      "data_moneda_code":data_moneda_code,
      "data_moneda_decimales":data_moneda_decimales,
      "txtlimiteCredito":data_limite_credito,
      "txtdiasCobroCredit":data_dias_cobro_credito,
      "selectComienzaCobroClient":data_comienzacomputo_credito
    };
    return this._httpClient.post(this.url+'ingresos_catalogos_clientes_creditos_update',data)
    .pipe(catchError(this.handlerError));
  }

  registraCreditosCliente(
    token_cliente:any,
    data_decideaceptcredito:any,
    data_moneda_code:any,
    data_moneda_decimales:any,
    data_limite_credito:any,
    data_dias_cobro_credito:any,
    data_comienzacomputo_credito:any
  ):Observable<any>{
    let data = {
      "token_cliente":token_cliente,
      "creditoAsignado":data_decideaceptcredito,
      "data_moneda_code":data_moneda_code,
      "data_moneda_decimales":data_moneda_decimales,
      "txtlimiteCredito":data_limite_credito,
      "txtdiasCobroCredit":data_dias_cobro_credito,
      "selectComienzaCobroClient":data_comienzacomputo_credito
    };
    return this._httpClient.post(this.url+'ingresos_catalogos_clientes_creditos_registro',data)
    .pipe(catchError(this.handlerError));
  }
  
  eliminaCreditosCliente(token_cliente:any,token_creditos:any):Observable<any>{
    let data = {"token_cliente":token_cliente,"token_creditos":token_creditos};
    return this._httpClient.post(this.url+'ingresos_catalogos_clientes_creditos_delete',data)
    .pipe(catchError(this.handlerError));
  }

  actualizaFormaCobroCliente(
    token_cliente:any,
    data_tiene_forma_cobro:any,
    data_token_forma_cobro:any,
    data_tipoReferenciacobro:any,
    data_clabeInterbancariaBanco:any,
    docEstadoCuenta:File,
  ):Observable<any>{
    const formData = new FormData();
    formData.append('token_cliente',token_cliente);
    formData.append('tiene_forma_cobro',data_tiene_forma_cobro ? 'true' : 'false');
    formData.append('formaCobroAltaClient',data_token_forma_cobro);
    formData.append('tipoReferenciaCobro',data_tipoReferenciacobro);
    formData.append('clabeInterbancariaBanco',data_clabeInterbancariaBanco);
    docEstadoCuenta ? formData.append('docEstadoCuenta',docEstadoCuenta,docEstadoCuenta.name) : formData.append('docEstadoCuenta','');
    //console.log(formData);

    return this._httpClient.post(this.url+'ingresos_catalogos_clientes_fcobro_update',formData)
    .pipe(catchError(this.handlerError));
  }

  registraFormaCobroCliente(token_cliente:any,data_token_forma_cobro:any):Observable<any>{
    let data = {"token_cliente":token_cliente,"formaCobroAltaClient":data_token_forma_cobro};
    return this._httpClient.post(this.url+'ingresos_catalogos_clientes_fcobro_registro',data)
    .pipe(catchError(this.handlerError));
  }

  habilitaEmitirFacturaAntesCobro(token_cat_clientes:any):Observable<any>{
    let data = {"token_cat_clientes":token_cat_clientes};
    return this._httpClient.post(this.url+'ingresos_catalogos_clientes_habilita_emitir_fact_antes_cobro',data)
    .pipe(catchError(this.handlerError));
  }

  deshabilitaEmitirFacturaAntesCobro(token_cat_clientes:any):Observable<any>{
    let data = {"token_cat_clientes":token_cat_clientes};
    return this._httpClient.post(this.url+'ingresos_catalogos_clientes_cancela_emitir_fact_antes_cobro',data)
    .pipe(catchError(this.handlerError));
  }

  habilitaEntregaDeProdAntesCobro(token_cat_clientes:any):Observable<any>{
    let data = {"token_cat_clientes":token_cat_clientes};
    return this._httpClient.post(this.url+'ingresos_catalogos_clientes_entrega_de_prod_antes_cobro',data)
    .pipe(catchError(this.handlerError));
  }

  deshabilitaEntregaDeProdAntesCobro(token_cat_clientes:any):Observable<any>{
    let data = {"token_cat_clientes":token_cat_clientes};
    return this._httpClient.post(this.url+'ingresos_catalogos_clientes_cancela_entrega_de_prod_antes_cobro',data)
    .pipe(catchError(this.handlerError));
  }

  dipoMexUpdateUbicaCliente(token_cat_clientes:any,token_direccion:any,estado:any,municipio:any,codigo_postal:any,colonia:any):Observable<any>{
    let data = {"token_cat_clientes":token_cat_clientes,"token_direccion":token_direccion,"estado":estado,"municipio":municipio,"codigo_postal":codigo_postal,"colonia":colonia,"api":"api"};
    return this._httpClient.post(this.url+'ingresos_catalogos_clientes_update_ubicacion_dipomex',data)
    .pipe(catchError(this.handlerError));
  }

  noApiUpdateUbicaCliente(token_cat_clientes:any,token_direccion:any,estado:any,municipio:any,codigo_postal:any,colonia:any):Observable<any>{
    let data = {"token_cat_clientes":token_cat_clientes,"token_direccion":token_direccion,"estado":estado,"municipio":municipio,"codigo_postal":codigo_postal,"colonia":colonia,"api":"no_api_found"};
    return this._httpClient.post(this.url+'ingresos_catalogos_clientes_update_ubicacion_no_api',data)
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
