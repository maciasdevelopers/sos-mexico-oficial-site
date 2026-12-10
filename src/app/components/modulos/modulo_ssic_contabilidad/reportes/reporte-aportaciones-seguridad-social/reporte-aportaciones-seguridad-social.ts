import { ChangeDetectorRef, Component, Input, OnInit } from '@angular/core';
import { TranslateService } from '@ngx-translate/core';
import { ExcelColumnas } from '../../../../../interfaces/ExcelColumnas';
import { DescargaExcel } from '../../../../../servicios/descarga-excel';
import { ValidatorServService } from '../../../../../servicios/validator-serv.service';
import { ContabilidadReportesService } from '../../../../../servicios/ssic/contabilidad-reportes-service';
import { SentinelArkManager } from '../../../../../servicios/sentinel-ark-manager';
import { ComunicacionInternaService } from '../../../../../servicios/comunicacion-interna.service';

@Component({
  selector: 'app-reporte-aportaciones-seguridad-social',
  standalone: false,
  templateUrl: './reporte-aportaciones-seguridad-social.html',
  styleUrls: [
    '../../../../../styles/loading.css',
    '../../../../../styles/listas_ps.css',
    '../../../../../styles/datatable.css',
    '../../../../../styles/dropdown.css',
    '../../../../../styles/input_group.css',
    '../../../../../styles/buttons.css',
    '../../../../../styles/cards.css',
    '../../../../../styles/row.css',
    '../../../../../styles/encabezados.css',
    '../../../../../styles/paginador.css',
    '../../../../../styles/colores.css',
    '../../contabilidad.css',
    '../reporte-de-contabilidad/reporte-de-contabilidad.css'
  ]
})
export class ReporteAportacionesSeguridadSocial implements OnInit {
  @Input() dataList: any[] = [];
  reporteContabilidadIMSSCFDI:any = [];
  indicadorPeriodo:'hoy'|'esta_semana'|'este_mes'|'mes_anterior'|'otras_fechas'|'all_partidas' = 'hoy';
  rangoPeriodo: Date[] | undefined;
  searchFields: string[] = ['folio', 'concepto'];

  constructor(
    private reportes_cont_serv:ContabilidadReportesService,
    private sentinela: SentinelArkManager,
    public validator:ValidatorServService,
    private translate:TranslateService,
    private servXlsx: DescargaExcel,
    private cd: ChangeDetectorRef,
    private relInterna: ComunicacionInternaService,
  ) {}

  ngOnInit(): void {}

  verReportes(filtro: 'hoy' | 'esta_semana' | 'este_mes' | 'mes_anterior' | 'otras_fechas' | 'all_partidas') {
    this.indicadorPeriodo = filtro;
    let periodo_inicio = '';
    let periodo_fin = '';

    if (filtro == 'otras_fechas') {
      var report_aport_seg_otras_fechas = document.getElementById("report_aport_seg_otras_fechas");
      if (this.rangoPeriodo && this.rangoPeriodo[1]) {
        const dateInicio = this.rangoPeriodo[0];
        const dateFin = this.rangoPeriodo[1];
        if (dateInicio && dateFin) {
          const validacionInicio = this.validator.filtroFecha(dateInicio.toISOString().split('T')[0]);
          const validacionFin = this.validator.filtroFecha(dateFin.toISOString().split('T')[0]);
          if (validacionInicio && validacionFin) {
            periodo_inicio = dateInicio.toISOString().split('T')[0];
            periodo_fin = dateFin.toISOString().split('T')[0];
            this.validator.correctoInputRow(report_aport_seg_otras_fechas);
          } else {
            this.validator.errorInputRow(report_aport_seg_otras_fechas);
          }
        } else {
          this.validator.errorInputRow(report_aport_seg_otras_fechas);
          return;
        }
      } else {
        this.validator.errorInputRow(report_aport_seg_otras_fechas);
      }
    }

    this.reportes_cont_serv.reporte_de_imss_cfdi(filtro,periodo_inicio,periodo_fin).subscribe({
      next: (response) => this.procesarRespuestaAcree(response),
      error: (err) => this.manejarErrorAcree(err)
    });
  }

  private procesarRespuestaAcree(response: any) {
    if (response.status === 'success') {
      //console.log(response);
      this.reporteContabilidadIMSSCFDI = response.reporte_general;
      this.cd.detectChanges();
    } else {
      this.reporteContabilidadIMSSCFDI = [];
    }
  }

  private manejarErrorAcree(error: any) {
    console.error('Error al cargar declaraciones:', error);
    this.reporteContabilidadIMSSCFDI = [];
  }

  descargaExcel() {
    const columnas: ExcelColumnas[] = [
      { label: 'Folio', field: 'folio', align: 'left' },
      { label: 'Concepto', field: 'concepto', align: 'left' }
    ];
    this.servXlsx.descarga_xlsx_documento(this.dataList, columnas, 'Aportaciones de seguridad social', 'aportaciones_seguridad_social.xlsx');
  }
}
