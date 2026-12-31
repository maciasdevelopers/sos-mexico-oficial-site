import { Component,OnInit, ElementRef, ViewEncapsulation, Renderer2, ViewChild, Input, NgZone, signal} from '@angular/core';
import { TranslateService } from '@ngx-translate/core';
import { ServiciosComprasService } from '../../../../../../../servicios/modulo_ssic_inventarios/inventarios_servicios/servicios-compras-service';
import { ClasificacionService } from '../../../../../../../servicios/modulo_ssic_inventarios/clasificacion.service';
import { ValidatorServService } from '../../../../../../../servicios/shared/forms/validator-serv.service';
import { UniMedServService } from '../../../../../../../servicios/shared/catalogos/uni-med-serv.service';
import { MonedasService } from '../../../../../../../servicios/shared/catalogos/monedas.service';
import { ComunicacionInternaService } from '../../../../../../../servicios/shared/communications/comunicacion-interna.service';
import { ProveedoresService } from '../../../../../../../servicios/modulo_ssic_egresos/proveedores.service';
import { FormBuilder, FormGroup } from '@angular/forms';
import { servicioComprasAngularModelo } from '../../../../../../../modelos/servicios/servicioComprasAngularModelo';
import Swal from 'sweetalert2';

@Component({
  selector: 'inventarios_serv_desglose_compras',
  standalone: false,
  templateUrl: './invent-serv-info-compras.html',
  styleUrls: [
    '../../../../../../../styles/listas_ps.css',
    '../../../../../../../styles/dropdown.css',
    '../../../../../../../styles/tabs.css',
    '../../../../../../../styles/input_group.css',
    '../../../../../../../styles/file_input.css',
    '../../../../../../../styles/modals.css',
    '../../../../../../../styles/cabecera.css',
    '../../../../../../../styles/cards.css',
    '../../../../../../../styles/clientes.css',
    '../../../../../../../styles/collapsible.css',
    '../../../../../../../styles/row.css',
    '../../../../../../../styles/encabezados.css',
    '../../../../../../../styles/buscador.css',
    '../../../../../../../styles/radioButtons.css',
    '../../../../../../../styles/paginador.css',
    '../../../../../../../styles/landing.css',
    '../../../../../../../styles/loading.css',
    '../../../../../../../styles/listas_ps.css',
    '../../../../../../../styles/colores.css',
    '../../../../../../../styles/navegador.css',
    '../../../../../../../styles/switches.css',
    '../../../../inventarios.css',
    './invent-serv-info-compras.css'
  ],
})
export class InventServInfoCompras implements OnInit{
  public tokenServicioInfo:string = "";

  public servicioModelo: servicioComprasAngularModelo;
  public modelServ: servicioComprasAngularModelo;
  public modelServBack: servicioComprasAngularModelo;
  infoForm: FormGroup;
  datosDetalleServCompras:any = [];
  catProvLista:any = [];
  catProvNewClaves:any = [];
  catalogoUnidadesMedINVENT:any = [];
  listaServClasificacion:any = [];
  buscarSRVPrvVinc:any = [];
  buscarSRVPrvList:any = [];

  constructor(
    private translate:TranslateService,
    private _servicioServ:ServiciosComprasService,
    private _clasifServ: ClasificacionService,
    private validator:ValidatorServService,
    private uni_med:UniMedServService,
    private _monedasServ: MonedasService,
    private relInterna:ComunicacionInternaService,
    private _provServ: ProveedoresService,
    private fb: FormBuilder) {
    this.servicioModelo = new servicioComprasAngularModelo({
      clasificacion: 'L1IzLzhPMTFRSmhMeDMvY1E3ZnhkZz09OjoxMjM0NTY3ODEyMzQ1Njc4',
      unidad_medida_clave: 'ZG5IOHVYOU13QjlqaW1McmwvZ0E5Zz09OjoxMjM0NTY3ODEyMzQ1Njc4'
    });
    this.modelServ = new servicioComprasAngularModelo({
      clasificacion: 'L1IzLzhPMTFRSmhMeDMvY1E3ZnhkZz09OjoxMjM0NTY3ODEyMzQ1Njc4'
    });
    this.modelServBack = new servicioComprasAngularModelo({
      clasificacion: 'L1IzLzhPMTFRSmhMeDMvY1E3ZnhkZz09OjoxMjM0NTY3ODEyMzQ1Njc4'
    });

    this.infoForm = this.fb.group({
      serv_medida_unidad: [this.servicioModelo.unidad_medida_clave || null],
    });
  }

