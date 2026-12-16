import { Component, ElementRef, input, Input, OnInit, output, ViewChild } from '@angular/core';
import { TranslateService } from '@ngx-translate/core';
import { ValidatorServService } from '../../../../../../servicios/shared/forms/validator-serv.service';
import { MessageService } from 'primeng/api';
import { ComunicacionInternaService } from '../../../../../../servicios/shared/communications/comunicacion-interna.service';
import Swal from 'sweetalert2';
import { NominaService } from '../../../../../../servicios/modulo_ssic_vhumano/nomina-service';

@Component({
  selector: 'vhum_nomina_datos_generales',
  standalone: false,
  templateUrl: './nomina-info-datos-generales.html',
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
    './nomina-info-datos-generales.css'
  ],
})
export class NominaInfoDatosGenerales implements OnInit{
  public dataReporteNomina:any = [];
  public numero_de_nomina:number = 0;
  @ViewChild('newNominaNumero') newNominaNumero!: ElementRef;
  public nomina_fecha_contabilizacion:string = "";
  @ViewChild('newNominaFechaCont') newNominaFechaCont!: ElementRef;
  public nomina_observacion:string = "";
  @ViewChild('newNominaObservaciones') newNominaObservaciones!: ElementRef;
  
  objectNomina = input<any>();
  get nomiData(): any {
    return this.objectNomina();
  }

  @Input() set registroNominaInfo(value: string) {
    if (value) {
      this.dataReporteNomina = value;
      this.verNominaDatos(this.dataReporteNomina);
    }
  }

  emitNominaUpdated = output<void>();

  constructor(
    private translate:TranslateService,
    private validator:ValidatorServService,
    private nominaServ:NominaService
  ){
  }

  ngOnInit(): void {
    
  }

  verNominaDatos(nomina: any){
    this.numero_de_nomina = nomina.nomina_numero;
    this.nomina_fecha_contabilizacion = nomina.nomina_fecha_contabilizacion;
    this.nomina_observacion = nomina.nomina_observaciones;
  }

  keyupNominaNumero(event:any,nomina: any){
    const validacion = event.value != '' && this.validator.filtroNum(event.value);
    this.numero_de_nomina = validacion ? event.value : 0;
    validacion && this.numero_de_nomina != nomina.nomina_numero ? this.validator.correctoInputRow(event) : this.validator.errorInputRow(event);
  }

  select_fecha_contabilizacion(event:any,nomina: any){
    const validacion = event.value != "" && this.validator.filtroFecha(event.value); 
    this.nomina_fecha_contabilizacion = validacion ? event.value : '';
    validacion && this.nomina_fecha_contabilizacion != nomina.nomina_fecha_contabilizacion ? this.validator.correctoInputRow(event) : this.validator.errorInputRow(event);
    //console.log(this.nomina_fecha_contabilizacion);
  }

  keyupObservacionNomina(event:any,nomina: any){
    const validacion = event.value != "" && this.validator.filtroAlfaNumerico(event.value) && event.value.length >= 4;
    this.nomina_observacion = validacion ? event.value : "";
    validacion && this.nomina_observacion != nomina.nomina_observaciones ? this.validator.correctoInputRow(event) : this.validator.errorInputRow(event);
  }

  validaRegistroNominaReport(nomina: any):Boolean{
    const vNominaNumero = this.numero_de_nomina > 0 && this.validator.filtroNum(this.numero_de_nomina) && this.numero_de_nomina != nomina.nomina_numero;
    const vNominaFCont = this.nomina_fecha_contabilizacion != "" && this.validator.filtroFecha(this.nomina_fecha_contabilizacion) && this.nomina_fecha_contabilizacion != nomina.nomina_fecha_contabilizacion;
    const vNominaObservacion = this.nomina_observacion != "" && this.validator.filtroAlfaNumerico(this.nomina_observacion) && this.nomina_observacion.length >= 4 && this.nomina_observacion != nomina.nomina_observaciones;

    return vNominaNumero || vNominaFCont || vNominaObservacion;
  }
  
  updateNominaReporte(form: { reset: () => void; },nomina: any):void{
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
        this.nominaServ.update_generales_reporte_nomina(nomina.token_nominas_periodos,this.numero_de_nomina,this.nomina_fecha_contabilizacion,this.nomina_observacion).subscribe(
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

              this.emitNominaUpdated.emit();
              form.reset();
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
          error=> {
            console.log(error);
          }
        );
      }
    });
  }
}
