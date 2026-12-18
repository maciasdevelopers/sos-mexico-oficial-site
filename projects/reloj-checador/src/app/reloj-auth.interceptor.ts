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

export const RELOJ_SKIP_AUTH = new HttpContextToken<boolean>(() => false);

@Injectable()
export class RelojAuthInterceptor implements HttpInterceptor {
  intercept(request: HttpRequest<unknown>, next: HttpHandler): Observable<HttpEvent<unknown>> {
    const token = sessionStorage.getItem('reloj_inside_session_code');
    const companyToken = sessionStorage.getItem('reloj_moriah_key');
    const skipAuth = request.context.get(RELOJ_SKIP_AUTH);
    let authenticated = request.clone({ withCredentials: !skipAuth });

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
