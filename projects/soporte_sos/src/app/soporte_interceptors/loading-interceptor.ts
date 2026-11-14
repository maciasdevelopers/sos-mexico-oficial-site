import { Injectable } from '@angular/core';
import { HttpEvent, HttpHandler, HttpInterceptor, HttpRequest } from '@angular/common/http';
import { finalize, Observable } from 'rxjs';
import { takeUntil } from 'rxjs/operators';
import { HttpCancelationService } from '../soporte_services/http-cancelation-service';
import { LoaderService } from '../soporte_services/loader-service';

@Injectable()

export class LoadingInterceptor implements HttpInterceptor {
  constructor(
    private readonly loaderServ:LoaderService,
    private readonly HttpCancel:HttpCancelationService,
  ) {
  }

  intercept(request: HttpRequest<unknown>, next: HttpHandler): Observable<HttpEvent<unknown>> {
    if (localStorage.length == 0) {
      //console.log(request.url);
      return next.handle(request).pipe(takeUntil(this.HttpCancel.onCancelPendingRequests()));
    } else {
      if (
        request.url != "https://support.sos-mexico.com.mx/api/permisos_acceso_menu" &&
        request.url != "https://api.openai.com/v1/chat/completions") {
        this.loaderServ.mostrar();
        return next.handle(request).pipe(
          finalize(() => this.loaderServ.desaparecer())
        );
      } else {
        return next.handle(request);
      }
    }
  }
};
