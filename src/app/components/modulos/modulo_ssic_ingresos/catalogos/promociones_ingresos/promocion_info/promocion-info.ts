import { Component, Input, Renderer2 } from '@angular/core';
import { ValidatorServService } from '../../../../../../servicios/validator-serv.service';
import { TranslateService } from '@ngx-translate/core';
import { PromocionesService } from '../../../../../../servicios/ssic/promociones.service';
import { promocionesAngularModelo } from '../../../../../../modelos/promocionesAngularModelo';
import Swal from 'sweetalert2';
import { FormBuilder, FormGroup } from '@angular/forms';

@Component({
  selector: 'ingr_catalogos_promociones_info',
  standalone: false,
  templateUrl: './promocion-info.html',
  styleUrls: [
    '../../../../../../styles/listas_ps.css',
    '../../../../../../styles/datatable.css',
    '../../../../../../styles/dropdown.css',
    '../../../../../../styles/tabs.css',
    '../../../../../../styles/input_group.css',
    '../../../../../../styles/file_input.css',
    '../../../../../../styles/buttons.css',
    '../../../../../../styles/modals.css',
    '../../../../../../styles/cabecera.css',
    '../../../../../../styles/cards.css',
    '../../../../../../styles/clientes.css',
    '../../../../../../styles/collapsible.css',
    '../../../../../../styles/row.css',
    '../../../../../../styles/encabezados.css',
    '../../../../../../styles/buscador.css',
    '../../../../../../styles/radioButtons.css',
    '../../../../../../styles/paginador.css',
    '../../../../../../styles/loading.css',
    '../../../../../../styles/navegador.css',
    '../../../../../../styles/listas_ps.css',
    '../../../../../../styles/landing.css',
    '../../../../../../styles/colores.css',
    '../../../../../../styles/field_header.css',
    '../../../../../../styles/switches.css',
    '../../../ingresos.css',
    './promocion-info.css'
  ]
})
export class PromocionInfo {
  public promocionesModelo: promocionesAngularModelo;

  public formas_aplicacion: any = [
    { forma_view: 'Cuota', forma_db: "cuota" },
    { forma_view: 'Porcentaje', forma_db: "porcentaje" },
  ];

  public tipos_descuentos: any = [
    { tipo_desc_view: 'Eventual',  tipo_desc_db: "eventual" },
    { tipo_desc_view: 'Periodo Indeterminado',  tipo_desc_db: "pIndeterminado" },
    { tipo_desc_view: 'Periodo Determinado',  tipo_desc_db: "pDeterminado" },
  ];

  public tknPromocion:string = "";

  datosDetallePromo:any = [];

  prodDetallePromo:any = [];
  prodDetalleVinculados:any = [];
  prodDetalleDeleted:any = [];

  servDetallePromo:any = [];
  servDetalleVinculados:any = [];
  servDetalleDeleted:any = [];
  ventasVincPromocion:any = [];
  infoFormDesc: FormGroup;

  constructor(
    private fb: FormBuilder,
    private renderer: Renderer2,
    private validator:ValidatorServService,
    private translate:TranslateService,
    private _promoServ: PromocionesService
  ) {
    this.promocionesModelo = new promocionesAngularModelo('','','','','','','','');
    this.infoFormDesc = this.fb.group({
      forma_de_aplicacion: [null],
      tipo_de_descuento: [null],
    });
  }

  @Input() set desglose_promocion(value: string) {
    if (value) {
      this.tknPromocion = value;
      this.verPromocionDesglose();
    }
  }

  verPromocionDesglose(){
    this._promoServ.getViewPromociones(this.tknPromocion).subscribe(
      response => {
        if (response.status == 'success') {
          //console.log(response.datosPromocion);
          this.datosDetallePromo = response.datosPromocion;
          //this.tknPromocion = response.datosPromocion[0]['token_promocion'];
          this.promocionesModelo.alias = response.datosPromocion[0]['alias_promocion'];
          this.promocionesModelo.concepto = response.datosPromocion[0]['concepto_promocion'];
          this.promocionesModelo.aplicacion = response.datosPromocion[0]['cuo_porc'];
          this.promocionesModelo.monto = response.datosPromocion[0]['cantidad_base'];
          this.promocionesModelo.tipo = response.datosPromocion[0]['aplicacion'];
          this.promocionesModelo.fecha_inicia = response.datosPromocion[0]['periodo_inicio'];
          this.promocionesModelo.fecha_termina = response.datosPromocion[0]['periodo_fin'];

          //console.log(this.promocionesModelo.alias+" + "+response.datosPromocion[0]['alias_promocion']);

          this.servDetallePromo = response.datosPromocion[0]['servicios'];
          this.servDetalleVinculados = response.datosPromocion[0]['serviciosVinculados'];
          this.servDetalleDeleted = response.datosPromocion[0]['serviciosDeleted'];
          this.prodDetallePromo = response.datosPromocion[0]['productos'];
          this.prodDetalleVinculados = response.datosPromocion[0]['productosVinculados'];
          this.prodDetalleDeleted = response.datosPromocion[0]['productosDeleted'];

          var porcentajeCarga = 0;
          var intervalo = setInterval(() => {
            porcentajeCarga = porcentajeCarga +1;
            var porcentDiv = porcentajeCarga+'%';
            $(".h6CargaModalPromo").html('cargando... '+porcentDiv);
            if (porcentajeCarga == 100) {
              clearInterval(intervalo);
              setTimeout(function(){
                $("#loadingmodalPromocion").fadeOut("slow");
              },3000);
            }
          },30);

        }

      },
      error => {
        //console.log(error);
      }
    )
  }

