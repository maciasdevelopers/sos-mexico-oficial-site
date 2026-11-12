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
import { NumeralPipe } from 'ngx-numeral';
import numeral from 'numeral';
import Swal from 'sweetalert2';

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
    '../../../ingresos.css',
    './venta-orden-reg-pg.css',
  ],
  providers: [ConfirmationService]
})
export class VentaOrdenRegPg implements OnInit{
  catalogo_monedas_api: any = [];
  venta_moneda_opcion = null;

  tokenServProd:any = [];
  arrayTokenDescuento:any = [];
  arrayTokenImpuestos:any = [];
  articulos:any = [];
  arrayListaDescuentos:any = [];
  arrayListaPromociones:any = [];
  arrayListaImpuestos:any = [];
  datosCaja:any = [];
  datosCajaAlmacenDir:any = [];
  listaBancosVent:any = [];
  
  arrayFormaPago:any = [];
  arrayEfectVent:any = [];
  arrayCheque:any = [];
  arrayValDesp:any = [];
  listFpagoCheque:any = [];
  listFpagoValeDesp:any = [];

  verSeriesArticulo: boolean = false;
  verLotesArticulo: boolean = false;
  verPedimentosArticulo: boolean = false;
  modalDescuentosVisible: boolean = false;
  modalPromocionesVisible: boolean = false;

  arrayDesgloseVenta:any = [];
  arrayvClientes:any = [];
  arrayListaPVentas:any = [];

  public newFolioVenta:string = '';
  public clienteVentaFolio:string = 'Público general';
  public clienteVentaToken:string = '---';
  public clienteVentaNombre:string = 'Público general';
  public clienteVentaRfc:string = 'XAXX010101000';
  public clienteVentaListaPrecios:string = 'Público general';
  public clienteVentaMonedaCode:string = 'MXN';
  public clienteVentaMonedaDecimales:string = '2';
  public clienteVentaTipoCambio:number = 1.00;
  public responsableEntrega:string = '';

  articulosParaVentaLista:any = [];

  articuloSeleccionado: any;
  descuentoSeleccionado: any;
  promocionSeleccionada: any;
  seriesSeleccionadas: any[] = [];
  lotesSeleccionados: any[] = [];
  pedimentosSeleccionados: any[] = [];

  divAltaVenta: boolean = false;
  divFormPagoGnral: boolean = false;
  divLugarEntrega: boolean = false;
  divTipoUsuario: boolean = true;

  public txtsubtotalVenta:string = '$0.00';
  public txttotalDescuentoVenta:string = '$0.00';
  public txtiva:string = '$0.00';
  public txtisRetenido:string = '$0.00';
  public txtivaRetenido:string = '$0.00';
  public txtieps:string = '$0.00';
  public txtotrosImpuFed:string = '$0.00';
  public txtotrosImpuLocal:string = '$0.00';
  public txttotal:string = '$0.00';
  public totalFpagoCheque:string = '$0.00';
  public totalFpagoValeDesp:string = '$0.00';
  public dinRecibido:string = '$0.00';
  public dinResta:string = '$0.00';
  public dinCambio:string = '$0.00';

  @ViewChild('vpgeneral') vpgeneral: ElementRef = {} as ElementRef;
  @ViewChild('divAltaVenta') divAltaVentaEl: ElementRef = {} as ElementRef;
  @ViewChild('divOperProdServ') divOperProdServ: ElementRef = {} as ElementRef;
  @ViewChild('divFormPagoGnral') divFormPagoGnralEl: ElementRef = {} as ElementRef;
  @ViewChild('divPagoEfectivo') divPagoEfectivo: ElementRef = {} as ElementRef;
  @ViewChild('divPagoChque') divPagoChque: ElementRef = {} as ElementRef;
  @ViewChild('divPagoValeDespensa') divPagoValeDespensa: ElementRef = {} as ElementRef;
  @ViewChild('divLugarEntrega') divLugarEntregaEl: ElementRef = {} as ElementRef;
  @ViewChild('btnVentaPreReg') btnVentaPreReg: ElementRef = {} as ElementRef;

