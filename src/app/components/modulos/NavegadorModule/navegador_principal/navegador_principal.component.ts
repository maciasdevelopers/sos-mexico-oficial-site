import { ChangeDetectorRef, Component, OnDestroy, OnInit } from '@angular/core';
import { SentinelArkManager } from '../../../../servicios/shared/security/sentinel-ark-manager';
import { EmpresasServService } from '../../../../servicios/modulo_configuracion_general/empresas-serv.service';
import { TranslateService } from '@ngx-translate/core';
import Swal from 'sweetalert2';
import { HttpCancelService } from '../../../../servicios/shared/http/http-cancel.service';
import { Router } from '@angular/router';
import { Subject, interval, takeUntil, timer } from 'rxjs';
import { DatePipe } from '@angular/common';
//import { getMessaging, getToken, onMessage } from "@angular/fire/compat/messaging";
import { NotificacionesService } from '../../../../servicios/shared/communications/notificaciones.service';
import { ServNavSuperiorService } from '../../../../servicios/shared/ui/serv-nav-superior.service';
import { ConfirmationService, MessageService } from 'primeng/api';
import { SessionContextService } from '../../../../servicios/shared/security/session-context';

@Component({
  selector: 'nav_principal_inside_app',
  templateUrl: './navegador_principal.component.html',
  standalone: false,
  styleUrls: [
    './navegador_principal.component.css',
    '../../../../styles/navegador.css',
    '../../../../styles/landing.css',
    '../../../../styles/datatable.css',
    '../../../../styles/input_group.css',
    '../../../../styles/images.css',
    '../../../../styles/buttons.css',
    '../../../../styles/loading.css',
    '../../../../styles/collection.css',
    '../../../../styles/collapsible.css',
    '../../../../styles/passValidate.css',
    '../../../../styles/parallax.css',
    '../../../../styles/tooltips.css',
    '../../../../styles/colores.css',
    '../../../../styles/switches.css',
  ],
  providers: [MessageService, ConfirmationService]
})
export class NavegadorPrincipalComponent implements OnInit, OnDestroy {
  public isCollapsedNavegador: boolean = true;
  public sidebarVisible: boolean = false;
  public isCollapsedSSIC: boolean = true;
  listaModulos: any[] = [];
  listEmpresasVinc: any = [];
  public modalEmpresasVinculadasAlUsuarioVisible: boolean = false;
  public modalNotificacionesAlUsuarioVisible: boolean = false;
  menuItems: any = [];
  boolModuloElegido: boolean = false;

  public identidad: any;

  //fechas
  public pipe: any;
  public fechaCDMX_semana: string = "";
  public fechaCDMX_dia: string = "";
  public fechaCDMX_mes: string = "";
  public fechaCDMX_ano: string = "";
  public horaCDMX: string = "";
  pipeCDMX = new DatePipe('es_MX');//
  public fechaLocal_semana: string = "";
  public fechaLocal_dia: string = "";
  public fechaLocal_mes: string = "";
  public fechaLocal_ano: string = "";
  public horaLocal: string = "";
  public zona_horaria_utc: string = "";

  //perfiles de usuario
  public settings_lenguaje_string: string;
  public selected: string = 'None';
  options = {};

  //menuSSIC:any = []; 
  menuSSIC: any = [];
  //TreeNode this.dataTree: TreeNode[];
  menuTercAssoc: any = [];
  menuTercClientes: any = [];
  menuUserCotizaciones: any = [];
  menuTercProveedores: any = [];
  menuLogistica: any = [];
  menuTercEmpleados: any = [];
  menuDescargaXML: any = [];
  menuGestionProyectos: any = [];
  menuPerfilEmpresa: any = [];
  menuPerfilUsuario: any = [];
  menuConfigGeneral: any = [];
  cfgExpanded: boolean = false;
  moduloSearchTerm: string = '';

  isModuleEnabled(mdl: any): boolean {
    return Boolean(this.empresa_to_access && mdl?.modulo_acceso && !mdl?.modulo_mantenimiento);
  }

  get hasSettingsInModulos(): boolean {
    return this.listaModulos.some((m: any) => m?.inside_abrev === 'configuracion_general');
  }

  get filteredListaModulos(): any[] {
    const query = this.moduloSearchTerm.trim().toLowerCase();
    if (!query) {
      return this.listaModulos;
    }
    return this.listaModulos.filter((mdl: any) => {
      const label = (this.translate.instant(mdl.inside_abrev) || mdl.inside_abrev || '').toLowerCase();
      return label.includes(query);
    });
  }

  clearModuleSearch(): void {
    this.moduloSearchTerm = '';
  }

  toggleDrawerModule(mdl: any): void {
    if (!this.isModuleEnabled(mdl)) {
      return;
    }
    const nextState = !mdl.expanded;
    this.listaModulos.forEach((item: any) => {
      item.expanded = false;
    });
    this.cfgExpanded = false;
    mdl.expanded = nextState;
  }

  toggleDrawerSettings(): void {
    const nextState = !this.cfgExpanded;
    this.listaModulos.forEach((item: any) => {
      item.expanded = false;
    });
    this.cfgExpanded = nextState;
  }

  getModuleIcon(moduloNombre: string): string {
    switch (moduloNombre) {
      case 'ssic': return 'fa-solid fa-layer-group';
      case 'descarga_xml': return 'fa-solid fa-file-code';
      case 'logistica': return 'fa-solid fa-truck-fast';
      case 'cotizaciones': return 'fa-solid fa-file-invoice-dollar';
      case 'gestion_proyectos': return 'fa-solid fa-diagram-project';
      case 'ter_asoc': return 'fa-solid fa-handshake';
      case 'ter_cli': return 'fa-solid fa-users';
      case 'ter_prv': return 'fa-solid fa-boxes-packing';
      case 'ter_emp': return 'fa-solid fa-id-badge';
      case 'configuracion_general': return 'fa-solid fa-sliders';
      default: return 'fa-solid fa-cube';
    }
  }

  getModuleAccentClass(moduloNombre: string): string {
    switch (moduloNombre) {
      case 'ssic': return 'accent-blue';
      case 'descarga_xml': return 'accent-cyan';
      case 'logistica': return 'accent-amber';
      case 'cotizaciones': return 'accent-emerald';
      case 'gestion_proyectos': return 'accent-violet';
      case 'ter_asoc': return 'accent-teal';
      case 'ter_cli': return 'accent-indigo';
      case 'ter_prv': return 'accent-orange';
      case 'ter_emp': return 'accent-rose';
      case 'configuracion_general': return 'accent-slate';
      default: return 'accent-blue';
    }
  }

  onDrawerNodeSelected(event: any): void {
    const node = event?.node;
    if (!node || node.disabled) {
      return;
    }
    if (node.link) {
      this.onNodeSelected(event);
      this.sidebarVisible = false;
      return;
    }
    if (node.children?.length) {
      node.expanded = !node.expanded;
    }
  }

  openUserProfileFromDrawer(): void {
    this.sidebarVisible = false;
    this.routerr.navigate(['./plataformas/perfil_usuario']);
  }

  openEmpresasFromDrawer(): void {
    this.sidebarVisible = false;
    this.modalEmpresasVinculadasAlUsuarioVisible = true;
  }

  logoutFromDrawer(): void {
    this.sidebarVisible = false;
    this.lgoutFunct();
  }

  getMenuForModule(moduloNombre: string) {
    switch (moduloNombre) {
      case 'ssic': return this.menuSSIC;
      case 'ter_asoc': return this.menuTercAssoc;
      case 'ter_cli': return this.menuTercClientes;
      case 'cotizaciones': return this.menuUserCotizaciones;
      case 'ter_prv': return this.menuTercProveedores;
      case 'logistica': return this.menuLogistica;
      case 'ter_emp': return this.menuTercEmpleados;
      case 'descarga_xml': return this.menuDescargaXML;
      case 'gestion_proyectos': return this.menuGestionProyectos;
      case 'configuracion_general': return this.menuConfigGeneral;
      default: return null;
    }
  }
  notificaciones_sin_leer: number = 0;
  notificacionesList: any = [];
  empresa_to_access: any = null;

  expandedKeys: { [key: string]: boolean } = {};

  private destruiyeNavBar$ = new Subject<void>();

  get empresa$() {
    //console.log(this.sessionContext.empresa$());empresa_to_access_modules
    return this.sessionContext.empresa$();
  }