  aliasServPromo(event:any){
    if (event.value === '' || !this.validator.strFilter(event.value) == true || event.value.length < 4) {
      this.validator.errorInputRow(event);
      this.promocionesModelo.alias = '';
    } else {
        //$(btnDelete).removeAttr('disabled');
        this.validator.correctoInputRow(event);
        this.promocionesModelo.alias = event.value;
    }
  }

  conceptoServPromo(event:any){
    if (event.value == '' || !this.validator.strFilter(event.value) == true || event.value.length < 5) {
      this.validator.errorInputRow(event);
      this.promocionesModelo.concepto = '';
      
    } else {
      
      this.promocionesModelo.concepto = event.value;
      this.validator.correctoInputRow(event);
    }
  }

  cuotaPorcServPromo(forma_aplicar:string){
    //console.log(forma_aplicar);
    var selectedFormaAplicacion = document.getElementById("selectedFormaAplicacion");
    const validacion = forma_aplicar != '' && this.validator.filtroAlfaNumerico(forma_aplicar);
    this.promocionesModelo.aplicacion = validacion ? forma_aplicar : '';
    validacion ? this.validator.correctoSelectBrowser(selectedFormaAplicacion) : this.validator.errorSelectBrowser(selectedFormaAplicacion);

    //if (event.value == '' || !this.validator.strFilter(event.value) == true) {
    //  this.validator.errorSelectRow(event);
    //  this.promocionesModelo.aplicacion = '';
    //} else {
    //  this.validator.correctoSelectRow(event);
    //  this.promocionesModelo.aplicacion = event.value;
    //}
  }

  cantidadBaseKeyUp(event:any){
    if (this.promocionesModelo.aplicacion == 'cuota') {
      if (event.value == '' || !this.validator.filtroCosto(event.value) == true) {
        this.validator.errorInputRow(event);
        this.promocionesModelo.monto = '';
        
      } else {
        this.validator.correctoInputRow(event);
        this.promocionesModelo.monto = event.value;
        
      }
    }

    if (this.promocionesModelo.aplicacion == 'porcentaje') {
      if (event.value == '' || !this.validator.filtroPorcentaje(event.value) == true) {
        this.validator.errorInputRow(event);
        this.promocionesModelo.monto = '';
        
      } else {
        this.validator.correctoInputRow(event);
        this.promocionesModelo.monto = event.value;
        
      }
    }
  }

  tipoDescuentoServPromo(tipo_promocion:string){
    //console.log(tipo_promocion);
    var selectedTipoDescuento = document.getElementById("selectedTipoDescuento");
    const validacion = tipo_promocion != '' && this.validator.filtroAlfaNumerico(tipo_promocion);
    this.promocionesModelo.tipo = validacion ? tipo_promocion : '';
    validacion ? this.validator.correctoSelectBrowser(selectedTipoDescuento) : this.validator.errorSelectBrowser(selectedTipoDescuento);


    //if (event.value == '' || !this.validator.strFilter(event.value) == true) {
    //  this.validator.errorSelectRow(event);
    //  this.promocionesModelo.tipo = '';
    //} else {
    //  this.validator.correctoSelectRow(event);
    //  this.promocionesModelo.tipo = event.value;
    //}

    /*fechaInicio.value = '';
    fechaFin.value = '';
    if (tipoDescuento.value === 'eventual' || !strFilter.test(tipoDescuento.value)) {
      $(fechaInicio).attr("disabled",true);
      $(fechaFin).attr("disabled",true);
      $(btnRegistro).removeAttr('disabled');
    } else if(tipoDescuento.value === 'pIndeterminado' || !strFilter.test(tipoDescuento.value)){
      $(fechaInicio).removeAttr("disabled");
      $(fechaFin).attr("disabled",true);
      $(btnRegistro).attr("disabled",true);
    } else if(tipoDescuento.value === 'pDeterminado' || !strFilter.test(tipoDescuento.value)){
      $(fechaInicio).removeAttr("disabled");
      $(fechaFin).attr("disabled",true);
      $(btnRegistro).attr("disabled",true);
    }*/
  }

