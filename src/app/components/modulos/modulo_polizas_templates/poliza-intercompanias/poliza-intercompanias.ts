import { Component } from '@angular/core';

@Component({
  selector: 'contab_poliza_intercompanias',
  standalone: false,
  templateUrl: './poliza-intercompanias.html',
  styleUrl: './poliza-intercompanias.css'
})
export class PolizaIntercompanias {
  public desglose_poliza: any = [
    { cuenta_code: '601-01', cuenta_descripcion: 'Gastos de Administración - Sueldos y Salarios', poliza_debe:'20,000.00', poliza_haber: "---" },
  ];
}
