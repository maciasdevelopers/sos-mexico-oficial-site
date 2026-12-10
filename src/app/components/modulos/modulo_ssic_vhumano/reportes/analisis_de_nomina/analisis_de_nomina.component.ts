import { ChangeDetectorRef, Component, OnDestroy, OnInit } from '@angular/core';
import { ConfirmationService, MessageService } from 'primeng/api';
import { TranslateService } from '@ngx-translate/core';
import { ValidatorServService } from '../../../../../servicios/validator-serv.service';
import { ComunicacionInternaService } from '../../../../../servicios/comunicacion-interna.service';
import { NominaService } from '../../../../../servicios/ssic/nomina-service';
import { SentinelArkManager } from '../../../../../servicios/sentinel-ark-manager';
import { nodeFromXmlElement } from '@nodecfdi/cfdi-core';
import { CFDIService } from '../../../../../servicios/xml/cfdi.service';
import { MonedasService } from '../../../../../servicios/monedas.service';
import Swal from 'sweetalert2';
import { nominaTotalesModelo } from '../../../../../modelos/nominas/nominaTotalesModelo';
import { DescargaExcel } from '../../../../../servicios/descarga-excel';
import { SessionContextService } from '../../../../../servicios/session-context';
import { Subject, takeUntil } from 'rxjs';
import { solicitudCancelacionModelo } from '../../../../../modelos/solicitudCancelacionModelo';
import { VhumanoCancelacionesService } from '../../../../../servicios/ssic/vhumano-cancelaciones-service';

@Component({
  selector: 'vhumano_reportes_nomina_analisis',
  templateUrl: './analisis_de_nomina.component.html',
  standalone: false,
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
    '../../../../../styles/cards.css',
    '../../vhumano.css',
    './analisis_de_nomina.component.css'
  ],
  providers: [ConfirmationService]
})
export class VHReportesNominaAnalisisComponent implements OnInit, OnDestroy {
  public identidad: any;

  loading = false;
  private destruir$ = new Subject<void>();
  list_nomina_reportes: any = [];
  dataReporteNomina:any = [];
  indicadorReportesNomina:'hoy'|'esta_semana'|'este_mes'|'mes_anterior'|'otras_fechas'|'all_partidas' = 'hoy';
  rangoReportesNomina: Date[] | undefined;
  
  public nomina_detalle_folio: string = "";
  public ver_nomina_datos_generales: boolean = false;
  public ver_nomina_seguimiento_pagos: boolean = false;
  public ver_nomina_especie_seguimiento_pagos: boolean = false;
  public ver_nomina_desglose: boolean = false;

  catalogo_monedas_api: any = [];
  list_nomina_reportes_eliminados: any = [];

  //Factura CFDI (XML)

  //public resultXml: string = '';
  //correcto
  //cfdi:Comprobante
  //dataCFDI_comprobante:any = [];
  //dataCFDIRelacionados:any = [];
  //cfdi:Comprobante//cfdi:Emisor
  //public dataCFDI_emisor_Rfc: string = '';
  //dataCFDIEmisor:any = [];
  //cfdi:Comprobante//cfdi:Receptor
  //public dataCFDI_receptor_Rfc: string = '';
  //dataCFDIReceptor:any = [];
  //cfdi:Comprobante//cfdi:Conceptos
  //dataCFDI_conceptos:any = [];
  //cfdi:Comprobante//cfdi:nomina
  //dataCFDI_nomina:any = [];
  //cfdi:Comprobante//cfdi:Complemento
  //dataCFDIComplemento:any = [];

  //public dataCFDI_complemento_UUID: string = '';
  //public dataCFDI_complemento_SelloCFD: string = '';

  public nomina_window_cancelacion:boolean = false;
  public viewNewCancelacionForm:boolean = false;
  public modelSoliCancelacion: solicitudCancelacionModelo;
  
