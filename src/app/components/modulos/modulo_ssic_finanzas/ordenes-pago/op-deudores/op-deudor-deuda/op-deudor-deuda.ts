import { ChangeDetectorRef, Component, Input } from '@angular/core';
import { DeudoresService } from '../../../../../../servicios/modulo_ssic_finanzas/deudores.service';
import { ValidatorServService } from '../../../../../../servicios/shared/forms/validator-serv.service';
import Swal from 'sweetalert2';
import { TranslateService } from '@ngx-translate/core';
import { ComunicacionInternaService } from '../../../../../../servicios/shared/communications/comunicacion-interna.service';
import { ExcelColumnas } from '../../../../../../interfaces/ExcelColumnas';
import { DescargaExcel } from '../../../../../../servicios/shared/ui/descarga-excel';
import { solicitudCancelacionModelo } from '../../../../../../modelos/solicitudCancelacionModelo';

@Component({
  selector: 'app_ordenes_pago_op_deudor_desg_deuda',
  standalone: false,

  templateUrl: './op-deudor-deuda.html',
  styleUrls : [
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
    './op-deudor-deuda.css',
  ]
})
export class OpDeudorDeuda {
  public tokenDeudorDeuda:string = "";
  deudorEstadoCuentaDetalle: any = [];
  search_deudor_estado_de_cuenta: any = [];
  
  public mov_deu_window_cancelacion:boolean = false;
  public viewNewCancelacionForm:boolean = false;
  public modelSoliCancelacion: solicitudCancelacionModelo;

  constructor(
    private relInterna: ComunicacionInternaService,
    private deudorServ: DeudoresService,
    private validator: ValidatorServService,
    private translate: TranslateService,
    private servXlsx: DescargaExcel,
    private cd: ChangeDetectorRef
  ) {
    this.modelSoliCancelacion = new solicitudCancelacionModelo('','','','');
  }

  ngOnInit(): void {
    this.search_deudor_estado_de_cuenta = [
      'tipo_registro_e_cuenta', 
      'folio_e_cuenta', 
      'cancelacion_doc_anterior', 
      'fecha_contabilizacion',
      'tipo_cambio_movimiento', 
      'forma_pago_vinculada', 
      'forma_pago_cfdi', 
      'metodo_pago_cfdi',
      'f_m_pago_cfdi',
      'observacionesPago',
      'pago_moneda',
      'monto_pago', 
      'estado_cuenta_debe_format', 
      'estado_cuenta_haber_format',
      'estado_cuenta_saldo_format'
    ];
  }

  @Input() set desglose_deuda_deudor(valor: string){
    if (valor) {
      this.tokenDeudorDeuda = valor;
      this.infoDeuDeuda();
    }
  }

  infoDeuDeuda() {
    this.deudorServ.verDetalleDeudorPagos(this.tokenDeudorDeuda).subscribe(
      response => {
        if (response.status == 'success') {
          //console.log(response)
          this.deudorEstadoCuentaDetalle = response.deudor;
        }
      },
      error => {
        console.log(error);
      }
    );
  }

  descarga_excel_deu_estado_cuenta(estado_de_cuenta: any) {
    const est_cuenta_acr = estado_de_cuenta.map((payDone: any) => ({
      ...payDone,
      excel_folio_est_cuenta: payDone.tipo_registro_e_cuenta == 'PAGO' ? payDone.pago_folio : payDone.movimiento_folio
    }));
    const columnas: ExcelColumnas[] = [
      { label: "folio", field: "excel_folio_est_cuenta", align: "center" },
      { label: this.translate.instant("fecha_cont"), field: "fecha_contabilizacion", align: "center" },
      { label: this.translate.instant("doc_ant"), field: "documento_anterior", align: "center" },
      { label: this.translate.instant("f_pago"), field: "forma_pago_vinculada", align: "center" },
      { label: this.translate.instant("observ"), field: "observacionesPago", align: "left" },
      { label: this.translate.instant("total_import"), field: "monto_pago", align: "right" },
      { label: this.translate.instant("mon_tipo_cambio"), field: "tipo_cambio_movimiento", align: "right" },
      { label: "debe", field: "estado_cuenta_debe_format", align: "right" },
      { label: "haber", field: "estado_cuenta_haber_format", align: "right" },
      { label: "saldo", field: "estado_cuenta_saldo_format", align: "right" }
    ];
    this.servXlsx.descarga_xlsx_documento(est_cuenta_acr, columnas, 'Estado de cuenta de deudores', 'estado_de_cuenta_de_deudores.xlsx');
  }
  
  mov_deu_solicitar_cancelacion(movDeu:any){
    this.mov_deu_window_cancelacion = true;
    this.viewNewCancelacionForm = true;
    this.modelSoliCancelacion = new solicitudCancelacionModelo('','','','');
    this.modelSoliCancelacion.documento_vinculado_token = movDeu.movimiento_token;
    this.modelSoliCancelacion.documento_vinculado_folio = movDeu.folio_e_cuenta;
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

  get validaRegistroCancelMovDeudor():Boolean{
    const OKFechaCont = this.modelSoliCancelacion.soli_fecha_contabilizacion != "" && this.validator.filtroFecha(this.modelSoliCancelacion.soli_fecha_contabilizacion);
    const OKObservaciones = this.modelSoliCancelacion.soli_observaciones != '' && this.validator.filtroAlfaNumerico(this.modelSoliCancelacion.soli_observaciones);
    return this.modelSoliCancelacion.documento_vinculado_token != '' && OKFechaCont && OKObservaciones;
  }

  mov_deu_enviar_solicitud_cancelacion(form: { reset: () => void; }):void{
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
        this.deudorServ.movDeudorSolicitarCancelacion(
          this.tokenDeudorDeuda,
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
              this.mov_deu_window_cancelacion = false;
              this.modelSoliCancelacion = new solicitudCancelacionModelo('','','','');
              this.infoDeuDeuda();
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
          error => { console.log(error); }
        );
      }
    });
  }
}
