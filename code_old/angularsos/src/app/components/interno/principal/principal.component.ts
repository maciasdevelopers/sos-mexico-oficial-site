import { Component, OnInit, ViewChild, ElementRef, Renderer2} from '@angular/core';
import { MatIzeServiceService } from '../../configServices/mat-ize-service.service';
import { fromEvent, Subscription } from 'rxjs';

@Component({
  selector: 'app-Principal',
  templateUrl: './principal.component.html',
  styleUrls: ['./principal.component.css']
})
export class PrincipalComponent implements OnInit {
  @ViewChild('loadingpagePrincipal') loadingpagePrincipal: ElementRef = {} as ElementRef;
  @ViewChild('vContent') vContent: ElementRef = {} as ElementRef;
  @ViewChild('h6CargaPrincipal') h6CargaPrincipal: ElementRef = {} as ElementRef;
  @ViewChild('progressbarPrincipal') progressbarPrincipal: ElementRef = {} as ElementRef;

  @ViewChild('segundoMenuAreas') segundoMenuAreas: ElementRef = {} as ElementRef;
  @ViewChild('dropdown11') dropdown11: ElementRef = {} as ElementRef;

  @ViewChild('subMenuIngresosCatalogos') subMenuIngresosCatalogos: ElementRef = {} as ElementRef;
  @ViewChild('subMenuIngresosVentas') subMenuIngresosVentas: ElementRef = {} as ElementRef;
  @ViewChild('subMenuIngresosReportes') subMenuIngresosReportes: ElementRef = {} as ElementRef;
  //@ViewChild('btnAbreCatServ') btnAbreCatServ: ElementRef = {} as ElementRef;

  clickedElement: Subscription = new Subscription();

  arraYMenuCatlIng: any = [
    { 
      imagen:'./assets/images/interno/ingresos/catalogos/mercancias/mercancias.jpg',
      submenu:'productos',
      botones:[{id:'btnAbreCatMerc',letrero:'Catalogo de mercancias',icon:'fas fa-user-tag'},
        {id:'btnAbreAltaMerc',letrero:'Lista de precios',icon:'fas fa-file-signature'},
        {id:'btnAbreAltaProm',letrero:'Promociones',icon:'fas fa-gifts'}
      ]
    },

    {
      imagen:'/assets/images/interno/ingresos/catalogos/servicios/servicios.jpg',
      submenu:'servicios',
      botones:[
          {id:'btnAbreCatServ',letrero:'Catalogo de servicios',icon:'fas fa-headset'},
          {id:'btnAbreAltaServ',letrero:'Alta de servicios',icon:'fas fa-tasks'},
          {id:'btnAbreAltaDesc',letrero:'Descuentos',icon:'fas fa-dolly-flatbed'}
      ]
    },

    {
      imagen:'/assets/images/interno/ingresos/catalogos/impuestos/impuestos.jpg',
      submenu:'impuestos',
      botones:[
          {id:'btnAbreCatImp',letrero:'Catalogo de impuestos',icon:'fas fa-tasks'},
          {id:'btnAbreAltaImp',letrero:'Alta de impuestos',icon:'fas fa-tasks'}
      ]
    },

    {
      imagen:'/assets/images/interno/ingresos/catalogos/clientes/clientes.jpg',
        submenu:'clientes',
      botones:[
          {id:'btnAbreCatClie',letrero:'Catalogo de clientes',icon:'fas fa-address-card'},
          {id:'btnAbreAltaClie',letrero:'Alta de clientes',icon:'fas fa-tasks'}
      ]
    }];

