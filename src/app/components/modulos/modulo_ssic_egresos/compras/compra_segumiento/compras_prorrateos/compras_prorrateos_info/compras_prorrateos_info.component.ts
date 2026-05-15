import { Component,OnInit, ElementRef, Renderer2, ViewChild, Input, ChangeDetectorRef } from '@angular/core';
import { ComprasServService } from '../../../../../../../servicios/ssic/compras-serv.service';
import { ProductosService } from '../../../../../../../servicios/ssic/productos.service';
import { ActFijosService } from '../../../../../../../servicios/ssic/act-fijos.service';
import { ActIntangiblesService } from '../../../../../../../servicios/ssic/act-intangibles.service';
import { ValidatorServService } from '../../../../../../../servicios/validator-serv.service';
import { MonedasService } from '../../../../../../../servicios/monedas.service';
import { TranslateService } from '@ngx-translate/core';
import { prorrateoModelo } from '../../../../../../../modelos/prorrateoModelo';
import numeral from 'numeral';

import Swal from 'sweetalert2';
import { ComunicacionInternaService } from '../../../../../../../servicios/comunicacion-interna.service';
@Component({
  selector: 'app_egresos_compras_prorrateos_info',
  templateUrl: './compras_prorrateos_info.component.html',
  standalone:false,
  styleUrls: [
    '../../../../../../../styles/listas_ps.css',
    '../../../../../../../styles/datatable.css',
    '../../../../../../../styles/dropdown.css',
    '../../../../../../../styles/tabs.css',
    '../../../../../../../styles/input_group.css',
    '../../../../../../../styles/file_input.css',
    '../../../../../../../styles/buttons.css',
    '../../../../../../../styles/modals.css',
    '../../../../../../../styles/cabecera.css',
    '../../../../../../../styles/cards.css',
    '../../../../../../../styles/clientes.css',
    '../../../../../../../styles/collapsible.css',
    '../../../../../../../styles/row.css',
    '../../../../../../../styles/encabezados.css',
    '../../../../../../../styles/buscador.css',
    '../../../../../../../styles/radioButtons.css',
    '../../../../../../../styles/paginador.css',
    '../../../../../../../styles/landing.css',
    '../../../../../../../styles/explain.css',
    '../../../../../../../styles/switches.css',
    '../../../../../../../styles/colores.css',
    '../../../../../../../styles/diseños_contables.css',
    '../../../../egresos.css',
    './compras_prorrateos_info.component.css'
  ],
  //providers: [RequisicionesService,ServClientesService]
})

export class ComprasProrrateosInfoComponent implements OnInit {
  //prorrateoModelo import { acreedoresModelo } from '../../../../../../modelos/acreedoresModelo';
  public prorratModelo: prorrateoModelo;
  public tokenProrrateoCompra:string = '';
  public porcentajeTotal:string = '100.00';
  public prorrateoTotal:number = 0;
  public boolCalcular:boolean = false;

  //booleans
  //arrays
    detalleProrrateo:any = [];
    gastosADistribuir:any = [];

    historialProrrateo:any = [];

    listaOpcion:any = [
      {clave:"mercancias", valor:"Mercancias"},
      {clave:"actFijos", valor: "Activos fijos"}
    ];
    public opcionProrrateoSelect: string = '';

    arrayMercancias:any = [];
    arrayActivosFijos:any = [];
    arraySelectedProrrateos:any = [];

    listaverticalProrrat:any = [];
    public prorrateo_fecha_contabilizacion: string = "";
    //monedas
    catalogo_monedas_api: any = [];
    prorrateo_moneda_opcion = null;
    public moneda_monedaOrden:string = '';
    public decimales_monedaOrden:number = 0;
    public prorrateo_moneda_code: string = "";
    public prorrateo_moneda_decimales: number = 0;

