import { Component,OnInit, Input, ElementRef, Renderer2, ViewChild } from '@angular/core';
import Swal from 'sweetalert2';
import { descuentosAngularModelo } from '../../../../../../modelos/descuentosAngularModelo';
import { DescuentosService } from '../../../../../../servicios/ssic/descuentos.service';
import { ValidatorServService } from '../../../../../../servicios/validator-serv.service';
import { TranslateService } from '@ngx-translate/core';
import { Usuarios } from '../../../../../../modelos/Usuarios';

@Component({
  selector: 'ingr_catalogos_descuentos_registro',
  templateUrl: './descuento_alta.component.html',
  standalone:false,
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
    '../../../../../../styles/colores.css',
    '../../../../../../styles/cards.css',
    '../../../../../../styles/clientes.css',
    '../../../../../../styles/collapsible.css',
    '../../../../../../styles/row.css',
    '../../../../../../styles/encabezados.css',
    '../../../../../../styles/buscador.css',
    '../../../../../../styles/radioButtons.css',
    '../../../../../../styles/paginador.css',
    '../../../../../../styles/landing.css',
    '../../../ingresos.css',
    './descuento_alta.component.css']
})

export class AltaDescuentosIngresosComponent implements OnInit {
  options = {};
  public ver_form_registro: boolean = true;
  public formas_aplicacion: any = [
    { forma_view: 'Cuota', forma_db: "cuota" },
    { forma_view: 'Porcentaje', forma_db: "porcentaje" },
  ];

  public tipos_descuentos: any = [
    { tipo_desc_view: 'Eventual',  tipo_desc_db: "eventual" },
    { tipo_desc_view: 'Periodo Indeterminado',  tipo_desc_db: "pIndeterminado" },
    { tipo_desc_view: 'Periodo Determinado',  tipo_desc_db: "pDeterminado" },
  ];

  public descuentosModelo: descuentosAngularModelo;
  public usuario: Usuarios;

  @ViewChild('buscaClaveSat') buscaClaveSat: ElementRef = {} as ElementRef;

  constructor(
    private renderer: Renderer2,
    private validator:ValidatorServService,
    private translate:TranslateService,
    private _descServ: DescuentosService) {
      this.usuario = new Usuarios(1,"","","","","","","",1,1,"","","","");
      this.descuentosModelo = new descuentosAngularModelo('','','','','','','','');
    }

  ngOnInit(): void {}

  fechaContabDesc(event:any){
    const validacion = event.value != '' && this.validator.filtroFecha(event.value);
    this.descuentosModelo.fecha_contab_desc = validacion ? event.value : '';
    validacion ? this.validator.correctoInputRow(event) : this.validator.errorInputRow(event);
  }

  aliasServDesc(event:any){
    const validacion = event.value != '' && this.validator.strFilter(event.value) && event.value.length >= 4;
    this.descuentosModelo.alias = validacion ? event.value : '';
    validacion ? this.validator.correctoInputRow(event) : this.validator.errorInputRow(event);
  }

  conceptoServDesc(event:any){
    const validacion = event.value != '' && this.validator.strFilter(event.value) && event.value.length >= 5;
    this.descuentosModelo.concepto = validacion ? event.value : '';
    validacion ?  this.validator.correctoInputRow(event) : this.validator.errorInputRow(event);
  }

  cuotaPorcServDesc(forma_aplicar:string){
    console.log(forma_aplicar);
    var selectedFormaAplicacion = document.getElementById("selectedFormaAplicacion");
    const validacion = forma_aplicar != '' && this.validator.filtroAlfaNumerico(forma_aplicar);
    this.descuentosModelo.aplicacion = validacion ? forma_aplicar : '';
    validacion ? this.validator.correctoSelectBrowser(selectedFormaAplicacion) : this.validator.errorSelectBrowser(selectedFormaAplicacion);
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

  fechaInicioServDesc(event:any){
    const validacion = event.value != '' && this.validator.filtroFecha(event.value);
    this.descuentosModelo.fecha_inicia = validacion ? event.value : '';
    validacion ? this.validator.correctoInputRow(event) : this.validator.errorInputRow(event);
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

  fechaFinServDesc(event:any){
    const validacion = event.value != '' && this.validator.filtroFecha(event.value);
    this.descuentosModelo.fecha_termina = validacion ? event.value : '';
    validacion ? this.validator.correctoInputRow(event) : this.validator.errorInputRow(event);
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

  get validaRegistro():Boolean{
    const valido_alias = this.descuentosModelo.alias != '' && this.validator.strFilter(this.descuentosModelo.alias) == true && this.descuentosModelo.alias.length >= 4;
    const valido_concepto = this.descuentosModelo.concepto != '' && this.validator.strFilter(this.descuentosModelo.concepto) == true && this.descuentosModelo.concepto.length >= 5;
    const valido_aplicacion = this.descuentosModelo.aplicacion != '' && this.validator.strFilter(this.descuentosModelo.aplicacion) == true;
    const valido_monto = this.descuentosModelo.monto != '' && (
      (this.descuentosModelo.aplicacion == 'cuota' && this.validator.filtroCosto(this.descuentosModelo.monto) == true) || 
      (this.descuentosModelo.aplicacion == 'porcentaje' && this.validator.filtroPorcentaje(this.descuentosModelo.monto) == true)
    );
    const valido_tipo = this.descuentosModelo.tipo != '' && this.validator.strFilter(this.descuentosModelo.tipo) == true; 
    const valido_fecha_inicia = this.descuentosModelo.fecha_inicia != '' && this.validator.filtroFecha(this.descuentosModelo.fecha_inicia) == true;
    const valido_fecha_termina = this.descuentosModelo.fecha_termina != '' && this.validator.filtroFecha(this.descuentosModelo.fecha_termina) == true;
    const valido_pIndeterminado = this.descuentosModelo.tipo == 'pIndeterminado' && valido_fecha_inicia;
    const valido_pDeterminado = this.descuentosModelo.tipo == 'pDeterminado' && valido_fecha_inicia && valido_fecha_termina;
    //boolRegistro validaRegistro
    return valido_alias && valido_concepto && valido_aplicacion && valido_monto && valido_tipo && (this.descuentosModelo.tipo == 'eventual' || valido_pIndeterminado || valido_pDeterminado);
  }

  guardaDescuentoEnArray(){
    Swal.fire({
      title: this.translate.instant("swal_attenc"),
      text: "¿Desea registrar este descuento?",
      icon: 'warning',
      confirmButtonColor: '#388E3C',
      confirmButtonText: this.translate.instant("swal_yes_insert"),
      showCancelButton: true,
      cancelButtonColor: '#D32F2F',
        cancelButtonText: this.translate.instant("swal_cancel"),
    }).then((result) => {
      if (result.isConfirmed) {
        this.ver_form_registro = false;
        this._descServ.registraDescuento(
          this.descuentosModelo.fecha_contab_desc,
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
              this.ver_form_registro = true;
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