  arraYMenuVentas : any = [
    {
      imagen:'/assets/images/interno/ingresos/catalogos/mercancias/mercancias.jpg',
      submenu:'pedidos',
      botones:[
          {id:'btnAbreCatPedido',letrero:'Catalogo de pedidos',icon:'fas fa-boxes'},
          {id:'btnAbreAltaPedido',letrero:'Alta de pedidos',icon:'fas fa-pallet'}
      ]
    },
    {  
      imagen:'/assets/images/interno/ingresos/catalogos/mercancias/mercancias.jpg',
      submenu:'ventas',
      botones:[
          {id:'btnAbreListaVentas',letrero:'Servicios',icon:'fas fa-headset'},
          {id:'btnAbreAltaVenta',letrero:'Productos',icon:'fas fa-box-open'}
      ]
    },
    {
      imagen:'/assets/images/interno/ingresos/catalogos/mercancias/mercancias.jpg',
      submenu:'seguimientos',
      botones:[
          {id:'btnAbreCatSeg',letrero:'Catalogo de seguimientos',icon:'fas fa-map-signs'},
          {id:'btnAbreAltaSeg',letrero:'Alta de seguimientos',icon:'fas fa-paste'}
      ]
    },
    {  
      imagen:'/assets/images/interno/ingresos/catalogos/mercancias/mercancias.jpg',
      submenu:'devoluciones',
      botones:[
          {id:'btnAbreCatDevol',letrero:'Catalogo de devoluciones',icon:'fas fa-cart-arrow-down'},
          {id:'btnAbreAltaDevol',letrero:'Alta de devolución',icon:'fas fa-file-contract'}
      ]
    }
  ];

  arraYCatEgresos: any = [
    { imagen:'/assets/images/interno/egresos/catalogos/productos/productos.jpg',submenu:'productos',
      btn1:{id:'btnAbreCatProd',letrero:'Catalogo de productos',icon:'fas fa-box-open'},
      btn2:{id:'btnAbreAltaProd',letrero:'Alta de productos',icon:'fas fa-tasks'}},

    {imagen:'/assets/images/interno/egresos/catalogos/servicios/servicios.jpg',submenu:'servicios',
      btn1:{id:'btnAbreCatServ',letrero:'Catalogo de servicios',icon:'fas fa-money-check-alt'},
      btn2:{id:'btnAbreAltaServ',letrero:'Alta de servicios',icon:'fas fa-tasks'}},

    {imagen:'/assets/images/interno/egresos/catalogos/activos/activos.jpg',submenu:'activos fijos',
      btn1:{id:'btnAbreCatAct',letrero:'Catalogo de activos fijos',icon:'fas fa-hand-holding-usd'},
      btn2:{id:'btnAbreAltaAct',letrero:'Alta de activos fijos',icon:'fas fa-tasks'}},

    {imagen:'/assets/images/interno/egresos/catalogos/activos/activos-di.jpg',submenu:'activos diferidos',
      btn1:{id:'btnAbreCatActDif',letrero:'Catalogo de activos diferidos',icon:'fas fa-donate'},
      btn2:{id:'btnAbreAltaActDif',letrero:'Alta de activos diferidos',icon:'fas fa-tasks'}},

    {imagen:'/assets/images/interno/egresos/catalogos/proveedores/proveedores.jpg',submenu:'proveedores',
      btn1:{id:'btnAbreCatProv',letrero:'Catalogo de proveedores',icon:'fas fa-users'},
      btn2:{id:'btnAbreAltaProv',letrero:'Alta de proveedores',icon:'fas fa-tasks'}},

    {imagen:'/assets/images/interno/egresos/catalogos/almacenes/almacenes.jpg',submenu:'almacenes',
      btn1:{id:'btnAbreCatalogoww',letrero:'Catalogo de almacenes',icon:'fas fa-warehouse'},
      btn2:{id:'btnAbreAltaProdww',letrero:'Alta de almacenes',icon:'fas fa-tasks'}}
  ];


