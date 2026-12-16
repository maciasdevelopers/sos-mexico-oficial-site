import { Inject, Injectable, PLATFORM_ID } from '@angular/core';
import { HttpClient, HttpHeaders } from '@angular/common/http';
import { Observable,throwError } from 'rxjs';
import { catchError } from 'rxjs/operators';
import { global } from '../../../shared/configuracion/global_ssic';
import { TranslateService } from '@ngx-translate/core';
import { Router } from '@angular/router';
import { SessionContextService } from '../../../shared/security/session-context';

@Injectable({
  providedIn: 'root'
})
export class ModulosUserService {
  public url: string;

  constructor(
    private httpcliente: HttpClient,
    private translate:TranslateService,
    private routerr:Router,
    private sessionContext: SessionContextService,
    @Inject(PLATFORM_ID) private platformId: Object) {
    this.url = global.urlApi;
  }

  user_aprobar_permiso(usuario_empresa:string,usuario_user:string,soli_permiso_token:string,modulo:string,permiso:string): Observable<any>{
    let data = {"usuario_empresa":usuario_empresa,"usuario_user":usuario_user,"soli_permiso_token":soli_permiso_token,"modulo":modulo,"permiso":permiso};
    //console.log(data);
    return this.httpcliente.post(this.url+'user_soli_permiso_aprobar',data)
    .pipe(catchError(this.handlerError));
  }

  user_acceso_modulo_ssic(usuario_empresa:any,usuario_user:any,acceso:any): Observable<any>{
    let data = {"usuario_empresa":usuario_empresa,"usuario_user":usuario_user,"acceso":acceso};
    //console.log(data);
    return this.httpcliente.post(this.url+'user_acceso_modulo_ssic',data)
    .pipe(catchError(this.handlerError));
  }

  //descarga de xml
  user_modulo_descarga_xml_acceso(usuario_empresa:any,usuario_user:any,acceso:any): Observable<any>{
    let data = {"usuario_empresa":usuario_empresa,"usuario_user":usuario_user,"acceso":acceso};
    return this.httpcliente.post(this.url+'user_modulo_descarga_xml_acceso',data)
    .pipe(catchError(this.handlerError));
  }

  user_modulo_descarga_xml_crear(usuario_empresa:any,usuario_user:any,perm_crear:any): Observable<any>{
    let data = {"usuario_empresa":usuario_empresa,"usuario_user":usuario_user,"perm_crear":perm_crear};
    return this.httpcliente.post(this.url+'user_modulo_descarga_xml_crear',data)
    .pipe(catchError(this.handlerError));
  }

  user_modulo_descarga_xml_editar(usuario_empresa:any,usuario_user:any,perm_editar:any): Observable<any>{
    let data = {"usuario_empresa":usuario_empresa,"usuario_user":usuario_user,"perm_editar":perm_editar};
    return this.httpcliente.post(this.url+'user_modulo_descarga_xml_editar',data)
    .pipe(catchError(this.handlerError));
  }

  user_modulo_descarga_xml_consultar(usuario_empresa:any,usuario_user:any,perm_consulta:any): Observable<any>{
    let data = {"usuario_empresa":usuario_empresa,"usuario_user":usuario_user,"perm_consulta":perm_consulta};
    return this.httpcliente.post(this.url+'user_modulo_descarga_xml_consultar',data)
    .pipe(catchError(this.handlerError));
  }

  user_modulo_descarga_xml_cancelar(usuario_empresa:any,usuario_user:any,perm_cancelar:any): Observable<any>{
    let data = {"usuario_empresa":usuario_empresa,"usuario_user":usuario_user,"perm_cancelar":perm_cancelar};
    return this.httpcliente.post(this.url+'user_modulo_descarga_xml_cancelar',data).pipe(catchError(this.handlerError));
  }

  user_modulo_descarga_xml_eliminar(usuario_empresa:any,usuario_user:any,perm_eliminar:any): Observable<any>{
    let data = {"usuario_empresa":usuario_empresa,"usuario_user":usuario_user,"perm_eliminar":perm_eliminar};
    return this.httpcliente.post(this.url+'user_modulo_descarga_xml_eliminar',data)
    .pipe(catchError(this.handlerError));
  }

