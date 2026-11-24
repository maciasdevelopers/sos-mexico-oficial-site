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
import { CajaServService } from '../../../../../../servicios/ssic/caja-serv.service';
import { PuntoVentaService } from '../../../../../../servicios/punto-venta.service';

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

  vincularPuntoVenta:boolean = false;
  puntosVentaLista: any = [];
  puntosVentaToken:string = "";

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

  verPreViewVenta: boolean = false;

  constructor(
    private renderer: Renderer2,
    private pvserv:PuntoVentaService,
    private _ventServ: VentasServService,
    private _fcobro: FormaPagoService,
    private _metPago: MetodoPagoServService,
    private translate: TranslateService,
    private validator: ValidatorServService,
    private _client: ClientesService,
    private _cajServ: CajaServService,
    private _monedasServ: MonedasService,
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
    this.listarCajas();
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

  listarCajas() {
    this._cajServ.getresponsableCajaVentas().subscribe(
      response => {
        if (response.status == 'success') {
          this.datosCaja = response.caja;
          this.datosCajaAlmacenDir = response.caja[0].token_almacen;
          this.responsableEntrega = response.caja[0].pers_token;
        }
      },
      error => {
        console.log(error);
      }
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

  confirmarSeries(){
    this.verSeriesArticulo = false;
    this.agregarArticuloAlDesglose(this.articuloSeleccionado);
  }

  mostrarModalLotes(articulo: any){
    this.articuloSeleccionado = articulo;
    this.lotesSeleccionados = [];
    this.verLotesArticulo = true;
  }

  confirmarLotes(){
    this.verLotesArticulo = false;
    this.agregarArticuloAlDesglose(this.articuloSeleccionado);
  }

  mostrarModalPedimentosAduanales(articulo: any){
    this.articuloSeleccionado = articulo;
    this.pedimentosSeleccionados = [];
    this.verPedimentosArticulo = true;
  }

  confirmarPedimentos(){
    this.verPedimentosArticulo = false;
    this.agregarArticuloAlDesglose(this.articuloSeleccionado);
  }

  mostrarModalDescuentos(articulo: any){
    this.articuloSeleccionado = articulo;
    this.modalDescuentosVisible = true;
  }

  mostrarModalPromociones(producto: any){
    this.articuloSeleccionado = producto;
    this.modalPromocionesVisible = true;
  }

  cantidadKeyup(event:any,listaPVentas:any){
    const validacion = event.value != "" && this.validator.filtroNum(event.value);
    listaPVentas.dataCantidad = validacion ? event.value : 0;
    validacion ? this.validator.correctoInputRow(event) : this.validator.errorInputRow(event);

    if (validacion) {
      this.operacionVentaPartida(listaPVentas);
    } 
  }

  checkDescuentoInp(articulo:any,descuento: any){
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
        this.operacionVentaPartida(articulo);
        Swal.fire('Agregado!', 'Este descuento se ha agregado', 'success');
      }
    });
  }

  operacionVentaPartida(articuloVenta:any){
    const formato = '0.00';//'0.' + '0'.repeat(articulo.lp_moneda_decimales_new);
    let precioBase:any = articuloVenta.precioBase;
    let cantidad:any = articuloVenta.dataCantidad;
    let txtTotalDescuento = articuloVenta.importeTdescuento;
    let importePartida:any = articuloVenta.importePartida;
    //let valPrecio:any = precioBase.replace("$","");
    let subTotal:any = parseFloat(precioBase) * parseFloat(cantidad);

    //alert("precioBase "+subTotal)

    //Descuentos
      let totalDescuentosPartidav:any = 0;
      if (articuloVenta.arrayDescuentos.length == 0) {
        totalDescuentosPartidav = 0;
      } else {
        const descListSelected = articuloVenta.arrayDescuentos.filter((desc:any) => desc.seleccionado);
        descListSelected.forEach((descS:any, i: number) => {
          let descuento:any = 0;
          let rowCuotPorc = descS.cuoPorc;
          let rowMonto = descS.cantidad_base;
          let importeDescuento = descS.tdImporteDesc;
          this.arrayTokenDescuento[i] = descS.token_descuentos;

          if (i == 0) {
            if (rowCuotPorc == 'cuota') {
              descuento = rowMonto.replace("$","");
            } else {
              let valorDesc = rowMonto.replace("%","");
              descuento = parseFloat(valorDesc) / 100;
              descuento = parseFloat(subTotal) * parseFloat(descuento);
            }

            totalDescuentosPartidav = parseFloat(totalDescuentosPartidav) + parseFloat(descuento);
            //alert("totalDescuentosPartidav1 "+totalDescuentosPartidav);
            let nuDesc = numeral(descuento).format(formato);//.format('$0,0.00');
            txtTotalDescuento.nuDesc;
            importeDescuento.nuDesc;
          } else {
            if (rowCuotPorc == 'cuota') {
              descuento = rowMonto.replace("$","");
            } else {
              let valorDesc = rowMonto.replace("%","");
              descuento = parseFloat(valorDesc) / 100;
              let replaceImPartida = importePartida.replace("$","");
              replaceImPartida = replaceImPartida.replace(",","");
              descuento = parseFloat(replaceImPartida) * parseFloat(descuento);
            }
            totalDescuentosPartidav = parseFloat(totalDescuentosPartidav) + parseFloat(descuento);
            //alert("totalDescuentosPartidav2 "+totalDescuentosPartidav);
            let nuDesc = numeral(totalDescuentosPartidav).format(formato);//.format('$0,0.00');
            txtTotalDescuento.nuDesc;
            importeDescuento.nuDesc;
          }
        });
      }
    //Promociones
      let totalPromocionesPartidav:any = 0;
      
    
    //Resultados de operaciones (descuentos,promociones e impuestos)
      let conteoPartida:any = 0;
      subTotal = subTotal - parseFloat(totalDescuentosPartidav);
      subTotal = subTotal - parseFloat(totalPromocionesPartidav);
      subTotal = subTotal.toFixed(2);
      conteoPartida = numeral(subTotal).format(formato);
      articuloVenta.importePartida = conteoPartida;
  }

  descargaArticulo(articulo: any){
    this.articuloSeleccionado = articulo;
    
    if (articulo.series.length > 0 || articulo.lotes.length > 0 || articulo.pedimentos_aduanales.length > 0) {
      //this.mostrarModalSeriesLotes(articulo);
    } else {
      this.agregarArticuloAlDesglose(articulo);
    }
  }

  agregarArticuloAlDesglose(articulo:any){
    let arrayselectLotSerAdu:any = [];
    let cantidad:any = articulo.dataCantidad || 1;
    let valpromocion:any = '$0.00';
    const descuentos_seleccionados = articulo.arrayDescuentos.filter((desc:any) => desc.seleccionado);
    const promociones_seleccionadas = articulo.arrayPromociones.filter((promo:any) => promo.seleccionado);

    //this.arrayDesgloseVenta.push({
    //  token_articulo: articulo.token_articulo,
    //  imagen: articulo.imagen,
    //  clasificacion: articulo.clasificacion,
    //  sat_clave_code: articulo.sat_clave_code,
    //  concepto: articulo.concepto,
    //  precioBase: articulo.precioBase,
    //  cantidad: articulo.dataCantidad || 1,
    //  paramDescuento: '$0.00',
    //  totalPromociones: '$0.00',
    //  totalImpretenido: '$0.00',
    //  totalImptrasladado: '$0.00',
    //  paramImportePartidaImpuesto: articulo.precioBase,
    //  listaRetenidos: [],
    //  listaTrasladado: []
    //});

    //recorrer array de articulos
    if (articulo.identificador == 'Producto') {
      let txtExistenciaKardex:any = articulo.existKardex;
      //alert('$0.00 '+txtExistenciaKardex); validar arrays de serie lote y pedimento 
      if (articulo.series.length > 0 || articulo.lotes.length > 0 || articulo.pedimentos_aduanales.length > 0) {
        let cantSelection:any = 0;

        if (articulo.series.length > 0 && articulo.series_seleccionadas.length > 0) {
          articulo.series_seleccionadas.forEach((serRow:any) => {
            cantSelection += parseFloat(serRow.serie_existencia);
          });
        } else {
          //infoSerieLoteImport.addClass("btnError");
        }

        if (articulo.lotes.length > 0 && articulo.lotes_seleccionados.length > 0) {
          articulo.lotes_seleccionados.forEach((lotRow:any) => {
            cantSelection += parseFloat(lotRow.lote_existencia);
          });
        } else {
          //infoSerieLoteImport.addClass("btnError");
        }

        if (articulo.pedimentos_aduanales.length > 0 && articulo.pedimentos_aduanales_seleccionados.length > 0) {
          articulo.pedimentos_aduanales_seleccionados.forEach((pedimRow:any) => {
            cantSelection += parseFloat(pedimRow.pedimento_existencia);
          });
        } else {
          //infoSerieLoteImport.addClass("btnError");
        }

        if (cantSelection >= cantidad) {
          //infoSerieLoteImport.removeClass("btnError");
          this._ventServ.getArticuloDetProd(arrayselectLotSerAdu,articulo.token_articulo,cantidad,articulo.importeTdescuento,descuentos_seleccionados,valpromocion,articulo.importePartida).subscribe(
            response => {
              if (response.status == 'success') {
                //btnselectArtuloSell.addClass("btnDisabled");
                //this.renderer.removeClass(this.divOperProdServ.nativeElement,"noneView");
                this.arrayDesgloseVenta[this.arrayDesgloseVenta.length] = response.listaArticulos[0];
                console.log(this.arrayDesgloseVenta);
                //this.matIzeServ.cargaModal();
                //this.matIzeServ.cargaSelect();
                $('.tooltipped').tooltip();
                this.sumaImporteFunct();
                //this.renderer.removeClass(this.divFormPagoGnral.nativeElement,"noneView");
                //this.renderer.removeClass(this.divLugarEntrega.nativeElement,"noneView");
              }
            },
            error => {
              console.log(error);
            }
          )
        } else {
          //infoSerieLoteImport.addClass("btnError");
        }

      } else {
        if (txtExistenciaKardex >= cantidad) {
          let arrayselectLotSerAdu:any = [];
          //nfoSerieLoteImport.removeClass("btnError");
          this._ventServ.getArticuloDetProd(arrayselectLotSerAdu,articulo.token_articulo,cantidad,articulo.importeTdescuento,descuentos_seleccionados,valpromocion,articulo.importePartida).subscribe(
            response => {
              if (response.status == 'success') {
                //btnselectArtuloSell.addClass("btnDisabled");
                //this.renderer.removeClass(this.divOperProdServ.nativeElement,"noneView");
                this.arrayDesgloseVenta[this.arrayDesgloseVenta.length] = response.listaArticulos[0];
                console.log(this.arrayDesgloseVenta);
                //this.matIzeServ.cargaModal();
                //this.matIzeServ.cargaSelect();
                $('.tooltipped').tooltip();
                this.sumaImporteFunct();
                //this.renderer.removeClass(this.divFormPagoGnral.nativeElement,"noneView");
                //this.renderer.removeClass(this.divLugarEntrega.nativeElement,"noneView");
              }
            },
            error => {
              console.log(error);
            }
          )
        } else {
          //infoSerieLoteImport.addClass("btnError");
        }
      }
    } else {
      this._ventServ.getArticuloServDet(articulo.token_articulo,cantidad,articulo.importeTdescuento,descuentos_seleccionados,valpromocion,articulo.importePartida).subscribe(
        response => {
          if (response.status == 'success') {
            //btnselectArtuloSell.addClass("btnDisabled");
            //this.renderer.removeClass(this.divOperProdServ.nativeElement,"noneView");
            this.arrayDesgloseVenta[this.arrayDesgloseVenta.length] = response.listaArticulos[0];
            console.log(this.arrayDesgloseVenta);
            //this.matIzeServ.cargaModal();
            //this.matIzeServ.cargaSelect();
            $('.tooltipped').tooltip();
            this.sumaImporteFunct();
            //this.renderer.removeClass(this.divFormPagoGnral.nativeElement,"noneView");
          }
        },
        error => {
          console.log(error);
        }
      )
    }
    
    this.sumaImporteFunct();
    this.divFormPagoGnral = true;
    this.divLugarEntrega = true;
  }

  eliminaArticulo(position:number){
    Swal.fire({
      title: this.translate.instant("swal_attenc"),
      text: this.translate.instant("swal_delete"),
      icon: 'warning',
      confirmButtonColor: '#388E3C',
      confirmButtonText: this.translate.instant("swal_yes_delete"),
      showCancelButton: true,
      cancelButtonColor: '#D32F2F',
      cancelButtonText: this.translate.instant("swal_cancel"),
    }).then((result) => {
      if (result.isConfirmed) {
        this.arrayDesgloseVenta.splice(position,1);
        this.cd.detectChanges();
        this.sumaImporteFunct();
      }
    });
  }

  onSellClick(event : MouseEvent){
    (event.target as HTMLLinkElement).disabled = true;
  }

  decideActivarPuntoVenta(event: any) {
    this.vincularPuntoVenta = event.checked ? true : false;
    event.checked ? $("#seccion_lista_fondo_caja").removeClass("noneView") : $("#seccion_lista_fondo_caja").addClass("noneView");
    if (this.vincularPuntoVenta) {
      this.listaPuntosDeVentaActivos();
    }
  }

  listaPuntosDeVentaActivos(){
    this.pvserv.catalogoPuntoDeVenta('all_partidas','','').subscribe({
      next: (response) => {
        if (response.status === 'success') {
          this.puntosVentaLista = response.catalogo;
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

  selectPuntoDeVenta(alias_punto_venta:string) {
    console.log(alias_punto_venta);
    var selectedPuntoVenta = document.getElementById("selectedPuntoVenta");
    const pvt = this.puntosVentaLista.find((row: any) => row.pv_alias === alias_punto_venta);
    this.puntosVentaToken = typeof pvt !== 'undefined' ? pvt.token_puntodeventa : '';
    typeof pvt !== 'undefined' ? this.validator.correctoSelectBrowser(selectedPuntoVenta) : this.validator.errorSelectBrowser(selectedPuntoVenta);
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
      //this.renderer.setAttribute(this.btnVentaPreReg.nativeElement,"disabled","disabled");
    } else {
      if (valorTotalVenta == totalPago) {
        this.todoPagoVenta();
      } else {
        if (totalPago > valorTotalVenta) {
          this.todoPagoVenta();
          sumaCambio = parseFloat(sumaCambio) + parseFloat(totalPago) - parseFloat(valorTotalVenta);
        }
        if (totalPago < valorTotalVenta) {
          //this.renderer.setAttribute(this.btnVentaPreReg.nativeElement,"disabled","disabled");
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
    //this.renderer.removeAttribute(this.btnVentaPreReg.nativeElement,"disabled");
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
