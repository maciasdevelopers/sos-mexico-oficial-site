import { ChangeDetectorRef, Component, OnDestroy, OnInit } from '@angular/core';
import { Usuarios } from '../../../../../modelos/Usuarios';
import { OrdenPagoService } from '../../../../../servicios/modulo_ssic_finanzas/orden-pago.service';
import { NominaDispersionService } from '../../../../../servicios/modulo_ssic_finanzas/nomina-dispersion-service';
import Swal from 'sweetalert2';
import { DescargaExcel } from '../../../../../servicios/shared/ui/descarga-excel';
import { TranslateService } from '@ngx-translate/core';
import { SentinelArkManager } from '../../../../../servicios/shared/security/sentinel-ark-manager';
import { Subject, takeUntil } from 'rxjs';
import { ComunicacionInternaService } from '../../../../../servicios/shared/communications/comunicacion-interna.service';
import { ValidatorServService } from '../../../../../servicios/shared/forms/validator-serv.service';
import { ExcelColumnas } from '../../../../../interfaces/ExcelColumnas';
import { solicitudCancelacionModelo } from '../../../../../modelos/solicitudCancelacionModelo';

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
    '../../../../../styles/field_header.css',
    '../../../../../styles/switches.css',
    '../../finanzas.css',
    './dispersion-nominas-pagos.css',
  ]
})
export class DispersionNominasPagos implements OnInit, OnDestroy {
  //public usuario: Usuarios;
  public identidad: any;

  //pagos realizados
  vista_pagos_done: string = "por_folio";
  search_pagos_done: any = [];
  list_pagos_done_general: any = [];
  indicadorDisperNomOrdPagos:'hoy'|'esta_semana'|'este_mes'|'mes_anterior'|'otras_fechas'|'all_partidas' = 'hoy';
  rangoPeriodoPagosOrd: Date[] | undefined;
  pago_desglose_info: any = [];
  public pago_desglose_ver: boolean = false;

  public pago_dispersion_window_cancelacion:boolean = false;
  public viewNewCancelacionForm:boolean = false;
  public modelSoliCancelacion: solicitudCancelacionModelo;

  private destruir$ = new Subject<void>();

  constructor(
    private ordenDisper: NominaDispersionService,
    private ordenPago: OrdenPagoService,
    private translate: TranslateService,
    private sentinela: SentinelArkManager,
    private servXlsx: DescargaExcel,
    private validator: ValidatorServService,
    private relInterna: ComunicacionInternaService,
    private cd: ChangeDetectorRef
  ) {
    this.modelSoliCancelacion = new solicitudCancelacionModelo('','','','');
    //this.usuario = new Usuarios(1,"","","","","","","",1,1,"","","","");
    this.identidad = this.sentinela.getIdentifUsuario();
  }

  ngOnInit(): void {
    this.getRespuestaOrdSeccionModule();
    this.getRespuestaPagoRealizado();
    this.search_pagos_done = ['token_pagos', 'folio_pagos', 'fecha_contabilizacion', 'pago_cancelado', 'pago_folio_cancelacion', 'pago_fecha_cancelacion', 'pago_fecha_contabilizacion_cancelacion', 'monto_pago',
      'monto_pago_format', 'monto_pago_resultant', 'observacionesPago', 'tipo_cambio', 'tipo_cambio_format', 'p_moneda', 'forma_pago_pago', 'forma_metodo_pago_cfdi', 'destino', 'tercero_token', 'tercero_folio', 'tercero_name',
      'tercero_comercial_name', 'financeadoa_token', 'financeadoa_folio', 'financeadoa_name', 'financeadoa_comercial_name', 'concepto', 'personal_pago_token', 'personal_pago_folio', 'personal_pago_name', 'pago_autorizado',
      'fecha_pago_auth', 'personal_autoriza_token', 'personal_autoriza_folio', 'personal_autoriza_name', 'ordenes_relacionadas_lista', 'orden_factura_relacionada_typo', 'orden_factura_relacionada_token',
      'orden_factura_relacionada_string', 'desglose_pagos_medio', 'medio_pago_vinculado', 'doc_anterior_folio', 'doc_anterior_fecha_contabilizacion'];
  }

  getRespuestaOrdSeccionModule() {
    this.relInterna.mensajeOrdDisperSeccionModule$.pipe(takeUntil(this.destruir$)).subscribe(
      (mensaje: any) => {
        if (mensaje == "seccion_orden_disper_pagos_done") {
          //console.log(mensaje);
          if (this.list_pagos_done_general.length === 0) this.lista_nomina_pagos_realizados('hoy');
        }
      }
    );
  }