  constructor(
    private translate: TranslateService,
    private validator: ValidatorServService,
    private primeAlerts: MessageService,
    private relInterna: ComunicacionInternaService,
    private nominaServ: NominaService,
    private sentinela: SentinelArkManager,
    private cfdiServ: CFDIService,
    private vhumCancelServ: VhumanoCancelacionesService,
    private sessionContext: SessionContextService,
    private _monedasServ: MonedasService,
    private cd: ChangeDetectorRef,
    private servXlsx: DescargaExcel
  ) {
    this.modelSoliCancelacion = new solicitudCancelacionModelo('','','','');
    this.identidad = this.sentinela.getIdentifUsuario();
    //,'0.00'
  }

  ngOnInit(): void {
    this.getRespuestaNominaRegistro();
    this.ver_reportes_de_nomina('hoy');
    this.listando_reportes_deleted_de_nomina();
    this.monedasCatalogoApi();
  }

  monedasCatalogoApi() {
    this._monedasServ.getApiMonedasCatalogo().subscribe(
      response => {
        if (response.status == 'success') {
          this.catalogo_monedas_api = response.monedas;
          //console.log(this.catalogo_monedas_api);
        }
      }
    )
  }

  descargarPlantillaNomina() {
    this.servXlsx.descargar_plantilla_nomina();
  }

  descarga_excel_nomina_reportes() {

  }

  getRespuestaNominaRegistro() {
    this.relInterna.mensajeVHNominaRegistro$.subscribe(
      (mensaje: any) => {
        if (mensaje == "nomina_registrada") {
          this.ver_reportes_de_nomina('hoy');
        }
      }
    );
  }

  declararNominaModificada() {
    this.ver_nomina_datos_generales = false;
    this.dataReporteNomina = [];
    this.nomina_detalle_folio = "";
    this.listando_reportes_de_nomina();
  }

  listando_reportes_de_nomina() {
    this.ver_reportes_de_nomina(this.indicadorReportesNomina);
  }

  ver_reportes_de_nomina(filtro: 'hoy'|'esta_semana'|'este_mes'|'mes_anterior'|'otras_fechas'|'all_partidas') {
    this.indicadorReportesNomina = filtro;
    let periodo_inicio = '';
    let periodo_fin = '';
    this.loading = true;
    
    if (filtro == 'otras_fechas') {
      var nomina_otras_fechas = document.getElementById("nomina_otras_fechas");
      if (this.rangoReportesNomina && this.rangoReportesNomina.length === 2) {
        const dateInicio = this.rangoReportesNomina[0];
        const dateFin = this.rangoReportesNomina[1];
        if (dateInicio && dateFin) {
          const validacionInicio = this.validator.filtroFecha(dateInicio.toISOString().split('T')[0]);
          const validacionFin = this.validator.filtroFecha(dateFin.toISOString().split('T')[0]);
          if (validacionInicio && validacionFin) {
            periodo_inicio = dateInicio.toISOString().split('T')[0];
            periodo_fin = dateFin.toISOString().split('T')[0];
            this.validator.correctoInputRow(nomina_otras_fechas);
          } else {
            this.validator.errorInputRow(nomina_otras_fechas);
            return;
          }
        } else {
          this.validator.errorInputRow(nomina_otras_fechas);
          return;
        }
      } else {
        this.validator.errorInputRow(nomina_otras_fechas);
        return;
      }
    }
     
    this.nominaServ.catalogo_reportes_nomina(filtro,periodo_inicio,periodo_fin).pipe(takeUntil(this.destruir$)).subscribe({
      next: (response) => {
        this.loading = false;
        if (response.status === 'success') {
          this.list_nomina_reportes = response.nominas;
          //console.log(this.list_nomina_reportes);
          this.cd.detectChanges(); // Forzamos detección de cambios si es necesario
        } else {
          this.list_nomina_reportes = []; // O manejar mensaje de "sin datos"
        }
      },
      error: (err) => {
        this.loading = false;
        console.error('Error al cargar compras:', err);
        this.list_nomina_reportes = [];
      }
    });
  }

  verNominaEditDatosGenerales(nomina: any) {
    this.ver_nomina_datos_generales = true;
    this.dataReporteNomina = [];
    this.nomina_detalle_folio = nomina.folio_interior;
    this.dataReporteNomina = nomina;
  }

  verNominaEfectivoSeguimientoOrdenPago(nomina: any) {
    this.dataReporteNomina = [];
    this.ver_nomina_seguimiento_pagos = true;
    this.nomina_detalle_folio = nomina.folio_interior;
    this.dataReporteNomina = nomina;
  }

