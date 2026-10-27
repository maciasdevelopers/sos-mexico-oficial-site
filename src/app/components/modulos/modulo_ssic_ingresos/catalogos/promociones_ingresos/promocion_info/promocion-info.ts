import { Component, Input, Renderer2 } from '@angular/core';
import { ValidatorServService } from '../../../../../../servicios/validator-serv.service';
import { TranslateService } from '@ngx-translate/core';
import { PromocionesService } from '../../../../../../servicios/ssic/promociones.service';
import { promocionesAngularModelo } from '../../../../../../modelos/promocionesAngularModelo';
import Swal from 'sweetalert2';

@Component({
  selector: 'ingr_catalogos_promociones_info',
  standalone: false,
  templateUrl: './promocion-info.html',
  styleUrl: './promocion-info.css'
})
export class PromocionInfo {
  public promocionesModelo: promocionesAngularModelo;
  public tknPromocion:string = "";

  datosDetallePromo:any = [];

  servDetallePromo:any = [];
  servDetalleVinculados:any = [];
  servDetalleDeleted:any = [];

  prodDetallePromo:any = [];
  prodDetalleVinculados:any = [];
  prodDetalleDeleted:any = [];

  constructor(
    private renderer: Renderer2,
    private validator:ValidatorServService,
    private translate:TranslateService,
    private _promoServ: PromocionesService
  ) {
    this.promocionesModelo = new promocionesAngularModelo('','','','','','','');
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
          console.log(response.datosPromocion);
          this.datosDetallePromo = response.datosPromocion;
          //this.tknPromocion = response.datosPromocion[0]['token_promocion'];
          this.promocionesModelo.alias = response.datosPromocion[0]['alias_promocion'];
          this.promocionesModelo.concepto = response.datosPromocion[0]['concepto_promocion'];
          this.promocionesModelo.aplicacion = response.datosPromocion[0]['cuo_porc'];
          this.promocionesModelo.monto = response.datosPromocion[0]['cantidad_base'];
          this.promocionesModelo.tipo = response.datosPromocion[0]['aplicacion'];
          this.promocionesModelo.fecha_inicia = response.datosPromocion[0]['periodo_inicio'];
          this.promocionesModelo.fecha_termina = response.datosPromocion[0]['periodo_fin'];

          console.log(this.promocionesModelo.alias+" + "+response.datosPromocion[0]['alias_promocion']);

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
        console.log(error);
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

  cuotaPorcServPromo(event:any){
    if (event.value == '' || !this.validator.strFilter(event.value) == true) {
      this.validator.errorSelectRow(event);
      this.promocionesModelo.aplicacion = '';
    } else {
      this.validator.correctoSelectRow(event);
      this.promocionesModelo.aplicacion = event.value;
    }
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

  tipoDescuentoServPromo(event:any){
    if (event.value == '' || !this.validator.strFilter(event.value) == true) {
      this.validator.errorSelectRow(event);
      this.promocionesModelo.tipo = '';
    } else {
      this.validator.correctoSelectRow(event);
      this.promocionesModelo.tipo = event.value;
    }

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

  validaBtnUpdatePromo(): boolean{
    return (
      this.promocionesModelo.alias != this.datosDetallePromo[0]["alias_promocion"] ||
      this.promocionesModelo.concepto != this.datosDetallePromo[0]["concepto_promocion"] ||
      this.promocionesModelo.aplicacion != this.datosDetallePromo[0]["cuo_porc"] ||
      this.promocionesModelo.monto != this.datosDetallePromo[0]["cantidad_base"] ||
      this.promocionesModelo.tipo != this.datosDetallePromo[0]["aplicacion"] ||
      this.promocionesModelo.fecha_inicia != this.datosDetallePromo[0]["periodo_inicio"] ||
      this.promocionesModelo.fecha_termina != this.datosDetallePromo[0]["periodo_fin"]
    );
  }

  updatePromocion(event:any,token_promocion:any){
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
          token_promocion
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
            console.log(error);
          }
        );
      }
    })

  }

  activaPromocion(event:any,token_promocion:any){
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
            console.log(error);
          }
        );
      }
    })
  }

  desactivaPromocion(event:any,token_promocion:any){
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
            console.log(error);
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
            console.log(error);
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
            console.log(error);
          }
        );
      }
    })
  }

  vincserviciopromocion(event:any,token_servicio:any){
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
        this._promoServ.vincularServicioPromo(this.tknPromocion,token_servicio).subscribe(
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
            console.log(error);
          }
        );
      }
    })
  }

  unVincserviciopromocion(event:any,tokenPromoDetalle:any,token_servicio:any){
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
        this._promoServ.desvincularServicioPromo(this.tknPromocion,tokenPromoDetalle,token_servicio).subscribe(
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
            console.log(error);
          }
        );
      }
    })
  }
}