  getRespuestaPagoRealizado() {
    this.relInterna.mensajePagoRealizado$.pipe(takeUntil(this.destruir$)).subscribe(
      (mensaje: any) => {
        if (mensaje == "dispersion_nomina_realizada") {
          this.ver_nomina_pagos_realizados();
        }
      }
    );
  }

  ver_nomina_pagos_realizados(){
    this.lista_nomina_pagos_realizados(this.indicadorDisperNomOrdPagos);

  }

  lista_nomina_pagos_realizados(filtro: 'hoy'|'esta_semana'|'este_mes'|'mes_anterior'|'otras_fechas'|'all_partidas') {
    this.indicadorDisperNomOrdPagos = filtro;
    let periodo_inicio = '';
    let periodo_fin = '';
    
    if (filtro == 'otras_fechas') {
      var pag_dispersion_otras_fechas = document.getElementById("pag_dispersion_otras_fechas");
      if (this.rangoPeriodoPagosOrd && this.rangoPeriodoPagosOrd[1]) {
        const dateInicio = this.rangoPeriodoPagosOrd[0];
        const dateFin = this.rangoPeriodoPagosOrd[1];
        if (dateInicio && dateFin) {
          const validacionInicio = this.validator.filtroFecha(dateInicio.toISOString().split('T')[0]);
          const validacionFin = this.validator.filtroFecha(dateFin.toISOString().split('T')[0]);
          if (validacionInicio && validacionFin) {
            periodo_inicio = dateInicio.toISOString().split('T')[0];
            periodo_fin = dateFin.toISOString().split('T')[0];
            this.validator.correctoInputRow(pag_dispersion_otras_fechas);
          } else {
            this.validator.errorInputRow(pag_dispersion_otras_fechas);
          }
        } else {
          this.validator.errorInputRow(pag_dispersion_otras_fechas);
          return;
        }
      } else {
        this.validator.errorInputRow(pag_dispersion_otras_fechas);
      }
    }

    this.ordenDisper.lista_general_ordenes_pagos(filtro,periodo_inicio,periodo_fin).subscribe({
      next: (response) => this.procesarRespuestaPagos(response),
      error: (err) => this.manejarErrorPagos(err)
    });
  }

  private procesarRespuestaPagos(response: any) {
    if (response.status === 'success') {
      this.list_pagos_done_general = response.lista_pagos_general;
      this.cd.detectChanges(); // Forzamos detección de cambios si es necesario
    } else {
      this.list_pagos_done_general = []; // O manejar mensaje de "sin datos"
    }
  }

  private manejarErrorPagos(error: any) {
    console.error('Error al obtener la información solicitada:', error);
    this.list_pagos_done_general = [];
  }
  
  descarga_excel_pagos() {
    const columnas: ExcelColumnas[] = [
      { label: "folio", field: "folio_pagos", rowspan: 2, align: "center" },
      { label: this.translate.instant("fecha_cont"), field: "fecha_contabilizacion", rowspan: 2, align: "center" },

      {
        label: this.translate.instant("doc_ant"), colspan: 2, align: "center", children: [
          { label: "folio", field: "doc_anterior_folio", align: "center" },
          { label: this.translate.instant("fecha_cont"), field: "doc_anterior_fecha_contabilizacion", align: "center" },
        ]
      },

      {
        label: "status", colspan: 3, align: "center", children: [
          { label: "status", field: "pago_cancelado_translate", align: "center", translate: true },
          { label: "folio", field: "pago_folio_cancelacion", align: "center" },
          { label: this.translate.instant("fecha_cont"), field: "pago_fecha_contabilizacion_cancelacion", align: "center" },
        ]
      },

      {
        label: this.translate.instant("ter_cero"), colspan: 3, align: "center", children: [
          { label: "folio", field: "tercero_folio", align: "left" },
          { label: this.translate.instant("name"), field: "tercero_name", align: "left" },
          { label: this.translate.instant("comercial_name"), field: "tercero_comercial_name", align: "left" },
        ]
      },

      {
        label: "financeado a", colspan: 3, align: "center", children: [
          { label: "folio", field: "financeadoa_folio", align: "left" },
          { label: this.translate.instant("name"), field: "financeadoa_name", align: "left" },
          { label: this.translate.instant("comercial_name"), field: "financeadoa_comercial_name", align: "left" },
        ]
      },

      { label: this.translate.instant("f_pago"), field: "medio_pago_vinculado", rowspan: 2, align: "left" },
      { label: this.translate.instant("f_m_pago_cfdi"), field: "forma_metodo_pago_cfdi", rowspan: 2, align: "center" },
      { label: "medio de pago por anticipos", field: "forma_metodo_pago_anticipos", rowspan: 2, align: "center" },
      { label: this.translate.instant("observ"), field: "observacionesPago", rowspan: 2, align: "right" },
      { label: this.translate.instant("currency"), field: "p_moneda", rowspan: 2, align: "right" },
      { label: this.translate.instant("total_import"), field: "monto_pago_format", rowspan: 2, align: "right" },
      { label: this.translate.instant("mon_tipo_cambio"), field: "tipo_cambio_format", rowspan: 2, align: "right" },
      { label: this.translate.instant("total_import_resultant"), field: "monto_pago_resultant", rowspan: 2, align: "right" },
    ];
    this.servXlsx.descarga_xlsx_documento(this.list_pagos_done_general, columnas, 'pagos realizados', 'pagos_realizados_lista_dispersion.xlsx');
  }

