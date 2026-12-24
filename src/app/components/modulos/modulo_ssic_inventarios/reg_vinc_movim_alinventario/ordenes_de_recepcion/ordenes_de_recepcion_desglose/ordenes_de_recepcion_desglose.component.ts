import { ChangeDetectorRef, Component, Input, NgZone, OnDestroy, OnInit } from '@angular/core';
import { ValidatorServService } from '../../../../../../servicios/shared/forms/validator-serv.service';
import { TranslateService } from '@ngx-translate/core';
import Swal from 'sweetalert2';
import { NgxFileDropEntry } from 'ngx-file-drop';
import { EstablecimientosService } from '../../../../../../servicios/modulo_establecimientos/establecimientos';
import { ActFijosService } from '../../../../../../servicios/modulo_ssic_activos_registro/act-fijos.service';
import { Subject, takeUntil } from 'rxjs';
import { OrdenesRecepcionService } from '../../../../../../servicios/modulo_ssic_inventarios/ordenes-recepcion-service';
import { Html5Qrcode } from 'html5-qrcode';

@Component({
  selector: 'invent_ordenes_recepcion_desglose',
  standalone: false,
  templateUrl: './ordenes_de_recepcion_desglose.component.html',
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
    './ordenes_de_recepcion_desglose.component.css'
  ]
})
export class InventOrdenesRecepDesgloseComponent implements OnInit, OnDestroy {
  public ordenRecepcionUuid:string = "";
  arrayDetalleCompra:any = [];
  productos_lista:any = [];
  activos_fijos_lista:any = [];
  
  servicios_lista:any = [];
  activos_diferidos_lista:any = [];

  //recepción de articulos
  indicadorRecepcionOrdenes:'hoy'|'esta_semana'|'este_mes'|'mes_anterior'|'otras_fechas'|'all_partidas' = 'hoy';
  rangoPeriodoRecepcionOrdenes: Date[] | undefined;
  arrayOrdenesRecepcion:any = [];

  public desglose_orden_recept_folio:string = "";
  public ver_seccion_orden_recept_desglose:boolean = false;
  establecimientos_registrados:any = [];
  establecimiento_ngm = null;

