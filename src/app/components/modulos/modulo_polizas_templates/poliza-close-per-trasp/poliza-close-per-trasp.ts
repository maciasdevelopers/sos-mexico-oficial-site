import { Component } from '@angular/core';

@Component({
  selector: 'contab_poliza_close_per_trasp',
  standalone: false,
  templateUrl: './poliza-close-per-trasp.html',
  styleUrl: './poliza-close-per-trasp.css'
})
export class PolizaClosePerTrasp {
  public desglose_poliza: any = [
    { cuenta_code: '601-01', cuenta_descripcion: 'Gastos de Administración - Sueldos y Salarios', poliza_debe:'20,000.00', poliza_haber: "---" },
  ];
}