  user_modulo_descarga_xml_ver_docs(usuario_empresa:any,usuario_user:any,perm_ver_docs:any): Observable<any>{
    let data = {"usuario_empresa":usuario_empresa,"usuario_user":usuario_user,"perm_ver_docs":perm_ver_docs};
    return this.httpcliente.post(this.url+'user_modulo_descarga_xml_ver_docs',data)
    .pipe(catchError(this.handlerError));
  }

  //logistica
  user_modulo_logistica_acceso(usuario_empresa:any,usuario_user:any,acceso:any): Observable<any>{
    let data = {"usuario_empresa":usuario_empresa,"usuario_user":usuario_user,"acceso":acceso};
    return this.httpcliente.post(this.url+'user_acceso_modulo_logistica',data)
    .pipe(catchError(this.handlerError));
  }

  user_modulo_logistica_crear(usuario_empresa:any,usuario_user:any,perm_crear:any): Observable<any>{
    let data = {"usuario_empresa":usuario_empresa,"usuario_user":usuario_user,"perm_crear":perm_crear};
    return this.httpcliente.post(this.url+'user_modulo_logistica_crear',data)
    .pipe(catchError(this.handlerError));
  }

  user_modulo_logistica_editar(usuario_empresa:any,usuario_user:any,perm_editar:any): Observable<any>{
    let data = {"usuario_empresa":usuario_empresa,"usuario_user":usuario_user,"perm_editar":perm_editar};
    return this.httpcliente.post(this.url+'user_modulo_logistica_editar',data)
    .pipe(catchError(this.handlerError));
  }

  user_modulo_logistica_consultar(usuario_empresa:any,usuario_user:any,perm_consulta:any): Observable<any>{
    let data = {"usuario_empresa":usuario_empresa,"usuario_user":usuario_user,"perm_consulta":perm_consulta};
    return this.httpcliente.post(this.url+'user_modulo_logistica_consultar',data)
    .pipe(catchError(this.handlerError));
  }

  user_modulo_logistica_cancelar(usuario_empresa:any,usuario_user:any,perm_cancelar:any): Observable<any>{
    let data = {"usuario_empresa":usuario_empresa,"usuario_user":usuario_user,"perm_cancelar":perm_cancelar};
    return this.httpcliente.post(this.url+'user_modulo_logistica_cancelar',data).pipe(catchError(this.handlerError));
  }

  user_modulo_logistica_eliminar(usuario_empresa:any,usuario_user:any,perm_eliminar:any): Observable<any>{
    let data = {"usuario_empresa":usuario_empresa,"usuario_user":usuario_user,"perm_eliminar":perm_eliminar};
    return this.httpcliente.post(this.url+'user_modulo_logistica_eliminar',data)
    .pipe(catchError(this.handlerError));
  }

  user_modulo_logistica_ver_docs(usuario_empresa:any,usuario_user:any,perm_ver_docs:any): Observable<any>{
    let data = {"usuario_empresa":usuario_empresa,"usuario_user":usuario_user,"perm_ver_docs":perm_ver_docs};
    return this.httpcliente.post(this.url+'user_modulo_logistica_ver_docs',data)
    .pipe(catchError(this.handlerError));
  }

  //cotizaciones
  user_modulo_cotizaciones_acceso(usuario_empresa:any,usuario_user:any,acceso:any): Observable<any>{
    let data = {"usuario_empresa":usuario_empresa,"usuario_user":usuario_user,"acceso":acceso};
    return this.httpcliente.post(this.url+'user_acceso_modulo_cotizaciones',data)
    .pipe(catchError(this.handlerError));
  }

  user_modulo_cotizaciones_crear(usuario_empresa:any,usuario_user:any,perm_crear:any): Observable<any>{
    let data = {"usuario_empresa":usuario_empresa,"usuario_user":usuario_user,"perm_crear":perm_crear};
    return this.httpcliente.post(this.url+'user_modulo_cotizaciones_crear',data)
    .pipe(catchError(this.handlerError));
  }