  constructor(
    public renderer: Renderer2,
    public _ventServ: VentasServService,
    public _fcobro: FormaPagoService,
    public _metPago: MetodoPagoServService,
    private translate: TranslateService,
    private validator: ValidatorServService,
    private _client: ClientesService,
    public _monedasServ: MonedasService,
    private confirmationService: ConfirmationService,
    private relInterna: ComunicacionInternaService,
    private cd: ChangeDetectorRef,
    private messageService: MessageService
  ) {
  }

  ngOnInit(): void {
    this.preliminarVenta();
    this.listaArtParaVenta();
    this.listarMonedas();
  }

  preliminarVenta() {
    this._ventServ.folioNewVenta().subscribe(
      response => {
        if (response.status == 'success') {
          this.newFolioVenta = response.folioNV;
        }
      },
      error => {
        console.log(error);
      }
    );
  }

  listaArtParaVenta() {
    this._ventServ.listaArticulos().subscribe(
      response => {
        if (response.status == 'success') {
          this.articulosParaVentaLista = response.listaArticulos;
        }
      },
      error => {
        console.log(error);
      }
    )
  }

  listarMonedas() {
    this._monedasServ.getApiMonedasCatalogo().subscribe(
      response => {
        if (response.status == 'success') {
          this.catalogo_monedas_api = response.monedas;
        }
      },
      error => console.log(error)
    );
  }

  selectMonedaVenta(opcion: any) {
    console.log(opcion._filtro_busqueda);
    var selectedMonedaCode = document.getElementById("selectedMonedaCode");
    const mnd = this.catalogo_monedas_api.find((row: any) => row._filtro_busqueda === opcion._filtro_busqueda);
    this.clienteVentaMonedaCode = typeof mnd !== 'undefined' ? mnd.code : '';
    this.clienteVentaMonedaDecimales = typeof mnd !== 'undefined' ? mnd.decimales : '';
    this.clienteVentaTipoCambio = typeof mnd !== 'undefined' && mnd.code == "MXN" ? 1.00 : 0;
    typeof mnd !== 'undefined' ? this.validator.correctoSelectBrowser(selectedMonedaCode) : this.validator.errorSelectBrowser(selectedMonedaCode);
  }

  changeTipoCambioVenta(event: any) {
    const validacion = event.value != '' && this.validator.filtroNum(event.value);
    this.clienteVentaTipoCambio = validacion ? event.value : 0;
    validacion ? this.validator.correctoInputRow(event) : this.validator.errorInputRow(event);
  }

  mostrarModalSeries(articulo: any){
    this.articuloSeleccionado = articulo;
    this.seriesSeleccionadas = [];
    this.verSeriesArticulo = true;
  }

  confirmarSeriesLotes(){
    this.verSeriesArticulo = false;
    this.agregarArticuloAlDesglose(null, this.articuloSeleccionado);
  }

  mostrarModalLotes(articulo: any){
    this.articuloSeleccionado = articulo;
    this.lotesSeleccionados = [];
    this.verLotesArticulo = true;
  }

  mostrarModalPedimentosAduanales(articulo: any){
    this.articuloSeleccionado = articulo;
    this.pedimentosSeleccionados = [];
    this.verPedimentosArticulo = true;
  }

  mostrarModalDescuentos(producto: any){
    this.articuloSeleccionado = producto;
    this.modalDescuentosVisible = true;
  }

  mostrarModalPromociones(producto: any){
    this.articuloSeleccionado = producto;
    this.modalPromocionesVisible = true;
  }

  cantidadKeyup(event:any){
    let cantidadTxt:any = event.value;
    const validacion = event.value != "" && this.validator.filtroNum(event.value);
    validacion ? this.validator.correctoInputRow(event) : this.validator.errorInputRow(event);

    if (validacion) {
      event.classList.remove("error");
      this.operacionVentaPartida(event);
    } 
  }

  checkDescuentoInp(descuento: any){
    Swal.fire({
      title: "Alerta",
      text: "¿Desea agregar este descuento?",
      icon: 'warning',
      confirmButtonColor: '#388E3C',
      confirmButtonText: 'si, agregar',
      showCancelButton: true,
      cancelButtonColor: '#D32F2F',
    }).then((result) => {
      if (result.isConfirmed) {
        this.operacionVentaPartida(descuento);
        Swal.fire('Agregado!', 'Este descuento se ha agregado', 'success');
      }
    });
  }