  constructor(
    private routerr: Router,
    private translate: TranslateService,
    private httpCancelServ: HttpCancelService,
    private navSupServ: ServNavSuperiorService,
    private cd: ChangeDetectorRef,
    private sentinela: SentinelArkManager,
    private primeAlerts: MessageService,
    protected readonly sessionContext: SessionContextService,
    private notifServ: NotificacionesService,
    private empService: EmpresasServService
  ) {
    this.identidad = this.sentinela.getIdentifUsuario();
    this.pipe = new DatePipe(this.sessionContext.empresa_data?.codigo_pais);//'es_MX'
    this.zona_horaria_utc = 'UTC-6';
    this.settings_lenguaje_string = "" + localStorage.getItem('system_lenguaje');
    // //console.log(this.sessionContext.lenguaje);
    // this.translate.use(this.sessionContext.lenguaje/*this.settings_lenguaje_string*/);
  }

  ngOnInit(): void {
    this.empresa$.pipe(takeUntil(this.destruiyeNavBar$)).subscribe(empresa => {
      if (empresa) {
        this.sessionContext.loadModulosList();
        this.sessionContext.startPollingModulos(30000);
        this.sessionContext.loadSettingsList();
      }
    });

    this.sessionContext.lenguaje$.pipe(takeUntil(this.destruiyeNavBar$)).subscribe(lang => {
      if (lang) {
        this.translate.use(lang);
      }
    });

    this.sessionContext.modulos$.subscribe(modulos => {
      this.listaModulos = modulos.map((m: any) => ({ ...m, expanded: false }));
    });
    this.sessionContext.empresa$().subscribe(empresa => {
      this.empresa_to_access = empresa;
    });
    this.inicializaMenus();
    this.listenNotificaciones();
    this.listaEmpresasVinculadasUser();
    this.relojAutomatico();
    this.getPermLogin();

    const contadorReloj = interval(1000);
    contadorReloj.pipe(takeUntil(this.destruiyeNavBar$)).subscribe((n: any) => {
      this.relojAutomatico();
    });
  }

  listenNotificaciones() {
    this.notifServ.getNotificacionesSinLeerUser().pipe(takeUntil(this.destruiyeNavBar$)).subscribe(
      (data) => {
        this.notificaciones_sin_leer = data.length;
        this.cd.detectChanges();
      }
    );
    this.notifServ.getNotificacionesUser().pipe(takeUntil(this.destruiyeNavBar$)).subscribe(
      (data) => {
        this.notificacionesList = data;
        this.cd.detectChanges();
        //console.log(this.notificacionesList);
      }
    );
    //this.routerr.navigate(['./plataformas/ssic/contabilidad/catalogos/activos_fijos']);
  }

