import { Component, OnInit} from '@angular/core';
import { Usuarios } from '../../../../../modelos/Usuarios';
import { SentinelArkManager } from '../../../../../servicios/sentinel-ark-manager';
import { TranslateService } from '@ngx-translate/core';
import Swal from "sweetalert2";
import '../../../../../../assets/js/zxcvbn.js';
import { RegimenFiscalService } from '../../../../../servicios/regimen-fiscal.service';
import { ValidatorServService } from '../../../../../servicios/validator-serv.service';
import { DireccionesService } from '../../../../../servicios/ssic/direcciones.service';
import { PaisService } from '../../../../../servicios/ssic/pais.service';
import { ProveedoresService } from '../../../../../servicios/proveedores.service';
import { CargaPaginaService } from '../../../../../servicios/carga-pagina.service';
import { SessionContextService } from '../../../../../servicios/session-context';

@Component({
  selector: 'out_compras_proveedor_listado',
  templateUrl: './cotizaciones_proveedores_listado.component.html',
  standalone:false,
  styleUrls: [
    './cotizaciones_proveedores_listado.component.css',
    '../../compras.css',
    '../../../../../styles/explain.css',
    '../../../../../styles/colores.css',
    '../../../../../styles/listas_ps.css',
    '../../../../../styles/datatable.css',
    '../../../../../styles/input_group.css',
    '../../../../../styles/file_input.css',
    '../../../../../styles/buttons.css',
    '../../../../../styles/footer.css',
    '../../../../../styles/modals.css',
    '../../../../../styles/cabecera.css',
    '../../../../../styles/proveedores.css',
    '../../../../../styles/collapsible.css',
    '../../../../../styles/tabs.css',
    '../../../../../styles/cards.css',
    '../../../../../styles/row.css',
    '../../../../../styles/encabezados.css',
    '../../../../../styles/buscador.css',
    '../../../../../styles/radioButtons.css',
    '../../../../../styles/paginador.css',
    '../../../../../styles/loading.css',
    '../../../../../styles/navegador.css',
    '../../../../../styles/listas_ps.css',
    '../../../../../styles/landing.css',
    '../../../../../styles/colores.css',
  ]
})
export class CotizacionesProveedoresListadoComponent implements OnInit {
  public usuario: Usuarios;
  public identidad: any;
  optionTool = {"placement":"top"};

  //listas
    searchProv:any;
    pageProv: number = 1;
    proveedores_catalogo_general:any = [];
    public prov_general_view:boolean = false;
    proveedores_catalogo_mx:any = [];
    public prov_mx_view:boolean = false;
    proveedores_catalogo_ext:any = [];
    public prov_ext_view:boolean = false;
    proveedor_detalle:any = [];
    options = {};

  constructor(
    private sentinela:SentinelArkManager,
    private translate:TranslateService,
    private _regimen:RegimenFiscalService,
    private validator:ValidatorServService,
    private dirServ:DireccionesService,
    private sessionContext: SessionContextService,
    public _pais:PaisService,
    private loadPageServ: CargaPaginaService,
    public provServ: ProveedoresService) {
    translate.setDefaultLang('en');
    this.identidad = this.sentinela.getIdentifUsuario();
    this.usuario = new Usuarios(1,"","","","","","","",1,1,"","","","");
  }

  ngOnInit(): void {
    this.loadPageServ.comienza_contador_carga();
    this.lista_proveedores();
    this.lista_proveedores_mx();
    this.lista_proveedores_ext();
    this.listen();
  }

  get privilegio_consulta() {
    return this.sessionContext.privilegio_consulta;
  }

  cerrarModal(modal:any){
    $(modal).removeClass("open");
  }

  listen(){
    //const messaging = getMessaging();
    //onMessage(messaging, (payload) => {this.lista_proveedores();});
  }

  //listas
    lista_proveedores(){
      this.prov_general_view = false;
      this.provServ.catalogoProveedoresGeneral().subscribe(
        response => {
          this.prov_general_view = true;
          if (response.status == 'success') {
            console.log(response);
            response.proveedores.sort((a:any,b:any) => a.nombre.localeCompare(b.nombre));
            this.proveedores_catalogo_general = response.proveedores;
          }
        },
        error => {
          console.log(error);
        }
      );
    }

    lista_proveedores_mx(){
      this.prov_mx_view = false;
      this.provServ.catalogoProveedoresMX().subscribe(
        response => {
          this.prov_mx_view = true;
          if (response.status == 'success') {
            console.log(response);
            response.proveedornac.sort((a:any,b:any) => a.nombre.localeCompare(b.nombre));
            this.proveedores_catalogo_mx = response.proveedornac;
          }
        },
        error => {
          console.log(error);
        }
      );
    }

    lista_proveedores_ext(){
      this.prov_ext_view = false;
      this.provServ.catalogoProveedoresExtranjeros().subscribe(
        response => {
          this.prov_ext_view = true;
          if (response.status == 'success') {
            console.log(response);
            response.proveedorext.sort((a:any,b:any) => a.nombre.localeCompare(b.nombre));
            this.proveedores_catalogo_ext = response.proveedorext;
          }
        },
        error => {
          console.log(error);
        }
      );
    }

    ver_prov_info(token_proveedor:any){
      this.provServ.verDetalleProveedor(token_proveedor).subscribe(
        response => {
          if (response.status == "success") {
            console.log(response);
            this.proveedor_detalle = response.proveedor;
          }
          if (response.status == "error") {
            let translate_response = this.translate.instant(response.message);
            Swal.fire({
              position:"top-end",
              icon: "warning",
              title: translate_response,
              showConfirmButton:false,
              timer: 3000
            })
          }
        }, error => {console.log(error);}
      );
    }

    viewDocumentoLink(event:any){
      window.open(event, '_blank');
    }

    solicita_auth_prov(token_proveedor:any){
      console.log(token_proveedor);
      Swal.fire({
        title: this.translate.instant("swal_attenc"),
        text: this.translate.instant("swal_update"),
        icon: "warning",
        confirmButtonColor: "#388E3C",
        confirmButtonText: this.translate.instant("swal_yes_update"),
        showCancelButton: true,
        cancelButtonColor: "#D32F2F",
        cancelButtonText: this.translate.instant("swal_cancel"),
      }).then((result) => {
        if (result.isConfirmed) {
          this.provServ.solicitarValidateProveedor(token_proveedor).subscribe(
            response => {
              let translate_response = this.translate.instant(response.message);
              if (response.status == "success") {
                setTimeout(function(){
                  Swal.fire({
                    position:"center",
                    icon: "success",
                    title: translate_response,
                    showConfirmButton:false,
                    timer: 3000
                  })
                },1000);
              }
              if (response.status == "error") {
                Swal.fire({
                  position:"top-end",
                  icon: "warning",
                  title: translate_response,
                  showConfirmButton:false,
                  timer: 3000
                })
              }
            }, error => {console.log(error);}
          );
        }
      })
    }
}
