import { ChangeDetectorRef, Component, OnInit } from '@angular/core';
import { ProveedoresService } from '../../../../../../servicios/proveedores.service';
import { ValidatorServService } from '../../../../../../servicios/validator-serv.service';
import { MonedasService } from '../../../../../../servicios/monedas.service';
import { CajaServService } from '../../../../../../servicios/ssic/caja-serv.service';
import { CuentbancService } from '../../../../../../servicios/ssic/cuentbanc.service';
import { MonederoElectService } from '../../../../../../servicios/ssic/monedero-elect.service';
import Swal from 'sweetalert2';
import numeral from 'numeral';
import { TranslateService } from '@ngx-translate/core';
import { NgxFileDropEntry } from 'ngx-file-drop';
import { ComunicacionInternaService } from '../../../../../../servicios/comunicacion-interna.service';
import { Subject } from 'rxjs';
import { ExcelColumnas } from '../../../../../../interfaces/ExcelColumnas';
import { DescargaExcel } from '../../../../../../servicios/descarga-excel';
import { solicitudCancelacionModelo } from '../../../../../../modelos/solicitudCancelacionModelo';

@Component({
  selector: 'finanzas_op_anticipos_list_gral',
  standalone: false,
  
  templateUrl: './op_anticipos_list_gral.component.html',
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
    '../../../finanzas.css',
    './op_anticipos_list_gral.component.css',
  ]
})
export class OpAnticiposListGralComponent implements OnInit{
  
  search_anticipos_list:any = [];

  anticipos_cat_autorizados:any = [];
  indicadorAnticiposAutorizados:'hoy'|'esta_semana'|'este_mes'|'mes_anterior'|'otras_fechas'|'all_partidas' = 'hoy';
  rangoPeriodoAnticiposAutorizados: Date[] | undefined;

  desglose_anticipo_folio:string = '';
  info_anticipo_desglose:any = [];

  public ver_antitipos_autorizar:boolean = false;
  private destruir$ = new Subject<void>();

  public anticipo_window_cancelacion:boolean = false;
  public viewNewCancelacionForm:boolean = false;
  public modelSoliCancelacion: solicitudCancelacionModelo;

  constructor(
    private provSer:ProveedoresService,
    private validator:ValidatorServService,
    private relInterna:ComunicacionInternaService,
    private _cajServ: CajaServService,
    private _monedasServ: MonedasService,
    private cuentaBan:CuentbancService,
    private monedero:MonederoElectService,
    private translate:TranslateService,
    private servXlsx: DescargaExcel,
    private cd: ChangeDetectorRef
  ){
    this.modelSoliCancelacion = new solicitudCancelacionModelo('','','','');
  }

  ngOnInit(): void {
    this.getRespuestaOrdSeccionModule();
    this.search_anticipos_list = ['anticipo_folio','proveedor_folio','proveedor_nombre','proveedor_nombre_comercial','anticipo_fecha_contabilizacion','anticipo_forma_pago',
      'anticipo_cantidad_anticipo_format','anticipo_tipo_cambio_format','anticipo_cantidad_anticipo_real_format','anticipo_observaciones'];
  }

  getRespuestaOrdSeccionModule() {
    this.relInterna.mensajeOrdPagoSeccionModule$.subscribe(
      (mensaje: any) => {
        if (mensaje == "seccion_op_anticipos") {
          //console.log(mensaje);
          if (this.anticipos_cat_autorizados.length === 0) this.ver_anticipos_catalogo_autorizados('hoy');
        }
      }
    );
  }

  open_window_anticipos_autorizar(){
    this.ver_antitipos_autorizar = true;
  }

//solicitudes de anticipos
  anticipo_confirmar_autorizacion(){
    this.ver_antitipos_autorizar = false;
    this.lista_anticipos_catalogo_autorizados();
  }

  lista_anticipos_catalogo_autorizados(){
    this.ver_anticipos_catalogo_autorizados(this.indicadorAnticiposAutorizados);
  }