  public filesDevengacion: NgxFileDropEntry[] = [];
  public docsDevengacionAnexos:any [] = [];
  public docsDevengacionNames:any = [];
  public reem_saved:boolean = false;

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
    private translate:TranslateService,
    private actFijo: ActFijosService,
    private estabServ:EstablecimientosService,
    private ngZone: NgZone,
    private cd: ChangeDetectorRef
  ){
    this.ngZone.runOutsideAngular(() => {
      window.addEventListener('keydown', this.keydownListener);
    });
  }

  ngOnInit(): void {
    this.recargaEstablecimientos();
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

  @Input() set recepcion_uuid(valor: string){
    if (valor) {
      this.ordenRecepcionUuid = valor;
      this.arrayDetalleCompra = [];
      this.compraDesgloseRecepcion();
    }
  }

  recargaEstablecimientos(){
    this.estabServ.listaEstablecimientoscomplete().subscribe(
      response => {
        //console.log(response.status);
        if (response.status == 'success') {
          this.establecimientos_registrados = response.listaEstablecimientos;
          //console.log(this.establecimientos_registrados);
        }
      },
      error =>{
        console.log(error);
      }
    )
  }

  compraDesgloseRecepcion(){
    this.arrayDetalleCompra = [];
    this.recepcionServ.detalleOrdenRecepcion(this.ordenRecepcionUuid).subscribe(
      response => {
        if (response.status == 'success') {
          this.arrayDetalleCompra = response.compras;
          //this.rfcProveedor = response.compras[0]['rfc'];
          //console.log(response.compras[0]['validaTimerFact']);
          //console.log(this.arrayDetalleCompra);
          this.arrayDetalleCompra.forEach((row:any) => {
            this.productos_lista = row.productos;
            this.activos_fijos_lista = row.activos_fijos;
            this.servicios_lista = row.servicios;
            this.activos_diferidos_lista = row.activos_diferidos;
          });
        }
      },
      error => {
        console.log(error);
      }
    );
  }
  
  //productos
  scanBarCodeArticuloOrdRecep(event: Event): void {
    const input = event.target as HTMLInputElement;
    const codigo = input.value.trim();

    if (codigo) {
      console.log('Código escaneado:', codigo);
      input.value = ''; // Limpia para el siguiente escaneo
      //this.leerProductoByBarCODE(codigo);
    }
  }
  
  productoFechaCont(event:any,prodList:any){
    const validacion = event.value != '' && this.validator.filtroFecha(event.value) && prodList;
    prodList.prod_recep_fecha_contabilizacion = validacion ? event.value : '';
    validacion ? this.validator.correctoInputRow(event) : this.validator.errorInputRow(event);
  }

  productoEsLoPedido(event:any,prodList:any){
    prodList.lo_pedido = event.value == 'si' ? true : false;
  }
  
  productoLlegoATiempo(event:any,prodList:any){
    prodList.llegoTiempo = event.value == 'si' ? true : false;
  }

  productoLlegoEnBuenEstado(event:any,prodList:any){
    prodList.buenEstado = event.value == 'si' ? true : false;
  }

  productoCalidadEsperada(event:any,prodList:any){
    prodList.calidadRecepcion = event.value == 'si' ? true : false;
  }
    
  productoObservaciones(event:any,prodList:any){
    const validacion = event.value != '' && this.validator.filtroAlfaNumerico(event.value);
    prodList.observaciones = validacion ? event.value : '';
    validacion ? this.validator.correctoInputRow(event) : this.validator.errorInputRow(event);
  }
    
  productoValidateCheck(prodList:any): boolean {
    return prodList.lo_pedido != null && prodList.llegoTiempo != null && prodList.buenEstado != null && prodList.calidadRecepcion != null && prodList.observaciones != null;
  }

  productoCheckRecep(event:any,prodList:any){
    prodList.checked_recept = event.value == 'si' ? true : false;      
    prodList.recept = event.value == 'si' ? 'true' : 'false';
  }

  productoEstablecimiento(opcion:any,prodList:any){
    var recept_estab = document.getElementById('new_ord_recept_estab_'+prodList.token_articulo);
    const estab = this.establecimientos_registrados.find((row:any) => row.estab_folio === opcion.estab_folio);
    const validacion = opcion.estab_folio != '' && this.validator.filtroAlfaNumerico(opcion.estab_folio) && typeof estab !== 'undefined'; 
    prodList.establecimiento = validacion ? estab.token_establecimiento : '';
    validacion ? this.validator.correctoSelectBrowser(recept_estab) : this.validator.errorSelectBrowser(recept_estab);
  }

  productoValidaRegistroRecep(prodList:any): boolean {
    return prodList.lo_pedido != null && prodList.llegoTiempo != null && prodList.buenEstado != null && prodList.calidadRecepcion != null && prodList.observaciones != null && (prodList.recept == 'false' || (prodList.recept == 'true' && prodList.establecimiento != ""));
  }

  productoGuardaRecepcion(uuid_orden_recepcion:any,token_compras:any,prodList:any){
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
        this.recepcionServ.guardarRecepcionProductos(uuid_orden_recepcion,token_compras,prodList).subscribe(
          response => {
            let translate_response = this.translate.instant(response.message);
            if (response.status == 'success') {
              Swal.fire({
                position:'center',
                icon: 'success',
                title: translate_response,
                showConfirmButton:false,
                timer: 3000
              })
              this.compraDesgloseRecepcion();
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
          error => {
            console.log(error);
          }
        );
      }
    })
  }
  
