import { Component, OnInit, ChangeDetectorRef, OnDestroy } from '@angular/core';
import { FnzsIndicadoresService } from '../../../servicios/modulo_ssic_finanzas/fnzs-indicadores.service';
import "bootstrap";
import { SessionContextService } from '../../../servicios/shared/security/session-context';
import { Subject, takeUntil } from 'rxjs';
import { Router } from '@angular/router';

@Component({
  selector: 'modulo_inside_home_englobe',
  templateUrl: './dashboard_home_panel.component.html',
  standalone: false,
  styleUrls: [
    './dashboard_home_panel.component.css',
    '../../../styles/navegador.css',
    '../../../styles/landing.css',
    '../../../styles/datatable.css',
    '../../../styles/colores.css',
    '../../../styles/images.css',
    '../../../styles/buttons.css',
    '../../../styles/loading.css',
    '../../../styles/collection.css',
    '../../../styles/collapsible.css',
    '../../../styles/passValidate.css',
    '../../../styles/parallax.css',
    '../../../styles/tooltips.css',
    '../../../styles/modals.css',
    '../../../styles/switches.css',
    '../../../styles/field_header.css',
    '../../../styles/cards.css',
    '../../../styles/page_landing_index.css',
  ]
})
export class DashboardHomePanelComponent implements OnInit, OnDestroy {
  accesosDirectos: any = [];

  public inpc: string = "---";
  public tasa_recargos: string = "---";
  public tipo_cmb_pdp: string = "---";
  public salario_minimo: string = "---";
  public salario_min_fronterizo: string = "---";
  public uma: string = "---";
  public udi: string = "---";
  public tiie: string = "---";

  // Variable para el binding [(ngModel)]
  busqueda_empresa: string = '';
  arrayConversacionChat: any = [];
  private destroy$ = new Subject<void>();

  get empresa$() {
    return this.sessionContext.empresa$();
  }

  constructor(
    private indicadores_serv: FnzsIndicadoresService,
    private cd: ChangeDetectorRef,
    protected readonly sessionContext: SessionContextService,
    public router: Router
  ) {
    //this.trans_late.use('es');
  }

  ngOnInit(): void {
    this.empresa$.pipe(takeUntil(this.destroy$)).subscribe(empresa => {
      if (empresa) {
        this.lista_indicadores();
        this.listaChats();
      }
    });

    this.sessionContext.modulos$.pipe(takeUntil(this.destroy$)).subscribe(modulos => {
      this.generarAccesosDirectos(modulos);
    });
  }

  generarAccesosDirectos(modulos: any[]) {
    this.accesosDirectos = [];
    const shortcuts_pool = [
      { link: './plataformas/ssic/egresos/ordenes_de_compra', letrero: 'shortcut_purchases', descripcion: 'shortcut_purchases_desc', icon: 'fas fa-shopping-cart', accent: 'indigo', modulo: 'ssic' },
      { link: './plataformas/ssic/finanzas/ordenes_de_pago', letrero: 'shortcut_payment_orders', descripcion: 'shortcut_payment_orders_desc', icon: 'fas fa-money-bill-wave', accent: 'emerald', modulo: 'ssic' },
      { link: './plataformas/ssic/ingresos/ventas', letrero: 'shortcut_sales', descripcion: 'shortcut_sales_desc', icon: 'fas fa-cash-register', accent: 'amber', modulo: 'ssic' },
      { link: './plataformas/ssic/inventarios/ordenes_de_recepcion', letrero: 'shortcut_inventory', descripcion: 'shortcut_inventory_desc', icon: 'fas fa-boxes', accent: 'violet', modulo: 'ssic' },
      { link: './plataformas/gestion_de_proyectos/catalogo_proyectos', letrero: 'shortcut_projects', descripcion: 'shortcut_projects_desc', icon: 'fas fa-project-diagram', accent: 'sky', modulo: 'gestion_proyectos' },
      { link: './plataformas/logistica/dashboard_principal', letrero: 'shortcut_logistics', descripcion: 'shortcut_logistics_desc', icon: 'fas fa-truck', accent: 'rose', modulo: 'logistica' }
    ];

    if (modulos && modulos.length > 0) {
      for (const item of shortcuts_pool) {
        const hasAccess = modulos.find(m => m.modulo_nombre === item.modulo && m.modulo_acceso && !m.modulo_mantenimiento);
        if (hasAccess && this.accesosDirectos.length < 4) {
          this.accesosDirectos.push(item);
        }
      }
    }
    this.cd.detectChanges();
  }

