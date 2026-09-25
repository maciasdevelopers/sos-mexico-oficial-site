import { Inject, Injectable, PLATFORM_ID } from '@angular/core';
import { HttpClient, HttpHeaders } from '@angular/common/http';
//import { InterfServicios } from '../../interfaces/intef-servicios';
import { isPlatformBrowser } from '@angular/common';

@Injectable({
  providedIn: 'root'
})
export class ConfigJSService {
  public user:any;
  httpOptions = {
    Headers: new HttpHeaders({
      'Content-Type': 'application/json'
    })
  }

  constructor(
    private _httpClient: HttpClient,
    @Inject(PLATFORM_ID) private platformId: Object
  ) { 
    //this.user = sessionStorage.getItem('inside_session_code');
    this.user = isPlatformBrowser(this.platformId) ? sessionStorage.getItem('inside_session_code') : null;
  }

  cargaJSDocs(archivos:string[]){
    for (let cssArch of archivos) {
      let jsscript = document.createElement("script"); 
      jsscript.src = "./assets/js/"+cssArch+".js";
      let head = document.getElementById("bodyIndex");
      head?.appendChild(jsscript);
    }
  }
}
