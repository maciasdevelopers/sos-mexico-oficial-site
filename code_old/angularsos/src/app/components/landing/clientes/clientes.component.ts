import { Component, OnInit, ElementRef, Renderer2, ViewChild } from '@angular/core';
import { Usuarios } from '../../../modelos/usuarios'; 
import { ServClientesService } from './serv-clientes.service';

@Component({
  selector: 'app-clientesLanding',
  templateUrl: './clientes.component.html',
  styleUrls: ['./clientes.component.css'],
  providers:[ServClientesService]
})
export class ClientesComponent implements OnInit {
  public usuario: Usuarios;
  public status: string;
  public token: any;
  public identificaUser: any;
  constructor(private renderer:Renderer2,private _userService:ServClientesService) { 
    this.usuario = new Usuarios(1,'','','','','','','',1,1,'','');
    this.status = '';
  }
  ngOnInit(): void {
  }

  alertVlid(){
    alert("hola");
  }

  alertAdios(){
    alert("adios");
  }

  onLogin(form: { reset: () => void; }): void{
    //console.log(this.usuario);
    this._userService.loginCliente(this.usuario,null).subscribe(//funciones de callback
      response => {
        //console.log(response);
        if (response.status != 'error') {
          this.status = 'success';
          this.token = response;
          this._userService.loginCliente(this.usuario,true).subscribe(//funciones de callback
            response => {
              this.identificaUser = response;
              console.log(this.token);
              console.log(this.identificaUser);
              //persistir datos del usuario
              localStorage.setItem('tokenUsuario',this.token);
              localStorage.setItem('identificaUsuario', JSON.stringify(this.identificaUser));//objeto json
            },
            error => {
              console.log(<any>error);
              this.status = 'error';
            } 
          );
        } else {
          this.status = 'error';
        }
        //form.reset();
      },
      error => {
        console.log(<any>error);
        this.status = 'error';
      } 
    );
  }

  onRegistro(form: { reset: () => void; }): void{
    this._userService.registroCliente(this.usuario).subscribe(//funciones de callback
      response => {
        console.log(response);
        form.reset();
      },
      error => {
        console.log(<any>error);
      } 
    );
  }

}

