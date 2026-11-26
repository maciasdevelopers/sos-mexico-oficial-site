import { ChangeDetectorRef, Component, ElementRef, OnInit, Renderer2, ViewChild } from '@angular/core';
import { FormaPagoService } from '../../../../../../servicios/ssic/forma-pago.service';
import { MetodoPagoServService } from '../../../../../../servicios/ssic/metodo-pago-serv.service';
import { TranslateService } from '@ngx-translate/core';
import { ValidatorServService } from '../../../../../../servicios/validator-serv.service';
import { ClientesService } from '../../../../../../servicios/ssic/clientes.service';
import { MonedasService } from '../../../../../../servicios/monedas.service';
import { ConfirmationService, MessageService } from 'primeng/api';
import { ComunicacionInternaService } from '../../../../../../servicios/comunicacion-interna.service';
import { VentasServService } from '../../../../../../servicios/ssic/ventas-serv.service';
import numeral from 'numeral';
import Swal from 'sweetalert2';
import { CajaServService } from '../../../../../../servicios/ssic/caja-serv.service';
import { PuntoVentaService } from '../../../../../../servicios/punto-venta.service';
import { BancosServService } from '../../../../../../servicios/ssic/bancos-serv.service';
import { CuentbancService } from '../../../../../../servicios/ssic/cuentbanc.service';
import { MonederoElectService } from '../../../../../../servicios/ssic/monedero-elect.service';
import { EstablecimientosService } from '../../../../../../servicios/establecimientos';
import { DireccionesService } from '../../../../../../servicios/ssic/direcciones.service';
import { puntoVentaUserModelo } from '../../../../../../modelos/ventas/puntoVentaUserModelo';

export interface PagoChequeItem {
  id: number;
  fecha: string;
  numCheque: string;
  banco: string;
  titular: string;
  monto: number | null;
}

export interface PagoValeDespensaItem {
  id: number;
  referencia: string;
  emisor: string;
  monto: number | null;
}

export interface PagoTarjetaItem {
  id: number;
  tipo: 'credito' | 'debito';
  dispositivo: string;
  banco: string;
  numCuentaTarjeta: string;
  titular: string;
  autorizacion: string;
  monto: number | null;
}

export interface PagoTransferenciaItem {
  id: number;
  cuentaReceptoraToken: string;
  cuentaReceptoraLabel: string;
  bancoOperador: string;
  cuentaOrigen: string;
  clabeOrigen: string;
  claveRastreo: string;
  fecha: string;
  monto: number | null;
}

export interface PagoMonederoItem {
  id: number;
  monederoToken: string;
  monederoNombre: string;
  numCuenta: string;
  titular: string;
  referencia: string;
  monto: number | null;
}

@Component({
  selector: 'ingresos_ventas_registro_orden_publico_general',
  standalone: false,
  templateUrl: './venta-orden-reg-pg.html',
  styleUrls: [
    '../../../../../../styles/listas_ps.css',
    '../../../../../../styles/datatable.css',
    '../../../../../../styles/tabs.css',
    '../../../../../../styles/input_group.css',
    '../../../../../../styles/buttons.css',
    '../../../../../../styles/modals.css',
    '../../../../../../styles/cabecera.css',
    '../../../../../../styles/cards.css',
    '../../../../../../styles/clientes.css',
    '../../../../../../styles/collapsible.css',
    '../../../../../../styles/encabezados.css',
    '../../../../../../styles/buscador.css',
    '../../../../../../styles/radioButtons.css',
    '../../../../../../styles/paginador.css',
    '../../../../../../styles/breadcrumb.css',
    '../../../../../../styles/dropdown.css',
    '../../../../../../styles/canvas.css',
    '../../../../../../styles/loading.css',
    '../../../../../../styles/navegador.css',
    '../../../../../../styles/listas_ps.css',
    '../../../../../../styles/landing.css',
    '../../../../../../styles/colores.css',
    '../../../../../../styles/field_header.css',
    '../../../../../../styles/switches.css',
    '../../../../../../styles/dirpostales.css',
    '../../../../../../styles/totales.css',
    '../../../ingresos.css',
    './venta-orden-reg-pg.css',
  ],
  providers: [ConfirmationService]
})
export class VentaOrdenRegPg implements OnInit {
  public modelPventa: puntoVentaUserModelo;




  constructor(
    private renderer: Renderer2,
    private pvserv: PuntoVentaService,
    private _ventServ: VentasServService,
    private _fcobro: FormaPagoService,
    private _metPago: MetodoPagoServService,
    private translate: TranslateService,
    private validator: ValidatorServService,
    private _client: ClientesService,
    private _cajServ: CajaServService,
    private _monedasServ: MonedasService,
    private bancosServ: BancosServService,
    private cuentaBancServ: CuentbancService,
    private monederoServ: MonederoElectService,
    private estabServ: EstablecimientosService,
    private dirServ: DireccionesService,
    private confirmationService: ConfirmationService,
    private relInterna: ComunicacionInternaService,
    private cd: ChangeDetectorRef,
    private messageService: MessageService
  ) {
    this.modelPventa = new puntoVentaUserModelo('','',[],[],[],[]);
  }

  ngOnInit(): void {
  }
  getPuntoVentaVinculado(){
    this.pvserv.getMiPuntoDeVenta().subscribe(
      response => {
        if (response.status == 'success') {
          this.modelPventa.tokenPuntoVenta = response.tokenPuntoVenta;
          this.modelPventa.nombrePuntoVenta = response.nombrePuntoVenta;
          this.modelPventa.cajasVinc = response.cajasVinc;
          this.modelPventa.cuentasBancvinc = response.cuentasBancvinc;
          this.modelPventa.monederosElectronicos = response.monederosElectronicos;
          this.modelPventa.dispositivos = response.dispositivos;
        }
      },
      error => console.log(error)
    );
  } 
}
