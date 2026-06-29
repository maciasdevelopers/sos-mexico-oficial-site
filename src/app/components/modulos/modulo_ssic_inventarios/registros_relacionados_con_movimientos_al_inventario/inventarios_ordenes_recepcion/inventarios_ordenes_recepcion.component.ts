import { ChangeDetectorRef, Component, OnDestroy, OnInit } from '@angular/core';
import { ComprasServService } from '../../../../../servicios/ssic/compras-serv.service';
import { DireccionesService } from '../../../../../servicios/ssic/direcciones.service';
import { ValidatorServService } from '../../../../../servicios/validator-serv.service';
import { TranslateService } from '@ngx-translate/core';
import Swal from 'sweetalert2';
import { NgxFileDropEntry } from 'ngx-file-drop';
import { EstablecimientosService } from '../../../../../servicios/establecimientos';
import { ActFijosService } from '../../../../../servicios/ssic/act-fijos.service';
import { Subject, takeUntil } from 'rxjs';

@Component({
  selector: 'app_interno_egresos_compras_ordenes_recepcion',
  standalone: false,
  
  templateUrl: './inventarios_ordenes_recepcion.component.html',
  styleUrls: [
    '../../../../../styles/datatable.css',
    '../../../../../styles/input_group.css',
    '../../../../../styles/buttons.css',
    '../../../../../styles/modals.css',
    '../../../../../styles/proveedores.css',
    '../../../../../styles/collapsible.css',
    '../../../../../styles/row.css',
    '../../../../../styles/cards.css',
    '../../../../../styles/encabezados.css',
    '../../../../../styles/buscador.css',
    '../../../../../styles/radioButtons.css',
    '../../../../../styles/paginador.css',
    '../../../../../styles/tabs.css',
    '../../../../../styles/loading.css',
    '../../../../../styles/listas_ps.css',
    '../../../../../styles/landing.css',
    '../../../../../styles/colores.css',
    '../../../../../styles/explain.css',
    '../../../../../styles/switches.css',
    '../../../../../styles/ubicaciones.css',
    '../../../../../styles/navegador.css',
    '../../inventarios.css',
    './inventarios_ordenes_recepcion.component.css'
  ]
})
export class InventariosOrdenesRecepcionComponent implements OnInit, OnDestroy {
  //recepción de articulos
  indicadorRecepcionOrdenes:'hoy'|'esta_semana'|'este_mes'|'mes_anterior'|'otras_fechas'|'all_partidas' = 'hoy';
  rangoPeriodoRecepcionOrdenes: Date[] | undefined;
  arrayOrdenesRecepcion:any = [];

  public desglose_orden_recept_folio:string = "";
  public ver_seccion_orden_recept_desglose:boolean = false;
  arrayDetalleCompra:any = [];
  establecimientos_registrados:any = [];
  establecimiento_ngm = null;
  productos_lista:any = [];
  servicios_lista:any = [];
  activos_fijos_lista:any = [];
  activos_diferidos_lista:any = [];

  public filesDevengacion: NgxFileDropEntry[] = [];
  public docsDevengacionAnexos:any [] = [];
  public docsDevengacionNames:any = [];
  public reem_saved:boolean = false;

  private destruir$ = new Subject<void>();

  constructor(
    private _comprServ: ComprasServService,
    private _almService:DireccionesService,
    private validator:ValidatorServService,
    private translate:TranslateService,
    private actFijo: ActFijosService,
    private estabServ:EstablecimientosService,
    private cd: ChangeDetectorRef
  ){
    this.translate.setDefaultLang('en');
  }

  ngOnInit(): void {
    this.listGeneralReceptCompras('hoy');
    this.recargaEstablecimientos();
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
    
    this._comprServ.listaComprasRecepcionOrden(filtro,periodo_inicio,periodo_fin).pipe(takeUntil(this.destruir$)).subscribe({
      next: (response) => this.procesar_respuesta_activo(response),
      error: (err) => this.error_alerta_activo(err)
    });
  }

  procesar_respuesta_activo(response: any){
    if (response.status === 'success') {
      this.arrayOrdenesRecepcion = response.ordenes;
      this.cd.detectChanges(); // Forzamos detección de cambios si es necesario
    } else {
      this.arrayOrdenesRecepcion = []; // O manejar mensaje de "sin datos"
    }
  }

  error_alerta_activo(error: any){
    console.error('Error al cargar ordesnes de recepción:', error);
    this.arrayOrdenesRecepcion = [];
  }

  recargaEstablecimientos(){
    this.estabServ.listaEstablecimientoscomplete().subscribe(
      response => {
        console.log(response.status);
        if (response.status == 'success') {
          this.establecimientos_registrados = response.listaEstablecimientos;
          console.log(this.establecimientos_registrados);
        }
      },
      error =>{
        console.log(error);
      }
    )
  }

