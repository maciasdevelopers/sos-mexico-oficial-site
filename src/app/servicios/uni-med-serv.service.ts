import { Injectable } from '@angular/core';
import { HttpClient, HttpHeaders } from '@angular/common/http';
import { Observable,throwError } from 'rxjs';
import { catchError, shareReplay, tap } from 'rxjs/operators';
import { InterfUmedida } from '../interfaces/interf-umedida';
import { global } from './global_ssic';

export interface UnidadMedida {
  clave: string;
  descripcion: string;
}

@Injectable({
  providedIn: 'root'
})
export class UniMedServService {
  public url: string;
  private cache = new Map<string, Observable<any>>();
  httpOptions = {
    Headers: new HttpHeaders({
      'Content-Type': 'application/json'
    })
  }

  constructor(private _httpClient: HttpClient) { 
    this.url = global.urlApi;
  }

  getApiSatCatalogoProductos():Observable<UnidadMedida[]> {
    return this._httpClient.get<UnidadMedida[]>(this.url+'inventarios_catalogos_unidades_medida_sat_catalogo');
  }

  getApiUniMedCatalogo():Observable<any>{
    let headers = new HttpHeaders().set('Content-Type','application/x-www-form-urlencoded'); //cabeceras
    return this._httpClient.get('https://insideapis.sos-mexico.com.mx/api/listaUnidadMedida',{headers: headers})
    .pipe(catchError(this.handlerError))
  }

  inventUnidadesMedidaProducto():Observable<any>{
    let headers = new HttpHeaders().set('Content-Type','application/x-www-form-urlencoded'); //cabeceras
    return this._httpClient.get('https://insideapis.sos-mexico.com.mx/api/listaUnidadMedidaProducto',{headers: headers})
    .pipe(catchError(this.handlerError))
  }

  inventUnidadesMedidaServicio():Observable<any>{
    let headers = new HttpHeaders().set('Content-Type','application/x-www-form-urlencoded'); //cabeceras
    return this._httpClient.get('https://insideapis.sos-mexico.com.mx/api/listaUnidadMedidaServicio',{headers: headers})
    .pipe(catchError(this.handlerError))
  }

  inventSATUnidadesMedida():Observable<any>{
    let headers = new HttpHeaders().set('Content-Type','application/x-www-form-urlencoded'); //cabeceras
    return this._httpClient.get('https://insideapis.sos-mexico.com.mx/api/sat_unidades_de_medida',{headers: headers})
    .pipe(catchError(this.handlerError))
  }

  getClassifUmedida():Observable<any>{
    let headers = new HttpHeaders().set('Content-Type','application/x-www-form-urlencoded'); //cabeceras
    return this._httpClient.get(this.url+'listamedidas',{headers: headers})
    .pipe(catchError(this.handlerError))
  }

  inventUnidadesMedidaCatalogo():Observable<any>{
    const link = this.url + 'inventarios_catalogos_unidades_medida_catalogo';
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
    return peticion$;
  }

  inventUnidadesMedidaEnabledCatalogo():Observable<any>{
    const link = this.url + 'inventarios_catalogos_unidades_medida_enabled_catalogo';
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
    return peticion$;
  }

  uniMedCatalogoUpdateGenerales(token_unidad_medida:any,nombre:any,simbolo:any,categoria:any,sat_vinculo:any):Observable<any>{
    let headers = new HttpHeaders().set('Content-Type','application/x-www-form-urlencoded');
    const token = sessionStorage.getItem('inside_session_code');
    let json = JSON.stringify({
      "token_unidad_medida":token_unidad_medida,
      "user_token":token,
      "nombre":nombre,
      "simbolo":simbolo,
      "categoria":categoria,
      "sat_vinculo":sat_vinculo
    });
    console.log(json);
    let parametros = 'json='+json;
    return this._httpClient.post(this.url+'inventarios_catalogos_unidades_medida_generales_update',parametros, {headers: headers}).pipe(
      tap((res:any) => {
        console.log(res);
        if (res && res.status === 'success') {
          const cacheKey = this.url + 'inventarios_catalogos_unidades_medida_catalogo' + '|' + token;
          this.cache.delete(cacheKey);
          console.log('[CACHE] Eliminado después de registrar unidad');
        }
      }),
      catchError(this.handlerError)
    );
  }

  unidadesMedidaHabilitar(token_unidad_medida:any):Observable<any>{
    let headers = new HttpHeaders().set('Content-Type','application/x-www-form-urlencoded');
    const token = sessionStorage.getItem('inside_session_code');
    let json = JSON.stringify({"user_token":token,"token_unidad_medida":token_unidad_medida});
    console.log(json);
    let parametros = 'json='+json;
    return this._httpClient.post(this.url+'inventarios_catalogos_unidades_medida_generales_habilitar',parametros, {headers: headers}).pipe(
      tap((res:any) => {
        console.log(res);
        if (res && res.status === 'success') {
          const cacheKey = this.url + 'inventarios_catalogos_unidades_medida_catalogo' + '|' + token;
          this.cache.delete(cacheKey);
          console.log('[CACHE] Eliminado después de registrar unidad');
        }
      }),
      catchError(this.handlerError)
    );
  }

