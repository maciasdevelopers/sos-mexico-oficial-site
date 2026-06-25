import { Component,OnInit, ElementRef, Renderer2, ViewChild } from '@angular/core';
import { MatIzeServiceService } from 'src/app/components/configServices/mat-ize-service.service';
import { Usuarios } from 'src/app/modelos/usuarios';
import { InterfProductos } from 'src/app/components/interfaces/interf-productos';
import { ProductosService } from 'src/app/components/configServices/productos.service';
import { InterfClasificacion } from 'src/app/components/interfaces/interf-clasificacion';
import { ClasificacionService } from 'src/app/components/configServices/clasificacion.service';
import { CatSatServService } from 'src/app/components/configServices/cat-sat-serv.service';

import { global } from 'src/app/components/configServices/global';

import { InterfUmedida } from 'src/app/components/interfaces/interf-umedida';
import { UniMedServService } from 'src/app/components/configServices/uni-med-serv.service';

import { InterfPais } from 'src/app/components/interfaces/interf-pais';
import { PaisService } from 'src/app/components/configServices/pais.service';

import { InterfProveedores } from 'src/app/components/interfaces/interf-proveedores'; 
import { ProveedoresService } from 'src/app/components/configServices/proveedores.service';
import { DireccionesService } from 'src/app/components/configServices/direcciones.service';
import { InterfServicios } from 'src/app/components/interfaces/intef-servicios'; 
import { ServiciosService } from 'src/app/components/configServices/servicios.service';
import { InterfUsoCFDI } from 'src/app/components/interfaces/interf-uso-cfdi';
import { UsoCFDIService } from 'src/app/components/configServices/uso-cfdi.service';
import { InterfActFijos } from 'src/app/components/interfaces/interf-act-fijos';
import { ActFijosService } from 'src/app/components/configServices/act-fijos.service';
import { InterfActIntangibles } from 'src/app/components/interfaces/interf-act-intangibles';
import { ActIntangiblesService } from 'src/app/components/configServices/act-intangibles.service';
import { InterfMonedas } from 'src/app/components/interfaces/interf-monedas';
import { MonedasService } from 'src/app/components/configServices/monedas.service';
import { InterfPagoForma } from 'src/app/components/interfaces/interf-pago-forma';
import { FormaPagoService } from 'src/app/components/configServices/forma-pago.service';
import Swal from 'sweetalert2';
import { productoAngularModelo } from 'src/app/modelos/productoAngularModelo';

@Component({
  selector: 'app-interno-egresos-catalogos',
  templateUrl: './catalogos.component.html',
  styleUrls: ['../../principal/principal.component.css','../egresos.css','./catalogos.component.css']
})
export class CatalogosComponent implements OnInit {
  public usuario: Usuarios;
  public modelProd: productoAngularModelo;
  public status: string;
  public filtroBuscaSat: string;
  public classProdAlta: string;
  arrayProductosVig: InterfProductos[] = [];
  datosDetalleProd:any = [];
  arrayProductosDel: InterfProductos[] = [];
  arrayClasifProductos: InterfClasificacion[] = [];
  arrayClasifServicios: InterfClasificacion[] = [];
  public arrayCatSat:any = [];
  public arrayGeneroClass:any = [];
  public arrayClassFullClass:string;
  public h6SatDesc:string;
  public h6SatDescDetalle:string;
  public tknSat:string;
  public tknSatDetalle:string;
  arrayCatUMedida: InterfUmedida[] = [];
  arrayCatProv:any = [];
  arrayCatProvnac:any = [];
  arrayCatProvext:any = [];
  listAlmacenEgresos:any = [];
  arrayServEgrVig: InterfServicios[] = [];
  arrayServEgrDel: InterfServicios[] = [];
  arraActFij: InterfActFijos[] = [];
  arraUsoCFDI: InterfUsoCFDI[] = [];
  arraYntangibles: InterfActIntangibles[] = [];
  arraYpais: InterfPais[] = [];
  arrayMonedas: InterfMonedas[] = [];
  arraYFormaPago: InterfPagoForma[] = [];

  @ViewChild('h6Sat') h6Sat: ElementRef = {} as ElementRef;
  @ViewChild('catSATServHiddenProd') catSATServHiddenProd: ElementRef = {} as ElementRef;
  @ViewChild('catalogoSAT') catalogoSAT: ElementRef = {} as ElementRef;
  @ViewChild('buscaClaveSat') buscaClaveSat: ElementRef = {} as ElementRef;

