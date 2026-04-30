import { ChangeDetectorRef, Component, OnInit } from '@angular/core';
import { TranslateService } from '@ngx-translate/core';
import { ValidatorServService } from '../../../../../../servicios/validator-serv.service';
import Swal from 'sweetalert2';
import { ProveedoresService } from '../../../../../../servicios/proveedores.service';
import { ConfirmationService, MessageService } from 'primeng/api';
import { ComunicacionInternaService } from '../../../../../../servicios/comunicacion-interna.service';
import { MonedasService } from '../../../../../../servicios/monedas.service';
import { DescargaExcel } from '../../../../../../servicios/descarga-excel';
import { AsimiladosService } from '../../../../../../servicios/ssic/asimilados-service';

@Component({
  selector: 'vhumano_reportes_asimilados_nuevo_reporte',
  standalone: false,
  templateUrl: './nuevo-reporte-asimilados.html',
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
    '../../../../../../styles/explain.css',
    '../../../../../../styles/switches.css',
    '../../../../../../styles/cards.css',
    '../../../vhumano.css',
    './nuevo-reporte-asimilados.css'
  ]
})
export class NuevoReporteAsimilados implements OnInit {
  public viewNewAsimiladoForm: boolean = true;
  asimilado_arreglo_vacio:any = [];

  public asimilado_fecha_contabilizacion: string = "";
  public asimilado_token: string = "";
  public asimilado_rfc: string = "---";
  public asimilado_nombre: string = "---";
  public asimilado_regimen_fiscal: string = "---";

  catalogoProveedores:any = [];
  objectProveedor = null;
  catalogo_monedas_api: any = [];

  rangoPeriodoPagoAsimilados: Date[] | undefined;

  public popUpAccept:string = "";
  public popUpReject:string = "";

  constructor(
    private translate:TranslateService,
    private provServ: ProveedoresService,
    private validator:ValidatorServService,
    private asimService: AsimiladosService,
    private primeAlerts: MessageService,
    //private _regimen:RegimenFiscalService,
    private relInterna:ComunicacionInternaService,
    private _monedasServ: MonedasService,
    private servXlsx:DescargaExcel,
    private confirmationService: ConfirmationService,
    private cd: ChangeDetectorRef
  ){
    this.translate.setDefaultLang('en');
    //this.modelNomina = new nominaModelo('','','','---','','','---',2,'','','0.00','0.00',0.00,0.00,0.00,0.00,0.00,0.00,0.00,0.00,0.00,0.00,0.00,0.00,0.00,0.00,0.00,0.00,0.00,0.00,0.00,0.00,0.00,0.00,0.00,0.00,0.00,0.00,0.00,0.00,0.00,0.00,0.00,0,'');//,0.00
    //this.nomina_totales = new nominaTotalesModelo('0.00','0.00','0.00','0.00','0.00','0.00','0.00','0.00','0.00','0.00','0.00','0.00','0.00','0.00','0.00','0.00','0.00','0.00','0.00','0.00','0.00','0.00','0.00','0.00','0.00','0.00','0.00','0.00','0.00','0.00','0.00','0.00','0.00','0.00','0.00');
    ////'0.00',
  }

