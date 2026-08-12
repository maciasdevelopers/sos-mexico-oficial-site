import { ChangeDetectorRef, Component, Input, OnDestroy, OnInit } from '@angular/core';
import { ValidatorServService } from '../../../../../servicios/validator-serv.service';
import { ComprasServService } from '../../../../../servicios/ssic/compras-serv.service';
import { LogisticaService } from '../../../../../servicios/ssic/logistica-service';
import { TranslateService } from '@ngx-translate/core';
import { ComunicacionInternaService } from '../../../../../servicios/comunicacion-interna.service';
import { DescargaExcel } from '../../../../../servicios/descarga-excel';
import { logisticaCompraModelo } from '../../../../../modelos/logistica/logisticaCompraModelo';
import Swal from 'sweetalert2';
import { NgxFileDropEntry, FileSystemFileEntry } from 'ngx-file-drop';
import { ConnectableObservable, Subscription } from 'rxjs';
import { MessageService } from 'primeng/api';
import { FormArray, FormBuilder, FormGroup, Validators } from '@angular/forms';
import { CountryISO } from 'ngx-material-intl-tel-input';
import { CFDIService } from '../../../../../servicios/xml/cfdi.service';
import { MonedasService } from '../../../../../servicios/monedas.service';

export interface ArticuloAsignado {
  id_transb_art: number;
  token_detcompra: string;
  articulo_name: string;
  cantidad_transitar: number;
  unidad_medida?: string;
  direccion_completa?: string;
}

export interface PaqueteForm {
  tracking_number: string;     // Número de guía/QR único (ej. PKG-MX-001)
  tipo_empaque: string;        // 'caja', 'saca', 'pale', 'contenedor', etc.
  peso_kg?: number;
  volumen_m3?: number;
  articulos: ArticuloAsignado[]; // Artículos que se metieron a este paquete
}

export interface TransporteForm {
  tipo_transporte: string;
  operador_nombre: string;
  operador_telefono: string;
  identificador_principal: string;
  identificador_secundario: string;
  direccion_origen: string;
  direccion_destino_especifica?: string;
  destino_es_entrega_final: boolean;
  
  // 🟢 Artículos asignados a nivel contable/comercial en la unidad
  articulos_seleccionados: ArticuloAsignado[]; 

  // 📦 pa_quetes físicos generados para esta unidad
  paquetes: PaqueteForm[]; 
}

@Component({
  selector: 'logistica_continuar_ruta',
  standalone: false,
  templateUrl: './logistica-continuar-ruta-component.html',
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
    '../../../../../styles/explain.css',
    '../../../../../styles/switches.css',
    '../../../../../styles/navegador.css',
    '../../egresos.css',
    './logistica-continuar-ruta-component.css'
  ]
})
export class LogisticaContinuarRutaComponent implements OnInit, OnDestroy{
  public logistica_seguimiento_token:string = "";
  listaCFDICartaPorteUUID: any = [];
  // Variables de control de la vista (similares a tu entorno actual)
  public view_form_inicio_logistica: boolean = false;
  //Subscription
  private subs: Subscription = new Subscription();
  //modelo de datos
  public logisticBuyModel:logisticaCompraModelo;
  //transito
  transito_detalle: any = [];
  transito_puntos: any = [];
  public requiere_reempaque_manual: boolean = false;
  public habilita_paquetes_add: boolean = false;
  listado_paquetes_recibidos:any = [];
  listado_nuevos_paquetes_para_envio:any = [];
  public new_tracking_number:string = 'PKG-' + Math.floor(100000 + Math.random() * 900000);
  public new_tipo_empaque:string = "";
  public new_peso_kg:number = 0;
  transito_puntos_productos: any = [];
  expandRowsProductos: { [s: string]: boolean } = {};

  listado_original_articulos: any = [];
  listado_articulos_procesos: any = [];

