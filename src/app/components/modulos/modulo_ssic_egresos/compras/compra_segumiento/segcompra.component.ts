import { Component,OnInit, ElementRef, Renderer2, ViewChild, Input, ChangeDetectorRef, OnDestroy } from '@angular/core';
import { Usuarios } from '../../../../../modelos/Usuarios';
import { ComprasServService } from '../../../../../servicios/ssic/compras-serv.service';
import Swal from 'sweetalert2';
import { ValidatorServService } from '../../../../../servicios/validator-serv.service';
import { TranslateService } from '@ngx-translate/core';
import { ComunicacionInternaService } from '../../../../../servicios/comunicacion-interna.service';
import { FormBuilder, FormGroup, NgForm } from '@angular/forms';
import { ExcelColumnas } from '../../../../../interfaces/ExcelColumnas';
import { DescargaExcel } from '../../../../../servicios/descarga-excel';
import { EstablecimientosService } from '../../../../../servicios/establecimientos';
import { Subject, takeUntil } from 'rxjs';

@Component({
  selector: 'app_interno_egresos_sequimiento_compras',
  templateUrl: './segcompra.component.html',
  standalone:false,
  styleUrls: [
    '../../../../../styles/listas_ps.css',
    '../../../../../styles/datatable.css',
    '../../../../../styles/dropdown.css',
    '../../../../../styles/tabs.css',
    '../../../../../styles/input_group.css',
    '../../../../../styles/file_input.css',
    '../../../../../styles/buttons.css',
    '../../../../../styles/modals.css',
    '../../../../../styles/cabecera.css',
    '../../../../../styles/cards.css',
    '../../../../../styles/clientes.css',
    '../../../../../styles/collapsible.css',
    '../../../../../styles/row.css',
    '../../../../../styles/encabezados.css',
    '../../../../../styles/buscador.css',
    '../../../../../styles/radioButtons.css',
    '../../../../../styles/paginador.css',
    '../../../../../styles/landing.css',
    '../../../../../styles/colores.css',
    '../../../../../styles/div_explain.css',
    '../../../../../styles/switches.css',
    '../../egresos.css',
    './segcompra.component.css'
  ],
  //providers: [RequisicionesService,ServClientesService]
})
export class SeguimientoComprasComponent implements OnInit, OnDestroy {
  public usuario: Usuarios;

  //establecimientos
  arrayEstablecCompras:any = [];



  globalFilterValue: string = '';
  totalRecords = 0;
  loading = false;

  //recepción de articulos
  listaOrdenesRecepcion:any = [];

  //prorrateos
  arrayProrrateos:any = [];
  tokenComprasProrrateo: any = null;
  verDialogoProrrateo: boolean = false;

  //compras programadas
  searchComprasProgramadas:any = [];
  arrayComprasProgramadas:any = [];

  //Descuentos
  listaDescuentos:any = [];

  //Devoluciones
  public tipo_devolucion:string = "";
  public compra_selected:string = "";
  public observaciones:string = "";
  listaDevoluciones:any = [];
  seccionDevolucionDesglose:string = "";
  



  arrayDetalleCompra:any = [];
  public proveedor_selected:string = "";
  public establecimiento_selected:string = "";
  arrayArticulos:any = [];







  //notas de crédito
  notaForm:FormGroup;
  
  private destruir$ = new Subject<void>();

  constructor(
    private validator:ValidatorServService,
    private _comprServ: ComprasServService,
    private translate:TranslateService,
    private relInterna:ComunicacionInternaService,
    private servXlsx:DescargaExcel,
    private estabServ:EstablecimientosService,
    private cd: ChangeDetectorRef, 
    private fb: FormBuilder
  ) {
    this.translate.setDefaultLang('en');
    this.usuario = new Usuarios(1,"","","","","","","",1,1,"","","","");
    this.notaForm = this.fb.group({
      numero: ['BON0000000012'],
      fecha: ['2023-10-27'],
      tipo: ['Directa'],
      rfc: ['XXX010101000'],
      nombre: ['ESCUELA KEMPER URGATE SA DE CV'],
      calle: [''],
      numeroExt: ['124'],
      numeroInt: ['601'],
      colonia: [''],
      cp: ['01030'],
      poblacion: ['Ciudad de México'],
      pais: ['México'],
      regimenFiscal: ['616'],
      cliente: ['19'],
      pedido: [''],
      esquema: ['0'],
      descuento: ['0'],
      descuentoFinanciero: ['0'],
      vendedor: [''],
      comision: ['0'],
      entrega: ['2023-10-27'],
      moneda: ['1'],
      tipoCambio: ['1.000000'],
      almacen: ['1'],
      productos: this.fb.array([
        this.fb.group({
          cantidad: ['1'],
          producto: ['SERV-DESC'],
          unidad: ['No aplic'],
          claveSAT: ['8411150'],
          desc1: ['0'],
          desc2: ['0'],
          desc3: ['0'],
          ieps: ['0'],
          retISR: ['0'],
          retIVA: ['0'],
          iva: ['16'],
          comision: ['0'],
          costo: ['0'],
          precioUnitario: ['10'],
          subtotal: ['10']
        })
      ])
    });
  }