  fechaInicioServPromo(event:any){
    if (event.value == '' || !this.validator.filtroFecha(event.value) == true) {
      this.validator.errorInputRow(event);
      this.promocionesModelo.fecha_inicia = '';
    } else {
      this.validator.correctoInputRow(event);
      this.promocionesModelo.fecha_inicia = event.value;
      /*fechaInicio.classList.remove("error");
      if (tipoDescuento.value === 'eventual' || !strFilter.test(tipoDescuento.value)) {
          $(fechaInicio).attr("disabled",true);
          fechaInicio.value = '';
          $(btnRegistro).removeAttr('disabled');
      } else if(tipoDescuento.value === 'pIndeterminado' || !strFilter.test(tipoDescuento.value)){
          $(fechaFin).attr("disabled",true);
          $(btnRegistro).removeAttr('disabled');
      } else if(tipoDescuento.value === 'pDeterminado' || !strFilter.test(tipoDescuento.value)){
          $(fechaFin).removeAttr("disabled");
          $(btnRegistro).attr("disabled",true);
      }*/
    }
  }

  fechaFinServPromo(event:any){
    if (event.value == '' || !this.validator.filtroFecha(event.value) == true) {
      this.validator.errorInputRow(event);
      this.promocionesModelo.fecha_termina = '';
    } else {
      this.validator.correctoInputRow(event);
      this.promocionesModelo.fecha_termina = event.value;
      /*if (tipoDescuento.value === 'eventual' || !strFilter.test(tipoDescuento.value)) {
          $(fechaFin).attr("disabled",true);
          fechaFin.value = '';
          $(btnRegistro).removeAttr('disabled');
      } else if(tipoDescuento.value === 'pIndeterminado' || !strFilter.test(tipoDescuento.value)){
          $(fechaFin).attr("disabled",true);
          fechaFin.value = '';
          $(btnRegistro).removeAttr('disabled');
      } else if(tipoDescuento.value === 'pDeterminado' || !strFilter.test(tipoDescuento.value)){
          $(btnRegistro).removeAttr('disabled');
      }*/
    }
  }

  habilitaBotonUpdatePromocion(prm:any):boolean{
    const okAlias = this.promocionesModelo.alias != prm.alias_promocion;
    const okConcepto = this.promocionesModelo.concepto != prm.concepto_promocion;
    const okAplicacion = this.promocionesModelo.aplicacion != prm.cuo_porc;
    const okMonto = this.promocionesModelo.monto != prm.cantidad_base;
    const okTipo = this.promocionesModelo.tipo != prm.aplicacion;
    const okFecha_inicia = this.promocionesModelo.fecha_inicia != prm.periodo_inicio;
    const okFecha_termina = this.promocionesModelo.fecha_termina != prm.periodo_fin;

    return okAlias || okConcepto || okAplicacion || okMonto || okTipo || okFecha_inicia || okFecha_termina;
  }