  verNominaEspecieSeguimientoOrdenPago(nomina: any) {
    this.dataReporteNomina = [];
    this.ver_nomina_especie_seguimiento_pagos = true;
    this.nomina_detalle_folio = nomina.folio_interior;
    this.dataReporteNomina = nomina;
  }

  habilita_boton_activar_orden_pago(nom:any):Boolean {
    if (!nom || nom.nomina_cancel) {
      return false;
    }

    const ordenPagoMainVacia = (nom.nomina_reporte_efectivo_simple ?? 0) > 0 && !nom.nomina_efectivo_ord_pago_token;
    const ordenPagoEspecieVacia = (nom.nomina_reporte_especie_simple ?? 0) > 0 && !nom.nomina_especie_ord_pago_token;
    return ordenPagoMainVacia || ordenPagoEspecieVacia;
  }

  activar_orden_pago(token_nominas_periodos:string){
    Swal.fire({
      title: this.translate.instant("swal_attenc"),
      text: this.translate.instant("swal_update"),
      icon: 'warning',
      confirmButtonColor: '#388E3C',
      confirmButtonText: this.translate.instant("swal_yes_update"),
      showCancelButton: true,
      cancelButtonColor: '#D32F2F',
      cancelButtonText: this.translate.instant("swal_cancel"),
    }).then((result) => {
      if (result.isConfirmed) {
        this.nominaServ.activaOrdenPagoNomina(token_nominas_periodos).subscribe(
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
              this.listando_reportes_de_nomina();
            }
            if (response.status == 'error') {
              Swal.fire({
                position:'top-end',
                icon: 'warning',
                title: translate_response,
                showConfirmButton:false,
                timer: 3000
              })
            }
          },
          error => {
            //console.log(error);
          }
        )
      }
    })
  }

  verNominaDesglose(nomina: any) {
    this.dataReporteNomina = [];
    this.ver_nomina_desglose = true;
    this.nomina_detalle_folio = nomina.folio_interior;
    this.dataReporteNomina = nomina;
  }

  nomina_solicitar_cancelacion(nomina: any) {
    this.nomina_window_cancelacion = true;
    this.viewNewCancelacionForm = true;
    this.modelSoliCancelacion = new solicitudCancelacionModelo('','','','');
    this.modelSoliCancelacion.documento_vinculado_token = nomina.token_nominas_periodos;
    this.modelSoliCancelacion.documento_vinculado_folio = nomina.folio_interior;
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

  get validaRegistroCancelacionNomina():Boolean{
    const OKFechaCont = this.modelSoliCancelacion.soli_fecha_contabilizacion != "" && this.validator.filtroFecha(this.modelSoliCancelacion.soli_fecha_contabilizacion);
    const OKObservaciones = this.modelSoliCancelacion.soli_observaciones != '' && this.validator.filtroAlfaNumerico(this.modelSoliCancelacion.soli_observaciones);
    return this.modelSoliCancelacion.documento_vinculado_token != '' && OKFechaCont && OKObservaciones;
  }
  
  nomina_enviar_solicitud_cancelacion(form: { reset: () => void; }):void{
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
        this.vhumCancelServ.nominaSolicitarCancelacion(this.modelSoliCancelacion.documento_vinculado_token,this.modelSoliCancelacion.soli_fecha_contabilizacion,this.modelSoliCancelacion.soli_observaciones).subscribe(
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
              this.nomina_window_cancelacion = false;
              this.modelSoliCancelacion = new solicitudCancelacionModelo('','','','');
              this.listando_reportes_de_nomina();
              this.relInterna.mensajeFNZSSoliCancelacion("seccion_vhum_soli_cancelacion");
            }
            if (response.status == 'error') {
              Swal.fire({
                position: 'top-end',
                icon: 'warning',
                title: translate_response,
                showConfirmButton: false,
                timer: 3000
              })
            }
          },
          error => { //console.log(error); }
        );
      }
    });
  }

  deleteNomina(token_nominas_periodos: any) {
    Swal.fire({
      title: this.translate.instant("swal_attenc"),
      text: this.translate.instant("swal_delete"),
      icon: 'warning',
      confirmButtonColor: '#388E3C',
      confirmButtonText: this.translate.instant("swal_yes_delete"),
      showCancelButton: true,
      cancelButtonColor: '#D32F2F',
      cancelButtonText: this.translate.instant("swal_cancel"),
    }).then((result) => {
      if (result.isConfirmed) {
        this.nominaServ.valorHumanoNominaEliminar(token_nominas_periodos).subscribe(
          response => {
            let translate_response = this.translate.instant(response.message);
            if (response.status == 'success') {
              Swal.fire({
                position: 'center',
                icon: 'success',
                title: translate_response,
                showConfirmButton: false,
                timer: 3000
              })
              this.listando_reportes_de_nomina();
              this.listando_reportes_deleted_de_nomina();
            }
            if (response.status == 'error') {
              Swal.fire({
                position: 'top-end',
                icon: 'warning',
                title: translate_response,
                showConfirmButton: false,
                timer: 3000
              })
            }
          },
          error => {
            //console.log(error);
          }
        );
      }
    });
  }

  verReportesEliminados() {
  }

  listando_reportes_eliminados_de_nomina() {
  }

  listando_reportes_deleted_de_nomina() {
    this.nominaServ.catalogo_reportes_eliminados_nomina().subscribe(
      response => {
        //console.log(response.status);
        if (response.status == 'success') {
          this.list_nomina_reportes_eliminados = response.nominas;
          //console.log(this.list_nomina_reportes_eliminados);
        }
      },
      error => {
        //console.log(error);
      }
    )
  }

  restauraNomina(token_nominas_periodos: any) {
    Swal.fire({
      title: this.translate.instant("swal_attenc"),
      text: this.translate.instant("swal_restore"),
      icon: 'question',
      confirmButtonColor: '#388E3C',
      confirmButtonText: this.translate.instant("swal_yes_restore"),
      showCancelButton: true,
      cancelButtonColor: '#D32F2F',
      cancelButtonText: this.translate.instant("swal_cancel"),
    }).then((result) => {
      if (result.isConfirmed) {
        this.nominaServ.valorHumanoNominaRestaurar(token_nominas_periodos).subscribe(
          response => {
            let translate_response = this.translate.instant(response.message);
            if (response.status == 'success') {
              Swal.fire({
                position: 'center',
                icon: 'success',
                title: translate_response,
                showConfirmButton: false,
                timer: 3000
              })
              this.listando_reportes_de_nomina();
              this.listando_reportes_deleted_de_nomina();
            }
            if (response.status == 'error') {
              Swal.fire({
                position: 'top-end',
                icon: 'warning',
                title: translate_response,
                showConfirmButton: false,
                timer: 3000
              })
            }
          },
          error => {
            //console.log(error);
          }
        );
      }
    });
  }

  deletePermanenteNomina(token_nominas_periodos: any) {
    Swal.fire({
      title: this.translate.instant("swal_attenc"),
      text: this.translate.instant("swal_delete"),
      icon: 'warning',
      confirmButtonColor: '#388E3C',
      confirmButtonText: this.translate.instant("swal_yes_delete"),
      showCancelButton: true,
      cancelButtonColor: '#D32F2F',
      cancelButtonText: this.translate.instant("swal_cancel"),
    }).then((result) => {
      if (result.isConfirmed) {
        this.nominaServ.valorHumanoNominaEliminacionPermanente(token_nominas_periodos).subscribe(
          response => {
            let translate_response = this.translate.instant(response.message);
            if (response.status == 'success') {
              Swal.fire({
                position: 'center',
                icon: 'success',
                title: translate_response,
                showConfirmButton: false,
                timer: 3000
              })
              this.listando_reportes_de_nomina();
              this.listando_reportes_deleted_de_nomina();
            }
            if (response.status == 'error') {
              Swal.fire({
                position: 'top-end',
                icon: 'warning',
                title: translate_response,
                showConfirmButton: false,
                timer: 3000
              })
            }
          },
          error => {
            //console.log(error);
          }
        );
      }
    });
  }

  ngOnDestroy() {
    this.destruir$.next();
    this.destruir$.complete();
  }
}
