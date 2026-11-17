import { Component,OnInit, ElementRef, Renderer2, ViewChild, Input } from '@angular/core';
import { ListaPreciosServiceService } from '../../../../../servicios/ssic/lista-precios-service.service';
import { ProductosService } from '../../../../../servicios/ssic/productos.service';
import { ServiciosService } from '../../../../../servicios/ssic/servicios.service';
import { ActivatedRoute } from '@angular/router';
import { ValidatorServService } from '../../../../../servicios/validator-serv.service';
import { ImpuestosServService } from '../../../../../servicios/ssic/impuestos-serv.service';
import { TranslateService } from '@ngx-translate/core';
import Swal from 'sweetalert2';
import { MonedasService } from '../../../../../servicios/monedas.service';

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
    '../../ingresos.css',
    './lista-precios.component.css'
  ]
})
export class ListaPreciosComponent implements OnInit {
  catalogo_listas_precios:any = [];
  lista_precios_general:any = [];
  lista_precios_mercancias:any = [];
  lista_precios_servicios:any = [];

  impuestosIngresos:any = [];
  impuesto_selected: any = null;
  catalogo_monedas_api: any = [];
  moneda_selected = null;

  constructor(
    private router:ActivatedRoute,
    private _monedasServ: MonedasService,
    private precServ:ListaPreciosServiceService,
    private _prodService:ProductosService,
    private validator:ValidatorServService,
    private _catImp: ImpuestosServService,
    private translate:TranslateService,
    private _servicioServ:ServiciosService) {
  }

  ngOnInit(): void {
    this.listarMonedas();
    this.getCatalogoGeneralImpuestos();
    this.catalogoListaPrecios();
    this.catalogoGralListaPrecios();
    this.catalogoProductosListaPrecios();
    this.catalogoServiciosListaPrecios();
  }

  listarMonedas() {
    this._monedasServ.getApiMonedasCatalogo().subscribe(
      response => {
        if (response.status == 'success') {
          console.log(response.monedas);
          this.catalogo_monedas_api = response.monedas;
        }
      },
      error => {
        console.log(error);
      }
    );
  }