  operacionVentaPartida(valor:any){
    let trPrincipal = $(valor).parents("#trDataVentas");
    let tdTknVenta:any = $(valor).parents("#trDataVentas").find("#tdTknVenta").html();
    let precioBase:any = $(valor).parents("#trDataVentas").find("#tdPrecioBase").html();
    let cantidad:any = $(valor).parents("#trDataVentas").find(".txtCantidadVenta").val();
    let btnInfoDesc:any = $(valor).parents("#trDataVentas").find("#infoDesc");
    let btnInfoImp = $(valor).parents("#trDataVentas").find("#infoImp");
    let txtTotalDescuento = $(valor).parents("#trDataVentas").find(".txtTotalDescuento");
    let txtTotalImpuesto = $(valor).parents("#trDataVentas").find(".txtTotalImpuesto");
    let importePartida:any = $(valor).parents("#trDataVentas").find(".tdImportePartida");
    let valPrecio:any = precioBase.replace("$","");
    let subTotal:any = parseFloat(valPrecio) * parseFloat(cantidad);

    //alert("precioBase "+subTotal)

    //Descuentos
      let totalDescuentosPartidav:any = 0;
      for (let a = 0; a < this.articulosParaVentaLista.length; a++) {
        const element = a;
        if (this.articulosParaVentaLista[element]['token_articulo'] == tdTknVenta) {
          if (this.articulosParaVentaLista[element]['arrayDescuentos'].length == 0) {
            totalDescuentosPartidav = 0;
          } else {
            let rutaDescuento = $(valor).parents("#trDataVentas").find("table.tabListaDescuentosVenta tbody");
            let tdRows = $(rutaDescuento).find("tr.trListaDescModal");
            //alert("tdRows.length "+tdRows.length);
            if (tdRows.length == 1) {
              let tdSelectDescuentos = $(rutaDescuento).find("tr").eq(0).find("td").eq(9);
              let tdInput = tdSelectDescuentos.find("input#txtSelectDescuento");
              let cuoPorc = $(rutaDescuento).find("tr").eq(0).find("#tdCoutaPorc").html();
              let monto = $(rutaDescuento).find("tr").eq(0).find("#tdMonto").html();
              let importeDescuento = $(rutaDescuento).find("tr").eq(0).find("#tdImporteDescuento");
              let descuento:any = 0;
              if ($(tdInput).is(":checked") || $(tdInput).is(":disabled")) {
                if (cuoPorc == 'cuota') {
                  descuento = parseFloat(monto.replace("$",""));
                } else {
                    let valorDesc = monto.replace("%","");
                    descuento = parseFloat(valorDesc) / 100;
                    descuento = parseFloat(subTotal) * parseFloat(descuento);
                }
        
                totalDescuentosPartidav = totalDescuentosPartidav + descuento;
                //alert(totalDescuentosPartidav);
                let nuDesc = new NumeralPipe(descuento);
                txtTotalDescuento.html(nuDesc.format('$0,0.00'));
                importeDescuento.html(nuDesc.format('$0,0.00'));
                this.arrayTokenDescuento[0] = tdInput.val();
              }
            }
            if (tdRows.length > 1) {
              //alert("tdRows.length"+tdRows.length);
              //totalDescuentosPartidav = 0;
              for (let i = 0; i < tdRows.length; i++) {
                let descuento:any = 0;
                let tdSelectDescuentos = $(rutaDescuento).find("tr").eq(i).find("td").eq(9);
                let tdInput = tdSelectDescuentos.find("input#txtSelectDescuento");
                let tdInputAdd = tdSelectDescuentos.find("input#txtSelectDescuento").val();

                let cuoPorc = $(tdInput).parent("label").parent("p").parent("td").parent("tr").find("#tdCoutaPorc").html();
                //alert(cuoPorc);
                let monto = $(tdInput).parent("label").parent("p").parent("td").parent("tr").find("#tdMonto").html();
                let importeDescuento = $(tdInput).parent("label").parent("p").parent("td").parent("tr").find("#tdImporteDescuento");
                //alert(monto);
                this.arrayTokenDescuento[i] = tdInputAdd;
                console.log(this.arrayTokenDescuento);

                if (i == 0) {
                  if ( $(tdInput).is(":checked") || $(tdInput).is(":disabled") ) {
                    //alert(importeDescuento.html());
                    if (cuoPorc == 'cuota') {
                        descuento = monto.replace("$","");
                    } else {
                        let valorDesc = monto.replace("%","");
                        descuento = parseFloat(valorDesc) / 100;
                        descuento = parseFloat(subTotal) * parseFloat(descuento);
                    }
                    totalDescuentosPartidav = parseFloat(totalDescuentosPartidav) + parseFloat(descuento);
                    //alert("totalDescuentosPartidav1 "+totalDescuentosPartidav);
                    let nuDesc = new NumeralPipe(descuento);
                    txtTotalDescuento.html(nuDesc.format('$0,0.00'));
                    importeDescuento.html(nuDesc.format('$0,0.00'));
                  }
                }

                if (i > 0) {
                  if ( $(tdInput).is(":checked") || $(tdInput).is(":disabled") ) {
                    //alert(importeDescuento.html());
                    if (cuoPorc == 'cuota') {
                        descuento = monto.replace("$","");
                    } else {
                        let valorDesc = monto.replace("%","");
                        descuento = parseFloat(valorDesc) / 100;
                        let replaceImPartida = importePartida.html().replace("$","");
                        replaceImPartida = replaceImPartida.replace(",","");
                        descuento = parseFloat(replaceImPartida) * parseFloat(descuento);
                    }
                    totalDescuentosPartidav = parseFloat(totalDescuentosPartidav) + parseFloat(descuento);
                    //alert("totalDescuentosPartidav2 "+totalDescuentosPartidav);
                    let nuDesc = new NumeralPipe(totalDescuentosPartidav);
                    txtTotalDescuento.html(nuDesc.format('$0,0.00'));
                    importeDescuento.html(nuDesc.format('$0,0.00'));
                  }
                }

              }
            }
          }
        }
      }

    //Promociones
      let totalPromocionesPartidav:any = 0;
      
    
    //Resultados de operaciones (descuentos,promociones e impuestos)
      let conteoPartida:any = 0;
      subTotal = subTotal - parseFloat(totalDescuentosPartidav);
      subTotal = subTotal - parseFloat(totalPromocionesPartidav);
      subTotal = subTotal.toFixed(2);
      conteoPartida = new NumeralPipe(subTotal);
      importePartida.html(conteoPartida.format('$0,0.00'));
  }