  constructor(public matIzeServ: MatIzeServiceService,
    private renderer:Renderer2,
    public _prodService: ProductosService,
    public _clasifServ: ClasificacionService,
    public _servicioServ:ServiciosService,
    public _medidasCat:UniMedServService,
    public _provServ: ProveedoresService,
    public almacen:DireccionesService,
    public _actFijo: ActFijosService,
    public _intanServ:ActIntangiblesService,
    public _usoCFDI:UsoCFDIService,
    public _pais:PaisService, 
    public _monedasServ: MonedasService,
    public _fpago: FormaPagoService,
    public _catSat: CatSatServService) { 
    this.usuario = new Usuarios(1,'','','','','','','',1,1,'','');
    this.modelProd = new productoAngularModelo('','','','',1,'','',1,1,'','','',false,false,false,'');
    this.status = '';
    this.filtroBuscaSat = '';
    this.classProdAlta = '';
    this.arrayClassFullClass = '####-####-####';
    this.h6SatDesc = 'Descripción de código de SAT:';
    this.h6SatDescDetalle = 'Descripción de código de SAT:';
    this.tknSat = '';
    this.tknSatDetalle = '';
  }

  ngOnInit(): void {
    this._clasifServ.getClassifProd().subscribe((data:InterfClasificacion[]) => {
      this.arrayClasifProductos = data;
      this.matIzeServ.cargaSelect();
    });

    this.catSatProdServLimit();
    
    this._medidasCat.getCatUMedida().subscribe(
      //(data:InterfUmedida[]) => {
      //  this.arrayCatUMedida = data;
      //}  
    
      response => {
        if (response.status == 'success') {
          console.log(response);
          this.arrayCatUMedida = response.listMedidas;
          //console.log(this.arrayCatUMedida);
          this.matIzeServ.cargaSelect();
        }
      }, 
      error => {
        console.log(error);
      }
    
    )

    this._prodService.prodEgresosVigentes(this.usuario).subscribe((data1:InterfProductos[]) => {
      this.arrayProductosVig = data1;
    });

    this._prodService.prodEgresosEliminados().subscribe((data1:InterfProductos[]) => {
      this.arrayProductosDel = data1;
    });

    this._provServ.provVigentes(this.usuario).subscribe(
      response => {
          if (response.status == 'success') {
            console.log(response);
            this.arrayCatProv = response.proveedores;
            this.arrayCatProvnac = response.proveedornac;
            this.arrayCatProvext = response.proveedorext;
          }
      }, 
      error => {
        console.log(error);
      }
    );

    this._servicioServ.servEgresosVigentes().subscribe((data1:InterfServicios[]) => {
      this.arrayServEgrVig = data1;
    })

    this._servicioServ.servEgresosEliminados().subscribe((data2:InterfServicios[]) => {
      this.arrayServEgrDel = data2;
    })

    this._clasifServ.getGeneroClassifServ().subscribe((data:InterfClasificacion[]) => {
      this.arrayClasifServicios = data;
    });

    this._usoCFDI.usoCFDIGet().subscribe((data:InterfUsoCFDI[]) => {
      this.arraUsoCFDI = data;
    });

    this._actFijo.activosFijosGet().subscribe((data:InterfActFijos[]) => {
      this.arraActFij = data;
    });

    this._intanServ.activosIntangGet().subscribe((data:InterfActIntangibles[]) => {
      this.arraYntangibles = data;
    })

    this._pais.getListaPais().subscribe((data:InterfPais[]) => {
      this.arraYpais = data;
    });

    this._monedasServ.getMonedas().subscribe((data:InterfMonedas[]) => {
      this.arrayMonedas = data;
    });

    this._fpago.getformapago().subscribe((data:InterfPagoForma[]) => {
      this.arraYFormaPago = data;
    })

    this.almacen.listaAlmacenes(this.usuario).subscribe(
      response => {
        console.log(response.status);
        if (response.status == 'success') {
          this.listAlmacenEgresos = response.dirAlm;
          //console.log(this.arrayListDirAlm);
        }
      },
      error =>{
        console.log(error);
      }
    )
  }

