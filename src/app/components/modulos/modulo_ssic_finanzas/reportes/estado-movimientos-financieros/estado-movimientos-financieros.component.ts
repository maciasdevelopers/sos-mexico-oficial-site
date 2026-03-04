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
  public name_cuenta_banc:string = "";
  public name_banc:string = "";
  objectCuentBanc = null;
  
  arrayCuentBanc:any = [];
  public token_cuenta_banc:string = "";
  public mov_cuenta_periodo_inicio:string = "";
  public mov_cuenta_periodo_fin:string = "";
  rangoPeriodoMovimientos: Date[] | undefined;
  arrayCuentMovBanc:any = [];
  public movimientos_saldo_inicial:string = numeral("0.00").format('$0,0.00');
  public movimientos_deposito_cuenta_banc:string = numeral("0.00").format('$0,0.00');
  public movimientos_retiro_cuenta_banc:string = numeral("0.00").format('$0,0.00');
  public saldo_cuenta_banc:string = numeral("0.00").format('$0,0.00');
  @ViewChild('reporte_estado_cuenta_cuentBank',{static: false}) el!: ElementRef;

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
    private mov_finan:MovimientosFinancierosService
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
    var estMovFinanCuenta = document.getElementById("estMovFinanCuenta");
    const cbank = this.arrayCuentBanc.find((row: any) => row.token_cuenta === cuenta_banc.token_cuenta);
    this.token_cuenta_banc = typeof cbank !== 'undefined' ? cbank.token_cuenta : '';
    typeof cbank !== 'undefined' ? this.validator.correctoSelectBrowser(estMovFinanCuenta) : this.validator.errorSelectBrowser(estMovFinanCuenta);
  }

  lista_acreedores_periodo() {
    var estMovFinanPeriodo = document.getElementById("estMovFinanPeriodo");
    if (this.rangoPeriodoMovimientos && this.rangoPeriodoMovimientos[1]) {
      const fechaInicio = this.rangoPeriodoMovimientos[0];
      const fechaFin = this.rangoPeriodoMovimientos[1];
      const periodo_inicio = fechaInicio.toISOString().split('T')[0];
      const periodo_fin = fechaFin.toISOString().split('T')[0];
      const validacionInicio = fechaInicio && this.validator.filtroFecha(periodo_inicio);
      const validacionFin = fechaFin && this.validator.filtroFecha(periodo_fin);
      if (validacionInicio && validacionFin) {
        this.validator.correctoInputRow(estMovFinanPeriodo);
        this.mov_cuenta_periodo_inicio = periodo_inicio;
        this.mov_cuenta_periodo_fin = periodo_fin;
      } else {
        this.validator.errorInputRow(estMovFinanPeriodo);
        this.mov_cuenta_periodo_inicio = "";
        this.mov_cuenta_periodo_fin = "";
      }
    } else {
      this.validator.errorInputRow(estMovFinanPeriodo);
        this.mov_cuenta_periodo_inicio = "";
        this.mov_cuenta_periodo_fin = "";
    }
  }

  get validaCuentaMovimPeriod():Boolean{
    const OKCuenta = this.token_cuenta_banc != '';
    const OKPeriodoInicio = this.mov_cuenta_periodo_inicio != '';
    const OKPeriodoFin = this.mov_cuenta_periodo_fin != '';
    return OKCuenta && OKPeriodoInicio && OKPeriodoFin;
  }

  verMovimientosCuenta(){
    this.mov_finan.lisMovimFinanCuentaBancaria(this.token_cuenta_banc,this.mov_cuenta_periodo_inicio,this.mov_cuenta_periodo_fin).subscribe(
      response => {
        console.log(response);
        if (response.status == 'success') {
          const cuenta_banc = this.arrayCuentBanc.find((row: any) => row.token_cuenta === this.token_cuenta_banc);
          this.name_cuenta_banc = cuenta_banc.cuenta_bancaria;
          this.name_banc = cuenta_banc.banco_clave+" "+cuenta_banc.banco_nombre_comercial;
          
          this.movimientos_saldo_inicial = response.movimientos_saldo_inicial;
          this.movimientos_deposito_cuenta_banc = response.movimientos_deposito;
          this.movimientos_retiro_cuenta_banc = response.movimientos_retiro;
          this.saldo_cuenta_banc = response.saldo_final;
          
          this.arrayCuentMovBanc = response.movimientos;
          //for (let i = 0; i < this.arrayCuentMovBanc.length; i++) {
          //  console.log(this.arrayCuentMovBanc[i]['numero_cuenta_back']);
          //  var cuentaCifrado = this.encryptor.esclavo_strong(this.arrayCuentMovBanc[i]['numero_cuenta_back']);
          //  console.log(cuentaCifrado);
          //  this.arrayCuentMovBanc[i]['numero_cuenta'] = cuentaCifrado.replace(cuentaCifrado.substring(cuentaCifrado.length-4,0),'**** **** **** ');
          //  //console.log(this.arrayCuentBanc[i]['cuenta']);
          //}
          //console.log(this.arrayCuentMovBanc);
        }
      },
      error =>{
        console.log(error);
      }
    )
  }

  async descargarPdf(){
    const pdf_data = this.el.nativeElement;
    try {
      // 1. Convertir el HTML a Canvas
      const canvas = await html2canvas(pdf_data,{
        scale:2,
        useCORS:true,
        logging:false,
        backgroundColor: '#ffffff'
      });

      //2.- Dimensiones
      const imgWidth = 208;// Ancho A4 en mm (dejando margen)
      const pageHeight = 295;//alto A4 en mm
      const imgHeight = (canvas.height * imgWidth) / canvas.width;
      let heightLeft = imgHeight;

      //3. Crear el PDF con jsPDF
      const documento = new jsPDF('p','mm','a4')
      let posicion = 0;
      
      const imgData = canvas.toDataURL('image/jpeg', 0.7);

      //4. Manejo de múltiples páginas
      documento.addImage(imgData,'JPEG',0,posicion,imgWidth,imgHeight,undefined,'FAST');

      while (heightLeft > 0) {
        posicion = heightLeft - imgHeight;
        documento.addPage();
        documento.addImage(imgData,'JPEG',0,posicion,imgWidth,imgHeight,undefined,'FAST');
        heightLeft -= pageHeight;
      }

      //5. Descarga
      documento.save('Estado_de_cuenta.pdf');
    } catch (error) {
      console.error('Error al generar el PDF:', error);
    }
  }
}
