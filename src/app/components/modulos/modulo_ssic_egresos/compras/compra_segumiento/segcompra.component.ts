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