  ngOnInit(): void {
    this.lista_proveedores();
    this.monedasCatalogoApi();
    this.asimilado_arreglo_vacio = [{"id":1}];

    /*this.nomina_busqueda_filtro = [
      'nomina_clave',
      'nomina_registro_patronal',
      'nomina_empleado_nombre',
      'nomina_periodicidad',
      'nomina_periodo_inicio',
      'nomina_moneda',
      'nomina_empleado_cbankBanco',
      'nomina_empleado_nss',
      'nomina_empleado_rfc',
      'nomina_empleado_curp',
      'nomina_empleado_fecha_alta',
      'nomina_empleado_departamento',
      'nomina_empleado_puesto',
      'nomina_empleado_tipo_salario',
      'nomina_salario_diario',
      'nomina_salario_integrado',
      'nomina_dias_trabajados',
      'nomina_faltas',
      'nomina_sueldo',
      'nomina_horas_extras_dobles',
      'nomina_aguinaldo',
      'nomina_horas_extras_triples',
      'nomina_vacaciones',
      'nomina_prima_vacacional',
      'nomina_reparto_de_utilidades',
      'nomina_despensa',
      'nomina_premios_de_asistencia',
      'nomina_premios_de_puntualidad',
      'nomina_prima_dominical',
      'nomina_bno_extra_x_comision_otro_edo',
      'nomina_indemnizacion',
      'nomina_prima_de_antiguedad',
      'nomina_otras_percepciones',
      'nomina_otros_pagos',
      'nomina_total_percepciones',
      'nomina_isr_ajustado_por_subsidio',
      'nomina_total_isr',
      'nomina_total_imss',
      'nomina_credito_fonacot',
      'nomina_credito_infonavit',
      'nomina_subsidio_empleo',
      //'nomina_subsidio_empleo_aplicado',
      'nomina_otras_deducciones',
      'nomina_total_deducciones',
      'nomina_total_efectivo',
      'nomina_total_en_especie',
      'nomina_neto_pagado',
      'nomina_horas_por_dia',
      'nomina_salario_por_hora',
      'nomina_dias_jornada',
    ];
    this.nomina_periodos = [
      {periodicidad:'semanal'},
      {periodicidad:'catorcenal'},
      {periodicidad:'quincenal'},
      {periodicidad:'mensual'},
      {periodicidad:'bimestral'},
      {periodicidad:'trimestral'},
      {periodicidad:'cuatrimestral'},
      {periodicidad:'semestral'},
      {periodicidad:'anual'}
    ];*/

    //this.cargarBorrador();
    //this.calculaNominaTotales();
  }

  lista_proveedores() {
    this.provServ.catalogoProveedoresPersFísicas('all_partidas','','').subscribe(
      response => {
        if (response.status == 'success') {
          console.log(response)
          response.proveedores.sort((a: any, b: any) => a.nombre.localeCompare(b.nombre));
          this.catalogoProveedores = response.proveedores;
        }
      },
      error => {
        console.log(error);
      }
    );
  }

  monedasCatalogoApi() {
    this._monedasServ.getApiMonedasCatalogo().subscribe(
      response => {
        if (response.status == 'success') {
          this.catalogo_monedas_api = response.monedas;
          console.log(this.catalogo_monedas_api);
        }
      }
    )
  }

  select_fecha_contabilizacion(event:any): void {
    const validacion = event.value != "" && this.validator.filtroFecha(event.value); 
    this.asimilado_fecha_contabilizacion = validacion ? event.value : '';
    validacion ? this.validator.correctoInputRow(event) : this.validator.errorInputRow(event);
    console.log(this.asimilado_fecha_contabilizacion);
  }

  selectAsimilado(prov_data:any){
    var estMovFinanProveedor = document.getElementById("estMovFinanProveedor");
    const prv = this.catalogoProveedores.find((row: any) => row.token_cat_proveedores === prov_data.token_cat_proveedores);
    this.asimilado_token = typeof prv !== 'undefined' ? prv.token_cat_proveedores : '';
    this.asimilado_rfc = typeof prv !== 'undefined' ? prv.rfc_prov : '';
    this.asimilado_nombre = typeof prv !== 'undefined' ? prv.nombre : '';
    this.asimilado_regimen_fiscal = typeof prv !== 'undefined' ? prv.regimen_fiscal_descripcion : '';
    typeof prv !== 'undefined' ? this.validator.correctoSelectBrowser(estMovFinanProveedor) : this.validator.errorSelectBrowser(estMovFinanProveedor);
  }

  changePeriodoPagoAsimilado(event:any){
    var nomina_periodo_de = document.getElementById("nomina_periodo_de");
    if (this.rangoPeriodoPagoAsimilados && this.rangoPeriodoPagoAsimilados.length === 2) {
      const dateInicio = this.rangoPeriodoPagoAsimilados[0];
      const dateFin = this.rangoPeriodoPagoAsimilados[1];
      
      if (dateInicio && dateFin) {
        const validacionInicio = dateInicio && this.validator.filtroFecha(dateInicio.toISOString().split('T')[0]);
        const validacionFin = dateFin && this.validator.filtroFecha(dateFin.toISOString().split('T')[0]);
        if (validacionInicio && validacionFin) {
          // Guardamos en tus variables de nómina
          //this.modelNomina.periodo_inicio = dateInicio.toISOString().split('T')[0];
          //this.modelNomina.periodo_fin = dateFin.toISOString().split('T')[0];
    
          // Indicas al validador visual que está correcto
          this.validator.correctoInputRow(nomina_periodo_de);
        } else {
          // Si algo está mal, limpias y marcas error
          //this.modelNomina.periodo_inicio = '';
          //this.modelNomina.periodo_fin = '';
          this.validator.errorInputRow(nomina_periodo_de);
        }
      } else {
        this.validator.errorInputRow(nomina_periodo_de);
        return;
      }
    } else {
      // Si sólo hay una fecha o no hay nada
      //this.modelNomina.periodo_inicio = '';
      //this.modelNomina.periodo_fin = '';
      this.validator.errorInputRow(nomina_periodo_de);
    }
  }

