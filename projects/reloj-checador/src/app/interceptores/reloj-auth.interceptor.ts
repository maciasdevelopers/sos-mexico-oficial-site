import { Injectable } from '@angular/core';
import {
  HttpEvent,
  HttpHandler,
  HttpInterceptor,
  HttpRequest,
  HttpResponse
} from '@angular/common/http';
import { HttpContextToken } from '@angular/common/http';
import { Observable, tap } from 'rxjs';
import { RelojApiConfigService } from '../servicios/reloj-api-config.service';

export const RELOJ_SKIP_AUTH = new HttpContextToken<boolean>(() => false);

@Injectable()
export class RelojAuthInterceptor implements HttpInterceptor {
  constructor(private readonly apiConfig: RelojApiConfigService) {}

  intercept(request: HttpRequest<unknown>, next: HttpHandler): Observable<HttpEvent<unknown>> {
    if (!request.url.startsWith(this.apiConfig.apiUrl)) {
      return next.handle(request);
    }

    const skipAuth = request.context.get(RELOJ_SKIP_AUTH);
    const employeeRequest = request.url.startsWith(
      `${this.apiConfig.apiUrl}vhum_reloj_checador_trabajador/`
    );
    const token = employeeRequest
      ? sessionStorage.getItem('reloj_employee_session_code')
      : sessionStorage.getItem('reloj_inside_session_code');
    const companyToken = employeeRequest
      ? null
      : sessionStorage.getItem('reloj_moriah_key');
    const headers: Record<string, string> = {};
    if (!skipAuth && !employeeRequest) {
      headers['X-SOS-Client-App'] = 'reloj-checador';
    }
    let authenticated = request.clone({
      withCredentials: !skipAuth,
      setHeaders: headers
    });

    if (!skipAuth && token) {
      authenticated = authenticated.clone({
        setHeaders: { Authorization: `Bearer ${token}` }
      });
    }
    if (!skipAuth && companyToken) {
      authenticated = authenticated.clone({
        setHeaders: { 'X-Moriah-Key': companyToken }
      });
    }

    return next.handle(authenticated).pipe(
      tap(event => {
        if (!(event instanceof HttpResponse)) {
          return;
        }
        const refreshedToken = event.headers.get('X-Refreshed-Token');
        const refreshedCompany = event.headers.get('X-Refreshed-Moriah');
        if (refreshedToken) {
          sessionStorage.setItem('reloj_inside_session_code', refreshedToken);
        }
        if (refreshedCompany) {
          sessionStorage.setItem('reloj_moriah_key', refreshedCompany);
        }
      })
    );
  }
}