  public compra_fecha_tentativa_salida:string = '';
  //direcciones
  public direccionOrigenSalida: string = '';
  public token_punto_transbordo: string = '';
  public direccionDestinoMisAlmacenes: string = '';
  // Variables de control de la vista (similares a tu entorno actual)
  public listaTipoTransporte: any = [
    { clave: 'terrestre', valor: 'Terrestre (Camión/Tráiler)' },
    { clave: 'maritimo', valor: 'Marítimo (Buque/Contenedor)' },
    { clave: 'aereo', valor: 'Aéreo (Avión)' }
  ];
  // llaves del GS1
  public code_gs1_llaves_tipos: any = [
    { clave: 'GTIN-12', valor: 'UPC (GTIN-12)' },
    { clave: 'GTIN-13', valor: 'EAN (GTIN-13)' },
    { clave: 'GTIN-14', valor: 'Caja (GTIN-14)' },
    { clave: 'GIAI', valor: 'Activo Fijo (GIAI)' }
  ];

  CountryISO = CountryISO.Mexico;
  preferredCountries: CountryISO[] = [CountryISO.Mexico, CountryISO.UnitedStates];
  phoneForm: { [key: number]: FormGroup } = {};

  listaTransportes: any = [{ 
    tipo_transporte: 'terrestre',
    operador_nombre: '',
    salida_destino: '',
    tentativa_llegada_destino: '',
    operador_telefono: '',
    identificador_principal: '', // Placas / Contenedor / Guía
    identificador_secundario: '',                        // Remolque / Booking / Vuelo
    permiso_autorizacion: '',
    direccion_origen: this.direccionOrigenSalida,
    direccion_destino_especifica: this.direccionDestinoMisAlmacenes,
    destino_es_entrega_final: false,
    //data para xml
    carta_porte_relacionada: '',
    dataCFDIComplemento_carta_porte_obj: [],
    articulos: [],
    articulos_seleccionados: [],
    paquetes_nuevos: []
  }];
  
  listaTiposEmpaque = [
    { label: 'Caja', value: 'caja' },
    { label: 'Saca / Bolsa', value: 'saca' },
    { label: 'Palé / Tarima', value: 'pale' },
    { label: 'Contenedor', value: 'contenedor' }
  ];

  searchUbicaciones: any = [];
  dataCFDIBuscarConcepto: any = [];
  public anexosTransitoFiles: NgxFileDropEntry[] = [];
  public anexosTransitoDocs: any[] = [];
  public anexosTransitoNames: any = [];

  expandRowsPaquetes: { [s: string]: boolean } = {};

  constructor(
    private logisticaService: LogisticaService,
    private validator: ValidatorServService,
    private _comprServ: ComprasServService,
    private translate: TranslateService,
    private relInterna: ComunicacionInternaService,
    private servXlsx: DescargaExcel,
    private cd: ChangeDetectorRef,
    private primeAlerts: MessageService,
    private _monedasServ: MonedasService,
    private cfdiServ: CFDIService,
    private fb: FormBuilder
  ) {
    this.phoneForm[0] = this.fb.group({
      telefono: ['', [Validators.required]]
    });
    this.logisticBuyModel = new logisticaCompraModelo('','','','','',this.listaTransportes);
  }

  @Input() set seguimiento_token(value: string) {
    if (value) {
      this.logistica_seguimiento_token = value;
      this.listaCartasPorteLogistica();
      this.verInfoCompra();
    }
  }