  inicializaMenus() {
    const es_admin_emp = this.sessionContext.empresa_data?.es_administradora;

    // Si sector_gerencia puede ser undefined/null, usa navegación segura y encadenamiento lógico
    const sector_gerencia = this.sessionContext.empresa_data?.conf_gerencia || [];
    const sector_ingresos = this.sessionContext.empresa_data?.conf_ingresos || [];
    const sector_egresos = this.sessionContext.empresa_data?.conf_egresos || [];
    const sector_inventarios = this.sessionContext.empresa_data?.conf_inventarios || [];
    const sector_produ_process = this.sessionContext.empresa_data?.conf_produ_process || [];
    const sector_finanzas = this.sessionContext.empresa_data?.conf_finanzas || [];
    const sector_valor_humano = this.sessionContext.empresa_data?.conf_valor_humano || [];
    const sector_contabilidad = this.sessionContext.empresa_data?.conf_contabilidad || [];
    const sector_tec_info = this.sessionContext.empresa_data?.conf_tec_info || [];
    
    // Retorna true si al menos un elemento tiene bool_acceso en true/1
    const acceso_gerencia: boolean = sector_gerencia.some((gere: any) => Boolean(gere.bool_acceso));
    const acceso_ingresos: boolean = sector_ingresos.some((gere: any) => Boolean(gere.bool_acceso));
    const acceso_egresos: boolean = sector_egresos.some((gere: any) => Boolean(gere.bool_acceso));
    const acceso_inventarios: boolean = sector_inventarios.some((gere: any) => Boolean(gere.bool_acceso));
    const acceso_produ_process: boolean = sector_produ_process.some((gere: any) => Boolean(gere.bool_acceso));
    const acceso_finanzas: boolean = sector_finanzas.some((gere: any) => Boolean(gere.bool_acceso));
    const acceso_valor_humano: boolean = sector_valor_humano.some((gere: any) => Boolean(gere.bool_acceso));
    const acceso_contabilidad: boolean = sector_contabilidad.some((gere: any) => Boolean(gere.bool_acceso));
    const acceso_tec_info: boolean = sector_tec_info.some((gere: any) => Boolean(gere.bool_acceso));
    //console.log(es_admin_emp);

    this.menuSSIC = [
      {
        key: '0', label: 'ssic_menu_ger', data: 'folder_monitoreo', disabled:!acceso_gerencia,styleClass: acceso_gerencia ? 'nodo-destacado text-blue-600 font-bold' : 'nodo-bloqueado opacity-50',
        children: [
          {
            key: '0-0', label: 'menu_moni', data: 'folder_monitoreo',
            children: [
              {
                key: '0-0-0', label: 'menu_pos_notes',
                children: [
                  { key: '0-0-0-0', label: 'menu_notes_cat', link: './plataformas/ssic/ingresos/mostrador/ventas_catalogo' },
                  { key: '0-0-0-1', label: 'menu_notes_new', link: './plataformas/ssic/ingresos/mostrador/ventas_registro' }
                ]
              },
              {
                key: '0-0-1', label: 'menu_sales_orders',
                children: [
                  { key: '0-0-1-0', label: 'menu_orders_cat', link: './plataformas/ssic/ingresos/listadepedidos' },
                  { key: '0-0-1-1', label: 'menu_orders_new', link: './plataformas/ssic/ingresos/altadeopedidos' }
                ]
              },
              { key: '0-0-2', label: 'menu_cust_adv', link: './plataformas/ssic/ingresos/anticipos_de_clientes' },
              { key: '0-0-3', label: 'menu_prod_deliv', link: './plataformas/ssic/ingresos/entrega_de_productos_al_cliente' },
              { key: '0-0-4', label: 'menu_sales_ret', link: './plataformas/ssic/ingresos/devoluciones_sobre_ventas' },
              { key: '0-0-5', label: 'menu_credit_notes', link: './plataformas/ssic/ingresos/notas_de_credito' },
              { key: '0-0-6', label: 'menu_cfdi_req', link: './plataformas/ssic/ingresos/solicitud_para_emision_de_cfdi' },
              { key: '0-0-7', label: 'menu_invoicing', link: './plataformas/ssic/ingresos/facturacion_fiscal_mx' },
              { key: '0-0-8', label: 'Notas de crédito (Fiscal MX)', link: './plataformas/ssic/ingresos/notas_de_credito_fiscal_mx' },
              { key: '0-0-9', label: 'menu_debit_notes', link: './plataformas/ssic/ingresos/notas_de_credito_fiscal_mx' },
              { key: '0-0-10', label: 'menu_commissions', link: './plataformas/ssic/gerencia/comisiones_catalogo' }
            ]
          },
          {
            key: '0-1', label: 'menu_reports', data: 'folder_reportes',
            children: [
              { key: '0-1-0', label: 'clientes', link: './plataformas/ssic/ingresos/clientes' },
              { key: '0-1-1', label: 'menu_sales_products', link: './plataformas/ssic/ingresos/productos_para_venta' },
              { key: '0-1-2', label: 'menu_sales_services', link: './plataformas/ssic/ingresos/servicios_para_venta' },
              { key: '0-1-3', label: 'menu_sales_taxes', link: './plataformas/ssic/ingresos/impuestos_aplicables_a_ventas' },
              { key: '0-1-4', label: 'menu_discounts', link: './plataformas/ssic/ingresos/descuentos' },
              { key: '0-1-5', label: 'menu_promotions', link: './plataformas/ssic/ingresos/promociones' },
            ]
          },
          {
            key: '0-2', label: 'menu_admin_reports', data: 'folder_reportes_admin',
            children: [
              { key: '0-2-0', label: 'menu_general_items_list', link: './plataformas/ssic/ingresos/lista_general_de_partidas' },
              { key: '0-2-1', label: 'menu_open_items_list', link: './plataformas/ssic/ingresos/lista_de_partidas_abiertas' },
              { key: '0-2-2', label: 'menu_closed_items_list', link: './plataformas/ssic/ingresos/lista_de_partidas_cerradas' },
              { key: '0-2-3', label: 'menu_gross_sales_report', link: './plataformas/ssic/ingresos/ventas_brutas' },
              { key: '0-2-4', label: 'menu_sales_after_discounts', link: './plataformas/ssic/ingresos/ventas_despues_de_descuentos' },
              { key: '0-2-5', label: 'menu_returns_report', link: './plataformas/ssic/ingresos/reporte_de_devoluciones' },
              { key: '0-2-6', label: 'menu_cost_of_sales', link: './plataformas/ssic/ingresos/costo_de_ventas' },
              { key: '0-2-7', label: 'menu_net_sales_report', link: './plataformas/ssic/ingresos/reporte_de_ventas_netas' },
              { key: '0-2-8', label: 'menu_ar_aging', link: './plataformas/ssic/ingresos/antigüedad_de_saldos_por_cobrar' },
              { key: '0-2-9', label: 'menu_specific_sales_report', link: './plataformas/ssic/ingresos/reporte_especifico_sobre_ventas' },
              { key: '0-2-10', label: 'menu_tax_accounting_reconc_sales', link: './plataformas/ssic/ingresos/conciliacion_fiscal-contable_relacionada_con_ventas' },
            ]
          },
          {
            key: '0-3', label: 'menu_financial_reports', data: 'folder_reportes_financieros',
            children: [
              { key: '0-3-0', label: 'menu_general_items_list', link: './plataformas/ssic/ingresos/lista_general_de_partidas' },
              { key: '0-3-1', label: 'menu_open_items_list', link: './plataformas/ssic/ingresos/lista_de_partidas_abiertas' },
              { key: '0-3-2', label: 'menu_closed_items_list', link: './plataformas/ssic/ingresos/lista_de_partidas_cerradas' },
              { key: '0-3-3', label: 'menu_gross_sales_report', link: './plataformas/ssic/ingresos/ventas_brutas' },
              { key: '0-3-4', label: 'menu_sales_after_discounts', link: './plataformas/ssic/ingresos/ventas_despues_de_descuentos' },
              { key: '0-3-5', label: 'menu_returns_report', link: './plataformas/ssic/ingresos/reporte_de_devoluciones' },
              { key: '0-3-6', label: 'menu_cost_of_sales', link: './plataformas/ssic/ingresos/costo_de_ventas' },
              { key: '0-3-7', label: 'menu_net_sales_report', link: './plataformas/ssic/ingresos/reporte_de_ventas_netas' },
              { key: '0-3-8', label: 'menu_ar_aging', link: './plataformas/ssic/ingresos/antigüedad_de_saldos_por_cobrar' },
              { key: '0-3-9', label: 'menu_specific_sales_report', link: './plataformas/ssic/ingresos/reporte_especifico_sobre_ventas' },
              { key: '0-3-10', label: 'menu_tax_accounting_reconc_sales', link: './plataformas/ssic/ingresos/conciliacion_fiscal-contable_relacionada_con_ventas' },
            ]
          },
          {
            key: '0-4', label: 'menu_accounting_reports', data: 'folder_reportes_contables',
            children: [
              { key: '0-4-0', label: 'menu_general_items_list', link: './plataformas/ssic/ingresos/lista_general_de_partidas' },
              { key: '0-4-1', label: 'menu_open_items_list', link: './plataformas/ssic/ingresos/lista_de_partidas_abiertas' },
              { key: '0-4-2', label: 'menu_closed_items_list', link: './plataformas/ssic/ingresos/lista_de_partidas_cerradas' },
              { key: '0-4-3', label: 'menu_gross_sales_report', link: './plataformas/ssic/ingresos/ventas_brutas' },
              { key: '0-4-4', label: 'menu_sales_after_discounts', link: './plataformas/ssic/ingresos/ventas_despues_de_descuentos' },
              { key: '0-4-5', label: 'menu_returns_report', link: './plataformas/ssic/ingresos/reporte_de_devoluciones' },
              { key: '0-4-6', label: 'menu_cost_of_sales', link: './plataformas/ssic/ingresos/costo_de_ventas' },
              { key: '0-4-7', label: 'menu_net_sales_report', link: './plataformas/ssic/ingresos/reporte_de_ventas_netas' },
              { key: '0-4-8', label: 'menu_ar_aging', link: './plataformas/ssic/ingresos/antigüedad_de_saldos_por_cobrar' },
              { key: '0-4-9', label: 'menu_specific_sales_report', link: './plataformas/ssic/ingresos/reporte_especifico_sobre_ventas' },
              { key: '0-4-10', label: 'menu_tax_accounting_reconc_sales', link: './plataformas/ssic/ingresos/conciliacion_fiscal-contable_relacionada_con_ventas' },
            ]
          },
        ]
      },
      {
        key: '1', label: 'ssic_menu_ing', data: 'folder_monitoreo', disabled:!acceso_ingresos,styleClass: acceso_ingresos ? 'nodo-destacado text-blue-600 font-bold' : 'nodo-bloqueado opacity-50',
        children: [
          { key: '1-0', label: 'menu_sales', link: './plataformas/ssic/ingresos/ventas' },
          {
            key: '1-1', label: 'menu_catalogs',
            children: [
              { key: '1-1-0', label: 'clientes', link: './plataformas/ssic/ingresos/clientes' },
              { key: '1-1-4', label: 'menu_discounts', link: './plataformas/ssic/ingresos/descuentos' },
              { key: '1-1-5', label: 'menu_promotions', link: './plataformas/ssic/ingresos/promociones' },
              { key: '1-1-6', label: 'menu_sales_taxes', link: './plataformas/ssic/contabilidad/catalogo_general_impuestos' },
            ]
          },
          {
            key: '1-2', label: 'cancel_soli', link: './plataformas/ssic/ingresos/solicitudes_de_cancelacion'
          },
          {
            key: '1-3', label: 'menu_reports',
            children: [
              { key: '1-3-0', label: 'menu_general_items_list', link: './plataformas/ssic/ingresos/lista_general_de_partidas' },
              { key: '1-3-1', label: 'menu_open_items_list', link: './plataformas/ssic/ingresos/lista_de_partidas_abiertas' },
              { key: '1-3-2', label: 'menu_closed_items_list', link: './plataformas/ssic/ingresos/lista_de_partidas_cerradas' },
              { key: '1-3-3', label: 'menu_gross_sales_report', link: './plataformas/ssic/ingresos/ventas_brutas' },
              { key: '1-3-4', label: 'menu_sales_after_discounts', link: './plataformas/ssic/ingresos/ventas_despues_de_descuentos' },
              { key: '1-3-5', label: 'menu_returns_report', link: './plataformas/ssic/ingresos/reporte_de_devoluciones' },
              { key: '1-3-6', label: 'menu_cost_of_sales', link: './plataformas/ssic/ingresos/costo_de_ventas' },
              { key: '1-3-7', label: 'menu_net_sales_report', link: './plataformas/ssic/ingresos/reporte_de_ventas_netas' },
              { key: '1-3-8', label: 'menu_ar_aging', link: './plataformas/ssic/ingresos/antigüedad_de_saldos_por_cobrar' },
              { key: '1-3-9', label: 'menu_specific_sales_report', link: './plataformas/ssic/ingresos/reporte_especifico_sobre_ventas' },
              { key: '1-3-10', label: 'menu_tax_accounting_reconc_sales', link: './plataformas/ssic/ingresos/conciliacion_fiscal-contable_relacionada_con_ventas' },
            ]
          }
          /*
          children:[
            {key:'0-0-9-0',label:'Solicitudes de facturación',link:'./plataformas/ssic/ingresos/solicitudes_facturacion'},
            {key:'0-0-9-1',label:'Registro de nueva factura',link:'./plataformas/ssic/ingresos/nueva_factura'}
          ]
          */
        ]
      },
      {
        key: '2', label: 'ssic_menu_egr', data: 'folder_monitoreo', disabled:!acceso_egresos,styleClass: acceso_egresos ? 'nodo-destacado text-blue-600 font-bold' : 'nodo-bloqueado opacity-50',
        children: [
          { key: '2-0', label: 'menu_purchases', link: './plataformas/ssic/egresos/ordenes_de_compra' },
          { key: '2-1', label: 'menu_purchasing_logistics', link: './plataformas/ssic/egresos/logistica_de_compras' },
          { key: '2-2', label: 'menu_commissions_reimbursements', link: './plataformas/ssic/egresos/comisiones_y_reembolsos' },
          { key: '2-3', label: 'menu_cancellation_requests', link: './plataformas/ssic/egresos/solicitudes_de_cancelacion' },
          {
            key: '2-4', label: 'menu_catalogs',
            children: [
              { key: '2-4-0', label: 'menu_suppliers', link: './plataformas/ssic/egresos/proveedores' },
              { key: '2-4-1', label: 'menu_purchase_taxes', link: './plataformas/ssic/contabilidad/catalogo_general_impuestos' },

            ]
          },
          {
            key: '2-5', label: 'menu_reports',
            children: [
              { key: '2-5-0', label: 'menu_general_items_list', link: './plataformas/ssic/egresos/lista_general_de_partidas' },
              { key: '2-5-1', label: 'menu_open_items_list', link: './plataformas/ssic/egresos/lista_de_partidas_abiertas' },
              { key: '2-5-2', label: 'menu_closed_items_list', link: './plataformas/ssic/egresos/lista_de_partidas_cerradas' },
              { key: '2-5-3', label: 'menu_product_purchase_report', link: './plataformas/ssic/egresos/reporte_de_compra_de_productos' },
              { key: '2-5-4', label: 'menu_service_procurement_report', link: './plataformas/ssic/egresos/reporte_de_contratacion_de_servicios' },
              { key: '2-5-5', label: 'menu_ap_aging', link: './plataformas/ssic/egresos/antigüedad_de_saldos_por_pagar' },
              { key: '2-5-6', label: 'menu_tax_accounting_reconc_purchases', link: './plataformas/ssic/egresos/conciliacion_fiscal-contable_relacionada_con_compras' },
            ]
          },
          {key: '2-6', label: 'Reclasificación de compras', link: './plataformas/ssic/egresos/reclasificacion_compras'},
        ]
      },
      {
        key: '3', label: 'ssic_menu_inven', data: 'folder_monitoreo', disabled:!acceso_inventarios,styleClass: acceso_inventarios ? 'nodo-destacado text-blue-600 font-bold' : 'nodo-bloqueado opacity-50',
        children: [
          {
            key: '3-0', label: 'menu_inv_movement_records',
            children: [
              { key: '3-0-0', label: 'menu_reception_orders', link: './plataformas/ssic/inventarios/ordenes_de_recepcion' },
              { key: '3-0-1', label: 'menu_inv_incident_rep', link: './plataformas/ssic/inventarios/reporte_de_incidencias' },
              { key: '3-0-2', label: 'menu_alternate_items', link: './plataformas/ssic/inventarios/articulos_alternos' },
              { key: '3-0-3', label: 'menu_cost_adjustments_arrival', link: './plataformas/ssic/inventarios/ajustes_a_los_costos_por_arribo_de_mercancias_compradas' },
              { key: '3-0-4', label: 'menu_stock_lock_unlock', link: './plataformas/ssic/inventarios/bloqueo_desbloqueo_de_existencias' },
              { key: '3-0-5', label: 'menu_manual_inv_adjustments', link: './plataformas/ssic/inventarios/ajustes_manuales_a_los_inventarios' },
            ]
          },
          {
            key: '3-1', label: 'menu_catalogs',
            children: [
              { key: '3-1-0', label: 'menu_products', link: './plataformas/ssic/inventarios/productos' },
              { key: '3-1-1', label: 'menu_services', link: './plataformas/ssic/inventarios/servicios' },
              { key: '3-1-2', label: 'menu_barcodes', link: './plataformas/ssic/inventarios/codigos_de_barras' },
              { key: '3-1-3', label: 'menu_lots', link: './plataformas/ssic/inventarios/lotes' },
              { key: '3-1-4', label: 'menu_customs_declarations', link: './plataformas/ssic/inventarios/pedimentos_aduanales' },
              { key: '3-1-5', label: 'menu_serial_numbers', link: './plataformas/ssic/inventarios/series' },
              { key: '3-1-6', label: 'menu_product_lines', link: './plataformas/ssic/inventarios/lineas_de_productos' },
              { key: '3-1-7', label: 'menu_departments', link: './plataformas/ssic/inventarios/departamentos' },
              { key: '3-1-8', label: 'menu_fixed_assets', link: './plataformas/ssic/inventarios/activos_fijos' },
              { key: '3-1-9', label: 'menu_deferred_assets', link: './plataformas/ssic/inventarios/activos_diferidos' },
              { key: '3-1-10', label: 'menu_establishments', link: './plataformas/ssic/inventarios/establecimientos' },
              { key: '3-1-11', label: 'menu_units_of_measure', link: './plataformas/ssic/inventarios/unidades_de_medida' },
            ]
          },
          {
            key: '3-2', label: 'menu_reports',
            children: [
              //children:[
              //  {key:'3-2-0-0',label:'Catálogo de productos',link:'./plataformas/ssic/inventarios/catalogodeproductos'},
              //  {key:'3-2-0-1',label:'Alta de productos',link:'./plataformas/ssic/inventarios/altadeproductos'},
              //  {key:'3-2-0-2',label:'Catálogo de pedimentos aduanales',link:'./plataformas/ssic/inventarios/catalogodepedimentos'},
              //  {key:'3-2-0-3',label:'Alta de pedimentos aduanales',link:'./plataformas/ssic/inventarios/altadepedimentos'},
              //]
              { key: '3-2-0', label: 'menu_general_products_services_list', link: './plataformas/ssic/inventarios/lista_general_de_productos_y_servicios' },
              { key: '3-2-1', label: 'menu_kardex', link: './plataformas/ssic/inventarios/kardex_de_inventarios' },
              { key: '3-2-2', label: 'menu_stock_report', link: './plataformas/ssic/inventarios/reporte_de_stock' },
              { key: '3-2-3', label: 'menu_committed_products_report', link: './plataformas/ssic/inventarios/reporte_de_productos_comprometidos' },
              { key: '3-2-4', label: 'menu_transit_purchase_report', link: './plataformas/ssic/inventarios/reporte_de_productos_transito_por_compra' },
              { key: '3-2-5', label: 'menu_transit_sales_report', link: './plataformas/ssic/inventarios/reporte_de_productos_transito_por_venta' },
              { key: '3-2-6', label: 'menu_product_turnover_report', link: './plataformas/ssic/inventarios/reporte_de_rotacion_de_productos' },
              { key: '3-2-7', label: 'menu_establishments' },
            ]
          }
        ]
      },
      {
        key: '4', label: 'ssic_menu_prod', data: 'folder_monitoreo', disabled:!acceso_produ_process,styleClass: acceso_produ_process ? 'nodo-destacado text-blue-600 font-bold' : 'nodo-bloqueado opacity-50',
        children: [
          {
            key: '4-0', label: 'menu_planning',
            children: [
              { key: '4-0-0', label: 'menu_production_resources_list', link: './plataformas/ssic/produccion_en_proceso/lista_de_recursos_para_produccion' },
              { key: '4-0-1', label: 'menu_planned_raw_materials', link: './plataformas/ssic/produccion_en_proceso/materia_prima_planeada' },
              { key: '4-0-2', label: 'menu_planned_human_resources', link: './plataformas/ssic/produccion_en_proceso/recurso_humano_planeado' },
              { key: '4-0-3', label: 'menu_planned_other_concepts', link: './plataformas/ssic/produccion_en_proceso/otros_conceptos_planeados' },
              { key: '4-0-4', label: 'menu_work_timeline', link: './plataformas/ssic/produccion_en_proceso/cronologia_del_trabajo' },
            ]
          },
          {
            key: '4-1', label: 'menu_production',
            children: [
              { key: '4-1-0', label: 'menu_production_order', link: './plataformas/ssic/produccion_en_proceso/orden_de_produccion' },
              { key: '4-1-1', label: 'menu_production_material_receipt', link: './plataformas/ssic/produccion_en_proceso/recibo_de_materiales_para_produccion' },
              { key: '4-1-2', label: 'menu_resources_consumed_production', link: './plataformas/ssic/produccion_en_proceso/recursos_consumidos_durante_la_produccion' }
            ]
          },
          {
            key: '4-2', label: 'menu_reports',
            children: [
              { key: '4-2-0', label: 'menu_general_items_list', link: './plataformas/ssic/produccion_en_proceso/lista_general_de_partidas' },
              { key: '4-2-1', label: 'menu_open_items_list', link: './plataformas/ssic/produccion_en_proceso/lista_de_partidas_abiertas' },
              { key: '4-2-2', label: 'menu_closed_items_list', link: './plataformas/ssic/produccion_en_proceso/lista_de_partidas_cerradas' },
              { key: '4-2-3', label: 'menu_planned_vs_executed_report', link: './plataformas/ssic/produccion_en_proceso/reporte_comparativo_entre_planeado_y_ejecutado' }
            ]
          }
        ]
      },
      {
        key: '5', label: 'ssic_menu_fnzs', data: 'folder_monitoreo', disabled:!acceso_finanzas,styleClass: acceso_finanzas ? 'nodo-destacado text-blue-600 font-bold' : 'nodo-bloqueado opacity-50',
        children: [
          { key: '5-0', label: 'menu_collection_orders', link: './plataformas/ssic/finanzas/ordenes_de_cobro' },
          { key: '5-1', label: 'menu_payment_orders', link: './plataformas/ssic/finanzas/ordenes_de_pago' },
          { key: '5-1', label: 'menu_payroll_dispersal_orders', link: './plataformas/ssic/finanzas/ordenes_de_dispersion_de_nomina' },
          {
            key: '5-2', label: 'menu_financial_movement_records',
            children: [
              { key: '5-2-0', label: 'menu_money_in_record', link: './plataformas/ssic/finanzas/registro_de_entrada_de_dinero' },
              { key: '5-2-1', label: 'menu_money_out_record', link: './plataformas/ssic/finanzas/registro_de_salida_de_dinero' },
              { key: '5-2-2', label: 'menu_inter_account_transfers', link: './plataformas/ssic/finanzas/movimientos_entre_cuentas_propias' },
              { key: '5-2-3', label: 'menu_internal_financial_reconciliation', link: './plataformas/ssic/finanzas/reconciliacion_interna_financiera' },
              { key: '5-2-4', label: 'menu_manual_adjustment_record', link: './plataformas/ssic/finanzas/registro_manual_de_ajustes' },
              { key: '5-2-5', label: 'menu_pos_financial_closing', link: './plataformas/ssic/finanzas/corte_financiero_de_punto_de_notas_de_venta_mostrador' },
              { key: '5-2-6', label: 'menu_cash_fund_reconciliation', link: './plataformas/ssic/finanzas/conciliacion_de_fondo_de_caja' },
              { key: '5-2-7', label: 'menu_bank_reconciliation', link: './plataformas/ssic/finanzas/conciliacion_bancaria' },
              { key: '5-2-8', label: 'menu_e_wallet_reconciliation', link: './plataformas/ssic/finanzas/conciliacion_de_monederos_electronicos' },
              { key: '5-2-9', label: 'menu_digital_platform_reconciliation', link: './plataformas/ssic/finanzas/conciliacion_de_plataformas_electronicas' }
            ]
          },
          {
            key: '5-3', label: 'menu_catalogs',
            children: [
              { key: '5-3-0', label: 'menu_creditors', link: './plataformas/ssic/finanzas/acreedores' },
              { key: '5-3-1', label: 'menu_debtors', link: './plataformas/ssic/finanzas/deudores' },
              { key: '5-3-2', label: 'menu_pos_counter', link: './plataformas/ssic/finanzas/punto_de_venta' },
              { key: '5-3-3', label: 'menu_cash_fund', link: './plataformas/ssic/finanzas/cajas' },
              { key: '5-3-4', label: 'menu_bank_accounts', link: './plataformas/ssic/finanzas/cuentas_bancarias' },
              { key: '5-3-5', label: 'menu_devices', link: './plataformas/ssic/finanzas/dispositivos' },
              { key: '5-3-6', label: 'menu_e_wallets', link: './plataformas/ssic/finanzas/monederos_electronicos' },
              { key: '5-3-7', label: 'menu_digital_platforms', link: './plataformas/ssic/finanzas/plataformas_electronicas' },
              { key: '5-3-8', label: 'menu_fed_state_municipal', link: './plataformas/ssic/finanzas/federacion_estados_y_municipios' },
              { key: '5-3-9', label: 'menu_economic_indicators', link: './plataformas/ssic/finanzas/indicadores_economicos' },
              { key: '5-3-10', label: 'menu_currencies', link: './plataformas/ssic/finanzas/monedas_y_divisas' },
            ]
          },
          {
            key: '5-4', label: 'menu_reports',
            children: [
              { key: '5-4-0', label: 'menu_financial_movement_statement', link: './plataformas/ssic/finanzas/estado_de_movimientos_financieros' }
            ]
          },
          {
            key: '5-5', label: 'menu_cancellation_requests', link: './plataformas/ssic/finanzas/solicitudes_de_cancelacion'
          },
          //{key:'0-0',label: 'Control de movimientos bancarios',link:'./plataformas/ssic/finanzas/control_movimientos_bancarios'},
          //{key:'0-0',label: 'Control de movimientos en efectivo',link:'./plataformas/ssic/finanzas/control_movimientos_en_efectivo'},
          //{key:'0-0',label: 'menu_commissions',link:'./plataformas/ssic/finanzas/comisiones'},
          //{key:'0-0',label: 'Ajustes y cuentas propias'},
          //{key:'0-0',label: 'Información bancaria'},
          //{key:'0-0',label: 'menu_economic_indicators',link:'./plataformas/ssic/finanzas/indicadores_economicos'},
          //{key:'0-0',label: 'menu_reimbursements',link:'./plataformas/ssic/finanzas/reembolsos'},
          //{key:'0-0',label: 'Justificación de gastos',link:'./plataformas/ssic/finanzas/justificacion_de_gastos'},
        ]
      },
      {
        key: '6', label: 'ssic_menu_vhn', data: 'folder_monitoreo', disabled:!acceso_valor_humano,styleClass: acceso_valor_humano ? 'nodo-destacado text-blue-600 font-bold' : 'nodo-bloqueado opacity-50',
        children: [
          {
            key: '6-0', label: 'menu_human_val_linked_records',
            children: [
              { key: '6-0-0', label: 'menu_social_security_isn', link: './plataformas/ssic/valor_humano/aportaciones_e_isn' },
              { key: '6-0-1', label: 'menu_equipment_responsibilities', link: './plataformas/ssic/valor_humano/resposivas_de_equipo_herremientas_y_otros' },
              { key: '6-0-2', label: 'menu_attendance_incidents', link: './plataformas/ssic/valor_humano/asistencias_e_incidencias' },
              { key: '6-0-3', label: 'menu_vacation_request', link: './plataformas/ssic/valor_humano/solicitud_de_vacaciones' },
              { key: '6-0-4', label: 'menu_work_permits', link: './plataformas/ssic/valor_humano/permisos_laborales' },
              { key: '6-0-5', label: 'menu_disabilities', link: './plataformas/ssic/valor_humano/incapacidades' },
              { key: '6-0-6', label: 'menu_work_incident', link: './plataformas/ssic/valor_humano/incidencia_laboral' },
              { key: '6-0-7', label: 'menu_labor_administrative_act', link: './plataformas/ssic/valor_humano/acta_administrativa_laboral' },
              { key: '6-0-8', label: 'menu_payroll_deductions', link: './plataformas/ssic/valor_humano/descuentos_a_la_nomina' },
              { key: '6-0-9', label: 'menu_reimbursements', link: './plataformas/ssic/valor_humano/reembolsos' },
            ]
          },
          {
            key: '6-1', label: 'menu_catalogs',
            children: [
              { key: '6-1-0', label: 'menu_workers', link: './plataformas/ssic/valor_humano/trabajadores' },
              { key: '6-1-1', label: 'menu_work_center', link: './plataformas/ssic/valor_humano/centro_de_trabajo' },
              { key: '6-1-2', label: 'menu_work_shifts', link: './plataformas/ssic/valor_humano/jornadas_de_trabajo' }
            ]
          },
          {
            key: '6-2', label: 'menu_reports',
            children: [
              { key: '6-2-0', label: 'menu_payroll_analysis', link: './plataformas/ssic/valor_humano/analisis_de_nomina' },
              { key: '6-2-1', label: 'menu_assimilated_salaries_analysis', link: './plataformas/ssic/valor_humano/analisis_de_asimilados' }
            ]
          },
          {
            key: '6-3', label: 'cancel_soli', link: './plataformas/ssic/valor_humano/solicitudes_de_cancelacion'
          },
          //{key:'0-0',label: 'Asistencias'},
          //{key:'0-0',label: 'Cálculo de nominas'},
          //{key:'0-0',label: 'Cálculo de aportaciones'},
          //{path:'centros_de_trabajo_alta',component: VHCentrosTrabajoAltaComponent,canActivate:[AuthGuardService]},
          //{path:'centros_de_trabajo_lista',component: VHCentrosTrabajoListaComponent,canActivate:[AuthGuardService]},
          //{path:'empleados_alta',component: VHTrabajadoresRegistroComponent,canActivate:[AuthGuardService]},
          //{path:'empleados_lista',component: VHTrabajadoresListaComponent,canActivate:[AuthGuardService]},
          //{path:'empleados_asistencias',component: VHTrabajadoresControlAsistenciasComponent,canActivate:[AuthGuardService]},
          //{path:'empleados_nomina',component: VHTrabajadoresNominasComponent,canActivate:[AuthGuardService]},
          //{path:'empleados_aportaciones',component: VHTrabajadoresAportacionesComponent,canActivate:[AuthGuardService]},
          //{key:'0-0',label: 'Justificación de gastos',link:'./plataformas/ssic/valor_humano/justificacion_de_gastos'},
        ]
      },
      {
        key: '7', label: 'ssic_menu_con', data: 'folder_monitoreo', disabled:!acceso_contabilidad,styleClass: acceso_contabilidad ? 'nodo-destacado text-blue-600 font-bold' : 'nodo-bloqueado opacity-50',
        children: [
          {
            key: '7-0', label: 'menu_accounting_records',
            children: [
              { key: '7-0-0', label: 'menu_accounting_periods', link: './plataformas/ssic/contabilidad/periodos_contables' },
              { key: '7-0-1', label: 'menu_journal_entries', link: './plataformas/ssic/contabilidad/asientos_contables' },
              { key: '7-0-2', label: 'menu_records_to_authorize', link: './plataformas/ssic/contabilidad/registros_contables_para_autorizar' },
              { key: '7-0-3', label: 'menu_daily_ledger', link: './plataformas/ssic/contabilidad/registro_diario' },
              { key: '7-0-4', label: 'menu_accounting_depreciations_exec', link: './plataformas/ssic/contabilidad/ejecucion_de_depreciaciones_contables' },
              { key: '7-0-5', label: 'menu_accounting_amortizations_exec', link: './plataformas/ssic/contabilidad/ejecucion_de_amortizaciones_contables' },
              { key: '7-0-6', label: 'menu_internal_accounting_reconciliation', link: './plataformas/ssic/contabilidad/reconciliacion_interna_contables' },
              { key: '7-0-7', label: 'menu_service_accrual_orders', link: './plataformas/ssic/contabilidad/devengacion_de_servicios' }
            ]
          },
          {
            key: '7-1', label: 'menu_tax_records',
            children: [
              { key: '7-1-0', label: 'menu_xml_cross_check', link: './plataformas/ssic/contabilidad/cruce_de_xml_internos_vs_xml_sat' },
              { key: '7-1-1', label: 'menu_accruable_income', link: './plataformas/ssic/contabilidad/ingresos_acumulables' },
              { key: '7-1-2', label: 'menu_authorized_deductions', link: './plataformas/ssic/contabilidad/deducciones_autorizadas' },
              { key: '7-1-3', label: 'menu_annual_tax_returns', link: './plataformas/ssic/contabilidad/declaraciones_anuales' },
              { key: '7-1-4', label: 'menu_tax_declarations', link: './plataformas/ssic/contabilidad/declaraciones' },
              { key: '7-1-5', label: 'menu_federal_isr_calc', link: './plataformas/ssic/contabilidad/calculo_de_isr_federal' },
              { key: '7-1-6', label: 'menu_vat_calc', link: './plataformas/ssic/contabilidad/calculo_de_iva' },
              { key: '7-1-7', label: 'menu_ieps_calc', link: './plataformas/ssic/contabilidad/calculo_de_ieps' },
              { key: '7-1-8', label: 'menu_withholding_third_parties_calc', link: './plataformas/ssic/contabilidad/calculo_de_retenciones_a_terceros' },
              { key: '7-1-9', label: 'menu_payroll_withholding_calc', link: './plataformas/ssic/contabilidad/calculo_de_retenciones_a_la_nomina' },
              { key: '7-1-10', label: 'menu_isn_calc', link: './plataformas/ssic/contabilidad/calculo_de_isn' },
              { key: '7-1-11', label: 'menu_social_security_contrib_calc', link: './plataformas/ssic/contabilidad/calculo_de_aportaciones_de_seguridad_social' },
              { key: '7-1-12', label: 'menu_duties_calc', link: './plataformas/ssic/contabilidad/calculo_de_derechos' },
              { key: '7-1-13', label: 'menu_other_contributions_calc', link: './plataformas/ssic/contabilidad/calculo_de_otras_contribuciones' },
              { key: '7-1-14', label: 'menu_upd_surch_calc', link: './plataformas/ssic/contabilidad/calculo_de_actualizaciones_y_recargos' },
              { key: '7-1-15', label: 'menu_tax_authority_movements', link: './plataformas/ssic/contabilidad/movimientos_ante_autoridades_fiscales' },
              { key: '7-1-16', label: 'menu_compliance_opinion', link: './plataformas/ssic/contabilidad/opinion_de_cumplimiento' },
              { key: '7-1-17', label: 'menu_clarification_cases', link: './plataformas/ssic/contabilidad/casos_de_aclaracion' },
              { key: '7-1-18', label: 'menu_tax_losses', link: './plataformas/ssic/contabilidad/perdidas_fiscales' },
              { key: '7-1-19', label: 'menu_vat_favorable_balance_tracking', link: './plataformas/ssic/contabilidad/seguimiento_de_saldos_a_favor_de_iva' },
              { key: '7-1-20', label: 'menu_isr_favorable_balance_tracking', link: './plataformas/ssic/contabilidad/seguimiento_de_saldos_a_favor_de_isr' },
              { key: '7-1-21', label: 'menu_undue_payment_tracking', link: './plataformas/ssic/contabilidad/seguimiento_a_casos_de_pago_de_lo_indebido' },
              { key: '7-1-22', label: 'menu_invitation_letter_tracking', link: './plataformas/ssic/contabilidad/seguimiento_a_cartas_de_invitacion' },
              { key: '7-1-23', label: 'menu_requirements_tracking', link: './plataformas/ssic/contabilidad/seguimiento_a_requerimientos' },
              { key: '7-1-24', label: 'menu_tax_credit_tracking', link: './plataformas/ssic/contabilidad/seguimiento_a_creditos_fiscales' },
            ]
          },
          {
            key: '7-2', label: 'menu_catalogs',
            children: [
              { key: '7-2-0', label: 'menu_chart_of_accounts', link: './plataformas/ssic/contabilidad/cuentas_contables' },
              { key: '7-2-1', label: 'menu_tax_accounts_catalog', link: './plataformas/ssic/contabilidad/cuentas_fiscales' },
              { key: '7-2-2', label: 'menu_sat_products_services_catalog', link: './plataformas/ssic/contabilidad/catalogo_de_productos_y_servicios_sat' },
              { key: '7-2-3', label: 'menu_diot_catalog', link: './plataformas/ssic/contabilidad/catalogo_para_diot' },
              { key: '7-2-4', label: 'menu_general_tax_catalog', link: './plataformas/ssic/contabilidad/catalogo_general_impuestos' },
              { key: '7-2-5', label: 'menu_investment_deductions_catalog', link: './plataformas/ssic/contabilidad/catalogo_de_deducciones_para_inversiones' },
              { key: '7-2-6', label: 'menu_tax_obligations_catalog', link: './plataformas/ssic/contabilidad/catalogo_de_obligaciones_fiscales' },
              { key: '7-2-7', label: 'menu_tax_records_catalog', link: './plataformas/ssic/contabilidad/catalogo_de_registros_fiscales' },
              { key: '7-2-8', label: 'menu_tax_indicators', link: './plataformas/ssic/contabilidad/indicadores_fiscales' },
              { key: '7-2-9', label: 'menu_fixed_assets', link: './plataformas/ssic/contabilidad/catalogos/activos_fijos' },
              { key: '7-2-10', label: 'menu_deferred_assets', link: './plataformas/ssic/contabilidad/catalogos/activos_diferidos' },
            ]
          },
          {
            key: '7-3', label: 'menu_monitoring',
            children: [
              { key: '7-3-0', label: 'menu_commissions', link: './plataformas/ssic/contabilidad/monitoreo_de_comisiones' },
            ]
          },
          {key: '7-4', label: 'menu_accounting_report', link: './plataformas/ssic/contabilidad/reporte_de_contabilidad'},
          {key: '7-5', label: 'menu_accounting_cfdi_upload_bulk', link: './plataformas/ssic/contabilidad/carga_masiva_de_cfdi'},
          {key: '7-6', label: 'cancel_soli', link: './plataformas/ssic/contabilidad/solicitudes_de_cancelacion'},

          //{key:'0-0',label: 'Catálogo de cuentas',link:'./plataformas/ssic/contabilidad/catalogodecuentas'},
          //{key:'0-0',label: 'Políticas',link:'./plataformas/ssic/contabilidad/politicas'},
          //{key:'0-0',label: 'Estados Financieros'},
          //{key:'0-0',label: 'menu_commissions',
          //  children: [
          //    {key:'0-4-0',label:'Lista general de comisiones',link:'./plataformas/ssic/contabilidad/comisiones_catalogo'},
          //    {key:'0-4-0',label:'Solicitudes de reapertura',link:'./plataformas/ssic/contabilidad/comisiones_reapertura'},
          //  ]
          //},

          //{key:'0-0',label: 'menu_reports',
          //  children: [
          //    {key:'0-4-0',label: 'menu_commissions',link:'./plataformas/ssic/contabilidad/reportedecomisiones'},
          //  ]
          //},
        ]
      },
      {
        key: '8', label: 'ssic_menu_tec', data: 'folder_monitoreo', disabled:!acceso_tec_info,styleClass: acceso_tec_info ? 'nodo-destacado text-blue-600 font-bold' : 'nodo-bloqueado opacity-50',
        children: [
          {
            key: '8-0', label: 'menu_support_assistance',
            children: [
              { key: '8-0-0', label: 'menu_virtual_support', link: './plataformas/ssic/tecnologias_de_la_informacion/soporte_admin' }
            ]
          },
          {
            key: '8-1', label: 'menu_internal_communication',
            children: [
              { key: '8-1-0', label: 'menu_communication', link: './plataformas/ssic/tecnologias_de_la_informacion/comunicacion' }
            ]
          },
          {
            key: '8-2', label: 'menu_complementary_apps',
            children: [
              { key: '8-2-0', label: 'menu_complementary_apps', link: './plataformas/ssic/tecnologias_de_la_informacion/apps_complementarias' }
            ]
          },
          ... (es_admin_emp ? [
            {
              key: '8-3', label: 'menu_publications',
              children: [
                { key: '8-3-0', label: 'menu_publications', link: './plataformas/ssic/tecnologias_de_la_informacion/publicaciones' }
              ]
            }
          ] : [])
        ]
      }
    ];
    this.menuTercAssoc = [
      {
        key: '0', label: 'menu_sales',
        children: [
          { key: '0-0', label: 'menu_sales_tracking', link: './plataformas/portal_para_terceros_asociados/ventas_catalogo' },//ssic/ingresos/mostrador plataformas/ssic/ingresos/mostrador/
          { key: '0-1', label: 'menu_sales_registration', link: './plataformas/portal_para_terceros_asociados/ventas_registro' }
        ]
      }
    ];
    this.menuTercClientes = [
      { key: '0', label: 'comi_list', link: '' },
      { key: '1', label: 'comi_soli', link: '' }
    ];
    this.menuUserCotizaciones = [
      { key: '0', label: 'prov', link: './plataformas/ssic/egresos/proveedores' },
      {
        key: '1', label: 'menu_requisitions',
        children: [
          { key: '1-0', label: 'menu_requisitions_catalog', link: './plataformas/ssic/egresos/compras/requisiciones/catalogo' },
          { key: '1-1', label: 'menu_new_requisition', link: './plataformas/ssic/egresos/compras/requisiciones/registro' }
        ]
      },
      {
        key: '2', label: 'menu_quotations',
        children: [
          { key: '2-0', label: 'menu_quotations_catalog', link: './plataformas/ssic/egresos/compras/cotizaciones/lista' },
          { key: '2-1', label: 'menu_new_quotation', link: './plataformas/ssic/egresos/compras/cotizaciones/registro' }
        ]
      },
      { key: '3', label: 'menu_purchase_order_instruction', link: './plataformas/ssic/egresos/compras/instruccion_compra' },
    ];
    this.menuTercProveedores = [
      {
        key: '0', label: 'comi',
        children: [
          { key: '0-0', label: 'comi_list', link: '' },
          { key: '0-1', label: 'comi_soli', link: '' }
        ]
      }
    ];
    this.menuLogistica = [
      { key: '0', label: "principal", link: './plataformas/logistica/dashboard_principal' },
      { key: '1', label: "logistica", link: './plataformas/logistica/dashboard_logistica' },
      { key: '2', label: "produccion", link: './plataformas/logistica/dashboard_produccion' }
    ];
    this.menuTercEmpleados = [
      //{key:'0',label:'prov',link:'./plataformas/ssic/egresos/proveedores'},
      //{key:'1',label:'comi',link:'./plataformas/ssic/egresos/catalogos/encargos_o_comisiones'},
      { key: '0', label: 'reem', link: './plataformas/ssic/egresos/reembolsos/empleado/catalogo' },
    ];
    this.menuDescargaXML = [
      {
        key: '0', label: 'comi',
        children: [
          { key: '0-0', label: 'comi_list', link: '' },
          { key: '0-1', label: 'comi_soli', link: '' }
        ]
      }
    ];
    this.menuGestionProyectos = [
      {
        key: '0', label: 'menu_templates',
        children: [
          { key: '0-0', label: 'menu_new_default_template', link: './plataformas/gestion_de_proyectos/nueva_plantilla' },
          { key: '0-1', label: 'menu_default_templates_catalog', link: './plataformas/gestion_de_proyectos/catalogo_plantillas' }
        ]
      },
      {
        key: '1', label: 'proy_list',
        children: [
          { key: '1-0', label: 'proy_list', link: './plataformas/gestion_de_proyectos/catalogo_proyectos' },
          { key: '1-1', label: 'proy_new', link: './plataformas/gestion_de_proyectos/nuevo_proyecto' }
        ]
      },
      { key: '2', label: 'cal_act_proy', link: './plataformas/gestion_de_proyectos/calendariodeactividad' },
      { key: '3', label: 'gantt_diagram', link: './plataformas/gestion_de_proyectos/diagramadeproyectos' },
    ];
    this.sessionContext.empresa$().subscribe(empresa => {
      if (!empresa) {
        this.menuPerfilEmpresa = [];
        return;
      }

      this.menuPerfilEmpresa = [
        { key: '0', label: empresa.company_name_large },
        { key: '1', label: 'menu_view_company_profile', link: './plataformas/perfil_empresa' },
        { key: '2', label: 'menu_company_catalog', link: 'activaListaEmpresas' },
      ];
    });
    this.menuPerfilUsuario = [
      { key: '0', label: this.identidad.name },
      { key: '1', label: 'menu_view_user_profile', link: './plataformas/perfil_usuario' },
    ];

    this.menuConfigGeneral = [
      { key: '0', label: 'company_catalog', link: './plataformas/configuracion_general/empresas' },
      { key: '1', label: 'menu_it_user_profiles', link: './plataformas/configuracion_general/usuarios' },
    ];
  }



