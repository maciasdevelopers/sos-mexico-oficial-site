import { Injectable } from '@angular/core';
import { HttpClient, HttpHeaders } from '@angular/common/http';
import { Observable,throwError } from 'rxjs';
import { catchError } from 'rxjs/operators';
import { global } from '../shared/configuracion/global_ssic'; 
import { ContCuentaContableCatalogo } from '../../modelos/cuenta-unificada.model';

@Injectable({
  providedIn: 'root'
})
export class CuentasContablesService {
  public url: string;
  httpOptions = {
    Headers: new HttpHeaders({
      'Content-Type': 'application/json'
    })
  }

  constructor(private _httpClient: HttpClient) {
    this.url = global.urlApi;
  }

  catalogoCuentaNivelUno():Observable<any>{
    return this._httpClient.post(this.url+'contabilidad_catalogos_cuentas_contables_nivel_uno',null)
    .pipe(catchError(this.handlerError)); // enviar las peticiones ajax
  }

  catalogoCuentaNivelDos(uuid_nivel_uno:any):Observable<any>{
    let data = {"uuid_nivel_uno":uuid_nivel_uno};
    return this._httpClient.post(this.url+'contabilidad_catalogos_cuentas_contables_nivel_dos',data)
    .pipe(catchError(this.handlerError)); // enviar las peticiones ajax
  }

  catalogoCuentaContable():Observable<any>{
    return this._httpClient.post(this.url+'contabilidad_catalogos_cuenta_contable_lista',null)
    .pipe(catchError(this.handlerError)); // enviar las peticiones ajax
  }

  crearCuentaContableProv(token_proveedor:any):Observable<any>{
    let data = {"token_proveedor":token_proveedor};
    return this._httpClient.post(this.url+'egresos_catalogos_registracuentacontableproveedor',data)
    .pipe(catchError(this.handlerError)); // enviar las peticiones ajax
  }

  registrarCuentaContable(cuenta:ContCuentaContableCatalogo):Observable<any>{
    //console.log(cuenta)
    let data = {
      //"nombre":nombre,
      //"uuid_nivel_uno":niveluno_uuid,
      //"uuid_nivel_dos":niveldos_uuid,
      //"numero":numero,
      //"tipo":tipo,
      //"naturaleza":naturaleza,
      //"catalogo_aplicado_tipo":catalogo_aplicado_tipo,
      //"catalogo_aplicado_token":catalogo_aplicado_token,
      //"observaciones":observaciones

      "nivel_uno_token":cuenta.nivel_uno_token,
      "nivel_dos_token":cuenta.nivel_dos_token,
      "cuenta_clave":cuenta.cuenta_clave,
      "consecutivo_auxiliar":cuenta.consecutivo_auxiliar,
      "nombre_cuenta":cuenta.nombre_cuenta,
      "obj_nivel":cuenta.obj_nivel,
      "obj_tipo_cuenta":cuenta.obj_tipo_cuenta,
      "obj_naturaleza":cuenta.obj_naturaleza,
      "obj_codigo_sat":cuenta.obj_codigo_sat,
      "obj_es_afectable":cuenta.obj_es_afectable,
      "obj_aplica_diot":cuenta.obj_aplica_diot,
      "obj_aplica_revaluacion":cuenta.obj_aplica_revaluacion,
      "s_solicitud_contexto":cuenta.s_solicitud_contexto,
      "asses_estado_validacion":cuenta.asses_estado_validacion,
      "plan_accion":cuenta.plan_accion,
      "evaluado_por":cuenta.evaluado_por,
      "nombre_completo":cuenta.nombre_completo,
      //created_at
      //updated_at
    };
    //console.log(data);

    return this._httpClient.post(this.url+'contabilidad_catalogos_cuenta_contable_registra',data)
    .pipe(catchError(this.handlerError)); // enviar las peticiones ajax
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