  user_modulo_cotizaciones_editar(usuario_empresa:any,usuario_user:any,perm_editar:any): Observable<any>{
    let data = {"usuario_empresa":usuario_empresa,"usuario_user":usuario_user,"perm_editar":perm_editar};
    return this.httpcliente.post(this.url+'user_modulo_cotizaciones_editar',data)
    .pipe(catchError(this.handlerError));
  }

  user_modulo_cotizaciones_consultar(usuario_empresa:any,usuario_user:any,perm_consulta:any): Observable<any>{
    let data = {"usuario_empresa":usuario_empresa,"usuario_user":usuario_user,"perm_consulta":perm_consulta};
    return this.httpcliente.post(this.url+'user_modulo_cotizaciones_consultar',data)
    .pipe(catchError(this.handlerError));
  }

  user_modulo_cotizaciones_cancelar(usuario_empresa:any,usuario_user:any,perm_cancelar:any): Observable<any>{
    let data = {"usuario_empresa":usuario_empresa,"usuario_user":usuario_user,"perm_cancelar":perm_cancelar};
    return this.httpcliente.post(this.url+'user_modulo_cotizaciones_cancelar',data).pipe(catchError(this.handlerError));
  }

  user_modulo_cotizaciones_eliminar(usuario_empresa:any,usuario_user:any,perm_eliminar:any): Observable<any>{
    let data = {"usuario_empresa":usuario_empresa,"usuario_user":usuario_user,"perm_eliminar":perm_eliminar};
    return this.httpcliente.post(this.url+'user_modulo_cotizaciones_eliminar',data)
    .pipe(catchError(this.handlerError));
  }

  user_modulo_cotizaciones_ver_docs(usuario_empresa:any,usuario_user:any,perm_ver_docs:any): Observable<any>{
    let data = {"usuario_empresa":usuario_empresa,"usuario_user":usuario_user,"perm_ver_docs":perm_ver_docs};
    return this.httpcliente.post(this.url+'user_modulo_cotizaciones_ver_docs',data)
    .pipe(catchError(this.handlerError));
  }

  //proyectos
  user_modulo_proyectos_acceso(usuario_empresa:any,usuario_user:any,acceso:any): Observable<any>{
    let data = {"usuario_empresa":usuario_empresa,"usuario_user":usuario_user,"acceso":acceso};
    return this.httpcliente.post(this.url+'user_modulo_proyectos_acceso',data)
    .pipe(catchError(this.handlerError));
  }

  user_modulo_proyectos_crear(usuario_empresa:any,usuario_user:any,perm_crear:any): Observable<any>{
    let data = {"usuario_empresa":usuario_empresa,"usuario_user":usuario_user,"perm_crear":perm_crear};
    return this.httpcliente.post(this.url+'user_modulo_proyectos_crear',data)
    .pipe(catchError(this.handlerError));
  }

  user_modulo_proyectos_editar(usuario_empresa:any,usuario_user:any,perm_editar:any): Observable<any>{
    let data = {"usuario_empresa":usuario_empresa,"usuario_user":usuario_user,"perm_editar":perm_editar};
    return this.httpcliente.post(this.url+'user_modulo_proyectos_editar',data)
    .pipe(catchError(this.handlerError));
  }

  user_modulo_proyectos_consultar(usuario_empresa:any,usuario_user:any,perm_consulta:any): Observable<any>{
    let data = {"usuario_empresa":usuario_empresa,"usuario_user":usuario_user,"perm_consulta":perm_consulta};
    return this.httpcliente.post(this.url+'user_modulo_proyectos_consultar',data)
    .pipe(catchError(this.handlerError));
  }

  user_modulo_proyectos_cancelar(usuario_empresa:any,usuario_user:any,perm_cancelar:any): Observable<any>{
    let data = {"usuario_empresa":usuario_empresa,"usuario_user":usuario_user,"perm_cancelar":perm_cancelar};
    return this.httpcliente.post(this.url+'user_modulo_proyectos_cancelar',data).pipe(catchError(this.handlerError));
  }

