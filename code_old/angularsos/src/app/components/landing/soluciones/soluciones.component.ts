import { Component, OnInit, ElementRef, Renderer2, ViewChild  } from '@angular/core';
import { ServSolucionesService} from './serv-soluciones.service';
import { InterfSoluciones } from './interf-soluciones';

@Component({
  	selector: 'app-soluciones',
  	templateUrl: './soluciones.component.html',
  	styleUrls: ['./soluciones.component.css']
})
export class SolucionesComponent implements OnInit {

	//arraYSolucionesLnd: InterfSoluciones = [];
	arraysolucioneslnd: InterfSoluciones[] = [];

  	constructor(private renderer:Renderer2,public ServSolucionesService: ServSolucionesService) { }

  	ngOnInit(): void {
		this.ServSolucionesService.traeTodosServLanding().subscribe((data: InterfSoluciones[]) => {
			this.arraysolucioneslnd = data;
		})
  	}
	  
}