  ngOnInit(): void {
    this.dataCFDIBuscarConcepto = ['num_lista', 'NoIdentificacion', 'ObjetoImp', 'ClaveProdServ', 'Cantidad', 'ClaveUnidad', 'Unidad', 'Descripcion', 'ValorUnitario', 'Descuento',
      'Importe', 'TotalRetenciones', 'TotalTraslados', 'Subtotal', 'Impuestos', 'retenciones', 'expandedRowsRetenciones',
      'traslados', 'expandedRowsTraslados', 'traslados_llenados', 'articulo_homologado_iva',
      'articulo_homologado_registro_tipo', 'articulo_homologado_token', 'articulo_homologado_view',
      'articulo_homologado_nombre', 'articulo_homologado_logotipo', 'articulo_homologado_clasificacion', 'articulo_homologado_identificador', 'articulo_homologado_serie_bool',
      'articulo_homologado_serie_view', 'articulo_homologado_serie_token', 'articulo_homologado_serie_numero', 'articulo_homologado_lote_bool', 'articulo_homologado_lote_view',
      'articulo_homologado_lote_token', 'articulo_homologado_lote_numero', 'articulo_homologado_pedimento_bool', 'articulo_homologado_pedimento_view', 'articulo_homologado_pedimento_token',
      'articulo_homologado_pedimento_numero', 'articulo_homologado_view_uso', 'articulo_homologado_uso', 'articulo_homologado_efecto_fiscal', 'articulo_homologado_view_activos',
      'articulo_homologado_activoFijo', 'articulo_homologado_activoDiferido', 'articulo_homologado_prorratea', 'articulo_homologado_gastos_rel', 'articulo_homologado_periodicidad_view',
      'articulo_homologado_periodicidadPc', 'articulo_homologado_iteracionPc', 'articulo_homologado_periodoDetIndPc', 'articulo_homologado_fechaFinPc', 'articulo_homologado_tipoImporteVi',
      'articulo_homologado_monedaVi', 'articulo_homologado_monedaDecimalesVi', 'articulo_homologado_importeMinVi', 'articulo_homologado_importeMaxVi', 'articulo_homologado_periodicidad_reg', 'activa_desglose'
    ];
  }

  listaCartasPorteLogistica() {
    this.logisticaService.logisticaCompraCartasPorte().subscribe(
      response => {
        if (response.status == 'success') {
          this.listaCFDICartaPorteUUID = response.cartas_porte;
          console.log(this.listaCFDICartaPorteUUID);
        }
      }
    )
  }

  verInfoCompra() {
    this.logisticaService.obtenerUbicacionesSinEntrega(this.logistica_seguimiento_token).subscribe(
      response => {
        if (response.status == 'success') {
          this.transito_detalle = response.logisticaTransito;
          this.transito_puntos = response.puntosRegistrados;
          //this.transito_unidades.push(response.unidadesRegistradas);
          //this.transito_unidades.push(response.unidadesRegistradas);
          if (this.transito_puntos.length === 1 && this.logisticBuyModel.transportes && this.logisticBuyModel.transportes[0]) {
            this.transito_puntos.forEach((uni:any) => {
              this.logisticBuyModel.transportes[0].articulos = JSON.parse(JSON.stringify(uni.articulos));
              this.listado_articulos_procesos = uni.articulos;
  
              // Opcional: Si quieres que al arrancar inicien vacíos los campos SKU y GS1 de la unidad 1:
              this.logisticBuyModel.transportes[0].articulos.forEach((art: any) => {
                art.new_sku = '';
                art.new_tipo_llave_gs1 = '';
                art.new_codigo_gs1 = '';
              });
            });
          }
          this.cd.detectChanges();
        }
      }
    )
  }

  seleccionar_punto_transbordo(lUbi:any){
    this.view_form_inicio_logistica = false;
    this.transito_puntos_productos = [];
    this.direccionOrigenSalida = "";
    this.token_punto_transbordo = "";
    //lUbi.punto_seleccionado = !lUbi.punto_seleccionado ? true : false; 

    if (!lUbi.punto_seleccionado) {
      lUbi.punto_seleccionado = true; 
      this.direccionOrigenSalida = lUbi.lugar_transbordo;
      this.token_punto_transbordo = lUbi.token_transito_transbordo;
      lUbi.paquetes.forEach((paq:any) => {
        this.listado_paquetes_recibidos.push(paq);
      });
      lUbi.articulos.forEach((prod:any) => {
        this.transito_puntos_productos.push(prod);
      });
      //lUbi.forEach((uni_sel:any) => {
      //  console.log(uni_sel);
      //  console.log(uni_sel.articulos);
      //});
      this.view_form_inicio_logistica = true;
    } else {
      lUbi.punto_seleccionado = false; 
    }    
    this.logisticBuyModel.transportes[0].articulos = JSON.parse(JSON.stringify(this.transito_puntos_productos));
    this.logisticBuyModel.transportes[0].direccion_origen = this.direccionOrigenSalida;
  }

