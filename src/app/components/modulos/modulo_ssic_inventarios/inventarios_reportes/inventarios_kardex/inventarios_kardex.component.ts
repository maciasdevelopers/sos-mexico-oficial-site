import { ChangeDetectorRef, Component, OnInit } from '@angular/core';
import { Usuarios } from '../../../../../modelos/Usuarios';
import { ValidatorServService } from '../../../../../servicios/validator-serv.service';
import { ProductosService } from '../../../../../servicios/ssic/productos.service';
import { ActFijosService } from '../../../../../servicios/ssic/act-fijos.service';
import { TranslateService } from '@ngx-translate/core';
import { MessageService } from 'primeng/api';

@Component({
  selector: 'app-kardex',
  templateUrl: './inventarios_kardex.component.html',
  standalone:false,
  styleUrls: [
    '../../../../../styles/listas_ps.css',
    '../../../../../styles/input_group.css',
    '../../../../../styles/file_input.css',
    '../../../../../styles/buttons.css',
    '../../../../../styles/modals.css',
    '../../../../../styles/cabecera.css',
    '../../../../../styles/clientes.css',
    '../../../../../styles/collapsible.css',
    '../../../../../styles/tabs.css',
    '../../../../../styles/cards.css',
    '../../../../../styles/row.css',
    '../../../../../styles/encabezados.css',
    '../../../../../styles/buscador.css',
    '../../../../../styles/radioButtons.css',
    '../../../../../styles/paginador.css',
    '../../../../../styles/loading.css',
    '../../../../../styles/dropdown.css',
    '../../../../../styles/landing.css',
    '../../../../../styles/loading.css',
    '../../../../../styles/colores.css',
    '../../../../../styles/explain.css',
    '../../../../../styles/navegador.css',
    '../../inventarios.css',
    './inventarios_kardex.component.css'
  ]
})
export class InventKardexComponent implements OnInit {
  public usuario: Usuarios;
  loading = false;
  
  listActivosKardex:any = [];
  indicadorActivosList:'hoy'|'esta_semana'|'este_mes'|'mes_anterior'|'otras_fechas'|'all_partidas' = 'hoy';
  rangoPeriodoActivos: Date[] | undefined;
  deprec_registradas_activo:any = [];
  public modal_activo_kardex_detalle: boolean = false;

  listaProductosKardex:any = [];
  indicadorProductosList:'hoy'|'esta_semana'|'este_mes'|'mes_anterior'|'otras_fechas'|'all_partidas' = 'hoy';
  rangoPeriodoProductos: Date[] | undefined;
  buscarProductosKardex:any = [];
  infoProductoKardex:any = [];
  public modal_producto_kardex_detalle: boolean = false;

  constructor(
    private validator:ValidatorServService,
    private actFijo: ActFijosService,
    private translate: TranslateService,
    private primeAlerts: MessageService,
    private productoServ: ProductosService,
    private cd: ChangeDetectorRef
  ) { 
    this.translate.setDefaultLang('en');
    this.usuario = new Usuarios(1,"","","","","","","",1,1,"","","","");
  }

  ngOnInit(): void {
    this.buscarProductosKardex = [
      'folio_prod',
			'producto',
			'familia',
			'clasificacion',
			'genero',
			'marca',
			'stock_actual',
			'stock_minimo_registrado',
			'stock_maximo_registrado',
			'metodo_costeo',
			'unidad_medida_entrada_clave',
			'unidad_medida_salida_clave',
			'moneda_aplicable_clave',
			'uso_producto',
			'num_serie',
			'num_lote',
			'importado',
			'sat_clave_code',
			'costo_aplicable',
			'cuenta_contable',
			'modulo_destino',
      'modulo_mostrador',
      'ventanas',
      'token_cat_productos',
      'authorized',
      'authorized_fecha',
      'utilizado'
    ];
    this.listActFijosKardex('hoy');
    this.listProductosKardex('hoy');
  }
  
  listActFijosKardex(filtro: 'hoy'|'esta_semana'|'este_mes'|'mes_anterior'|'otras_fechas'|'all_partidas') {
    this.indicadorActivosList = filtro;
    this.loading = true; // Recomendado activar loading

    switch (this.indicadorActivosList) {
      case "este_mes":
        this.actFijo.contabActFijosEsteMes().subscribe({
          next: (response) => this.procesar_respuesta_activo(response),
          error: (err) => this.error_alerta_activo(err)
        });
        break;
      case "mes_anterior":
        this.actFijo.contabActFijosMesAnterior().subscribe({
          next: (response) => this.procesar_respuesta_activo(response),
          error: (err) => this.error_alerta_activo(err)
        });
        break;
      case "otras_fechas":
        this.changeActivosPeriodos();
        break;
      case "all_partidas":
        this.actFijo.contabActFijosAllRegistros().subscribe({
          next: (response) => this.procesar_respuesta_activo(response),
          error: (err) => this.error_alerta_activo(err)
        });
        break;
      default:
        break;
    }
  }

  procesar_respuesta_activo(response: any){
    this.loading = false;
    if (response.status === 'success') {
      this.listActivosKardex = response.datosActivo;
      this.cd.detectChanges(); // Forzamos detección de cambios si es necesario
    } else {
      this.listActivosKardex = []; // O manejar mensaje de "sin datos"
    }
  }

