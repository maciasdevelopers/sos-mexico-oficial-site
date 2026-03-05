import { Component, ElementRef, OnInit, ViewChild } from '@angular/core';
import { SentinelArkManager } from '../../../../../servicios/sentinel-ark-manager';
import { MonedasService } from '../../../../../servicios/monedas.service';
import { CuentbancService } from '../../../../../servicios/ssic/cuentbanc.service';
import { SessionContextService } from '../../../../../servicios/session-context';
import { ValidatorServService } from '../../../../../servicios/validator-serv.service';
import { TranslateService } from '@ngx-translate/core';
import { ServEncryptService } from '../../../../../servicios/ssic/serv-encrypt.service';
import { ClientesServService } from '../../../../../servicios/ssic/clientes-serv.service';
import { ProveedoresService } from '../../../../../servicios/proveedores.service';
import { EmpleadosService } from '../../../../../servicios/ssic/empleados.service';
import { FormaPagoService } from '../../../../../servicios/ssic/forma-pago.service';
import { MetodoPagoServService } from '../../../../../servicios/ssic/metodo-pago-serv.service';
import numeral from 'numeral';
import html2canvas from 'html2canvas';
import { jsPDF } from 'jspdf';
import { MovimientosFinancierosService } from '../../../../../servicios/ssic/movimientos-financieros-service';

@Component({
  selector: 'fnzs_reportes_estado_movimientos_financieros',
  standalone: false,
  
  templateUrl: './estado-movimientos-financieros.component.html',
  styleUrls: [
    '../../../../../styles/listas_ps.css',
    '../../../../../styles/datatable.css',
    '../../../../../styles/tabs.css',
    '../../../../../styles/input_group.css',
    '../../../../../styles/buttons.css',
    '../../../../../styles/footer.css',
    '../../../../../styles/modals.css',
    '../../../../../styles/cabecera.css',
    '../../../../../styles/clientes.css',
    '../../../../../styles/collapsible.css',
    '../../../../../styles/encabezados.css',
    '../../../../../styles/buscador.css',
    '../../../../../styles/radioButtons.css',
    '../../../../../styles/paginador.css',
    '../../../../../styles/breadcrumb.css',
    '../../../../../styles/dropdown.css',
    '../../../../../styles/canvas.css',
    '../../../../../styles/loading.css',
    '../../../../../styles/navegador.css',
    '../../../../../styles/listas_ps.css',
    '../../../../../styles/landing.css',
    '../../../../../styles/colores.css',
    '../../../../../styles/explain.css',
    '../../../../../styles/switches.css',
    '../../finanzas.css',
    './estado-movimientos-financieros.component.css',
  ]
})
export class EstadoMovimientosFinancierosComponent implements OnInit {
  public identidad: any;

  constructor(
    private sentinela: SentinelArkManager
  ) { 
    this.identidad = this.sentinela.getIdentifUsuario();
  }

  ngOnInit(): void {
  }
}
