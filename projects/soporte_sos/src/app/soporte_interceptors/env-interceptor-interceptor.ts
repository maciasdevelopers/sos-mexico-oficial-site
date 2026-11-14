import { Injectable } from '@angular/core';
import { HttpInterceptor, HttpRequest, HttpHandler, HttpEvent } from '@angular/common/http';
import { Observable } from 'rxjs';

@Injectable()
export class EnvInterceptor implements HttpInterceptor {
  intercept(req: HttpRequest<any>, next: HttpHandler): Observable<HttpEvent<any>> {
    
    // 1. Detectar si el frontend se ejecuta en localhost
    const isLocalhost = window.location.hostname === 'localhost' || window.location.hostname === '127.0.0.1';
    
    // 2. Si hay algo guardado en localStorage se respeta; si no, en localhost será 'testing' y en el hosting será 'production'
    const defaultEnv = isLocalhost ? 'testing' : 'production';
    const currentEnv = localStorage.getItem('app_env') || defaultEnv;

    const modifiedReq = req.clone({
      headers: req.headers.set('X-App-Env', currentEnv)
    });

    return next.handle(modifiedReq);
  }
}