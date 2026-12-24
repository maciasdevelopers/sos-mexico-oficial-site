import { Component,OnInit, ElementRef, Renderer2, ViewChild, Input, ChangeDetectorRef, NgZone } from '@angular/core';
import { ListaPreciosServiceService } from '../../../../../servicios/modulo_ssic_ingresos/lista-precios-service.service';
import { ValidatorServService } from '../../../../../servicios/shared/forms/validator-serv.service';
import { ImpuestosServService } from '../../../../../servicios/shared/catalogos/impuestos-serv.service';
import { TranslateService } from '@ngx-translate/core';
import Swal from 'sweetalert2';
import numeral from 'numeral';
import { MonedasService } from '../../../../../servicios/shared/catalogos/monedas.service';
import { Popover } from 'primeng/popover';
import { Subject } from 'rxjs';
import { Html5Qrcode } from 'html5-qrcode';

@Component({
  selector: 'ingresos_ventas_lista_precios',
  templateUrl: './lista-precios.component.html',
  standalone:false,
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
    '../../../../../styles/navegador.css',
    '../../../../../styles/field_header.css',
    '../../../../../styles/switches.css',
    '../../../../../styles/colores.css',
    '../../ingresos.css',
    './lista-precios.component.css'
  ]
})
export class ListaPreciosComponent implements OnInit {
  catalogo_listas_precios:any = [];
  lista_precios_general:any = [];
  lista_precios_mercancias:any = [];
  lista_precios_servicios:any = [];

  public window_lista_precios_detalle:boolean = false;
  lista_precios_detalle:any = null;
  public form_precios_detail:boolean = false;

  public window_detalle_esquema:boolean = false;
  public impEsquemasDetalle:any = [];

  preciosDetailEsqImpuestos:any = [];

  esquemasImpuestos:any = [];
  impuesto_selected: any = null;
  catalogo_monedas_api: any = [];
  moneda_selected = null;
  @ViewChild('popOverImpuestos') popOverImpuestos!: Popover;
  
  private destruir$ = new Subject<void>();

  //escaneo
  codigoLeido = '';
  error = '';
  buscando = false;
  escaneando = false;
  //articulo: ArticuloPorCodigo | null = null;

  private lectorQr: Html5Qrcode | null = null;
  private procesandoLectura = false;
  
  private buffer = '';
  private lastKeyTime = 0;
  public scan$ = new Subject<string>();
  private keydownListener = (e: KeyboardEvent) => this.handleKey(e);

  constructor(
    private _monedasServ: MonedasService,
    private precServ:ListaPreciosServiceService,
    private validator:ValidatorServService,
    private _catImp: ImpuestosServService,
    private translate:TranslateService,
    private ngZone: NgZone,
    private cd: ChangeDetectorRef
  ) {
    this.ngZone.runOutsideAngular(() => {
      window.addEventListener('keydown', this.keydownListener);
    });
  }

  ngOnInit(): void {
    this.listarMonedas();
    this.getCatalogoGeneralImpuestos();
    this.catalogoListaPrecios();
    this.catalogoGralListaPrecios();
    this.catalogoProductosListaPrecios();
    this.catalogoServiciosListaPrecios();
  }

  private handleKey(event: KeyboardEvent): void {
    console.log("probando...");
    const now = Date.now();
    // Si pasan más de 50ms entre teclas, fue escritura manual; reinicia el buffer
    if (now - this.lastKeyTime > 50) {
      this.buffer = '';
    }
    this.lastKeyTime = now;

    if (event.key === 'Enter') {
      if (this.buffer.length > 2) {
        const code = this.buffer;
        this.buffer = '';
        this.ngZone.run(() => this.scan$.next(code));
      }
      return;
    }

    if (event.key.length === 1) {
      this.buffer += event.key;
    }
  }

  listarMonedas() {
    this._monedasServ.getApiMonedasCatalogo().subscribe(
      response => {
        if (response.status == 'success') {
          //console.log(response.monedas);
          this.catalogo_monedas_api = response.monedas;
        }
      },
      error => {
        console.log(error);
      }
    );
  }

  getCatalogoGeneralImpuestos(){
    this._catImp.esquemaImpuestosCatalogoEnabled().subscribe(
      response => {
        if (response.status == 'success') {
          this.esquemasImpuestos = response.esquemas;
          //console.log(this.esquemasImpuestos); 
        }
      },
      error => {
        console.log(error);
      }
    );
  }

