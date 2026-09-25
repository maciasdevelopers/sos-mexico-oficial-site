import { Component, Input } from '@angular/core';
import { ComprasServService } from '../../../../../servicios/ssic/compras-serv.service';
import { TranslateService } from '@ngx-translate/core';
import { ComunicacionInternaService } from '../../../../../servicios/comunicacion-interna.service';
import { ValidatorServService } from '../../../../../servicios/validator-serv.service';
import { MonedasService } from '../../../../../servicios/monedas.service';
import { MessageService } from 'primeng/api';
import numeral from 'numeral';

@Component({
  selector: 'contabilidad_reclasificacion_compras_desglose',
  standalone: false,
  templateUrl: './reclasificacion-desglose.html',
  styleUrls: [
    '../../../../../styles/listas_ps.css',
    '../../../../../styles/datatable.css',
    '../../../../../styles/dropdown.css',
    '../../../../../styles/tabs.css',
    '../../../../../styles/input_group.css',
    '../../../../../styles/file_input.css',
    '../../../../../styles/buttons.css',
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
    '../../../../../styles/div_explain.css',
    '../../../../../styles/explain.css',
    '../../../../../styles/switches.css',
    '../../../../../styles/totales.css',
    '../../egresos.css',
    './reclasificacion-desglose.css'
  ],
})
export class ReclasificacionDesglose {
  public compra_seguimiento_token:string = "";
  compras_desglose:any = [];
  dataBuscarConceptoINTERNO:any = [];
  dataConceptosINTERNO:any = [];
  dataCFDI_conceptos:any = [];

  seccion_concepto_prod_and_serv:string = "";
  seccion_concepto_activos:string = "";
  concepto_cfdiSeleccionadoRetenciones: string = "";
  concepto_cfdiSeleccionadoTraslados: string = "";

  public compra_moneda_code_registrada: string = "";
  public compra_subtotal: string = '0.00';
  public compra_descuento: string = '0.00';
  public compra_retenciones: string = '0.00';
  public compra_traslados: string = '0.00';
  public compra_total: string = '0.00';
  public dataCFDI_comprobante_MoneDecimales: number = 2;

  constructor(
    public _comprServ: ComprasServService,
    private translate: TranslateService,
    private relInterna: ComunicacionInternaService,
    public validator: ValidatorServService,
    private _monedasServ: MonedasService,
    private primeAlerts: MessageService) {
  }

  @Input() set compra_seguimiento_reclasificar(value: string) {
    if (value) {
      this.compra_seguimiento_token = value;
      this.verDesgloseCompletoCompra();
    }
  }

  ngOnInit(): void {
    //this.recargaEstablecimientos();
    //this.getRespuestaDesgloseCompra();
    this.dataBuscarConceptoINTERNO = ['Descripcion','articulo_homologado_folio','articulo_homologado_nombre','Unidad','ClaveProdServ','ValorUnitario','Cantidad',
      'Descuento','Importe','TotalRetenciones','TotalTraslados','Subtotal'];
  }

  verDesgloseCompletoCompra() {
    this.dataConceptosINTERNO = [];
    this.dataCFDI_conceptos = [];
    this._comprServ.verDesgloseCompletoCompra(this.compra_seguimiento_token).subscribe(
      response => {
        if (response.status == 'success') {
          console.log(response);
          this.compras_desglose = response.compra_info;
          response.compra_info.forEach((row: any) => {
            this.compra_moneda_code_registrada = row.compras_moneda_code;
            var totales_subtotal = 0;
            var totales_descuento = 0;
            var totales_retenciones = 0;
            var totales_traslados = 0;
            var totales_total = 0;
            this.dataConceptosINTERNO = row.dataConceptosINTERNO;
            this.dataConceptosINTERNO.forEach((int:any) => {
              let limpios_Importe = int.Importe.replace(/[$,]/g, '');
              let limpios_Descuento = int.Descuento.replace(/[$,]/g, '');
              let limpios_TotalRetenciones = int.TotalRetenciones.replace(/[$,]/g, '');
              let limpios_TotalTraslados = int.TotalTraslados.replace(/[$,]/g, '');
              let limpios_Subtotal = int.Subtotal.replace(/[$,]/g, '');

              totales_subtotal += parseFloat(limpios_Importe);
              totales_descuento += parseFloat(limpios_Descuento);
              totales_retenciones += parseFloat(limpios_TotalRetenciones);
              totales_traslados += parseFloat(limpios_TotalTraslados);
              totales_total += parseFloat(limpios_Subtotal);
            });
            this.compra_subtotal = numeral(totales_subtotal).format('2.' + '0'.repeat(this.dataCFDI_comprobante_MoneDecimales));
            this.compra_descuento = numeral(totales_descuento).format('0.' + '0'.repeat(this.dataCFDI_comprobante_MoneDecimales));
            this.compra_retenciones = numeral(totales_retenciones).format('0.' + '0'.repeat(this.dataCFDI_comprobante_MoneDecimales));
            this.compra_traslados = numeral(totales_traslados).format('0.' + '0'.repeat(this.dataCFDI_comprobante_MoneDecimales));
            this.compra_total = numeral(totales_total).format('0.' + '0'.repeat(this.dataCFDI_comprobante_MoneDecimales));

            this.dataCFDI_conceptos = row.dataCFDI_conceptos;
          });
        }
        if (response.status == 'error') {
          this.primeAlerts.add({ severity: 'error', summary: 'SOS-México informa: ', detail: this.translate.instant(response.message) });
        }
      },
      error => {
        console.log(error);
      }
    )
  }

