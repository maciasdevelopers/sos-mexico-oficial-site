import { Component, OnInit, ViewEncapsulation } from '@angular/core';
import { Usuarios } from '../../../../../../../modelos/Usuarios';

@Component({
  selector: 'ingresos_registro_de_clientes',
  templateUrl: './alta_clientes_main.component.html',
  standalone: false,
  styleUrls: [
    '../../../../../../../styles/datatable.css',
    '../../../../../../../styles/input_group.css',
    '../../../../../../../styles/buttons.css',
    '../../../../../../../styles/modals.css',
    '../../../../../../../styles/clientes.css',
    '../../../../../../../styles/collapsible.css',
    '../../../../../../../styles/row.css',
    '../../../../../../../styles/encabezados.css',
    '../../../../../../../styles/div_busqueda.css',
    '../../../../../../../styles/radioButtons.css',
    '../../../../../../../styles/switches.css',
    '../../../../../../../styles/loading.css',
    '../../../../../../../styles/listas_ps.css',
    '../../../../../../../styles/landing.css',
    '../../../../../../../styles/colores.css',
    '../../../../../../../styles/ubicaciones.css',
    '../../../../../../../styles/field_header.css',
    '../../../../ingresos.css',
    './alta_clientes_main.component.css'
  ],
  encapsulation: ViewEncapsulation.None
})
export class AltaClientesIngresosMAINComponent implements OnInit {
  public usuario: Usuarios;
  public window_cliente_tipo: string = "";

  constructor() {
    this.usuario = new Usuarios(1, "", "", "", "", "", "", "", 1, 1, "", "", "", "");
  }

  ngOnInit(): void {}

  seleccionaTipoClienteForm(tipo_client: string) {
    this.window_cliente_tipo = tipo_client;
  }
}