  descargaArticulo(event:any, articulo: any){
    this.articuloSeleccionado = articulo;
    
    if (articulo.series.length > 0 || articulo.lotes.length > 0 || articulo.pedimentos_aduanales.length > 0) {
      //this.mostrarModalSeriesLotes(articulo);
    } else {
      this.agregarArticuloAlDesglose(event, articulo);
    }
  }

  agregarArticuloAlDesglose(event: any, producto: any){
    this.arrayDesgloseVenta.push({
      token_articulo: producto.token_articulo,
      imagen: producto.imagen,
      clasificacion: producto.clasificacion,
      sat: producto.sat,
      clave: producto.clave,
      concepto: producto.concepto,
      precioBase: producto.precioBase,
      cantidad: producto.dataCantidad || 1,
      paramDescuento: '$0.00',
      totalPromociones: '$0.00',
      totalImpretenido: '$0.00',
      totalImptrasladado: '$0.00',
      paramImportePartidaImpuesto: producto.precioBase,
      listaRetenidos: [],
      listaTrasladado: []
    });
    
    this.sumaImporteFunct();
    this.divFormPagoGnral = true;
    this.divLugarEntrega = true;
  }

  eliminaArticulo(event:any){
    let tokenarticulo:any = $(event).parent("td").parent("tr").find("td").eq(0).html();
    for (let i = 0; i < this.arrayDesgloseVenta.length; i++) {  
      if (this.arrayDesgloseVenta[i]['token_articulo'] == tokenarticulo) {
        this.arrayDesgloseVenta.splice(i,1);
      }
    }
    this.sumaImporteFunct();
  }

  onSellClick(event : MouseEvent){
    (event.target as HTMLLinkElement).disabled = true;
  }

