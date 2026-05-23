import { Injectable } from '@angular/core';
import { HttpClient, HttpHeaders } from '@angular/common/http';
import { Observable, throwError } from 'rxjs';
import { catchError } from 'rxjs/operators';
import { InterfClasificacion } from '../../interfaces/interf-clasificacion';
import { global } from '../global_ssic';
import { Usuarios } from '../../modelos/Usuarios';

@Injectable({
  providedIn: 'root'
})
export class LogisticaService {
  public url: string;
  httpOptions = {
    Headers: new HttpHeaders({
      'Content-Type': 'application/json'
    })
  }

  constructor(private _httpClient: HttpClient) {
    this.url = global.urlApi;
  }

  logisticaComprasLista(filtro: any, periodo_inicio: string = '', periodo_fin: string = ''): Observable<any> {
    let data = {"periodo": filtro,"periodo_inicio": periodo_inicio,"periodo_fin": periodo_fin};
    return this._httpClient.post(this.url + 'egresos_logistica_compras_lista', data)
    .pipe(catchError(this.handlerError));
  }

  logisticaCompraDesglosePartidas(token_compras:string): Observable<any> {
    let data = {"token_compras":token_compras};
    return this._httpClient.post(this.url + 'egresos_logistica_compras_desglose_partidas', data)
    .pipe(catchError(this.handlerError));
  }

  handlerError(error: { error: { message: string; }; status: any; message: any; }) {
    let errorMessage = 'Ocurrió un error inesperado. Intente más tarde.';
    if (error.error instanceof ErrorEvent) {
      errorMessage = `Error: ${error.error.message}`;
    } else {
      errorMessage = error.error.message;
    }
    return throwError(errorMessage);
  }
}
