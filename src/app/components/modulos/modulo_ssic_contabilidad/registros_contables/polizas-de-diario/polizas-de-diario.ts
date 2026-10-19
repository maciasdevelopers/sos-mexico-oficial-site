import { Component } from '@angular/core';

@Component({
  selector: 'app-polizas-de-diario',
  standalone: false,
  templateUrl: './polizas-de-diario.html',
  styleUrls: [
    '../../../../../styles/listas_ps.css',
    '../../../../../styles/datatable.css',
    '../../../../../styles/dropdown.css',
    '../../../../../styles/tabs.css',
    '../../../../../styles/input_group.css',
    '../../../../../styles/file_input.css',
    '../../../../../styles/buttons.css',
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
    '../../../../../styles/div_explain.css',
    '../../../../../styles/switches.css',
    '../../contabilidad.css',
    './polizas-de-diario.css'
  ]
})
export class PolizasDeDiario {

  public desglose_poliza: any = [
    { cuenta_code: 'Código de Cuenta', cuenta_descripcion: 'Nombre de la Cuenta / Descripción', poliza_debe:'Debe ($)', poliza_haber: "Haber ($)" },
  ];


}
