import { Component } from '@angular/core';

@Component({
  selector: 'contab_poliza_global_vent_ingr',
  standalone: false,
  templateUrl: './poliza-global-vent-ingr.html',
  styleUrl: './poliza-global-vent-ingr.css'
})
export class PolizaGlobalVentIngr {
  public desglose_poliza: any = [
    { cuenta_code: '601-01', cuenta_descripcion: 'Gastos de Administración - Sueldos y Salarios', poliza_debe:'20,000.00', poliza_haber: "---" },
  ];
}