  get empresa_data() {
    //console.log(this.sessionContext.empresa_data);
    return this.sessionContext.empresa_data;
  }

  onNodeExpand(event: any, menu: any) {
    const nodeExpanded = event.node;

    // 🔒 Cierra todos los demás nodos
    //this.expandedKeys = {};
    // ✅ Solo deja abierto el nodo expandido
    //this.expandedKeys[node.key] = true;

    const parent = this.findParent(menu, nodeExpanded.key);
    const siblings = parent ? parent.children : menu;

    if (siblings) {
      siblings.forEach((node: any) => {
        if (node.disabled || node.key !== nodeExpanded.key) {
          node.expanded = false;
        }
      });
    }
  }

  onNodeCollapse(event: any) {
    const node = event.node;
    delete this.expandedKeys[node.key];
  }

  findParent(nodes: any[], key: string): any {
    for (let node of nodes) {
      if (node.children && node.children.some((child: any) => child.key === key)) {
        return node;
      } else if (node.children) {
        let found = this.findParent(node.children, key);
        if (found) return found;
      }
    }
    return null;
  }

  private async relojAutomatico() {
    this.zona_horaria_utc = "UTC-6";
    var date = new Date();
    this.fechaCDMX_semana = "" + date.toLocaleString('es-MX', { timeZone: 'America/Mexico_City', weekday: "long" });
    this.fechaCDMX_dia = "" + date.toLocaleString('es-MX', { timeZone: 'America/Mexico_City', day: "2-digit" });
    this.fechaCDMX_mes = "" + date.toLocaleString('es-MX', { timeZone: 'America/Mexico_City', month: "numeric" });
    this.fechaCDMX_ano = "" + date.toLocaleString('es-MX', { timeZone: 'America/Mexico_City', year: "numeric" });
    this.horaCDMX = "" + date.toLocaleString('es-MX', { timeZone: 'America/Mexico_City', timeStyle: 'medium', hourCycle: "h12" });

    this.fechaLocal_semana = "" + date.toLocaleString(Intl.DateTimeFormat().resolvedOptions().locale, { timeZone: Intl.DateTimeFormat().resolvedOptions().timeZone, weekday: "long" });
    this.fechaLocal_dia = "" + date.toLocaleString(Intl.DateTimeFormat().resolvedOptions().locale, { timeZone: Intl.DateTimeFormat().resolvedOptions().timeZone, day: "2-digit" });
    this.fechaLocal_mes = "" + date.toLocaleString(Intl.DateTimeFormat().resolvedOptions().locale, { timeZone: Intl.DateTimeFormat().resolvedOptions().timeZone, month: "numeric" });
    this.fechaLocal_ano = "" + date.toLocaleString(Intl.DateTimeFormat().resolvedOptions().locale, { timeZone: Intl.DateTimeFormat().resolvedOptions().timeZone, year: "numeric" });
    this.horaLocal = "" + date.toLocaleString(Intl.DateTimeFormat().resolvedOptions().locale, { timeZone: Intl.DateTimeFormat().resolvedOptions().timeZone, timeStyle: 'medium', hourCycle: "h12" });
    this.cd.detectChanges();
  }

