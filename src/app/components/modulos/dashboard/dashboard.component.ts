import { Component, OnInit, ViewChild, ElementRef, Renderer2, ChangeDetectorRef } from '@angular/core';
import { EmpresasServService } from '../../../servicios/ssic/empresas-serv.service';
import { PublicacionesService } from '../../../servicios/ssic/publicaciones.service';
import { ChatServService } from '../../../servicios/ssic/chat-serv.service';
import { SentinelArkManager } from '../../../servicios/sentinel-ark-manager';
import { TranslateService } from '@ngx-translate/core';
import { FnzsIndicadoresService } from '../../../servicios/ssic/fnzs-indicadores.service';
import "bootstrap";
import $ from 'jquery';
import { SessionContextService } from '../../../servicios/session-context';

@Component({
  selector: 'modulo_inside_home_englobe',
  templateUrl: './dashboard.component.html',
  standalone: false,
  styleUrls: [
    './dashboard.component.css',
    '../../../styles/navegador.css',
    '../../../styles/landing.css',
    '../../../styles/datatable.css',
    '../../../styles/colores.css',
    //'../../../styles/input_group.css',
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
    '../../../styles/div_explain.css',
    '../../../styles/cards.css',
    '../../../styles/page_landing_index.css',
  ]
})
export class DashboardComponent implements OnInit {
  accesosDirectos: any = [
    { link: '/btnAbreCatMerc', letrero: 'cat_merc', icon: 'fas fa-user-tag' },
    { link: '/btnAbreAltaMerc', letrero: 'list_prec', icon: 'fas fa-file-signature' },
    { link: '/btnAbreAltaProm', letrero: 'prom_list', icon: 'fas fa-gifts' },
    { link: '/sos_inside/bitacora_proyectos', letrero: 'proy_list', icon: 'fas fa-list-check' }
  ];

  public inpc: string = "---";
  public tasa_recargos: string = "---";
  public tipo_cmb_pdp: string = "---";
  public salario_minimo: string = "---";
  public salario_min_fronterizo: string = "---";
  public uma: string = "---";
  public udi: string = "---";
  public tiie: string = "---";

  arrayPublicaciones: any = [];
  arrayDetallePublicaciones: any = [];
  listado_empresas: any = [];

  //public boolChatIngresos: boolean = false;
  //public boolChatEgresos: boolean = false;
  //public boolChatTesoreria: boolean = false;
  //public boolChatVHumano: boolean = false;
  //public boolChatContabilidad: boolean = false;
  //public boolChatTecInfo: boolean = false;
  //public boolChatSoporteSOS: boolean = false;
  arrayConversacionChat: any = [];
  listEmpresasVinc: any = [];

  constructor(private sentinela: SentinelArkManager,
    private chatServ: ChatServService,
    private indicadores_serv: FnzsIndicadoresService,
    private publicacionServ: PublicacionesService,
    private cd: ChangeDetectorRef,
    //private notifica_serv:NotificacionesServService,
    private sessionContext: SessionContextService,
    private empService: EmpresasServService,
    private translate: TranslateService) {
    this.translate.use('es');
  }

  ngOnInit(): void {
    this.sessionContext.loadModulosList();
    this.sessionContext.loadSettingsList();
    this.listaEmpresasVinculadasUser();
    this.lista_publicaciones_max();
    this.lista_indicadores();
    this.listaChats();
  }

  get empresa$() {
    return this.sessionContext.empresa$();
  }

  lista_publicaciones_max() {
    this.publicacionServ.verPublicacionesMin().subscribe(
      response => {
        if (response.status == 'success') {
          this.arrayPublicaciones = response.arrayPublicaciones;
          this.cd.detectChanges();
          //console.log(this.arrayPublicaciones);
        }
      }, error => { console.log(error); }
    )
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

  verPublicacion(event: any, token_publicacion: any) {
    this.publicacionServ.detallePublicacion(token_publicacion).subscribe(
      response => {
        if (response.status == 'success') {
          this.arrayDetallePublicaciones = response.arrayPublicaciones;
          var elems = document.querySelectorAll('.parallax');
        }
      }, error => { console.log(error); }
    );
  }

  //empresas
  listaEmpresasVinculadasUser() {
    this.empService.listaEmpresasVinc().subscribe(
      response => {
        if (response.status == 'success') {
          this.listEmpresasVinc = response.emp_result;
          this.cd.detectChanges();
        }
      }, error => { console.log(error); }
    );
  }

  cambiarEmpresa(empresa_token: any) {
    this.sessionContext.selectEmpresaVinc(empresa_token)
      .subscribe({
        next: (context) => {
          console.log(context);
          // Guardar token nuevo
          localStorage.setItem('user_code', context.large_token_access);
          sessionStorage.setItem('inside_session_code', context.large_token_access);
          this.sessionContext.setEmpresa(context);
          // Opcional: refrescar app
          //window.location.reload();
        }
      });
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
    this.chatServ.getChats('dGEzQVAzZnArRmY3SXpoV0lsTzRkem8xNkdtM1JFRFJOSnlEV1FKNXRreVRGdE9Tb05RVVB1R0QrelZtWkFPSStlVlNVNmpjZWEyQTQzelVpS1AzSFYwanc4cVBrZ1Q3aXZPV1M0ZTJTQW5CUmJhYUlXVHFvS2xzY1pqd1hCZ3RNRjB2c2hSTWsyalpzVDlwNDZqayswZU9mSHRDME5xWGRkbVJRVE9GM2ppQld3S242cnBLVVpJaTF0aGlkSVE5cUhnUlJOaUZYK2FhTmFRUXNjdjZWQzhEbDFhZUsxVks5MDRKMi9FOUlWNGxWVHl1ZDdSeER6N1k3MlBFbktlMCtoS25lMmNWeVlFbmQ5VG9PdVFSejJEOW9JYjVEc01lN3ZPRWRRYXFUT0E9OjoxMjM0NTY3ODEyMzQ1Njc4').subscribe(
      response => {
        if (response.status == 'success') {
          this.arrayConversacionChat = response.datosChat;
          this.cd.detectChanges();
          //console.log(this.arrayConversacionChat);
        }
      }, error => { console.log(error); }
    );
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
}