  ngOnInit(): void {
    //this.listaComprasPagadas();
    //this.listaComprasRecibeFacturaDespues();
    //this.listandoOrdenesRecepcionCompras();
    //this.listarProrrateosCompras();
    //this.getListaComprasPriodicas();
    //this.listarDescuentosCompras();
    //this.listarDevolucionesCompras();
    //this.recargaEstablecimientos();

    this.searchComprasProgramadas = ['folio_prod','producto','periodicidadCompra','repeticionPeriodo','tipoPeriodo','fechaFinPeriodo','tipo_variabilidad','importe_minimo',
      'importe_maximo','folio_compra','fecha_registro_compra','forma_pago','metodo_pago','recibeFactura','compra_moneda','compra_a_credito','proveedor_folio','proveedor_nombre','importe_total_compra'];
  }

  cambioDeSeccion(tabIndex: string | number){
    const index_tabla = tabIndex.toString();
    switch (index_tabla) {
      case '1':  break;
      case '2':  break;
      case '3':  break;
      case '4':  break;
      case '5':  break;
      case '6':  break;
      case '7': if (this.arrayComprasProgramadas.length === 0) this.getListaComprasPriodicas(); break;
      case '8': if (this.listaDescuentos.length === 0) this.listarDescuentosCompras(); break;
      case '9': if (this.listaDevoluciones.length === 0) this.listarDevolucionesCompras(); break;
      default:
        break;
    }
  }



  recargaEstablecimientos(){
    this.estabServ.listaEstablecimientoscomplete().subscribe(
      response => {
        console.log(response.status);
        if (response.status == 'success') {
          this.arrayEstablecCompras = response.listaEstablecimientos;
          console.log(this.arrayEstablecCompras);
        }
      },
      error =>{
        console.log(error);
      }
    )
  }

  //compras programadas
  getListaComprasPriodicas(){
    this._comprServ.getListaComprasPeriodicas().subscribe(
      response => {
        if (response.status == 'success') {
          console.log(response);
          this.arrayComprasProgramadas = response.compras;
        }
      },
      error => {
        console.log(error);
      }
    );
  }

  //Descuentos
  listarDescuentosCompras(){
    this._comprServ.listaComprasDevoluciones().subscribe(
      response => {
        if (response.status == 'success') {
          this.listaDescuentos = response.compras;
          console.log(this.listaDescuentos);
        }
      },
      error => {
        console.log(error);
      }
    );
  }

  //Descuentos y devoluciones
  seleccionaTipoDevolucion(event:any){
    const validacion = event.value != "" && this.validator.filtroAlfaNumerico(event.value);
    this.tipo_devolucion = validacion ? event.value : '';
    validacion ? this.validator.correctoInputRow(event) : this.validator.errorInputRow(event);
  }

  seleccionaCompraDevolucion(event:any){
    //const buy = this.arrayComprasGeneral.find((row:any) => row.folio_compra === event.value);
    //const validacion = event.value != "" && this.validator.filtroAlfaNumerico(event.value);
    //this.compra_selected = validacion ? buy.token_compras : '';
    //validacion ? this.validator.correctoInputRow(event) : this.validator.errorInputRow(event);
    //validacion ? this.compraDesgloseDevolucion(buy.token_compras) : null;
  }

  compraDesgloseDevolucion(token_compras:any){
    this._comprServ.detalleComprasAutorizadas(token_compras).subscribe(
      response => {
        if (response.status == 'success') {
          console.log(response.compras);
          this.arrayDetalleCompra = response.compras;
          response.compras.forEach((row:any) => {
            this.proveedor_selected = row.proveedor_token;
            this.arrayArticulos = row.articulos;
            console.log(this.arrayArticulos);
          });
        }
      },
      error => {
        console.log(error);
      }
    );
  }

  cantidadCompraArticulo(event:any,token_articulo:any,token_detcompra:any){
    const art = this.arrayArticulos.find((row:any) => row.token_articulo === token_articulo && row.token_detcompra === token_detcompra);
    art.cantidad = event.value;
    const validacion = event.value != "" && this.validator.filtroNum(event.value) == true && typeof art !== 'undefined' && art.cantidad <= art.cantidad_background;
    validacion ? this.validator.correctoInputRow(event) : this.validator.errorInputRow(event);
  }

