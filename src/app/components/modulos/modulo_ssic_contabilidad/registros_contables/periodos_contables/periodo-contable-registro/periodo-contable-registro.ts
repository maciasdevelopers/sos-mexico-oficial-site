import { Component, OnInit, signal } from '@angular/core';
import { ValidatorServService } from '../../../../../../servicios/validator-serv.service';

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
  //public modelDeclaraciones: declaracionesModelo;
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


  constructor(
    //private sentinela: SentinelArkManager,
    //private translate: TranslateService,
    private validator: ValidatorServService,
    //private _catImp: ImpuestosServService,
    //private relInterna: ComunicacionInternaService,
    //private decla_serv: DeclaracionesService,
    //private cd: ChangeDetectorRef
  ) {
    //this.modelDeclaraciones = new declaracionesModelo('','','','','','','','','','0','','','MXN',2,[],[],'',[]);
  }

  ngOnInit(): void {
    
  }

  selectEjercicio() {
    //console.log(this.ejercicio.getFullYear());
    var perContEjercicio = document.getElementById("perContEjercicio");
    const validacion = this.ejercicio.getFullYear() && this.validator.filtroNum(this.ejercicio.getFullYear());
    //this.modelDeclaraciones.ejercicio = validacion ? this.ejercicio.getFullYear() : '';
    validacion ? this.validator.correctoInputRow(perContEjercicio) : this.validator.errorInputRow(perContEjercicio);
    //if (validacion) {
    //  this.min_ejercicio = new Date(parseInt(this.modelDeclaraciones.ejercicio), 0, 1);
    //  this.max_ejercicio = new Date(parseInt(this.modelDeclaraciones.ejercicio), 11, 31);
    //}
    //console.log(this.modelDeclaraciones);
  }

  changePeriodoMes(opcion: any) {
    //console.log(opcion);
    var perContMes = document.getElementById("perContMes");
    const tdec = this.periodo_meses.find((row: any) => row.tipo === opcion.valor);
    const validacion = opcion.valor != '' && typeof tdec !== 'undefined';
    //this.modelDeclaraciones.tipo_declaracion = validacion ? tdec.valor : '';
    validacion ? this.validator.correctoInputRow(perContMes) : this.validator.errorInputRow(perContMes);
  }

  changePeriodoModulo(opcion: any) {
    //console.log(opcion);
    var perContModulo = document.getElementById("perContModulo");
    const tdec = this.periodo_modulos.find((row: any) => row.tipo === opcion.valor);
    const validacion = opcion.valor != '' && typeof tdec !== 'undefined';
    //this.modelDeclaraciones.tipo_declaracion = validacion ? tdec.valor : '';
    validacion ? this.validator.correctoInputRow(perContModulo) : this.validator.errorInputRow(perContModulo);
  }

  changeTipoPeriodo(opcion: any) {
    //console.log(opcion);
    var perContTipo = document.getElementById("perContTipo");
    const tdec = this.periodo_tipos_list.find((row: any) => row.tipo === opcion.valor);
    const validacion = opcion.valor != '' && typeof tdec !== 'undefined';
    //this.modelDeclaraciones.tipo_declaracion = validacion ? tdec.valor : '';
    validacion ? this.validator.correctoInputRow(perContTipo) : this.validator.errorInputRow(perContTipo);
  }

  obtenerSubperiodo(event: any) {
    const validacion = event.value != '' && this.validator.filtroNum(event.value);
    //this.modelDeclaraciones.version = validacion ? event.value : '';
    validacion ? this.validator.correctoInputRow(event) : this.validator.errorInputRow(event);
  }

  period_fecha_estim_cierre(event: any) {
    const validacion = event.value != '' && this.validator.filtroFecha(event.value);
    //this.modelDeclaraciones.fecha_contabilizacion = validacion ? event.value : '';
    validacion ? this.validator.correctoInputRow(event) : this.validator.errorInputRow(event);
  }

  observacionesPeriodo(event: any) {
    const validacion = event.value != "" && this.validator.filtroAlfaNumerico(event.value) && event.value.length >= 4;
    //this.modelDeclaraciones.observaciones = validacion ? event.value : "";
    validacion ? this.validator.correctoInputRow(event) : this.validator.errorInputRow(event);
  }
}
