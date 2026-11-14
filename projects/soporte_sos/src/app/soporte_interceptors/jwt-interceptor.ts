import { Injectable } from '@angular/core';
import {
  HttpRequest,
  HttpHandler,
  HttpEvent,
  HttpInterceptor
} from '@angular/common/http';
import { Observable, finalize } from 'rxjs';
import { takeUntil } from 'rxjs/operators';
import { HttpCancelationService } from '../soporte_services/http-cancelation-service';

@Injectable()
export class JwtInterceptor implements HttpInterceptor {
  constructor(private httpCancel: HttpCancelationService) { }
  intercept(request: HttpRequest<unknown>, next: HttpHandler): Observable<HttpEvent<unknown>> {
    //console.log(request.url);
    return next.handle(request).pipe(takeUntil(this.httpCancel.onCancelPendingRequests()));
  }
}