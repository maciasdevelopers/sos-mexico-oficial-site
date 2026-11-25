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
  // Catálogos generales
  catalogo_monedas_api: any[] = [];
  venta_moneda_opcion: any = null;
  catalogoFormaPagoApi: any[] = [];
  catalogoMetodoPagoApi: any[] = [];
  listaBancosVent: any[] = [];
  listaCuentasBancariasEmpresa: any[] = [];
  listaMonederosEmpresa: any[] = [];
  listaEstablecimientos: any[] = [];

  tokenServProd: any = [];
  arrayTokenDescuento: any = [];
  arrayTokenImpuestos: any = [];
  articulos: any = [];
  arrayListaDescuentos: any = [];
  arrayListaPromociones: any = [];
  arrayListaImpuestos: any = [];

  // Gestión de Punto de Venta y Cajas
  vincularPuntoVenta: boolean = false;
  puntosVentaLista: any[] = [];
  puntoVentaSeleccionadoObj: any = null;
  puntosVentaToken: string = '';
  puntoVentaDetalle: any = null;

  datosCaja: any[] = [];
  listaCajasDisponibles: any[] = [];
  cajaSeleccionadaToken: string = '';
  cajaSeleccionadaObj: any = null;
  cajasVinculadasPV: any[] = [];
  cuentasBancariasPV: any[] = [];
  monederosPV: any[] = [];
  dispositivosPV: any[] = [];
  datosCajaAlmacenDir: any = '';

  // Modales artículos
  verSeriesArticulo: boolean = false;
  verLotesArticulo: boolean = false;
  verPedimentosArticulo: boolean = false;
  modalDescuentosVisible: boolean = false;
  modalPromocionesVisible: boolean = false;

  arrayDesgloseVenta: any[] = [];
  arrayvClientes: any[] = [];
  arrayListaPVentas: any[] = [];

  public newFolioVenta: string = '';
  public clienteVentaFolio: string = 'Público general';
  public clienteVentaToken: string = '---';
  public clienteVentaNombre: string = 'Público general';
  public clienteVentaRfc: string = 'XAXX010101000';
  public clienteVentaListaPrecios: string = 'Público general';
  public clienteVentaMonedaCode: string = 'MXN';
  public clienteVentaMonedaDecimales: string = '2';
  public clienteVentaTipoCambio: number = 1.00;
  public responsableEntrega: string = '';

  articulosParaVentaLista: any[] = [];

  articuloSeleccionado: any = null;
  descuentoSeleccionado: any = null;
  promocionSeleccionada: any = null;
  seriesSeleccionadas: any[] = [];
  lotesSeleccionados: any[] = [];
  pedimentosSeleccionados: any[] = [];

  divAltaVenta: boolean = false;
  divFormPagoGnral: boolean = true;
  divLugarEntrega: boolean = true;
  divTipoUsuario: boolean = true;

  // Totales de venta
  public txtsubtotalVenta: string = '$0.00';
  public txttotalDescuentoVenta: string = '$0.00';
  public txtiva: string = '$0.00';
  public txtisRetenido: string = '$0.00';
  public txtivaRetenido: string = '$0.00';
  public txtieps: string = '$0.00';
  public txtotrosImpuFed: string = '$0.00';
  public txtotrosImpuLocal: string = '$0.00';
  public txttotal: string = '$0.00';
  public totalVentaNumerico: number = 0;

  // Gestión de Formas de Cobro / Pago
  tabFormaPagoActiva: string = '0'; // '0': Contado, '1': Crédito, '2': Mixto
  metodoPagoSat: 'PUE' | 'PPD' = 'PUE';
  formaPagoSatSeleccionada: string = '';
  fechaOperacionCobro: string = new Date().toISOString().split('T')[0];

  // Visibilidad de secciones de cobro en Contado / Mixto
  mostrarEfectivo: boolean = true;
  mostrarCheque: boolean = false;
  mostrarValeDesp: boolean = false;
  mostrarTarjeta: boolean = false;
  mostrarTransferencia: boolean = false;
  mostrarMonedero: boolean = false;

  // Datos por método de pago
  montoEfectivo: number | null = null;
  listPagosCheque: PagoChequeItem[] = [];
  listPagosValeDesp: PagoValeDespensaItem[] = [];
  listPagosTarjeta: PagoTarjetaItem[] = [];
  listPagosTransferencia: PagoTransferenciaItem[] = [];
  listPagosMonedero: PagoMonederoItem[] = [];
  private nextPagoId = 1;

  // Datos de Crédito (y porción a crédito en Mixto)
  creditoDatos = {
    montoCredito: 0 as number | null,
    limiteCredito: null as number | null,
    diasPago: 30 as number | null,
    fechaVencimiento: '',
    bancoToken: '',
    bancoNombre: '',
    numeroContrato: '',
    numeroCuenta: '',
    numeroReferencia: '',
    clabeInterbancaria: '',
    observaciones: ''
  };

  // Compatibilidad con estructura previa
  arrayFormaPago: any[] = [];
  arrayEfectVent: any[] = [];
  arrayCheque: any[] = [];
  arrayValDesp: any[] = [];

  // Totales de pago
  public totalFpagoEfectivo: string = '$0.00';
  public totalFpagoCheque: string = '$0.00';
  public totalFpagoValeDesp: string = '$0.00';
  public totalFpagoTarjeta: string = '$0.00';
  public totalFpagoTransferencia: string = '$0.00';
  public totalFpagoMonedero: string = '$0.00';
  public totalFpagoCredito: string = '$0.00';

  public totalPagadoContadoNum: number = 0;
  public totalCreditoNum: number = 0;
  public totalCubiertoNum: number = 0;
  public restaNumerico: number = 0;
  public cambioNumerico: number = 0;

  public dinRecibido: string = '$0.00';
  public dinResta: string = '$0.00';
  public dinCambio: string = '$0.00';

  // Gestión de Lugar de Entrega
  modalidadEntrega: 'establecimiento' | 'domicilio_cp' | 'direccion_libre' | 'sin_envio' = 'establecimiento';
  listaDireccionesEntrega: any[] = [];
  direccionEstablecimientoToken: string = '';

  entregaDomicilio = {
    calle: '',
    noExterior: '',
    noInterior: '',
    codigoPostal: '',
    estado: '---',
    municipio: '---',
    colonias: [] as string[],
    coloniaSeleccionada: '',
    localidad: '',
    entreCalle: '',
    yCalle: '',
    referencia: ''
  };
  cpBuscando: boolean = false;
  cpNoEncontrado: boolean = false;

  entregaDireccionLibre: string = '';

  entregaLogistica = {
    personaRecibe: '',
    telefonoContacto: '',
    fechaEstimada: '',
    observaciones: ''
  };

  @ViewChild('vpgeneral') vpgeneral: ElementRef = {} as ElementRef;
  @ViewChild('divAltaVenta') divAltaVentaEl: ElementRef = {} as ElementRef;
  @ViewChild('divOperProdServ') divOperProdServ: ElementRef = {} as ElementRef;
  @ViewChild('divFormPagoGnral') divFormPagoGnralEl: ElementRef = {} as ElementRef;
  @ViewChild('divLugarEntrega') divLugarEntregaEl: ElementRef = {} as ElementRef;
  @ViewChild('btnVentaPreReg') btnVentaPreReg: ElementRef = {} as ElementRef;

  verPreViewVenta: boolean = false;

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
  ) {}

  ngOnInit(): void {
    this.preliminarVenta();
    this.listaArtParaVenta();
    this.listarMonedas();
    this.cargarCatalogosPagoYEntrega();
    this.calcularFechaVencimientoCredito();
  }

  cargarCatalogosPagoYEntrega(): void {
    this._fcobro.getApiFormaPago().subscribe({
      next: (res: any) => {
        if (res?.status === 'success') {
          this.catalogoFormaPagoApi = res.forma_pago || [];
        }
      },
      error: (err) => console.error('Error al cargar formas de pago SAT:', err)
    });

    this._metPago.getApiMetodoPago().subscribe({
      next: (res: any) => {
        if (res?.status === 'success') {
          this.catalogoMetodoPagoApi = res.metodo_pago || res.catalogo || [];
        }
      },
      error: (err) => console.error('Error al cargar métodos de pago SAT:', err)
    });

    this.bancosServ.getListaBancos().subscribe({
      next: (res: any) => {
        if (res?.status === 'success' && Array.isArray(res.banco)) {
          this.listaBancosVent = res.banco;
        } else {
          this.cargarBancosApiFallback();
        }
      },
      error: () => this.cargarBancosApiFallback()
    });

    this._cajServ.verListaCajas('all_partidas', '', '').subscribe({
      next: (res: any) => {
        if (res?.status === 'success') {
          this.listaCajasDisponibles = res.caja || [];
        }
      },
      error: (err) => console.error('Error al cargar cajas:', err)
    });

    this.cuentaBancServ.catCuentasBancariasMain('all_partidas', '', '').subscribe({
      next: (res: any) => {
        if (res?.status === 'success') {
          this.listaCuentasBancariasEmpresa = res.cuentas || [];
        }
      },
      error: (err) => console.error('Error al cargar cuentas bancarias:', err)
    });

    this.monederoServ.catalogoMonederosElect('all_partidas', '', '').subscribe({
      next: (res: any) => {
        if (res?.status === 'success') {
          this.listaMonederosEmpresa = res.monedero || [];
        }
      },
      error: (err) => console.error('Error al cargar monederos:', err)
    });

    this.estabServ.listaEstablecimientoscomplete().subscribe({
      next: (res: any) => {
        if (res?.status === 'success') {
          this.listaEstablecimientos = res.listaEstablecimientos || [];
          this.reconstruirDireccionesEntrega();
        }
      },
      error: (err) => console.error('Error al cargar establecimientos:', err)
    });

    this._cajServ.getresponsableCajaVentas().subscribe({
      next: (res: any) => {
        if (res?.status === 'success' && Array.isArray(res.caja) && res.caja.length > 0) {
          this.datosCaja = res.caja;
          this.responsableEntrega = res.caja[0].pers_token || '';
          if (!this.cajaSeleccionadaToken && res.caja[0].token_caja) {
            this.cajaSeleccionadaToken = res.caja[0].token_caja;
            this.cajaSeleccionadaObj = res.caja[0];
          }
          this.reconstruirDireccionesEntrega();
        }
      },
      error: (err) => console.error('Error al cargar responsable de caja:', err)
    });
  }

  private cargarBancosApiFallback(): void {
    this.bancosServ.getApiListaBancos().subscribe({
      next: (res: any) => {
        if (res?.status === 'success') {
          this.listaBancosVent = (res.catalogo || []).map((b: any) => ({
            c_token: b.clave || b.c_token,
            clave: b.clave,
            nombre_comercial: b.nombre_corto || b.razon_social || b.nombre_comercial
          }));
        }
      },
      error: (err) => console.error('Error al cargar catálogo bancos API:', err)
    });
  }

  preliminarVenta() {
    this._ventServ.folioNewVenta().subscribe(
      response => {
        if (response.status == 'success') {
          this.newFolioVenta = response.folioNV;
        }
      },
      error => console.log(error)
    );
  }

  listaArtParaVenta() {
    this._ventServ.listaArticulos().subscribe(
      response => {
        if (response.status == 'success') {
          this.articulosParaVentaLista = response.listaArticulos || [];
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
            this.clienteVentaMonedaCode = mxn.code;
            this.clienteVentaMonedaDecimales = mxn.decimales || '2';
            this.clienteVentaTipoCambio = 1.00;
          }
        }
      },
      error => console.log(error)
    );
  }

  selectMonedaVenta(opcion: any) {
    const selectedMonedaCode = document.getElementById('selectedMonedaCode');
    if (!opcion) {
      this.clienteVentaMonedaCode = '';
      this.clienteVentaMonedaDecimales = '2';
      this.clienteVentaTipoCambio = 0;
      this.validator.errorSelectBrowser(selectedMonedaCode);
      return;
    }
    const mnd = this.catalogo_monedas_api.find((row: any) => row._filtro_busqueda === opcion._filtro_busqueda);
    this.clienteVentaMonedaCode = mnd ? mnd.code : '';
    this.clienteVentaMonedaDecimales = mnd ? mnd.decimales : '2';
    this.clienteVentaTipoCambio = mnd && mnd.code == 'MXN' ? 1.00 : 1.00;
    mnd ? this.validator.correctoSelectBrowser(selectedMonedaCode) : this.validator.errorSelectBrowser(selectedMonedaCode);
  }

  changeTipoCambioVenta(event: any) {
    const val = parseFloat(event.value);
    const validacion = event.value != '' && !isNaN(val) && val > 0;
    this.clienteVentaTipoCambio = validacion ? val : 0;
    validacion ? this.validator.correctoInputRow(event) : this.validator.errorInputRow(event);
  }

  // ===== Artículos, Series, Lotes, Pedimentos, Descuentos, Promociones =====
  mostrarModalSeries(articulo: any) {
    this.articuloSeleccionado = articulo;
    this.seriesSeleccionadas = [];
    this.verSeriesArticulo = true;
  }

  confirmarSeries() {
    this.verSeriesArticulo = false;
    this.agregarArticuloAlDesglose(this.articuloSeleccionado);
  }

  mostrarModalLotes(articulo: any) {
    this.articuloSeleccionado = articulo;
    this.lotesSeleccionados = [];
    this.verLotesArticulo = true;
  }

  confirmarLotes() {
    this.verLotesArticulo = false;
    this.agregarArticuloAlDesglose(this.articuloSeleccionado);
  }

  mostrarModalPedimentosAduanales(articulo: any) {
    this.articuloSeleccionado = articulo;
    this.pedimentosSeleccionados = [];
    this.verPedimentosArticulo = true;
  }

  confirmarPedimentos() {
    this.verPedimentosArticulo = false;
    this.agregarArticuloAlDesglose(this.articuloSeleccionado);
  }

  mostrarModalDescuentos(articulo: any) {
    this.articuloSeleccionado = articulo;
    this.modalDescuentosVisible = true;
  }

  mostrarModalPromociones(producto: any) {
    this.articuloSeleccionado = producto;
    this.promocionSeleccionada = producto;
    this.modalPromocionesVisible = true;
  }

  cantidadKeyup(event: any, listaPVentas: any) {
    const validacion = event.value != '' && this.validator.filtroNum(event.value) && parseFloat(event.value) > 0;
    listaPVentas.dataCantidad = validacion ? parseFloat(event.value) : 0;
    validacion ? this.validator.correctoInputRow(event) : this.validator.errorInputRow(event);
    if (validacion) {
      this.operacionVentaPartida(listaPVentas);
    } else {
      listaPVentas.importePartida = '0.00';
    }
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
        this.arrayTokenDescuento[i] = descS.token_descuentos;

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
                this.arrayDesgloseVenta.push(response.listaArticulos[0]);
                this.sumaImporteFunct();
              }
            },
            error => console.log(error)
          );
        } else {
          Swal.fire({ position: 'top-end', icon: 'warning', title: 'Existencia insuficiente en serie/lote/pedimento seleccionado', showConfirmButton: false, timer: 2500 });
        }
      } else {
        if (txtExistenciaKardex >= cantidad) {
          this._ventServ.getArticuloDetProd([], articulo.token_articulo, cantidad, articulo.importeTdescuento, descuentos_seleccionados, valpromocion, articulo.importePartida).subscribe(
            response => {
              if (response.status == 'success') {
                this.arrayDesgloseVenta.push(response.listaArticulos[0]);
                this.sumaImporteFunct();
              }
            },
            error => console.log(error)
          );
        } else {
          Swal.fire({ position: 'top-end', icon: 'warning', title: 'Existencia insuficiente en almacén', showConfirmButton: false, timer: 2500 });
        }
      }
    } else {
      this._ventServ.getArticuloServDet(articulo.token_articulo, cantidad, articulo.importeTdescuento, descuentos_seleccionados, valpromocion, articulo.importePartida).subscribe(
        response => {
          if (response.status == 'success') {
            this.arrayDesgloseVenta.push(response.listaArticulos[0]);
            this.sumaImporteFunct();
          }
        },
        error => console.log(error)
      );
    }

    this.sumaImporteFunct();
    this.divFormPagoGnral = true;
    this.divLugarEntrega = true;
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
        this.arrayDesgloseVenta.splice(position, 1);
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

    for (let i = 0; i < this.arrayDesgloseVenta.length; i++) {
      const precioVenta = String(this.arrayDesgloseVenta[i]['precioBase'] || '0').replace(/,/g, '');
      const cantidadVenta = parseFloat(this.arrayDesgloseVenta[i]['cantidad'] || 0);
      const descuentoVenta = String(this.arrayDesgloseVenta[i]['paramDescuento'] || '$0.00').replace('$', '').replace(/,/g, '');
      const valorIva = String(this.arrayDesgloseVenta[i]['clasificacionImpIva'] || '0').replace(/,/g, '');
      const valorIsRet = String(this.arrayDesgloseVenta[i]['clasificacionImpIsRet'] || '0').replace(/,/g, '');
      const valorIvaRet = String(this.arrayDesgloseVenta[i]['clasificacionImpIvaRet'] || '0').replace(/,/g, '');
      const valorIeps = String(this.arrayDesgloseVenta[i]['clasificacionImpIeps'] || '0').replace(/,/g, '');
      const valorOtroImpFed = String(this.arrayDesgloseVenta[i]['clasificacionImpOtrImpFed'] || '0').replace(/,/g, '');
      const valorOtroImpLoc = String(this.arrayDesgloseVenta[i]['clasificacionImpOtrImpLoc'] || '0').replace(/,/g, '');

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

    this.txtsubtotalVenta = numeral(sumaSubtotal).format('$0,0.00');
    this.txttotalDescuentoVenta = numeral(sumaDescuento).format('$0,0.00');
    this.txtiva = numeral(sumaIva).format('$0,0.00');
    this.txtisRetenido = numeral(sumaIsRetenido).format('$0,0.00');
    this.txtivaRetenido = numeral(sumaIvaRetenido).format('$0,0.00');
    this.txtieps = numeral(sumaIeps).format('$0,0.00');
    this.txtotrosImpuFed = numeral(sumaOtrosImpuFed).format('$0,0.00');
    this.txtotrosImpuLocal = numeral(sumatrosImpuLocal).format('$0,0.00');
    this.txttotal = numeral(subImporte).format('$0,0.00');
    this.totalVentaNumerico = Number(subImporte.toFixed(2));

    if (this.tabFormaPagoActiva === '1') {
      this.creditoDatos.montoCredito = this.totalVentaNumerico;
    }
    this.sumaFormasPago();
  }

  // ===== Gestión de Punto de Venta y Cajas =====
  decideActivarPuntoVenta(event: any) {
    this.vincularPuntoVenta = !!event.checked;
    if (this.vincularPuntoVenta) {
      this.listaPuntosDeVentaActivos();
    } else {
      this.puntoVentaSeleccionadoObj = null;
      this.puntosVentaToken = '';
      this.puntoVentaDetalle = null;
      this.cajasVinculadasPV = [];
      this.cuentasBancariasPV = [];
      this.monederosPV = [];
      this.dispositivosPV = [];
      this.reconstruirDireccionesEntrega();
    }
  }

  listaPuntosDeVentaActivos() {
    this.pvserv.catalogoPuntoDeVenta('all_partidas', '', '').subscribe({
      next: (response) => {
        if (response.status === 'success') {
          this.puntosVentaLista = response.catalogo || [];
          this.cd.detectChanges();
        } else {
          this.puntosVentaLista = [];
        }
      },
      error: (err) => {
        console.error('Error al cargar puntos de venta:', err);
        this.puntosVentaLista = [];
      }
    });
  }

  selectPuntoDeVenta(pvSelected: any) {
    const selectedPuntoVenta = document.getElementById('selectedPuntoVenta');
    if (!pvSelected) {
      this.puntosVentaToken = '';
      this.puntoVentaDetalle = null;
      this.cajasVinculadasPV = [];
      this.cuentasBancariasPV = [];
      this.monederosPV = [];
      this.dispositivosPV = [];
      this.validator.errorSelectBrowser(selectedPuntoVenta);
      return;
    }

    this.puntosVentaToken = pvSelected.token_puntodeventa || '';
    this.validator.correctoSelectBrowser(selectedPuntoVenta);

    if (this.puntosVentaToken) {
      this.pvserv.verPuntoVenta(this.puntosVentaToken).subscribe({
        next: (response: any) => {
          if (response?.status === 'success' && Array.isArray(response.puntoVenta) && response.puntoVenta.length > 0) {
            const pvta = response.puntoVenta[0];
            this.puntoVentaDetalle = pvta;
            this.cajasVinculadasPV = pvta.cajas_vinculadas || [];
            this.cuentasBancariasPV = pvta.cuentas_banc_vinculadas || [];
            this.monederosPV = pvta.monederos_electr_vinculados || [];
            this.dispositivosPV = pvta.dispositivos_vinculados || [];

            if (pvta.pv_responsable_token) {
              this.responsableEntrega = pvta.pv_responsable_token;
            }
            if (pvta.pv_direccion_token) {
              this.datosCajaAlmacenDir = pvta.pv_direccion_token;
              if (this.modalidadEntrega === 'establecimiento') {
                this.direccionEstablecimientoToken = pvta.pv_direccion_token;
              }
            }
            if (this.cajasVinculadasPV.length > 0) {
              this.seleccionarCajaOperacion(this.cajasVinculadasPV[0]);
            }
            this.reconstruirDireccionesEntrega();
            this.cd.detectChanges();
          }
        },
        error: (err) => console.error('Error al obtener detalle de punto de venta:', err)
      });
    }

    this.listarCajas();
  }

  listarCajas() {
    this._cajServ.getresponsableCajaVentas().subscribe(
      response => {
        if (response.status == 'success' && Array.isArray(response.caja) && response.caja.length > 0) {
          this.datosCaja = response.caja;
          if (!this.datosCajaAlmacenDir) {
            this.datosCajaAlmacenDir = response.caja[0].token_almacen || response.caja[0].token_direccion || '';
          }
          if (!this.responsableEntrega) {
            this.responsableEntrega = response.caja[0].pers_token || '';
          }
          if (!this.cajaSeleccionadaToken) {
            this.cajaSeleccionadaToken = response.caja[0].token_caja || '';
            this.cajaSeleccionadaObj = response.caja[0];
          }
          this.reconstruirDireccionesEntrega();
        }
      },
      error => console.log(error)
    );
  }

  seleccionarCajaOperacion(caja: any): void {
    if (!caja) {
      this.cajaSeleccionadaToken = '';
      this.cajaSeleccionadaObj = null;
      return;
    }
    this.cajaSeleccionadaToken = caja.token_caja || '';
    this.cajaSeleccionadaObj = caja;
    if (caja.token_almacen) {
      this.datosCajaAlmacenDir = caja.token_almacen;
    }
  }

  onChangeCajaDirecta(cajaToken: string): void {
    const encontrada = this.cajasActivasParaSelector.find((c: any) => c.token_caja === cajaToken);
    this.seleccionarCajaOperacion(encontrada || null);
  }

  get cajasActivasParaSelector(): any[] {
    if (this.vincularPuntoVenta && this.cajasVinculadasPV.length > 0) {
      return this.cajasVinculadasPV;
    }
    return this.listaCajasDisponibles.length > 0 ? this.listaCajasDisponibles : this.datosCaja;
  }

  get cuentasBancariasParaCobro(): any[] {
    if (this.vincularPuntoVenta && this.cuentasBancariasPV.length > 0) {
      return this.cuentasBancariasPV;
    }
    return this.listaCuentasBancariasEmpresa;
  }

  get monederosParaCobro(): any[] {
    if (this.vincularPuntoVenta && this.monederosPV.length > 0) {
      return this.monederosPV;
    }
    return this.listaMonederosEmpresa;
  }

  // ===== Gestión de Formas de Cobro / Pago =====
  onCambioTabFormaPago(nuevoTab: string | number | undefined): void {
    const tabStr = String(nuevoTab ?? '0');
    this.tabFormaPagoActiva = tabStr;
    if (tabStr === '0') {
      this.metodoPagoSat = 'PUE';
      this.creditoDatos.montoCredito = 0;
    } else if (tabStr === '1') {
      this.metodoPagoSat = 'PPD';
      this.creditoDatos.montoCredito = this.totalVentaNumerico;
      this.calcularFechaVencimientoCredito();
    } else {
      this.metodoPagoSat = 'PPD';
      this.calcularFechaVencimientoCredito();
    }
    this.sumaFormasPago();
  }

  toggleMedioCobro(medio: 'efectivo' | 'cheque' | 'vale' | 'tarjeta' | 'transferencia' | 'monedero'): void {
    switch (medio) {
      case 'efectivo':
        this.mostrarEfectivo = !this.mostrarEfectivo;
        if (!this.mostrarEfectivo) {
          this.montoEfectivo = null;
        }
        break;
      case 'cheque':
        this.mostrarCheque = !this.mostrarCheque;
        if (this.mostrarCheque && this.listPagosCheque.length === 0) {
          this.agregarFilaCheque();
        }
        break;
      case 'vale':
        this.mostrarValeDesp = !this.mostrarValeDesp;
        if (this.mostrarValeDesp && this.listPagosValeDesp.length === 0) {
          this.agregarFilaVale();
        }
        break;
      case 'tarjeta':
        this.mostrarTarjeta = !this.mostrarTarjeta;
        if (this.mostrarTarjeta && this.listPagosTarjeta.length === 0) {
          this.agregarFilaTarjeta();
        }
        break;
      case 'transferencia':
        this.mostrarTransferencia = !this.mostrarTransferencia;
        if (this.mostrarTransferencia && this.listPagosTransferencia.length === 0) {
          this.agregarFilaTransferencia();
        }
        break;
      case 'monedero':
        this.mostrarMonedero = !this.mostrarMonedero;
        if (this.mostrarMonedero && this.listPagosMonedero.length === 0) {
          this.agregarFilaMonedero();
        }
        break;
    }
    this.sumaFormasPago();
  }

  // Efectivo
  cobrarEfectivoExacto(): void {
    const otrosPagos = this.totalPagadoContadoNum - (Number(this.montoEfectivo) || 0);
    const pendiente = Math.max(this.totalVentaNumerico - otrosPagos, 0);
    this.montoEfectivo = Number(pendiente.toFixed(2));
    this.mostrarEfectivo = true;
    this.sumaFormasPago();
  }

  limpiarPagoEfectivo(): void {
    this.montoEfectivo = null;
    this.sumaFormasPago();
  }

  onChangeMontoEfectivo(): void {
    this.sumaFormasPago();
  }

  // Cheques
  agregarFilaCheque(): void {
    this.mostrarCheque = true;
    this.listPagosCheque = [
      ...this.listPagosCheque,
      {
        id: this.nextPagoId++,
        fecha: new Date().toISOString().split('T')[0],
        numCheque: '',
        banco: '',
        titular: '',
        monto: null
      }
    ];
  }

  eliminarFilaCheque(index: number): void {
    Swal.fire({
      title: this.translate.instant('swal_attenc'),
      text: '¿Desea eliminar este cheque del desglose de cobro?',
      icon: 'warning',
      confirmButtonColor: '#388E3C',
      confirmButtonText: 'Sí, eliminar',
      showCancelButton: true,
      cancelButtonColor: '#D32F2F',
      cancelButtonText: 'Cancelar'
    }).then((result) => {
      if (result.isConfirmed) {
        this.listPagosCheque.splice(index, 1);
        this.listPagosCheque = [...this.listPagosCheque];
        this.sumaFormasPago();
      }
    });
  }

  // Vales de despensa
  agregarFilaVale(): void {
    this.mostrarValeDesp = true;
    this.listPagosValeDesp = [
      ...this.listPagosValeDesp,
      { id: this.nextPagoId++, referencia: '', emisor: '', monto: null }
    ];
  }

  eliminarFilaVale(index: number): void {
    Swal.fire({
      title: this.translate.instant('swal_attenc'),
      text: '¿Desea eliminar este vale de despensa?',
      icon: 'warning',
      confirmButtonColor: '#388E3C',
      confirmButtonText: 'Sí, eliminar',
      showCancelButton: true,
      cancelButtonColor: '#D32F2F',
      cancelButtonText: 'Cancelar'
    }).then((result) => {
      if (result.isConfirmed) {
        this.listPagosValeDesp.splice(index, 1);
        this.listPagosValeDesp = [...this.listPagosValeDesp];
        this.sumaFormasPago();
      }
    });
  }

  // Tarjeta crédito/débito
  agregarFilaTarjeta(): void {
    this.mostrarTarjeta = true;
    const dispDefault = this.dispositivosPV.length > 0 ? `${this.dispositivosPV[0].folio} ${this.dispositivosPV[0].alias}` : '';
    this.listPagosTarjeta = [
      ...this.listPagosTarjeta,
      {
        id: this.nextPagoId++,
        tipo: 'debito',
        dispositivo: dispDefault,
        banco: '',
        numCuentaTarjeta: '',
        titular: '',
        autorizacion: '',
        monto: null
      }
    ];
  }

  eliminarFilaTarjeta(index: number): void {
    Swal.fire({
      title: this.translate.instant('swal_attenc'),
      text: '¿Desea eliminar este pago con tarjeta?',
      icon: 'warning',
      confirmButtonColor: '#388E3C',
      confirmButtonText: 'Sí, eliminar',
      showCancelButton: true,
      cancelButtonColor: '#D32F2F',
      cancelButtonText: 'Cancelar'
    }).then((result) => {
      if (result.isConfirmed) {
        this.listPagosTarjeta.splice(index, 1);
        this.listPagosTarjeta = [...this.listPagosTarjeta];
        this.sumaFormasPago();
      }
    });
  }

  // Transferencia electrónica
  agregarFilaTransferencia(): void {
    this.mostrarTransferencia = true;
    const ctaDefault = this.cuentasBancariasParaCobro.length > 0 ? this.cuentasBancariasParaCobro[0] : null;
    this.listPagosTransferencia = [
      ...this.listPagosTransferencia,
      {
        id: this.nextPagoId++,
        cuentaReceptoraToken: ctaDefault?.token_cuenta || '',
        cuentaReceptoraLabel: ctaDefault ? `${ctaDefault.banco_nombre_comercial || ''} - ${ctaDefault.cuenta_bancaria || ''}` : '',
        bancoOperador: '',
        cuentaOrigen: '',
        clabeOrigen: '',
        claveRastreo: '',
        fecha: new Date().toISOString().split('T')[0],
        monto: null
      }
    ];
  }

  onSelectCuentaReceptoraTransfer(item: PagoTransferenciaItem, tokenCuenta: string): void {
    const cta = this.cuentasBancariasParaCobro.find((c: any) => c.token_cuenta === tokenCuenta);
    item.cuentaReceptoraToken = tokenCuenta || '';
    item.cuentaReceptoraLabel = cta ? `${cta.folio_cuenta || ''} ${cta.banco_nombre_comercial || ''} - ${cta.cuenta_bancaria || ''}`.trim() : '';
  }

  eliminarFilaTransferencia(index: number): void {
    Swal.fire({
      title: this.translate.instant('swal_attenc'),
      text: '¿Desea eliminar esta transferencia?',
      icon: 'warning',
      confirmButtonColor: '#388E3C',
      confirmButtonText: 'Sí, eliminar',
      showCancelButton: true,
      cancelButtonColor: '#D32F2F',
      cancelButtonText: 'Cancelar'
    }).then((result) => {
      if (result.isConfirmed) {
        this.listPagosTransferencia.splice(index, 1);
        this.listPagosTransferencia = [...this.listPagosTransferencia];
        this.sumaFormasPago();
      }
    });
  }

  // Monedero electrónico
  agregarFilaMonedero(): void {
    this.mostrarMonedero = true;
    const monDefault = this.monederosParaCobro.length > 0 ? this.monederosParaCobro[0] : null;
    this.listPagosMonedero = [
      ...this.listPagosMonedero,
      {
        id: this.nextPagoId++,
        monederoToken: monDefault?.token_cuentaMon || '',
        monederoNombre: monDefault?.plataforma_electronica || monDefault?.monedero || '',
        numCuenta: monDefault?.cuenta_monedero || monDefault?.cuenta_frontend || '',
        titular: '',
        referencia: '',
        monto: null
      }
    ];
  }

  onSelectMonederoItem(item: PagoMonederoItem, tokenMon: string): void {
    const mon = this.monederosParaCobro.find((m: any) => m.token_cuentaMon === tokenMon);
    item.monederoToken = tokenMon || '';
    item.monederoNombre = mon?.plataforma_electronica || mon?.monedero || '';
    if (mon && !item.numCuenta) {
      item.numCuenta = mon.cuenta_monedero || mon.cuenta_frontend || '';
    }
  }

  eliminarFilaMonedero(index: number): void {
    Swal.fire({
      title: this.translate.instant('swal_attenc'),
      text: '¿Desea eliminar este pago con monedero electrónico?',
      icon: 'warning',
      confirmButtonColor: '#388E3C',
      confirmButtonText: 'Sí, eliminar',
      showCancelButton: true,
      cancelButtonColor: '#D32F2F',
      cancelButtonText: 'Cancelar'
    }).then((result) => {
      if (result.isConfirmed) {
        this.listPagosMonedero.splice(index, 1);
        this.listPagosMonedero = [...this.listPagosMonedero];
        this.sumaFormasPago();
      }
    });
  }

  // Crédito & Mixto
  calcularFechaVencimientoCredito(): void {
    const dias = Number(this.creditoDatos.diasPago) || 0;
    const base = this.fechaOperacionCobro ? new Date(this.fechaOperacionCobro + 'T00:00:00') : new Date();
    base.setDate(base.getDate() + dias);
    this.creditoDatos.fechaVencimiento = base.toISOString().split('T')[0];
  }

  enviarRestanteACredito(): void {
    const restante = Math.max(this.totalVentaNumerico - this.totalPagadoContadoNum, 0);
    this.creditoDatos.montoCredito = Number(restante.toFixed(2));
    this.sumaFormasPago();
  }

  onSelectBancoCredito(bancoVal: string): void {
    const bank = this.listaBancosVent.find((b: any) => b.nombre_comercial === bancoVal || b.c_token === bancoVal);
    this.creditoDatos.bancoToken = bank?.c_token || '';
    this.creditoDatos.bancoNombre = bank?.nombre_comercial || bancoVal || '';
  }

  // Cálculo unificado de formas de pago
  sumaFormasPago() {
    const efectivoNum = this.tabFormaPagoActiva === '1' ? 0 : Math.max(Number(this.montoEfectivo) || 0, 0);
    const chequesNum = this.tabFormaPagoActiva === '1'
      ? 0
      : this.listPagosCheque.reduce((acc, item) => acc + Math.max(Number(item.monto) || 0, 0), 0);
    const valesNum = this.tabFormaPagoActiva === '1'
      ? 0
      : this.listPagosValeDesp.reduce((acc, item) => acc + Math.max(Number(item.monto) || 0, 0), 0);
    const tarjetaNum = this.tabFormaPagoActiva === '1'
      ? 0
      : this.listPagosTarjeta.reduce((acc, item) => acc + Math.max(Number(item.monto) || 0, 0), 0);
    const transferNum = this.tabFormaPagoActiva === '1'
      ? 0
      : this.listPagosTransferencia.reduce((acc, item) => acc + Math.max(Number(item.monto) || 0, 0), 0);
    const monederoNum = this.tabFormaPagoActiva === '1'
      ? 0
      : this.listPagosMonedero.reduce((acc, item) => acc + Math.max(Number(item.monto) || 0, 0), 0);

    const creditoNum = this.tabFormaPagoActiva === '0'
      ? 0
      : Math.max(Number(this.creditoDatos.montoCredito) || 0, 0);

    this.totalPagadoContadoNum = Number((efectivoNum + chequesNum + valesNum + tarjetaNum + transferNum + monederoNum).toFixed(2));
    this.totalCreditoNum = Number(creditoNum.toFixed(2));
    this.totalCubiertoNum = Number((this.totalPagadoContadoNum + this.totalCreditoNum).toFixed(2));

    this.totalFpagoEfectivo = numeral(efectivoNum).format('$0,0.00');
    this.totalFpagoCheque = numeral(chequesNum).format('$0,0.00');
    this.totalFpagoValeDesp = numeral(valesNum).format('$0,0.00');
    this.totalFpagoTarjeta = numeral(tarjetaNum).format('$0,0.00');
    this.totalFpagoTransferencia = numeral(transferNum).format('$0,0.00');
    this.totalFpagoMonedero = numeral(monederoNum).format('$0,0.00');
    this.totalFpagoCredito = numeral(creditoNum).format('$0,0.00');

    const diff = Number((this.totalCubiertoNum - this.totalVentaNumerico).toFixed(2));
    this.restaNumerico = diff < 0 ? Math.abs(diff) : 0;
    this.cambioNumerico = diff > 0 ? diff : 0;

    this.dinRecibido = numeral(this.totalPagadoContadoNum).format('$0,0.00');
    this.dinResta = numeral(this.restaNumerico).format('$0,0.00');
    this.dinCambio = numeral(this.cambioNumerico).format('$0,0.00');

    this.sincronizarArrayFormaPago(efectivoNum);
  }

  private sincronizarArrayFormaPago(efectivoNum: number): void {
    this.arrayEfectVent = efectivoNum > 0 ? [numeral(efectivoNum).format('$0,0.00')] : [];
    this.arrayCheque = this.listPagosCheque
      .filter(c => (Number(c.monto) || 0) > 0)
      .map(c => [{
        txtDateCheque: c.fecha,
        txtNumRefCheque: c.numCheque,
        txtBancoCheque: c.banco,
        txtTitularCheque: c.titular,
        montoChque: numeral(c.monto).format('$0,0.00')
      }]);
    this.arrayValDesp = this.listPagosValeDesp
      .filter(v => (Number(v.monto) || 0) > 0)
      .map(v => [{
        txtNumRefValDesp: v.referencia,
        emisor: v.emisor,
        montoVale: numeral(v.monto).format('$0,0.00')
      }]);

    this.arrayFormaPago = [
      this.arrayEfectVent,
      this.arrayCheque,
      this.arrayValDesp,
      this.listPagosTarjeta.filter(t => (Number(t.monto) || 0) > 0),
      this.listPagosTransferencia.filter(t => (Number(t.monto) || 0) > 0),
      this.listPagosMonedero.filter(m => (Number(m.monto) || 0) > 0),
      this.totalCreditoNum > 0 ? { ...this.creditoDatos, metodoPagoSat: this.metodoPagoSat } : null,
      {
        modalidad: this.tabFormaPagoActiva === '0' ? 'contado' : this.tabFormaPagoActiva === '1' ? 'credito' : 'mixto',
        metodo_pago_sat: this.metodoPagoSat,
        forma_pago_sat: this.formaPagoSatSeleccionada,
        fecha_operacion: this.fechaOperacionCobro,
        punto_venta_token: this.puntosVentaToken,
        caja_token: this.cajaSeleccionadaToken,
        total_contado: this.totalPagadoContadoNum,
        total_credito: this.totalCreditoNum,
        cambio: this.cambioNumerico
      }
    ];
  }

  todoPagoVenta() {
    this.sumaFormasPago();
  }

  // ===== Gestión de Lugar de Entrega =====
  reconstruirDireccionesEntrega(): void {
    const map = new Map<string, any>();

    (this.datosCaja || []).forEach((c: any) => {
      const token = c.token_almacen || c.token_direccion || c.token_caja;
      if (token && !map.has(token)) {
        map.set(token, {
          token,
          origen: 'Caja / Sucursal',
          alias: c.caja || c.caja_alias || 'Punto de entrega',
          direccion: c.dir_completa || 'Dirección no especificada'
        });
      }
    });

    (this.listaEstablecimientos || []).forEach((est: any) => {
      const token = est.token_establecimiento;
      const dir = est.estab_ubicacion_pais === 'Mx'
        ? `${est.colonia_main || ''} CP.${est.c_postal_main || ''}, ${est.municipio_main || ''}, ${est.estado_main || ''}`.trim()
        : `${est.dir_completa || ''}, CP.${est.cod_postalext || ''}, ${est.pais_nombre || ''}`.trim();
      if (token && !map.has(token)) {
        map.set(token, {
          token,
          origen: 'Establecimiento',
          alias: `${est.estab_folio || ''} ${est.estab_alias || ''}`.trim(),
          direccion: dir || est.estab_alias || 'Sin dirección'
        });
      }
    });

    this.listaDireccionesEntrega = Array.from(map.values());
    if (!this.direccionEstablecimientoToken && this.listaDireccionesEntrega.length > 0) {
      this.direccionEstablecimientoToken = this.listaDireccionesEntrega[0].token;
      this.datosCajaAlmacenDir = this.direccionEstablecimientoToken;
    }
  }

  cambiarModalidadEntrega(mod: 'establecimiento' | 'domicilio_cp' | 'direccion_libre' | 'sin_envio'): void {
    this.modalidadEntrega = mod;
  }

  onSelectDireccionEstablecimiento(token: string): void {
    this.direccionEstablecimientoToken = token;
    this.datosCajaAlmacenDir = token;
  }

  buscaCodPostalDipomex(event: any): void {
    const cp = String(event?.value || '').trim();
    this.entregaDomicilio.codigoPostal = cp;
    this.cpNoEncontrado = false;

    if (cp.length === 5 && this.validator.filtroNumericoCPostal(cp)) {
      this.validator.correctoInputRow(event);
      this.cpBuscando = true;
      this.dirServ.postCodPostalDipomex(cp).subscribe({
        next: (response: any) => {
          this.cpBuscando = false;
          if (response?.status === 'success' && response.cod_postal) {
            this.entregaDomicilio.estado = `${response.cod_postal.estado || ''} (${response.cod_postal.estado_abreviatura || ''})`.trim();
            this.entregaDomicilio.municipio = response.cod_postal.municipio && response.cod_postal.municipio !== '---'
              ? response.cod_postal.municipio
              : this.translate.instant('unk_nown');
            this.entregaDomicilio.colonias = response.cod_postal.colonias || [];
            this.entregaDomicilio.coloniaSeleccionada = this.entregaDomicilio.colonias.length === 1
              ? this.entregaDomicilio.colonias[0]
              : '';
          } else {
            this.cpNoEncontrado = true;
            this.entregaDomicilio.colonias = [];
            this.entregaDomicilio.coloniaSeleccionada = '';
            this.entregaDomicilio.estado = 'No encontrado (captura manual)';
            this.entregaDomicilio.municipio = 'No encontrado (captura manual)';
          }
          this.cd.detectChanges();
        },
        error: () => {
          this.cpBuscando = false;
          this.cpNoEncontrado = true;
        }
      });
    } else if (cp.length > 0) {
      this.validator.errorInputRow(event);
    }
  }

  seleccionaColoniaCPDipomex(colonia: string): void {
    this.entregaDomicilio.coloniaSeleccionada = colonia;
  }

  limpiarFormularioDomicilio(): void {
    this.entregaDomicilio = {
      calle: '',
      noExterior: '',
      noInterior: '',
      codigoPostal: '',
      estado: '---',
      municipio: '---',
      colonias: [],
      coloniaSeleccionada: '',
      localidad: '',
      entreCalle: '',
      yCalle: '',
      referencia: ''
    };
    this.cpNoEncontrado = false;
  }

  get resumenDireccionEntrega(): string {
    if (this.modalidadEntrega === 'sin_envio') {
      return 'Entrega inmediata en mostrador / servicio digital (sin envío)';
    }
    if (this.modalidadEntrega === 'establecimiento') {
      const dir = this.listaDireccionesEntrega.find(d => d.token === this.direccionEstablecimientoToken);
      return dir ? `${dir.alias}: ${dir.direccion}` : 'Sin establecimiento seleccionado';
    }
    if (this.modalidadEntrega === 'domicilio_cp') {
      const partes = [
        this.entregaDomicilio.calle,
        this.entregaDomicilio.noExterior ? `Ext. ${this.entregaDomicilio.noExterior}` : '',
        this.entregaDomicilio.noInterior ? `Int. ${this.entregaDomicilio.noInterior}` : '',
        this.entregaDomicilio.coloniaSeleccionada ? `Col. ${this.entregaDomicilio.coloniaSeleccionada}` : '',
        this.entregaDomicilio.codigoPostal ? `CP ${this.entregaDomicilio.codigoPostal}` : '',
        this.entregaDomicilio.municipio !== '---' ? this.entregaDomicilio.municipio : '',
        this.entregaDomicilio.estado !== '---' ? this.entregaDomicilio.estado : ''
      ].filter(Boolean);
      return partes.length > 0 ? partes.join(', ') : 'Domicilio incompleto';
    }
    return this.entregaDireccionLibre?.trim() || 'Sin dirección capturada';
  }

  get puedePrevisualizarVenta(): boolean {
    if (this.arrayDesgloseVenta.length === 0) return false;
    if (!this.clienteVentaMonedaCode || this.clienteVentaTipoCambio <= 0) return false;
    if (this.totalVentaNumerico > 0 && this.restaNumerico > 0) return false;
    return true;
  }

  abrirPrevisualizacionVenta(): void {
    if (this.arrayDesgloseVenta.length === 0) {
      Swal.fire({ position: 'top-end', icon: 'warning', title: 'Agrega al menos un producto o servicio a la venta', showConfirmButton: false, timer: 2500 });
      return;
    }
    if (this.restaNumerico > 0) {
      Swal.fire({
        position: 'top-end',
        icon: 'warning',
        title: `Falta por cubrir ${this.dinResta} en la forma de pago/cobro`,
        showConfirmButton: false,
        timer: 3000
      });
      return;
    }
    this.sumaFormasPago();
    this.verPreViewVenta = true;
  }

  saveVenta() {
    this.sumaFormasPago();

    const cajaPayload = this.cajaSeleccionadaObj
      ? [this.cajaSeleccionadaObj]
      : this.datosCaja;

    const entregaPayload = this.modalidadEntrega === 'establecimiento'
      ? (this.direccionEstablecimientoToken || this.datosCajaAlmacenDir)
      : {
          modalidad: this.modalidadEntrega,
          resumen: this.resumenDireccionEntrega,
          domicilio_cp: this.modalidadEntrega === 'domicilio_cp' ? this.entregaDomicilio : null,
          direccion_libre: this.modalidadEntrega === 'direccion_libre' ? this.entregaDireccionLibre : '',
          logistica: this.entregaLogistica
        };

    this._ventServ.registraVenta(
      this.clienteVentaToken,
      this.clienteVentaListaPrecios,
      this.clienteVentaMonedaCode,
      this.clienteVentaTipoCambio,
      this.arrayDesgloseVenta,
      cajaPayload,
      entregaPayload,
      this.responsableEntrega,
      this.arrayFormaPago
    ).subscribe(
      (response: any) => {
        if (response.status == 'success') {
          this.verPreViewVenta = false;
          Swal.fire({
            position: 'center',
            icon: 'success',
            title: response.message,
            showConfirmButton: false,
            timer: 3000
          });
        }
        if (response.status == 'error') {
          Swal.fire({
            position: 'top-end',
            icon: 'warning',
            title: response.message,
            showConfirmButton: false,
            timer: 3000
          });
        }
      },
      (error: any) => {
        console.log(error);
      }
    );
  }
}
