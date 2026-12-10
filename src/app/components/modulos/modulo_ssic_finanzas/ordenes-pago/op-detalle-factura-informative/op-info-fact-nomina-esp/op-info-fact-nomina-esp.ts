import { ChangeDetectorRef, Component, Input, OnChanges, SimpleChanges } from '@angular/core';
import { SSICReembolsosService } from '../../../../../../servicios/ssic/ssic_reembolsos.service';
import { TranslateService } from '@ngx-translate/core';
import { ComprasServService } from '../../../../../../servicios/ssic/compras-serv.service';
import { SentinelArkManager } from '../../../../../../servicios/sentinel-ark-manager';
import Swal from 'sweetalert2';
import { SessionContextService } from '../../../../../../servicios/session-context';
import { DomSanitizer } from '@angular/platform-browser';
import xmlFormat from 'xml-formatter';
import { UsuariosService } from '../../../../../../servicios/soporte/usuarios/serv_user.service';
import { NominaService } from '../../../../../../servicios/ssic/nomina-service';
import { nominaTotalesModelo } from '../../../../../../modelos/nominas/nominaTotalesModelo';
import numeral from 'numeral';

@Component({
  selector: 'fnzs_op_detalle_factura_nomina_especie',
  standalone: false,
  templateUrl: './op-info-fact-nomina-esp.html',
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
    './op-info-fact-nomina-esp.css',
  ]
})
export class OpDetalleFactNomiESP implements OnChanges{
  public identidad: any;
  @Input() factura_token: string = '';

  public isLoading: boolean = false;
  data_nominas_especie: any = [];
  data_nominas_especie_desglose: any = [];
  nomina_busqueda_filtro: any = [];
  public nomina_totales: nominaTotalesModelo;
  public nominas_especie_info_view: boolean = false;

  constructor(
    private nominaServ: NominaService,
    private translate: TranslateService,
    private buyServ: ComprasServService,
    private sanitizer: DomSanitizer,
    private sessionContext: SessionContextService,
    private userServ: UsuariosService,
    private sentinela: SentinelArkManager,
    private cdRef: ChangeDetectorRef
  ) {
    this.identidad = this.sentinela.getIdentifUsuario();
    this.nomina_totales = new nominaTotalesModelo('0.00', '0.00', '0.00', '0.00', '0.00', '0.00', '0.00', '0.00', '0.00', '0.00', '0.00', '0.00', '0.00', '0.00', '0.00', '0.00', '0.00', '0.00', '0.00', '0.00', '0.00', '0.00', '0.00', '0.00', '0.00', '0.00', '0.00', '0.00', '0.00', '0.00', '0.00', '0.00', '0.00', '0.00', '0.00');
  }

  ngOnInit(): void {
    this.nomina_busqueda_filtro = [
      'nomina_clave',
      'nomina_empleado_token',
      'nomina_empleado_nombre',
      'nomina_dias_trabajados',
      'nomina_sueldo',
      'nomina_otras_percepciones',
      'nomina_total_percepciones',
      'nomina_neto_pagado',
      'nomina_total_en_especie',
      'nomina_salario_por_hora',
      'nomina_total_imss',
      'nomina_horas_por_dia',
      'nomina_total_isr',
      'nomina_subsidio_empleo',
      'nomina_otras_deducciones',
      'nomina_total_deducciones',
      'nomina_total_efectivo',
      'nomina_empleado_nss',
      'nomina_empleado_rfc',
      'nomina_empleado_curp',
      'nomina_salario_diario',
      'nomina_salario_integrado',
      'nomina_dias_jornada',
      'nomina_empleado_fecha_alta',
      'nomina_faltas'
    ];
  }

  ngOnChanges(changes: SimpleChanges): void {
    const cambioFactura = changes['factura_token'];
    if (cambioFactura) {
      if (this.factura_token) {
        //console.log(this.factura_token);
        this.nominas_especie_info_view = false;
        this.nominaServ.nominaEspecieDesgloseCompleto(this.factura_token).subscribe({
          next: (resp) => {
            //console.log(resp);
            if (resp.status === 'success') {
              this.nominas_especie_info_view = true;
              this.data_nominas_especie = resp.reporte_nomina;
              //console.log(this.data_nominas_especie);
              this.data_nominas_especie.forEach((row:any) => {
                this.data_nominas_especie_desglose = row.desglose_completo;
              });
              this.calculaNominaTotales();
            } else {
              this.mostrarNotificacion(resp.message, 'warning');
            }
            this.isLoading = false;
          },
          error: () => this.isLoading = false
        });
      }
    }
  }
  