  constructor(
    private validator:ValidatorServService,
    private _comprServ: ComprasServService,
    private prodServ:ProductosService,
    private actFijosServ:ActFijosService,
    private servicioMonedas: MonedasService,
    private translate:TranslateService,
    private relInterna:ComunicacionInternaService,
    private cd: ChangeDetectorRef,
    private actIntanServ:ActIntangiblesService) {
    this.translate.setDefaultLang('en');
    this.prorratModelo = new prorrateoModelo("",0,"",0,0,"","","","","","","","",0);
  }

  @Input() set tokenProrrateo(value: string) {
    if (value) {
      this.tokenProrrateoCompra = value;
      this.verfInfoProrrateo();
    }
  }

  ngOnInit(): void {
    this.monedas_lista();
    this.monedaEmpresa();
  }

  monedas_lista() {
    this.servicioMonedas.getApiMonedasCatalogo().subscribe(
      response => {
        if (response.status == 'success') {
          this.catalogo_monedas_api = response.monedas;
          console.log(this.catalogo_monedas_api);
        }
      }
    )
  }

  monedaEmpresa(){
    this.servicioMonedas.monedaEmpresa().subscribe(
      response => {
        console.log(response);
        if (response.status == 'success') {
          this.moneda_monedaOrden = response.moneda;
          this.decimales_monedaOrden = response.decimales;
        }
      },
      error => {
        console.log(error);
      }
    );
  }

  verfInfoProrrateo(){
    this._comprServ.detailProrrateos(this.tokenProrrateoCompra).subscribe(
      response => {
        if (response.status == 'success') {
          console.log("pror");
          this.detalleProrrateo = response.datosProrrateo;
          response.datosProrrateo.forEach((prt:any) => {
            this.gastosADistribuir = prt.detcompra;
          });
          console.log(this.detalleProrrateo);
        }
      },
      error => {
        console.log(error);
      }
    );
  }

  prodMercanciasProcessBuyFaceProrrateos(){
    this.prodServ.prodMercanciasProcessBuyFaceProrrateos(0).subscribe(
      response => {
        console.log(response);
        if (response.status == 'success') {
          this.arrayMercancias = response.listado;
        }
      },
      error => {
        console.log(error);
      }
    );
  }

  activoscomprasFijosGet(){
    this.actFijosServ.activoscomprasFijosGet(0).subscribe(
      response => {
        console.log(response);
        if (response.status == 'success') {
          this.arrayActivosFijos = response.datosActivo;
        }
      },
      error => {
        console.log(error);
      }
    );
  }

  select_fecha_contabilizacion(event: any): void {
    const validacion = event.value != "" && this.validator.filtroFecha(event.value);
    this.prorrateo_fecha_contabilizacion = validacion ? event.value : '';
    validacion ? this.validator.correctoInputRow(event) : this.validator.errorInputRow(event);
    console.log(this.prorrateo_fecha_contabilizacion);
  }

  keyupMonedaPagoSave(opcion: any) {
    console.log(opcion._filtro_busqueda);
    var selectedMonedaCode = document.getElementById("selectedMonedaCode");
    const mnd = this.catalogo_monedas_api.find((row: any) => row._filtro_busqueda === opcion._filtro_busqueda);
    this.prorrateo_moneda_code = typeof mnd !== 'undefined' ? mnd.code : '';
    this.prorrateo_moneda_decimales = typeof mnd !== 'undefined' ? mnd.decimales : '';
    //this.pay_order_tipo_cambio = typeof mnd !== 'undefined' && mnd.code == "MXN" ? 1.00 : 0;
    typeof mnd !== 'undefined' ? this.validator.correctoSelectBrowser(selectedMonedaCode) : this.validator.errorSelectBrowser(selectedMonedaCode);
  }

  //prorrateos
    descargarHistorialProrrateo(token_prorrateo:any,itemGasto:any){
      this._comprServ.historialegresosprorrateos(token_prorrateo,itemGasto.token_detalle_prorrt).subscribe(
        response => {
          if (response.status == 'success') {
            this.historialProrrateo = response.datosProrrateo;
            console.log(this.historialProrrateo);
          }
        },
        error => {
          console.log(error);
        }
      )
    }

