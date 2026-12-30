import { ChangeDetectorRef, Component, NgZone, OnDestroy, OnInit } from '@angular/core';
import { ValidatorServService } from '../../../../../../servicios/shared/forms/validator-serv.service';
import { Subject, takeUntil } from 'rxjs';
import { OrdenesRecepcionService } from '../../../../../../servicios/modulo_ssic_inventarios/ordenes-recepcion-service';
import { Html5Qrcode } from 'html5-qrcode';

@Component({
  selector: 'invent_ordenes_recepcion',
  standalone: false,
  templateUrl: './ordenes_de_recepcion_catalogo.component.html',
  styleUrls: [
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

  //escaneo
  codigoLeido = '';
  error = '';
  buscando = false;
  escaneando = false;
  //articulo: ArticuloPorCodigo | null = null;

  private lectorQr: Html5Qrcode | null = null;
  private procesandoLectura = false;
  
  private buffer = '';
  private lastKeyTime = 0;
  public scan$ = new Subject<string>();
  private keydownListener = (e: KeyboardEvent) => this.handleKey(e);

  constructor(
    private recepcionServ: OrdenesRecepcionService,
    private validator:ValidatorServService,
    private ngZone: NgZone,
    private cd: ChangeDetectorRef
  ){
    this.ngZone.runOutsideAngular(() => {
      window.addEventListener('keydown', this.keydownListener);
    });
  }

  ngOnInit(): void {
    this.listGeneralReceptCompras('hoy');
  }

  private handleKey(event: KeyboardEvent): void {
    console.log("probando...");
    const now = Date.now();
    // Si pasan más de 50ms entre teclas, fue escritura manual; reinicia el buffer
    if (now - this.lastKeyTime > 50) {
      this.buffer = '';
    }
    this.lastKeyTime = now;

    if (event.key === 'Enter') {
      if (this.buffer.length > 2) {
        const code = this.buffer;
        this.buffer = '';
        this.ngZone.run(() => this.scan$.next(code));
      }
      return;
    }

    if (event.key.length === 1) {
      this.buffer += event.key;
    }
  }

  scanBarCodeArticuloOrdRecep(event: Event): void {
    const input = event.target as HTMLInputElement;
    const codigo = input.value.trim();

    if (codigo) {
      console.log('Código escaneado:', codigo);
      input.value = ''; // Limpia para el siguiente escaneo
      //this.leerProductoByBarCODE(codigo);
    }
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
    console.error('Error al obtener la información solicitada:', error);
    this.arrayOrdenesRecepcion = [];
  }

  verDesgloseRecepcionYDevengacion(uuid_orden_recepcion:any,folio_recepcion:any){
    this.ver_seccion_orden_recept_desglose = true;
    this.desglose_orden_recept_uuid = uuid_orden_recepcion;
    this.desglose_orden_recept_folio = folio_recepcion;
  }

  ngOnDestroy() {
    window.removeEventListener('keydown', this.keydownListener);
    this.scan$.complete();
    this.destruir$.next();
    this.destruir$.complete();
  }
}