  permitePaqueteAnadir(): boolean {
    // 1. Si no hay artículos seleccionados en la unidad, no tiene sentido armar un paquete
    if (!this.transito_puntos_productos || this.transito_puntos_productos.length === 0) {
      return false;
    }
  
    // 2. Si aún no hay pa_quetes creados, permitimos crear el primero sin problemas
    //if (!this.listado_nuevos_paquetes_para_envio || this.listado_nuevos_paquetes_para_envio.length === 0) {
    //  return true;
    //}

    const OKTrackingNumber = this.new_tracking_number != '' && this.validator.filtroAlfaNumerico(this.new_tracking_number); 
    const OKTipoEmpaque = this.new_tipo_empaque != '' && this.validator.filtroAlfaNumerico(this.new_tipo_empaque); 
    const OKPesoKG = this.new_peso_kg > 0 && this.validator.filtroNum(this.new_peso_kg); 
    const calidaGeneral = OKTrackingNumber && OKTipoEmpaque && OKPesoKG;
    if (!calidaGeneral) {
      return false;
    }
  
    // 3. Verificamos si existe al menos UN artículo seleccionado que tenga saldo disponible para empaquetar
    const existeSaldoDisponible = this.transito_puntos_productos.some((art: any) => {
      // Cantidad total asignada a la unidad en la tabla de arriba
      const cantidadAsignadaUnidad = Number(art.cantidad_transitar) || 0;
  
      // Sumamos lo que ya se ha repartido de este artículo en TODOS los pa_quetes actuales
      const yaEmpaquetadoEnBultos = this.listado_nuevos_paquetes_para_envio.reduce((total: number, pkg: any) => {
        const artEnPkg = pkg.articulos?.find((a: any) => a.token_detcompra === art.token_detcompra);
        return total + (artEnPkg ? (Number(artEnPkg.cantidad_transitar) || 0) : 0);
      }, 0);
  
      // Queda saldo si la cantidad asignada es mayor a la suma empaquetada
      return cantidadAsignadaUnidad > yaEmpaquetadoEnBultos;
    });
  
    return existeSaldoDisponible;
  }

  // Limpia los pa_quetes si el operador desactiva el switch de re-empaque manual
  onToggleReempaqueManual() {
    this.habilita_paquetes_add = !this.habilita_paquetes_add ? true : false;
    //if (!this.permiteRegistroPaquetes()) {
    //  this.listado_nuevos_paquetes_para_envio = [];
    //  this.recalcularTopesDisponibles();
    //} else {
    //  // Si activa el switch y la lista está vacía, le sugerimos el primer paquete
    //  if (!this.listado_nuevos_paquetes_para_envio || this.listado_nuevos_paquetes_para_envio.length === 0) {
    //    this.agregarPaqueteAUnidad();
    //  }
    //}
  }
  
  // 🎯 Evalúa si se permite/exige el registro de nuevos pa_quetes en el transbordo
  permiteRegistroPaquetes(): boolean {
    // REGLA 1: Si hay fraccionamiento de carga (Suma Salida < Suma Llegada)
    if (this.detectaFraccionamiento()) {
      return true;
    }
  
    // REGLA 2: Si el operador decidió manualmente re-empaquetar
    if (this.requiere_reempaque_manual === true) {
      return true;
    }
  
    // Si la carga va completa y no marcaron re-empaque manual, se oculta/bloquea el registro
    return false;
  }

