import { Component, OnInit, output, signal } from '@angular/core';
import { ValidatorServService } from '../../../../../../servicios/shared/forms/validator-serv.service';
import { periodoContableModelo } from '../../../../../../modelos/infoContable/periodoContableModelo';
import { TranslateService } from '@ngx-translate/core';
import { NgForm } from '@angular/forms';
import Swal from "sweetalert2";
import { PeriodContabService } from '../../../../../../servicios/modulo_ssic_contabilidad/period-contab-service';
import { ComunicacionInternaService } from '../../../../../../servicios/shared/communications/comunicacion-interna.service';

@Component({
  selector: 'cont_periodos_contables_registro',
  standalone: false,
  templateUrl: './periodo-contable-registro.html',
  styleUrls: [
    '../../../../../../styles/loading.css',
    '../../../../../../styles/listas_ps.css',
    '../../../../../../styles/datatable.css',
    '../../../../../../styles/dropdown.css',
    '../../../../../../styles/tabs.css',
    '../../../../../../styles/input_group.css',
    '../../../../../../styles/file_input.css',
    '../../../../../../styles/buttons.css',
    '../../../../../../styles/modals.css',
    '../../../../../../styles/cabecera.css',
    '../../../../../../styles/cards.css',
    '../../../../../../styles/clientes.css',
    '../../../../../../styles/collapsible.css',
    '../../../../../../styles/row.css',
    '../../../../../../styles/encabezados.css',
    '../../../../../../styles/buscador.css',
    '../../../../../../styles/radioButtons.css',
    '../../../../../../styles/paginador.css',
    '../../../../../../styles/landing.css',
    '../../../../../../styles/colores.css',
    '../../../../../../styles/switches.css',
    '../../../../../../styles/navegador.css',
    '../../../../../../styles/field_header.css',
    '../../../contabilidad.css',
    './periodo-contable-registro.css'
  ]
})
export class PeriodoContableRegistro implements OnInit{
  public modelPeriodContable: periodoContableModelo;
  public cont_periodo_form: boolean = true;
  ejercicio: any = null;
  periodo_meses: any = [
    { label: 'Inicio de operaciones', valor: '0' },
    { label: '01 - Enero', valor: '01' },
    { label: '02 - Febrero', valor: '02' },
    { label: '03 - Marzo', valor: '03' },
    { label: '04 - Abril', valor: '04' },
    { label: '05 - Mayo', valor: '05' },
    { label: '06 - Junio', valor: '06' },
    { label: '07 - Julio', valor: '07' },
    { label: '08 - Agosto', valor: '08' },
    { label: '09 - Septiembre', valor: '09' },
    { label: '10 - Octubre', valor: '10' },
    { label: '11 - Noviembre', valor: '11' },
    { label: '12 - Diciembre', valor: '12' },
    { label: '13 - Ajuste', valor: '13' },
  ];
  periodo_modulos: any = [
    { label: 'Finanzas', valor: 'finanzas' },
    { label: 'Compras', valor: 'compras' },
    { label: 'Ventas', valor: 'ventas' },
    { label: 'Nómina', valor: 'nomina' }
  ];
  periodo_tipos_list: any = [
    { label: 'Mes', valor: 'mes' },
    { label: 'Quincena', valor: 'quincena' },
    { label: 'Semana', valor: 'semana' },
    { label: 'Ajuste', valor: 'ajuste' }
  ];

  guardando = signal(false);
  errorMsg = signal<string | null>(null);
  exitoMsg = signal<string | null>(null);

  peridoRegistradoEmisor = output<void>();

  constructor(
    private translate: TranslateService,
    private validator: ValidatorServService,
    private relInterna: ComunicacionInternaService,
    private per_cont_serv: PeriodContabService
  ) {
    this.modelPeriodContable = new periodoContableModelo('','','','','','','','','');
  }

  ngOnInit(): void {
    
  }

  selectEjercicio() {
    console.log(this.ejercicio.getFullYear());
    var perContEjercicio = document.getElementById("perContEjercicio");
    const validacion = this.ejercicio.getFullYear() && this.validator.filtroNum(this.ejercicio.getFullYear());
    this.modelPeriodContable.ejercicio = validacion ? this.ejercicio.getFullYear() : '';
    validacion ? this.validator.correctoInputRow(perContEjercicio) : this.validator.errorInputRow(perContEjercicio);
  }

  changePeriodoMes(mes: any) {
    //console.log(mes);
    var perContMes = document.getElementById("perContMes");
    const validacion = mes != '' && this.validator.filtroAlfaNumerico(mes);
    this.modelPeriodContable.mes = validacion ? mes : '';
    validacion ? this.validator.correctoInputRow(perContMes) : this.validator.errorInputRow(perContMes);
  }

