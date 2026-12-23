import { ChangeDetectorRef, Component, OnDestroy, OnInit } from '@angular/core';
import { ValidatorServService } from '../../../../../../servicios/shared/forms/validator-serv.service';
import { TranslateService } from '@ngx-translate/core';
import Swal from 'sweetalert2';
import { NgxFileDropEntry } from 'ngx-file-drop';
import { EstablecimientosService } from '../../../../../../servicios/modulo_establecimientos/establecimientos';
import { ActFijosService } from '../../../../../../servicios/modulo_ssic_activos_registro/act-fijos.service';
import { Subject, takeUntil } from 'rxjs';
import { OrdenesRecepcionService } from '../../../../../../servicios/modulo_ssic_inventarios/ordenes-recepcion-service';

@Component({
  selector: 'invent_ordenes_recepcion',
  standalone: false,
  templateUrl: './ordenes_de_recepcion_catalogo.component.html',
  styleUrls: [
    '../../../../../../styles/datatable.css',
    '../../../../../../styles/input_group.css',
    '../../../../../../styles/buttons.css',
    '../../../../../../styles/modals.css',
    '../../../../../../styles/proveedores.css',
    '../../../../../../styles/collapsible.css',
    '../../../../../../styles/row.css',
    '../../../../../../styles/cards.css',
    '../../../../../../styles/encabezados.css',
    '../../../../../../styles/buscador.css',
    '../../../../../../styles/radioButtons.css',
    '../../../../../../styles/paginador.css',
    '../../../../../../styles/tabs.css',
    '../../../../../../styles/loading.css',
    '../../../../../../styles/listas_ps.css',
    '../../../../../../styles/landing.css',
    '../../../../../../styles/colores.css',
    '../../../../../../styles/field_header.css',
    '../../../../../../styles/switches.css',
    '../../../../../../styles/ubicaciones.css',
    '../../../../../../styles/navegador.css',
    '../../../inventarios.css',
    './ordenes_de_recepcion_catalogo.component.css'
  ]
})
export class InventariosOrdenesRecepcionComponent implements OnInit, OnDestroy {
  //recepción de articulos
  indicadorRecepcionOrdenes:'hoy'|'esta_semana'|'este_mes'|'mes_anterior'|'otras_fechas'|'all_partidas' = 'hoy';
  rangoPeriodoRecepcionOrdenes: Date[] | undefined;
  arrayOrdenesRecepcion:any = [];

  public ver_seccion_orden_recept_desglose:boolean = false;
  public desglose_orden_recept_uuid:string = "";
  public desglose_orden_recept_folio:string = "";

  private destruir$ = new Subject<void>();

  constructor(
    private recepcionServ: OrdenesRecepcionService,
    private validator:ValidatorServService,
    private translate:TranslateService,
    private actFijo: ActFijosService,
    private estabServ:EstablecimientosService,
    private cd: ChangeDetectorRef
  ){
  }

  ngOnInit(): void {
    this.listGeneralReceptCompras('hoy');
  }

  listGeneralReceptCompras(filtro: 'hoy'|'esta_semana'|'este_mes'|'mes_anterior'|'otras_fechas'|'all_partidas') {
    this.indicadorRecepcionOrdenes = filtro;
    let periodo_inicio = '';
    let periodo_fin = '';

    if (filtro == 'otras_fechas') {
      var ord_recep_otras_fechas = document.getElementById("ord_recep_otras_fechas");
      if (this.rangoPeriodoRecepcionOrdenes && this.rangoPeriodoRecepcionOrdenes.length === 2) {
        const dateInicio = this.rangoPeriodoRecepcionOrdenes[0];
        const dateFin = this.rangoPeriodoRecepcionOrdenes[1];
        if (dateInicio && dateFin) {
          const validacionInicio = this.validator.filtroFecha(dateInicio.toISOString().split('T')[0]);
          const validacionFin = this.validator.filtroFecha(dateFin.toISOString().split('T')[0]);
          if (validacionInicio && validacionFin) {
            periodo_inicio = dateInicio.toISOString().split('T')[0];
            periodo_fin = dateFin.toISOString().split('T')[0];
            this.validator.correctoInputRow(ord_recep_otras_fechas);
          } else {
            this.validator.errorInputRow(ord_recep_otras_fechas);
            return;
          }
        } else {
          this.validator.errorInputRow(ord_recep_otras_fechas);
          return;
        }
      } else {
        this.validator.errorInputRow(ord_recep_otras_fechas);
        return;
      }
    }
    
    this.recepcionServ.listaComprasRecepcionOrden(filtro,periodo_inicio,periodo_fin).pipe(takeUntil(this.destruir$)).subscribe({
      next: (response) => this.procesar_respuesta_ordrecep(response),
      error: (err) => this.error_alerta_ordrecep(err)
    });
  }

  procesar_respuesta_ordrecep(response: any){
    if (response.status === 'success') {
      this.arrayOrdenesRecepcion = response.ordenes;
      this.cd.detectChanges(); // Forzamos detección de cambios si es necesario
    } else {
      this.arrayOrdenesRecepcion = []; // O manejar mensaje de "sin datos"
    }
  }

  error_alerta_ordrecep(error: any){
    console.error('Error al cargar ordesnes de recepción:', error);
    this.arrayOrdenesRecepcion = [];
  }

  verDesgloseRecepcionYDevengacion(uuid_orden_recepcion:any,folio_recepcion:any){
    this.ver_seccion_orden_recept_desglose = true;
    this.desglose_orden_recept_uuid = uuid_orden_recepcion;
    this.desglose_orden_recept_folio = folio_recepcion;
  }

  ngOnDestroy() {
    this.destruir$.next();
    this.destruir$.complete();
  }
}