  // Función ejecutada al escribir en el input de la tabla del bulto
  validarCantidadBulto(event: any, articuloBulto: any) {
    // 1. Obtenemos el valor crudo del HTML input
    const valorInput = event.value;
    const cantidadDigitada = Number(valorInput);
  
    // 2. Primero recalculamos topes para tener el `max_permitido` actualizado de este bulto
    this.recalcularTopesDisponibles();
  
    // 3. Evaluamos las 4 reglas de validación:
    //    a) No vacío y mayor o igual a 0 (se permite 0 si no se empaca nada en este bulto)
    //    b) Pasa filtro numérico
    //    c) No excede el máximo permitido para este paquete específico
    const esNumeroValido = valorInput !== "" && !isNaN(cantidadDigitada) && cantidadDigitada >= 0 && this.validator.filtroNum(valorInput);
    const esCantidadCorrecta = esNumeroValido && cantidadDigitada <= articuloBulto.cantidad_pendiente_transito;
  
    if (esCantidadCorrecta) {
      articuloBulto.cantidad_transitar = cantidadDigitada;
      articuloBulto.error_exceso = false;
      
      // 🟢 Aplica clase CSS / comportamiento correcto al input
      this.validator.correctoInputRow(event);
    } else {
      // Si la cantidad digitada es negativa o excede el máximo permitido
      articuloBulto.cantidad_transitar = esNumeroValido ? cantidadDigitada : 0;
      articuloBulto.error_exceso = true;
  
      // 🔴 Aplica clase CSS / comportamiento de error al input
      this.validator.errorInputRow(event);
    }
  
    // 4. Volvemos a recalcular para refrescar estados de los demás pa_quetes si hubiere
    this.recalcularTopesDisponibles();
  }
  
  // Agregar un paquete a la unidad seleccionada
  // Al crear un nuevo bulto, inicializamos las cantidades en 0 para que el usuario las digite
  agregarPaqueteAUnidad() {
    if (!this.listado_nuevos_paquetes_para_envio) this.listado_nuevos_paquetes_para_envio = [];
    const articulosList = this.transito_puntos_productos.filter((article:any) => article.cantidad_transitar > 0);
    console.log(articulosList);

    // Mapeamos los artículos seleccionados en la tabla superior
    const articulosBulto = this.transito_puntos_productos.filter((article:any) => article.cantidad_transitar > 0);
    //.map((art: any) => {
    //  return {
    //    token_detcompra: art.token_detcompra,
    //    articulo_name: art.articulo_name,
    //    cantidad_transitar: art.cantidad_transitar, // Inicia en 0 para que el usuario escriba
    //    unidad_medida: art.unidad_medida,
    //    error_exceso: false,
    //    max_permitido: 0
    //  };
    //});
  
    // ⚠️ Corrección de typo: 'length' en lugar de 'lenght'
    const num_paquete = this.listado_nuevos_paquetes_para_envio.length; 
  
    this.listado_nuevos_paquetes_para_envio.push({
      id_paquete: num_paquete + 1,
      tracking_number: this.new_tracking_number,
      tipo_empaque: this.new_tipo_empaque,
      peso_kg: this.new_peso_kg,
      articulos: articulosBulto
    });

    this.new_tracking_number = ''; 
    this.new_tipo_empaque = ''; 
    this.new_peso_kg = 0;
  
    this.recalcularTopesDisponibles();
  }
  
  // Recalcula cuánto le queda disponible a cada artículo considerando TODOS los bultos en orden FIFO
  recalcularTopesDisponibles() {
    if (!this.transito_puntos_productos || !this.listado_nuevos_paquetes_para_envio) return;
  
    for (let artSuper of this.transito_puntos_productos) {
      // 🟢 Usamos totalAsignadoUnidad
      const totalAsignadoUnidad = Number(artSuper.cantidad_transitar) || 0;
      let saldoConsumidoAcumulado = 0;
  
      // Evaluamos los pa_quetes en orden de creación
      this.listado_nuevos_paquetes_para_envio.forEach((pkg: any) => {
        const artEnPkg = pkg.articulos?.find((a: any) => a.token_detcompra === artSuper.token_detcompra);
  
        if (artEnPkg) {
          const cantidadDigitada = Number(artEnPkg.cantidad_transitar) || 0;
          
          // 🟢 Corregido: totalAsignadoUnidad - saldoConsumidoAcumulado
          const disponibleParaEsteBulto = Math.max(0, totalAsignadoUnidad - saldoConsumidoAcumulado);
          artEnPkg.max_permitido = disponibleParaEsteBulto;
  
          // El error ocurre si lo digitado en este bulto excede el disponible que le quedaba
          artEnPkg.error_exceso = cantidadDigitada > disponibleParaEsteBulto;
  
          // Sumamos lo digitado al acumulado para restar al siguiente bulto
          saldoConsumidoAcumulado += cantidadDigitada;
        }
      });
    }
  }

