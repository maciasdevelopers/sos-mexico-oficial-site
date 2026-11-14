import { ChangeDetectorRef, Component, input, OnInit, output } from '@angular/core';

@Component({
  selector: 'egresos_proveedor_info_anticipos',
  standalone: false,
  templateUrl: './proveedor-info-anticipos.html',
  styleUrls: [
    '../../../../../../styles/input_group.css',
    '../../../../../../styles/buttons.css',
    '../../../../../../styles/modals.css',
    '../../../../../../styles/proveedores.css',
    '../../../../../../styles/collapsible.css',
    '../../../../../../styles/row.css',
    '../../../../../../styles/cards.css',
    '../../../../../../styles/encabezados.css',
    '../../../../../../styles/div_busqueda.css',
    '../../../../../../styles/radioButtons.css',
    '../../../../../../styles/paginador.css',
    '../../../../../../styles/tabs.css',
    '../../../../../../styles/loading.css',
    '../../../../../../styles/listas_ps.css',
    '../../../../../../styles/landing.css',
    '../../../../../../styles/colores.css',
    '../../../../../../styles/navegador.css',
    '../../../../../../styles/switches.css',
    '../../../../../../styles/ubicaciones.css',
    '../../../../../../styles/field_header.css',
    '../../../egresos.css',
    './proveedor-info-anticipos.css'
  ]
})
export class ProveedorInfoAnticipos {
  provDetalleAnticipoSig = input<any>();
  get provDetalleAnticipo(): any {
    return this.provDetalleAnticipoSig();
  }
}
