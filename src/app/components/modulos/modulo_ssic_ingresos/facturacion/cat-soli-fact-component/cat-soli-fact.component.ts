import { Component, OnInit } from '@angular/core';
import { CFDIService } from '../../../../../servicios/shared/integraciones/xml/cfdi.service';
import {
  FacturacionSatConfiguracion,
  FacturacionSatRegistro,
  FacturacionSatService
} from '../../../../../servicios/modulo_ssic_ingresos/facturacion-sat.service';

@Component({
  selector: 'app-cat-soli-fact',
  templateUrl: './cat-soli-fact.component.html',
  standalone:false,
  styleUrls: [
    '../../../../../styles/listas_ps.css',
    '../../../../../styles/datatable.css',
    '../../../../../styles/input_group.css',
    '../../../../../styles/buttons.css',
    '../../../../../styles/modals.css',
    '../../../../../styles/clientes.css',
    '../../../../../styles/collapsible.css',
    '../../../../../styles/row.css',
    '../../../../../styles/encabezados.css',
    '../../../../../styles/div_busqueda.css',
    '../../../../../styles/radioButtons.css',
    '../../../../../styles/paginador.css',
    '../../ingresos.css',
    './cat-soli-fact.component.css'
  ]
})
export class CatSoliFactComponent implements OnInit {
  listSoliFact:any = [];
  facturasSat: FacturacionSatRegistro[] = [];
  configuracionSat: FacturacionSatConfiguracion | null = null;
  errorFacturasSat = '';
  errorSolicitudes = '';

  searchCFDI:any;
  arrayProyectos:any = [];
  pageCFDI:number = 1;

  constructor(
    private cfdiServ:CFDIService,
    private facturacionSat: FacturacionSatService
  ) {

  }

  ngOnInit(): void {
    this.listaXmlSoliDone();
    this.cargarFacturasSat();
    this.cargarConfiguracionSat();
  }

  listaXmlSoliDone(){
    this.cfdiServ.list_soli_facturacion().subscribe(
      response => {
        if (response.status == 'success') {
          //console.log(response);
          this.listSoliFact = response.listSoliCFDI;
        }
      },
      error => {
        this.errorSolicitudes = error?.error?.message ?? 'No se pudieron cargar las solicitudes de facturación.';
      }
    );
  }

  cargarConfiguracionSat(): void {
    this.facturacionSat.configuracion().subscribe({
      next: response => {
        this.configuracionSat = response.configuracion;
      },
      error: error => {
        this.configuracionSat = null;
        this.errorFacturasSat = error?.error?.message ?? 'No se pudo consultar la configuración del proveedor.';
      }
    });
  }

  cargarFacturasSat(): void {
    this.facturacionSat.lista().subscribe({
      next: response => {
        this.facturasSat = response.facturas;
      },
      error: error => {
        this.errorFacturasSat = error?.error?.message ?? 'No se pudieron cargar las facturas timbradas.';
      }
    });
  }

  descargarXml(factura: FacturacionSatRegistro): void {
    this.facturacionSat.descargarXml(factura.token_factura).subscribe({
      next: archivo => {
        const url = URL.createObjectURL(archivo);
        const enlace = document.createElement('a');
        enlace.href = url;
        enlace.download = `CFDI-${factura.uuid_sat}.xml`;
        enlace.click();
        URL.revokeObjectURL(url);
      },
      error: error => {
        this.errorFacturasSat = error?.error?.message ?? 'No se pudo descargar el XML timbrado.';
      }
    });
  }

}