  private async getPermLogin() {
    if (localStorage.getItem('module_working') == "bEIxeFFKY2k4RnFEbWtnWDE5c1dKMGN5TFUwSW5EY0pTditvM3drV3FzTnFCZVhZN3A5aDREM3ZLRHF1YjFGUmNhY1pacDJDS3JsTm9RSXF6SkVTS2c9PTo6MTIzNDU2NzgxMjM0NTY3OA==") {
      this.navSupServ.getAccesosByMenu().toPromise().then(
        response => {
          if (response.status == 'success') {
            if (response.statusPerm == true) {
              //console.log(response);
            } else {
              localStorage.clear();
              sessionStorage.clear();
              this.routerr.navigate(['./']);
            }
          }
        },
        error => {
          console.log(error);
        }
      );
    } else {
      return;
    }
  }

  listaEmpresasVinculadasUser() {
    this.empService.listaEmpresasVinc().pipe(takeUntil(this.destruiyeNavBar$)).subscribe(
      response => {
        if (response.status == 'success') {
          this.listEmpresasVinc = response.emp_result;
          this.cd.detectChanges();
          //console.log(this.listEmpresasVinc);

          for (let i = 0; i < this.listEmpresasVinc.length; i++) {
            const emp = this.listEmpresasVinc[i];
            if (emp["emp_token"] == this.sessionContext.empresa_data?.empresa_token) {
              emp["active_class"] = "active";
            } else {
              emp["active_class"] = "";
            }
          }
        }
      }, error => { console.log(error); }
    );
  }