  verConceptoListaProductosYServicios(row: any) {
    //this.limpiaSecciones();
    this.seccion_concepto_prod_and_serv = this.seccion_concepto_prod_and_serv === row ? null : row;
  }

  verConceptoListaUSOArt(row: any) {
    //this.limpiaSecciones();
    this.seccion_concepto_activos = this.seccion_concepto_activos === row ? null : row;
  }

  verCFDIRetenciones(row: any) {
    //this.limpiaSecciones();
    this.concepto_cfdiSeleccionadoRetenciones = this.concepto_cfdiSeleccionadoRetenciones === row ? null : row;
  }

  verCFDITraslados(row: any) {
    //this.limpiaSecciones();
    this.concepto_cfdiSeleccionadoTraslados = this.concepto_cfdiSeleccionadoTraslados === row ? null : row;
  }

  reclasificar_prorrateo(conceptList:any){

  }

  seleccionaCFDIConceptForProdYServ(num_lista:any,cfdi_num_lista:any,event:any) {
    const inside = this.dataConceptosINTERNO.find((row:any) => row.num_lista === num_lista);
    const cfd_conceptos = inside.conceptoCFDI_listas.find((row:any) => row.cfdi_num_lista === cfdi_num_lista);

    if (typeof inside !== 'undefined' && typeof cfd_conceptos !== 'undefined') {
      inside.Descripcion = event.checked ? cfd_conceptos.Descripcion : '';
      inside.conceptoCFDI_referido = event.checked ? cfd_conceptos : [];
      inside.conceptoCFDI_listas.forEach((cfd:any) => {
        cfd.bloqueado_for_desglose = cfd.cfdi_num_lista === cfdi_num_lista ? true : false;
        
        inside.Unidad_class = event.checked ? (inside.Unidad == cfd.Unidad ? "correcto" : "error") : "";
        //"Descripcion" => isset($vDet->concepto_cfdi) && !is_null($vDet->concepto_cfdi) ? $JwtAuth->desencriptar($vDet->concepto_cfdi) : "",
        inside.ClaveProdServ_class = event.checked ? (inside.ClaveProdServ == cfd.ClaveProdServ ? "correcto" : "error") : "";
        inside.ValorUnitario_class = event.checked ? (inside.ValorUnitario == cfd.ValorUnitario ? "correcto" : "error") : "";
        inside.Cantidad_class = event.checked ? (inside.Cantidad == cfd.Cantidad ? "correcto" : "error") : "";
        inside.Descuento_class = event.checked ? (inside.Descuento == cfd.Descuento ? "correcto" : "error") : "";
        inside.Importe_class = event.checked ? (inside.Importe == cfd.Importe ? "correcto" : "error") : "";
        inside.Retenciones_class = event.checked ? (inside.TotalRetenciones == cfd.TotalRetenciones ? "correcto" : "error") : "";
        inside.Traslados_class = event.checked ? (inside.TotalTraslados == cfd.TotalTraslados ? "correcto" : "error") : "";
        inside.Subtotal_class = event.checked ? (inside.Subtotal == cfd.Subtotal ? "correcto" : "error") : "";
      });
    }
  }
}
