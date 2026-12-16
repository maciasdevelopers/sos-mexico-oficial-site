import { Component,OnInit,ViewChild,ElementRef,Renderer2} from '@angular/core';
import { EmpresasServService } from '../../../servicios/modulo_configuracion_general/empresas-serv.service';

@Component({
  selector: 'app-complete-registro',
  templateUrl: './complete-registro.component.html',
  standalone:false,
  styleUrls: ['./complete-registro.component.css']
})
export class CompleteRegistroComponent implements OnInit {
  arrayEmpresa:any = [];
  constructor(
    private empService:EmpresasServService,
  ) {
  }

  ngOnInit(): void {
    this.empService.listaEmpresasCompleteRegistro().subscribe(
      response => {
        if (response.status == 'success') {
          this.arrayEmpresa = response.arrayEmpVig;
          //console.log(response.arrayEmpVig);
        }
      }, error => {
        console.log(error);
      }
    );
  }

}
