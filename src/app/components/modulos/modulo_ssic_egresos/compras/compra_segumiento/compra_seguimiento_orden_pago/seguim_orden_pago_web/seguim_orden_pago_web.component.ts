import { ChangeDetectorRef, Component, Input, OnChanges, OnDestroy, OnInit, SimpleChanges } from '@angular/core';
import { TranslateService } from '@ngx-translate/core';
import { Subject } from 'rxjs';
import { ValidatorServService } from '../../../../../../../servicios/validator-serv.service';
import { ComprasServService } from '../../../../../../../servicios/ssic/compras-serv.service';
import { ComunicacionInternaService } from '../../../../../../../servicios/comunicacion-interna.service';
import { FormBuilder } from '@angular/forms';
import { ActivatedRoute } from '@angular/router';

@Component({
  selector: 'seguim_orden_pago_web_compra',
  standalone: false,
  
  templateUrl: './seguim_orden_pago_web.component.html',
  styleUrls: [
    '../../../../../../../styles/listas_ps.css',
    '../../../../../../../styles/datatable.css',
    '../../../../../../../styles/dropdown.css',
    '../../../../../../../styles/tabs.css',
    '../../../../../../../styles/input_group.css',
    '../../../../../../../styles/file_input.css',
    '../../../../../../../styles/buttons.css',
    '../../../../../../../styles/modals.css',
    '../../../../../../../styles/cabecera.css',
    '../../../../../../../styles/cards.css',
    '../../../../../../../styles/clientes.css',
    '../../../../../../../styles/collapsible.css',
    '../../../../../../../styles/row.css',
    '../../../../../../../styles/encabezados.css',
    '../../../../../../../styles/buscador.css',
    '../../../../../../../styles/radioButtons.css',
    '../../../../../../../styles/paginador.css',
    '../../../../../../../styles/landing.css',
    '../../../../../../../styles/colores.css',
    '../../../../../../../styles/field_header.css',
    '../../../../../../../styles/switches.css',
    '../../../../egresos.css',
    './seguim_orden_pago_web.component.css'
  ],
})
export class SeguimientoWebOrdenPagoCompraComponent implements OnInit, OnChanges, OnDestroy{
  searchPagoGeneral: any = [];
  search_pagos_done: any = [];
  compra_efectivo_seguimiento_pagos: any = [];
  compra_efectivo_pagos_historial: any = [];

  compra_token:string | null = null;
  orden_de_pago_token:string | null = null;

  private destruir$ = new Subject<void>();

  constructor(
    private route: ActivatedRoute,
    private validator:ValidatorServService,
    private _comprServ: ComprasServService,
    private translate:TranslateService,
    private relInterna:ComunicacionInternaService,
    private cd: ChangeDetectorRef, 
    private fb: FormBuilder
  ) {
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

    this.route.queryParams.subscribe(params => {
      //this.compra_token = params['compra'];
      //this.orden_de_pago_token = params['orden_pago'];
      //console.log(params['compra']+" "+params['orden_pago']);
      this._comprServ.seguimientoOrdenPagoCompra(params['compra'],params['orden_pago']).subscribe(
        response => {
          //console.log(response.status);
          if (response.status == 'success') {
            this.compra_efectivo_seguimiento_pagos = response.seguimiento_orden_pago.map((lPay: any) => ({ ...lPay, autorizacion_pay_text: lPay.autorizacion_pay ? this.translate.instant('yes_auth') : this.translate.instant('not_auth') }));
            this.compra_efectivo_pagos_historial = response.pagos_realizados;
            //console.log(this.compra_efectivo_seguimiento_pagos);
          }
        },
        error => {
          //console.log(error);
        }
      );
    });
  }

  ngOnChanges(changes: SimpleChanges): void {
    this.route.queryParams.subscribe(params => {
      this.compra_token = params['compra'];
      this.orden_de_pago_token = params['orden_pago'];
    });

    if (this.compra_token && this.orden_de_pago_token) {
      //console.log(this.compra_token+" "+this.orden_de_pago_token);
      this.ver_orden_pago(this.compra_token,this.orden_de_pago_token);
    }
  }
  
  ver_orden_pago(token_compras:any,token_orden_pago:any){
    this._comprServ.seguimientoOrdenPagoCompra(token_compras,token_orden_pago).subscribe(
      response => {
        //console.log(response.status);
        if (response.status == 'success') {
          this.compra_efectivo_seguimiento_pagos = response.seguimiento_orden_pago.map((lPay: any) => ({ ...lPay, autorizacion_pay_text: lPay.autorizacion_pay ? this.translate.instant('yes_auth') : this.translate.instant('not_auth') }));
          this.compra_efectivo_pagos_historial = response.pagos_realizados;
          //console.log(this.compra_efectivo_seguimiento_pagos);
        }
      },
      error => {
        //console.log(error);
      }
    );
  }

  ngOnDestroy(): void {
    this.destruir$.next();
    this.destruir$.complete();
  }
}
