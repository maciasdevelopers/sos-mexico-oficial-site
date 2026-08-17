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

//export interface HubDestino {
//  id_hub?: string | number;
//  nombre_hub: string;
//  tipo_nodo: string;
//  direccion_completa: string;
//}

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

  public compra_fecha_tentativa_salida:string = '';
  //direcciones
  public direccionOrigenSalida: string = '';
  public token_punto_transbordo: string = '';
  public tipo_punto_transbordo: string = '';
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

  public tipo_lugar_transbordo: any = [
    /*{ clave: 'first_mile', valor: 'Bodega Principal / Proveedor.' },*/
    { clave: 'sorting_center/cross_dock', valor: 'Hub de Transbordo Intermedio (Middle Mile).' },
    { clave: 'last_mile_hub/estacion_reparto', valor: 'Hub de Última Milla (Last Mile).' }
    /*{ clave: 'cliente_final', valor: 'Domicilio del cliente.' }*/
  ];

  CountryISO = CountryISO.Mexico;
  preferredCountries: CountryISO[] = [CountryISO.Mexico, CountryISO.UnitedStates];
  phoneForm: { [key: number]: FormGroup } = {};
  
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
    this.logisticBuyModel = new logisticaCompraModelo('','','','','','',false,[],'');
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
    this.tipo_punto_transbordo = "";
    //lUbi.punto_seleccionado = !lUbi.punto_seleccionado ? true : false; 

    if (!lUbi.punto_seleccionado) {
      lUbi.punto_seleccionado = true; 
      this.direccionOrigenSalida = lUbi.lugar_transbordo;
      this.token_punto_transbordo = lUbi.token_transito_transbordo;
      this.tipo_punto_transbordo = lUbi.tipo_de_lugar;
      lUbi.paquetes.forEach((paq:any) => {
        this.listado_paquetes_recibidos.push(paq);
      });
      lUbi.articulos.forEach((prod:any) => {
        this.transito_puntos_productos.push(prod);
        this.organizacion_automatica_paquetes_individuales();
      });
      this.view_form_inicio_logistica = true;
    } else {
      lUbi.punto_seleccionado = false; 
    }    
    //this.logisticBuyModel.transportes[0].articulos = JSON.parse(JSON.stringify(this.transito_puntos_productos));
    //this.logisticBuyModel.transportes[0].direccion_origen = this.direccionOrigenSalida;
  }
  
  organizacion_automatica_paquetes_individuales(){
    if (this.tipo_punto_transbordo === 'last_mile_hub/estacion_reparto') {
      if (!this.listado_nuevos_paquetes_para_envio) this.listado_nuevos_paquetes_para_envio = [];

      const articulosDisponibles = this.transito_puntos_productos
      .filter((article: any) => Number(article.cantidad_llego || article.cantidad_pendiente_transito) > 0)
      .map((article: any) => {
        // 🎯 IGUALAMOS LA CANTIDAD A TRANSITAR A LA QUE LLEGÓ AL HUB
        const totalLlego = Number(article.cantidad_llego || article.cantidad_pendiente_transito) || 0;
        
        return {
          ...article,
          cantidad_transitar: totalLlego,      // Asignación automática del 100% de lo recibido
          cantidad_empaquetada: totalLlego     // Reflejo para la entrega final
        };
      });
      console.log(articulosDisponibles);
      
      if (articulosDisponibles.length === 0) {
        console.warn('No hay artículos con cantidad mayor a 0 para empaquetar.');
        return;
      }
      
      // 2. Agrupamos los artículos utilizando un Map clave-valor donde la clave es "direccion_completa"
      const mapaPorDireccion = new Map<string, any[]>();
      
      articulosDisponibles.forEach((article: any) => {
        // Normalizamos la dirección como clave (usamos fallback por si viene vacía)
        const direccionClave = (article.direccion_completa || 'DIRECCION_NO_ESPECIFICADA').trim();
  
        if (!mapaPorDireccion.has(direccionClave)) {
          mapaPorDireccion.set(direccionClave, []);
        }
  
        // Hacemos una copia limpia del objeto artículo para meterlo dentro del paquete
        mapaPorDireccion.get(direccionClave)?.push({ ...article });
      });
    
      mapaPorDireccion.forEach((articulosBulto: any[], direccion: string) => {
        const num_paquete = this.listado_nuevos_paquetes_para_envio.length + 1;
        const anioActual = new Date().getFullYear();
        
        // Generamos un tracking secuencial automático para el reparto
        const trackingGenerado = `PKG-LM-${anioActual}-${String(num_paquete).padStart(3, '0')}`;

        this.listado_nuevos_paquetes_para_envio.push({
          id_paquete: num_paquete,
          seleccionado_visible: true,
          tracking_number: trackingGenerado,
          tipo_empaque: '',
          peso_kg: 0,
          direccion_entrega: direccion, // Almacenamos la dirección asociada al bulto
          articulos: articulosBulto
        });
      });
    
      this.recalcularTopesDisponibles();
    }
  }

  permitePaqueteAnadir(): boolean {
    // 1. Si no hay artículos seleccionados en la unidad, no tiene sentido armar un paquete
    if (!this.transito_puntos_productos || this.transito_puntos_productos.length === 0) {
      return false;
    }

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
    if (this.logisticBuyModel.transportes.length > 0 ) {
      this.primeAlerts.add({ severity: 'error', summary: 'SOS-México informa:', detail: "Para poder reempaquetar debe eliminar las unidades que estan registradas para salir de este punto" });
      return;
    }
    this.habilita_paquetes_add = !this.habilita_paquetes_add ? true : false;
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
  
    // ⚠️ Corrección de typo: 'length' en lugar de 'lenght'
    const num_paquete = this.listado_nuevos_paquetes_para_envio.length; 
  
    this.listado_nuevos_paquetes_para_envio.push({
      id_paquete: num_paquete + 1,
      seleccionado_visible: true,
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
  
  removerPaquete(index: number) {
    this.listado_nuevos_paquetes_para_envio.splice(index, 1);
    this.recalcularTopesDisponibles();
  }

  //direcciones
  get permiteDestinoAnadir():Boolean {
    const articulosIndependientes = this.transito_puntos_productos.filter((art:any) => art.cantidad_pendiente_transito > 0);
    
    if (!this.habilita_paquetes_add) {
      let tienePaquetes = this.listado_paquetes_recibidos && this.listado_paquetes_recibidos.length > 0;
      let paquetesCompletosOk = tienePaquetes && this.listado_paquetes_recibidos.every((paq: any) => {
        let completosPaqArticlesOk = paq.articulosPaquete.every((paq_art: any) => {
          const OKCantPend = paq_art.cantidad_empaquetada &&  paq_art.cantidad_empaquetada > 0;
          return OKCantPend;
        });
  
        const OKCantPend = paq.token_paquete && paq.tracking_number && paq.tracking_number != '' && paq.tipo_empaque && paq.tipo_empaque != '' && 
          paq.peso_kg && paq.peso_kg != '' && paq.articulosPaquete && paq.articulosPaquete.length > 0 && completosPaqArticlesOk;
        return OKCantPend; 
      }); //cantidad_transitar
      return articulosIndependientes.length > 0 && paquetesCompletosOk ? true : false; 
    } else {
      let tienePaquetes = this.listado_nuevos_paquetes_para_envio && this.listado_nuevos_paquetes_para_envio.length > 0;
      let paquetesCompletosOk = tienePaquetes && this.listado_nuevos_paquetes_para_envio.every((paq: any) => {
        let completosPaqArticlesOk = paq.articulos.every((paq_art: any) => {
          const OKCantPend = paq_art.cantidad_transitar &&  paq_art.cantidad_transitar > 0;
          return OKCantPend;
        });
  
        const OKCantPend = paq.id_paquete && paq.tracking_number && paq.tracking_number != '' && paq.tipo_empaque && paq.tipo_empaque != '' && 
          paq.peso_kg && paq.peso_kg != '' && paq.articulos && paq.articulos.length > 0 && completosPaqArticlesOk;
        return OKCantPend; 
      }); //cantidad_transitar
      return articulosIndependientes.length > 0 && paquetesCompletosOk ? true : false; 
    }
  }

  hub_llegada_nombre(event:any): void {
    const validacion = event.value != "" && this.validator.filtroAlfaNumerico(event.value);
    this.logisticBuyModel.hub_nombre = validacion ? event.value : '';
    validacion ? this.validator.correctoInputRow(event) : this.validator.errorInputRow(event);
  }

  onTipoNodoChange(tipoNodo:string): void {
    var hub_tipo_destino_select = document.getElementById("hub_tipo_destino_select");
    let option = this.tipo_lugar_transbordo.find((row: any) => row.clave === tipoNodo);
    const validacion = tipoNodo != "" && this.validator.filtroHubLogistica(tipoNodo) && typeof option !== 'undefined';
    this.logisticBuyModel.hub_tipo_nodo = validacion ? option.clave : '';
    validacion ? this.validator.correctoSelectBrowser(hub_tipo_destino_select) : this.validator.errorSelectBrowser(hub_tipo_destino_select);

    if (tipoNodo === 'last_mile_hub/estacion_reparto') {
      // 🤖 DETECCIÓN AUTOMÁTICA DE ÚLTIMA MILLA:
      this.logisticBuyModel.hub_ultima_milla = true;
    } else {
      this.logisticBuyModel.hub_ultima_milla = false;
    }

    // Actualizamos las unidades activas
    this.sincronizarDireccionAUnidades();
  }

  hub_llena_direccion_completa(event:any): void {
    const validacion = event.value != "" && this.validator.filtroAlfaNumerico(event.value);
    this.logisticBuyModel.hub_direccion_completa = validacion ? event.value : '';
    validacion ? this.validator.correctoInputRow(event) : this.validator.errorInputRow(event);
    if (validacion) {
      // Actualizamos las unidades activas
      this.sincronizarDireccionAUnidades();
    }
  }

  sincronizarDireccionAUnidades(): void {
    if (this.logisticBuyModel?.transportes) {
      this.logisticBuyModel.transportes.forEach((t: any) => {
        t.direccion_destino_especifica = this.logisticBuyModel.hub_direccion_completa;
        t.destino_es_entrega_final = this.logisticBuyModel.hub_ultima_milla;
      });
    }
  }

  //unidades
  get permiteTransporteAnadir():Boolean {
    const articulosIndependientes = this.transito_puntos_productos.filter((art:any) => art.cantidad_pendiente_transito > 0);

    const OKHubNombre = this.logisticBuyModel.hub_nombre != "" && this.validator.filtroAlfaNumerico(this.logisticBuyModel.hub_nombre);
    const OKHubTipoNodo = this.logisticBuyModel.hub_tipo_nodo != "" && this.validator.filtroHubLogistica(this.logisticBuyModel.hub_tipo_nodo);
    const OKHubDireccionCompleta = this.logisticBuyModel.hub_direccion_completa != "" && this.validator.filtroAlfaNumerico(this.logisticBuyModel.hub_direccion_completa);
    const direccion_destino = OKHubNombre && OKHubTipoNodo && OKHubDireccionCompleta;
    if (this.tipo_punto_transbordo != 'last_mile_hub/estacion_reparto' && !direccion_destino) {
      return false;
    }
    
    if (this.habilita_paquetes_add || this.tipo_punto_transbordo === 'last_mile_hub/estacion_reparto') {
      let tienePaquetes = this.listado_nuevos_paquetes_para_envio && this.listado_nuevos_paquetes_para_envio.length > 0;
      let paquetesCompletosOk = tienePaquetes && this.listado_nuevos_paquetes_para_envio.every((paq: any) => {
        let completosPaqArticlesOk = paq.articulos.every((paq_art: any) => {
          const OKPaqNuevoCantPend = paq_art.cantidad_transitar &&  paq_art.cantidad_transitar > 0;
          return OKPaqNuevoCantPend;
        });
      
        const OKDataPaqueteNuevo = paq.id_paquete && paq.tracking_number && paq.tracking_number != '' && paq.tipo_empaque && paq.tipo_empaque != '' && 
          paq.peso_kg && paq.peso_kg > 0 && paq.articulos && paq.articulos.length > 0 && completosPaqArticlesOk;
        return OKDataPaqueteNuevo; 
      }); //cantidad_transitar
      return articulosIndependientes.length > 0 && paquetesCompletosOk ? true : false; 
    } else {
      let tienePaquetes = this.listado_paquetes_recibidos && this.listado_paquetes_recibidos.length > 0;
      let paquetesCompletosOk = tienePaquetes && this.listado_paquetes_recibidos.every((paq: any) => {
        let completosPaqArticlesOk = paq.articulosPaquete.every((paq_art: any) => {
          const OKPaqRecCantPend = paq_art.cantidad_empaquetada &&  paq_art.cantidad_empaquetada > 0;
          return OKPaqRecCantPend;
        });
  
        const OKDataPaqueteRecibido = paq.token_paquete && paq.tracking_number && paq.tracking_number != '' && paq.tipo_empaque && paq.tipo_empaque != '' && 
          paq.peso_kg && paq.peso_kg > 0 && paq.articulosPaquete && paq.articulosPaquete.length > 0 && completosPaqArticlesOk;
        return OKDataPaqueteRecibido; 
      }); //cantidad_transitar
      return articulosIndependientes.length > 0 && paquetesCompletosOk ? true : false; 
    }
  }

  public anadirTransporte(): void {
    const articulosIndependientes = JSON.parse(JSON.stringify( this.transito_puntos_productos.filter((art:any) => art.cantidad_pendiente_transito > 0) ));
    if (articulosIndependientes.length > 0) {
      articulosIndependientes.forEach((art: any) => {
        art.new_sku = '';
        art.new_tipo_llave_gs1 = '';
        art.new_codigo_gs1 = '';
      });
      
      const nuevoTransporte = { 
        tipo_transporte: 'terrestre',
        operador_nombre: '',
        salida_destino: '',
        tentativa_llegada_destino: '',
        operador_telefono: '',
        identificador_principal: '', // Placas / Contenedor / Guía
        identificador_secundario: '',                        // Remolque / Booking / Vuelo
        permiso_autorizacion: '',
        direccion_origen: this.direccionOrigenSalida,
        direccion_destino_abreviada: this.logisticBuyModel.hub_nombre,
        direccion_destino_tipo: this.logisticBuyModel.hub_tipo_nodo,
        direccion_destino_especifica: this.logisticBuyModel.hub_direccion_completa,
        destino_es_entrega_final: this.tipo_punto_transbordo === 'last_mile_hub/estacion_reparto' ? true : false,//this.logisticBuyModel.hub_ultima_milla,
        //data para xml
        carta_porte_relacionada: '',
        dataCFDIComplemento_carta_porte_obj: [],
        paquetes_por_unidad: [],
        articulos_por_unidad: [],
      };
      this.logisticBuyModel.transportes.push(nuevoTransporte);
      const nuevoIdx = this.logisticBuyModel.transportes.length - 1;
      this.phoneForm[nuevoIdx] = this.fb.group({
        telefono: ['', [Validators.required]]
      });
    } else {
      this.primeAlerts.add({ severity: 'error', summary: 'SOS-México informa:', detail: "No puedes agregar más unidades ya que no tienes artículos para agregar (revisa las cantidades asignadas)" });
    }
  }

  public removerTransporte(index: number): void {
    this.logisticBuyModel.transportes.splice(index, 1);// removeAt(index)
  }

  select_tipo_transporte(clave: any,transporte:any,idx:any) {
    var medioDeTransporte = document.getElementById("medioDeTransporte_"+idx);
    let option = this.listaTipoTransporte.find((row: any) => clave != '' && row.clave === clave);
    const validacion = clave != "" && this.validator.filtroAlfaNumerico(clave) && typeof option !== 'undefined';
    transporte.tipo_transporte = validacion ? option.clave : '';
    validacion ? this.validator.correctoSelectBrowser(medioDeTransporte) : this.validator.errorSelectBrowser(medioDeTransporte);
  }

  salida_nombre_operador(event:any,transporte:any): void {
    const validacion = event.value != "" && this.validator.filtroAlfaNumerico(event.value);
    transporte.operador_nombre = validacion ? event.value : '';
    validacion ? this.validator.correctoInputRow(event) : this.validator.errorInputRow(event);
  }

  probarTextPhone(idx:any){
    if (this.phoneForm[idx].valid) {
      console.log(this.phoneForm);
      //const phone = this.phoneForm.get('telefono')?.value;
      //console.log(this.phoneForm[idx].value.telefono);
      const phone = this.phoneForm[idx].value.telefono;
      //if (phone) {
      //  console.log('Número internacional:', phone.internationalNumber);
      //  console.log('Número nacional:', phone.nationalNumber);
      //  console.log('Código de país:', phone.countryCode);
      //  console.log('Dial code:', phone.dialCode);
      //}
    }
  }

  keyupTrabContTelefonoNumero(event:any,transporte:any,idx:any){
    var telefonoDelOperador = document.getElementById("telefonoDelOperador_"+idx);
    const phone = this.phoneForm[idx].value.telefono;
    const validacion = this.phoneForm[idx].valid && phone.length >= 5 && this.validator.filtroPhone(phone);
    transporte.operador_telefono = validacion ? phone : '';
    validacion ? this.validator.correctoTelefonos(telefonoDelOperador) : this.validator.errorTelefonos(telefonoDelOperador);
  }

  fecha_salida_a_ruta(event:any,transporte:any): void {
    const validacion = event.value != "" && this.validator.filtroFecha(event.value);
    transporte.salida_destino = validacion ? event.value : '';
    validacion ? this.validator.correctoInputRow(event) : this.validator.errorInputRow(event);
  }

  fecha_tentativa_llegada_destino(event:any,transporte:any): void {
    const validacion = event.value != "" && this.validator.filtroFecha(event.value);
    transporte.tentativa_llegada_destino = validacion ? event.value : '';
    validacion ? this.validator.correctoInputRow(event) : this.validator.errorInputRow(event);
  }

  salida_identificador_principal(event:any,transporte:any): void {
    const validacion = event.value != "" && this.validator.filtroAlfaNumerico(event.value);
    transporte.identificador_principal = validacion ? event.value : '';
    validacion ? this.validator.correctoInputRow(event) : this.validator.errorInputRow(event);
  }

  salida_identificador_secundario(event:any,transporte:any): void {
    const validacion = event.value != "" && this.validator.filtroAlfaNumerico(event.value);
    transporte.identificador_secundario = validacion ? event.value : '';
    validacion ? this.validator.correctoInputRow(event) : this.validator.errorInputRow(event);
  }

  salida_permiso_autorizacion(event:any,transporte:any): void {
    const validacion = event.value != "" && this.validator.filtroAlfaNumerico(event.value);
    transporte.permiso_autorizacion = validacion ? event.value : '';
    validacion ? this.validator.correctoInputRow(event) : this.validator.errorInputRow(event);
  }

  salida_direccion_origen(event:any,transporte:any): void {
    const validacion = event.value != "" && this.validator.filtroAlfaNumerico(event.value);
    transporte.direccion_origen = validacion ? event.value : '';
    validacion ? this.validator.correctoInputRow(event) : this.validator.errorInputRow(event);
  }

  salida_direccion_destino_especifica(event:any,transporte:any): void {
    const validacion = event.value != "" && this.validator.filtroAlfaNumerico(event.value);
    transporte.direccion_destino_especifica = validacion ? event.value : '';
    validacion ? this.validator.correctoInputRow(event) : this.validator.errorInputRow(event);
  }

  select_carta_porte_transporte(carta_porte_id_ccp: any,transporte:any,idx:any) {
    var cartaPorteTransporte = document.getElementById("cartaPorteTransporte_"+idx);
    let cPorte = this.listaCFDICartaPorteUUID.find((row: any) => row.cfdi_comprobante_registrado_carta_porte_id_ccp === carta_porte_id_ccp);
    const validacion = carta_porte_id_ccp != "" && this.validator.filtroAlfaNumerico(carta_porte_id_ccp) && typeof cPorte !== 'undefined';
    
    if (validacion) {
      this.logisticaService.logisticaCompraObtenerCartaPorte(cPorte.cfdi_comprobante_registrado_tipo,cPorte.cfdi_comprobante_registrado_uuid,cPorte.cfdi_comprobante_registrado_carta_porte_id_ccp).subscribe(
        response => {
          if (response.status == 'success') {
            transporte.carta_porte_relacionada = validacion ? cPorte.cfdi_comprobante_registrado_carta_porte_id_ccp : '';
            transporte.dataCFDIComplemento_carta_porte_obj = response.carta_porte;
            console.log(transporte.dataCFDIComplemento_carta_porte_obj);
          }
        }
      );
    }
    validacion ? this.validator.correctoSelectBrowser(cartaPorteTransporte) : this.validator.errorSelectBrowser(cartaPorteTransporte);
  }

  keepOrder = (a: any, b: any): number => {
    return 0;
  }

  formatLabel(key: string): string {
    return key.replace(/_/g, ' ').replace(/\b\w/g, l => l.toUpperCase());
  }

  verATIDVehConcepto(atidveh:any,transporte:any) {
    transporte.ver_atidveh = transporte.ver_atidveh === atidveh ? null : atidveh;
    transporte.ver_seguros = null;
    transporte.ver_remolques = null;
  }

  verSegurosTranspConcepto(seguros:any,transporte:any) {
    transporte.ver_atidveh = null;
    transporte.ver_seguros = transporte.ver_seguros === seguros ? null : seguros;
    transporte.ver_remolques = null;
  }

  verRemolquesTranspConcepto(remolques:any,transporte:any) {
    transporte.ver_atidveh = null;
    transporte.ver_seguros = null;
    transporte.ver_remolques = transporte.ver_remolques === remolques ? null : remolques;
  }

  verTranspMarContenedorM(contenedor:any,transporte:any) {
    transporte.ver_contenedor_m = transporte.ver_contenedor_m === contenedor ? null : contenedor;
  }

  verTranspFerroDerechosDePaso(DerechosDePaso:any,transporte:any) {
    transporte.ver_derechos_de_paso = transporte.ver_derechos_de_paso === DerechosDePaso ? null : DerechosDePaso;
  }

  verTranspFerroCarro(Carro:any,transporte:any) {
    transporte.ver_carro = transporte.ver_carro === Carro ? null : Carro;
  }

  verTranspCarroConten(Contenedor:any,ferroviario:any) {
    ferroviario.ver_contenedor = ferroviario.ver_contenedor === Contenedor ? null : Contenedor;
  }

  paquetes_para_envio_enabled() {
    if (this.habilita_paquetes_add || this.tipo_punto_transbordo === 'last_mile_hub/estacion_reparto') {
      return this.listado_nuevos_paquetes_para_envio.filter((paq:any) => paq.seleccionado_visible === true);
    } else {
      return this.listado_paquetes_recibidos.filter((paq:any) => paq.seleccionado_visible === true); 
    }
  }

  paquetesDisponiblesParaUnidad(transporteActual: any): any[] {
    if (this.habilita_paquetes_add || this.tipo_punto_transbordo === 'last_mile_hub/estacion_reparto') {
      if (!this.listado_nuevos_paquetes_para_envio) return [];
    } else {
      if (!this.listado_paquetes_recibidos) return [];
    }
  
    // 1. Recolectamos las IDs de paquetes ocupados en TODAS las unidades EXCEPTO la actual
    const idsOcupadosOtrasUnidades = new Set<number>();
  
    (this.logisticBuyModel?.transportes || []).forEach((t: any) => {
      // Si es otra unidad diferente a la que está evaluando el dropdown
      if (t !== transporteActual && t.paquetes_por_unidad) {
        t.paquetes_por_unidad.forEach((p: any) => {
          if (p?.id_paquete) {
            idsOcupadosOtrasUnidades.add(p.id_paquete);
          }
        });
      }
    });
  
    // 2. Filtramos la lista global
    if (this.habilita_paquetes_add || this.tipo_punto_transbordo === 'last_mile_hub/estacion_reparto') {
      return this.listado_nuevos_paquetes_para_envio.filter((paqueteGlobal: any) => {
        return !idsOcupadosOtrasUnidades.has(paqueteGlobal.id_paquete);
      });
    } else {
      return this.listado_paquetes_recibidos.filter((paqueteGlobal: any) => {
        return !idsOcupadosOtrasUnidades.has(paqueteGlobal.id_paquete);
      });
    }
  }

  descargarInfoPaquetesSeleccionados(transporte: any, paquetesSeleccionados: any[],index:any) {
    transporte.paquetes_por_unidad = paquetesSeleccionados || [];
    var paquete_por_unidad = document.getElementById('paquete_por_unidad_'+index);
    if (transporte.paquetes_por_unidad.length > 0) {
      this.validator.correctoSelectBrowser(paquete_por_unidad);
    } else {
      this.validator.errorSelectBrowser(paquete_por_unidad);
    }

    this.actualizarArticulosProUnidad(transporte);
  }

  actualizarArticulosProUnidad(transporte:any){
    const mapaArticulos = new Map<string,any>();
    (transporte.paquetes_por_unidad || []).forEach((paquete: any) => {
      if (this.habilita_paquetes_add || this.tipo_punto_transbordo === 'last_mile_hub/estacion_reparto') {
        console.log("reempaquetado");
        console.log(paquete);
        (paquete.articulos || []).forEach((artPkg: any) => {
          const clave = artPkg.token_detcompra;
          const cantidad_paq_tr = Number(artPkg.cantidad_transitar) || 0;
          if (mapaArticulos.has(clave)) {
            const artExistente = mapaArticulos.get(clave);
            artExistente.cantidad_total_asignada += cantidad_paq_tr;
          } else {
            mapaArticulos.set(clave,{
              token_compras: artPkg.token_compras,
              folio_compra: artPkg.compra_relacionada_folio,
              token_detcompra: artPkg.token_detcompra,
              token_cat_productos: artPkg.token_cat_productos,
              concepto_cfdi: artPkg.concepto_cfdi,
              articulo_folio: artPkg.articulo_folio,
              articulo_nombre: artPkg.articulo_name,
              moneda_detalle_compra: artPkg.moneda_detalle_compra,
              tipo_de_cambio_detalle_compra: artPkg.tipo_de_cambio_detalle_compra,
              precio_unitario: artPkg.precio_unitario,
              cantidad_comprada: artPkg.cantidad_llego,
              cantidad_pendiente_transito: artPkg.cantidad_pendiente_transito,
              cantidad_total_asignada: cantidad_paq_tr,
              unidad_medida: artPkg.unidad_medida,
              descuento: artPkg.descuento,
              retenciones_total: artPkg.retenciones_total,
              traslados_total: artPkg.traslados_total,
              destino: artPkg.destino,
              efecto_fiscal: artPkg.efecto_fiscal,
              serie: artPkg.serie,
              lote: artPkg.lote,
              pedimento_aduanal: artPkg.pedimento_aduanal,
              reg_sku: artPkg.reg_sku,
              new_sku: artPkg.new_sku,
              reg_tipo_llave_gs1: artPkg.reg_tipo_llave_gs1,
              reg_codigo_gs1: artPkg.reg_codigo_gs1,
              new_tipo_llave_gs1: artPkg.new_tipo_llave_gs1,
              new_codigo_gs1: artPkg.new_codigo_gs1,
              recepcion_estab: artPkg.recepcion_estab,
              direccion_completa: artPkg.direccion_completa,
              direccion_de_entrega: artPkg.direccion_de_entrega
            });
  
          }
        });
      } else {
        console.log("sin reempaquetar");
        console.log(paquete);
        (paquete.articulosPaquete || []).forEach((artPkg: any) => {
          const clave = artPkg.token_detcompra;
          const cantidad_paq_tr = Number(artPkg.cantidad_empaquetada) || 0;
          if (mapaArticulos.has(clave)) {
            const artExistente = mapaArticulos.get(clave);
            artExistente.cantidad_total_asignada += cantidad_paq_tr;
          } else {
            mapaArticulos.set(clave,{
              id_paq_art: paquete.id_paquete,
              token_compras: artPkg.compra_relacionada_token,
              folio_compra: artPkg.compra_relacionada_folio,
              token_detcompra: artPkg.token_detcompra,
              token_cat_productos: artPkg.token_cat_productos,
              concepto_cfdi: artPkg.concepto_cfdi,
              articulo_folio: artPkg.articulo_folio,
              articulo_nombre: artPkg.articulo_name,
              moneda_detalle_compra: artPkg.moneda_detalle_compra,
              tipo_de_cambio_detalle_compra: artPkg.tipo_de_cambio_detalle_compra,
              precio_unitario: artPkg.precio_unitario,
              cantidad_comprada: artPkg.cantidad_empaquetada,
              cantidad_pendiente_transito: artPkg.cantidad_empaquetada,
              cantidad_total_asignada: cantidad_paq_tr,
              unidad_medida: artPkg.unidad_medida,
              descuento: artPkg.descuento,
              retenciones_total: artPkg.retenciones_total,
              traslados_total: artPkg.traslados_total,
              destino: artPkg.destino,
              efecto_fiscal: artPkg.efecto_fiscal,
              serie: artPkg.serie,
              lote: artPkg.lote,
              pedimento_aduanal: artPkg.pedimento_aduanal,
              reg_sku: artPkg.reg_sku,
              new_sku: artPkg.new_sku,
              reg_tipo_llave_gs1: artPkg.reg_tipo_llave_gs1,
              reg_codigo_gs1: artPkg.reg_codigo_gs1,
              new_tipo_llave_gs1: artPkg.new_tipo_llave_gs1,
              new_codigo_gs1: artPkg.new_codigo_gs1,
              recepcion_estab: artPkg.recepcion_estab,
              direccion_completa: artPkg.direccion_completa,
              direccion_de_entrega: artPkg.direccion_de_entrega
            });
          }
        });
      }
    });

    transporte.articulos_por_unidad = Array.from(mapaArticulos.values());
    console.log(transporte.articulos_por_unidad);
  }

  especificaciones_transporte(event:any): void {
    const validacion = event.value != "" && this.validator.filtroAlfaNumerico(event.value);
    this.logisticBuyModel.observaciones = validacion ? event.value : '';
    validacion ? this.validator.correctoInputRow(event) : this.validator.errorInputRow(event);
  }

  public droppedTransito(files: NgxFileDropEntry[]) {
    // 1. Limpiamos estados para recibir el nuevo set de archivos
    this.anexosTransitoFiles = files;
    this.anexosTransitoNames = [];
    this.anexosTransitoDocs = [];

    for (let i = 0; i < files.length; i++) {
      const droppedFile = files[i];

      if (droppedFile.fileEntry.isFile) {
        const fileEntry = droppedFile.fileEntry as FileSystemFileEntry;

        fileEntry.file((file: File) => {
          const typoElement = file.type;
          const nameFile = file.name;
          const sizeFile = file.size;

          // 2. Validación de tipos y tamaño (2MB)
          const allowedTypes = ['application/pdf', 'text/xml', 'image/jpeg', 'image/jpg', 'image/png'];
          const isAllowedType = allowedTypes.includes(typoElement);
          const isAllowedSize = sizeFile <= 2000000;

          if (isAllowedType && isAllowedSize) {
            // 3. Inserción directa y limpia
            // Ya no necesitamos el ciclo for (j...) porque limpiamos al inicio
            this.anexosTransitoNames.push({ "typoElement": typoElement, "nameFile": nameFile });
            this.anexosTransitoDocs.push(file);

            console.log(`Archivo aceptado: ${nameFile}`);
          } else {
            // 4. Manejo de errores específico
            let mensajeError = '';
            if (!isAllowedSize) {
              mensajeError = `El archivo ${nameFile} excede el tamaño permitido (2MB)`;
            } else if (!isAllowedType) {
              mensajeError = `El archivo ${nameFile} tiene un formato no permitido (PDF, XML, JPG, PNG)`;
            }

            Swal.fire({
              position: 'top-end',
              icon: 'warning',
              title: mensajeError,
              showConfirmButton: false,
              timer: 3000
            });

            // Opcional: Remover de la lista de visualización si falló la validación técnica
            const index = this.anexosTransitoFiles.findIndex(f => f.relativePath === droppedFile.relativePath);
            if (index > -1) this.anexosTransitoFiles.splice(index, 1);
          }
        });
      }
    }
  }

  public fileOverTransito(event: any) {
    console.log(event);
  }

  public fileLeaveTransito(event: any) {
    console.log(event);
  }

  deleteAnexosTransito(posicion: number) {
    Swal.fire({
      title: this.translate.instant("swal_attenc"),
      text: "¿Desea eliminar el archivo seleccionado?",
      icon: 'question',
      showCancelButton: true,
      confirmButtonColor: '#388E3C',
      confirmButtonText: this.translate.instant("swal_yes_delete"), // Asegúrate de tener esta llave en tu i18n
      cancelButtonColor: '#D32F2F',
      cancelButtonText: this.translate.instant("swal_cancel"),
    }).then((result) => {
      if (result.isConfirmed) {
        // Eliminamos de los 3 arreglos usando el mismo índice
        this.anexosTransitoFiles.splice(posicion, 1);
        this.anexosTransitoNames.splice(posicion, 1);
        this.anexosTransitoDocs.splice(posicion, 1);

        Swal.fire({
          position: 'center',
          icon: 'success',
          title: 'Archivo eliminado correctamente',
          showConfirmButton: false,
          timer: 1500
        });
      }
    });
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
      let tieneArticulos = transp.articulos_por_unidad && transp.articulos_por_unidad.length > 0;
    
      // B: Todos los artículos seleccionados en esta unidad deben tener cantidad, SKU y GS1 completos
      let articulosCompletosOk = tieneArticulos && transp.articulos_por_unidad.every((trArt: any) => {
        const OKARTName = trArt.articulo_nombre !== '';
        const OKCantTotalAsig = trArt.cantidad_total_asignada &&  trArt.cantidad_total_asignada > 0 && trArt.cantidad_total_asignada <= trArt.cantidad_pendiente_transito;
        return OKARTName && OKCantTotalAsig;
      });

      // Validación de artículos seleccionados mediante el Checkbox
      // A: Debe tener al menos un artículo seleccionado en esta unidad
      let tienePaquetes = transp.paquetes_por_unidad && transp.paquetes_por_unidad.length > 0;
    
      // B: Todos los artículos seleccionados en esta unidad deben tener cantidad, SKU y GS1 completos
      let paquetesCompletosOk = tienePaquetes && transp.paquetes_por_unidad.every((paq: any) => {
        if (this.habilita_paquetes_add || this.tipo_punto_transbordo === 'last_mile_hub/estacion_reparto') {
          let completTranspPaqArticlesOk = paq.articulos.every((paq_art: any) => {
            const OKPaqNuevoCantPend = paq_art.cantidad_transitar &&  paq_art.cantidad_transitar > 0;
            return OKPaqNuevoCantPend;
          });
          const OKDataPaquete = paq.id_paquete && paq.tracking_number && paq.tracking_number != '' && paq.tipo_empaque && paq.tipo_empaque != '' && 
            paq.peso_kg && paq.peso_kg != '' && paq.articulos && paq.articulos.length > 0 && completTranspPaqArticlesOk;
          return OKDataPaquete;
        } else {
          let completTranspPaqArticlesOk = paq.articulosPaquete.every((paq_art: any) => {
            const OKPaqRecCantPend = paq_art.cantidad_empaquetada &&  paq_art.cantidad_empaquetada > 0;
            return OKPaqRecCantPend;
          });
          const OKDataPaquete = paq.token_paquete && paq.tracking_number && paq.tracking_number != '' && paq.tipo_empaque && paq.tipo_empaque != '' && 
            paq.peso_kg && paq.peso_kg != '' && paq.articulosPaquete && paq.articulosPaquete.length > 0 && completTranspPaqArticlesOk;
          return OKDataPaquete;
        }
        

      });
      return camposUnidadOk && articulosCompletosOk;// && paquetesCompletosOk;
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
        this.logisticaService.logisticaCompraContinuarRuta(
          this.logistica_seguimiento_token,
          this.token_punto_transbordo,
          this.tipo_punto_transbordo,
          this.habilita_paquetes_add,
          this.listado_paquetes_recibidos,
          
          this.logisticBuyModel,
          this.anexosTransitoDocs
        ).subscribe({
          next: (response) => {    
            let translate_response = this.translate.instant(response.message);        
            if (response.status === 'success') {
              this.primeAlerts.add({ severity: 'success', summary: 'SOS-México informa:', detail: translate_response });
              this.view_form_inicio_logistica = true; // Cerramos o limpiamos el modal/formulario
              form.reset();
              this.logisticBuyModel = new logisticaCompraModelo('','','','','','',false,[],'');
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
