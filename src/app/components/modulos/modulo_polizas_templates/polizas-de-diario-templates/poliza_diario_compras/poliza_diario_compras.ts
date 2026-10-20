import { ChangeDetectorRef, Component, Input, OnChanges, OnDestroy, OnInit, SimpleChanges } from '@angular/core';
import { SessionContextService } from '../../../../../servicios/session-context';
import { Subject } from 'rxjs';

@Component({
  selector: 'contab_poliza_diario_compras',
  standalone: false,
  templateUrl: './poliza_diario_compras.html',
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
    './poliza_diario_compras.css'
  ]
})
export class PolizaDeDiarioCompras implements OnInit, OnChanges, OnDestroy{
  private destruir$ = new Subject<void>();
  @Input() poliza_fecha_registro!: string;
  @Input() poliza_moneda!: string;
  @Input() poliza_concepto!: string;
  @Input() poliza_desglose!: any;

  //public desglose_poliza: any = [
  //  { cuenta_code: '601-01', cuenta_descripcion: 'Gastos de Administración - Sueldos y Salarios', poliza_debe:'20,000.00', poliza_haber: "---" },
  //];
  //public poliza_fecha_registro: string = "";
  //public poliza_moneda: string = "";
  //public poliza_concepto: string = "";
  //public poliza_desglose: any = [];

  get empresa$() {
    //console.log(this.sessionContext.empresa$());empresa_to_access_modules
    return this.sessionContext.empresa$();
  }

  constructor(
    public sessionContext: SessionContextService
  ) {
  }

  get empresa_data() {
    //console.log(this.sessionContext.empresa_data);
    return this.sessionContext.empresa_data;
  }

  //@Input() set poliza_info(value: string) {
  //  if (value) {
  //    this.poliza_desglose = value;
  //  }
  //}

  ngOnInit(): void {
  }

  ngOnChanges(changes: SimpleChanges): void {
    const poliza_fecha_registro = changes['poliza_fecha_registro'];
    const poliza_moneda = changes['poliza_moneda'];
    const poliza_concepto = changes['poliza_concepto'];
    const poliza_desglose = changes['poliza_desglose'];
    if (poliza_fecha_registro || poliza_moneda || poliza_concepto || poliza_desglose) {
      if (this.poliza_fecha_registro && this.poliza_moneda && this.poliza_concepto && this.poliza_desglose) {
        console.log(this.poliza_fecha_registro+" "+this.poliza_moneda+" "+this.poliza_concepto);
        //this.ver_orden_pago(this.compra_token,this.orden_de_pago_token);
      }
    }
  }

  ngOnDestroy(): void {
    this.destruir$.next();
    this.destruir$.complete();
  }
}
