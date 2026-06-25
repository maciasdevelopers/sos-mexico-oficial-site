import { Component,OnInit, ElementRef, Renderer2, ViewChild } from '@angular/core';
import { Usuarios } from 'src/app/modelos/usuarios';
import { ServClientesService } from '../../landing/clientes/serv-clientes.service'; 
import { global } from 'src/app/components/configServices/global';
import { ServNavSuperiorService } from '../../configServices/serv-nav-superior.service'; 
import { InterfNavSuperior } from '../../interfaces/interf-nav-superior';
import { MatIzeServiceService } from '../../configServices/mat-ize-service.service';

@Component({
  selector: 'app-nav-superior',
  templateUrl: './nav-superior.component.html',
  styleUrls: ['./nav-superior.component.css'],
  providers:[ServClientesService]
})
export class NavSuperiorComponent implements OnInit {
  public identidad: any;
  public areacss: string;
  public usuario: Usuarios;
  //public token:string;
  @ViewChild('tarjetas') tarjetas:ElementRef = {} as ElementRef; 
  arrayreloj: InterfNavSuperior[] = [];
  constructor(public rendered: Renderer2,public _matIzeServ: MatIzeServiceService,
    public _ServUser: ServClientesService,
    public _ServNavSuperiorService: ServNavSuperiorService) { 
    this.identidad = this._ServUser.getIdentifUsuario();
    this.areacss = this.identidad['area'];
    this.areacss = this.areacss.replace(" ","");
    this.usuario = new Usuarios(1,'','','','','','','',1,1,'','');
  }

  ngOnInit(): void {
    this._matIzeServ.cargaMatIzeComponents();
    this.relojAutomatico();
    //setInterval(this.relojAutomatico.bind(this),1000);
  }

  public relojAutomatico(){
    this._ServNavSuperiorService.getRelojAutomatico(this.usuario).subscribe((data: InterfNavSuperior[]) => {
      var dataSistema = '<h6 class="cabFecha" style="font-size:12px; margin:0; text-align:center;font-weight: bold;">'+data[0]['lugar']+'</h6>'+
      '<h6 style="font-size:12px; margin:0; text-align:center;">'+data[0]['fecha']+'</h6>'+
      '<h6 style="background-color: #353535; color: #d3d3d3; width:50%; height:20px; line-height:20px; font-size:15px; margin:0; text-align:center; border-radius:4px; margin:3px">'+data[0]['hora']+'</h6>';
      $(".horaestSistema").html(dataSistema);
      var dataHoraUser = '<h6 class="cabFecha" style="font-size:12px; margin:0; text-align:center;font-weight: bold;">'+data[1]['lugar']+'</h6>'+
      '<h6 style="font-size:12px; margin:0; text-align:center;">'+data[1]['fecha']+'</h6>'+
      '<h6 style="background-color: #353535; color: #d3d3d3; width:50%; height:20px; line-height:20px; font-size:15px; margin:0; text-align:center; border-radius:4px; margin:3px">'+data[1]['hora']+'</h6>';
      $(".horaestUser").html(dataHoraUser);
    })
  }

}