  sumaImporteFunct(){
    let sumaSubtotal:any = 0; 
    let sumaDescuento:any = 0;
    let sumaIva:any = 0;
    let sumaIsRetenido:any = 0;
    let sumaIvaRetenido:any = 0;
    let sumaIeps:any = 0;
    let sumaOtrosImpuFed:any = 0;
    let sumatrosImpuLocal:any = 0;
    let subImporte:any = 0;
    
    for (let i = 0; i < this.arrayDesgloseVenta.length; i++) {
      let precioVenta = this.arrayDesgloseVenta[i]['precioBase'] || '0';
      let cantidadVenta = this.arrayDesgloseVenta[i]['cantidad'] || 0;
      let descuentoVenta = this.arrayDesgloseVenta[i]['paramDescuento'] || '$0.00';
      let valorIva = this.arrayDesgloseVenta[i]['clasificacionImpIva'] || '0';
      let valorIsRet = this.arrayDesgloseVenta[i]['clasificacionImpIsRet'] || '0';
      let valorIvaRet = this.arrayDesgloseVenta[i]['clasificacionImpIvaRet'] || '0';
      let valorIeps = this.arrayDesgloseVenta[i]['clasificacionImpIeps'] || '0';
      let valorOtroImpFed = this.arrayDesgloseVenta[i]['clasificacionImpOtrImpFed'] || '0';
      let valorOtroImpLoc = this.arrayDesgloseVenta[i]['clasificacionImpOtrImpLoc'] || '0';

      var valorUnitario = precioVenta.replace(",","");
      sumaSubtotal = parseFloat(sumaSubtotal) + (parseFloat(valorUnitario) * parseFloat(cantidadVenta));

      var valorDesc = descuentoVenta.replace("$","").replace(",","");
      sumaDescuento = parseFloat(sumaDescuento) + parseFloat(valorDesc);
      
      var valIva = valorIva.replace(",","");
      sumaIva = parseFloat(sumaIva) + parseFloat(valIva);

      var valIsRetenido = valorIsRet.replace(",","");
      sumaIsRetenido = parseFloat(sumaIsRetenido) + parseFloat(valIsRetenido);

      var valIvaRetenido = valorIvaRet.replace(",","");
      sumaIvaRetenido = parseFloat(sumaIvaRetenido) + parseFloat(valIvaRetenido);

      var valIeps = valorIeps.replace(",","");
      sumaIeps = parseFloat(sumaIeps) + parseFloat(valIeps);

      var valOtroImpFed = valorOtroImpFed.replace(",","");
      sumaOtrosImpuFed = parseFloat(sumaOtrosImpuFed) + parseFloat(valOtroImpFed);

      var valOtroImpLoc = valorOtroImpLoc.replace(",","");
      sumatrosImpuLocal = parseFloat(sumatrosImpuLocal) + parseFloat(valOtroImpLoc);
      
      subImporte = parseFloat(sumaSubtotal) - parseFloat(sumaDescuento) + parseFloat(sumaIva) - parseFloat(sumaIsRetenido) - parseFloat(sumaIvaRetenido);   
    }

    var nutot = numeral(sumaSubtotal);
    sumaSubtotal = nutot.format('$0,0.00');
    this.txtsubtotalVenta = sumaSubtotal;

    var nutot = numeral(sumaDescuento);
    sumaDescuento = nutot.format('$0,0.00');
    this.txttotalDescuentoVenta = sumaDescuento;

    var nutot = numeral(sumaIva);
    sumaIva = nutot.format('$0,0.00');
    this.txtiva = sumaIva;

    var nutot = numeral(sumaIsRetenido);
    sumaIsRetenido = nutot.format('$0,0.00');
    this.txtisRetenido = sumaIsRetenido;

    var nutot = numeral(sumaIvaRetenido);
    sumaIvaRetenido = nutot.format('$0,0.00');
    this.txtivaRetenido = sumaIvaRetenido;

    var nutot = numeral(sumaIeps);
    sumaIeps = nutot.format('$0,0.00');
    this.txtieps = sumaIeps;

    var nutot = numeral(sumaOtrosImpuFed);
    sumaOtrosImpuFed = nutot.format('$0,0.00');
    this.txtotrosImpuFed = sumaOtrosImpuFed;

    var nutot = numeral(sumatrosImpuLocal);
    sumatrosImpuLocal = nutot.format('$0,0.00');
    this.txtotrosImpuLocal = sumatrosImpuLocal;

    var nutot = numeral(subImporte);
    subImporte = nutot.format('$0,0.00');
    this.txttotal = subImporte;
  }