  // Compara si la sumatoria de la cantidad a salir es menor a la que llegó al transbordo
  detectaFraccionamiento(): boolean {
    if (!this.transito_puntos_productos || this.transito_puntos_productos.length === 0) {
      return false;
    }
  
    const totalLlego = this.transito_puntos_productos.reduce((acc: number, art: any) => {
      return acc + (Number(art.cantidad_llego) || 0);
    }, 0);
  
    const totalSalir = this.transito_puntos_productos.reduce((acc: number, art: any) => {
      return acc + (Number(art.cantidad_transitar) || 0);
    }, 0);

    if (totalSalir === 0) {
      return false;
    }
  
    return totalSalir > 0 && totalSalir < totalLlego;
  }

  estableceDestinoComoEntregaFinal(transporte:any): void {
    if (!transporte.destino_es_entrega_final) {
      transporte.destino_es_entrega_final = true;
    } else {
      transporte.destino_es_entrega_final = false;
    }
  }
  
  removerPaquete(index: number) {
    this.listado_nuevos_paquetes_para_envio.splice(index, 1);
    this.recalcularTopesDisponibles();
  }

  get validaFormInicioTransitoCompra():boolean{
    const m = this.logisticBuyModel;

    // 1. Validaciones base obligatorias
    let valido = m.observaciones !== '' && this.validator.filtroAlfaNumerico(m.observaciones);

    let transportesValidos = m.transportes.every((transp:any) => {
      let t_transp = this.listaTipoTransporte.find((row: any) => row.clave === transp.tipo_transporte);
      let camposUnidadOk = transp.tipo_transporte != "" && this.validator.filtroAlfaNumerico(transp.tipo_transporte) && typeof t_transp !== 'undefined' &&
      transp.operador_nombre != "" && this.validator.filtroAlfaNumerico(transp.operador_nombre) &&
      transp.operador_telefono.length >= 5 && this.validator.filtroPhone(transp.operador_telefono) &&
      transp.salida_destino != "" && this.validator.filtroFecha(transp.salida_destino) &&
      transp.tentativa_llegada_destino != "" && this.validator.filtroFecha(transp.tentativa_llegada_destino) &&
      transp.identificador_principal != "" && this.validator.filtroAlfaNumerico(transp.identificador_principal) &&
      transp.identificador_secundario != "" && this.validator.filtroAlfaNumerico(transp.identificador_secundario) &&
      transp.direccion_origen != "" && this.validator.filtroAlfaNumerico(transp.direccion_origen) &&
      (
        transp.destino_es_entrega_final || 
        (!transp.destino_es_entrega_final && transp.direccion_destino_especifica != "" && this.validator.filtroAlfaNumerico(transp.direccion_destino_especifica))
      );

      // Validación de artículos seleccionados mediante el Checkbox
      // A: Debe tener al menos un artículo seleccionado en esta unidad
      let tieneArticulos = transp.articulos_seleccionados && transp.articulos_seleccionados.length > 0;
    
      // B: Todos los artículos seleccionados en esta unidad deben tener cantidad, SKU y GS1 completos
      let articulosCompletosOk = tieneArticulos && transp.articulos_seleccionados.every((art: any) => {
        //const OKSku = (art.reg_sku !== '' || (art.new_sku && art.new_sku !== ''));
        //const OKGs1 = ((art.reg_tipo_llave_gs1 !== '' && art.reg_codigo_gs1 !== '') || (art.new_codigo_gs1 && art.new_codigo_gs1 !== ''));
        const OKCantPend = art.cantidad_transitar &&  art.cantidad_transitar > 0 && art.cantidad_transitar <= art.cantidad_pendiente_transito;
        return OKCantPend;//OKSku && OKGs1 && OKCantPend 
      });

      // Validación de artículos seleccionados mediante el Checkbox
      // A: Debe tener al menos un artículo seleccionado en esta unidad
      let tienePaquetes = transp.paquetes_nuevos && transp.paquetes_nuevos.length > 0;
    
      // B: Todos los artículos seleccionados en esta unidad deben tener cantidad, SKU y GS1 completos
      let paquetesCompletosOk = tienePaquetes && transp.paquetes_nuevos.every((paq: any) => {
        let completosPaqArticlesOk = paq.articulos.every((paq_art: any) => {
          //const OKSku = (art.reg_sku !== '' || (art.new_sku && art.new_sku !== ''));
          //const OKGs1 = ((art.reg_tipo_llave_gs1 !== '' && art.reg_codigo_gs1 !== '') || (art.new_codigo_gs1 && art.new_codigo_gs1 !== ''));
          const OKCantPend = paq_art.cantidad_transitar &&  paq_art.cantidad_transitar > 0;
          return OKCantPend;//OKSku && OKGs1 && OKCantPend 
        });

        const OKCantPend = paq.id_paquete && paq.tracking_number && paq.tracking_number != '' && paq.tipo_empaque && paq.tipo_empaque != '' && paq.peso_kg && paq.peso_kg != '' && paq.articulos && paq.articulos.length > 0 && completosPaqArticlesOk;
        return OKCantPend;//OKSku && OKGs1 && OKCantPend 
      });
      return camposUnidadOk && articulosCompletosOk;// && pa_quetesCompletosOk;
    });

    // 4. Validar que al menos las partidas tengan sus datos completos si es obligatorio
    //const partidasValidas = this.listado_articulos.every((art:any) => art.new_sku && art.new_sku !== '');
    
    // Asignamos el estado final al guardián del botón submit
    return valido && transportesValidos;// && partidasValidas;
  }