  empresa_vinculada_token(empresa_token: any) {
    const validacion_empresa = empresa_token == this.sessionContext.empresa_data?.empresa_token;
    return validacion_empresa;
  }

  cambiarEmpresa(empresa_token: any) {
    this.sessionContext.stopPollingModulos();
    this.sessionContext.selectEmpresaVinc(empresa_token)
    .subscribe({
      next: (context) => {
        //console.log(context);
        // Guardar token nuevo
        localStorage.setItem('user_code', context.large_token_access);
        sessionStorage.setItem('inside_session_code', context.large_token_access);
        this.sessionContext.setEmpresa(context);
        this.sessionContext.loadModulosList();
        this.sessionContext.loadSettingsList();
        this.inicializaMenus();
        this.listaEmpresasVinculadasUser();
        this.modalEmpresasVinculadasAlUsuarioVisible = false;
        this.cd.detectChanges();
        window.location.reload();
      }
    });
  }

  onNodeSelected(event: any): void {
    this.boolModuloElegido = true;
    //console.log(event.node.link);
    //console.log(this.identidad.habilita_reembolsos);
    //console.log(this.identidad.token_cat_acreedores);
    //event.node.link ? (event.node.link == "activaListaEmpresas" ? this.activaListaEmpresas() : this.routerr.navigate([event.node.link])) : //console.log("error al selecionar menu");
    if (event.node.link) {
      if (event.node.link == "activaListaEmpresas") {
        this.modalEmpresasVinculadasAlUsuarioVisible = true;
      } else {
        //const reem:'./plataformas/ssic/egresos/proveedores'},
        const reem_cat = './plataformas/ssic/egresos/reembolsos/empleado/catalogo';
        if (event.node.link == reem_cat) {
          if (this.sessionContext.empresa_data?.habilita_reembolsos) {
            this.routerr.navigate([event.node.link]);
          } else {
            Swal.fire({
              position: "top-end",
              icon: "warning",
              title: "no tienes permiso como acreedor",
              showConfirmButton: false,
              timer: 3000
            });
          }
        } else {
          this.routerr.navigate([event.node.link]);
        }
      }
    } else {
      //console.log("error al selecionar menu");
    }
  }