  catalogoListaPrecios(){
    this.precServ.getCatalogoListaPrecios().subscribe(
      response => {
        if (response.status == 'success') {
          this.catalogo_listas_precios = response.price_list;
        }
      },
      error => {
        console.log(error);
      }
    );
  }

  catalogoGralListaPrecios(){
    this.precServ.getGralListaPrecios().subscribe(
      response => {
        if (response.status == 'success') {
          this.lista_precios_general = response.price_list;
        }
      },
      error => {
        console.log(error);
      }
    );
  }

  scanBarCodeArticuloPriceListGral(event: Event): void {
    const input = event.target as HTMLInputElement;
    const codigo = input.value.trim();

    if (codigo) {
      console.log('Código escaneado:', codigo);
      input.value = ''; // Limpia para el siguiente escaneo
      //this.leerProductoByBarCODE(codigo);
    }
  }
  
  listaPreciosActualizacion(articulo:any){
    this.precServ.getListaPreciosUpdated(articulo.token_det_list_precios).subscribe(
      response => {
        if (response.status == 'success') {
          articulo.lista_vacia = response.lista_vacia;

          articulo.token_det_list_precios = response.token_det_list_precios;
          articulo.lp_articulo_tipo = response.lp_articulo_tipo;
          articulo.lp_moneda_homologada = response.lp_moneda_homologada;
          articulo.lp_moneda_homologada_new = response.lp_moneda_homologada_new;
          articulo.lp_moneda_decimales = response.lp_moneda_decimales;
          articulo.lp_moneda_decimales_new = response.lp_moneda_decimales_new;
          articulo.esquema_impuestos_aplicar = response.esquema_impuestos_aplicar;
          articulo.esquema_impuestos_aplicado = response.esquema_impuestos_aplicado;
          articulo.lp_esquemas_impuestos = response.lp_esquemas_impuestos;
          articulo.lp_precio_base = response.lp_precio_base;
          articulo.lp_precio_base_new = response.lp_precio_base_new;
          articulo.lp_precio_base_format = response.lp_precio_base_format;
          articulo.lp_pub_gen_token = response.lp_pub_gen_token;
          articulo.lp_pub_gen_precio = response.lp_pub_gen_precio;
          articulo.lp_pub_gen_precio_new = response.lp_pub_gen_precio_new;
          articulo.lp_pub_gen_precio_format = response.lp_pub_gen_precio_format;
          articulo.lp_medio_mayoreo_token = response.lp_medio_mayoreo_token;
          articulo.lp_medio_mayoreo_precio = response.lp_medio_mayoreo_precio;
          articulo.lp_medio_mayoreo_precio_new = response.lp_medio_mayoreo_precio_new;
          articulo.lp_medio_mayoreo_precio_format = response.lp_medio_mayoreo_precio_format;
          articulo.lp_mayoreo_distribuidor_token = response.lp_mayoreo_distribuidor_token;
          articulo.lp_mayoreo_distribuidor_precio = response.lp_mayoreo_distribuidor_precio;
          articulo.lp_mayoreo_distribuidor_precio_new = response.lp_mayoreo_distribuidor_precio_new;
          articulo.lp_mayoreo_distribuidor_precio_format = response.lp_mayoreo_distribuidor_precio_format;
          articulo.lp_esp_corpo_token = response.lp_esp_corpo_token;
          articulo.lp_esp_corpo_precio = response.lp_esp_corpo_precio;
          articulo.lp_esp_corpo_precio_new = response.lp_esp_corpo_precio_new;
          articulo.lp_esp_corpo_precio_format = response.lp_esp_corpo_precio_format;
          articulo.lp_promo_liquida_token = response.lp_promo_liquida_token;
          articulo.lp_promo_liquida_precio = response.lp_promo_liquida_precio;
          articulo.lp_promo_liquida_precio_new = response.lp_promo_liquida_precio_new;
          articulo.lp_promo_liquida_precio_format = response.lp_promo_liquida_precio_format;
        }
      },
      error => {
        console.log(error);
      }
    );
  }

  monedaNewChange(opcion: any,articulo:any) {
    var creditoMonedaProv = document.getElementById(articulo.id_moneda_selector);
    const mnd = this.catalogo_monedas_api.find((row: any) => row._filtro_busqueda === opcion._filtro_busqueda);
    articulo.lp_moneda_homologada_new = typeof mnd !== 'undefined' ? mnd.code : '';
    articulo.lp_moneda_decimales_new = typeof mnd !== 'undefined' ? mnd.decimales : '';
    //this.pay_order_tipo_cambio = typeof mnd !== 'undefined' && mnd.code == "MXN" ? 1.00 : 0;
    typeof mnd !== 'undefined' ? this.validator.correctoSelectBrowser(creditoMonedaProv) : this.validator.errorSelectBrowser(creditoMonedaProv);
  }

