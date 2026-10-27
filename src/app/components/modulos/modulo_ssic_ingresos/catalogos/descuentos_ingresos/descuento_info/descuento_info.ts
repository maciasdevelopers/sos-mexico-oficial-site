import { ChangeDetectorRef, Component, Input, OnInit } from '@angular/core';
import { descuentosAngularModelo } from '../../../../../../modelos/descuentosAngularModelo';
import { DescuentosService } from '../../../../../../servicios/ssic/descuentos.service';
import { ValidatorServService } from '../../../../../../servicios/validator-serv.service';
import { ServEncryptService } from '../../../../../../servicios/ssic/serv-encrypt.service';
import { TranslateService } from '@ngx-translate/core';
import { InterfServicios } from '../../../../../../interfaces/intef-servicios';
import Swal from 'sweetalert2';
import { FormBuilder, FormGroup } from '@angular/forms';

@Component({
  selector: 'ingr_catalogos_descuentos_info',
  standalone: false,
  templateUrl: './descuento_info.html',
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
    './descuento_info.css'
  ]
})
export class DescuentoInfo implements OnInit{
  public ingr_descuento_token:string = "";
  public descuentosModelo: descuentosAngularModelo;
  datosDetalleDesc:any = [];

  public formas_aplicacion: any = [
    { forma_view: 'Cuota', forma_db: "cuota" },
    { forma_view: 'Porcentaje', forma_db: "porcentaje" },
  ];

  public tipos_descuentos: any = [
    { tipo_desc_view: 'Eventual',  tipo_desc_db: "eventual" },
    { tipo_desc_view: 'Periodo Indeterminado',  tipo_desc_db: "pIndeterminado" },
    { tipo_desc_view: 'Periodo Determinado',  tipo_desc_db: "pDeterminado" },
  ];

  public validateVinculo:boolean = false;

  arrayServiciosVig : InterfServicios[] = [];

  servDetalleDesc:any = []; pageservDetalleDesc:number = 1;
  servDetalleVinculados:any = []; pageservDetalleVinculados:number = 1;
  servDetalleDeleted:any = []; pageservDetalleDeleted:number = 1;

  prodDetalleDesc:any = []; pageprodDetalleDesc:number = 1;
  prodDetalleVinculados:any = []; pageprodDetalleVinculados:number = 1;
  prodDetalleDeleted:any = []; pageprodDetalleDeleted:number = 1;

  arrayServiciosDel : InterfServicios[] = [];
  infoFormDesc: FormGroup;

  constructor(
    private fb: FormBuilder,
    private _descServ: DescuentosService,
    private validator:ValidatorServService,
    private encryptor:ServEncryptService,
    private translate:TranslateService,
    private cd: ChangeDetectorRef
  ) {
    this.descuentosModelo = new descuentosAngularModelo('','','','','','','','');
    this.infoFormDesc = this.fb.group({
      forma_de_aplicacion: [null],
      tipo_de_descuento: [null],
    });
  }

  ngOnInit(): void {
  }

  @Input() set desglose_descuento(value: string) {
    if (value) {
      this.ingr_descuento_token = value;
      this.verDescuentoDesglose();
    }
  }

  verDescuentoDesglose(){
    this._descServ.getViewDescuento(this.ingr_descuento_token).subscribe(
      response => {
        if (response.status == 'success') {
          console.log(response.datosDescuento);
          this.datosDetalleDesc = response.datosDescuento;

          this.datosDetalleDesc.forEach((desc:any) => {            
            this.descuentosModelo.alias = desc.alias_descuento;
            this.descuentosModelo.concepto = desc.concepto_descuento;
            this.descuentosModelo.aplicacion = desc.cuo_porc;
            this.descuentosModelo.monto = desc.cantidad_base;
            this.descuentosModelo.tipo = desc.aplicacion;
            this.descuentosModelo.fecha_inicia = desc.periodo_inicio;
            this.descuentosModelo.fecha_termina = desc.periodo_fin;
            this.validateVinculo = desc.validateVinculo;
            console.log(this.descuentosModelo.alias+" + "+desc.alias_descuento);
            
            this.infoFormDesc.patchValue({forma_de_aplicacion: desc.cuo_porc});
            this.infoFormDesc.patchValue({tipo_de_descuento: desc.aplicacion});
  
            this.servDetalleDesc = desc.servicios;
            this.servDetalleVinculados = desc.serviciosVinculados;
            this.servDetalleDeleted = desc.serviciosDeleted;
            this.prodDetalleDesc = desc.productos;
            this.prodDetalleVinculados = desc.productosVinculados;
            this.prodDetalleDeleted = desc.productosDeleted;
          });
        }
      },
      error => {
        console.log(error);
      }
    )
  }