  error_alerta_activo(error: any){
    this.loading = false;
    console.error('Error al cargar compras:', error);
    this.listActivosKardex = [];
  }

  changeActivosPeriodos(){
    var act_otras_fechas = document.getElementById("act_otras_fechas");
    if (this.rangoPeriodoActivos && this.rangoPeriodoActivos[1]) {
      const dateInicio = this.rangoPeriodoActivos[0];
      const dateFin = this.rangoPeriodoActivos[1];
      if (dateInicio && dateFin) {
        const data_fecha_inicio = dateInicio.toISOString().split('T')[0];
        const data_fecha_fin = dateFin.toISOString().split('T')[0];
        const validacionInicio = dateInicio && this.validator.filtroFecha(data_fecha_inicio);
        const validacionFin = dateFin && this.validator.filtroFecha(data_fecha_fin);
        if (validacionInicio && validacionFin) {
          this.actFijo.contabActFijosPeriodoFechas(data_fecha_inicio,data_fecha_fin).subscribe({
            next: (response) => this.procesar_respuesta_activo(response),
            error: (err) => this.error_alerta_activo(err)
          });
        } else {
          this.loading = false;
          this.validator.errorInputRow(act_otras_fechas);
        }
      } else {
        this.validator.errorInputRow(act_otras_fechas);
        return;
      }
    } else {
      this.loading = false;
      this.validator.errorInputRow(act_otras_fechas);
    }
  }

  verActivoFijoToDeprec(token_activof_unidad: any) {
    this.deprec_registradas_activo = [];
    this.actFijo.activoFijoDeprecionesRegistradas(token_activof_unidad).subscribe(
      response => {
        console.log(response);
        if (response.status == 'success') {
          this.deprec_registradas_activo = response.depreciaciones;
          this.modal_activo_kardex_detalle = true;
        }
      },
      error => {
        console.log(error);
      }
    );
  }

  listProductosKardex(filtro: 'hoy'|'esta_semana'|'este_mes'|'mes_anterior'|'otras_fechas'|'all_partidas') {
    this.indicadorProductosList = filtro;
    this.loading = true; // Recomendado activar loading

    switch (this.indicadorProductosList) {
      case "este_mes":
        this.productoServ.productosInventariosEsteMes().subscribe({
          next: (response) => this.procesar_respuesta_producto(response),
          error: (err) => this.error_alerta_producto(err)
        });
        break;
      case "mes_anterior":
        this.productoServ.productosInventariosMesAnterior().subscribe({
          next: (response) => this.procesar_respuesta_producto(response),
          error: (err) => this.error_alerta_producto(err)
        });
        break;
      case "otras_fechas":
        this.changeProductosPeriodos();
        break;
      case "all_partidas":
        this.productoServ.productosInventariosAllRegistros().subscribe({
          next: (response) => this.procesar_respuesta_producto(response),
          error: (err) => this.error_alerta_producto(err)
        });
        break;
      default:
        break;
    }
  }

  changeProductosPeriodos(){
    var act_otras_fechas = document.getElementById("act_otras_fechas");
    if (this.rangoPeriodoProductos && this.rangoPeriodoProductos[1]) {
      const dateInicio = this.rangoPeriodoProductos[0];
      const dateFin = this.rangoPeriodoProductos[1];
      if (dateInicio && dateFin) {
        const data_fecha_inicio = dateInicio.toISOString().split('T')[0];
        const data_fecha_fin = dateFin.toISOString().split('T')[0];
        const validacionInicio = dateInicio && this.validator.filtroFecha(data_fecha_inicio);
        const validacionFin = dateFin && this.validator.filtroFecha(data_fecha_fin);
        if (validacionInicio && validacionFin) {
          this.productoServ.productosInventariosPeriodoFechas(data_fecha_inicio,data_fecha_fin).subscribe({
            next: (response) => this.procesar_respuesta_producto(response),
            error: (err) => this.error_alerta_producto(err)
          });
        } else {
          this.loading = false;
          this.validator.errorInputRow(act_otras_fechas);
        }
      } else {
        this.validator.errorInputRow(act_otras_fechas);
        return;
      }
    } else {
      this.loading = false;
      this.validator.errorInputRow(act_otras_fechas);
    }
  }

  procesar_respuesta_producto(response: any){
    this.loading = false;
    if (response.status === 'success') {
      this.listaProductosKardex = response.listado;
      this.cd.detectChanges(); // Forzamos detección de cambios si es necesario
    } else {
      this.listaProductosKardex = []; // O manejar mensaje de "sin datos"
    }
  }

  error_alerta_producto(error: any){
    this.loading = false;
    console.error('Error al cargar compras:', error);
    this.listaProductosKardex = [];
  }

  verKardexProd(token_cat_productos:any){
    this.infoProductoKardex = [];
    this.productoServ.verKardexProducto(token_cat_productos).subscribe(
      response => {
        console.log(response);
        if (response.status == 'success') {
          this.infoProductoKardex = response.producto;
          this.modal_producto_kardex_detalle = true;
        }
      },
      error => {
        console.log(error);
      }
    );
  }
}
