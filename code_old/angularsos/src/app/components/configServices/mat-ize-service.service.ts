import { Injectable } from '@angular/core';
import { global } from './global';

@Injectable({
  providedIn: 'root'
})
export class MatIzeServiceService {
  constructor() { }

  cargaMatIzeComponents(){
    //sidenav
      var elemsSidenav = document.querySelectorAll('.sidenav');
      M.Sidenav.init(elemsSidenav, global.options);

    //modal
      var elemsModal = document.querySelectorAll('.modal');
      M.Modal.init(elemsModal, global.options);

    //slider
      var elemsSlider = document.querySelectorAll('.slider');
      M.Slider.init(elemsSlider, global.options);

    //tabs
      var elemsTabs = document.querySelectorAll('.tabs');
      M.Tabs.init(elemsTabs,global.options);

    //dropdown
      //var elemsDropdown = document.querySelectorAll('.dropdown-trigger');
      //M.Dropdown.init(elemsDropdown, global.options);

    //collapsible
      var elemsCollapsible = document.querySelectorAll('.collapsible');
      M.Collapsible.init(elemsCollapsible, global.options);

    //Select
    $(document).ready(function(){
      $('.tooltipped').tooltip();
      $('.slider').slider();

      /*monthsFull: ['Enero', 'Febrero', 'Marzo', 'Abril', 'Mayo', 'Junio', 'Julio', 'Agosto', 'Septiembre', 'Octubre', 'Noviembre', 'Diciembre'],
      monthsShort: ['Ene', 'Feb', 'Mar', 'Abr', 'May', 'Jun', 'Jul', 'Ago', 'Sep', 'Oct', 'Nov', 'Dic'],
      weekdaysFull: ['Domingo', 'Lunes', 'Martes', 'Miércoles', 'Jueves', 'Viernes', 'Sábado'],
      weekdaysShort: ['Dom', 'Lun', 'Mar', 'Mié', 'Jue', 'Vie', 'Sáb'],
      selectMonths: true,
      selectYears: 100, // Puedes cambiarlo para mostrar más o menos años
      today: 'Hoy',
      clear: 'Limpiar',
      close: 'Ok',
      labelMonthNext: 'Siguiente mes',
      labelMonthPrev: 'Mes anterior',
      labelMonthSelect: 'Selecciona un mes',
      labelYearSelect: 'Selecciona un año',*/

      $('.collapsible').collapsible();
      $('.tabs').tabs();

      $("select").formSelect();
      var elemSelect = $("select").parent("div");
      var inputSelect = $(elemSelect).find("input");
      inputSelect.css('background-color','#e7e7ea');
      inputSelect.css('text-transform','uppercase');
      inputSelect.css('border-radius','8px');
      inputSelect.css('text-align','center');
      inputSelect.css('font-family','ubuntu');
      inputSelect.css('height','30px');
      inputSelect.addClass("inputselect");
    });
  }

  cargaTooltip(){
    $(document).ready(function(){
      $('.tooltipped').tooltip();
    });
  }

  cargaSelect(){
    $(document).ready(function(){
      $("select").formSelect();
      var elemSelect = $("select").parent("div");
      var inputSelect = $(elemSelect).find("input");
      inputSelect.css('background-color','#e7e7ea');
      inputSelect.css('text-transform','uppercase');
      inputSelect.css('border-radius','8px');
      inputSelect.css('text-align','center');
      inputSelect.css('font-family','ubuntu');
      inputSelect.css('height','30px');
      inputSelect.addClass("inputselect");
    });
  }
  
  cargaModal(){
    $(document).ready(function(){
      $(".modal").modal();
    });
  }

  cierraTodo(){
    $("#areaPrincipal").addClass('noneView');
    $("#listaMer").addClass("noneView");
    $("#formMerc").addClass("noneView");
    $("#formProm").addClass("noneView");
    $("#listaServicios").addClass("noneView");
    $("#formServicios").addClass("noneView");
    $("#formDesc").addClass("noneView");
    $("#formImpuestos").addClass("noneView");
    $("#formClient").addClass("noneView");
    $("#listaClientes").addClass("noneView");
    $("#listaDevol").addClass("noneView");
    $("#formDevol").addClass("noneView");
    $("#listaPedido").addClass("noneView");
    $("#formPedido").addClass("noneView");
    $("#formAltaVenta").addClass("noneView");
    $("#formDataVentas").addClass("noneView");
    $("#listaSeg").addClass("noneView");
    $("#formSeg").addClass("noneView");
    $("#listaBancos").addClass("noneView");
    $("#formBancos").addClass("noneView");
    $("#listaCaja").addClass("noneView");
    $("#formCaja").addClass("noneView");
    $("#listaDisp").addClass("noneView");
    $("#formDisp").addClass("noneView");
    $("#listaMon").addClass("noneView");
    $("#formMon").addClass("noneView");
  }

  abreListaServicios(){
    this.cierraTodo();
    $("#listaServicios").removeClass('noneView');
    //this.renderer.removeClass(this.tarjetas.nativeElement,'noneView');
  }

  cierraMune(){
  }
  
}
