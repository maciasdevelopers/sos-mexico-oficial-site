import { Injectable } from '@angular/core';
import { HttpClient, HttpHeaders, HttpParams } from '@angular/common/http';
import { Observable,throwError } from 'rxjs';
import { catchError } from 'rxjs/operators'; 
import { global } from 'src/app/components/configServices/global';
import { Usuarios } from 'src/app/modelos/usuarios';

@Injectable({
  providedIn: 'root'
})
export class UbicacionServService {
  arraygeoLoc:any = [];
  public url: string;
  public user:any;

  httpOptions:any = {
    Headers: new HttpHeaders({
      'Content-Type': 'application/json'
    })
  }
  constructor(private _httpClient: HttpClient) { 
    this.url = global.urlApi;
    this.user = localStorage.getItem('tokenUsuario');
  }

  geolocalizar():Observable<any>{
    const d= document,
    n = navigator,
    options = {
      enableHighAccuracy:true,
      timeout:500,
      maximumAge:0,
    } 

    const success = (position:any) => {
      this.arraygeoLoc['latude'] = position.coords.latitude;
      this.arraygeoLoc['longude'] = position.coords.longitude;
    }

    const error = (err:any) => {
      console.log("Error "+err.code+":"+err.message);
    }

    n.geolocation.getCurrentPosition(success,error,options);
    return this.arraygeoLoc;
  }
}