  public continuarRutaLogistica(form:{reset:() => void;}): void {
    if (!this.validaFormInicioTransitoCompra) {
      this.primeAlerts.add({ 
        severity: 'warn', 
        summary: 'Campos Incompletos', 
        detail: 'Por favor complete todos los campos requeridos y seleccione los artículos asignados.' 
      });
      return;
    }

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
        //this.view_form_inicio_logistica = false;
        const puntos_seleccionados = this.transito_puntos.filter((punto:any) => punto.punto_seleccionado === true);//.map((punto:any) => ({token_transito_transbordo: punto.token_transito_transbordo}));
        const puntos_vincular = puntos_seleccionados.map((punto: any) => ({token_transito_transbordo: punto.token_transito_transbordo}));

        this.logisticaService.logisticaCompraContinuarRuta(this.logistica_seguimiento_token,this.token_punto_transbordo,this.logisticBuyModel,this.anexosTransitoDocs).subscribe({
          next: (response) => {    
            let translate_response = this.translate.instant(response.message);        
            if (response.status === 'success') {
              this.primeAlerts.add({ severity: 'success', summary: 'SOS-México informa:', detail: translate_response });
              this.view_form_inicio_logistica = true; // Cerramos o limpiamos el modal/formulario
              form.reset();
              this.logisticBuyModel = new logisticaCompraModelo('','','','','',this.listaTransportes);
              this.relInterna.mensajeLogisticaSeguimiento("seguimiento_logistico",this.logistica_seguimiento_token);
            } else {
              this.primeAlerts.add({ severity: 'error', summary: 'SOS-México informa:', detail: translate_response });
            }
          },
          error: (error) => {
            this.primeAlerts.add({
              severity: 'error', 
              summary: 'Fallo en Servidor', 
              detail: error.error?.message || 'Ocurrió un problema al procesar la transacción.'
            });
          }
        });
      }
    })
  }

  ngOnDestroy(): void {
    this.subs.unsubscribe();
  }
}