  user_modulo_proyectos_eliminar(usuario_empresa:any,usuario_user:any,perm_eliminar:any): Observable<any>{
    let data = {"usuario_empresa":usuario_empresa,"usuario_user":usuario_user,"perm_eliminar":perm_eliminar};
    return this.httpcliente.post(this.url+'user_modulo_proyectos_eliminar',data)
    .pipe(catchError(this.handlerError));
  }

  user_modulo_proyectos_ver_docs(usuario_empresa:any,usuario_user:any,perm_ver_docs:any): Observable<any>{
    let data = {"usuario_empresa":usuario_empresa,"usuario_user":usuario_user,"perm_ver_docs":perm_ver_docs};
    return this.httpcliente.post(this.url+'user_modulo_proyectos_ver_docs',data)
    .pipe(catchError(this.handlerError));
  }

  //asociados
  user_modulo_terceros_associates_acceso(usuario_empresa:any,usuario_user:any,acceso:any): Observable<any>{
    let data = {"usuario_empresa":usuario_empresa,"usuario_user":usuario_user,"acceso":acceso};
    return this.httpcliente.post(this.url+'user_modulo_terceros_associates_acceso',data)
    .pipe(catchError(this.handlerError));
  }

  user_modulo_terceros_associates_crear(usuario_empresa:any,usuario_user:any,perm_crear:any): Observable<any>{
    let data = {"usuario_empresa":usuario_empresa,"usuario_user":usuario_user,"perm_crear":perm_crear};
    return this.httpcliente.post(this.url+'user_modulo_terceros_associates_crear',data)
    .pipe(catchError(this.handlerError));
  }

  user_modulo_terceros_associates_editar(usuario_empresa:any,usuario_user:any,perm_editar:any): Observable<any>{
    let data = {"usuario_empresa":usuario_empresa,"usuario_user":usuario_user,"perm_editar":perm_editar};
    return this.httpcliente.post(this.url+'user_modulo_terceros_associates_editar',data)
    .pipe(catchError(this.handlerError));
  }

  user_modulo_terceros_associates_consultar(usuario_empresa:any,usuario_user:any,perm_consulta:any): Observable<any>{
    let data = {"usuario_empresa":usuario_empresa,"usuario_user":usuario_user,"perm_consulta":perm_consulta};
    return this.httpcliente.post(this.url+'user_modulo_terceros_associates_consultar',data)
    .pipe(catchError(this.handlerError));
  }

  user_modulo_terceros_associates_cancelar(usuario_empresa:any,usuario_user:any,perm_cancelar:any): Observable<any>{
    let data = {"usuario_empresa":usuario_empresa,"usuario_user":usuario_user,"perm_cancelar":perm_cancelar};
    return this.httpcliente.post(this.url+'user_modulo_terceros_associates_cancelar',data).pipe(catchError(this.handlerError));
  }

  user_modulo_terceros_associates_eliminar(usuario_empresa:any,usuario_user:any,perm_eliminar:any): Observable<any>{
    let data = {"usuario_empresa":usuario_empresa,"usuario_user":usuario_user,"perm_eliminar":perm_eliminar};
    return this.httpcliente.post(this.url+'user_modulo_terceros_associates_eliminar',data)
    .pipe(catchError(this.handlerError));
  }

  user_modulo_terceros_associates_ver_docs(usuario_empresa:any,usuario_user:any,perm_ver_docs:any): Observable<any>{
    let data = {"usuario_empresa":usuario_empresa,"usuario_user":usuario_user,"perm_ver_docs":perm_ver_docs};
    return this.httpcliente.post(this.url+'user_modulo_terceros_associates_ver_docs',data)
    .pipe(catchError(this.handlerError));
  }

  //clientes
  user_modulo_terceros_clientes_acceso(usuario_empresa:any,usuario_user:any,acceso:any): Observable<any>{
    let data = {"usuario_empresa":usuario_empresa,"usuario_user":usuario_user,"acceso":acceso};
    return this.httpcliente.post(this.url+'user_modulo_terceros_clientes_acceso',data)
    .pipe(catchError(this.handlerError));
  }