  changePeriodoModulo(modulo: any) {
    var perContModulo = document.getElementById("perContModulo");
    const validacion = modulo != '' && this.validator.filtroAlfaNumerico(modulo);
    this.modelPeriodContable.modulo = validacion ? modulo : '';
    validacion ? this.validator.correctoInputRow(perContModulo) : this.validator.errorInputRow(perContModulo);
  }

  changeTipoPeriodo(typePeriod: any) {
    console.log(typePeriod);
    var perContTipo = document.getElementById("perContTipo");
    const validacion = typePeriod != '' && this.validator.filtroAlfaNumerico(typePeriod);
    this.modelPeriodContable.tipoPeriodo = validacion ? typePeriod : '';
    validacion ? this.validator.correctoInputRow(perContTipo) : this.validator.errorInputRow(perContTipo);

    if (validacion && this.modelPeriodContable.tipoPeriodo === 'mes') {
      this.modelPeriodContable.periodo_fecha_inicio = '';
      this.modelPeriodContable.periodo_fecha_fin = '';
    }
  }

  obtenerSubperiodo(event: any) {
    const validacion = event.value != '' && this.validator.filtroNum(event.value);
    this.modelPeriodContable.subperiodo = validacion ? event.value : '';
    validacion ? this.validator.correctoInputRow(event) : this.validator.errorInputRow(event);
  }
  
  period_fecha_inicio(target: EventTarget | null): void {
    const input = target as HTMLInputElement;
    const validacion = input?.value != '' && this.validator.filtroFecha(input?.value);
    this.modelPeriodContable.periodo_fecha_inicio = validacion ? input?.value : '';
    validacion ? this.validator.correctoInputRow(input) : this.validator.errorInputRow(input);
  }
  
  // Función para capturar la fecha de fin
  period_fecha_fin(target: EventTarget | null): void {
    const input = target as HTMLInputElement;
    const validacion = input?.value != '' && this.validator.filtroFecha(input?.value);
    this.modelPeriodContable.periodo_fecha_fin = validacion ? input?.value : '';
    validacion ? this.validator.correctoInputRow(input) : this.validator.errorInputRow(input);
  }

  period_fecha_estim_cierre(event: any) {
    const validacion = event.value != '' && this.validator.filtroFecha(event.value);
    this.modelPeriodContable.fecha_estimada_cierre = validacion ? event.value : '';
    validacion ? this.validator.correctoInputRow(event) : this.validator.errorInputRow(event);
  }

  observacionesPeriodo(event: any) {
    const validacion = event.value != "" && this.validator.filtroAlfaNumerico(event.value) && event.value.length >= 4;
    this.modelPeriodContable.observaciones = validacion ? event.value : "";
    validacion ? this.validator.correctoInputRow(event) : this.validator.errorInputRow(event);
  }

  get validaPeriodoContRegistro(): Boolean {
    const per = this.modelPeriodContable;
    const validaEjercicio = per.ejercicio != '' && this.validator.filtroNum(per.ejercicio);
    const validaMes = per.mes != '' && this.validator.filtroAlfaNumerico(per.mes);
    const validaModulo = per.modulo != '' && this.validator.filtroAlfaNumerico(per.modulo);
    const validaTypePeriod = per.tipoPeriodo != '' && this.validator.filtroAlfaNumerico(per.tipoPeriodo);
    const validaSubperiodo = per.subperiodo != '' && this.validator.filtroNum(per.subperiodo);
    const validaDateEstimCierre = per.fecha_estimada_cierre != '' && this.validator.filtroFecha(per.fecha_estimada_cierre);
    const validaObserv = per.observaciones != "" && this.validator.filtroAlfaNumerico(per.observaciones) && per.observaciones.length >= 4;

    const fechasValidas = per.tipoPeriodo === 'mes' ||(!!per.periodo_fecha_inicio && !!per.periodo_fecha_fin && per.periodo_fecha_fin >= per.periodo_fecha_inicio);

    return validaEjercicio && validaMes && validaModulo && validaTypePeriod && validaSubperiodo && fechasValidas && validaDateEstimCierre && validaObserv;
  }

  periodoRegistro(form: NgForm): void {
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
        this.guardando.set(true);
        this.per_cont_serv.periodoContableRegistrar(this.modelPeriodContable).subscribe(
          response => {
            let translate_response = this.translate.instant(response.message);
            if (response.status == 'success') {
              this.cont_periodo_form = false;
              setTimeout(function () {
                Swal.fire({
                  position: 'center',
                  icon: 'success',
                  title: translate_response,
                  showConfirmButton: false,
                  timer: 3000
                })
              }, 1000);
              this.relInterna.mensajePeriodContableRegistro("periodo_contable_registrado");
              form.reset();
              form.resetForm();
              this.cont_periodo_form = true;
              this.modelPeriodContable = new periodoContableModelo('','','','','','','','','');
              this.peridoRegistradoEmisor.emit();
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
