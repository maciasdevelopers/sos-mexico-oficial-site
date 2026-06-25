import { Component, OnInit } from '@angular/core';
import { Usuarios } from 'src/app/modelos/usuarios';
import { InterfRequisiciones } from 'src/app/components/interfaces/requisiciones'; 
import { RequisicionesService } from 'src/app/components/configServices/requisiciones.service'; 
import { ServClientesService } from 'src/app/components/landing/clientes/serv-clientes.service';

import { InterfUmedida } from 'src/app/components/interfaces/interf-umedida';
import { UniMedServService } from 'src/app/components/configServices/uni-med-serv.service';
import { InterfProductos } from 'src/app/components/interfaces/interf-productos';
import { ProductosService } from 'src/app/components/configServices/productos.service';
import { InterfCotizaciones } from 'src/app/components/interfaces/interf-cotizaciones';
import { CotizacionesService } from 'src/app/components/configServices/cotizaciones.service';

import { InterfMonedas } from 'src/app/components/interfaces/interf-monedas';
import { MonedasService } from 'src/app/components/configServices/monedas.service';
import { InterfProveedores } from 'src/app/components/interfaces/interf-proveedores'; 
import { ProveedoresService } from 'src/app/components/configServices/proveedores.service';

import { ComprasServService } from 'src/app/components/configServices/compras-serv.service';
import { InterfPagoForma } from 'src/app/components/interfaces/interf-pago-forma';
import { FormaPagoService } from 'src/app/components/configServices/forma-pago.service';

import { MetodoPagoServService } from 'src/app/components/configServices/metodo-pago-serv.service';
import { InterfMetodoPago } from 'src/app/components/interfaces/interf-metodo-pago';

import { ServNavSuperiorService } from 'src/app/components/configServices/serv-nav-superior.service';

@Component({
  selector: 'app-interno-egresos-compras',
  templateUrl: './compras.component.html',
  styleUrls: ['../../principal/principal.component.css','../egresos.css','./compras.component.css'],
  providers: [RequisicionesService,ServClientesService]
})
export class ComprasComponent implements OnInit {
  public usuario: Usuarios;
  public status: string;
  public identidad: any;
  public totalReqPend:string;
  public totalReqPendClass:string;
  public totalCotPend:string;
  public totalCotPendClass:string;
  public arrayRquisicionesVig:any = [];
  public arrayCompUMedida:any;
  public folioReqMaxCompleto:any;
  public folioReqMax:any;
  public folioCotMaxCompleto:any;
  public folioCotMax:any;
  public folioCompraCompleto:any;
  public folioCompra:any;
  public fechaTxt:string;
  arrayProductosVig: InterfProductos[] = [];
  arrayCotizacionesVig: InterfCotizaciones[] = [];
  arrayMonedas: InterfMonedas[] = [];
  arraYFormaPago: InterfPagoForma[] = [];
  arraYMetodoPago: InterfMetodoPago[] = [];
  arrayCatalogProv:any = [];
  arrayCatalogCompras:any = [];
  arrayProductos:any = [];

  listaCaract: any = [
    {type:"number",class:"inputCaract0",name:"reqCaractPrecio[]",id:"reqCaractPrecio",valor:"Precio"},
    {type:"text",class:"inputCaract1",name:"reqCaractColor[]",id:"reqCaractColor",valor:"Color"},
    {type:"text",class:"inputCaract2",name:"reqCaractTamaño[]",id:"reqCaractTamaño",valor:"Tamaño"}, 
    {type:"text",class:"inputCaract3",name:"reqCaractTalla[]",id:"reqCaractTalla",valor:"Talla"},
    {type:"text",class:"inputCaract4",name:"reqCaractMaterial[]",id:"reqCaractMaterial",valor:"Material"},
    {type:"text",class:"inputCaract5",name:"reqCaractTipo[]",id:"reqCaractTipo",valor:"Tipo"},
    {type:"text",class:"inputCaract6",name:"reqCaractForma[]",id:"reqCaractForma",valor:"Forma"},
    {type:"number",class:"inputCaract7",name:"reqCaractPeso[]",id:"reqCaractPeso",valor:"Peso (Kg)"},
    {type:"number",class:"inputCaract8",name:"reqCaractAltura[]",id:"reqCaractAltura",valor:"Altura (Mts)"},
    {type:"text",class:"inputCaract9",name:"reqCaractTextura[]",id:"reqCaractTextura",valor:"Textura"}
  ];

