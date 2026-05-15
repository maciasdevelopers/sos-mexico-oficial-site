import { Component, OnInit, ViewChild, ElementRef, Renderer2, Input } from '@angular/core';
import { MonedasService } from '../../../../../servicios/monedas.service';
import { VentasServService } from '../../../../../servicios/ssic/ventas-serv.service';
import { Usuarios } from '../../../../../modelos/Usuarios';
import { DomSanitizer } from '@angular/platform-browser';
import { UbicacionServService } from '../../../../../servicios/ssic/ubicacion-serv.service';
import { CajaServService } from '../../../../../servicios/ssic/caja-serv.service';
import { ValidatorServService } from '../../../../../servicios/validator-serv.service';
import { ClientesServService } from '../../../../../servicios/ssic/clientes-serv.service';
import { BancosServService } from '../../../../../servicios/ssic/bancos-serv.service';
import { MonederoElectService } from '../../../../../servicios/ssic/monedero-elect.service';
import { TranslateService } from '@ngx-translate/core';
//import * as JSpdf from 'jspdf';

@Component({
  selector: 'app-interno-ingresos-ventas',
  templateUrl: './altaventasingresos.component.html',
  standalone:false,
  styleUrls: [
    '../../../../../styles/listas_ps.css',
    '../../../../../styles/datatable.css',
    '../../../../../styles/dropdown.css',
    '../../../../../styles/tabs.css',
    '../../../../../styles/input_group.css',
    '../../../../../styles/file_input.css',
    '../../../../../styles/buttons.css',
    '../../../../../styles/footer.css',
    '../../../../../styles/modals.css',
    '../../../../../styles/cabecera.css',
    '../../../../../styles/cards.css',
    '../../../../../styles/clientes.css',
    '../../../../../styles/collapsible.css',
    '../../../../../styles/row.css',
    '../../../../../styles/encabezados.css',
    '../../../../../styles/buscador.css',
    '../../../../../styles/radioButtons.css',
    '../../../../../styles/paginador.css',
    '../../../../../styles/landing.css',
    '../../../../../styles/colores.css',
    '../../../../../styles/switches.css',
    '../../ingresos.css',
    './ventas1.component.css',
    './ventas2.component.css',
    './ventas3.component.css',
    './ventas4.component.css',],
})

export class AltaVentasIngresosComponent implements OnInit {
  public usuario: Usuarios;
  clientListaTotal:any = [];
  clientListaPag:any = [];
  clientTotalRecords: number = 0;
  clientfilterSearch: number = 0;
  clientRows: number = 10;
  clientBuscar: string = '';

  constructor(
    private renderer:Renderer2,
    private sanitizer:DomSanitizer,
    private monedasServ:MonedasService,
    private _ventServ: VentasServService,
    private ubicaServ: UbicacionServService,
    private _cajServ: CajaServService,
    private bancos:BancosServService,
    private monedero:MonederoElectService,
    private validator:ValidatorServService,
    private translate:TranslateService,
    private _clientServ: ClientesServService) {
    this.translate.setDefaultLang('en');
    this.usuario = new Usuarios(1,"","","","","","","",1,1,"","","","");
  }

  ngOnInit(): void {
    this.listaclientes();
    this.clientUpdatePaginated();
  }

  listaclientes(){
    this._clientServ.listaclientes().subscribe(
      response => {
        if (response.status == 'success') {
                  
          this.clientListaTotal = response.clientes;
          console.log(this.clientListaTotal);
          this.clientTotalRecords = this.clientListaTotal.length;
          this.clientListaPag = this.clientListaTotal.slice(0,10);
        }
      },
      error => {
        console.log(error);
      }
    );
  }

  clientPaginador(event: any) {
    this.clientfilterSearch = event.first;
    this.clientRows = event.rows;
    this.clientUpdatePaginated();
  }

  clientUpdatePaginated() {
    const filteredItems = this.clientListaTotal.filter((item:any) => 
      item.folio.toLowerCase().includes(this.clientBuscar.toLowerCase()) ||
      item.nombre.toLowerCase().includes(this.clientBuscar.toLowerCase()) ||
      item.pais.toLowerCase().includes(this.clientBuscar.toLowerCase()) ||
      item.rfc_generico.toLowerCase().includes(this.clientBuscar.toLowerCase()) ||
      item.rfc_prov.toLowerCase().includes(this.clientBuscar.toLowerCase()) ||
      item.tax_id_prov.toLowerCase().includes(this.clientBuscar.toLowerCase()));
    this.clientTotalRecords = filteredItems.length;
    this.clientListaPag = filteredItems.slice(this.clientfilterSearch, this.clientfilterSearch + this.clientRows);
  }

  verClienteInfo(token_cat_clientes:any){
    const client = this.clientListaPag.find((row:any) => row.token_cat_clientes == token_cat_clientes);
    client.data_detalle_vista = !client.data_detalle_vista ? true : false;
    client.data_detalle_vista == true ? this.informacionProveedor(token_cat_clientes) : null;
  }

  informacionProveedor(token_cat_clientes:any){
    const client = this.clientListaPag.find((row:any) => row.token_cat_clientes == token_cat_clientes);
    this._clientServ.getViewcliente(token_cat_clientes).subscribe(
      response => {
        if (response.status == 'success') {
          console.log(response);
          client.data_detalle = response.datosCliente;
        }
      },
      error => {
        console.log(error);
      }
    )
  }


  iniciaProcesoVentaClient(token_cat_clientes:any){
    
  }

}