  getCatalogoGeneralImpuestos(){
    this._catImp.catalogoImpuestosTrueIngresos().subscribe(
      response => {
        if (response.status == 'success') {
          this.impuestosIngresos = response.impuestos;
          console.log(this.impuestosIngresos); 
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

  catalogoProductosListaPrecios(){
    this.precServ.getProductosListaPrecios().subscribe(
      response => {
        if (response.status == 'success') {
          this.lista_precios_mercancias = response.datosProducto;
          console.log(this.lista_precios_mercancias);
        }
      },
      error => {
        console.log(error);
      }
    );
  }

  catalogoServiciosListaPrecios(){
    this.precServ.getServiciosListaPrecios().subscribe(
      response => {
        if (response.status == 'success') {
          this.lista_precios_servicios = response.datosServicio;
          console.log(this.lista_precios_servicios);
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

  changeDesgPayConcepto(token_catalogo_impuesto: any,articulo: any,index:number) {
    console.log(token_catalogo_impuesto);
    var desgPayConcepto = document.getElementById("selectLPImpuestos"+index);
    let impList = this.impuestosIngresos.find((row: any) => row.token_catalogo_impuesto === token_catalogo_impuesto);
    const validacion = token_catalogo_impuesto != '' && typeof impList !== 'undefined';
    if (validacion) {      
      articulo.lp_impuestos_new.push({
        "token_catalogo_impuesto": token_catalogo_impuesto
      });
    }
    validacion ? this.validator.correctoSelectBrowser(desgPayConcepto) : this.validator.errorSelectBrowser(desgPayConcepto);
  }

  inputNewPrecioBase(event: any,articulo:any) {
    const validacion = event.value != "" && this.validator.filtroNum(event.value);
    articulo.lp_precio_base_new = validacion ? event.value : 0;
    validacion ? this.validator.correctoInputRow(event) : this.validator.errorInputRow(event);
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
    const okImpuestos = articulo.lp_esquemas_impuestos_new.length > 0 || articulo.lp_impuestos_new.length;
    const okPrecioBase = articulo.lp_precio_base_new > 0 && this.validator.filtroNum(articulo.lp_precio_base_new);
    const okPubgenPrecio = articulo.lp_pub_gen_precio_new > 0 && this.validator.filtroNum(articulo.lp_pub_gen_precio_new);
    const okMedioMayoreoPrecio = articulo.lp_medio_mayoreo_precio_new > 0 && this.validator.filtroNum(articulo.lp_medio_mayoreo_precio_new);
    const okMayoreoDistribuidorPrecio = articulo.lp_mayoreo_distribuidor_precio_new > 0 && this.validator.filtroNum(articulo.lp_mayoreo_distribuidor_precio_new);
    const okEspCorpoPrecio = articulo.lp_esp_corpo_precio_new > 0 && this.validator.filtroNum(articulo.lp_esp_corpo_precio_new);
    const okPromoLiquidaPrecio = articulo.lp_promo_liquida_precio_new > 0 && this.validator.filtroNum(articulo.lp_promo_liquida_precio_new);
    const otrosPrecios = okPubgenPrecio || okMedioMayoreoPrecio || okMayoreoDistribuidorPrecio || okEspCorpoPrecio || okPromoLiquidaPrecio;
    return okMoneda && okPrecioBase && otrosPrecios;
  }

  registraArtListaPrecios(articulo:any){
    Swal.fire({
      title: this.translate.instant("swal_attenc"),
      text: "¿Desea guardar el precio de este producto?",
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
            articulo.lp_esquemas_impuestos_new,
            articulo.lp_impuestos_new,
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
                this.catalogoGralListaPrecios();
                //this.getProductosLista();
                //this.getServiciosLista();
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
            articulo.lp_esquemas_impuestos_new,
            articulo.lp_impuestos_new,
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
                this.catalogoGralListaPrecios();
                //this.getProductosLista();
                //this.getServiciosLista();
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
    })
  }

  limpiarPartidaListaPrecios(articulo:any){
    var gralInputPrecioBase = document.getElementById(articulo.idGralInputPrecioBase);
    this.validator.limpiaInputRow(gralInputPrecioBase);

    var gralInputPrecioPublicoGeneral = document.getElementById(articulo.idGralInputPrecioPublicoGeneral);
    this.validator.limpiaInputRow(gralInputPrecioPublicoGeneral);
    
    var gralInputPrecioMedioMayoreo = document.getElementById(articulo.idGralInputPrecioMedioMayoreo);
    this.validator.limpiaInputRow(gralInputPrecioMedioMayoreo);
    
    var gralInputPrecioMayoreo = document.getElementById(articulo.idGralInputPrecioMayoreo);
    this.validator.limpiaInputRow(gralInputPrecioMayoreo);
    
    var gralInputPrecioEspecialCorporativo = document.getElementById(articulo.idGralInputPrecioEspecialCorporativo);
    this.validator.limpiaInputRow(gralInputPrecioEspecialCorporativo);
    
    var gralInputPrecioPromocionalLiquidacion = document.getElementById(articulo.idGralInputPrecioPromocionalLiquidacion);
    this.validator.limpiaInputRow(gralInputPrecioPromocionalLiquidacion);
  }

  monedaUpdateChange(opcion: any) {
    var creditoMonedaProv = document.getElementById("creditoMonedaProv");
    const mnd = this.catalogo_monedas_api.find((row: any) => row._filtro_busqueda === opcion._filtro_busqueda);
    //this.provModelo.moneda_code = typeof mnd !== 'undefined' ? mnd.code : '';
    //this.provModelo.moneda_decimales = typeof mnd !== 'undefined' ? mnd.decimales : '';
    //this.pay_order_tipo_cambio = typeof mnd !== 'undefined' && mnd.code == "MXN" ? 1.00 : 0;
    typeof mnd !== 'undefined' ? this.validator.correctoSelectBrowser(creditoMonedaProv) : this.validator.errorSelectBrowser(creditoMonedaProv);
  }

  //mercancias
    vinculaImpuestoproducto(event:any,token_cat_impuestos:any,token_cat_productos:any){
      Swal.fire({
        title: this.translate.instant("swal_attenc"),
        text: "¿Desea vincular este impuesto con la mercancia seleccionada?",
        icon: 'warning',
        confirmButtonColor: '#388E3C',
        confirmButtonText: 'Sí, vincular',
        showCancelButton: true,
        cancelButtonColor: '#D32F2F',
        cancelButtonText: this.translate.instant("swal_cancel"),
      }).then((result) => {
        if (result.isConfirmed) {
          for (let i = 0; i < this.lista_precios_mercancias.length; i++) {
            const mercancia = this.lista_precios_mercancias[i];
            if (mercancia['c_token'] == token_cat_productos) {
              //var simulated = mercancia['simulated'];
              for (let position2 = 0; position2 < mercancia['arrayListaPrecios'].length; position2++) {
                var precio_detalle = mercancia['arrayListaPrecios'][position2]['precio_detalle'];
                var simulacion = mercancia['arrayListaPrecios'][position2]['simulacion'];

                if (simulacion == '0.00') {
                  if (precio_detalle != '') {
                    simulacion = precio_detalle;
                  } else {
                    simulacion = 10.00;
                  }
                }

                for (let index = 0; index < this.impuestosIngresos.length; index++) {
                  const impuestoo = this.impuestosIngresos[index];
                  if (impuestoo['c_token'] == token_cat_impuestos) {
                    var tipo = '';

                    if (impuestoo['tipo'] == '001'){
                      tipo = 'impuestos Federales';
                    }
                    if (impuestoo['tipo'] == '002'){
                      tipo = 'impuestos Estatales';
                    }
                    if (impuestoo['tipo'] == '003'){
                      tipo = 'impuestos Locales';
                    }

                    var importe_imp:any = 0;
                    if (impuestoo['por_cuo'] == 'cuota') {
                      importe_imp = impuestoo['importe'];
                    } else {
                      importe_imp = simulacion * (impuestoo['importe'] / 100);
                    }

                    mercancia['arrayListaPrecios'][position2]['impuestoArray'].push({
                      "token_cat_impuestos":impuestoo['c_token'],
                      "tipo":tipo,
                      "concepto":impuestoo['concepto']+ '('+impuestoo['alias']+')',
                      "ret_tras":impuestoo['ret_tras'],
                      "importe":impuestoo['importe']+' ('+impuestoo['por_cuo']+')',
                      "formatTotalImp":"$"+parseFloat(importe_imp),
                    })

                    if (impuestoo['ret_tras'] == 'retenido') {
                      simulacion = parseFloat(simulacion) - parseFloat(importe_imp);
                    }

                    if (impuestoo['ret_tras'] == 'trasladado') {
                      simulacion = parseFloat(simulacion) + parseFloat(importe_imp);
                    }

                    mercancia['arrayListaPrecios'][position2]['simulacion'] = simulacion;
                    mercancia['simulated'] = simulacion;
                  }
                }
              }
              event.checked = true;
              event.disabled = true;
            }
          }
        } else {
          event.checked = false;
          event.disabled = false;
        }
      })
    }

    unVincImpuestoproducto(event:any,token_cat_impuestos:any,token_cat_productos:any){
      Swal.fire({
        title: this.translate.instant("swal_attenc"),
        text: "¿Desea desvincular este impuesto de la mercancia seleccionada?",
        icon: 'warning',
        confirmButtonColor: '#388E3C',
        confirmButtonText: 'Sí, desvincular',
        showCancelButton: true,
        cancelButtonColor: '#D32F2F',
        cancelButtonText: this.translate.instant("swal_cancel"),
      }).then((result) => {
        if (result.isConfirmed) {
          var modalContentImpuestos = $(event).parents(".modalContentImpuestos").find(".tabimpuestosLista");
          for (let index = 0; index < this.impuestosIngresos.length; index++) {
            const impuestoo = this.impuestosIngresos[index];
            if (impuestoo['c_token'] == token_cat_impuestos) {
              var radioButton = $(modalContentImpuestos).find("input.checkboxImp").eq(index);
              radioButton.attr("checked");
              radioButton.removeAttr("disabled");

              for (let i = 0; i < this.lista_precios_mercancias.length; i++) {
                const mercancia = this.lista_precios_mercancias[i];
                if (mercancia['c_token'] == token_cat_productos) {

                  for (let position2 = 0; position2 < mercancia['arrayListaPrecios'].length; position2++) {
                    for (let im = 0; im < mercancia['arrayListaPrecios'][position2]['impuestoArray'].length; im++) {
                      const inside = mercancia['arrayListaPrecios'][position2]['impuestoArray'][im];
                      if (inside['token_cat_impuestos'] == token_cat_impuestos) {
                        mercancia['arrayListaPrecios'][position2]['impuestoArray'].splice(im,1);
                      }
                    }

                    if (mercancia['arrayListaPrecios'][position2]['impuestoArray'].length > 0) {
                      this.revinculaImpproducto(token_cat_productos,position2);
                    } else {
                      mercancia['arrayListaPrecios'][position2]['simulacion'] = '0.00';
                    }
                  }

                }
              }

            }
          }
        }
      })
    }

    validaPrecioLista(event:any,token_cat_productos:any,position2:any){
      if (event.value != '' && this.validator.filtroCosto(event.value) == true) {
        this.validator.correctoInputRow(event);
        for (let i = 0; i < this.lista_precios_mercancias.length; i++) {
          const mercancia = this.lista_precios_mercancias[i];
          if (mercancia['c_token'] == token_cat_productos) {
            mercancia['arrayListaPrecios'][position2]['precio_detalle'] = event.value;

            var precio_detalle = mercancia['arrayListaPrecios'][position2]['precio_detalle'];
            var simulacion = mercancia['arrayListaPrecios'][position2]['simulacion'];
            simulacion = precio_detalle;

            for (let imp = 0; imp <  mercancia['arrayListaPrecios'][position2]['impuestoArray'].length; imp++) {
              const implist =  mercancia['arrayListaPrecios'][position2]['impuestoArray'][imp];
              for (let index = 0; index < this.impuestosIngresos.length; index++) {
                const impuestoo = this.impuestosIngresos[index];
                if (impuestoo['c_token'] == implist['token_cat_impuestos']) {
                  var importe_imp:any = 0;
                  if (impuestoo['por_cuo'] == 'cuota') {
                    importe_imp = impuestoo['importe'];
                  } else {
                    importe_imp = simulacion * (impuestoo['importe'] / 100);
                  }

                  if (impuestoo['ret_tras'] == 'retenido') {
                    simulacion = parseFloat(simulacion) - parseFloat(importe_imp);
                  }

                  if (impuestoo['ret_tras'] == 'trasladado') {
                    simulacion = parseFloat(simulacion) + parseFloat(importe_imp);
                  }

                  mercancia['arrayListaPrecios'][position2]['simulacion'] = simulacion;
                }
              }
            }

            
            
          }
        }
        console.log(this.lista_precios_mercancias);
      } else {
        this.validator.errorInputRow(event);
        for (let i = 0; i < this.lista_precios_mercancias.length; i++) {
          const mercancia = this.lista_precios_mercancias[i];
          if (mercancia['c_token'] == token_cat_productos) {
            mercancia['arrayListaPrecios'][position2]['precio_detalle'] = '';
          }
        }
      }
    }

    vinculaImpuestoproducto2(event:any,token_cat_impuestos:any,token_cat_productos:any,position2:any){
      Swal.fire({
        title: this.translate.instant("swal_attenc"),
        text: "¿Desea vincular este impuesto con la mercancia seleccionada?",
        icon: 'warning',
        confirmButtonColor: '#388E3C',
        confirmButtonText: 'Sí, vincular',
        showCancelButton: true,
        cancelButtonColor: '#D32F2F',
        cancelButtonText: this.translate.instant("swal_cancel"),
      }).then((result) => {
        if (result.isConfirmed) {
          for (let i = 0; i < this.lista_precios_mercancias.length; i++) {
            const mercancia = this.lista_precios_mercancias[i];
            if (mercancia['c_token'] == token_cat_productos) {
              var precio_detalle = mercancia['arrayListaPrecios'][position2]['precio_detalle'];
              var simulacion = mercancia['arrayListaPrecios'][position2]['simulacion'];

              if (simulacion == '0.00') {
                if (precio_detalle != '') {
                  simulacion = precio_detalle;
                } else {
                  simulacion = 10.00;
                }
              }

              for (let index = 0; index < this.impuestosIngresos.length; index++) {
                const impuestoo = this.impuestosIngresos[index];
                if (impuestoo['c_token'] == token_cat_impuestos) {
                  var tipo = '';

                  if (impuestoo['tipo'] == '001'){
                    tipo = 'impuestos Federales';
                  }
                  if (impuestoo['tipo'] == '002'){
                    tipo = 'impuestos Estatales';
                  }
                  if (impuestoo['tipo'] == '003'){
                    tipo = 'impuestos Locales';
                  }

                  var importe_imp:any = 0;
                  if (impuestoo['por_cuo'] == 'cuota') {
                    importe_imp = impuestoo['importe'];
                  } else {
                    importe_imp = simulacion * (impuestoo['importe'] / 100);
                  }

                  mercancia['arrayListaPrecios'][position2]['impuestoArray'].push({
                    "token_cat_impuestos":impuestoo['c_token'],
                    "tipo":tipo,
                    "concepto":impuestoo['concepto']+ '('+impuestoo['alias']+')',
                    "ret_tras":impuestoo['ret_tras'],
                    "importe":impuestoo['importe']+' ('+impuestoo['por_cuo']+')',
                    "formatTotalImp":"$"+parseFloat(importe_imp),
                  })

                  if (impuestoo['ret_tras'] == 'retenido') {
                    simulacion = parseFloat(simulacion) - parseFloat(importe_imp);
                  }

                  if (impuestoo['ret_tras'] == 'trasladado') {
                    simulacion = parseFloat(simulacion) + parseFloat(importe_imp);
                  }

                  mercancia['arrayListaPrecios'][position2]['simulacion'] = simulacion;

                }
              }

              event.checked = true;
              event.disabled = true;
            }
          }
        } else {
          event.checked = false;
          event.disabled = false;
        }
      })
    }

    unVincImpuestoproducto2(event:any,token_cat_impuestos:any,token_cat_productos:any,position2:any){
      Swal.fire({
        title: this.translate.instant("swal_attenc"),
        text: "¿Desea desvincular este impuesto de la mercancia seleccionada?",
        icon: 'warning',
        confirmButtonColor: '#388E3C',
        confirmButtonText: 'Sí, desvincular',
        showCancelButton: true,
        cancelButtonColor: '#D32F2F',
        cancelButtonText: this.translate.instant("swal_cancel"),
      }).then((result) => {
        if (result.isConfirmed) {
          var modalContentImpuestos = $(event).parents(".modalContentImpuestos").find(".tabimpuestosLista");
          for (let index = 0; index < this.impuestosIngresos.length; index++) {
            const impuestoo = this.impuestosIngresos[index];
            if (impuestoo['c_token'] == token_cat_impuestos) {
              var radioButton = $(modalContentImpuestos).find("input.checkboxImp").eq(index);
              radioButton.attr("checked");
              radioButton.removeAttr("disabled");

              for (let i = 0; i < this.lista_precios_mercancias.length; i++) {
                const mercancia = this.lista_precios_mercancias[i];
                if (mercancia['c_token'] == token_cat_productos) {

                  for (let im = 0; im < mercancia['arrayListaPrecios'][position2]['impuestoArray'].length; im++) {
                    const inside = mercancia['arrayListaPrecios'][position2]['impuestoArray'][im];
                    if (inside['token_cat_impuestos'] == token_cat_impuestos) {
                      mercancia['arrayListaPrecios'][position2]['impuestoArray'].splice(im,1);
                    }
                  }

                  if (mercancia['arrayListaPrecios'][position2]['impuestoArray'].length > 0) {
                    this.revinculaImpproducto(token_cat_productos,position2);
                  } else {
                    mercancia['arrayListaPrecios'][position2]['simulacion'] = '0.00';
                  }
                }
              }

            }
          }
        }
      })
    }

    revinculaImpproducto(token_cat_productos:any,position2:any){
      for (let i = 0; i < this.lista_precios_mercancias.length; i++) {
        const mercancia = this.lista_precios_mercancias[i];
        if (mercancia['c_token'] == token_cat_productos) {
          var precio_detalle = mercancia['arrayListaPrecios'][position2]['precio_detalle'];
          var simulacion = mercancia['arrayListaPrecios'][position2]['simulacion'];

          simulacion = precio_detalle;

          for (let ar = 0; ar < mercancia['arrayListaPrecios'][position2]['impuestoArray'].length; ar++) {
            const relista = mercancia['arrayListaPrecios'][position2]['impuestoArray'][ar];
            for (let index = 0; index < this.impuestosIngresos.length; index++) {
              const impuestoo = this.impuestosIngresos[index];
              if (impuestoo['c_token'] == relista['token_cat_impuestos']) {
                var importe_imp:any = 0;
                if (impuestoo['por_cuo'] == 'cuota') {
                  importe_imp = impuestoo['importe'];
                } else {
                  importe_imp = simulacion * (impuestoo['importe'] / 100);
                }

                relista['formatTotalImp'] = "$"+parseFloat(importe_imp);

                if (impuestoo['ret_tras'] == 'retenido') {
                  simulacion = parseFloat(simulacion) - parseFloat(importe_imp);
                }

                if (impuestoo['ret_tras'] == 'trasladado') {
                  simulacion = parseFloat(simulacion) + parseFloat(importe_imp);
                }

                mercancia['arrayListaPrecios'][position2]['simulacion'] = simulacion;
              }
            }
          }
        }
      }
    }

    actualizaPrecioLista(event:any,token_lista_precios:any,tkn_detalle_lista:any,position1:any,position2:any){
      if (event.value != '' && this.validator.filtroCosto(event.value) == true) {
        this.validator.correctoInputRow(event);
      } else {
        this.validator.errorInputRow(event);
      }
    }

  //servicios
    validaServicioPrecioLista(event:any,token_cat_servicios:any,position2:any){
      if (event.value != '' && this.validator.filtroCosto(event.value) == true) {
        this.validator.correctoInputRow(event);

        for (let i = 0; i < this.lista_precios_servicios.length; i++) {
          const serv = this.lista_precios_servicios[i];
          if (serv['c_token'] == token_cat_servicios) {
            this.lista_precios_servicios[i]['arrayListaPrecios'][position2]['precio_detalle'] = event.value;
            console.log(this.lista_precios_servicios[i]);
            this.precServ.simulaprecioservicio(this.lista_precios_servicios[i]['c_token'],event.value).subscribe(
              response => {
                if (response.status == 'success') {
                  this.lista_precios_servicios[i]['arrayListaPrecios'][position2]['simulacion'] = response.simulacion;
                }
                if (response.status == 'error') {
                  let translate_response = this.translate.instant(response.message);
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
      } else {
        this.validator.errorInputRow(event);
        for (let i = 0; i < this.lista_precios_servicios.length; i++) {
          const serv = this.lista_precios_servicios[i];
          if (serv['c_token'] == token_cat_servicios) {
            this.lista_precios_servicios[i]['arrayListaPrecios'][position2]['precio_detalle'] = '';
            console.log(this.lista_precios_servicios[i]);
          }
        }
      }
    }

    registraServicioPrecioLista(event:any,token_cat_servicios:any,token_lista_precios:any,position1:any,position2:any){

      Swal.fire({
        title: this.translate.instant("swal_attenc"),
        text: "¿Desea guardar los cambios realizados?",
        icon: 'warning',
        confirmButtonColor: '#388E3C',
        confirmButtonText: this.translate.instant("swal_yes_insert"),
        showCancelButton: true,
        cancelButtonColor: '#D32F2F',
        cancelButtonText: this.translate.instant("swal_cancel"),
      }).then((result) => {
        if (result.isConfirmed) {

          if (token_cat_servicios != '') {
            for (let i = 0; i < this.lista_precios_servicios.length; i++) {
              const serv = this.lista_precios_servicios[i];
              if (serv['c_token'] == token_cat_servicios && this.lista_precios_servicios[i]['arrayListaPrecios'][position2]['token_lista_precios'] == token_lista_precios) {
                var precio_detalle = this.lista_precios_servicios[i]['arrayListaPrecios'][position2]['precio_detalle'];
                /*this.precServ.registraListaPreciosServ(token_cat_servicios,token_lista_precios,precio_detalle).subscribe(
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
                      //this.getListaPrecios();
                      //this.getProductosLista();
                      //this.getServiciosLista();
                      this.getCatalogoGeneralImpuestos();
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
                );*/
              }
            }
          } else {
            Swal.fire({
              position:'top-end',
              icon: 'warning',
              title: 'error en servicio seleccionado',
              showConfirmButton:false,
              timer: 3000
            })
          }
        }
      })
    }

    actualizaServicioPrecioLista(event:any,token_cat_servicios:any,token_lista_precios:any,tkn_detalle_lista:any,position2:any){
      if (event.value != '' && this.validator.filtroCosto(event.value) == true) {
        this.validator.correctoInputRow(event);
      } else {
        this.validator.errorInputRow(event);
      }
    }
}
