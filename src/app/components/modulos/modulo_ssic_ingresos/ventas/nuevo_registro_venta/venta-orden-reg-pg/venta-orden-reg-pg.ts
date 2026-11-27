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
import { SessionContextService } from '../../../../../../servicios/session-context';
import { clienteVentaModelo } from '../../../../../../modelos/ventas/clienteVentaModelo';
import { ventaRegistroModelo } from '../../../../../../modelos/ventas/ventaRegistroModelo';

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
  public modelClienteVenta: clienteVentaModelo;
  public modelVenta: ventaRegistroModelo;
  public capacitado_cobranza:Boolean = false;

  //variables utilizadas
  catalogo_monedas_api: any[] = [];
  venta_moneda_opcion: any = null;

  public newFolioVenta: string = '';


  constructor(
    private renderer: Renderer2,
    private pvserv: PuntoVentaService,
    private sessionContext: SessionContextService,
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
    this.modelPventa = new puntoVentaUserModelo('','','','','','',[],[],[],[]);
    this.modelClienteVenta = new clienteVentaModelo('Público general','---','Público general','XAXX010101000','Público general');
    this.modelVenta = new ventaRegistroModelo('MXN',2,1.00);
  }

  ngOnInit(): void {
    const sector_finanzas = this.sessionContext.empresa_data?.conf_finanzas || [];
    this.capacitado_cobranza = sector_finanzas.some((gere: any) => Boolean(gere.bool_perm_fnzs_cobranza));
    this.getPuntoVentaVinculado();
    this.listarMonedas();
  }

  getPuntoVentaVinculado(){
    this.pvserv.getMiPuntoDeVenta().subscribe(
      response => {
        console.log(response);
        if (response.status == 'success') {
          this.modelPventa.tokenPuntoVenta = response.tokenPuntoVenta;
          this.modelPventa.folioPuntoVenta = response.folioPuntoVenta;
          this.modelPventa.nombrePuntoVenta = response.nombrePuntoVenta;
          this.modelPventa.establecimientoTokenPuntoVenta = response.establecimientoTokenPuntoVenta;
          this.modelPventa.establecimientoAliasPuntoVenta = response.establecimientoAliasPuntoVenta;
          this.modelPventa.establecimientoDireccionPuntoVenta = response.establecimientoDireccionPuntoVenta;
          this.modelPventa.cajasVinc = response.cajasVinc;
          this.modelPventa.cuentasBancvinc = response.cuentasBancvinc;
          this.modelPventa.monederosElectronicos = response.monederosElectronicos;
          this.modelPventa.dispositivos = response.dispositivos;
        }
      },
      error => console.log(error)
    );
  } 

  listarMonedas() {
    this._monedasServ.getApiMonedasCatalogo().subscribe(
      response => {
        if (response.status == 'success') {
          this.catalogo_monedas_api = response.monedas || [];
          const mxn = this.catalogo_monedas_api.find((m: any) => m.code === 'MXN');
          if (mxn && !this.venta_moneda_opcion) {
            this.venta_moneda_opcion = mxn;
            this.modelVenta.ventaMonedaCode = mxn.code;
            this.modelVenta.ventaMonedaDecimales = mxn.decimales || 2;
            this.modelVenta.ventaTipoCambio = 1.00;
          }
        }
      },
      error => console.log(error)
    );
  }

  selectMonedaVenta(opcion: any) {
    const selectedMonedaCode = document.getElementById('selectedMonedaCode');
    if (!opcion) {
      this.modelVenta.ventaMonedaCode = '';
      this.modelVenta.ventaMonedaDecimales = 2;
      this.modelVenta.ventaTipoCambio = 0;
      this.validator.errorSelectBrowser(selectedMonedaCode);
      return;
    }
    const mnd = this.catalogo_monedas_api.find((row: any) => row._filtro_busqueda === opcion._filtro_busqueda);
    this.modelVenta.ventaMonedaCode = mnd ? mnd.code : '';
    this.modelVenta.ventaMonedaDecimales = mnd ? mnd.decimales : '2';
    this.modelVenta.ventaTipoCambio = mnd && mnd.code == 'MXN' ? 1.00 : 1.00;
    mnd ? this.validator.correctoSelectBrowser(selectedMonedaCode) : this.validator.errorSelectBrowser(selectedMonedaCode);
  }

  changeTipoCambioVenta(event: any) {
    const val = parseFloat(event.value);
    const validacion = event.value != '' && !isNaN(val) && val > 0;
    this.modelVenta.ventaTipoCambio = validacion ? val : 0;
    validacion ? this.validator.correctoInputRow(event) : this.validator.errorInputRow(event);
  }
}
