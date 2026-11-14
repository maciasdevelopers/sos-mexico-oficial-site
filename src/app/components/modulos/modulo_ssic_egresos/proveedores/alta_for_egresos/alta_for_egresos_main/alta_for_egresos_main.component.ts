import { Component, OnInit, ViewEncapsulation,  ViewChild } from '@angular/core';
import { Usuarios } from '../../../../../../modelos/Usuarios';
import { ConfirmationService, MessageService } from 'primeng/api';

@Component({
  selector: 'egresos_catalogos_proveedores_alta_main',
  templateUrl: './alta_for_egresos_main.component.html',
  standalone: false,
  styleUrls: [
    '../../../../../../styles/listas_ps.css',
    '../../../../../../styles/dropdown.css',
    '../../../../../../styles/tabs.css',
    '../../../../../../styles/input_group.css',
    '../../../../../../styles/file_input.css',
    '../../../../../../styles/buttons.css',
    '../../../../../../styles/modals.css',
    '../../../../../../styles/cabecera.css',
    '../../../../../../styles/cards.css',
    '../../../../../../styles/clientes.css',
    '../../../../../../styles/collapsible.css',
    '../../../../../../styles/row.css',
    '../../../../../../styles/encabezados.css',
    '../../../../../../styles/buscador.css',
    '../../../../../../styles/radioButtons.css',
    '../../../../../../styles/paginador.css',
    '../../../../../../styles/loading.css',
    '../../../../../../styles/listas_ps.css',
    '../../../../../../styles/landing.css',
    '../../../../../../styles/colores.css',
    '../../../../../../styles/switches.css',
    '../../../../../../styles/telefonos.css',
    '../../../egresos.css',
    './alta_for_egresos_main.component.css'
  ],
  encapsulation: ViewEncapsulation.None,
  providers: [ConfirmationService]
})

export class AltaProvEgresosMAINComponent implements OnInit {
  public usuario: Usuarios;
  public window_proveedor_tipo:string = "";
  constructor() {
    this.usuario = new Usuarios(1, "", "", "", "", "", "", "", 1, 1, "", "", "", "");

  }

  ngOnInit(): void {
  }

  seleccionaTipoProveedorForm(tipo_prov:string){
    this.window_proveedor_tipo = tipo_prov;
  }
}