  user_modulo_terceros_clientes_crear(usuario_empresa:any,usuario_user:any,perm_crear:any): Observable<any>{
    let data = {"usuario_empresa":usuario_empresa,"usuario_user":usuario_user,"perm_crear":perm_crear};
    return this.httpcliente.post(this.url+'user_modulo_terceros_clientes_crear',data)
    .pipe(catchError(this.handlerError));
  }

  user_modulo_terceros_clientes_editar(usuario_empresa:any,usuario_user:any,perm_editar:any): Observable<any>{
    let data = {"usuario_empresa":usuario_empresa,"usuario_user":usuario_user,"perm_editar":perm_editar};
    return this.httpcliente.post(this.url+'user_modulo_terceros_clientes_editar',data)
    .pipe(catchError(this.handlerError));
  }

  user_modulo_terceros_clientes_consultar(usuario_empresa:any,usuario_user:any,perm_consulta:any): Observable<any>{
    let data = {"usuario_empresa":usuario_empresa,"usuario_user":usuario_user,"perm_consulta":perm_consulta};
    return this.httpcliente.post(this.url+'user_modulo_terceros_clientes_consultar',data)
    .pipe(catchError(this.handlerError));
  }

  user_modulo_terceros_clientes_cancelar(usuario_empresa:any,usuario_user:any,perm_cancelar:any): Observable<any>{
    let data = {"usuario_empresa":usuario_empresa,"usuario_user":usuario_user,"perm_cancelar":perm_cancelar};
    return this.httpcliente.post(this.url+'user_modulo_terceros_clientes_cancelar',data).pipe(catchError(this.handlerError));
  }

  user_modulo_terceros_clientes_eliminar(usuario_empresa:any,usuario_user:any,perm_eliminar:any): Observable<any>{
    let data = {"usuario_empresa":usuario_empresa,"usuario_user":usuario_user,"perm_eliminar":perm_eliminar};
    return this.httpcliente.post(this.url+'user_modulo_terceros_clientes_eliminar',data)
    .pipe(catchError(this.handlerError));
  }

  user_modulo_terceros_clientes_ver_docs(usuario_empresa:any,usuario_user:any,perm_ver_docs:any): Observable<any>{
    let data = {"usuario_empresa":usuario_empresa,"usuario_user":usuario_user,"perm_ver_docs":perm_ver_docs};
    return this.httpcliente.post(this.url+'user_modulo_terceros_clientes_ver_docs',data)
    .pipe(catchError(this.handlerError));
  }

  //proveedores
  user_modulo_terceros_proveedores_acceso(usuario_empresa:any,usuario_user:any,acceso:any): Observable<any>{
    let data = {"usuario_empresa":usuario_empresa,"usuario_user":usuario_user,"acceso":acceso};
    return this.httpcliente.post(this.url+'user_modulo_terceros_proveedores_acceso',data)
    .pipe(catchError(this.handlerError));
  }
  
  user_modulo_terceros_proveedores_crear(usuario_empresa:any,usuario_user:any,perm_crear:any): Observable<any>{
    let data = {"usuario_empresa":usuario_empresa,"usuario_user":usuario_user,"perm_crear":perm_crear};
    return this.httpcliente.post(this.url+'user_modulo_terceros_proveedores_crear',data)
    .pipe(catchError(this.handlerError));
  }

  user_modulo_terceros_proveedores_editar(usuario_empresa:any,usuario_user:any,perm_editar:any): Observable<any>{
    let data = {"usuario_empresa":usuario_empresa,"usuario_user":usuario_user,"perm_editar":perm_editar};
    return this.httpcliente.post(this.url+'user_modulo_terceros_proveedores_editar',data)
    .pipe(catchError(this.handlerError));
  }

  user_modulo_terceros_proveedores_consultar(usuario_empresa:any,usuario_user:any,perm_consulta:any): Observable<any>{
    let data = {"usuario_empresa":usuario_empresa,"usuario_user":usuario_user,"perm_consulta":perm_consulta};
    return this.httpcliente.post(this.url+'user_modulo_terceros_proveedores_consultar',data)
    .pipe(catchError(this.handlerError));
  }

