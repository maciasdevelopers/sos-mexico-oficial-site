import { Component, OnInit } from '@angular/core';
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
import { MovimientosDineroService } from '../../../../../servicios/ssic/movimientos-dinero.service';
import numeral from 'numeral';

@Component({
  selector: 'app-estado-movimientos-financiero',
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
export class EstadoMovimientosFinancieroComponent implements OnInit {
  public identidad: any;
  public name_cuenta_banc:string = "";
  public name_banc:string = "";
  objectCuentBanc = null;
  arrayCuentBanc:any = [];
  arrayCuentMovBanc:any = [];
  public saldo_cuenta_banc:string = numeral("0.00").format('$0,0.00');

  constructor(
    private sentinela: SentinelArkManager,
    private monedasServ:MonedasService,
    private cuentaBan:CuentbancService,
    private sessionContext: SessionContextService,
    private validator:ValidatorServService,
    private translate:TranslateService,
    private encryptor:ServEncryptService,
    private _client:ClientesServService,
    private _prov:ProveedoresService,
    private _persServ:EmpleadosService,
    private _fpago:FormaPagoService,
    private _metPago:MetodoPagoServService,
    private mov_banc:MovimientosDineroService
  ) { 
    this.identidad = this.sentinela.getIdentifUsuario();
    //this.token_cuenta_banc = "";
    //this.name_cuenta_banc = "seleccione cuenta bancaria";
    //this.name_banc = "---";
    //this.saldo_cuenta_banc = numeral("0.00").format('$0,0.00');
    //this.moneda_cuenta_token = "";
    //this.moneda_cuenta_name = "";
    ////registro de ajute
    //this.tipo_de_poliza = "";
    //this.forma_operacion = "";
    //this.fecha_movimiento = "";
    //this.origen_destino_movimiento = "";
    //this.token_cliente = "";
    //this.token_proveedor = "";
    //this.token_empleado = "";
    //this.cfdi_fecha_emision = "";
    //this.cfdi_folio_interno = "";
    //this.cfdi_folio_fiscal = "";
    //this.cfdi_token_metodo_pago = "";
    //this.cfdi_name_metodo_pago = "";
    //this.cfdi_token_forma_pago = "";
    //this.cfdi_name_forma_pago = "";
    //this.cfdi_importe_total = "";
    //this.cfdi_importe_aplicado = "";
    //this.cfdi_importe_restante = numeral("0").format('$0,0.00');
    //this.cfdi_token_moneda = "";
    //this.cfdi_name_moneda = "";
    //this.facturas_importe_total = numeral("0").format('$0,0.00');
    //this.facturas_importe_restante = numeral("0").format('$0,0.00');
    //this.saldo_ajuste = "";
  }

  ngOnInit(): void {
    this.recargaListaCuentaBancaria();
  }

  recargaListaCuentaBancaria(){
    this.cuentaBan.catCuentasBancariasCompras().subscribe(
      response =>{
        console.log(response);
        if (response.status == 'success') {
          this.arrayCuentBanc = response.cuentas;
        }
      },
      error => {
        console.log(error);
      }
    );
  }

  selectCuentaBancaria(cuenta_banc:any){
    this.mov_banc.catalogoMovimientosBancCuenta(cuenta_banc.token_cuenta).subscribe(
      response => {
        console.log(response);
        if (response.status == 'success') {
          this.name_cuenta_banc = cuenta_banc.cuenta_bancaria;
          this.name_banc = cuenta_banc.banco_clave+" "+cuenta_banc.banco_nombre_comercial;
          //this.token_cuenta_banc = event.value;
          
          this.arrayCuentMovBanc = response.movimientos;
          //for (let i = 0; i < this.arrayCuentMovBanc.length; i++) {
          //  console.log(this.arrayCuentMovBanc[i]['numero_cuenta_back']);
          //  var cuentaCifrado = this.encryptor.esclavo_strong(this.arrayCuentMovBanc[i]['numero_cuenta_back']);
          //  console.log(cuentaCifrado);
          //  this.arrayCuentMovBanc[i]['numero_cuenta'] = cuentaCifrado.replace(cuentaCifrado.substring(cuentaCifrado.length-4,0),'**** **** **** ');
          //  //console.log(this.arrayCuentBanc[i]['cuenta']);
          //}
          this.saldo_cuenta_banc = response.saldo_cuenta;
          //console.log(this.arrayCuentMovBanc);
        }
      },
      error =>{
        console.log(error);
      }
    )
  }
}
