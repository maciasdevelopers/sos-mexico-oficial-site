import { Component } from '@angular/core';

@Component({
  selector: 'contab_poliza_variacion_cambiaria',
  standalone: false,
  templateUrl: './poliza-variacion-cambiaria.html',
  styleUrl: './poliza-variacion-cambiaria.css'
})
export class PolizaVariacionCambiaria {
  public desglose_poliza: any = [
    { cuenta_code: '601-01', cuenta_descripcion: 'Gastos de Administración - Sueldos y Salarios', poliza_debe:'20,000.00', poliza_haber: "---" },
  ];
}