  user_modulo_terceros_proveedores_cancelar(usuario_empresa:any,usuario_user:any,perm_cancelar:any): Observable<any>{
    let data = {"usuario_empresa":usuario_empresa,"usuario_user":usuario_user,"perm_cancelar":perm_cancelar};
    return this.httpcliente.post(this.url+'user_modulo_terceros_proveedores_cancelar',data).pipe(catchError(this.handlerError));
  }

  user_modulo_terceros_proveedores_eliminar(usuario_empresa:any,usuario_user:any,perm_eliminar:any): Observable<any>{
    let data = {"usuario_empresa":usuario_empresa,"usuario_user":usuario_user,"perm_eliminar":perm_eliminar};
    return this.httpcliente.post(this.url+'user_modulo_terceros_proveedores_eliminar',data)
    .pipe(catchError(this.handlerError));
  }

  user_modulo_terceros_proveedores_ver_docs(usuario_empresa:any,usuario_user:any,perm_ver_docs:any): Observable<any>{
    let data = {"usuario_empresa":usuario_empresa,"usuario_user":usuario_user,"perm_ver_docs":perm_ver_docs};
    return this.httpcliente.post(this.url+'user_modulo_terceros_proveedores_ver_docs',data)
    .pipe(catchError(this.handlerError));
  }

  //empleados
  user_modulo_terceros_empleados_acceso(usuario_empresa:any,usuario_user:any,acceso:any): Observable<any>{
    let data = {"usuario_empresa":usuario_empresa,"usuario_user":usuario_user,"acceso":acceso};
    return this.httpcliente.post(this.url+'user_modulo_terceros_empleados_acceso',data)
    .pipe(catchError(this.handlerError));
  }

  user_modulo_terceros_empleados_crear(usuario_empresa:any,usuario_user:any,perm_crear:any): Observable<any>{
    let data = {"usuario_empresa":usuario_empresa,"usuario_user":usuario_user,"perm_crear":perm_crear};
    return this.httpcliente.post(this.url+'user_modulo_terceros_empleados_crear',data)
    .pipe(catchError(this.handlerError));
  }

  user_modulo_terceros_empleados_editar(usuario_empresa:any,usuario_user:any,perm_editar:any): Observable<any>{
    let data = {"usuario_empresa":usuario_empresa,"usuario_user":usuario_user,"perm_editar":perm_editar};
    return this.httpcliente.post(this.url+'user_modulo_terceros_empleados_editar',data)
    .pipe(catchError(this.handlerError));
  }

  user_modulo_terceros_empleados_consultar(usuario_empresa:any,usuario_user:any,perm_consulta:any): Observable<any>{
    let data = {"usuario_empresa":usuario_empresa,"usuario_user":usuario_user,"perm_consulta":perm_consulta};
    return this.httpcliente.post(this.url+'user_modulo_terceros_empleados_consultar',data)
    .pipe(catchError(this.handlerError));
  }

  user_modulo_terceros_empleados_cancelar(usuario_empresa:any,usuario_user:any,perm_cancelar:any): Observable<any>{
    let data = {"usuario_empresa":usuario_empresa,"usuario_user":usuario_user,"perm_cancelar":perm_cancelar};
    return this.httpcliente.post(this.url+'user_modulo_terceros_empleados_cancelar',data).pipe(catchError(this.handlerError));
  }

  user_modulo_terceros_empleados_eliminar(usuario_empresa:any,usuario_user:any,perm_eliminar:any): Observable<any>{
    let data = {"usuario_empresa":usuario_empresa,"usuario_user":usuario_user,"perm_eliminar":perm_eliminar};
    return this.httpcliente.post(this.url+'user_modulo_terceros_empleados_eliminar',data)
    .pipe(catchError(this.handlerError));
  }

  user_modulo_terceros_empleados_ver_docs(usuario_empresa:any,usuario_user:any,perm_ver_docs:any): Observable<any>{
    let data = {"usuario_empresa":usuario_empresa,"usuario_user":usuario_user,"perm_ver_docs":perm_ver_docs};
    return this.httpcliente.post(this.url+'user_modulo_terceros_empleados_ver_docs',data)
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