  unidadesMedidaDeshabilitar(token_unidad_medida:any):Observable<any>{
    let headers = new HttpHeaders().set('Content-Type','application/x-www-form-urlencoded');
    const token = sessionStorage.getItem('inside_session_code');
    let json = JSON.stringify({"user_token":token,"token_unidad_medida":token_unidad_medida});
    console.log(json);
    let parametros = 'json='+json;
    return this._httpClient.post(this.url+'inventarios_catalogos_unidades_medida_generales_deshabilitar',parametros, {headers: headers}).pipe(
      tap((res:any) => {
        console.log(res);
        if (res && res.status === 'success') {
          const cacheKey = this.url + 'inventarios_catalogos_unidades_medida_catalogo' + '|' + token;
          this.cache.delete(cacheKey);
          console.log('[CACHE] Eliminado después de registrar unidad');
        }
      }),
      catchError(this.handlerError)
    );
  }

  unidadesMedidaEliminarPapelera(token_unidad_medida:any):Observable<any>{
    let headers = new HttpHeaders().set('Content-Type','application/x-www-form-urlencoded');
    const token = sessionStorage.getItem('inside_session_code');
    let json = JSON.stringify({"user_token":token,"token_unidad_medida":token_unidad_medida});
    console.log(json);
    let parametros = 'json='+json;
    return this._httpClient.post(this.url+'inventarios_catalogos_unidades_medida_generales_eliminar_papelera',parametros, {headers: headers}).pipe(
      tap((res:any) => {
        console.log(res);
        if (res && res.status === 'success') {
          const cacheKey = this.url + 'inventarios_catalogos_unidades_medida_catalogo' + '|' + token;
          this.cache.delete(cacheKey);
          console.log('[CACHE] Eliminado después de registrar unidad');
        }
      }),
      catchError(this.handlerError)
    );
  }

  inventUnidadesMedidaEliminadasCatalogo():Observable<any>{
    const link = this.url + 'inventarios_catalogos_unidades_medida_eliminadas_catalogo';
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
    return peticion$;
  }

  unidadesMedidaRestaurar(token_unidad_medida:any):Observable<any>{
    let headers = new HttpHeaders().set('Content-Type','application/x-www-form-urlencoded');
    const token = sessionStorage.getItem('inside_session_code');
    let json = JSON.stringify({"user_token":token,"token_unidad_medida":token_unidad_medida});
    console.log(json);
    let parametros = 'json='+json;
    return this._httpClient.post(this.url+'inventarios_catalogos_unidades_medida_generales_restaurar',parametros, {headers: headers}).pipe(
      tap((res:any) => {
        console.log(res);
        if (res && res.status === 'success') {
          const cacheKey = this.url + 'inventarios_catalogos_unidades_medida_catalogo' + '|' + token;
          this.cache.delete(cacheKey);
          console.log('[CACHE] Eliminado después de registrar unidad');
        }
      }),
      catchError(this.handlerError)
    );
  }

  unidadesMedidaEliminacionPermanente(token_unidad_medida:any):Observable<any>{
    let headers = new HttpHeaders().set('Content-Type','application/x-www-form-urlencoded');
    const token = sessionStorage.getItem('inside_session_code');
    let json = JSON.stringify({"user_token":token,"token_unidad_medida":token_unidad_medida});
    console.log(json);
    let parametros = 'json='+json;
    return this._httpClient.post(this.url+'inventarios_catalogos_unidades_medida_generales_eliminacion_permanente',parametros, {headers: headers}).pipe(
      tap((res:any) => {
        console.log(res);
        if (res && res.status === 'success') {
          const cacheKey = this.url + 'inventarios_catalogos_unidades_medida_catalogo' + '|' + token;
          this.cache.delete(cacheKey);
          console.log('[CACHE] Eliminado después de registrar unidad');
        }
      }),
      catchError(this.handlerError)
    );
  }

  serviciosMedidasPost(clave:any):Observable<any>{
    let headers = new HttpHeaders().set('Content-Type','application/x-www-form-urlencoded'); //cabeceras
    let json = JSON.stringify({"clave":clave});
    console.log(json);
    let parametros = 'json='+json;
    return this._httpClient.post(this.url+'postmedidasatservicios',parametros, {headers: headers}).pipe(
      catchError(this.handlerError)
    ); // enviar las peticiones ajax
  }

  uniMedCatalogoRegistrar(nombre:any,simbolo:any,categoria:any,sat_vinculo:any):Observable<any>{
    let headers = new HttpHeaders().set('Content-Type','application/x-www-form-urlencoded');
    const token = sessionStorage.getItem('inside_session_code');
    let json = JSON.stringify({
      "user_token":token,
      "nombre":nombre,
      "simbolo":simbolo,
      "categoria":categoria,
      "sat_vinculo":sat_vinculo
    });
    console.log(json);
    let parametros = 'json='+json;
    return this._httpClient.post(this.url+'inventarios_catalogos_unidades_medida_registrar',parametros, {headers: headers}).pipe(
      tap((res:any) => {
        console.log(res);
        if (res && res.status === 'success') {
          const cacheKey = this.url + 'inventarios_catalogos_unidades_medida_catalogo' + '|' + token;
          this.cache.delete(cacheKey);
          console.log('[CACHE] Eliminado después de registrar unidad');
        }
      }),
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