  registraProducto(form:{reset:() => void;}):void{
    Swal.fire({
      title: "Alerta",
      text: "¿Desea registrar este producto?",
      icon: 'warning',
      confirmButtonColor: '#388E3C',
      confirmButtonText: 'Sí, registrar',
      showCancelButton: true,
      cancelButtonColor: '#D32F2F',
    }).then((result) => {
      if (result.isConfirmed) {
        this._prodService.registraProducto(this.modelProd).subscribe(
          response => {
            if (response.status == 'success') {
              form.reset();
            }
          }, 
          error=> {
            console.log(error);
          }
        );
        Swal.fire(
          'Guardado!',
          'Esta caja se ha guardado correctamente',
          'success'
        )
      } 
    });
  }

  verModalProducto(event:any){
    let dattknprod = $(event).parents("td").parent("tr").find("td").eq(0).html();
    alert(dattknprod);
    this._prodService.modalDetalleProducto(dattknprod).subscribe(
      response => {
          if (response.status == 'success') {
            console.log(response.datosProducto);
            this.datosDetalleProd = response.datosProducto;
            this.h6SatDescDetalle = 'Descripción de código de SAT: '+response.datosProducto[0]['descripcion'];
            //this.tknSatDetalle
            this.matIzeServ.cargaSelect();
            this.matIzeServ.cargaTooltip();
          }
      }, 
      error => {
        console.log(error);
      }
    )
  }

  selectClassProd(event:any){
    this.classProdAlta = event.value;
    if (event.value != '') {
      this._clasifServ.getGeneroProd(event.value).subscribe(
        response => {
          if (response.status == 'success') {
            this.arrayGeneroClass = response.genero;
            this.matIzeServ.cargaSelect();
          }
        },
        error => {
          console.log(error);
        }
      ) 
    }
  }

  selectGeneroProd(event:any){
    if (event.value != '') {
      this._clasifServ.getClasificacionCompleta(this.classProdAlta,event.value).subscribe(
        response => {
          if (response.status == 'success') {
            this.arrayClassFullClass = response.FullClass;
          }
        },
        error => {
          console.log(error);
        }
      ) 
    }
  }

  checkSat(event:any){
    this.filtroBuscaSat = event.value;
    //buscaClaveSat
    this.renderer.removeAttribute(this.buscaClaveSat.nativeElement,"disabled");
  }

  keyupSat(event:any){
    //alert(event.value);
    if (event.value != '' && event.value.length >= 3) {
      if (this.filtroBuscaSat == 'codigo' && event.value.length >= 3 && event.value.length <= 8) {
        this._catSat.catSatProdServClave(event.value).subscribe(
          response => {
            if (response.status == 'success') {
              this.arrayCatSat = response.catSat;
            }
          },
          error => {
            console.log(error);
          }
        )
      } 

      if (this.filtroBuscaSat == 'descripcion' && event.value.length >= 3 && event.value.length <= 8) {
        this._catSat.catSatProdServDescripcion(event.value).subscribe(
          response => {
            if (response.status == 'success') {
              this.arrayCatSat = response.catSat;
            }
          },
          error => {
            console.log(error);
          }
        )
      } 
    } else {
      this.catSatProdServLimit();
    } 
  }

  catSatProdServLimit(){
    this._catSat.catSatProdServLimit().subscribe(
      response => {
        if (response.status == 'success') {
          this.arrayCatSat = response.catSat;
        }
      },
      error => {
        console.log(error);
      }
    )
  }

  //@ViewChild('h6Sat') h6Sat: ElementRef = {} as ElementRef;
  //@ViewChild('catSATServHiddenProd') catSATServHiddenProd: ElementRef = {} as ElementRef;
  //@ViewChild('catalogoSAT') catalogoSAT: ElementRef = {} as ElementRef;

  checkSatInput(event:any){
    //alert(event.value);
    if (event.value.length == 8) {
      this._catSat.catSatClaveInput(event.value).subscribe(
        //console.log(response);
        response => {
          if (response.status == 'success') {
            this.h6SatDesc = "Descripción de código de SAT: "+response.catSatDescripcion;
            this.tknSat = response.catSatToken;
          }
        },
        error => {
          console.log(error);
        }
      )
    } 
  }

  clickItemSat(event:any){
    //alert(event.value);
    $("#catSATServHiddenProd").val(event.value);
    let clave = $(event).parent("label").parent("p").parent("td").parent("tr").find("td").eq(1).html();
    $("#catalogoSAT").val($(event).parent("label").parent("p").parent("td").parent("tr").find("td").eq(1).html());
    $("#h6SatAltaProd").html("Descripci&oacute;n de c&oacute;digo de SAT: "+$(event).parent("label").parent("p").parent("td").parent("tr").find("td").eq(2).html())
  }

}
