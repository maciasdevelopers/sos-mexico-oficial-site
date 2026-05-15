import { Component, OnInit } from '@angular/core';
import { MenuItem } from 'primeng/api';
import { ComunicacionInternaService } from '../../../../servicios/comunicacion-interna.service';
import { TranslateService } from '@ngx-translate/core';

@Component({
  selector: 'app-compras-main',
  standalone: false,
  
  templateUrl: './compras-main.component.html',
  styleUrls: [
    '../../../../styles/listas_ps.css',
    '../../../../styles/datatable.css',
    '../../../../styles/dropdown.css',
    '../../../../styles/tabs.css',
    '../../../../styles/input_group.css',
    '../../../../styles/file_input.css',
    '../../../../styles/buttons.css',
    '../../../../styles/footer.css',
    '../../../../styles/modals.css',
    '../../../../styles/cabecera.css',
    '../../../../styles/cards.css',
    '../../../../styles/clientes.css',
    '../../../../styles/collapsible.css',
    '../../../../styles/row.css',
    '../../../../styles/encabezados.css',
    '../../../../styles/buscador.css',
    '../../../../styles/radioButtons.css',
    '../../../../styles/paginador.css',
    '../../../../styles/landing.css',
    '../../../../styles/colores.css',
    '../../../../styles/div_explain.css',
    '../../../../styles/switches.css',
    '../../../../styles/navegador.css',
    '../egresos.css',
    './compras-main.component.css'
  ],
})
export class ComprasMainComponent implements OnInit{
  seccion_compras:string = 'compras_lista';
  menu_barra_superior:any = [];

  constructor(private relInterna: ComunicacionInternaService,private translate:TranslateService){}

  ngOnInit(): void {
    this.listarBarraMenu();
    this.getRespuestaRegistroBuy();
  }

  getRespuestaRegistroBuy(){
    this.relInterna.mensajeCompraRegistro$.subscribe(
      (mensaje:any) => {
        if (mensaje == "nuevo_registro") {
          this.seccion_compras = 'compras_lista';
        }
      }
    );
  }

  listarBarraMenu() {

//translations['comi_list']
//translations['comi_soli']

    this.translate.get(['ssic_menu_ger','ssic_menu_ing','ssic_menu_egr','ssic_menu_inven','ssic_menu_prod','ssic_menu_fnzs','fnzs_ind_eco','ssic_menu_vhn','ssic_menu_con','ssic_menu_tec','comi_list','comi_soli','prov',
      'prov_cat','prov_reg','comi','comi_list','comi_soli','prov','prov_cat','prov_reg','comi','comi_list','comi_soli','reem','reem_list','reem_soli','comi','comi_list','comi_soli','proy_list','proy_list','proy_new',
      'cal_act_proy','gantt_diagram']).subscribe(translations => {
      this.menu_barra_superior = [
        //Ordenes de compra
        {label: 'Ordenes de compra',icon: 'pi pi-list',
          items: [
            [
              {
                label: 'Seguimiento de compras',
                items: [
                  {label: 'Compras registradas',icon: 'pi pi-list',command: (event:any) => this.onMenuItemClick('compras_lista')},
                  {label: 'Solicitar descuento', icon: 'pi pi-percentage',command: (event:any) => this.onMenuItemClick('app_interno_egresos_compras_descuentos')},
                  {label: 'Devolución de productos al proveedor', icon: 'pi pi-reply',command: (event:any) => this.onMenuItemClick('app-devolucionproductosproveedor')},
                ]
              },
              {
                label: 'Nuevo registro',
                items: [
                  { label: 'Compra manual', icon: 'pi pi-plus',command: (event:any) => this.onMenuItemClick('compras_registro_directo')},
                  { label: 'Compra base CFDI', icon: 'pi pi-file',command: (event:any) => this.onMenuItemClick('compras_registro_cfdi')},
                  { label: 'Compra base previa instrucción', icon: 'pi pi-file',command: (event:any) => this.onMenuItemClick('compras_registro_instruccion')}
                ]
              },
            ]
          ]
        },
        //Instrucción para la orden de compra
        {
          label: 'Instrucción para la orden de compra',
          icon: 'pi pi-shopping-cart',
          items: [
            [
              {
                label: 'Requisición',
                items: [
                  {label: 'Catálogo de requisiciones',icon: 'pi pi-list',command: (event:any) => this.onMenuItemClick('app_interno_egresos_compras_requisicion_lista')},//app_interno_egresos_compras_requisicion_lista
                  {label: 'Alta de requisición', icon: 'pi pi-box',command: (event:any) => this.onMenuItemClick('app_interno_egresos_compras_requisicion_registro')},//app_interno_egresos_compras_requisicion_registro
                ]
              },
              {
                label: 'Cotización',
                items: [
                  { label: 'Catálogo de cotizaciones', icon: 'pi pi-plus',command: (event:any) => this.onMenuItemClick('app_interno_egresos_compras_cotizacion_lista')},//app_interno_egresos_compras_cotizacion_lista
                  { label: 'Alta de cotización', icon: 'pi pi-file',command: (event:any) => this.onMenuItemClick('app_interno_egresos_compras_cotizacion_registro')},//app_interno_egresos_compras_cotizacion_registro
                ]
              },
              {
                label: 'Instrucción para la orden de compra',
                items: [
                  { label: 'Cotizaciones autorizadas', icon: 'pi pi-plus',command: (event:any) => this.onMenuItemClick('app_interno_egresos_compras_instruccion')},//app_interno_egresos_compras_instruccion
                  { label: 'Cotizaciones con contacto a proveedor realizado', icon: 'pi pi-file',command: (event:any) => this.onMenuItemClick('app_interno_egresos_compras_instr_prvc')},//app_interno_egresos_compras_instr_prvc
                ]
              },
            ]
          ]
        },
        //Seguimiento con proveedores
        {
          label: 'Seguimiento con proveedores',
          icon: 'pi pi-shopping-cart',
          items: [
            [
              //{key:'2-0-4',label:'Anticipo para proveedores',link:'./plataformas/ssic/egresos/compras/proveedores/anticipo'},
              {
                label: 'Anticipos',
                items: [
                  {label: 'Registro de anticipos a proveedor',icon: 'pi pi-list',command: (event:any) => this.onMenuItemClick('app_compras_proveedores_anticipo')}
                ]
              },
              //{key:'2-0-6',label:'Facturación del proveedor',link:'./plataformas/ssic/egresos/compras/proveedores/facturacion'},
              {
                label: 'Facturación',
                items: [
                  { label: 'Compra directa', icon: 'pi pi-plus',command: (event:any) => this.onMenuItemClick('compras_registro_directo')},
                  { label: 'Compra por CFDI', icon: 'pi pi-file',command: (event:any) => this.onMenuItemClick('compras_registro_cfdi')}
                ]
              },
               //{key:'2-0-8',label:'Notas de crédito del proveedor',link:'./plataformas/ssic/egresos/compras/proveedores/notas_de_credito'},
              {
                label: 'Notas de crédito',
                items: [
                  { label: 'Compra directa', icon: 'pi pi-plus',command: (event:any) => this.onMenuItemClick('compras_registro_directo')},
                  { label: 'Compra por CFDI', icon: 'pi pi-file',command: (event:any) => this.onMenuItemClick('compras_registro_cfdi')}
                ]
              },
              //{key:'2-0-9',label:'Notas de debito del proveedor',link:'./plataformas/ssic/egresos/compras/proveedores/notas_de_debito'},
              {
                label: 'Notas de debito',
                items: [
                  { label: 'Compra directa', icon: 'pi pi-plus',command: (event:any) => this.onMenuItemClick('compras_registro_directo')},
                  { label: 'Compra por CFDI', icon: 'pi pi-file',command: (event:any) => this.onMenuItemClick('compras_registro_cfdi')}
                ]
              },
            ]
          ]
        },
        //Reembolsos
        {
          label: translations['reem'],
          icon: 'pi pi-shopping-cart',
          items: [
            [
              //{key:'2-0-4',label:'Anticipo para proveedores',link:'./plataformas/ssic/egresos/compras/proveedores/anticipo'},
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
            ]
          ]
        },
        //excel
        {
          label: "descargar",
          icon: 'pi pi-file-excel',
          command: (event:any) => this.onMenuItemClick('app_compras_excel_descargar')
        }
      ];
    });

  }

