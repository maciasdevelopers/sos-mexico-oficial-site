import { Injectable } from '@angular/core';
import { HttpInterceptor, HttpRequest, HttpHandler, HttpEvent, HttpErrorResponse, HttpResponse } from '@angular/common/http';
import { catchError, Observable, throwError, tap } from 'rxjs';
import { MessageService } from 'primeng/api';
import Swal from 'sweetalert2';

@Injectable()
export class AutenticadorInterceptor implements HttpInterceptor {
  constructor(private primeAlerts: MessageService) {}

  intercept(req: HttpRequest<any>, next: HttpHandler): Observable<HttpEvent<any>> {
    // 1. Excepción para endpoints públicos específicos
    if (req.url === 'https://insideapis.sos-mexico.com.mx/api/listaUsoCFDI') {
      return next.handle(req);
    }

    // 2. Construcción de cabeceras de autenticación
    let headers = req.headers;
    const token = sessionStorage.getItem('inside_session_code');
    const moriahKey = sessionStorage.getItem('moriah_key');

    if (token) {
      headers = headers.set('Authorization', `Bearer ${token}`);
    }

    if (moriahKey) {
      headers = headers.set('X-Moriah-Key', moriahKey);
    }

    // Clonamos la petición con los headers actualizados y credentials activas
    const request = req.clone({
      headers,
      withCredentials: true
    });

    return next.handle(request).pipe(
      // 3. Capturar headers de actualización/refresco provenientes del servidor
      tap((event: HttpEvent<any>) => {
        if (event instanceof HttpResponse) {
          const refreshedMoriah = event.headers.get('X-Refreshed-Moriah');
          const refreshedToken = event.headers.get('X-Refreshed-Token');

          if (refreshedMoriah) {
            //console.log('Token de contexto de empresa refrescado automáticamente');
            sessionStorage.setItem('moriah_key', refreshedMoriah);
            localStorage.setItem('moriah_key', refreshedMoriah);
          }

          if (refreshedToken) {
            //console.log('Token de usuario refrescado automáticamente');
            sessionStorage.setItem('inside_session_code', refreshedToken);
            localStorage.setItem('user_code', refreshedToken);
          }
        }
      }),

      // 4. Captura y gestión global de errores HTTP
      catchError((error: HttpErrorResponse) => {
        const esRutaPublicaAuth =
          req.url.includes('usuario_login_main') ||
          req.url.includes('verif_codigopass_ssic') ||
          req.url.includes('save_codigopass_ssic') ||
          req.url.includes('reset_passwpord_ssic') ||
          req.url.includes('usuario_recupera_user_empresa') ||
          req.url.includes('/session/context');

        let mensajeCuerpo = 'Ocurrió un error inesperado';

        // Manejo de error 401 (No autorizado / Sesión expirada)
        if (error.status === 401) {
          //console.log('Error de sesión en: ' + req.url);

          // Si falla una ruta pública de login/recuperación, se propaga el error sin alert global
          if (esRutaPublicaAuth) {
            return throwError(() => error);
          }

          mensajeCuerpo = error.error?.message || error.error?.error || 'Su sesión ha expirado o es inválida. Inicie sesión nuevamente.';

          Swal.fire({
            title: 'Sesión Expirada',
            text: mensajeCuerpo,
            icon: 'warning',
            confirmButtonColor: '#388E3C',
            confirmButtonText: 'Aceptar'
          }).then(() => {
            window.location.href = '/';
          });

          return throwError(() => error);
        }

        // Otros estados HTTP
        if (error.status === 403) {
          mensajeCuerpo = 'No tiene permisos para realizar esta acción.';
        } else if (error.status === 500) {
          mensajeCuerpo = 'Error en el servidor de SOS-México. Intente más tarde.';
        } else if (error.status === 0) {
          mensajeCuerpo = 'No hay conexión con el servidor. Revise su conexión a internet.';
        } else if (error.error?.message) {
          mensajeCuerpo = error.error.message;
        }

        //console.log('Error: ' + mensajeCuerpo);
        this.primeAlerts.add({ severity: 'error', summary: 'Atención', detail: mensajeCuerpo });

        return throwError(() => error);
      })
    );
  }
}