  esquemaImpAplicar(esquema_token: any,articulo:any) {
    //console.log(esquema_token);
    var desgPayConcepto = document.getElementById(articulo.id_esq_impuest);
    let impList = this.esquemasImpuestos.find((row: any) => row.esquema_token === esquema_token);
    const validacion = esquema_token != '' && typeof impList !== 'undefined';
    articulo.esquema_impuestos_aplicar = validacion ? esquema_token : '';
    validacion ? this.validator.correctoSelectBrowser(desgPayConcepto) : this.validator.errorSelectBrowser(desgPayConcepto);
  }

  enableFieldPrecios(articulo:any){
    const condicion = articulo.lp_moneda_homologada_new != '' && articulo.esquema_impuestos_aplicar != '';
    return condicion;
  }

  inputNewPrecioBase(event: any,articulo:any) {
    const formato = '0.' + '0'.repeat(articulo.lp_moneda_decimales_new);
    const validacion = event.value != 0 && this.validator.filtroNum(event.value);
    var precio_publico_general = 0;
    if (validacion) {
      articulo.lp_precio_base_new = event.value;
      articulo.lp_pub_gen_precio_new = event.value;
      precio_publico_general = articulo.lp_pub_gen_precio_new;
      this.validator.correctoInputRow(event);  
    } else {
      articulo.lp_precio_base_new = 0;
      articulo.lp_pub_gen_precio_new = 0;
      this.validator.errorInputRow(event);
    }
    const precio_format_pg = numeral(precio_publico_general).format(formato);
    articulo.lp_pub_gen_precio_format = '$'+precio_format_pg+" "+articulo.lp_moneda_homologada_new;
  }

  inputNewPubGenPrecio(event: any,articulo:any) {
    const validacion = event.value != "" && this.validator.filtroNum(event.value);
    articulo.lp_pub_gen_precio_new = validacion ? event.value : 0;
    validacion ? this.validator.correctoInputRow(event) : this.validator.errorInputRow(event);
  }

  inputNewMedioMayoreoPrecio(event: any,articulo:any) {
    const validacion = event.value != "" && this.validator.filtroNum(event.value);
    articulo.lp_medio_mayoreo_precio_new = validacion ? event.value : 0;
    validacion ? this.validator.correctoInputRow(event) : this.validator.errorInputRow(event);
  }

  inputNewlpMayoreodistribuidorPrecio(event: any,articulo:any) {
    const validacion = event.value != "" && this.validator.filtroNum(event.value);
    articulo.lp_mayoreo_distribuidor_precio_new = validacion ? event.value : 0;
    validacion ? this.validator.correctoInputRow(event) : this.validator.errorInputRow(event);
  }

  inputNewEspCorpoPrecio(event: any,articulo:any) {
    const validacion = event.value != "" && this.validator.filtroNum(event.value);
    articulo.lp_esp_corpo_precio_new = validacion ? event.value : 0;
    validacion ? this.validator.correctoInputRow(event) : this.validator.errorInputRow(event);
  }

  inputNewPromoLiquidaPrecio(event: any,articulo:any) {
    const validacion = event.value != "" && this.validator.filtroNum(event.value);
    articulo.lp_promo_liquida_precio_new = validacion ? event.value : 0;
    validacion ? this.validator.correctoInputRow(event) : this.validator.errorInputRow(event);
  }
  
  habilitaBTNArtLPReg(articulo:any){
    const okMoneda = articulo.lp_moneda_homologada_new != '' && this.validator.filtroAlfaNumerico(articulo.lp_moneda_homologada_new);
    const okEsqImpuestos = articulo.esquema_impuestos_aplicar != '';
    const okPrecioBase = articulo.lp_precio_base_new > 0 && this.validator.filtroNum(articulo.lp_precio_base_new);
    const okPubgenPrecio = articulo.lp_pub_gen_precio_new > 0 && this.validator.filtroNum(articulo.lp_pub_gen_precio_new);
    const okMedioMayoreoPrecio = articulo.lp_medio_mayoreo_precio_new > 0 && this.validator.filtroNum(articulo.lp_medio_mayoreo_precio_new);
    const okMayoreoDistribuidorPrecio = articulo.lp_mayoreo_distribuidor_precio_new > 0 && this.validator.filtroNum(articulo.lp_mayoreo_distribuidor_precio_new);
    const okEspCorpoPrecio = articulo.lp_esp_corpo_precio_new > 0 && this.validator.filtroNum(articulo.lp_esp_corpo_precio_new);
    const okPromoLiquidaPrecio = articulo.lp_promo_liquida_precio_new > 0 && this.validator.filtroNum(articulo.lp_promo_liquida_precio_new);
    const otrosPrecios = okPubgenPrecio || okMedioMayoreoPrecio || okMayoreoDistribuidorPrecio || okEspCorpoPrecio || okPromoLiquidaPrecio;
    return okMoneda && okPrecioBase && okEsqImpuestos && otrosPrecios;
  }