  ngOnInit(): void {
    this.unidadMedidaCatalogoGeneral();
    this.listaClasificacionServicios();
    this.buscarSRVPrvVinc = ['folio','rfc_prov','nombre','tiene_clave','eliminacion_proceso','token_serv_claves','encendido'];
    this.buscarSRVPrvList = ['folio','rfc_prov','nombre','encendido','token_cat_proveedores','tiene_clave','asigned_clave'];
  }

  @Input() set desglose_servicio_compras(valor: string){
    if (valor) {
      this.tokenServicioInfo = valor;
      this.verServicioCompras();
    }
  }

  unidadMedidaCatalogoGeneral(){
    this.uni_med.inventUnidadesMedidaCatalogo().subscribe(
      response => {
        if (response.status == 'success') {
          this.catalogoUnidadesMedINVENT = response.listaUMedida;
          //console.log(this.catalogoUnidadesMedINVENT);
        }
      },
      error => {
        console.log(error);
      }
    )
  }

  listaClasificacionServicios(){
    this._clasifServ.getGeneroClassifServ().subscribe(
      response => {
        if (response.status == 'success') {
          this.listaServClasificacion = response.listClass;
        }
      },
      error => {
        console.log(error);
      }
    );
  }

  verServicioCompras(){
    this._servicioServ.servicioComprasDesglose(this.tokenServicioInfo).subscribe(
      response => {
        if (response.status == 'success') {
          //console.log(response.datosServicio);
          this.datosDetalleServCompras = response.datosServicio;
          this.datosDetalleServCompras.forEach((row:any) => {
            this.servicioModelo.concepto = row.servicio;
            this.servicioModelo.clasificacion = row.clasificacion_token;
            this.servicioModelo.genero = row.genero_token;
            //console.log(this.servicioModelo.genero);
            this.servicioModelo.unidad_medida_clave = row.unidad_medida_clave;

            this.infoForm.patchValue({serv_medida_unidad: row.unidad_medida_clave});
            //this.infoForm = this.fb.group({
            //  serv_medida_unidad: [this.modeloTrab.contratacion_tipo || null],
            //});
            
            this.servicioModelo.unidad_medida_homologada = row.unidad_medida_homologada;
            this.servicioModelo.clave_sat = row.sat_clave_code;
            this.servicioModelo.proveedor = row.proveedores;
            //console.log(this.catProvLista);
          });
          this.llenarProvClavesNuevasList();
        }
      },
      error => {
        console.log(error);
      }
    )
  }

  llenarProvClavesNuevasList(){
    this.catProvNewClaves = [];
    this._provServ.catalogoProveedoresForProcesos().subscribe(
      response => {
        if (response.status == 'success') {
          //console.log(response.proveedores);
          this.catProvLista = response.proveedores;
          this.catProvLista.forEach((rowMax:any) => {
            let coinciden:any = this.servicioModelo.proveedor.find((rowMin:any) => rowMin.token_cat_proveedores === rowMax.token_cat_proveedores);
            if (!coinciden) {
              //console.log(rowMax)
              this.catProvNewClaves.push(rowMax);
            }
          });
        }
      },
      error => {
        console.log(error);
      }
    )
  }

  keyPressNumerico(objetoKeyPress:KeyboardEvent){
    this.validator.key_press_numbers_clave_sat(objetoKeyPress);
  }

  conceptoKeyup(event:any){
    const r_content = this.datosDetalleServCompras[0];
    this.servicioModelo.concepto = event.value; 
    let validacion = event.value != '' && this.validator.filtroAlfaNumerico(event.value) && this.servicioModelo.concepto != r_content["servicio"];
    validacion ? this.validator.correctoInputRow(event) : this.validator.errorInputRow(event);
  }

  selectGeneroServ(event:any){
    const r_content = this.datosDetalleServCompras[0];
    this.servicioModelo.genero = event.value;
    let validacion = event.value != '' && this.servicioModelo.genero != r_content["genero_token"];
    validacion ? this.validator.correctoSelectBrowser(event) : this.validator.errorSelectBrowser(event);
  }