  arrayCompras:any = [
    {imagen:'/assets/images/interno/egresos/compras/requisiciones/requisiciones.jpg',submenu:'requisiciones',
        btn1:{id:'btnAbreCatReq',letrero:'Catalogo de requisiciones',icon:'fas fa-clipboard-list'},
        btn2:{id:'btnAbreAltaReq',letrero:'Alta de requisiciones',icon:'fas fa-tasks'}},
    {imagen:'/assets/images/interno/egresos/compras/cotizaciones/cotizaciones.jpg',submenu:'cotizaciones',
        btn1:{id:'btnAbreCatCot',letrero:'Catalogo de cotizaciones',icon:'fas fa-money-check-alt'},
        btn2:{id:'btnAbreAltaCot',letrero:'Alta de cotizaciones',icon:'fas fa-tasks'}},
    {imagen:'/assets/images/interno/egresos/compras/compras/compras.jpg',submenu:'compras',
        btn1:{id:'btnAbreCatCom',letrero:'Catalogo de compras',icon:'fas fa-shopping-cart'},
        btn2:{id:'btnAbreAltaCom',letrero:'Alta de compras',icon:'fas fa-tasks'}},
    {imagen:'/assets/images/interno/egresos/compras/segcomp/segcomp.jpg',submenu:'seguimiento de compras',
        btn1:{id:'btnAbreCatSegCom',letrero:'Catalogo de seguimiento de compras',icon:'fas fa-cart-arrow-down'},
        btn2:{id:'btnAbreAltaSegCom',letrero:'Alta de seguimiento de compras',icon:'fas fa-tasks'}},
  ];

  arrayCatTesore: any = [
    {imagen:'/assets/images/interno/tesoreria/bancos/bancos.jpg',
                            btn1:{id:'btnAbreCatBancos',letrero:'Catalogo de bancos y cuentas de ahorro',icon:'fas fa-clipboard-list'},
                            btn2:{id:'btnAbreAltaBancos',letrero:'Alta de bancos y cuentas de ahorro',icon:'fas fa-tasks'}},

                            {imagen:'/assets/images/interno/tesoreria/monedero/monedero.jpg',
                            btn1:{id:'btnAbreCatMon',letrero:'Catalogo de monederos electronicos y otros',icon:'fas fa-clipboard-list'},
                            btn2:{id:'btnAbreAltaMon',letrero:'Alta de monederos electronicos y otros',icon:'fas fa-tasks'}},

                            {imagen:'/assets/images/interno/tesoreria/caja/caja.jpg',
                            btn1:{id:'btnAbreCatCaja',letrero:'Catalogo de caja y efectivo',icon:'fas fa-clipboard-list'},
                            btn2:{id:'btnAbreAltaCaja',letrero:'Alta de caja y efectivo',icon:'fas fa-tasks'}},
                            
                            {imagen:'/assets/images/interno/tesoreria/dispositivos/dispositivos.jpg',
                            btn1:{id:'btnAbreCatDisp',letrero:'Catalogo de dispositivos',icon:'fas fa-clipboard-list'},
                            btn2:{id:'btnAbreAltaDisp',letrero:'Alta de dispositivos',icon:'fas fa-tasks'}}
  ];

  constructor(private renderer:Renderer2,
    public matIzeServ: MatIzeServiceService) { 
  }

    

  ngOnInit(): void {
    var porcentajeCarga = 0;
    //alert("cargando");
    
    var intervalo = setInterval(() => {
      porcentajeCarga = porcentajeCarga +1;
      var porcentDiv = porcentajeCarga+'%';
      $(".h6CargaPrincipal").html('cargando... '+porcentDiv); 
      $(".progressbarPrincipal").css('width',porcentDiv);
      if (porcentajeCarga == 100) {
        clearInterval(intervalo);
        setTimeout(function(){
          $("#loadingpagePrincipal").fadeOut("slow");
        },3000);
      }
    },30);
  }

  abreAreasMenu(){
    //alert("funciona");
    //this.matIzeServ.abreMune();
    this.renderer.removeClass(this.segundoMenuAreas.nativeElement,'noneView');
  }

  abreIngresosCatalogos(){
    this.renderer.removeClass(this.subMenuIngresosCatalogos.nativeElement,'noneView');
  }
  abreIngresosVentas(){
    this.renderer.removeClass(this.subMenuIngresosVentas.nativeElement,'noneView');
  }
  abreIngresosReportes(){
    this.renderer.removeClass(this.subMenuIngresosReportes.nativeElement,'noneView');
  }

  abreMenus(idItem:any){
    //alert("Hola mundo "+idItem);
    if (idItem == 'btnAbreCatServ') {
      this.matIzeServ.abreListaServicios();
    }
  }

}
