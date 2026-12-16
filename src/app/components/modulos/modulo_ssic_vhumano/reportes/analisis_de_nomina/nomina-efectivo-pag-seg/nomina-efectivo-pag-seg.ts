import { Component, Input, OnInit } from '@angular/core';
import { TranslateService } from '@ngx-translate/core';
import { NominaService } from '../../../../../../servicios/modulo_ssic_vhumano/nomina-service';

@Component({
  selector: 'vhum_nomina_efectivo_seguim_pago',
  standalone: false,
  templateUrl: './nomina-efectivo-pag-seg.html',
  styleUrls: [
    '../../../../../../styles/listas_ps.css',
    '../../../../../../styles/datatable.css',
    '../../../../../../styles/tabs.css',
    '../../../../../../styles/input_group.css',
    '../../../../../../styles/buttons.css',
    '../../../../../../styles/modals.css',
    '../../../../../../styles/cabecera.css',
    '../../../../../../styles/clientes.css',
    '../../../../../../styles/collapsible.css',
    '../../../../../../styles/encabezados.css',
    '../../../../../../styles/buscador.css',
    '../../../../../../styles/radioButtons.css',
    '../../../../../../styles/paginador.css',
    '../../../../../../styles/breadcrumb.css',
    '../../../../../../styles/dropdown.css',
    '../../../../../../styles/canvas.css',
    '../../../../../../styles/loading.css',
    '../../../../../../styles/navegador.css',
    '../../../../../../styles/listas_ps.css',
    '../../../../../../styles/landing.css',
    '../../../../../../styles/colores.css',
    '../../../../../../styles/field_header.css',
    '../../../../../../styles/switches.css',
    '../../../../../../styles/cards.css',
    '../../../vhumano.css',
    './nomina-efectivo-pag-seg.css'
  ],
})
export class NominaEfectivoPagSeg implements OnInit{
  public dataReporteNomina:any = [];
  searchPagoGeneral: any = [];
  search_pagos_done: any = [];
  nomina_efectivo_seguimiento_pagos: any = [];
  nomina_efectivo_pagos_historial: any = [];

  constructor(
    private translate: TranslateService,
    private nominaServ: NominaService,
  ) {
    //,'0.00'
  }

  ngOnInit(): void {
    this.searchPagoGeneral = ['folio_ordenPago', 'fecha_contabilizacion_orden_pago', 'factura_relacionada_string', 'orden_bloqueada', 'fecha_contabilizacion_doc_anterior', 'orden_emisor_personal_folio', 'orden_emisor_personal_nombre',
      'orden_emisor_personal_nombre_comercial', 'orden_emisor_emp', 'autorizacion_pay_text', 'fecha_autorizacion_pay', 'pago_anticipado', 'status_pago', 'status_pago_date', 'pago_realizado_folio', 'pago_realizado_fecha_contabilizacion',
      'pago_realizado_proveedor_name', 'pago_realizado_acreedor_name', 'pago_realizado_forma_pago_vinculada', 'pago_realizado_forma_metodo_pago_cfdi', 'pago_realizado_monto', 'pago_realizado_tipo_cambio', 'pago_realizado_observaciones',
      'importe_total_inicial', 'importe_autorizado_inicial_format', 'importe_autorizado_final', 'debe_format'];

    this.search_pagos_done = ['token_pagos', 'folio_pagos', 'fecha_contabilizacion', 'pago_cancelado', 'pago_folio_cancelacion', 'pago_fecha_cancelacion', 'pago_fecha_contabilizacion_cancelacion', 'monto_pago',
      'monto_pago_format', 'monto_pago_resultant', 'observacionesPago', 'tipo_cambio', 'tipo_cambio_format', 'p_moneda', 'forma_pago_pago', 'forma_metodo_pago_cfdi', 'destino', 'tercero_token', 'tercero_folio', 'tercero_name',
      'tercero_comercial_name', 'financeadoa_token', 'financeadoa_folio', 'financeadoa_name', 'financeadoa_comercial_name', 'concepto', 'personal_pago_token', 'personal_pago_folio', 'personal_pago_name', 'pago_autorizado',
      'fecha_pago_auth', 'personal_autoriza_token', 'personal_autoriza_folio', 'personal_autoriza_name', 'ordenes_relacionadas_lista', 'orden_factura_relacionada_typo', 'orden_factura_relacionada_token',
      'orden_factura_relacionada_string', 'desglose_pagos_medio', 'medio_pago_vinculado', 'doc_anterior_folio', 'doc_anterior_fecha_contabilizacion'];
  }

  @Input() set registroNominaEfectivo(value: string) {
    if (value) {
      this.dataReporteNomina = value;
      this.verNominaEfectivoSeguimientoOrdenPago(this.dataReporteNomina);
    }
  }

  verNominaEfectivoSeguimientoOrdenPago(nomina: any) {
    //token_nominas_periodos: any, nomina_efectivo_ord_pago_token: any
    this.nominaServ.nominaEfectivoSeguimientoOrdenPago(nomina.token_nominas_periodos, nomina.nomina_efectivo_ord_pago_token).subscribe(
      response => {
        //console.log(response.status);
        if (response.status == 'success') {
          this.nomina_efectivo_seguimiento_pagos = response.seguimiento_orden_pago.map((lPay: any) => ({ ...lPay, autorizacion_pay_text: lPay.autorizacion_pay ? this.translate.instant('yes_auth') : this.translate.instant('not_auth') }));
          this.nomina_efectivo_pagos_historial = response.pagos_realizados;
          //console.log(this.nomina_efectivo_seguimiento_pagos);
        }
      },
      error => {
        console.log(error);
      }
    )
  }
}