  validaObservaciones(event:any){
    const validacion = event.value != '' && this.validator.filtroAlfaNumerico(event.value); 
    this.observaciones = validacion ? event.value : '';
    validacion ? this.validator.correctoInputRow(event) : this.validator.errorInputRow(event);
  }

  validateCheckDevolucion(token_articulo:any,token_detcompra:any): boolean {
    const art = this.arrayArticulos.find((row:any) => row.token_articulo === token_articulo && row.token_detcompra === token_detcompra);
    const validacion_cant = art.cantidad != 0 && this.validator.filtroNum(art.cantidad) == true && typeof art !== 'undefined' && art.cantidad <= art.cantidad_background;
    return art.lo_pedido != null && art.llegoTiempo != null && art.buenEstado != null && art.calidadRecepcion != null && art.observaciones != null && validacion_cant;
  }

  seleccionaCompraArticulo(event:any,token_articulo:any,token_detcompra:any) {
    const art = this.arrayArticulos.find((row:any) => row.token_articulo === token_articulo && row.token_detcompra === token_detcompra);
    art.seleccionado = event.checked ? true : false;
    console.log(art);
  }

  validaEstablecimientoDevolucion(event:any){
    const estab = this.arrayEstablecCompras.find((row:any) => row.estab_folio === event.value);
    const validacion = event.value != '' && this.validator.filtroAlfaNumerico(event.value); 
    this.establecimiento_selected = validacion ? estab.token_establecimiento : '';
    validacion ? this.validator.correctoInputRow(event) : this.validator.errorInputRow(event);
  }

  get validaDevolucionRegistro():Boolean{
    const validacion_tipo_devolucion = this.tipo_devolucion != "" && this.validator.filtroAlfaNumerico(this.tipo_devolucion) == true;
    const validacion_compra_selected = this.compra_selected != "";
    const validacion_proveedor_selected = this.proveedor_selected != "";
    const validacion_articulo_selected = this.arrayArticulos.filter((row:any) => row.seleccionado === true);
    const validacion_establecimiento_selected = this.establecimiento_selected != '';
    const validacion_observaciones = this.observaciones != '';
    return validacion_tipo_devolucion && validacion_compra_selected && validacion_proveedor_selected && validacion_articulo_selected.length > 0 && validacion_establecimiento_selected && validacion_observaciones;
  }

  registraDevolucion(){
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
        this._comprServ.comprasRegistrarDevolucion(
          this.tipo_devolucion,
          this.compra_selected,
          this.proveedor_selected,
          this.arrayArticulos.filter((row:any) => row.seleccionado === true),
          this.establecimiento_selected,
          this.observaciones,
        ).subscribe(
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
              location.reload();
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

  listarDevolucionesCompras(){
    this._comprServ.listaComprasDevoluciones().subscribe(
      response => {
        if (response.status == 'success') {
          this.listaDevoluciones = response.compras;
          console.log(this.listaDevoluciones);
        }
      },
      error => {
        console.log(error);
      }
    );
  }

  abreDesgloseDevoluciones(row:any){
    this.seccionDevolucionDesglose = this.seccionDevolucionDesglose === row ? null : row;
  }

  autorizaDevolucion(token_compras_devoluciones:any){
    Swal.fire({
      title: this.translate.instant("swal_attenc"),
      text: this.translate.instant("swal_update"),
      icon: 'warning',
      confirmButtonColor: '#388E3C',
      confirmButtonText: this.translate.instant("swal_yes_update"),
      showCancelButton: true,
      cancelButtonColor: '#D32F2F',
      cancelButtonText: this.translate.instant("swal_cancel"),
    }).then((result) => {
      if (result.isConfirmed) {
        this._comprServ.autorizarComprasDevoluciones(token_compras_devoluciones).subscribe(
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
        )
      }
    })
  }

  cancelaDevolucion(token_compras_devoluciones:any){
    Swal.fire({
      title: this.translate.instant("swal_attenc"),
      text: this.translate.instant("swal_update"),
      icon: 'warning',
      confirmButtonColor: '#388E3C',
      confirmButtonText: this.translate.instant("swal_yes_update"),
      showCancelButton: true,
      cancelButtonColor: '#D32F2F',
      cancelButtonText: this.translate.instant("swal_cancel"),
    }).then((result) => {
      if (result.isConfirmed) {
        this._comprServ.cancelarComprasDevoluciones(token_compras_devoluciones).subscribe(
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
        )
      }
    })
  }

  //notas de crédito
  guardarNota() {
    console.log(this.notaForm.value);
  }


















  ngOnDestroy() {
    this.destruir$.next();
    this.destruir$.complete();
  }
}