  abreFormaPagoChequeFrom(event:any){
    Swal.fire({
      title: "Alerta",
      text: "¿Desea habilitar la forma de pago con cheque?",
      icon: 'warning',
      confirmButtonColor: '#388E3C',
      confirmButtonText: 'si, agregar',
      cancelButtonColor: '#D32F2F',
    }).then((result) => {
      if (result.isConfirmed) {
        this.listFpagoCheque.push(this.listFpagoCheque.length + 1);
      } 
    });
  }

  abreFormaPagoValeDespFrom(event:any){
    Swal.fire({
      title: "Alerta",
      text: "¿Desea habilitar la forma de pago con vales de despensa?",
      icon: 'warning',
      confirmButtonColor: '#388E3C',
      confirmButtonText: 'si, agregar',
      cancelButtonColor: '#D32F2F',
    }).then((result) => {
      if (result.isConfirmed) {
        this.listFpagoValeDesp.push(this.listFpagoValeDesp.length + 1);
      } 
    });
  }

  btnDeletePagoCheque(event:any){
    Swal.fire({
      title: "Alerta",
      text: "¿Desea eliminar este apartado para pago con cheques?",
      icon: 'warning',
      confirmButtonColor: '#388E3C',
      confirmButtonText: 'si, eliminar',
      cancelButtonColor: '#D32F2F',
    }).then((result) => {
      if (result.isConfirmed) {
        this.sumaFormasPago();
      } 
    });
  }

  btnAddPagoCheque(event:any){
    Swal.fire({
      title: "Alerta",
      text: "¿Desea habilitar otro apartado para pago con cheques?",
      icon: 'warning',
      confirmButtonColor: '#388E3C',
      confirmButtonText: 'si, agregar',
      cancelButtonColor: '#D32F2F',
    }).then((result) => {
      if (result.isConfirmed) {
        this.listFpagoCheque.push(this.listFpagoCheque.length + 1);
      } 
    });
  }

  btnDeletePagoValeDesp(event:any){
    Swal.fire({
      title: "Alerta",
      text: "¿Desea eliminar este apartado para vales de despensa?",
      icon: 'warning',
      confirmButtonColor: '#388E3C',
      confirmButtonText: 'si, eliminar',
      cancelButtonColor: '#D32F2F',
    }).then((result) => {
      if (result.isConfirmed) {
        this.sumaFormasPago();
      } 
    });
  }

  btnAddPagoValeDesp(event:any){
    Swal.fire({
      title: "Alerta",
      text: "¿Desea habilitar otro apartado para vales de despensa?",
      icon: 'warning',
      confirmButtonColor: '#388E3C',
      confirmButtonText: 'si, agregar',
      cancelButtonColor: '#D32F2F',
    }).then((result) => {
      if (result.isConfirmed) {
        this.listFpagoValeDesp.push(this.listFpagoValeDesp.length + 1);
      } 
    });
  }

  btnCierraPago(event:any){
    // Lógica para cerrar secciones de pago
  }

  btnAbrePago(event:any){
    // Lógica para abrir secciones de pago
  }

  llenaPagoEfect(event:any){
    if (event.value != '' && this.validator.filtroCosto(event.value) == true) {
      this.arrayEfectVent[0] = event.value;
      this.arrayEfectVent[0] = numeral(this.arrayEfectVent[0]);
      this.arrayEfectVent[0] = (this.arrayEfectVent[0].format('$0,0.00'));
      this.validator.correctoInput(event,"Monto a pagar "+this.arrayEfectVent[0]);
      this.sumaFormasPago();
    } else {
      this.validator.errorInput(event,"Monto a pagar invalido");
    }
  }

  validaDateCheque(event:any){
    let txtNumRefCheque = $(event).parent("div").parent("div.content").find("input.txtNumRefCheque");
    if (event.value == '' || !/^\d{2,4}\-\d{1,2}\-\d{1,2}$/.test(event.value)) {
      this.validator.errorInput(event,"Fecha invalida");
      $(txtNumRefCheque).attr("disabled","disabled");
    } else {
      this.validator.correctoInput(event,"Fecha:");
      $(txtNumRefCheque).removeAttr("disabled");
    }
  }