  registraArtListaPrecios(articulo:any){
    Swal.fire({
      title: this.translate.instant("swal_attenc"),
      text: this.translate.instant("swal_insert"),
      icon: 'warning',
      confirmButtonColor: '#388E3C',
      confirmButtonText: this.translate.instant("swal_yes_insert"),
      showCancelButton: true,
      cancelButtonColor: '#D32F2F',
      cancelButtonText: this.translate.instant("swal_cancel"),
    }).then((result) => {
      if (result.isConfirmed) {
        if (articulo.identificador == 'Producto') {
          this.precServ.registraListaPreciosProd(
            articulo.token_articulo,
            articulo.lp_moneda_homologada_new,
            articulo.esquema_impuestos_aplicar,
            articulo.lp_precio_base_new,
            articulo.lp_pub_gen_precio_new,
            articulo.lp_medio_mayoreo_precio_new,
            articulo.lp_mayoreo_distribuidor_precio_new,
            articulo.lp_esp_corpo_precio_new,
            articulo.lp_promo_liquida_precio_new
          ).subscribe(
            response => {
              let translate_response = this.translate.instant(response.message);
              if (response.status == 'success') {
                Swal.fire({
                  position:'center',
                  icon: 'success',
                  title: translate_response,
                  showConfirmButton:false,
                  timer: 3000
                });
                articulo.token_det_list_precios = response.token_registrado;
                this.listaPreciosActualizacion(articulo);

                let partida_prod = this.lista_precios_mercancias.find((rowProd:any) => rowProd.token_det_list_precios === articulo.token_det_list_precios)
                if (typeof partida_prod !== 'undefined') {
                  this.listaPreciosActualizacion(partida_prod);
                }
                this.limpiarPartidaListaPrecios(articulo);
              }
              if (response.status == 'error') {
                Swal.fire({
                  position:'top-end',
                  icon: 'warning',
                  title: translate_response,
                  showConfirmButton:false,
                  timer: 3000
                })
              }
            },
            error => {
              console.log(error);
            }
          );
        } else {
          this.precServ.registraListaPreciosServ(
            articulo.token_articulo,
            articulo.lp_moneda_homologada_new,
            articulo.esquema_impuestos,
            articulo.lp_precio_base_new,
            articulo.lp_pub_gen_precio_new,
            articulo.lp_medio_mayoreo_precio_new,
            articulo.lp_mayoreo_distribuidor_precio_new,
            articulo.lp_esp_corpo_precio_new,
            articulo.lp_promo_liquida_precio_new
          ).subscribe(
            response => {
              let translate_response = this.translate.instant(response.message);
              if (response.status == 'success') {
                Swal.fire({
                  position:'center',
                  icon: 'success',
                  title: translate_response,
                  showConfirmButton:false,
                  timer: 3000
                });
                articulo.token_det_list_precios = response.token_registrado;
                this.listaPreciosActualizacion(articulo);

                let partida_serv = this.lista_precios_servicios.find((rowServ:any) => rowServ.token_det_list_precios === articulo.token_det_list_precios)
                if (typeof partida_serv !== 'undefined') {
                  this.listaPreciosActualizacion(partida_serv);
                }
                this.limpiarPartidaListaPrecios(articulo);
              }
              if (response.status == 'error') {
                Swal.fire({
                  position:'top-end',
                  icon: 'warning',
                  title: translate_response,
                  showConfirmButton:false,
                  timer: 3000
                })
              }
            },
            error => {
              console.log(error);
            }
          );
        }
      }
    });
  }

  verDetalleListaPrecios(articulo:any){
    this.window_lista_precios_detalle = true;
    this.lista_precios_detalle = articulo;
    this.form_precios_detail = true;
    this.preciosDetailEsqImpuestos = [];
  }

