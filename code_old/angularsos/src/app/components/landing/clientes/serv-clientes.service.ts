import { Injectable } from '@angular/core';
import { HttpClient, HttpHeaders } from '@angular/common/http';
import { Observable } from 'rxjs';//recoger datos del api
import { Usuarios } from 'src/app/modelos/usuarios';
import { global } from '../../configServices/global';

@Injectable({
  providedIn: 'root'
})
export class ServClientesService {
  public url: string;
  public identif: any;
  public token: any;
  public parsed: any;

  constructor(public _http: HttpClient) { 
    this.url = global.urlApi;
  }

  prueba(){
    return "Hola Mundo";
  }

  loginCliente(usuarioArray: Usuarios, gettoken: boolean | null) :Observable<any>{
    if (gettoken != null) {
      usuarioArray.user_token = 'true';
    } 
    let json = JSON.stringify(usuarioArray);
    //console.log(json);
    let parametros = 'json='+json;
    let headers = new HttpHeaders().set('Content-Type','application/x-www-form-urlencoded'); //cabeceras
    return this._http.post(this.url+'loginClientes',parametros, {headers: headers}); // enviar las peticiones ajax
  }

  registroCliente(usuarioArray: Usuarios) :Observable<any>{
    let json = JSON.stringify(usuarioArray);
    let parametros = 'json='+json;
    let headers = new HttpHeaders().set('Content-Type','application/x-www-form-urlencoded'); //cabeceras
    return this._http.post(this.url+'registro',parametros, {headers: headers}); // enviar las peticiones ajax
  }

  getIdentifUsuario(){
    console.log(localStorage.length);
    this.parsed = localStorage.getItem('identificaUsuario') ; 
    let identify = JSON.parse(this.parsed);
    if (identify && identify != 'undefined') {
      this.identif = identify;
    } else {
      this.identif = null;
    }
    return this.identif;
  }

  getTokenStorage(){
    let token = localStorage.getItem('tokenUsuario');
    if (token && token != 'undefined') {
      this.token = token;
    } else {
      this.token = null;
    } 
    return this.token;
  }

}