  keyupUnidadMedidaSalidaApiServ(nombre:any){
    var selectedInfoUnidadMedidaSAT = document.getElementById("selectedInfoUnidadMedidaSAT");
    const indMed = this.catalogoUnidadesMedINVENT.find((row:any) => row.nombre == nombre);
    const validacion = nombre != "" && this.validator.filtroAlfaNumerico(nombre) == true && typeof indMed !== 'undefined'; 
    this.servicioModelo.unidad_medida_clave = validacion ? indMed.nombre : "";
    validacion ? this.validator.correctoSelectBrowser(selectedInfoUnidadMedidaSAT) : this.validator.errorSelectBrowser(selectedInfoUnidadMedidaSAT);
  }

  keyupSat(event:any){
    const r_content = this.datosDetalleServCompras[0];
    this.servicioModelo.clave_sat = event.value;
    let validacion = event.value != '' && this.validator.filtroNumericoSat(event.value) == true && (event.value.length == 7 || event.value.length == 8) && this.servicioModelo.clave_sat != r_content["sat_clave_code"];
    validacion ? this.validator.correctoInputRow(event) : this.validator.errorInputRow(event);
  }

  habilitarClave_vinc(object:any,ident_serv_claves:any){
    const r_content = this.datosDetalleServCompras[0];
    const proveedores_list = r_content["proveedores"];
    proveedores_list.forEach((row:any) => {
      if (row.token_serv_claves == ident_serv_claves) {
        row.tiene_clave = object.checked == true ? 'true' : 'false';
        row.asigned_clave = object.checked == true ? row.asigned_clave_respaldo : '';
      }
    });
  }

  ediClav_asigVinc(object:any,ident_serv_claves:any){
    const r_content = this.datosDetalleServCompras[0];
    const proveedores_list = r_content["proveedores"];
    const indPrv = proveedores_list.findIndex((row:any) => row.token_serv_claves == ident_serv_claves);
    const prvfound = proveedores_list[indPrv];
    prvfound['asigned_clave'] = object.value;
    const validacion = object.value != '' && this.validator.filtroAlfaNumerico(object.value) == true && prvfound['asigned_clave'] != prvfound['asigned_clave_respaldo'];
    validacion ? this.validator.correctoInputRow(object) : this.validator.errorInputRow(object);
  }

  keypressProvServClave(event:any){
    var clave = String.fromCharCode(!event.charCode ? event.which :event.charCode);
    if (this.validator.strFilter(clave) == false) {
      this.validator.deten(event);
    }
  }

  actionBotonVinc(object:any,ident_serv_claves:any){
    const r_content = this.datosDetalleServCompras[0];
    const proveedores_lista = r_content["proveedores"];
    const indprv = proveedores_lista.findIndex((row:any) => row.token_serv_claves == ident_serv_claves);
    const prvfound = proveedores_lista[indprv];
    prvfound['eliminacion_proceso'] = object.checked ? true : false;
  }

  apagar_encender(event:any,token_cat_proveedores:any){
    this.catProvNewClaves.forEach((rowMax:any) => {
      if (rowMax.token_cat_proveedores === token_cat_proveedores) {
        rowMax.encendido = event.checked == true ? true : false;
        rowMax.tiene_clave = 'false';
        rowMax.asigned_clave = '';
      }
    });
  }

  decideHabilitaClave(event:any,token_cat_proveedores:any){
    this.catProvNewClaves.forEach((rowMax:any) => {
      if (rowMax.token_cat_proveedores === token_cat_proveedores) {
        rowMax.tiene_clave = event.checked == true ? 'true' : 'false';
      }
    });
  }

  keyupProvServClave(event:any,token_cat_proveedores:any){
    const validacion = event.value != '' && this.validator.filtroAlfaNumerico(event.value);
    const indPrv = this.catProvNewClaves.findIndex((row:any) => row.token_cat_proveedores == token_cat_proveedores);
    const prvfind = this.catProvNewClaves[indPrv];
    prvfind['asigned_clave'] = validacion ? event.value : '';
    validacion ? this.validator.correctoInputRow(event) : this.validator.errorInputRow(event);
  }

