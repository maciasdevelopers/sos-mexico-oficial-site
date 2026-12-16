import { ChangeDetectorRef, Component, Input, OnInit } from '@angular/core';
import { ValidatorServService } from '../../../../../servicios/shared/forms/validator-serv.service';
import { TranslateService } from '@ngx-translate/core';
import { ComunicacionInternaService } from '../../../../../servicios/shared/communications/comunicacion-interna.service';
import Swal from 'sweetalert2';
import { FNZSSoliCancelacionService } from '../../../../../servicios/modulo_ssic_finanzas/fnzssoli-cancelacion-service';

@Component({
  selector: 'fnzs_solicitud_cancelacion_deudor_movimiento',
  standalone: false,
  templateUrl: './soli-cancelacion-mov-deu.html',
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
    './soli-cancelacion-mov-deu.css'
  ]
})
export class SoliCancelacionMovDeu implements OnInit{
  public dataSoliCancelacionMovDeudor:any = [];
  desglose_solicitud_cancelacion:any = [];
  estadoCuentaDeudor: any = [];
  expandedCancelOrdenPago: { [s: string]: boolean } = {};
  search_deudor_estado_de_cuenta: any = [];

  constructor(
    private fnzsSoliCanServ: FNZSSoliCancelacionService,
    private validator: ValidatorServService,
    private translate: TranslateService,
    private relInterna: ComunicacionInternaService,
    private cd: ChangeDetectorRef
  ) {
  }

  @Input() set SoliCancelacion(value: string) {
    if (value) {
      this.dataSoliCancelacionMovDeudor = value;
      this.solicitud_de_cancel_mov_deu(this.dataSoliCancelacionMovDeudor);
    }
  }
  
    ngOnInit(): void {
      // Al arrancar, inicializamos el formulario con el primer camión obligatorio
      //this.anadirTransporte();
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
    
    solicitud_de_cancel_mov_deu(canc_soli: any) {
      this.desglose_solicitud_cancelacion = [];
      
      this.fnzsSoliCanServ.solicitud_cancelacion_movimiento_deudor(canc_soli.cancel_soli_token,canc_soli.doc_anterior_token).subscribe(
        response => {
          if (response.status == 'success') {
            this.desglose_solicitud_cancelacion.push(canc_soli);
            this.estadoCuentaDeudor = response.movimientos;
            //console.log(this.estadoCuentaDeudor);
          }
        },
        error => {
          console.log(error);
        }
      );
    }
  
    confirmaCancelacionFechaCont(event: any, canc_mov: any) {
      const validacion = event.value != "" && this.validator.filtroFecha(event.value);
      canc_mov.f_contab_confirma_cancelacion = validacion ? event.value : '';
      validacion ? this.validator.correctoInputRow(event) : this.validator.errorInputRow(event);
    }
  
    confirmaCancelacionObserva(event: any, canc_mov: any) {//cancel_soli_token
      const validacion = event.value != "" && this.validator.strFilter(event.value) == true && event.value.length >= 4;
      canc_mov.comentarios_confirma_cancelacion = validacion ? event.value : "";
      validacion ? this.validator.correctoInputRow(event) : this.validator.errorInputRow(event);
      //console.log(canc_mov.comentarios_confirma_cancelacion);
      //console.log("this.desglose_solicitud_cancelacion " + this.desglose_solicitud_cancelacion);
    }
  
    confirmaCancelacionMovDeudor(canc_mov: any) {
      //cancd.cancel_soli_token,cancd.f_contab_confirma_cancelacion,cancd.comentarios_confirma_cancelacion
      Swal.fire({
        title: this.translate.instant("swal_attenc"),
        text: this.translate.instant("swal_update"),
        icon: 'warning',
        confirmButtonColor: '#388E3C',
        confirmButtonText: this.translate.instant("swal_yes_update"),
        showCancelButton: true,
        cancelButtonText: this.translate.instant("swal_cancel"),
        cancelButtonColor: '#D32F2F',
      }).then((result) => {
        if (result.isConfirmed) {
          this.fnzsSoliCanServ.confirma_cancelacion_movimiento_deudor(canc_mov.cancel_soli_token,canc_mov.f_contab_confirma_cancelacion,canc_mov.comentarios_confirma_cancelacion).subscribe(
            response => {
              let translate_response = this.translate.instant(response.message);
              if (response.status == 'success') {
                //this.lista_solicitudes_cancelacion();
                this.solicitud_de_cancel_mov_deu(this.dataSoliCancelacionMovDeudor);
                this.relInterna.mensajeFNZSSoliCancelacion("cancelacion_realizada");
                setTimeout(function () {
                  Swal.fire({
                    position: 'center',
                    icon: 'success',
                    title: translate_response,
                    showConfirmButton: false,
                    timer: 3000
                  })
                }, 1000);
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
              console.log(error);
            }
          );
        }
      })
    }
}