  changeAsimiladoFechaPago(event:any){
    const validacion = event.value != "" && this.validator.filtroNum(event.value);
    //this.modelNomina.dias_trabajados = validacion ? event.value : 0.00;
    validacion ? this.validator.correctoInputRow(event) : this.validator.errorInputRow(event);
  }

  changeAsimiladoMoneda(event:any){
    const validacion = event.value != "" && this.validator.filtroNum(event.value);
    //this.modelNomina.dias_trabajados = validacion ? event.value : 0.00;
    validacion ? this.validator.correctoInputRow(event) : this.validator.errorInputRow(event);
  }

  keyupAsimiladoDiasPagados(event:any){
    const validacion = event.value != "" && this.validator.filtroNum(event.value);
    //this.modelNomina.dias_trabajados = validacion ? event.value : 0.00;
    validacion ? this.validator.correctoInputRow(event) : this.validator.errorInputRow(event);
  }

  keyupAsimiladoTotalDeducciones(event:any){
    const validacion = event.value != "" && this.validator.filtroNum(event.value);
    //this.modelNomina.total_deducciones = validacion ? event.value : 0.00;
    validacion ? this.validator.correctoInputRow(event) : this.validator.errorInputRow(event);
  }

  keyupAsimiladoTotalPercepciones(event:any){
    const validacion = event.value != "" && this.validator.filtroNum(event.value);
    //this.modelNomina.total_percepciones = validacion ? event.value : 0.00;
    validacion ? this.validator.correctoInputRow(event) : this.validator.errorInputRow(event);
  }

  get validaDatosNominaReport():Boolean{
    return false;
  }

  agregaEmpleadoNomina(){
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
      }
    });
  }

  keyupObservacionReporte(event:any){
    const validacion = event.value != "" && this.validator.filtroAlfaNumerico(event.value) && event.value.length >= 4;
    //this.nomina_observacion = validacion ? event.value : "";
    validacion ? this.validator.correctoInputRow(event) : this.validator.errorInputRow(event);
  }

  get validaRegistroAsimiladosReport():Boolean{
    return false;
  }

  registraNominaReporte():void{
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
        /*this.viewNewNominaFormulario = false;
        //nomina_total_en_especie
        let nomina_en_especie = this.lista_nomina_reportada.filter((row:any) => row.nomina_total_en_especie > 0 && row.nomina_total_en_especie > 0.00).map((row:any) => ({
          nomina_empleado_token: row.nomina_empleado_token,
          nomina_total_en_especie: row.nomina_total_en_especie,
          nomina_moneda: row.nomina_moneda
        }));
        this.nominaServ.registra_reporte_nomina(this.numero_de_nomina,this.nomina_fecha_contabilizacion,this.nomina_observacion,this.lista_nomina_reportada,nomina_en_especie).subscribe(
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

              this.viewNewNominaFormulario = true;
              this.numero_de_nomina = 0;
              //this.validator.limpiaInputRow(document.getElementById("new_nomina_numero"));
              this.nomina_observacion = "";
              //this.validator.limpiaInputRow(document.getElementById("new_nomina_observaciones"));
              this.lista_nomina_reportada = [];
              
              //this.centTrabModel = new centroTrabajoModelo('','','','',false,'','');
              this.relInterna.mensajeNominaRegistro("nomina_registrada");
              this.modelNomina = new nominaModelo(this.modelNomina.registro_patronal,'','','','','','',2,'','','0.00','0.00',0.00,0.00,0.00,0.00,0.00,0.00,0.00,0.00,0.00,0.00,0.00,0.00,0.00,0.00,0.00,0.00,0.00,0.00,0.00,0.00,0.00,0.00,0.00,0.00,0.00,0.00,0.00,0.00,0.00,0.00,0.00,0,'');//,0.00
              this.nomina_registro_patronal = null;
    
              this.borrarBorrador();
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
        );*/
      }
    });
  }
}