  get servicioValidate():Boolean{
    const r_content = this.datosDetalleServCompras[0];
    //console.log(this.servicioModelo);
    let validacion_concepto = this.servicioModelo.concepto != '' && this.validator.filtroAlfaNumerico(this.servicioModelo.concepto) == true && this.servicioModelo.concepto != r_content["servicio"];
    let validacion_genero = this.servicioModelo.genero != '' && this.servicioModelo.genero != r_content["genero_token"];
    let validacion_unidad_medida_clave = this.servicioModelo.unidad_medida_clave != "" && this.validator.filtroAlfaNumerico(this.servicioModelo.unidad_medida_clave) == true && this.servicioModelo.unidad_medida_clave != r_content["unidad_medida_clave"];
    let validacion_clave_sat = this.servicioModelo.clave_sat != '' && this.validator.filtroNumericoSat(this.servicioModelo.clave_sat) == true && (this.servicioModelo.clave_sat.length == 7 || this.servicioModelo.clave_sat.length == 8) && this.servicioModelo.clave_sat != r_content["sat_clave_code"];
    //proveedores vinculados
    const proveedores_lista = r_content["proveedores"];
    let valida_prov_vinc_deletProcess = proveedores_lista.filter((row:any) => row.eliminacion_proceso == true);
    let valida_prov_vinc_hasClave = proveedores_lista.filter((row:any) => !row.eliminacion_proceso && row.tiene_clave != row.tiene_clave_respaldo);
    let valida_prov_vinc_clav_asig = proveedores_lista.filter((row:any) => !row.eliminacion_proceso && row.asigned_clave != row.asigned_clave_respaldo);
    //console.log(valida_prov_vinc_clav_asig);
    let valida_prov_vinc_general = valida_prov_vinc_deletProcess.length > 0 || valida_prov_vinc_hasClave.length > 0 || valida_prov_vinc_clav_asig.length > 0; 
    //proveedores no vinculados
    let validar_prov_new = this.catProvNewClaves.filter((row:any) => row.encendido == true);

    return validacion_concepto || validacion_genero || validacion_unidad_medida_clave || validacion_clave_sat || valida_prov_vinc_general || validar_prov_new.length > 0;
  }

  actualizaGeneralesServ(form:{reset:() => void;},token_cat_servicios:any):void{
    Swal.fire({
      title: this.translate.instant("swal_attenc"),
      text: "¿Desea actualizar este servicio?",
      icon: 'warning',
      confirmButtonColor: '#388E3C',
      confirmButtonText: this.translate.instant("swal_yes_insert"),
      showCancelButton: true,
      cancelButtonColor: '#D32F2F',
        cancelButtonText: this.translate.instant("swal_cancel"),
    }).then((result) => {
      if (result.isConfirmed) {
        //alert(this.tokenServicioLink);
        const r_content = this.datosDetalleServCompras[0];
        const nueva_vinculacion_proveedor = this.catProvNewClaves.filter((row:any) => row.encendido == true).map((row:any) => ({token_cat_proveedores:row.token_cat_proveedores,encendido:row.encendido,tiene_clave:row.tiene_clave,clave:row.asigned_clave}));
        
        const proveedores_lista = r_content["proveedores"];
        const vinc_prov_delete = proveedores_lista.filter((row:any) => row.eliminacion_proceso == true);
        const vinc_prov_update = proveedores_lista.filter((row:any) => !row.eliminacion_proceso && (row.tiene_clave != row.tiene_clave_respaldo || row.asigned_clave != row.asigned_clave_respaldo));

        this._servicioServ.servicioComprasActualizar(
          token_cat_servicios,
          this.servicioModelo.concepto,
          this.servicioModelo.clasificacion,
          this.servicioModelo.genero,
          this.servicioModelo.clave_sat,
          this.servicioModelo.unidad_medida_clave,
          vinc_prov_update,
          vinc_prov_delete,
          nueva_vinculacion_proveedor
        ).subscribe(
          response => {
            let translate_response = this.translate.instant(response.message);
            if (response.status == 'success') {
              Swal.fire({
                position:'center',
                icon: 'success',
                title: translate_response,
                showConfirmButton:false,
                timer: 3000
              })
              this.verServicioCompras();
            }
            if (response.status == 'error') {
              Swal.fire({
                position:'top-end',
                icon: 'warning',
                title: translate_response,
                showConfirmButton:false,
                timer: 3000
              })
            }
          },
          error => {
            console.log(error);
          }
        )
      }
    });
  }
}