  toggleMails(event: any) {
    this.popOverImpuestos.toggle(event);
  }
  
  lPreciosEditMoneda(opcion: any,articulo:any) {
    var lprecios_update_moneda = document.getElementById("lprecios_update_moneda");
    const mnd = this.catalogo_monedas_api.find((row: any) => row._filtro_busqueda === opcion._filtro_busqueda);
    articulo.lp_moneda_homologada_new = typeof mnd !== 'undefined' ? mnd.code : articulo.lp_moneda_homologada;
    articulo.lp_moneda_decimales_new = typeof mnd !== 'undefined' ? mnd.decimales : articulo.lp_moneda_decimales;
    const validacion = typeof mnd !== 'undefined' && articulo.lp_moneda_homologada_new != articulo.lp_moneda_homologada;
    validacion ? this.validator.correctoSelectBrowser(lprecios_update_moneda) : this.validator.errorSelectBrowser(lprecios_update_moneda);
  }

  lPreciosEditPrecioBase(event: any,articulo:any) {
    articulo.lp_precio_base_new = event.value;
    const validacion = event.value != "" && this.validator.filtroNum(event.value) && articulo.lp_precio_base_new != articulo.lp_precio_base;
    validacion ? this.validator.correctoInputRow(event) : this.validator.errorInputRow(event);
  }

  lPreciosEditPrecioPubGen(event: any,articulo:any) {
    articulo.lp_pub_gen_precio_new = event.value;
    const validacion = event.value != "" && this.validator.filtroNum(event.value) && articulo.lp_pub_gen_precio_new != articulo.lp_pub_gen_precio;
    validacion ? this.validator.correctoInputRow(event) : this.validator.errorInputRow(event);
  }

  lPreciosEditPrecioMedioMayoreo(event: any,articulo:any) {
    articulo.lp_medio_mayoreo_precio_new = event.value;
    const validacion = event.value != "" && this.validator.filtroNum(event.value) && articulo.lp_medio_mayoreo_precio_new != articulo.lp_medio_mayoreo_precio;
    validacion ? this.validator.correctoInputRow(event) : this.validator.errorInputRow(event);
  }

  lPreciosEditPrecioMayoreodistribuidor(event: any,articulo:any) {
    articulo.lp_mayoreo_distribuidor_precio_new = event.value;
    const validacion = event.value != "" && this.validator.filtroNum(event.value) && articulo.lp_mayoreo_distribuidor_precio_new != articulo.lp_mayoreo_distribuidor_precio;
    validacion ? this.validator.correctoInputRow(event) : this.validator.errorInputRow(event);
  }

  lPreciosEditPrecioEspCorpo(event: any,articulo:any) {
    articulo.lp_esp_corpo_precio_new = event.value;
    const validacion = event.value != "" && this.validator.filtroNum(event.value) && articulo.lp_esp_corpo_precio_new != articulo.lp_esp_corpo_precio;
    validacion ? this.validator.correctoInputRow(event) : this.validator.errorInputRow(event);
  }

  lPreciosEditPrecioPromoLiquida(event: any,articulo:any) {
    articulo.lp_promo_liquida_precio_new = event.value;
    const validacion = event.value != "" && this.validator.filtroNum(event.value) && articulo.lp_promo_liquida_precio_new != articulo.lp_promo_liquida_precio;
    validacion ? this.validator.correctoInputRow(event) : this.validator.errorInputRow(event);
  }

  verDetalleEsquemaImpuesto(esquema_token:any){
    this._catImp.seleccionarEsquemaImpuestosInfo(esquema_token).subscribe(
      response => {
        if (response.status == 'success') {
          //console.log(response.esquemas);
          this.window_detalle_esquema = true;
          this.impEsquemasDetalle = response.esquemas; 
        }
      }, 
      error => {
        console.log(error);
      }
    )
  }

  nuevoEsquemaImpuestos(articulo:any,esquema:any): void {
    Swal.fire({
      title: this.translate.instant("swal_attenc"),
      text: this.translate.instant("swal_update"),
      icon: 'warning',
      confirmButtonColor: '#388E3C',
      confirmButtonText: this.translate.instant("swal_yes_update"),
      showCancelButton: true,
      cancelButtonColor: '#D32F2F',
      cancelButtonText: this.translate.instant("swal_cancel"),
    }).then((result) => {
      if (result.isConfirmed) {
        articulo.esquema_impuestos_aplicar = esquema.esquema_token;
        this.cd.detectChanges();
      }
    });
  }

