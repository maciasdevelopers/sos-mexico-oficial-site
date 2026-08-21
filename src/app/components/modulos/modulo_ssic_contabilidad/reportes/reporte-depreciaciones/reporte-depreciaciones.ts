import { ChangeDetectorRef, Component, Input, OnInit } from '@angular/core';
import { TranslateService } from '@ngx-translate/core';
import { ExcelColumnas } from '../../../../../interfaces/ExcelColumnas';
import { DescargaExcel } from '../../../../../servicios/descarga-excel';
import { ValidatorServService } from '../../../../../servicios/validator-serv.service';

@Component({
  selector: 'app-reporte-depreciaciones',
  standalone: false,
  templateUrl: './reporte-depreciaciones.html',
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
export class ReporteDepreciaciones implements OnInit {
  @Input() dataList: any[] = [];
  indicadorPeriodo: 'hoy' | 'esta_semana' | 'este_mes' | 'mes_anterior' | 'otras_fechas' | 'all_partidas' = 'hoy';
  rangoPeriodo: Date[] | undefined;
  searchFields: string[] = ['folio', 'activo'];

  constructor(
    public validator: ValidatorServService,
    private translate: TranslateService,
    private servXlsx: DescargaExcel,
    private cd: ChangeDetectorRef
  ) {}

  ngOnInit(): void {}

  verReportes(filtro: 'hoy' | 'esta_semana' | 'este_mes' | 'mes_anterior' | 'otras_fechas' | 'all_partidas') {
    this.indicadorPeriodo = filtro;
  }

  descargaExcel() {
    const columnas: ExcelColumnas[] = [
      { label: 'Folio', field: 'folio', align: 'left' },
      { label: 'Activo', field: 'activo', align: 'left' }
    ];
    this.servXlsx.descarga_xlsx_documento(this.dataList, columnas, 'Depreciaciones', 'depreciaciones.xlsx');
  }
}