//activos fijos
  scanBarCodeActivoFijoOrdRecep(event: Event): void {
    const input = event.target as HTMLInputElement;
    const codigo = input.value.trim();

    if (codigo) {
      console.log('Código escaneado:', codigo);
      input.value = ''; // Limpia para el siguiente escaneo
      //this.leerProductoByBarCODE(codigo);
    }
  }

  activoFijoFechaCont(event:any,actfList:any){
    const validacion = event.value != '' && this.validator.filtroFecha(event.value) && actfList;
    actfList.act_ivo_recep_fecha_contabilizacion = validacion ? event.value : '';
    validacion ? this.validator.correctoInputRow(event) : this.validator.errorInputRow(event);
  }

  activoFijoEsLoPedido(event:any,actfList:any){
    actfList.lo_pedido = event.value == 'si' ? true : false;
  }
  
  activoFijoLlegoATiempo(event:any,actfList:any){
    actfList.llegoTiempo = event.value == 'si' ? true : false;
  }

  activoFijoLlegoEnBuenEstado(event:any,actfList:any){
    actfList.buenEstado = event.value == 'si' ? true : false;
  }

  activoFijoCalidadEsperada(event:any,actfList:any){
    actfList.calidadRecepcion = event.value == 'si' ? true : false;
  }
    
  activoFijoFoliadoSerie(event:any,actfList:any) {
    //console.log(event.value);
    const validacion = event.value != "" && this.validator.filtroAlfaNumerico(event.value) && actfList;
    actfList.unidad_serie = validacion ? event.value : "";
    validacion ? this.validator.correctoInputRow(event) : this.validator.errorInputRow(event);
    //console.log(actfList);
  }

  activoFijoFoliadoOtros(event:any,actfList:any) {
    //console.log(event.value);
    const validacion = event.value != "" && this.validator.filtroAlfaNumerico(event.value) && actfList;
    actfList.unidad_otros = validacion ? event.value : "";
    validacion ? this.validator.correctoInputRow(event) : this.validator.errorInputRow(event);
    //console.log(actfList);
  }

  activoFijoObservacionesFinales(event:any,actfList:any){
    const validacion = event.value != '' && this.validator.filtroAlfaNumerico(event.value);
    actfList.observaciones = validacion ? event.value : '';
    validacion ? this.validator.correctoInputRow(event) : this.validator.errorInputRow(event);
  }
    
  activoFijoCheckValida(actfList:any): boolean {
    return actfList.lo_pedido != null && actfList.llegoTiempo != null && actfList.buenEstado != null && actfList.calidadRecepcion != null && actfList.observaciones != null;
  }

  activoFijoCheckRecept(event:any,actfList:any){
    actfList.checked_recept = event.value == 'si' ? true : false;      
    actfList.recept = event.value == 'si' ? 'true' : 'false';
  }

  activoFijoEstablecimiento(opcion:any,actfList:any){
    //console.log(opcion);
    var recept_estab = document.getElementById('new_ord_recept_estab_'+actfList.token_activof_unidad);
    const estab = this.establecimientos_registrados.find((row:any) => row.estab_folio === opcion.estab_folio);
    const validacion = opcion.estab_folio != '' && this.validator.filtroAlfaNumerico(opcion.estab_folio) && typeof estab !== 'undefined'; 
    actfList.establecimiento = validacion ? estab.token_establecimiento : '';
    validacion ? this.validator.correctoSelectBrowser(recept_estab) : this.validator.errorSelectBrowser(recept_estab);
    //console.log(actfList.establecimiento)
  }

  activoFijoValidaRegistroRecep(actfList:any): boolean {
    return !actfList.recibido && actfList.lo_pedido != null && actfList.llegoTiempo != null && actfList.buenEstado != null && actfList.calidadRecepcion != null && actfList.observaciones != null && (actfList.recept == 'false' || (actfList.recept == 'true' && actfList.establecimiento != ""));
  }

  activoFijoGuardaRecepcion(uuid_orden_recepcion:any,token_compras:any,actfList:any){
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
        //console.log(actfList.token_activof_unidad);
        const art_activo = this.activos_fijos_lista.filter((row:any) => row.token_activof_unidad === actfList.token_activof_unidad);//token_activof_unidad
        this.actFijo.guardarRecepcionActivos(token_compras,art_activo).subscribe(
          response => {
            let translate_response = this.translate.instant(response.message);
            if (response.status == 'success') {
              Swal.fire({
                position:'center',
                icon: 'success',
                title: translate_response,
                showConfirmButton:false,
                timer: 3000
              })
              this.compraDesgloseRecepcion();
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
          error => {
            console.log(error);
          }
        );
      }
    })
  }

  ngOnDestroy() {
    window.removeEventListener('keydown', this.keydownListener);
    this.scan$.complete();
    this.destruir$.next();
    this.destruir$.complete();
  }
}
