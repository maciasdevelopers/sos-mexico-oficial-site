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
  //modelos
  public modelPventa: puntoVentaUserModelo;
  public modelClienteVenta: clienteVentaModelo;
  public modelVenta: ventaRegistroModelo;
  public capacitado_cobranza:Boolean = false;

  //variables utilizadas
  catalogo_monedas_api: any[] = [];
  venta_moneda_opcion: any = null;
  
  public newFolioVenta: string = '';
  
  //articulos
  articulosParaVentaLista: any[] = [];
  articuloSeleccionado: any = null;
  //arrayDesgloseVenta: any[] = [];
  // Modales artículos
  verSeriesArticulo: boolean = false;
  verLotesArticulo: boolean = false;
  verPedimentosArticulo: boolean = false;
  modalDescuentosVisible: boolean = false;
  modalPromocionesVisible: boolean = false;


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
    this.modelVenta = new ventaRegistroModelo(
      'MXN',//ventaMonedaCode
      2,//ventaMonedaDecimales
      1.00,//ventaTipoCambio
      [],//desgloseVenta
      '$0.00',//totales_subtotal
      '$0.00',//totales_descuento
      '$0.00',//totales_iva
      '$0.00',//totales_isr_retenido
      '$0.00',//totales_iva_retenido
      '$0.00',//totales_ieps
      '$0.00',//totales_otros_impu_fed
      '$0.00',//totales_otros_impu_local
      '$0.00',//totales_total_format
      0,//totales_total_inside
    );
  }

  ngOnInit(): void {
    const sector_finanzas = this.sessionContext.empresa_data?.conf_finanzas || [];
    this.capacitado_cobranza = sector_finanzas.some((gere: any) => Boolean(gere.bool_perm_fnzs_cobranza));
    this.getPuntoVentaVinculado();
    this.listarMonedas();
    this.listaArtParaVenta();
  }

  getPuntoVentaVinculado(){
    this.pvserv.getMiPuntoDeVenta().subscribe(
      response => {
        //console.log(response);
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
      error => //console.log(error)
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
      error => //console.log(error)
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

  //lista de articulos para venta
  // ===== Artículos, Series, Lotes, Pedimentos, Descuentos, Promociones =====
  listaArtParaVenta() {
    this._ventServ.listaArticulos().subscribe(
      response => {
        if (response.status == 'success') {
          this.articulosParaVentaLista = response.listaArticulos || [];


          this.articulosParaVentaLista = (this.articulosParaVentaLista || []).map((art: any) => ({
            ...art,
            //seriesSeleccionadas: [],
            //lotesSeleccionados: [],
            //pedimentosSeleccionados: [],
          }));
        }
      },
      error => //console.log(error)
    );
  }

  //Series
    mostrarModalSeries(articulo: any) {
      this.articuloSeleccionado = articulo;
      this.verSeriesArticulo = true;
    }

    confirmarSeries() {
      this.verSeriesArticulo = false;
      //this.agregarArticuloAlDesglose(this.articuloSeleccionado);
    }

  //Lotes
    mostrarModalLotes(articulo: any) {
      this.articuloSeleccionado = articulo;
      this.verLotesArticulo = true;
    }

    confirmarLotes() {
      this.verLotesArticulo = false;
      //this.agregarArticuloAlDesglose(this.articuloSeleccionado);
    }

  //Pedimentos
    mostrarModalPedimentosAduanales(articulo: any) {
      this.articuloSeleccionado = articulo;
      this.verPedimentosArticulo = true;
    }

    confirmarPedimentos() {
      this.verPedimentosArticulo = false;
      //this.agregarArticuloAlDesglose(this.articuloSeleccionado);
    }

  //Descuentos
    mostrarModalDescuentos(articulo: any) {
      this.articuloSeleccionado = articulo;
      this.modalDescuentosVisible = true;
    }
    
    checkDescuentoInp(articulo: any, _descuento: any) {
      Swal.fire({
        title: 'Alerta',
        text: '¿Desea aplicar los cambios en este descuento?',
        icon: 'warning',
        confirmButtonColor: '#388E3C',
        confirmButtonText: 'Sí, aplicar',
        showCancelButton: true,
        cancelButtonColor: '#D32F2F',
        cancelButtonText: 'Cancelar'
      }).then((result) => {
        if (result.isConfirmed) {
          this.operacionVentaPartida(articulo);
          Swal.fire('Aplicado', 'El descuento se ha actualizado en la partida', 'success');
        }
      });
    }

  //Promociones
    mostrarModalPromociones(producto: any) {
      this.articuloSeleccionado = producto;
      this.modalPromocionesVisible = true;
    }

  cantidadArticuloVenta(event: any, listaPVentas: any) {
    const validacion = event.value != '' && this.validator.filtroNum(event.value) && parseFloat(event.value) > 0;
    listaPVentas.dataCantidad = validacion ? parseFloat(event.value) : 0;
    validacion ? this.validator.correctoInputRow(event) : this.validator.errorInputRow(event);
    if (validacion) {
      this.operacionVentaPartida(listaPVentas);
    } else {
      listaPVentas.importePartida = '0.00';
    }
  }

  operacionVentaPartida(articuloVenta: any) {
    const formato = '0.00';
    const precioBase = parseFloat(String(articuloVenta.precioBase || '0').replace(/,/g, '')) || 0;
    const cantidad = parseFloat(articuloVenta.dataCantidad || '0') || 0;
    let subTotal = precioBase * cantidad;

    let totalDescuentosPartidav = 0;
    if (Array.isArray(articuloVenta.arrayDescuentos) && articuloVenta.arrayDescuentos.length > 0) {
      const descListSelected = articuloVenta.arrayDescuentos.filter((desc: any) => desc.seleccionado);
      descListSelected.forEach((descS: any, i: number) => {
        let descuento = 0;
        const rowCuotPorc = descS.cuoPorc;
        const rowMonto = String(descS.cantidad_base || '0');
        //this.arrayTokenDescuento[i] = descS.token_descuentos;

        if (rowCuotPorc == 'cuota') {
          descuento = parseFloat(rowMonto.replace('$', '').replace(/,/g, '')) || 0;
        } else {
          const valorDesc = parseFloat(rowMonto.replace('%', '')) || 0;
          const base = i === 0 ? subTotal : Math.max(subTotal - totalDescuentosPartidav, 0);
          descuento = base * (valorDesc / 100);
        }

        totalDescuentosPartidav += descuento;
        descS.tdImporteDesc = numeral(descuento).format(formato);
      });
    }
    articuloVenta.importeTdescuento = numeral(totalDescuentosPartidav).format(formato);
    
    const totalPromocionesPartidav = 0;
    const neto = Math.max(subTotal - totalDescuentosPartidav - totalPromocionesPartidav, 0);
    articuloVenta.importePartida = numeral(neto).format(formato);
    this.cd.detectChanges();
  }

  descargaArticulo(articulo: any) {
    this.articuloSeleccionado = articulo;
    const tieneSeries = Array.isArray(articulo.series) && articulo.series.length > 0 && !articulo.series_seleccionadas;
    const tieneLotes = Array.isArray(articulo.lotes) && articulo.lotes.length > 0 && !articulo.lotes_seleccionados;
    const tienePedimentos = Array.isArray(articulo.pedimentos_aduanales) && articulo.pedimentos_aduanales.length > 0 && !articulo.pedimentos_aduanales_seleccionados;

    if (tieneSeries) {
      this.mostrarModalSeries(articulo);
    } else if (tieneLotes) {
      this.mostrarModalLotes(articulo);
    } else if (tienePedimentos) {
      this.mostrarModalPedimentosAduanales(articulo);
    } else {
      this.agregarArticuloAlDesglose(articulo);
    }
  }

  agregarArticuloAlDesglose(articulo: any) {
    const arrayselectLotSerAdu: any = [];
    const cantidad: any = articulo.dataCantidad || 1;
    const valpromocion: any = '$0.00';
    const descuentos_seleccionados = (articulo.arrayDescuentos || []).filter((desc: any) => desc.seleccionado);

    if (articulo.identificador == 'Producto') {
      const txtExistenciaKardex: any = parseFloat(articulo.existKardex || 0);
      if (
        (articulo.series && articulo.series.length > 0) ||
        (articulo.lotes && articulo.lotes.length > 0) ||
        (articulo.pedimentos_aduanales && articulo.pedimentos_aduanales.length > 0)
      ) {
        let cantSelection = 0;

        if (articulo.series?.length > 0 && articulo.series_seleccionadas) {
          if (Array.isArray(articulo.series_seleccionadas)) {
            articulo.series_seleccionadas.forEach((serRow: any) => {
              cantSelection += parseFloat(serRow.serie_existencia || 0);
              arrayselectLotSerAdu.push(serRow.serie_token || serRow);
            });
          } else {
            const serObj = articulo.series.find((s: any) => s.serie_token === articulo.series_seleccionadas);
            cantSelection += parseFloat(serObj?.serie_existencia || 1);
            arrayselectLotSerAdu.push(articulo.series_seleccionadas);
          }
        }

        if (articulo.lotes?.length > 0 && articulo.lotes_seleccionados) {
          if (Array.isArray(articulo.lotes_seleccionados)) {
            articulo.lotes_seleccionados.forEach((lotRow: any) => {
              cantSelection += parseFloat(lotRow.lote_existencia || 0);
              arrayselectLotSerAdu.push(lotRow.lote_token || lotRow);
            });
          } else {
            const lotObj = articulo.lotes.find((l: any) => l.lote_token === articulo.lotes_seleccionados);
            cantSelection += parseFloat(lotObj?.lote_existencia || 1);
            arrayselectLotSerAdu.push(articulo.lotes_seleccionados);
          }
        }

        if (articulo.pedimentos_aduanales?.length > 0 && articulo.pedimentos_aduanales_seleccionados) {
          if (Array.isArray(articulo.pedimentos_aduanales_seleccionados)) {
            articulo.pedimentos_aduanales_seleccionados.forEach((pedimRow: any) => {
              cantSelection += parseFloat(pedimRow.pedimento_existencia || 0);
              arrayselectLotSerAdu.push(pedimRow.pedimento_token || pedimRow);
            });
          } else {
            const pedObj = articulo.pedimentos_aduanales.find((p: any) => p.pedimento_token === articulo.pedimentos_aduanales_seleccionados);
            cantSelection += parseFloat(pedObj?.pedimento_existencia || 1);
            arrayselectLotSerAdu.push(articulo.pedimentos_aduanales_seleccionados);
          }
        }

        if (cantSelection >= cantidad) {
          this._ventServ.getArticuloDetProd(arrayselectLotSerAdu, articulo.token_articulo, cantidad, articulo.importeTdescuento, descuentos_seleccionados, valpromocion, articulo.importePartida).subscribe(
            response => {
              if (response.status == 'success') {
                this.modelVenta.desgloseVenta.push(response.listaArticulos[0]);
                this.sumaImporteFunct();
              }
            },
            error => //console.log(error)
          );
        } else {
          Swal.fire({ position: 'top-end', icon: 'warning', title: 'Existencia insuficiente en serie/lote/pedimento seleccionado', showConfirmButton: false, timer: 2500 });
        }
      } else {
        if (txtExistenciaKardex >= cantidad) {
          this._ventServ.getArticuloDetProd([], articulo.token_articulo, cantidad, articulo.importeTdescuento, descuentos_seleccionados, valpromocion, articulo.importePartida).subscribe(
            response => {
              if (response.status == 'success') {
                this.modelVenta.desgloseVenta.push(response.listaArticulos[0]);
                this.sumaImporteFunct();
              }
            },
            error => //console.log(error)
          );
        } else {
          Swal.fire({ position: 'top-end', icon: 'warning', title: 'Existencia insuficiente en almacén', showConfirmButton: false, timer: 2500 });
        }
      }
    } else {
      this._ventServ.getArticuloServDet(articulo.token_articulo, cantidad, articulo.importeTdescuento, descuentos_seleccionados, valpromocion, articulo.importePartida).subscribe(
        response => {
          //console.log("respuesta correcta");
          //console.log(response);
          if (response.status == 'success') {

            this.modelVenta.desgloseVenta.push(response.listaArticulos);
            //console.log("respuesta correcta");
            this.sumaImporteFunct();
          }
        },
        error => //console.log(error)
      );
    }

    this.sumaImporteFunct();
    //this.divFormPagoGnral = true;
    //this.divLugarEntrega = true;
  }

  eliminaArticulo(position: number) {
    Swal.fire({
      title: this.translate.instant('swal_attenc'),
      text: this.translate.instant('swal_delete'),
      icon: 'warning',
      confirmButtonColor: '#388E3C',
      confirmButtonText: this.translate.instant('swal_yes_delete'),
      showCancelButton: true,
      cancelButtonColor: '#D32F2F',
      cancelButtonText: this.translate.instant('swal_cancel'),
    }).then((result) => {
      if (result.isConfirmed) {
        this.modelVenta.desgloseVenta.splice(position, 1);
        this.cd.detectChanges();
        this.sumaImporteFunct();
      }
    });
  }

  sumaImporteFunct() {
    let sumaSubtotal = 0;
    let sumaDescuento = 0;
    let sumaIva = 0;
    let sumaIsRetenido = 0;
    let sumaIvaRetenido = 0;
    let sumaIeps = 0;
    let sumaOtrosImpuFed = 0;
    let sumatrosImpuLocal = 0;
    let subImporte = 0;

    for (let i = 0; i < this.modelVenta.desgloseVenta.length; i++) {
      const precioVenta = String(this.modelVenta.desgloseVenta[i]['precioBase'] || '0').replace(/,/g, '');
      const cantidadVenta = parseFloat(this.modelVenta.desgloseVenta[i]['cantidad'] || 0);
      const descuentoVenta = String(this.modelVenta.desgloseVenta[i]['paramDescuento'] || '$0.00').replace('$', '').replace(/,/g, '');
      const valorIva = String(this.modelVenta.desgloseVenta[i]['clasificacionImpIva'] || '0').replace(/,/g, '');
      const valorIsRet = String(this.modelVenta.desgloseVenta[i]['clasificacionImpIsRet'] || '0').replace(/,/g, '');
      const valorIvaRet = String(this.modelVenta.desgloseVenta[i]['clasificacionImpIvaRet'] || '0').replace(/,/g, '');
      const valorIeps = String(this.modelVenta.desgloseVenta[i]['clasificacionImpIeps'] || '0').replace(/,/g, '');
      const valorOtroImpFed = String(this.modelVenta.desgloseVenta[i]['clasificacionImpOtrImpFed'] || '0').replace(/,/g, '');
      const valorOtroImpLoc = String(this.modelVenta.desgloseVenta[i]['clasificacionImpOtrImpLoc'] || '0').replace(/,/g, '');

      sumaSubtotal += (parseFloat(precioVenta) || 0) * (cantidadVenta || 0);
      sumaDescuento += parseFloat(descuentoVenta) || 0;
      sumaIva += parseFloat(valorIva) || 0;
      sumaIsRetenido += parseFloat(valorIsRet) || 0;
      sumaIvaRetenido += parseFloat(valorIvaRet) || 0;
      sumaIeps += parseFloat(valorIeps) || 0;
      sumaOtrosImpuFed += parseFloat(valorOtroImpFed) || 0;
      sumatrosImpuLocal += parseFloat(valorOtroImpLoc) || 0;
    }

    subImporte = Math.max(sumaSubtotal - sumaDescuento + sumaIva + sumaIeps + sumaOtrosImpuFed + sumatrosImpuLocal - sumaIsRetenido - sumaIvaRetenido, 0);

    this.modelVenta.totales_subtotal = numeral(sumaSubtotal).format('$0,0.00');
    this.modelVenta.totales_descuento = numeral(sumaDescuento).format('$0,0.00');
    this.modelVenta.totales_iva = numeral(sumaIva).format('$0,0.00');
    this.modelVenta.totales_isr_retenido = numeral(sumaIsRetenido).format('$0,0.00');
    this.modelVenta.totales_iva_retenido = numeral(sumaIvaRetenido).format('$0,0.00');
    this.modelVenta.totales_ieps = numeral(sumaIeps).format('$0,0.00');
    this.modelVenta.totales_otros_impu_fed = numeral(sumaOtrosImpuFed).format('$0,0.00');
    this.modelVenta.totales_otros_impu_local = numeral(sumatrosImpuLocal).format('$0,0.00');
    this.modelVenta.totales_total_format = numeral(subImporte).format('$0,0.00');
    this.modelVenta.totales_total_inside = Number(subImporte.toFixed(2));

    //if (this.tabFormaPagoActiva === '1') {
    //  this.creditoDatos.montoCredito = this.modelVenta.totales_total_inside;
    //}
    //this.sumaFormasPago();
  }
}
