import { Component, OnInit } from '@angular/core';
import { ComunicacionInternaService } from '../../../../../servicios/comunicacion-interna.service';
import { PublicacionesService } from '../../../../../servicios/ssic/publicaciones.service';

@Component({
  selector: 'app-publicaciones',
  templateUrl: './publicaciones_lista.component.html',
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
    './publicaciones_lista.component.css',
  ],
})
export class PublicacionesListaComponent implements OnInit {
  public window_news_publicacion: boolean = false;
  lista_publicaciones:any = [];
  constructor(
    private relInterna: ComunicacionInternaService,
    private newService: PublicacionesService,
  ) { }

  ngOnInit(): void {
    this.listadoPublicaciones();
  }

  verRegistroPublocacion(){
    this.window_news_publicacion = true;
  }

  listadoPublicaciones(){
    this.newService.publicacionesCatalogo().subscribe(
      response => {
        console.log(response);
        if (response.status == 'success') {
          this.lista_publicaciones = response.arrayPublicaciones;
          console.log(this.lista_publicaciones);
        }
      },
      error =>{
        console.log(error);
      }
    );
  }
}