  verDesgloseRecepcionYDevengacion(uuid_orden_recepcion:any,folio_recepcion:any){
    this.ver_seccion_orden_recept_desglose = true;
    this.desglose_orden_recept_folio = folio_recepcion;
    this.arrayDetalleCompra = [];
    this.compraDesgloseRecepcionYDevengacion(uuid_orden_recepcion);
  }

  compraDesgloseRecepcionYDevengacion(uuid_orden_recepcion:any){
    this.arrayDetalleCompra = [];
    this._comprServ.detalleComprasRecepcionYDevengacion(uuid_orden_recepcion).subscribe(
      response => {
        if (response.status == 'success') {
          this.arrayDetalleCompra = response.compras;
          //this.rfcProveedor = response.compras[0]['rfc'];
          //console.log(response.compras[0]['validaTimerFact']);
          console.log(this.arrayDetalleCompra);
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
    console.log(prodList)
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
        this._comprServ.guardarRecepcionProductos(token_compras,prodList).subscribe(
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
              this.compraDesgloseRecepcionYDevengacion(uuid_orden_recepcion);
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

//servicios
  validaFechaDevengado(event:any,token_activof_unidad:any,token_detcompra:any){
    const serv = this.servicios_lista.find((row:any) => row.token_activof_unidad === token_activof_unidad && row.token_detcompra === token_detcompra);
    const validacion = event.value != "" && this.validator.filtroFecha(event.value) == true && typeof serv !== 'undefined'; 
    serv.fecha_devengado = validacion ? event.value : '';
    validacion ? this.validator.correctoInputRow(event) : this.validator.errorInputRow(event);
  }

  observacionesServKeyup(event:any,token_activof_unidad:any,token_detcompra:any){
    const validacion = event.value != '' && this.validator.filtroAlfaNumerico(event.value);
    const serv = this.servicios_lista.find((row:any) => row.token_activof_unidad === token_activof_unidad && row.token_detcompra === token_detcompra);
    serv.observaciones = validacion ? event.value : '';
  }

  validateRegistroDevengar(token_activof_unidad:any,token_detcompra:any): boolean {
    const serv = this.servicios_lista.find((row:any) => row.token_activof_unidad === token_activof_unidad && row.token_detcompra === token_detcompra);
    return serv.fecha_devengado != '' && serv.observaciones != '';
  }

  public droppedDevenFiles(files: NgxFileDropEntry[],token_activof_unidad:any) {
    const art = this.servicios_lista.find((row:any) => row.token_activof_unidad === token_activof_unidad);
    let archivosPendientes = 0;
    art.archivos_cargados_names = [];
    art.archivos_cargados_files = [];
    for (let i = 0; i < files.length; i++) {
      const droppedFile = files[i]
      // Is it a file?
      if (droppedFile.fileEntry.isFile) {
        const fileEntry = droppedFile.fileEntry as FileSystemFileEntry;
        archivosPendientes++; // sumamos uno cada que empezamos a procesar uno
        fileEntry.file((file: File) => {
          var nameFile = file.name;
          if (file.size <= 2000000 && this.validator.filtroTipoArchivo(file.type) == true) {
            art.archivos_cargados_names.push({"typoElement":this.validator.devuelveTipoArchivo(file.type),"nameFile":nameFile});
            art.archivos_cargados_files.push(file);
          } else {
            let mensajeError = '';
            if (file.size > 2000000) {mensajeError = 'El archivo '+nameFile+' excede el tamaño permitido (2MB)';}
            if (this.validator.filtroTipoArchivo(file.type) == false) {mensajeError = 'El archivo '+nameFile+' debe ser en formato pdf, xml, png o jpg';}
            Swal.fire({
              position:'top-end',
              icon: 'warning',
              title: mensajeError,
              showConfirmButton:false,
              timer: 3000
            })
            archivosPendientes--;
            return;
          }
        });
      } else {
        // It was a directory (empty directories are added, otherwise only files)
        const fileEntry = droppedFile.fileEntry as FileSystemDirectoryEntry;
        console.log(droppedFile.relativePath, fileEntry);
      }
    }
    console.log("docsDevengacionAnexos.length "+this.docsDevengacionAnexos.length);
  }

  public fileOverDevenFiles(event:any){
    console.log(event);
  }

  public fileLeaveDevenFiles(event:any){
    console.log(event);
  }

  deleteAnexosDevenFiles(posicion:any,token_activof_unidad:any) {
    const art = this.servicios_lista.find((row:any) => row.token_activof_unidad === token_activof_unidad);
    Swal.fire({
      title: this.translate.instant("swal_attenc"),
      text: "¿Desea eliminar el archivo Seleccionedo?",
      icon: 'question',
      confirmButtonColor: '#388E3C',
      confirmButtonText: this.translate.instant("swal_yes_delete"),
      showCancelButton: true,
      cancelButtonColor: '#D32F2F',
      cancelButtonText: this.translate.instant("swal_cancel"),
    }).then(
      (result) => {
        if (result.isConfirmed) {
          art.archivos_cargados_names.splice(posicion,1);
          art.archivos_cargados_files.splice(posicion,1);
          this.filesDevengacion.splice(posicion,1);
          console.log(this.docsDevengacionAnexos.length);
        }
      }
    );
  }

  guardaDevengacionServicio(uuid_orden_recepcion:any,token_compras:any,token_detcompra:any,token_activof_unidad:any){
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
        const serv = this.servicios_lista.filter((row:any) => row.token_activof_unidad === token_activof_unidad && row.token_detcompra === token_detcompra);

        // Acumuladores de archivos
        let archivos_files: File[] = [];
        let archivos_names: any[] = [];

        // Recolectar todos los archivos
        serv.forEach((serv:any) => {
          if (Array.isArray(serv.archivos_cargados_files)) {
            archivos_files.push(...serv.archivos_cargados_files);
          }

          if (Array.isArray(serv.archivos_cargados_names)) {
            archivos_names.push(...serv.archivos_cargados_names);
          }
        });

        this._comprServ.guardarDevengacionServicio(token_compras,serv,archivos_files,archivos_names).subscribe(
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
              this.listGeneralReceptCompras(this.indicadorRecepcionOrdenes);
              if (this.servicios_lista.length > 1) {
                this.compraDesgloseRecepcionYDevengacion(uuid_orden_recepcion);
              } else {
                this.arrayDetalleCompra = [];
                this.servicios_lista = [];
              }
              this.filesDevengacion = [];
              this.docsDevengacionAnexos = [];
              this.docsDevengacionNames = [];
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
    console.log(event.value);
    const validacion = event.value != "" && this.validator.filtroAlfaNumerico(event.value) && actfList;
    actfList.unidad_serie = validacion ? event.value : "";
    validacion ? this.validator.correctoInputRow(event) : this.validator.errorInputRow(event);
    console.log(actfList);
  }

  activoFijoFoliadoOtros(event:any,actfList:any) {
    console.log(event.value);
    const validacion = event.value != "" && this.validator.filtroAlfaNumerico(event.value) && actfList;
    actfList.unidad_otros = validacion ? event.value : "";
    validacion ? this.validator.correctoInputRow(event) : this.validator.errorInputRow(event);
    console.log(actfList);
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
    console.log(opcion);
    var recept_estab = document.getElementById('new_ord_recept_estab_'+actfList.token_activof_unidad);
    const estab = this.establecimientos_registrados.find((row:any) => row.estab_folio === opcion.estab_folio);
    const validacion = opcion.estab_folio != '' && this.validator.filtroAlfaNumerico(opcion.estab_folio) && typeof estab !== 'undefined'; 
    actfList.establecimiento = validacion ? estab.token_establecimiento : '';
    validacion ? this.validator.correctoSelectBrowser(recept_estab) : this.validator.errorSelectBrowser(recept_estab);
    console.log(actfList.establecimiento)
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
        console.log(actfList.token_activof_unidad);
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
              this.compraDesgloseRecepcionYDevengacion(uuid_orden_recepcion);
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

//activos diferidos
  activoDiferidoFechaDevengado(event:any,token_activof_unidad:any,token_detcompra:any){
    const dif = this.activos_diferidos_lista.find((row:any) => row.token_activof_unidad === token_activof_unidad && row.token_detcompra === token_detcompra);
    const validacion = event.value != "" && this.validator.filtroFecha(event.value) == true && typeof dif !== 'undefined';
    dif.fecha_devengado = validacion ? event.value : '';
    validacion ? this.validator.correctoInputRow(event) : this.validator.errorInputRow(event);
  }

  activoDiferidoObservaciones(event:any,token_activof_unidad:any,token_detcompra:any){
    const validacion = event.value != '' && this.validator.filtroAlfaNumerico(event.value);
    const dif = this.activos_diferidos_lista.find((row:any) => row.token_activof_unidad === token_activof_unidad && row.token_detcompra === token_detcompra);
    dif.observaciones = validacion ? event.value : '';
  }

  activoDiferidoValidateRegistroDevengar(token_activof_unidad:any,token_detcompra:any): boolean {
    const dif = this.activos_diferidos_lista.find((row:any) => row.token_activof_unidad === token_activof_unidad && row.token_detcompra === token_detcompra);
    return dif.fecha_devengado != '' && dif.observaciones != '';
  }

  public activoDiferidoDroppedDevenFiles(files: NgxFileDropEntry[],token_activof_unidad:any) {
    const art = this.activos_diferidos_lista.find((row:any) => row.token_activof_unidad === token_activof_unidad);
    let archivosPendientes = 0;
    art.archivos_cargados_names = [];
    art.archivos_cargados_files = [];
    for (let i = 0; i < files.length; i++) {
      const droppedFile = files[i]
      // Is it a file?
      if (droppedFile.fileEntry.isFile) {
        const fileEntry = droppedFile.fileEntry as FileSystemFileEntry;
        archivosPendientes++; // sumamos uno cada que empezamos a procesar uno
        fileEntry.file((file: File) => {
          var nameFile = file.name;
          if (file.size <= 2000000 && this.validator.filtroTipoArchivo(file.type) == true) {
            art.archivos_cargados_names.push({"typoElement":this.validator.devuelveTipoArchivo(file.type),"nameFile":nameFile});
            art.archivos_cargados_files.push(file);
          } else {
            let mensajeError = '';
            if (file.size > 2000000) {mensajeError = 'El archivo '+nameFile+' excede el tamaño permitido (2MB)';}
            if (this.validator.filtroTipoArchivo(file.type) == false) {mensajeError = 'El archivo '+nameFile+' debe ser en formato pdf, xml, png o jpg';}
            Swal.fire({
              position:'top-end',
              icon: 'warning',
              title: mensajeError,
              showConfirmButton:false,
              timer: 3000
            })
            archivosPendientes--;
            return;
          }
        });
      } else {
        // It was a directory (empty directories are added, otherwise only files)
        const fileEntry = droppedFile.fileEntry as FileSystemDirectoryEntry;
        console.log(droppedFile.relativePath, fileEntry);
      }
    }
    console.log("docsDevengacionAnexos.length "+this.docsDevengacionAnexos.length);
  }

  public activoDiferidoFileOverDevenFiles(event:any){
    console.log(event);
  }

  public activoDiferidoFileLeaveDevenFiles(event:any){
    console.log(event);
  }

  activoDiferidoDeleteAnexosFiles(posicion:any,token_activof_unidad:any) {
    const art = this.activos_diferidos_lista.find((row:any) => row.token_activof_unidad === token_activof_unidad);
    Swal.fire({
      title: this.translate.instant("swal_attenc"),
      text: "¿Desea eliminar el archivo Seleccionedo?",
      icon: 'question',
      confirmButtonColor: '#388E3C',
      confirmButtonText: this.translate.instant("swal_yes_delete"),
      showCancelButton: true,
      cancelButtonColor: '#D32F2F',
      cancelButtonText: this.translate.instant("swal_cancel"),
    }).then(
      (result) => {
        if (result.isConfirmed) {
          art.archivos_cargados_names.splice(posicion,1);
          art.archivos_cargados_files.splice(posicion,1);
          this.filesDevengacion.splice(posicion,1);
          console.log(this.docsDevengacionAnexos.length);
        }
      }
    );
  }

  activoDiferidoGuardaDevengacion(uuid_orden_recepcion:any,token_compras:any,token_detcompra:any,token_activof_unidad:any){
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
        const dif = this.activos_diferidos_lista.filter((row:any) => row.token_activof_unidad === token_activof_unidad && row.token_detcompra === token_detcompra);

        // Acumuladores de archivos
        let archivos_files: File[] = [];
        let archivos_names: any[] = [];

        // Recolectar todos los archivos
        dif.forEach((dif:any) => {
          if (Array.isArray(dif.archivos_cargados_files)) {
            archivos_files.push(...dif.archivos_cargados_files);
          }

          if (Array.isArray(dif.archivos_cargados_names)) {
            archivos_names.push(...dif.archivos_cargados_names);
          }
        });

        this._comprServ.guardarDevengacionServicio(token_compras,dif,archivos_files,archivos_names).subscribe(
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
              this.listGeneralReceptCompras(this.indicadorRecepcionOrdenes);
              if (this.activos_diferidos_lista.length > 1) {
                this.compraDesgloseRecepcionYDevengacion(uuid_orden_recepcion);
              } else {
                this.arrayDetalleCompra = [];
                this.activos_diferidos_lista = [];
              }
              this.filesDevengacion = [];
              this.docsDevengacionAnexos = [];
              this.docsDevengacionNames = [];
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
    this.destruir$.next();
    this.destruir$.complete();
  }
}