    deleteHistorialProrrateo(token_prorrateo:any,token_detalle_prorrt:any,token_rel_prort:any,token_detcompra:any){
      this._comprServ.deletehistorialegresosprorrateos(token_prorrateo,token_detalle_prorrt,token_rel_prort,token_detcompra).subscribe(
        response => {
          let translate_response = this.translate.instant(response.message);
          if (response.status == 'success') {
            Swal.fire({
              position:'center',
              icon: 'success',
              title: translate_response,
              showConfirmButton:false,
              timer: 3000
            })
            location.reload();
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
      )
    }

    cantProrrateo(event:any,itemGasto:any){
      console.log(itemGasto)
      const validacion = event.value != '' && this.validator.filtroCosto(event.value) && event.value <= itemGasto.resta;
      itemGasto.cant_art_prorrateo = validacion ? event.value : '';
      if (validacion) {
        this.validator.correctoInputRow(event);
      } else {
        this.validator.errorInputRow(event);
      }
      console.log(itemGasto)
    }

    enableSelectGasto(itemGasto:any):Boolean{
      return itemGasto.resta > 0 && itemGasto.cant_art_prorrateo != '';
    }

    selectProrratea(event:any,itemGasto:any){
      const montoConfirmado = parseFloat(itemGasto.cant_art_prorrateo);
      const validacion = itemGasto.token_detalle_prorrt != '' && itemGasto.cant_art_prorrateo > 0 && this.validator.filtroCosto(itemGasto.cant_art_prorrateo);
      if (event.checked && validacion) {
        itemGasto.selected = true;
        const saldoAnterior = parseFloat(itemGasto.resta);
        const nuevoSaldo = saldoAnterior - montoConfirmado;
        itemGasto.resta = nuevoSaldo;
        itemGasto.restaFormat = nuevoSaldo.toFixed(this.decimales_monedaOrden);

        this.listaverticalProrrat.push({
          "name":itemGasto.articulo,
          "token_detalle_prorrt":itemGasto.token_detalle_prorrt,
          "token_prorrateo":this.tokenProrrateoCompra,
          "cant_art_prorrateo": montoConfirmado.toFixed(this.decimales_monedaOrden),
          "total_prorrateo":0,
        });
        
        if (parseFloat(itemGasto.restaTtotal) <= 0) {
          itemGasto.viewPrort = 'pointer-events: none;opacity: 0.6;';
        }
      } else {
        const itemEliminar = this.listaverticalProrrat.findIndex((rowVert:any) => rowVert.token_detalle_prorrt === itemGasto.token_detalle_prorrt);
        this.listaverticalProrrat.splice(itemEliminar,1);
        itemGasto.viewPrort = '';
        itemGasto.selected = false;
        itemGasto.resta = itemGasto.total;
        itemGasto.restaFormat = itemGasto.totalDetCompFormat;
      }
    }

    prorrateoAplicarA(clave:any){
      var prorrateables = document.getElementById("prorrateables");
      let option = this.listaOpcion.find((row:any) => clave != ''&& row.clave === clave);
      const validacion = clave != "" && this.validator.filtroAlfaNumerico(clave) && typeof option !== 'undefined';
      this.opcionProrrateoSelect = validacion ? option.clave : '';
      validacion ? this.validator.correctoSelectBrowser(prorrateables) : this.validator.errorSelectBrowser(prorrateables);
      if (validacion) {
        switch (clave) {
          case 'mercancias':
            if (this.arrayMercancias.length === 0) this.prodMercanciasProcessBuyFaceProrrateos();
            break;
          case 'actFijos':
            if (this.arrayActivosFijos.length === 0) this.activoscomprasFijosGet();
            break;
          default:
            break;
        }
      }
    }
    
    extraeDetalleInterior(prtMerc:any,gastos:any){//,tipo_art_prorrateo:string
      return gastos.map((gasto:any) => ({
        //"tipo_art_prorrateo": tipo_art_prorrateo,
        "costo_ajustado":prtMerc.costo_ajustado,
        "totalDetCompFormat":prtMerc.totalDetCompFormat || prtMerc.costo_ajustado_format,
        "numero_articulos_prorratea":prtMerc.cantidad,
        "cant_art_prorrateo":gasto.cant_art_prorrateo,
        "porcentaje_juega":parseFloat('0').toFixed(this.decimales_monedaOrden),
        "result_porcentaje_juega":parseFloat('0').toFixed(this.decimales_monedaOrden),
        "total_prorrateo": prtMerc.totalProrrateo,
        "desv_art_prorrateo": prtMerc.desvioProrrateo,
        //tokens
        "token_prorrateo":gasto.token_prorrateo,
        "token_detalle_prorrt":gasto.token_detalle_prorrt,
        "token_art_detbuy_prorrateo": prtMerc.token_detcompra,
        "total_detalle":prtMerc.costo_ajustado,
        "totalCompra":prtMerc.totalCompra,
      }));
    }

    recorreSelectedProrrateos(){
      this.arraySelectedProrrateos.forEach((prtSel:any,index:any) => {
        prtSel.trColor = index % 2 === 0 ? "trSecond trColorUno" : "trSecond trColorDos";
  
        if (this.arraySelectedProrrateos.length == 1) {
          prtSel.trPorcentaje_juega = parseFloat('100').toFixed(this.decimales_monedaOrden);
          prtSel.detalle.forEach((selDet:any) => {
            selDet.porcentaje_juega = parseFloat('100').toFixed(this.decimales_monedaOrden);
          });
        } else {
          prtSel.trPorcentaje_juega = parseFloat('0').toFixed(this.decimales_monedaOrden);
          this.porcentajeTotal = parseFloat('0').toFixed(this.decimales_monedaOrden);
          prtSel.detalle.forEach((selDet:any) => {
            selDet.porcentaje_juega = parseFloat('0').toFixed(this.decimales_monedaOrden);
            selDet.total_prorrateo = parseFloat('0').toFixed(this.decimales_monedaOrden);
            selDet.desv_art_prorrateo = parseFloat('0').toFixed(this.decimales_monedaOrden);
          });
        }
      });
    }

    calcularProrrateoPorc(){
      var sumatoria_total_prorrat:number = 0;
      this.listaverticalProrrat.forEach((gasto:any) => gasto.total_prorrateo = 0);

      this.arraySelectedProrrateos.forEach((prtSel:any) => {
        let acumuladoTrTotales:number = 0;
        const total_precio_unitario = parseFloat(prtSel.costo_ajustado) || 0;
        prtSel.detalle.forEach((detSelectos:any,index:any) => {
          var total_detalle:any = parseFloat(detSelectos.total_detalle) || 0;
          var totalCompra:any = parseFloat(detSelectos.totalCompra) || 1;
          var porcentaje:any = (parseFloat(detSelectos.porcentaje_juega) || 0) / 100;
  
          var resultCantProrrateo = (parseFloat(detSelectos.cant_art_prorrateo) || 0) * porcentaje;
          detSelectos.result_porcentaje_juega = resultCantProrrateo.toFixed(this.decimales_monedaOrden);
          var prorrateoUno = resultCantProrrateo * (total_detalle / totalCompra);
          var prorrateoDos = prorrateoUno / (parseFloat(detSelectos.numero_articulos_prorratea) || 1);
          
          detSelectos.total_prorrateo = prorrateoUno.toFixed(this.decimales_monedaOrden);

          if (prtSel.tipo_art_prorrateo == 'mercancia') {
            acumuladoTrTotales += prorrateoDos;
            detSelectos.desv_art_prorrateo = prorrateoDos.toFixed(this.decimales_monedaOrden);
            this.listaverticalProrrat[index]['total_prorrateo'] += prorrateoDos;
          } else {
            detSelectos.desv_art_prorrateo = 'NA';
            acumuladoTrTotales += resultCantProrrateo;
            this.listaverticalProrrat[index]['total_prorrateo'] += resultCantProrrateo;
          }
        });
        console.log(total_precio_unitario);

        sumatoria_total_prorrat += (total_precio_unitario + acumuladoTrTotales);
        prtSel.trTotales = acumuladoTrTotales.toFixed(this.decimales_monedaOrden);
      });
      console.log(sumatoria_total_prorrat);
      
      this.listaverticalProrrat.forEach((gasto: any) => {
        // Convertimos la suma numérica final al formato de moneda de la empresa
        gasto.total_prorrateo = gasto.total_prorrateo.toFixed(this.decimales_monedaOrden);
      });

      this.prorrateoTotal = sumatoria_total_prorrat;
      console.log(this.arraySelectedProrrateos);
      console.log(this.listaverticalProrrat);
    }

    get calculaTotalProrrateo(){
      let sum_total_prorrateo:number = 0;
      this.listaverticalProrrat.forEach((pro:any) => {
        sum_total_prorrateo += parseFloat(pro.total_prorrateo);
      });
      console.log(sum_total_prorrateo);
      return sum_total_prorrateo;
    }

    selectMercanciaProrrateada(event:any,prtMerc:any){
      this.boolCalcular = false;
      if (event.checked) {
        prtMerc.merc_selected = true;
        this.arraySelectedProrrateos.push({
          "tipo_art_prorrateo": 'mercancia',
          "name_art_prorrateo": prtMerc.producto,
          "token_art_detbuy_prorrateo": prtMerc.token_detcompra,
          "token_art_prorrateo": prtMerc.token_cat_productos,
          "trColor":"",
          "costo_ajustado":prtMerc.costo_ajustado,
          "costo_ajustado_format":prtMerc.costo_ajustado_format,
          "trTotales":(0).toFixed(this.decimales_monedaOrden),
          "trPorcentaje_juega":(0).toFixed(this.decimales_monedaOrden),
          "detalle":this.extraeDetalleInterior(prtMerc,this.listaverticalProrrat)
        });
      } else {
        prtMerc.merc_selected = false;
        const prt_sel_index = this.arraySelectedProrrateos.findIndex((p_r_i:any) => p_r_i.token_art_prorrateo === prtMerc.token_cat_productos);
        this.arraySelectedProrrateos.splice(prt_sel_index,1);
      }
      this.recorreSelectedProrrateos();
      console.log(this.arraySelectedProrrateos);
      this.calcularProrrateoPorc();
    }

    selectActivoFijoProrrateado(event:any,actfList:any){
      this.boolCalcular = false;
      if (event.checked) {
        actfList.act_fijo_selected = true;
        this.arraySelectedProrrateos.push({
          "tipo_art_prorrateo": 'activo fijo',
          "name_art_prorrateo": actfList.activo+" - "+actfList.folio_activof_unidad,
          "token_art_detbuy_prorrateo": actfList.token_detcompra,
          "token_art_prorrateo": actfList.token_act_fijos,
          "token_activof_unidad": actfList.token_activof_unidad,
          "trColor":"",
          "costo_ajustado":actfList.costo_ajustado,
          "costo_ajustado_format":actfList.costo_ajustado_format+" "+actfList.moneda,
          "trTotales":(0).toFixed(this.decimales_monedaOrden),
          "trPorcentaje_juega":(0).toFixed(this.decimales_monedaOrden),
          "detalle":this.extraeDetalleInterior(actfList,this.listaverticalProrrat)
        });
      } else {
        actfList.act_fijo_selected = false;
        const prt_sel_index = this.arraySelectedProrrateos.findIndex((p_r_i:any) => p_r_i.token_activof_unidad === actfList.token_activof_unidad);
        this.arraySelectedProrrateos.splice(prt_sel_index,1);
      }

      this.recorreSelectedProrrateos();
      console.log(this.arraySelectedProrrateos);
      this.calcularProrrateoPorc();
    }

    percentProrrateo(event:any,iPosition:any,token_art_detbuy_prorrateo:any){
      const selectos = this.arraySelectedProrrateos[iPosition];
      var percentFor:any = 0;
      if (event.value != '' && this.validator.filtroCosto(event.value) == true && selectos['token_art_detbuy_prorrateo'] == token_art_detbuy_prorrateo) {
        selectos['trPorcentaje_juega'] = parseFloat(event.value);
        for (let i1 = 0; i1 < selectos['detalle'].length; i1++) {
          const detalleSelectos = selectos['detalle'][i1];
          detalleSelectos['porcentaje_juega'] = parseFloat(event.value).toFixed(this.decimales_monedaOrden);
        }

        for (let a = 0; a < this.arraySelectedProrrateos.length; a++) {
          const detalleSelectos = this.arraySelectedProrrateos[a];
          if (detalleSelectos['trPorcentaje_juega'] != "" && this.validator.filtroCosto(detalleSelectos['trPorcentaje_juega']) == true) {
            percentFor = parseFloat(percentFor) + parseFloat(detalleSelectos['trPorcentaje_juega']);
          }
        }

        this.porcentajeTotal = parseFloat(percentFor).toFixed(this.decimales_monedaOrden);

        if (percentFor < 100) {
          this.validator.correctoInputRow(event);
          this.boolCalcular = false;
        } else if (percentFor == 100){
          this.validator.correctoInputRow(event);
          this.boolCalcular = true;
        } else if (percentFor > 100){
          this.validator.errorInputRow(event);
          this.boolCalcular = false;
        }

      } else {
        this.validator.errorInputRow(event);
        this.boolCalcular = false;
        selectos['trPorcentaje_juega'] = parseFloat('0').toFixed(this.decimales_monedaOrden);
        for (let i1 = 0; i1 < selectos['detalle'].length; i1++) {
          const detalleSelectos = selectos['detalle'][i1];
          detalleSelectos['porcentaje_juega'] = parseFloat('0').toFixed(this.decimales_monedaOrden);
        }
        for (let a = 0; a < this.arraySelectedProrrateos.length; a++) {
          const detalleSelectos = this.arraySelectedProrrateos[a];
          if (detalleSelectos['trPorcentaje_juega'] != "" && this.validator.filtroCosto(detalleSelectos['trPorcentaje_juega']) == true) {
            percentFor = parseFloat(percentFor) + parseFloat(detalleSelectos['trPorcentaje_juega']);
          }
        }
        this.porcentajeTotal = parseFloat(percentFor).toFixed(this.decimales_monedaOrden);
      }
    }

    btnDeleteProrrateoVertical(selectHead:any){// token_detalle_prorrt:any,jPosition:any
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
          const index_eliminar = this.listaverticalProrrat.findIndex((row:any) => row.token_detalle_prorrt == selectHead.token_detalle_prorrt);
          const elementoAEliminar = this.listaverticalProrrat[index_eliminar];
          const del_cant_art_prorrateo = elementoAEliminar ? elementoAEliminar['cant_art_prorrateo'] : 0;
          this.listaverticalProrrat.splice(index_eliminar,1);

          if (this.arraySelectedProrrateos.length > 0) {
            var num_detalle:any = 0;
            this.arraySelectedProrrateos.forEach((selPrt:any) => {
              const indexInterno = selPrt.detalle.findIndex((d: any) => d.token_detalle_prorrt == selectHead.token_detalle_prorrt);
              if (indexInterno !== -1) {
                selPrt.detalle.splice(indexInterno,1);
              }
              num_detalle = selPrt.detalle.length;
            });

            if (num_detalle == 0) {
              this.arraySelectedProrrateos = [];
              this.porcentajeTotal = (0).toFixed(this.decimales_monedaOrden);
            }
            if (this.arraySelectedProrrateos.length == 1) {
              this.arraySelectedProrrateos[0].trPorcentaje_juega = (100).toFixed(this.decimales_monedaOrden);
              this.porcentajeTotal = (100).toFixed(this.decimales_monedaOrden);
              this.boolCalcular = true;
            } 
            //else if (this.arraySelectedProrrateos.length > 1) {
            //  this.boolCalcular = false;
            //  this.porcentajeTotal = (0).toFixed(this.decimales_monedaOrden);
            //  this.arraySelectedProrrateos.forEach((prtFor:any) => {
            //    prtFor.trPorcentaje_juega = (0).toFixed(this.decimales_monedaOrden);
            //    prtFor.trTotales = (0).toFixed(this.decimales_monedaOrden);
            //    prtFor.detalle.forEach((eachDet:any) => {
            //      eachDet.porcentaje_juega = 0;
            //      eachDet.total_prorrateo = 0;
            //      eachDet.desv_art_prorrateo = 0;
            //    });
            //  });
            //}
            this.calcularProrrateoPorc();
          }

          this.gastosADistribuir.forEach((compraProrrateo:any) => {
            if (compraProrrateo.token_detalle_prorrt == selectHead.token_detalle_prorrt) {
              compraProrrateo.viewPrort = '';
              const nuevoTotal = parseFloat(compraProrrateo.restaTtotal) + parseFloat(del_cant_art_prorrateo);
              compraProrrateo.restaTtotal += parseFloat(nuevoTotal.toFixed(this.decimales_monedaOrden));
            }
          });

          this.calcularProrrateoPorc();
          this.cd.detectChanges();
        }
      })
    }

    btnDeleteProrrateoHorizontal(iPosition:any){
      console.log(iPosition);
      Swal.fire({
        title: this.translate.instant("swal_attenc"),
        text: "¿Desea eliminar este prorrateo?",
        icon: 'warning',
        confirmButtonColor: '#388E3C',
        confirmButtonText: this.translate.instant("swal_yes_insert"),
        showCancelButton: true,
        cancelButtonColor: '#D32F2F',
        cancelButtonText: this.translate.instant("swal_cancel"),
      }).then((result) => {
        if (result.isConfirmed) {
          //token_art_prorrateo

          this.arraySelectedProrrateos.splice(iPosition,1);
          this.boolCalcular = false;

          this.calcularProrrateoPorc();
          this.cd.detectChanges();
        }
      })
    }

    get validaSaveProrrateo():boolean{
      const validacion_fecha_contabilizacion = this.prorrateo_fecha_contabilizacion != "" && this.validator.filtroFecha(this.prorrateo_fecha_contabilizacion);
      
      const mnd = this.catalogo_monedas_api.find((row: any) => row.code === this.prorrateo_moneda_code);
      const validacion_moneda = this.prorrateo_moneda_code != '' && this.validator.filtroAlfaNumerico(this.prorrateo_moneda_code) == true && typeof mnd !== 'undefined';

      const porcentajeTotalNum = parseFloat(this.porcentajeTotal);
    
      // Condición 1: Debe haber al menos un producto/activo seleccionado
      const tieneSeleccionados = this.arraySelectedProrrateos && this.arraySelectedProrrateos.length > 0;
    
      // Condición 2: Debe haber gastos asignados en la tabla vertical
      const tieneGastos = this.listaverticalProrrat && this.listaverticalProrrat.length > 0;

      // Condición 3: El porcentaje de distribución debe ser exactamente 100
      const esPorcentajeCorrecto = porcentajeTotalNum === 100;

      // Retorna true solo si todas las condiciones de integridad se cumplen
      return validacion_fecha_contabilizacion && validacion_moneda && tieneSeleccionados && tieneGastos && esPorcentajeCorrecto;
    }

    btnGuardarProrrateoAffect(){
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
          if (this.arraySelectedProrrateos.length != 0) {
            this._comprServ.guardarprorrateos(this.prorrateo_fecha_contabilizacion,this.prorrateo_moneda_code,this.arraySelectedProrrateos).subscribe(
              response => {
                let translate_response = this.translate.instant(response.message);
                if (response.status == 'success') {
                  Swal.fire({
                    position:'center',
                    icon: 'success',
                    title: translate_response,
                    showConfirmButton:false,
                    timer: 3000
                  })
                  location.reload();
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
            Swal.fire({
              position:'top-end',
              icon: 'warning',
              title: 'debe seleccionar productos en compras autorizadas para hacer el prorrateo correspondiente',
              showConfirmButton:false,
              timer: 3000
            });
          }
        }
      })
    }
}