  verNotificacionesUser() {
    this.modalNotificacionesAlUsuarioVisible = true;
  }

  verificarNotificacion(id: any, data: any) {
    this.notifServ.marcarComoLeida(id).pipe(takeUntil(this.destruiyeNavBar$)).subscribe(
      response => {
        //console.log(response);
        if (response.status == 'ok') {
          this.listenNotificaciones();
          if (data.accion === 'activos_fijos_pendientes_depreciar') {
            this.routerr.navigate(['./plataformas/ssic/contabilidad/catalogos/activos_fijos']);
          }
        }
      }, error => { console.log(error); }
    );
  }

  ignorarNotificacion(id: any) {
    this.notifServ.marcarComoLeida(id).pipe(takeUntil(this.destruiyeNavBar$)).subscribe(
      response => {
        //console.log(response);
        if (response.status == 'ok') {
          this.listenNotificaciones();
          this.primeAlerts.add({ severity: 'success', summary: 'SOS-México informa: ', detail: response.message, key: 'toastIgnorarNotif' })
        }
      }, error => { console.log(error); }
    );
  }

  lgoutFunct() {
    $("ul#listNotificaciones").removeClass("menuActivo");
    $("#dropdown_menu_main_terc").addClass("noneView");
    Swal.fire({
      title: this.translate.instant("swal_attenc"),
      text: this.translate.instant("swal_logout"),
      icon: 'warning',
      confirmButtonColor: '#388E3C',
      confirmButtonText: this.translate.instant("swal_yes_logout"),
      showCancelButton: true,
      cancelButtonColor: '#D32F2F',
      cancelButtonText: this.translate.instant("swal_cancel"),
    }).then((result) => {
      var enrutador = this.routerr;
      if (result.isConfirmed) {

        this.sentinela.usuario_logout_main().subscribe(
          response => {
            if (response.status == 'success') {
              this.httpCancelServ.cancelPendingRequests();
              //Fuente: https://www.iteramos.com/pregunta/90317/como-cancelaranular-todas-las-peticiones-http-pendientes-angular-4
              const contunlog = timer(3000);
              contunlog.pipe(takeUntil(this.destruiyeNavBar$)).subscribe((a: any) => {
                this.sessionContext.setLenguaje('es');
                this.sessionContext.clear();
                localStorage.clear();
                sessionStorage.clear();
                this.identidad = [];
                enrutador.navigate(['./']);
              });
            } else {
              //console.log(response);
            }
          },
          error => {
            console.log(error);
          }
        );
      }
    });
  }

  ngOnDestroy() {
    this.destruiyeNavBar$.next();
    this.destruiyeNavBar$.complete();
  }
}