  lista_indicadores() {
    this.indicadores_serv.verFnzsIndicadores().subscribe(
      response => {
        if (response.status == 'success') {
          this.inpc = response.inpc;
          this.tasa_recargos = response.tasa_recargos;
          this.tipo_cmb_pdp = response.tipo_cmb_pdp;
          this.salario_minimo = response.salario_minimo;
          this.salario_min_fronterizo = response.salario_min_fronterizo;
          this.uma = response.uma;
          this.udi = response.udi;
          this.tiie = response.tiie;
          this.cd.detectChanges();
        }
      }, error => { console.log(error); }
    );
  }

  loadingContext() {
    this.sessionContext.loadContext().subscribe({
      next: (context) => {
        this.sessionContext.setContext(context);
      }
    });
  }

  //chat
  listaChats() {
    //this.chatServ.getChats().subscribe(
    //  response => {
    //    if (response.status == 'success') {
    //      this.arrayConversacionChat = response.datosChat;
    //      this.cd.detectChanges();
    //      //console.log(this.arrayConversacionChat);
    //    }
    //  }, error => { console.log(error); }
    //);
  }

  verChatIngresos(event: any) {
    //this.boolChatIngresos = true;
    //this.boolChatEgresos = false;
    //this.boolChatTesoreria = false;
    //this.boolChatVHumano = false;
    //this.boolChatContabilidad = false;
    //this.boolChatTecInfo = false;
    //this.boolChatSoporteSOS = false;
  }

  verChatEgresos(event: any) {
    //this.boolChatIngresos = false;
    //this.boolChatEgresos = true;
    //this.boolChatTesoreria = false;
    //this.boolChatVHumano = false;
    //this.boolChatContabilidad = false;
    //this.boolChatTecInfo = false;
    //this.boolChatSoporteSOS = false;
  }

  verChatTesoreria(event: any) {
    //this.boolChatIngresos = false;
    //this.boolChatEgresos = false;
    //this.boolChatTesoreria = true;
    //this.boolChatVHumano = false;
    //this.boolChatContabilidad = false;
    //this.boolChatTecInfo = false;
    //this.boolChatSoporteSOS = false;
  }

  verChatVHumano(event: any) {
    //this.boolChatIngresos = false;
    //this.boolChatEgresos = false;
    //this.boolChatTesoreria = false;
    //this.boolChatVHumano = true;
    //this.boolChatContabilidad = false;
    //this.boolChatTecInfo = false;
    //this.boolChatSoporteSOS = false;
  }

  verChatContabilidad(event: any) {
    //this.boolChatIngresos = false;
    //this.boolChatEgresos = false;
    //this.boolChatTesoreria = false;
    //this.boolChatVHumano = false;
    //this.boolChatContabilidad = true;
    //this.boolChatTecInfo = false;
    //this.boolChatSoporteSOS = false;
  }

  verChatTecInfo(event: any) {
    //this.boolChatIngresos = false;
    //this.boolChatEgresos = false;
    //this.boolChatTesoreria = false;
    //this.boolChatVHumano = false;
    //this.boolChatContabilidad = false;
    //this.boolChatTecInfo = true;
    //this.boolChatSoporteSOS = false;
  }

  verChatSoporteSOS(event: any) {
    //this.boolChatIngresos = false;
    //this.boolChatEgresos = false;
    //this.boolChatTesoreria = false;
    //this.boolChatVHumano = false;
    //this.boolChatContabilidad = false;
    //this.boolChatTecInfo = false;
    //this.boolChatSoporteSOS = true;
  }

  enviaMensaje(event: any) {
  }

  ngOnDestroy(): void {
    this.destroy$.next();
    this.destroy$.complete();
  }
}