  calculaNominaTotales() {
    var totales_nomi_salario_diario = 0;
    var totales_nomi_salario_integrado = 0;
    var totales_nomi_dias_trabajados = 0;
    var totales_nomi_faltas = 0;
    var totales_nomi_sueldo = 0;
    var totales_nomi_horas_extras_dobles = 0;
    var totales_nomi_aguinaldo = 0;
    var totales_nomi_horas_extras_triples = 0;
    var totales_nomi_vacaciones = 0;
    var totales_nomi_prima_vacacional = 0;
    var totales_nomi_reparto_de_utilidades = 0;
    var totales_nomi_despensa = 0;
    var totales_nomi_premios_de_asistencia = 0;
    var totales_nomi_premios_de_puntualidad = 0;
    var totales_nomi_prima_dominical = 0;
    var totales_nomi_bno_extra_x_comision_otro_edo = 0;
    var totales_nomi_indemnizacion = 0;
    var totales_nomi_prima_de_antiguedad = 0;
    var totales_nomi_isr_ajustado_por_subsidio = 0;
    var totales_nomi_total_isr = 0;
    var totales_nomi_total_imss = 0;
    var totales_nomi_credito_fonacot = 0;
    var totales_nomi_credito_infonavit = 0;
    var totales_nomi_subsidio_empleo = 0;
    //var totales_nomi_subsidio_empleo_aplicado = 0;
    var totales_nomi_otras_percepciones = 0;
    var totales_nomi_total_percepciones = 0;
    var totales_nomi_otras_deducciones = 0;
    var totales_nomi_total_deducciones = 0;
    var totales_nomi_total_efectivo = 0;
    var totales_nomi_total_en_especie = 0;
    var totales_nomi_neto_pagado = 0;
    var totales_nomi_salario_por_hora = 0;
    var totales_nomi_horas_por_dia = 0;
    var totales_nomi_u_t_laboradas = 0;

    this.data_nominas_especie_desglose.forEach((nom: any) => {
      totales_nomi_salario_diario += parseFloat(nom.nomina_salario_diario) || 0;
      totales_nomi_salario_integrado += parseFloat(nom.nomina_salario_integrado) || 0;
      totales_nomi_dias_trabajados += parseFloat(nom.nomina_dias_trabajados) || 0;
      totales_nomi_faltas += parseFloat(nom.nomina_faltas) || 0;
      totales_nomi_sueldo += parseFloat(nom.nomina_sueldo) || 0;
      totales_nomi_horas_extras_dobles += parseFloat(nom.nomina_horas_extras_dobles) || 0;
      totales_nomi_aguinaldo += parseFloat(nom.nomina_aguinaldo) || 0;
      totales_nomi_horas_extras_triples += parseFloat(nom.nomina_horas_extras_triples) || 0;
      totales_nomi_vacaciones += parseFloat(nom.nomina_vacaciones) || 0;
      totales_nomi_prima_vacacional += parseFloat(nom.nomina_prima_vacacional) || 0;
      totales_nomi_reparto_de_utilidades += parseFloat(nom.nomina_reparto_de_utilidades) || 0;
      totales_nomi_despensa += parseFloat(nom.nomina_despensa) || 0;
      totales_nomi_premios_de_asistencia += parseFloat(nom.nomina_premios_de_asistencia) || 0;
      totales_nomi_premios_de_puntualidad += parseFloat(nom.nomina_premios_de_puntualidad) || 0;
      totales_nomi_prima_dominical += parseFloat(nom.nomina_prima_dominical) || 0;
      totales_nomi_bno_extra_x_comision_otro_edo += parseFloat(nom.nomina_bno_extra_x_comision_otro_edo) || 0;
      totales_nomi_indemnizacion += parseFloat(nom.nomina_indemnizacion) || 0;
      totales_nomi_prima_de_antiguedad += parseFloat(nom.nomina_prima_de_antiguedad) || 0;
      totales_nomi_isr_ajustado_por_subsidio += parseFloat(nom.nomina_isr_ajustado_por_subsidio) || 0;
      totales_nomi_total_isr += parseFloat(nom.nomina_total_isr) || 0;
      totales_nomi_total_imss += parseFloat(nom.nomina_total_imss) || 0;
      totales_nomi_credito_fonacot += parseFloat(nom.nomina_credito_fonacot) || 0;
      totales_nomi_credito_infonavit += parseFloat(nom.nomina_credito_infonavit) || 0;
      totales_nomi_subsidio_empleo += parseFloat(nom.nomina_subsidio_empleo) || 0;
      //totales_nomi_subsidio_empleo_aplicado += parseFloat(nom.nomina_subsidio_empleo_aplicado) || 0;
      totales_nomi_otras_percepciones += parseFloat(nom.nomina_otras_percepciones) || 0;
      totales_nomi_total_percepciones += parseFloat(nom.nomina_total_percepciones) || 0;
      totales_nomi_otras_deducciones += parseFloat(nom.nomina_otras_deducciones) || 0;
      totales_nomi_total_deducciones += parseFloat(nom.nomina_total_deducciones) || 0;
      totales_nomi_total_efectivo += parseFloat(nom.nomina_total_efectivo) || 0;
      totales_nomi_total_en_especie += parseFloat(nom.nomina_total_en_especie) || 0;
      totales_nomi_neto_pagado += parseFloat(nom.nomina_neto_pagado) || 0;
      totales_nomi_salario_por_hora += parseFloat(nom.nomina_salario_por_hora) || 0;
      totales_nomi_horas_por_dia += parseFloat(nom.nomina_horas_por_dia) || 0;
    });

    this.nomina_totales.salario_diario = numeral(totales_nomi_salario_diario).format('0,0.' + '0'.repeat(2));
    this.nomina_totales.salario_integrado = numeral(totales_nomi_salario_integrado).format('0,0.' + '0'.repeat(2));
    this.nomina_totales.dias_trabajados = totales_nomi_dias_trabajados.toString();
    this.nomina_totales.faltas = totales_nomi_faltas.toString();
    this.nomina_totales.sueldo = numeral(totales_nomi_sueldo).format('0,0.' + '0'.repeat(2));
    this.nomina_totales.horas_extras_dobles = numeral(totales_nomi_horas_extras_dobles).format('0,0.' + '0'.repeat(2));
    this.nomina_totales.aguinaldo = numeral(totales_nomi_aguinaldo).format('0,0.' + '0'.repeat(2));
    this.nomina_totales.horas_extras_triples = numeral(totales_nomi_horas_extras_triples).format('0,0.' + '0'.repeat(2));
    this.nomina_totales.vacaciones = numeral(totales_nomi_vacaciones).format('0,0.' + '0'.repeat(2));
    this.nomina_totales.prima_vacacional = numeral(totales_nomi_prima_vacacional).format('0,0.' + '0'.repeat(2));
    this.nomina_totales.reparto_de_utilidades = numeral(totales_nomi_reparto_de_utilidades).format('0,0.' + '0'.repeat(2));
    this.nomina_totales.despensa = numeral(totales_nomi_despensa).format('0,0.' + '0'.repeat(2));
    this.nomina_totales.premios_de_asistencia = numeral(totales_nomi_premios_de_asistencia).format('0,0.' + '0'.repeat(2));
    this.nomina_totales.premios_de_puntualidad = numeral(totales_nomi_premios_de_puntualidad).format('0,0.' + '0'.repeat(2));
    this.nomina_totales.prima_dominical = numeral(totales_nomi_prima_dominical).format('0,0.' + '0'.repeat(2));
    this.nomina_totales.bno_extra_x_comision_otro_edo = numeral(totales_nomi_bno_extra_x_comision_otro_edo).format('0,0.' + '0'.repeat(2));
    this.nomina_totales.indemnizacion = numeral(totales_nomi_indemnizacion).format('0,0.' + '0'.repeat(2));
    this.nomina_totales.prima_de_antiguedad = numeral(totales_nomi_prima_de_antiguedad).format('0,0.' + '0'.repeat(2));
    this.nomina_totales.isr_ajustado_por_subsidio = numeral(totales_nomi_isr_ajustado_por_subsidio).format('0,0.' + '0'.repeat(2));
    this.nomina_totales.total_isr = numeral(totales_nomi_total_isr).format('0,0.' + '0'.repeat(2));
    this.nomina_totales.total_imss = numeral(totales_nomi_total_imss).format('0,0.' + '0'.repeat(2));
    this.nomina_totales.credito_fonacot = numeral(totales_nomi_credito_fonacot).format('0,0.' + '0'.repeat(2));
    this.nomina_totales.credito_infonavit = numeral(totales_nomi_credito_infonavit).format('0,0.' + '0'.repeat(2));
    this.nomina_totales.subsidio_empleo = numeral(totales_nomi_subsidio_empleo).format('0,0.' + '0'.repeat(2));
    //this.nomina_totales.subsidio_empleo_aplicado = numeral(totales_nomi_subsidio_empleo_aplicado).format('0,0.'+'0'.repeat(2));
    this.nomina_totales.otras_percepciones = numeral(totales_nomi_otras_percepciones).format('0,0.' + '0'.repeat(2));
    this.nomina_totales.total_percepciones = numeral(totales_nomi_total_percepciones).format('0,0.' + '0'.repeat(2));
    this.nomina_totales.otras_deducciones = numeral(totales_nomi_otras_deducciones).format('0,0.' + '0'.repeat(2));
    this.nomina_totales.total_deducciones = numeral(totales_nomi_total_deducciones).format('0,0.' + '0'.repeat(2));
    this.nomina_totales.total_efectivo = numeral(totales_nomi_total_efectivo).format('0,0.' + '0'.repeat(2));
    this.nomina_totales.total_en_especie = numeral(totales_nomi_total_en_especie).format('0,0.' + '0'.repeat(2));
    this.nomina_totales.neto_pagado = numeral(totales_nomi_neto_pagado).format('0,0.' + '0'.repeat(2));
    this.nomina_totales.salario_por_hora = numeral(totales_nomi_salario_por_hora).format('0,0.' + '0'.repeat(2));
    this.nomina_totales.horas_por_dia = numeral(totales_nomi_horas_por_dia).format('0,0.' + '0'.repeat(2));
    //this.nomina_totales.u_t_laboradas
  }

  private mostrarNotificacion(msg: string, icon: any = 'success') {
    Swal.fire({
      icon,
      title: this.translate.instant(msg),
      position: 'top-end',
      showConfirmButton: false,
      timer: 3000
    });
  }
}