  pagos_realizados_desglose(token_pagos: any) {
    this.ordenPago.desgloseNominaPagoRealizado(token_pagos).subscribe(
      response => {
        if (response.status == 'success') {
          //console.log(response);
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

  pago_realizado_openform_cancelacion(payDone: any) {
    this.pago_dispersion_window_cancelacion = true;
    this.viewNewCancelacionForm = true;
    this.modelSoliCancelacion = new solicitudCancelacionModelo('','','','');
    this.modelSoliCancelacion.documento_vinculado_token = payDone.token_pagos;
    this.modelSoliCancelacion.documento_vinculado_folio = payDone.folio_pagos;
  }

  cancel_fecha_contabilizacion(event:any): void {
    const validacion = event.value != "" && this.validator.filtroFecha(event.value); 
    this.modelSoliCancelacion.soli_fecha_contabilizacion = validacion ? event.value : '';
    validacion ? this.validator.correctoInputRow(event) : this.validator.errorInputRow(event);
    //console.log(this.modelSoliCancelacion.soli_fecha_contabilizacion);
  }

  keyupObservacionCancelacion(event:any){
    const validacion = event.value != "" && this.validator.filtroAlfaNumerico(event.value) && event.value.length >= 4;
    this.modelSoliCancelacion.soli_observaciones = validacion ? event.value : "";
    validacion ? this.validator.correctoInputRow(event) : this.validator.errorInputRow(event);
  }

  get validaRegistroCancelDisperPago():Boolean{
    const OKFechaCont = this.modelSoliCancelacion.soli_fecha_contabilizacion != "" && this.validator.filtroFecha(this.modelSoliCancelacion.soli_fecha_contabilizacion);
    const OKObservaciones = this.modelSoliCancelacion.soli_observaciones != '' && this.validator.filtroAlfaNumerico(this.modelSoliCancelacion.soli_observaciones);

    return this.modelSoliCancelacion.documento_vinculado_token != '' && OKFechaCont && OKObservaciones;
  }
  
    pagos_realizados_solicitar_cancelacion(form: { reset: () => void; }):void{
      Swal.fire({
        title: this.translate.instant("swal_attenc"),
        text: this.translate.instant("swal_insert"),
        icon: 'warning',
        confirmButtonColor: '#388E3C',
        confirmButtonText: this.translate.instant("swal_yes_insert"),
        showCancelButton: true,
        cancelButtonColor: '#D32F2F',
        cancelButtonText: this.translate.instant("swal_cancel"),
      }).then((result) => {
        if (result.isConfirmed) {
          this.viewNewCancelacionForm = false;
          this.ordenDisper.pagoRealizadoSolicitarCancelacion(
            this.modelSoliCancelacion.documento_vinculado_token,
            this.modelSoliCancelacion.soli_fecha_contabilizacion,
            this.modelSoliCancelacion.soli_observaciones
          ).subscribe(
            response => {
              let translate_response = this.translate.instant(response.message);
              if (response.status == 'success') {
                Swal.fire({
                  position:'center',
                  icon: 'success',
                  title: translate_response,
                  showConfirmButton:false,
                  timer: 3000
                });
                form.reset();
                this.pago_dispersion_window_cancelacion = false;
                this.modelSoliCancelacion = new solicitudCancelacionModelo('','','','');
                this.ver_nomina_pagos_realizados();
                this.relInterna.mensajeFNZSSoliCancelacion("seccion_fnzs_soli_cancelacion");
              }
              if (response.status == 'error') {
                this.pago_desglose_ver = false;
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
      });
    }

  ngOnDestroy() {
    this.destruir$.next();
    this.destruir$.complete();
  }
}