  aliasServDesc(event:any){
    const validacion = event.value != '' && this.validator.strFilter(event.value) && event.value.length >= 4;
    this.descuentosModelo.alias = validacion ? event.value : '';
    validacion ? this.validator.correctoInputRow(event) : this.validator.errorInputRow(event);
  }

  conceptoServDesc(event:any){
    const validacion = event.value != '' && this.validator.strFilter(event.value) && event.value.length >= 5;
    this.descuentosModelo.concepto = validacion ? event.value : '';
    validacion ? this.validator.correctoInputRow(event) : this.validator.errorInputRow(event);
  }

  cuotaPorcServDesc(forma_aplicar:string){
    console.log(forma_aplicar);
    var selectedFormaAplicacion = document.getElementById("selectedFormaAplicacion");
    const validacion = forma_aplicar != '' && this.validator.filtroAlfaNumerico(forma_aplicar);
    this.descuentosModelo.aplicacion = validacion ? forma_aplicar : '';
    validacion ? this.validator.correctoSelectBrowser(selectedFormaAplicacion) : this.validator.errorSelectBrowser(selectedFormaAplicacion);

    //if (event.value == '' || !this.validator.strFilter(event.value) == true) {
    //  this.validator.errorSelectRow(event);
    //  this.descuentosModelo.aplicacion = '';
    //} else {
    //  this.validator.correctoSelectRow(event);
    //  this.descuentosModelo.aplicacion = event.value;
    //}
  }

  cantidadBaseKeyUp(event:any){
    if (this.descuentosModelo.aplicacion == 'cuota') {
      const validacion = event.value != '' && this.validator.filtroCosto(event.value);
      this.descuentosModelo.monto = validacion ? event.value : '';
      validacion ? this.validator.correctoInputRow(event) : this.validator.errorInputRow(event);
    }

    if (this.descuentosModelo.aplicacion == 'porcentaje') {
      const validacion = event.value != '' && this.validator.filtroPorcentaje(event.value);
      this.descuentosModelo.monto = validacion ? event.value : '';
      validacion ? this.validator.correctoInputRow(event) : this.validator.errorInputRow(event);
    }
  }

  tipoDescuentoServDesc(tipo_descuento:string){
    console.log(tipo_descuento);
    var selectedTipoDescuento = document.getElementById("selectedTipoDescuento");
    const validacion = tipo_descuento != '' && this.validator.filtroAlfaNumerico(tipo_descuento);
    this.descuentosModelo.tipo = validacion ? tipo_descuento : '';
    validacion ? this.validator.correctoSelectBrowser(selectedTipoDescuento) : this.validator.errorSelectBrowser(selectedTipoDescuento);

    //if (event.value == '' || !this.validator.strFilter(event.value) == true) {
    //  this.validator.errorSelectRow(event);
    //  this.descuentosModelo.tipo = '';
    //} else {
    //  this.validator.correctoSelectRow(event);
    //  this.descuentosModelo.tipo = event.value;
    //}
  }

  fechaInicioServDesc(event:any){
    const validacion = event.value != '' && this.validator.filtroFecha(event.value);
    this.descuentosModelo.fecha_inicia = validacion ? event.value : '';
    validacion ? this.validator.correctoInputRow(event) : this.validator.errorInputRow(event);
  }

  fechaFinServDesc(event:any){
    const validacion = event.value != '' && this.validator.filtroFecha(event.value);
    this.descuentosModelo.fecha_termina = validacion ? event.value : '';
    validacion ? this.validator.correctoInputRow(event) : this.validator.errorInputRow(event);
  }

  habilitaBotonUpdateDescuento(detalleDescfor:any):boolean{
    const okAlias = this.descuentosModelo.alias != detalleDescfor.alias_descuento;
    const okConcepto = this.descuentosModelo.concepto != detalleDescfor.concepto_descuento;
    const okAplicacion = this.descuentosModelo.aplicacion != detalleDescfor.cuo_porc;
    const okMonto = this.descuentosModelo.monto != detalleDescfor.cantidad_base;
    const okTipo = this.descuentosModelo.tipo != detalleDescfor.aplicacion;
    const okFecha_inicia = this.descuentosModelo.fecha_inicia != detalleDescfor.periodo_inicio;
    const okFecha_termina = this.descuentosModelo.fecha_termina != detalleDescfor.periodo_fin;

    return okAlias || okConcepto || okAplicacion || okMonto || okTipo || okFecha_inicia || okFecha_termina;
  }