  ver_anticipos_catalogo_autorizados(filtro: 'hoy'|'esta_semana'|'este_mes'|'mes_anterior'|'otras_fechas'|'all_partidas') {
    this.indicadorAnticiposAutorizados = filtro;
    let periodo_inicio = '';
    let periodo_fin = '';

    if (filtro == 'otras_fechas') {
      var pag_anticipos_otras_fechas = document.getElementById("pag_anticipos_otras_fechas");
      if (this.rangoPeriodoAnticiposAutorizados && this.rangoPeriodoAnticiposAutorizados[1]) {
        const dateInicio = this.rangoPeriodoAnticiposAutorizados[0];
        const dateFin = this.rangoPeriodoAnticiposAutorizados[1];
        if (dateInicio && dateFin) {
          const validacionInicio = this.validator.filtroFecha(dateInicio.toISOString().split('T')[0]);
          const validacionFin = this.validator.filtroFecha(dateFin.toISOString().split('T')[0]);
          if (validacionInicio && validacionFin) {
            periodo_inicio = dateInicio.toISOString().split('T')[0];
            periodo_fin = dateFin.toISOString().split('T')[0];
            this.validator.correctoInputRow(pag_anticipos_otras_fechas);
          } else {
            this.validator.errorInputRow(pag_anticipos_otras_fechas);
          }
        } else {
          this.validator.errorInputRow(pag_anticipos_otras_fechas);
          return;
        }
      } else {
        this.validator.errorInputRow(pag_anticipos_otras_fechas);
      }
    }

    this.provSer.listarAnticiposAutorizadosProvCatalogo(filtro,periodo_inicio,periodo_fin).subscribe({
      next: (response) => {
        if (response.status === 'success') {
          this.anticipos_cat_autorizados = response.anticipos_registrados;
          this.cd.detectChanges(); // Forzamos detección de cambios si es necesario
        } else {
          this.anticipos_cat_autorizados = []; // O manejar mensaje de "sin datos"
        }
      },
      error: (err) => {
        console.error('Error al cargar anticipos:', err);
        this.anticipos_cat_autorizados = [];
      }
    });
  }

  anticipo_desglose(ant:any){
    this.provSer.desgloseAnticipo(ant.anticipo_uuid).subscribe(
      response => {
        if (response.status == "success") {
          //console.log(response);
          //const folio_ant = this.anticipos_cat_autorizados.find((ant:any) => ant.anticipo_uuid === anticipo_uuid);
          this.desglose_anticipo_folio = typeof ant !== 'undefined' ? ant.anticipo_folio : '';
          this.info_anticipo_desglose = response.anticipos_registrados;
        }
      }
    );
  }

  descarga_excel_anticipos_autorizados() {
    const columnas: ExcelColumnas[] = [
      { label: "folio", field: "anticipo_folio", align: "left" },
      //proveedor
      {
        label: this.translate.instant("prov"), colspan: 3, align: "center", children: [
          { label: "folio", field: "proveedor_folio", align: "left" },
          { label: this.translate.instant("name"), field: "proveedor_nombre", align: "left" },
          { label: this.translate.instant("comercial_name"), field: "proveedor_nombre_comercial", align: "left" },
        ]
      },
      
      { label: this.translate.instant("fecha_cont"), field: "anticipo_fecha_contabilizacion", align: "center" },
      { label: this.translate.instant("f_pago"), field: "anticipo_forma_pago", align: "left" },
      { label: this.translate.instant("total_import"), field: "anticipo_cantidad_anticipo_format", align: "right" },
      { label: this.translate.instant("mon_tipo_cambio"), field: "anticipo_tipo_cambio_format", align: "right" },
      { label: this.translate.instant("total_import_resultant"), field: "anticipo_cantidad_anticipo_real_format", align: "right" },
      { label: this.translate.instant("observ"), field: "anticipo_observaciones", align: "left" }
    ];
    this.servXlsx.descarga_xlsx_documento(this.anticipos_cat_autorizados, columnas, 'Anticipos autorizados', 'anticipos_autorizados.xlsx');
  }

  anticipo_solicitar_cancelacion(ant: any) {
    this.anticipo_window_cancelacion = true;
    this.viewNewCancelacionForm = true;
    this.modelSoliCancelacion = new solicitudCancelacionModelo('','','','');
    this.modelSoliCancelacion.documento_vinculado_token = ant.anticipo_uuid;
    this.modelSoliCancelacion.documento_vinculado_folio = ant.anticipo_folio;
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

  get validaRegistroCancelacionAnticipo():Boolean{
    const OKFechaCont = this.modelSoliCancelacion.soli_fecha_contabilizacion != "" && this.validator.filtroFecha(this.modelSoliCancelacion.soli_fecha_contabilizacion);
    const OKObservaciones = this.modelSoliCancelacion.soli_observaciones != '' && this.validator.filtroAlfaNumerico(this.modelSoliCancelacion.soli_observaciones);

    return this.modelSoliCancelacion.documento_vinculado_token != '' && OKFechaCont && OKObservaciones;
  }

  anticipo_enviar_solicitud_cancelacion(form: { reset: () => void; }):void{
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
        this.provSer.anticipoSolicitarCancelacion(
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
              this.anticipo_window_cancelacion = false;
              this.modelSoliCancelacion = new solicitudCancelacionModelo('','','','');
              this.relInterna.mensajeFNZSSoliCancelacion("seccion_fnzs_soli_cancelacion");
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
  
  ngOnDestroy(): void {
    this.destruir$.next();
    this.destruir$.complete();
  }
}
