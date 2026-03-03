import { Component, OnInit } from '@angular/core';
import { publicacionesModelo } from '../../../../../modelos/publicacionesModelo';
import { PublicacionesService } from '../../../../../servicios/ssic/publicaciones.service';


@Component({
  selector: 'control_panel_publicaciones_registro',
  templateUrl: './publicaciones_registro.component.html',
  standalone:false,
  styleUrls: [
    '../../../../../styles/explain.css',
    '../../../../../styles/input_group.css',
    '../../../../../styles/file_input.css',
    '../../../../../styles/loading.css',
    '../../../../../styles/navegador.css',
    '../../../../../styles/listas_ps.css',
    '../../../../../styles/datatable.css',
    '../../../../../styles/dropdown.css',
    '../../../../../styles/tabs.css',
    '../../../../../styles/buttons.css',
    '../../../../../styles/footer.css',
    '../../../../../styles/modals.css',
    '../../../../../styles/cabecera.css',
    '../../../../../styles/cards.css',
    '../../../../../styles/clientes.css',
    '../../../../../styles/collapsible.css',
    '../../../../../styles/row.css',
    '../../../../../styles/encabezados.css',
    '../../../../../styles/buscador.css',
    '../../../../../styles/radioButtons.css',
    '../../../../../styles/paginador.css',
    '../../../../../styles/landing.css',
    '../../../../../styles/colores.css',
    '../../tec_info.css',
    './publicaciones_registro.component.css',
  ],

})
export class PublicacionesRegistroComponent implements OnInit {
  public newsModel: publicacionesModelo;
  
  constructor(
    private newService: PublicacionesService
  ) { 
    this.newsModel = new publicacionesModelo("","",[],[]);
   }

  ngOnInit(): void {
  }

}