  validaNumRefCheque(event:any){
    let txtBancoCheque = $(event).parent("div").parent("div.content").find("input.txtBancoCheque");
    if (event.value == '' || !this.validator.filtroNum(event.value) == true || event.value.length < 4) {
      this.validator.errorInput(event,"No. cheque invalido");
      $(txtBancoCheque).attr("disabled","disabled");
    } else {
      this.validator.correctoInput(event,"No. cheque");
      $(txtBancoCheque).removeAttr("disabled");
    }
  }

  validaBancoCheque(event:any){
    let txtTitularCheque = $(event).parent("div").parent("div.content").find("input.txtTitularCheque");
    if (event.value == '' || !this.validator.filtroAlfaNumerico(event.value) == true) {
      this.validator.errorInput(event,"Banco invalido");
      $(txtTitularCheque).attr("disabled","disabled");
    } else {
      this.validator.correctoInput(event,"Banco");
      $(txtTitularCheque).removeAttr("disabled");
    }
  }

  validaTitularCheque(event:any){
    let txtMontoCheque = $(event).parent("div").parent("div.content").find("input.txtMontoCheque");
    if (event.value == '' || !this.validator.filtroAlfaNumerico(event.value) == true || event.value.length < 4) {
      this.validator.errorInput(event,"Titular invalido");
      $(txtMontoCheque).attr("disabled","disabled");
    } else {
      this.validator.correctoInput(event,"Titular");
      $(txtMontoCheque).removeAttr("disabled");
    }
  }

  llenaPagoCheques(event:any){
    let divIndex = $(event).parent("div").parent("div").parent("div");
    let btnAddPagoCheque = $(event).parent("div").parent("div.content").parent("div.divChqueNominativo").find("btnAddPagoCheque");   
    let txtDateCheque = $(event).parent("div").parent("div.content").find("input.txtDateCheque");
    let txtNumRefCheque = $(event).parent("div").parent("div.content").find("input.txtNumRefCheque");
    let txtBancoCheque = $(event).parent("div").parent("div.content").find("input.txtBancoCheque");
    let txtTitularCheque = $(event).parent("div").parent("div.content").find("input.txtTitularCheque");
    if (event.value != '' && this.validator.filtroCosto(event.value) == true) {
      $(btnAddPagoCheque).removeAttr("disabled");
      this.sumaFormasPago();
      let datPcheque = event.value;
      datPcheque = numeral(datPcheque);
      datPcheque = (datPcheque.format('$0,0.00'));
      this.arrayCheque[divIndex.index()] = [{
        "txtDateCheque":txtDateCheque.val(),
        "txtNumRefCheque":txtNumRefCheque.val(),
        "txtBancoCheque":txtBancoCheque.val(),
        "txtTitularCheque":txtTitularCheque.val(),
        "montoChque":datPcheque
      }];
      this.validator.correctoInput(event,"Monto a pagar: "+datPcheque);
      $(btnAddPagoCheque).removeAttr("disabled");
    } else {
      this.validator.errorInput(event,"Monto a pagar invalido");
      $(btnAddPagoCheque).attr("disabled","disabled");
    } 
  }

  llenaPagoValeDesp(event:any){
    let divIndex = $(event).parent("div").parent("div").parent("div");
    let txtNumRefValDesp = $(event).parent("div").parent("div.content").find("input.txtNumRefValDesp");
    if (event.value != '' && /^[0-9.,$]*$/.test(event.value)) {
      let datPvale = event.value;
      datPvale = numeral(datPvale);
      datPvale = (datPvale.format('$0,0.00'));
      this.arrayValDesp[divIndex.index()] = [{
        "txtNumRefValDesp":txtNumRefValDesp.val(),
        "montoVale":datPvale
      }];
    } 
  }