  constructor(public _prodService: ProductosService,
    private _reqService: RequisicionesService,
    public _medidasCat: UniMedServService,
    public _cotService: CotizacionesService,
    public _monedasServ: MonedasService,    
    public _provServ: ProveedoresService,
    public _comprServ: ComprasServService,
    public _ServUser: ServClientesService,
    public _fpago:FormaPagoService,
    public _metPago:MetodoPagoServService,
    public _nav:ServNavSuperiorService) {
    this.usuario = new Usuarios(1,'','','','','','','',1,1,'','');
    this.status = '';
    this.totalReqPend = '';
    this.totalReqPendClass = '';
    this.totalCotPend = '';
    this.totalCotPendClass = '';
    this.identidad = this._ServUser.getIdentifUsuario();
    this.fechaTxt = '';
  }

  ngOnInit(): void {

    this._nav.getFechaInput(this.usuario).subscribe(
      response => {
        if (response.status == 'success') {
          this.fechaTxt = response.fechaAlta;
        }
      }, error => {console.log(error);}
    )

    this._fpago.getformapago().subscribe((data:InterfPagoForma[]) => {
      this.arraYFormaPago = data;
    });

    this._metPago.getMetodo().subscribe((data:InterfMetodoPago[]) => {
      this.arraYMetodoPago = data;
    });

    this._prodService.prodEgresosVigentes(this.usuario).subscribe((data1:InterfProductos[]) => {
      this.arrayProductosVig = data1;
    });

    this._reqService.reqFolioMax(this.usuario).subscribe(
      response => {
        if (response.status == 'success') {
          this.folioReqMaxCompleto = response.folioCompleto;
          this.folioReqMax = response.folio;
        }
      }, error => {console.log(error);}
    )

    this._cotService.cotFolioMax(this.usuario).subscribe(
      response => {
        if (response.status == 'success') {
          this.folioCotMaxCompleto = response.folioCompleto;
          this.folioCotMax = response.folio;
        }
      }, error => {console.log(error);}
    )

    this._monedasServ.getMonedas().subscribe((data:InterfMonedas[]) => {
      this.arrayMonedas = data;
    });

    this._provServ.provVigentes(this.usuario).subscribe(
      response => {
          if (response.status == 'success') {
            console.log(response);
            this.arrayCatalogProv = response.proveedores;
          }
      }, 
      error => {
        console.log(error);
      }
    );

    //localStorage.setItem('tokenUsuario',
    //this.getRequisiciones();
    this._reqService.reqVigentes(this.usuario).subscribe(
      response => {
          if (response.status == 'success') {
            console.log(response);
            this.arrayRquisicionesVig = response.requisiciones;
            console.log(this.arrayRquisicionesVig);
          }
      }, 
      error => {
        console.log(error);
      }
    );

    this._medidasCat.getCatUMedida().subscribe(
      //(data:InterfUmedida[]) => {
      //  this.arrayCompUMedida = data;
      //}
      response => {
        if (response.status == 'success') {
          console.log(response);
          this.arrayCompUMedida = response.listMedidas;
          console.log(this.arrayCompUMedida);
        }
      }, 
      error => {
        console.log(error);
      }
    )

    this._cotService.cotVigentes().subscribe((data:InterfCotizaciones[]) => {
      this.arrayCotizacionesVig = data;
    }) 

    this._comprServ.listaCompras(this.usuario).subscribe(
      response => {
          if (response.status == 'success') {
            console.log(response);
            this.arrayCatalogCompras = response.compras;
          }
      }, 
      error => {
        console.log(error);
      }
    );

    this._reqService.reqPendientes(this.usuario).subscribe(
      response => {
        if (response.status == 'success') {
          console.log(response);
          this.totalReqPend = response.totalReq;
          if (response.totalReq != 0) {
            this.totalReqPendClass = 'pendiente';
          } else {
            this.totalReqPendClass = 'realizado';
          }
        }
      },
      error =>{
        console.log(error)
      }
    );

    this._cotService.cotPendientes(this.usuario).subscribe(
      response => {
        if (response.status == 'success') {
          console.log(response);
          this.totalCotPend = response.totalCot;
          if (response.totalCot != 0) {
            this.totalCotPendClass = 'pendiente';
          } else {
            this.totalCotPendClass = 'realizado';
          }
        }
      },
      error =>{
        console.log(error)
      }
    );

    this._comprServ.folioCompra(this.usuario).subscribe(
      response => {
        if (response.status == 'success') {
          this.folioCompraCompleto = response.folioCompleto;
          this.folioCompra = response.folio;
        }
      },
      error => {

      }
    );

  }

  vProdProvv(event:any){
    alert(event.value);
    if (event.value != '') {
      this._prodService.prodPorProveedor(event.value).subscribe(
        response => {
          if (response.status == 'success') {
            this.arrayProductos = response.arrayProductos;
            console.log("arrayProductos "+response.arrayProductos);
          }
        },
        error => {
          console.log(error);
        }
      ) 
    }
  }

}
