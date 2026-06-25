//import { Component, OnInit } from '@angular/core';
import { Component,OnInit, ElementRef, Renderer2, ViewChild } from '@angular/core';
import * as M from 'materialize-css';
import { global } from 'src/app/components/configServices/global';
import { InterfServicios } from 'src/app/components/interfaces/intef-servicios'; 
import { ServiciosService } from 'src/app/components/configServices/servicios.service';
import { InterfMonedas } from 'src/app/components/interfaces/interf-monedas';
import { MonedasService } from 'src/app/components/configServices/monedas.service';
import { InterfUmedida } from 'src/app/components/interfaces/interf-umedida';
import { UniMedServService } from 'src/app/components/configServices/uni-med-serv.service';
import { InterfDescuentos } from 'src/app/components/interfaces/descuentos';
import { DescuentosService } from 'src/app/components/configServices/descuentos.service';
import { IntefPromociones } from 'src/app/components/interfaces/intef-promociones';
import { PromocionesService } from 'src/app/components/configServices/promociones.service';
import { MatIzeServiceService } from 'src/app/components/configServices/mat-ize-service.service';
import { CatSatServService } from 'src/app/components/configServices/cat-sat-serv.service';
import { ImpuestosServService } from 'src/app/components/configServices/impuestos-serv.service';
import { Usuarios } from 'src/app/modelos/usuarios';
import { InterfPagoForma } from 'src/app/components/interfaces/interf-pago-forma';
import { FormaPagoService } from 'src/app/components/configServices/forma-pago.service';
import { ClientesServService } from 'src/app/components/configServices/clientes-serv.service';

@Component({
  selector: 'app-interno-ingresos-catalogos',
  templateUrl: './catalogos.component.html',
  styleUrls: ['../../principal/principal.component.css','../ingresos.css','./catalogos.component.css']
})

export class CatalogosIngresosComponent implements OnInit {
  options = {};
  public usuario: Usuarios;
  arrayServiciosVig : InterfServicios[] = [];
  arrayServiciosDel : InterfServicios[] = [];

  arrayMonedas: InterfMonedas[] = [];
  arrayUmedida: InterfUmedida[] = [];
  public folioDescMaxCompleto: any;
  public folioDescMax: any;

  public folioDescMaxnrCompleto: any;
  public folioDescMaxnr: any;

  arrayDescuentos: InterfDescuentos[] = [];
  arrayDescuentosdesact: InterfDescuentos[] = [];
  arrayDescuentosdelete: InterfDescuentos[] = [];

  public folioPromoMaxCompleto: any;
  public folioPromoMax: any;
  arrayPromociones: IntefPromociones[] = [];

  public arrayCatSat:any = [];
  public filtroBuscaSat: string;
  public h6SatDesc:string;
  public tknSat:string;
  public listaImpArray:any = [];
  public catImpVigArray:any = [];

  public catClientGenArray:any = [];
  public catClientNacArray:any = [];
  public catClientExtArray:any = [];
  arraYFormaPagoIn: InterfPagoForma[] = [];

  @ViewChild('buscaClaveSat') buscaClaveSat: ElementRef = {} as ElementRef;

  constructor(public renderer: Renderer2,
    public _servicioServ:ServiciosService, 
    public monedasServ: MonedasService,
    public _medidasServ: UniMedServService,
    public _descServ: DescuentosService,
    public _promoServ: PromocionesService,
    public _catSat: CatSatServService,
    public _fpago: FormaPagoService,
    public _catImp: ImpuestosServService,
    public _clientServ: ClientesServService) { 
      this.h6SatDesc = 'Descripción de código de SAT:';
      this.filtroBuscaSat = '';
      this.tknSat = '';
      this.usuario = new Usuarios(1,'','','','','','','',1,1,'','');
    }

  ngOnInit(): void {
    //$('.tooltipped').tooltip();
    var elems = document.querySelectorAll('.tooltipped');
    var instances = M.Tooltip.init(elems, this.options);
    this.catSatProdServLimit();

    this._servicioServ.servVigentes().subscribe((data1:InterfServicios[]) => {
      this.arrayServiciosVig = data1;
    })

    this._servicioServ.servEliminados().subscribe((data2:InterfServicios[]) => {
      this.arrayServiciosDel = data2;
    })

    this.monedasServ.getMonedas().subscribe((data:InterfMonedas[]) => {
      this.arrayMonedas = data;
    })

    this._medidasServ.getCatUMedida().subscribe(
      //(data:InterfUmedida[]) => {
      //  this.arrayUmedida = data;
      //}
    
      response => {
        if (response.status == 'success') {
          //console.log(response);
          this.arrayUmedida = response.listMedidas;
          //console.log(this.arrayUmedida);
        }
      }, 
      error => {
        console.log(error);
      }
      
    )

    this._descServ.getMaxfolioDesc(this.usuario).subscribe(
      response => {
        if (response.status == 'success') {
          this.folioDescMaxCompleto = response.folioCompleto;
          this.folioDescMax = response.folio;
        }
      }, 
      error => {console.log(error);}
    )

    this._descServ.getfolioDescNewReg(this.usuario).subscribe(
      response => {
        if (response.status == 'success') {
          this.folioDescMaxnrCompleto = response.folioCompleto;
          this.folioDescMaxnr = response.folio;
        }
      }, 
      error => {console.log(error);}
    )

    this._descServ.getListaDescuentos(this.usuario).subscribe((data:InterfDescuentos[]) => {
      this.arrayDescuentos = data;
    })

    this._descServ.getListadescuentosdesac(this.usuario).subscribe((data:InterfDescuentos[]) => {
      this.arrayDescuentosdesact = data;
    })

    this._descServ.getListadescuentosdelete(this.usuario).subscribe((data:InterfDescuentos[]) => {
      this.arrayDescuentosdelete = data;
    })

    this._promoServ.getMaxfolioPromo(this.usuario).subscribe(
      response => {
        if (response.status == 'success') {
          this.folioPromoMaxCompleto = response.folioCompleto;
          this.folioPromoMax = response.folio;
        }
      }, 
      error => {console.log(error);}
    )

    this._promoServ.getListaPromociones(this.usuario).subscribe((data:IntefPromociones[]) => {
      this.arrayPromociones = data;
    })

    this._catImp.listaImpuestos(this.usuario).subscribe(
      response => {
        if (response.status == 'success') {
          this.listaImpArray = response.catImpuesto
        }
      }, 
      error => {
        console.log(error);
      }
    );

    this._catImp.impuestosVigentes(this.usuario).subscribe(
      response => {
        if (response.status == 'success') {
          this.catImpVigArray = response.catImpuesto
        }
      }, 
      error => {
        console.log(error);
      }
    );

    this._fpago.getformapago().subscribe((data:InterfPagoForma[]) => {
      this.arraYFormaPagoIn = data;
    })

    this._clientServ.listaclientes(this.usuario).subscribe(
      response => {
        if (response.status == 'success') {
          this.catClientGenArray = response.clientes;
          this.catClientNacArray = response.clientenac;
          this.catClientExtArray = response.clienteext;
        }
      }, 
      error => {
        console.log(error);
      }
    );

  }

  //@ViewChild('h6Sat') h6Sat: ElementRef = {} as ElementRef;
  //@ViewChild('catSATServHiddenProd') catSATServHiddenProd: ElementRef = {} as ElementRef;
  //@ViewChild('catalogoSAT') catalogoSAT: ElementRef = {} as ElementRef;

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