  habilitaBTNArtLPUpdate(articulo:any){
    const okMoneda = articulo.lp_moneda_homologada_new != '' && this.validator.filtroAlfaNumerico(articulo.lp_moneda_homologada_new) && articulo.lp_moneda_homologada_new != articulo.lp_moneda_homologada;
    const okImpuestos = articulo.esquema_impuestos_aplicar != '' && articulo.esquema_impuestos_aplicar != articulo.esquema_impuestos_aplicado;
    
    const okPrecioBase = articulo.lp_precio_base_new > 0 && this.validator.filtroNum(articulo.lp_precio_base_new) && articulo.lp_precio_base_new != articulo.lp_precio_base;
    const okPubgenPrecio = articulo.lp_pub_gen_precio_new > 0 && this.validator.filtroNum(articulo.lp_pub_gen_precio_new) && articulo.lp_pub_gen_precio_new != articulo.lp_pub_gen_precio;
    const okMedioMayoreoPrecio = articulo.lp_medio_mayoreo_precio_new > 0 && this.validator.filtroNum(articulo.lp_medio_mayoreo_precio_new) && articulo.lp_medio_mayoreo_precio_new != articulo.lp_medio_mayoreo_precio;
    const okMayoreoDistribuidorPrecio = articulo.lp_mayoreo_distribuidor_precio_new > 0 && this.validator.filtroNum(articulo.lp_mayoreo_distribuidor_precio_new) && articulo.lp_mayoreo_distribuidor_precio_new != articulo.lp_mayoreo_distribuidor_precio;
    const okEspCorpoPrecio = articulo.lp_esp_corpo_precio_new > 0 && this.validator.filtroNum(articulo.lp_esp_corpo_precio_new) && articulo.lp_esp_corpo_precio_new != articulo.lp_esp_corpo_precio;
    const okPromoLiquidaPrecio = articulo.lp_promo_liquida_precio_new > 0 && this.validator.filtroNum(articulo.lp_promo_liquida_precio_new) && articulo.lp_promo_liquida_precio_new != articulo.lp_promo_liquida_precio;
    //const esquemasParaEliminar = articulo.lp_esquemas_impuestos.filter((rowEsq:any) => rowEsq.esquema_proceso_eliminacion);
    //const okEsquemaEliminar = esquemasParaEliminar.length > 0;
    return okMoneda || okImpuestos || okPrecioBase || okPubgenPrecio || okMedioMayoreoPrecio || okMayoreoDistribuidorPrecio || okEspCorpoPrecio || okPromoLiquidaPrecio;// || okEsquemaEliminar;
  }

  limpiarPartidaListaPrecios(articulo:any){
    var gralInputPrecioBase = document.getElementById(articulo.idPriceListInputPrecioBase);
    this.validator.limpiaInputRow(gralInputPrecioBase);

    var gralInputPrecioPublicoGeneral = document.getElementById(articulo.idPriceListInputPrecioPublicoGeneral);
    this.validator.limpiaInputRow(gralInputPrecioPublicoGeneral);
    
    var gralInputPrecioMedioMayoreo = document.getElementById(articulo.idPriceListInputPrecioMedioMayoreo);
    this.validator.limpiaInputRow(gralInputPrecioMedioMayoreo);
    
    var gralInputPrecioMayoreo = document.getElementById(articulo.idPriceListInputPrecioMayoreo);
    this.validator.limpiaInputRow(gralInputPrecioMayoreo);
    
    var gralInputPrecioEspecialCorporativo = document.getElementById(articulo.idPriceListInputPrecioEspecialCorporativo);
    this.validator.limpiaInputRow(gralInputPrecioEspecialCorporativo);
    
    var gralInputPrecioPromocionalLiquidacion = document.getElementById(articulo.idPriceListInputPrecioPromocionalLiquidacion);
    this.validator.limpiaInputRow(gralInputPrecioPromocionalLiquidacion);
  }

  //mercancias
    catalogoProductosListaPrecios(){
      this.precServ.getProductosListaPrecios().subscribe(
        response => {
          if (response.status == 'success') {
            this.lista_precios_mercancias = response.price_list;
            //console.log(this.lista_precios_mercancias);
          }
        },
        error => {
          console.log(error);
        }
      );
    }
    
    scanBarCodeArticuloPriceListMerc(event: Event): void {
      const input = event.target as HTMLInputElement;
      const codigo = input.value.trim();
  
      if (codigo) {
        console.log('Código escaneado:', codigo);
        input.value = ''; // Limpia para el siguiente escaneo
        //this.leerProductoByBarCODE(codigo);
      }
    }

