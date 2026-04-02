import { ChangeDetectorRef, Component, OnDestroy, OnInit } from '@angular/core';
import { Usuarios } from '../../../../../modelos/Usuarios';
import { OrdenPagoService } from '../../../../../servicios/ssic/orden-pago.service';
import { NominaDispersionService } from '../../../../../servicios/ssic/nomina-dispersion-service';
import Swal from 'sweetalert2';
import { DescargaExcel } from '../../../../../servicios/descarga-excel';
import { TranslateService } from '@ngx-translate/core';
import { SentinelArkManager } from '../../../../../servicios/sentinel-ark-manager';
import { Subject } from 'rxjs';

@Component({
  selector: 'fnzs_dispersion_nominas_pagos',
  standalone: false,
  templateUrl: './dispersion-nominas-pagos.html',
  styleUrls: [
    '../../../../../styles/listas_ps.css',
    '../../../../../styles/datatable.css',
    '../../../../../styles/tabs.css',
    '../../../../../styles/input_group.css',
    '../../../../../styles/buttons.css',
    '../../../../../styles/modals.css',
    '../../../../../styles/cabecera.css',
    '../../../../../styles/clientes.css',
    '../../../../../styles/collapsible.css',
    '../../../../../styles/encabezados.css',
    '../../../../../styles/buscador.css',
    '../../../../../styles/radioButtons.css',
    '../../../../../styles/paginador.css',
    '../../../../../styles/breadcrumb.css',
    '../../../../../styles/dropdown.css',
    '../../../../../styles/canvas.css',
    '../../../../../styles/loading.css',
    '../../../../../styles/navegador.css',
    '../../../../../styles/listas_ps.css',
    '../../../../../styles/landing.css',
    '../../../../../styles/colores.css',
    '../../../../../styles/explain.css',
    '../../../../../styles/switches.css',
    '../../finanzas.css',
    './dispersion-nominas-pagos.css',
  ]
})
export class DispersionNominasPagos implements OnInit, OnDestroy {
  public usuario: Usuarios;
  public identidad: any;

  //pagos realizados
  vista_pagos_done: string = "por_folio";
  search_pagos_done: any = [];
  list_pagos_done_general: any = [];
  expandedRowsPagosDone: { [s: string]: boolean } = {};
  pago_desglose_info: any = [];
  public pago_desglose_ver: boolean = false;

  private destruir$ = new Subject<void>();

  constructor(
    private ordenDisper: NominaDispersionService,
    private ordenPago: OrdenPagoService,
    private translate: TranslateService,
    private sentinela: SentinelArkManager,
    private servXlsx: DescargaExcel,
    private cd: ChangeDetectorRef
  ) {
    translate.setDefaultLang('en');
    this.usuario = new Usuarios(1, "", "", "", "", "", "", "", 1, 1, "", "", "", "");
    this.identidad = this.sentinela.getIdentifUsuario();
  }

  ngOnInit(): void {
    this.lista_nomina_pagos_realizados();
    this.search_pagos_done = ['token_pagos', 'folio_pagos', 'fecha_contabilizacion', 'pago_cancelado', 'pago_folio_cancelacion', 'pago_fecha_cancelacion', 'pago_fecha_contabilizacion_cancelacion', 'monto_pago',
      'monto_pago_format', 'monto_pago_resultant', 'observacionesPago', 'tipo_cambio', 'tipo_cambio_format', 'p_moneda', 'forma_pago_pago', 'forma_metodo_pago_cfdi', 'destino', 'tercero_token', 'tercero_folio', 'tercero_name',
      'tercero_comercial_name', 'financeadoa_token', 'financeadoa_folio', 'financeadoa_name', 'financeadoa_comercial_name', 'concepto', 'personal_pago_token', 'personal_pago_folio', 'personal_pago_name', 'pago_autorizado',
      'fecha_pago_auth', 'personal_autoriza_token', 'personal_autoriza_folio', 'personal_autoriza_name', 'ordenes_relacionadas_lista', 'orden_factura_relacionada_typo', 'orden_factura_relacionada_token',
      'orden_factura_relacionada_string', 'desglose_pagos_medio', 'medio_pago_vinculado', 'doc_anterior_folio', 'doc_anterior_fecha_contabilizacion'];
  }

  lista_nomina_pagos_realizados() {
    this.ordenDisper.lista_general_ordenes_pagosMes().subscribe(
      response => {
        if (response.status == 'success') {
          console.log(response);
          this.list_pagos_done_general = response.lista_pagos_general;
        }
      },
      error => {
        console.log(error);
      }
    );
  }

  pagos_realizados_desglose(token_pagos: any) {
    this.ordenPago.desgloseNominaPagoRealizado(token_pagos).subscribe(
      response => {
        if (response.status == 'success') {
          console.log(response);
          this.pago_desglose_ver = true;
          this.pago_desglose_info = response.pagos_realizados;
          this.pago_desglose_info.forEach((pay:any) => {
            pay.ordenes_relacionadas_lista = pay.ordenes_relacionadas_lista.map((lPay: any) => ({ ...lPay, autorizacion_pay_text: lPay.autorizacion_pay ? this.translate.instant('yes_auth') : this.translate.instant('not_auth') }));
          });
          //ordenes_relacionadas_lista  response.ordenes.map((lPay: any) => ({ ...lPay, autorizacion_pay_text: lPay.autorizacion_pay ? this.translate.instant('yes_auth') : this.translate.instant('not_auth') }));
        }
        if (response.status == 'error') {
          let translate_response = this.translate.instant(response.message);
          Swal.fire({
            position: 'top-end',
            icon: 'warning',
            title: translate_response,
            showConfirmButton: false,
            timer: 3000
          })
        }
      },
      error => { console.log(error); }
    );
  }

  ngOnDestroy() {
    this.destruir$.next();
    this.destruir$.complete();
  }
}