  onMenuItemClick(opcion: string) {
    //$('#modalComprasProrrateos').modal('show');
    switch (opcion) {
      //Ordenes de compra
      case 'compras_lista':
        this.seccion_compras = 'compras_lista';
        break;
      case 'compras_registro_directo':
        this.seccion_compras = 'compras_registro_directo';
        break;
      case 'compras_registro_cfdi':
        this.seccion_compras = 'compras_registro_cfdi';
        break;
      case 'compras_registro_instruccion':
        this.seccion_compras = 'compras_registro_instruccion';
        break;
      case 'app_interno_egresos_compras_descuentos':
        this.seccion_compras = 'app_interno_egresos_compras_descuentos';
        break;
      case 'app-devolucionproductosproveedor':
        this.seccion_compras = 'app-devolucionproductosproveedor';
        break;
      //Instrucción para la orden de compra
      case 'app_interno_egresos_compras_requisicion_lista':
        this.seccion_compras = 'app_interno_egresos_compras_requisicion_lista';
        break;
      case 'app_interno_egresos_compras_requisicion_registro':
        this.seccion_compras = 'app_interno_egresos_compras_requisicion_registro';
        break;
      case 'app_interno_egresos_compras_cotizacion_lista':
        this.seccion_compras = 'app_interno_egresos_compras_cotizacion_lista';
        break;
      case 'app_interno_egresos_compras_cotizacion_registro':
        this.seccion_compras = 'app_interno_egresos_compras_cotizacion_registro';
        break;
      case 'app_interno_egresos_compras_instruccion':
        this.seccion_compras = 'app_interno_egresos_compras_instruccion';
        break;
      case 'app_interno_egresos_compras_instr_prvc':
        this.seccion_compras = 'app_interno_egresos_compras_instr_prvc';
        break;
      //Seguimiento con proveedores
      case 'app_compras_proveedores_anticipo':
        this.seccion_compras = 'app_compras_proveedores_anticipo';
        break;
      //Reembolsos
      case 'app_compras_egr_reembolsos':
        this.seccion_compras = 'app_compras_egr_reembolsos';
        break;
      case 'app_compras_egr_comi_listas':
        this.seccion_compras = 'app_compras_egr_comi_listas';
        break;
      case 'app_compras_egr_comi_registro':
        this.seccion_compras = 'app_compras_egr_comi_registro';
        break;
      case 'app_compras_excel_descargar':
        this.relInterna.mensajeComprasDescargaExcel("descarga_excel_buy");
        break;
      default:
        this.seccion_compras = '';
        break;
    }
  }

  menuSeleccionado(seccion:any) {
    this.seccion_compras = seccion;
  }
}