    registraProdListaPrecios(articulo:any){
      Swal.fire({
        title: this.translate.instant("swal_attenc"),
        text: this.translate.instant("swal_insert"),
        icon: 'warning',
        confirmButtonColor: '#388E3C',
        confirmButtonText: this.translate.instant("swal_yes_insert"),
        showCancelButton: true,
        cancelButtonColor: '#D32F2F',
        cancelButtonText: this.translate.instant("swal_cancel"),
      }).then((result) => {
        if (result.isConfirmed) {
          this.precServ.registraListaPreciosProd(
            articulo.token_articulo,
            articulo.lp_moneda_homologada_new,
            articulo.esquema_impuestos_aplicar,
            articulo.lp_precio_base_new,
            articulo.lp_pub_gen_precio_new,
            articulo.lp_medio_mayoreo_precio_new,
            articulo.lp_mayoreo_distribuidor_precio_new,
            articulo.lp_esp_corpo_precio_new,
            articulo.lp_promo_liquida_precio_new
          ).subscribe(
            response => {
              let translate_response = this.translate.instant(response.message);
              if (response.status == 'success') {
                Swal.fire({
                  position:'center',
                  icon: 'success',
                  title: translate_response,
                  showConfirmButton:false,
                  timer: 3000
                });
                articulo.token_det_list_precios = response.token_registrado;
                this.listaPreciosActualizacion(articulo);
                this.limpiarPartidaListaPrecios(articulo);
              }
              if (response.status == 'error') {
                Swal.fire({
                  position:'top-end',
                  icon: 'warning',
                  title: translate_response,
                  showConfirmButton:false,
                  timer: 3000
                })
              }
            },
            error => {
              console.log(error);
            }
          );
        }
      });
    }

    actualizaPrecioProducto(articulo:any){
      Swal.fire({
        title: this.translate.instant("swal_attenc"),
        text: this.translate.instant("swal_update"),
        icon: 'warning',
        confirmButtonColor: '#388E3C',
        confirmButtonText: this.translate.instant("swal_yes_update"),
        showCancelButton: true,
        cancelButtonColor: '#D32F2F',
        cancelButtonText: this.translate.instant("swal_cancel"),
      }).then((result) => {
        if (result.isConfirmed) {
          this.form_precios_detail = false;
          this.precServ.actualizaListaPreciosProd(
            articulo.token_articulo,
            articulo.token_det_list_precios,
            articulo.lp_moneda_homologada_new,
            articulo.esquema_impuestos_aplicar,
            articulo.lp_precio_base_new,
            articulo.lp_pub_gen_precio_new,
            articulo.lp_medio_mayoreo_precio_new,
            articulo.lp_mayoreo_distribuidor_precio_new,
            articulo.lp_esp_corpo_precio_new,
            articulo.lp_promo_liquida_precio_new
          ).subscribe(
            response => {
              let translate_response = this.translate.instant(response.message);
              if (response.status == 'success') {
                Swal.fire({
                  position:'center',
                  icon: 'success',
                  title: translate_response,
                  showConfirmButton:false,
                  timer: 3000
                });
                this.listaPreciosActualizacion(articulo);
                let partida_general = this.lista_precios_general.find((row_gral:any) => row_gral.token_det_list_precios === articulo.token_det_list_precios)
                if (typeof partida_general !== 'undefined') {
                  this.listaPreciosActualizacion(partida_general);
                }

                let partida_prod = this.lista_precios_mercancias.find((rowProd:any) => rowProd.token_det_list_precios === articulo.token_det_list_precios)
                if (typeof partida_prod !== 'undefined') {
                  this.listaPreciosActualizacion(partida_prod);
                }
                this.form_precios_detail = true;
              }
              if (response.status == 'error') {
                Swal.fire({
                  position:'top-end',
                  icon: 'warning',
                  title: translate_response,
                  showConfirmButton:false,
                  timer: 3000
                })
              }
            },
            error => {
              console.log(error);
            }
          );
        }
      });
    }

  //servicios
    catalogoServiciosListaPrecios(){
      this.precServ.getServiciosListaPrecios().subscribe(
        response => {
          if (response.status == 'success') {
            this.lista_precios_servicios = response.price_list;
            //console.log(this.lista_precios_servicios);
          }
        },
        error => {
          console.log(error);
        }
      );
    }