  sumaFormasPago(){
    let sumaResta:any = 0;
    let sumaCambio:any = 0;
    let calcpagoCheque:any = 0;
    let calcpagoVale:any = 0;
    let totalPago:any = 0;
    let miontoformPago:any = $("#divFormPagoGnral").find(".miontoformPago");
    let txtMontoCheque:any = $("#divFormPagoGnral").find(".txtMontoCheque");
    let txtMontoValDesp:any = $("#divFormPagoGnral").find(".txtMontoValDesp"); 

    let valorTotalVenta:any = this.txttotal.replace("$","");
    valorTotalVenta = valorTotalVenta.replace(",","");
    for (let i = 0; i < miontoformPago.length; i++) {
        if (miontoformPago[i].value != '') {
          let sumatoriaformPago = miontoformPago[i].value.replace("$","");
          sumatoriaformPago = sumatoriaformPago.replace(",","");
          totalPago = parseFloat(totalPago) + parseFloat(sumatoriaformPago);
        } else {
          totalPago = parseFloat(totalPago) + parseFloat('0.00');
        }
    }
    
    for (let i = 0; i < txtMontoCheque.length; i++) {
      if (txtMontoCheque[i].value != '') {
        let sumaPagoCheque = txtMontoCheque[i].value.replace("$","");
        sumaPagoCheque = sumaPagoCheque.replace(",","");
        calcpagoCheque = parseFloat(calcpagoCheque) + parseFloat(sumaPagoCheque);
      } else {
        calcpagoCheque = parseFloat(calcpagoCheque) + parseFloat('0.00');
      }
      calcpagoCheque = numeral(calcpagoCheque);
      calcpagoCheque = (calcpagoCheque.format('$0,0.00'));
    }
    this.totalFpagoCheque = calcpagoCheque;
    for (let i = 0; i < txtMontoValDesp.length; i++) {
      if (txtMontoValDesp[i].value != '') {
        let sumaPagoDesp = txtMontoValDesp[i].value.replace("$","");
        sumaPagoDesp = sumaPagoDesp.replace(",","");
        calcpagoVale = parseFloat(calcpagoVale) + parseFloat(sumaPagoDesp);
      } else {
        calcpagoVale = parseFloat(calcpagoVale) + parseFloat('0.00');
      }
      calcpagoVale = numeral(calcpagoVale);
      calcpagoVale = (calcpagoVale.format('$0,0.00'));
    }
    this.totalFpagoValeDesp = calcpagoVale;
    
    if (valorTotalVenta == '0.00' || totalPago == '' || totalPago == '0.00') {
      this.renderer.setAttribute(this.btnVentaPreReg.nativeElement,"disabled","disabled");
    } else {
      if (valorTotalVenta == totalPago) {
        this.todoPagoVenta();
      } else {
        if (totalPago > valorTotalVenta) {
          this.todoPagoVenta();
          sumaCambio = parseFloat(sumaCambio) + parseFloat(totalPago) - parseFloat(valorTotalVenta);
        }
        if (totalPago < valorTotalVenta) {
          this.renderer.setAttribute(this.btnVentaPreReg.nativeElement,"disabled","disabled");
          sumaResta = parseFloat(sumaResta) + parseFloat(totalPago) - parseFloat(valorTotalVenta);
        }
      }
    }

    var nutot = numeral(totalPago);
    totalPago = nutot.format('$0,0.00');
    this.dinRecibido = totalPago;

    var nutot = numeral(sumaResta);
    sumaResta = nutot.format('$0,0.00');
    sumaResta = sumaResta.replace("-","");
    this.dinResta = sumaResta;

    var nutot = numeral(sumaCambio);
    sumaCambio = nutot.format('$0,0.00');
    this.dinCambio = sumaCambio;
  }

  todoPagoVenta(){
    this.arrayFormaPago[0] = this.arrayEfectVent;
    this.arrayFormaPago[1] = this.arrayCheque;
    this.arrayFormaPago[2] = this.arrayValDesp;
    this.renderer.removeAttribute(this.btnVentaPreReg.nativeElement,"disabled");
  }

  saveVenta(){
    this._ventServ.registraVenta(this.clienteVentaToken,this.clienteVentaListaPrecios,this.clienteVentaMonedaCode,
      this.clienteVentaTipoCambio,this.arrayDesgloseVenta,this.datosCaja,this.datosCajaAlmacenDir,
      this.responsableEntrega,this.arrayFormaPago).subscribe(
        (response: any) => {
          if (response.status == 'success') {
            Swal.fire({
              position:'center',
              icon: 'success',
              title: response.message,
              showConfirmButton:false,
              timer: 3000
            });
          }
          if (response.status == 'error') {
            Swal.fire({
              position:'top-end',
              icon: 'warning',
              title: response.message,
              showConfirmButton:false,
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
