import { Component, OnInit, ElementRef, Renderer2, ViewChild, ViewEncapsulation, Input} from "@angular/core";
import { TranslateService } from '@ngx-translate/core';
import '../../../../../assets/js/zxcvbn.js';
// To use Html5Qrcode (more info below)
//<qrcode [qrdata]="'Tu cadena de datos'" [width]="256" [errorCorrectionLevel]="'M'"></qrcode> imports QRCodeComponent,
import { SentinelArkManager } from "../../../../servicios/sentinel-ark-manager.js";
import { Usuarios } from "../../../../modelos/Usuarios.js";
declare var zxcvbn:any;
//import { getMessaging, getToken, onMessage } from "firebase/messaging";
//const messaging = getMessaging();  
@Component({
  selector: 'app_comisiones_y_reembolsos',
  templateUrl: './comisiones_y_reembolsos.component.html',
  standalone:false,
  styleUrls: [
    './comisiones_y_reembolsos.component.css',
    '../../../../styles/listas_ps.css',
    '../../../../styles/datatable.css',
    '../../../../styles/tabs.css',
    '../../../../styles/input_group.css',
    '../../../../styles/buttons.css',
    '../../../../styles/footer.css',
    '../../../../styles/modals.css',
    '../../../../styles/clientes.css',
    '../../../../styles/collapsible.css',
    '../../../../styles/row.css',
    '../../../../styles/encabezados.css',
    '../../../../styles/cabecera.css',
    '../../../../styles/buscador.css',
    '../../../../styles/radioButtons.css',
    '../../../../styles/paginador.css',
    '../../../../styles/loading.css',
    '../../../../styles/navegador.css',
    '../../../../styles/listas_ps.css',
    '../../../../styles/landing.css',
    '../../../../styles/colores.css',
    '../../../../styles/totales.css',
    '../../../../styles/explain.css',
    '../egresos.css',
  ]
})
export class ComisionesYReembolsosComponent implements OnInit {
  public usuario: Usuarios;
  public identidad: any;
  seccion_reem_comi:string = 'app_compras_egr_reembolsos';
  menu_barra_superior:any = [];

  constructor(
    private translate:TranslateService,
    private sentinela: SentinelArkManager
  ) {
    this.identidad = this.sentinela.getIdentifUsuario();
    this.usuario = new Usuarios(1,"","","","","","","",1,1,"","","","");
  }

  ngOnInit(): void {
    this.listarBarraMenu();
  }

  listarBarraMenu() {
    this.translate.get(['ssic_menu_ger','ssic_menu_ing','ssic_menu_egr','ssic_menu_inven','ssic_menu_prod','ssic_menu_fnzs','fnzs_ind_eco','ssic_menu_vhn','ssic_menu_con','ssic_menu_tec','comi_list','comi_soli','prov',
      'prov_cat','prov_reg','comi','comi_list','comi_soli','prov','prov_cat','prov_reg','comi','comi_list','comi_soli','reem','reem_list','reem_soli','comi','comi_list','comi_soli','proy_list','proy_list','proy_new',
      'cal_act_proy','gantt_diagram']).subscribe(translations => {
      this.menu_barra_superior = [
        {
          label: translations['reem'],
          items: [
            {label: 'Lista general de solicitudes de reembolsos para autorizar',icon: 'pi pi-list',command: (event:any) => this.onMenuItemClick('app_compras_egr_reembolsos')}
          ]
        },
        //{key:'2-0-6',label:'Facturación del proveedor',link:'./plataformas/ssic/egresos/compras/proveedores/facturacion'},
        {
          label: translations['comi'],
          items: [
            { label: translations['comi_list'], icon: 'pi pi-list',command: (event:any) => this.onMenuItemClick('app_compras_egr_comi_listas')},
            { label: translations['comi_soli'], icon: 'pi pi-file',command: (event:any) => this.onMenuItemClick('app_compras_egr_comi_registro')},
          ]
        }
      ];
    });
  }

  onMenuItemClick(opcion: string) {
    //$('#modalComprasProrrateos').modal('show');
    switch (opcion) {
      //Reembolsos
      case 'app_compras_egr_reembolsos':
        this.seccion_reem_comi = 'app_compras_egr_reembolsos';
        break;
      case 'app_compras_egr_comi_listas':
        this.seccion_reem_comi = 'app_compras_egr_comi_listas';
        break;
      case 'app_compras_egr_comi_registro':
        this.seccion_reem_comi = 'app_compras_egr_comi_registro';
        break;
      default:
        this.seccion_reem_comi = '';
        break;
    }
  }

}