    scanBarCodeArticuloPriceListServ(event: Event): void {
      const input = event.target as HTMLInputElement;
      const codigo = input.value.trim();
  
      if (codigo) {
        console.log('Código escaneado:', codigo);
        input.value = ''; // Limpia para el siguiente escaneo
        //this.leerProductoByBarCODE(codigo);
      }
    }
  
    registraServListaPrecios(articulo:any){
      Swal.fire({
        title: this.translate.instant("swal_attenc"),
        text: this.translate.instant("swal_insert"),
        icon: 'warning',
        confirmButtonColor: '#388E3C',
        confirmButtonText: this.translate.instant("swal_yes_insert"),
        showCancelButton: true,
        cancelButtonColor: '#D32F2F',
        cancelButtonText: this.translate.instant("swal_cancel"),
      }).then((result) => {
        if (result.isConfirmed) {
          this.precServ.registraListaPreciosServ(
            articulo.token_articulo,
            articulo.lp_moneda_homologada_new,
            articulo.esquema_impuestos_aplicar,
            articulo.lp_precio_base_new,
            articulo.lp_pub_gen_precio_new,
            articulo.lp_medio_mayoreo_precio_new,
            articulo.lp_mayoreo_distribuidor_precio_new,
            articulo.lp_esp_corpo_precio_new,
            articulo.lp_promo_liquida_precio_new
          ).subscribe(
            response => {
              let translate_response = this.translate.instant(response.message);
              if (response.status == 'success') {
                Swal.fire({
                  position:'center',
                  icon: 'success',
                  title: translate_response,
                  showConfirmButton:false,
                  timer: 3000
                });
                articulo.token_det_list_precios = response.token_registrado;
                this.listaPreciosActualizacion(articulo);
                this.limpiarPartidaListaPrecios(articulo);
              }
              if (response.status == 'error') {
                Swal.fire({
                  position:'top-end',
                  icon: 'warning',
                  title: translate_response,
                  showConfirmButton:false,
                  timer: 3000
                })
              }
            },
            error => {
              console.log(error);
            }
          );
        }
      });
    }

    actualizaPrecioServicio(articulo:any){
      Swal.fire({
        title: this.translate.instant("swal_attenc"),
        text: this.translate.instant("swal_update"),
        icon: 'warning',
        confirmButtonColor: '#388E3C',
        confirmButtonText: this.translate.instant("swal_yes_update"),
        showCancelButton: true,
        cancelButtonColor: '#D32F2F',
        cancelButtonText: this.translate.instant("swal_cancel"),
      }).then((result) => {
        if (result.isConfirmed) {
          this.form_precios_detail = false;
          this.precServ.actualizaListaPreciosServ(
            articulo.token_articulo,
            articulo.token_det_list_precios,
            articulo.lp_moneda_homologada_new,
            articulo.esquema_impuestos_aplicar,
            articulo.lp_precio_base_new,
            articulo.lp_pub_gen_precio_new,
            articulo.lp_medio_mayoreo_precio_new,
            articulo.lp_mayoreo_distribuidor_precio_new,
            articulo.lp_esp_corpo_precio_new,
            articulo.lp_promo_liquida_precio_new
          ).subscribe(
            response => {
              let translate_response = this.translate.instant(response.message);
              if (response.status == 'success') {
                Swal.fire({
                  position:'center',
                  icon: 'success',
                  title: translate_response,
                  showConfirmButton:false,
                  timer: 3000
                });
                this.listaPreciosActualizacion(articulo);
                let partida_general = this.lista_precios_general.find((row_gral:any) => row_gral.token_det_list_precios === articulo.token_det_list_precios)
                if (typeof partida_general !== 'undefined') {
                  this.listaPreciosActualizacion(partida_general);
                }

                let partida_serv = this.lista_precios_servicios.find((rowServ:any) => rowServ.token_det_list_precios === articulo.token_det_list_precios)
                if (typeof partida_serv !== 'undefined') {
                  this.listaPreciosActualizacion(partida_serv);
                }
                this.form_precios_detail = true;
              }
              if (response.status == 'error') {
                Swal.fire({
                  position:'top-end',
                  icon: 'warning',
                  title: translate_response,
                  showConfirmButton:false,
                  timer: 3000
                })
              }
            },
            error => {
              console.log(error);
            }
          );
        }
      });
    }

  ngOnDestroy() {
    window.removeEventListener('keydown', this.keydownListener);
    this.scan$.complete();
    this.destruir$.next();
    this.destruir$.complete();
  }
}