  updateDescuento(detalleDescfor:any){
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
        this._descServ.updateDescuento(
          detalleDescfor.token_descuentos,
          this.descuentosModelo.alias,
          this.descuentosModelo.concepto,
          this.descuentosModelo.aplicacion,
          this.descuentosModelo.monto,
          this.descuentosModelo.tipo,
          this.descuentosModelo.fecha_inicia,
          this.descuentosModelo.fecha_termina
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

              this.descuentosModelo.alias = '';
              this.descuentosModelo.concepto = '';
              this.descuentosModelo.aplicacion = '';
              this.descuentosModelo.monto = '';
              this.descuentosModelo.tipo = '';
              this.descuentosModelo.fecha_inicia = '';
              this.descuentosModelo.fecha_termina = '';

              this.verDescuentoDesglose();
              //this.listaDescuentosHabilitados();
              //this.listaDescuentosDesHabilitados();
              //this.listasDescuentosEliminados();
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

  activaDescuento(event:any,token_descuento:any){
    Swal.fire({
      title: this.translate.instant("swal_attenc"),
      text: "¿Desea desactivar el descuento seleccionado?",
      icon: 'warning',
      confirmButtonColor: '#388E3C',
      confirmButtonText: 'Sí, vincular',
      showCancelButton: true,
      cancelButtonColor: '#D32F2F',
        cancelButtonText: this.translate.instant("swal_cancel"),
    }).then((result) => {
      if (result.isConfirmed) {
        this._descServ.activarDescuento(token_descuento).subscribe(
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
              this.verDescuentoDesglose();
              //this.listaDescuentosHabilitados();
              //this.listaDescuentosDesHabilitados();
              //this.listasDescuentosEliminados();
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

  desactivaDescuento(event:any,token_descuento:any){
    Swal.fire({
      title: this.translate.instant("swal_attenc"),
      text: "¿Desea activar el descuento seleccionado?",
      icon: 'warning',
      confirmButtonColor: '#388E3C',
      confirmButtonText: 'Sí, vincular',
      showCancelButton: true,
      cancelButtonColor: '#D32F2F',
        cancelButtonText: this.translate.instant("swal_cancel"),
    }).then((result) => {
      if (result.isConfirmed) {
        this._descServ.desactivarDescuento(token_descuento).subscribe(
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
              this.verDescuentoDesglose();
              //this.listaDescuentosHabilitados();
              //this.listaDescuentosDesHabilitados();
              //this.listasDescuentosEliminados();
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

  vincdescproddescuento(token_descuento:any,token_producto:any){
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
        this._descServ.vincularProductoDesc(token_descuento,token_producto).subscribe(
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
              this.verDescuentoDesglose();
              //this.listaDescuentosHabilitados();
              //this.listaDescuentosDesHabilitados();
              //this.listasDescuentosEliminados();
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

  unVincdescproddescuento(token_descuento:any,tokenDescDetalle:any,token_producto:any){
    Swal.fire({
      title: this.translate.instant("swal_attenc"),
      text: "¿Desea desvincular este producto con el descuento seleccionado?",
      icon: 'warning',
      confirmButtonColor: '#388E3C',
      confirmButtonText: 'Sí, desviuncular',
      showCancelButton: true,
      cancelButtonColor: '#D32F2F',
        cancelButtonText: this.translate.instant("swal_cancel"),
    }).then((result) => {
      if (result.isConfirmed) {
        this._descServ.desvincularProductoDesc(token_descuento,tokenDescDetalle,token_producto).subscribe(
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
              this.verDescuentoDesglose();
              //this.listaDescuentosHabilitados();
              //this.listaDescuentosDesHabilitados();
              //this.listasDescuentosEliminados();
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

  vincdescservdescuento(token_servicio:any){
    Swal.fire({
      title: this.translate.instant("swal_attenc"),
      text: "¿Desea vincular este servicio con el descuento seleccionado?",
      icon: 'warning',
      confirmButtonColor: '#388E3C',
      confirmButtonText: 'Sí, vincular',
      showCancelButton: true,
      cancelButtonColor: '#D32F2F',
        cancelButtonText: this.translate.instant("swal_cancel"),
    }).then((result) => {
      if (result.isConfirmed) {
        this._descServ.vincularServicioDesc(this.ingr_descuento_token,token_servicio).subscribe(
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
              this.verDescuentoDesglose();
              //this.listaDescuentosHabilitados();
              //this.listaDescuentosDesHabilitados();
              //this.listasDescuentosEliminados();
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

  unVincdescservdescuento(tokenDescDetalle:any,token_servicio:any){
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
        this._descServ.desvincularServicioDesc(this.ingr_descuento_token,tokenDescDetalle,token_servicio).subscribe(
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
              this.verDescuentoDesglose();
              //this.listaDescuentosHabilitados();
              //this.listaDescuentosDesHabilitados();
              //this.listasDescuentosEliminados();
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