  updatePromocion(prm:any){
    Swal.fire({
      title: this.translate.instant("swal_attenc"),
      text: "¿Desea actualizar los datos generales de este descuento?",
      icon: 'warning',
      confirmButtonColor: '#388E3C',
      confirmButtonText: 'Sí, actualizar',
      showCancelButton: true,
      cancelButtonColor: '#D32F2F',
        cancelButtonText: this.translate.instant("swal_cancel"),
    }).then((result) => {
      if (result.isConfirmed) {
        this._promoServ.updatePromocion(
          this.promocionesModelo.alias,
          this.promocionesModelo.concepto,
          this.promocionesModelo.aplicacion,
          this.promocionesModelo.monto,
          this.promocionesModelo.tipo,
          this.promocionesModelo.fecha_inicia,
          this.promocionesModelo.fecha_termina,
          prm.token_promocion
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
              })

              this.promocionesModelo.alias = '';
              this.promocionesModelo.concepto = '';
              this.promocionesModelo.aplicacion = '';
              this.promocionesModelo.monto = '';
              this.promocionesModelo.tipo = '';
              this.promocionesModelo.fecha_inicia = '';
              this.promocionesModelo.fecha_termina = '';

              this.verPromocionDesglose();
              //this.listasPromociones();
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
            //console.log(error);
          }
        );
      }
    })

  }

  activaPromocion(token_promocion:any){
    Swal.fire({
      title: this.translate.instant("swal_attenc"),
      text: "¿Desea activar la promoción seleccionada?",
      icon: 'warning',
      confirmButtonColor: '#388E3C',
      confirmButtonText: 'Sí, vincular',
      showCancelButton: true,
      cancelButtonColor: '#D32F2F',
        cancelButtonText: this.translate.instant("swal_cancel"),
    }).then((result) => {
      if (result.isConfirmed) {
        this._promoServ.activarPromocion(token_promocion).subscribe(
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
              this.verPromocionDesglose();
              //this.listasPromociones();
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
            //console.log(error);
          }
        );
      }
    })
  }

  desactivaPromocion(token_promocion:any){
    Swal.fire({
      title: this.translate.instant("swal_attenc"),
      text: "¿Desea desactivar la promoción seleccionada?",
      icon: 'warning',
      confirmButtonColor: '#388E3C',
      confirmButtonText: 'Sí, vincular',
      showCancelButton: true,
      cancelButtonColor: '#D32F2F',
        cancelButtonText: this.translate.instant("swal_cancel"),
    }).then((result) => {
      if (result.isConfirmed) {
        this._promoServ.desactivarPromocion(token_promocion).subscribe(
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
              this.verPromocionDesglose();
              //this.listasPromociones();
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
            //console.log(error);
          }
        );
      }
    })
  }

  vincproductopromocion(event:any,token_producto:any){
    Swal.fire({
      title: this.translate.instant("swal_attenc"),
      text: "¿Desea vincular este descuento con el producto seleccionado?",
      icon: 'warning',
      confirmButtonColor: '#388E3C',
      confirmButtonText: 'Sí, vincular',
      showCancelButton: true,
      cancelButtonColor: '#D32F2F',
        cancelButtonText: this.translate.instant("swal_cancel"),
    }).then((result) => {
      if (result.isConfirmed) {
        this._promoServ.vincularProductoPromo(this.tknPromocion,token_producto).subscribe(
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
              this.verPromocionDesglose();
              //this.listasPromociones();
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
            //console.log(error);
          }
        );
      }
    })
  }

  unVincproductopromocion(event:any,tokenPromoDetalle:any,token_producto:any){
    Swal.fire({
      title: this.translate.instant("swal_attenc"),
      text: "¿Desea desvincular este producto con la promoción seleccionada?",
      icon: 'warning',
      confirmButtonColor: '#388E3C',
      confirmButtonText: 'Sí, desviuncular',
      showCancelButton: true,
      cancelButtonColor: '#D32F2F',
        cancelButtonText: this.translate.instant("swal_cancel"),
    }).then((result) => {
      if (result.isConfirmed) {
        this._promoServ.desvincularProductoPromo(this.tknPromocion,tokenPromoDetalle,token_producto).subscribe(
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
              this.verPromocionDesglose();
              //this.listasPromociones();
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
            //console.log(error);
          }
        );
      }
    })
  }

  vincserviciopromocion(token_cat_servicios:any){
    Swal.fire({
      title: this.translate.instant("swal_attenc"),
      text: "¿Desea vincular este servicio con la promoción seleccionada?",
      icon: 'warning',
      confirmButtonColor: '#388E3C',
      confirmButtonText: 'Sí, vincular',
      showCancelButton: true,
      cancelButtonColor: '#D32F2F',
        cancelButtonText: this.translate.instant("swal_cancel"),
    }).then((result) => {
      if (result.isConfirmed) {
        this._promoServ.vincularServicioPromo(this.tknPromocion,token_cat_servicios).subscribe(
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
              this.verPromocionDesglose();
              //this.listasPromociones();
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
            //console.log(error);
          }
        );
      }
    })
  }

  unVincserviciopromocion(tokenPromoDetalle:any,token_cat_servicios:any){
    Swal.fire({
      title: this.translate.instant("swal_attenc"),
      text: "¿Desea desvincular este descuento con el servicio seleccionado?",
      icon: 'warning',
      confirmButtonColor: '#388E3C',
      confirmButtonText: 'Sí, desvincular',
      showCancelButton: true,
      cancelButtonColor: '#D32F2F',
        cancelButtonText: this.translate.instant("swal_cancel"),
    }).then((result) => {
      if (result.isConfirmed) {
        this._promoServ.desvincularServicioPromo(this.tknPromocion,tokenPromoDetalle,token_cat_servicios).subscribe(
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
              this.verPromocionDesglose();
              //this.listasPromociones();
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
            //console.log(error);
          }
        );
      }
    })
  }
}
