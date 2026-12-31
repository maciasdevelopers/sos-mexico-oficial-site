import { Component,OnInit, ElementRef, ViewEncapsulation, Renderer2, ViewChild, Input} from '@angular/core';
import { Usuarios } from '../../../../../../../modelos/Usuarios';
import { ValidatorServService } from '../../../../../../../servicios/shared/forms/validator-serv.service';
import { ClasificacionService } from '../../../../../../../servicios/modulo_ssic_inventarios/clasificacion.service';
import { UniMedServService } from '../../../../../../../servicios/shared/catalogos/uni-med-serv.service';
import { ServiciosVentasService } from '../../../../../../../servicios/modulo_ssic_inventarios/inventarios_servicios/servicios-ventas-service';
import { servicioVentasAngularModelo } from '../../../../../../../modelos/servicios/servicioVentasAngularModelo';
import { TranslateService } from '@ngx-translate/core';
import Swal from 'sweetalert2';
import { MonedasService } from '../../../../../../../servicios/shared/catalogos/monedas.service';
import { ComunicacionInternaService } from '../../../../../../../servicios/shared/communications/comunicacion-interna.service';
import { ClientesService } from '../../../../../../../servicios/modulo_ssic_ingresos/clientes.service';

@Component({
  selector: 'app-inventarios-servicios-ventas-registro',
  templateUrl: './invent-serv-ventas-registro.component.html',
  standalone:false,
  styleUrls: [
    '../../../../../../../styles/listas_ps.css',
    '../../../../../../../styles/dropdown.css',
    '../../../../../../../styles/tabs.css',
    '../../../../../../../styles/input_group.css',
    '../../../../../../../styles/file_input.css',
    '../../../../../../../styles/buttons.css',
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
    '../../../../../../../styles/colores.css',
    '../../../../../../../styles/field_header.css',
    '../../../../../../../styles/switches.css',
    '../../../../inventarios.css',
    './invent-serv-ventas-registro.component.css'
  ],
  encapsulation: ViewEncapsulation.None,
})

export class InventServVentasRegistroComponent implements OnInit {
  //public usuario: Usuarios;
  catalogoMonedasApi:any = [];

  public modelServ: servicioVentasAngularModelo;
  arrayClasifServicios:any = [];
  catalogoUnidadesMedINVENT:any = [];

  arrayCatClient:any = [];
  arrayClaveClientServ:any = [];

  public validateServ:boolean;

  public progressBarRegistro:boolean;

  @ViewChild('btnAddLogotipo') btnAddLogotipo: ElementRef = {} as ElementRef;
  @ViewChild('h6Sat') h6Sat: ElementRef = {} as ElementRef;
  @ViewChild('catSATServHiddenProd') catSATServHiddenProd: ElementRef = {} as ElementRef;
  @ViewChild('catalogoSAT') catalogoSAT: ElementRef = {} as ElementRef;
  @ViewChild('buscaClaveSat') buscaClaveSat: ElementRef = {} as ElementRef;

  constructor(
    private relInterna: ComunicacionInternaService,
    private validator:ValidatorServService,
    private _clasifServ: ClasificacionService,
    private _servicioServ:ServiciosVentasService,
    private uni_med:UniMedServService,
    private translate:TranslateService,
    private _monedasServ: MonedasService,
    private _clientServ: ClientesService
  ) {
    //this.usuario = new Usuarios(1,"","","","","","","",1,1,"","","","");
    this.modelServ = new servicioVentasAngularModelo({
      clasificacion: 'L1IzLzhPMTFRSmhMeDMvY1E3ZnhkZz09OjoxMjM0NTY3ODEyMzQ1Njc4',
      unidad_medida_clave: 'ZG5IOHVYOU13QjlqaW1McmwvZ0E5Zz09OjoxMjM0NTY3ODEyMzQ1Njc4'
    });
    this.validateServ = false;
    this.progressBarRegistro = false;
  }

  ngOnInit(): void {
    this._clasifServ.getGeneroClassifServ().subscribe(
      response => {
        if (response.status == 'success') {
          this.arrayClasifServicios = response.listClass;
          //console.log(this.arrayClasifServicios);
        }
      },
      error => {
        console.log(error);
      }
    );

    this.getRespuestaRegistroCliente();
    this.monedasCatalogoApi();
    this.unidadMedidaServiciosAPI();
    this.clientesLista();
  }

  getRespuestaRegistroCliente() {
    this.relInterna.mensajeClienteIngresos$.subscribe(
      (mensaje: any) => {
        if (mensaje == "registro aprobado") {
          this.clientesLista();
        }
      }
    );
  }

  clientesLista(){
    this._clientServ.catalogoClientesForProcesos().subscribe(
      response => {
        if (response.status == 'success') {
          //console.log(response);
          this.arrayCatClient = response.clientes;
        }
      },
      error => {
        console.log(error);
      }
    );
  }

  monedasCatalogoApi(){
    this._monedasServ.getApiMonedasCatalogo().subscribe(
      response => {
        if (response.status == 'success') {
          //console.log(response.monedas);
          this.catalogoMonedasApi = response.monedas;
        }
      },
      error => {
        console.log(error);
      }
    );
  }

  unidadMedidaServiciosAPI(){
    this.uni_med.inventUnidadesMedidaEnabledCatalogo().subscribe(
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

  keyPressNumerico(objetoKeyPress:KeyboardEvent){
    this.validator.key_press_numbers_clave_sat(objetoKeyPress);
  }

  conceptoKeyup(event:any){
    if (event.value != '' && this.validator.filtroAlfaNumerico(event.value)) {
      this.modelServ.concepto = event.value;
      this.validator.correctoInputRow(event);
    } else {
      this.modelServ.concepto = '';
      this.validator.errorInputRow(event);
    }
  }
  
  keyupPrecioAplicableServ(event:any){
    if (event.value != "" && this.validator.filtroNum(event.value)) {
      this.modelServ.precio_aplicable = event.value;
      this.validator.correctoInputRow(event);
    } else {
      this.modelServ.precio_aplicable = 0;
      this.validator.errorInputRow(event);
    }
  }

  validaMonedaServicio(moneda:any){
    console.log(moneda);
    var servRegMonedaCode = document.getElementById("servRegMonedaCode");
    const mnd = this.catalogoMonedasApi.find((row: any) => row.code === moneda);
    const validar = moneda != '' && this.validator.filtroAlfaNumerico(moneda) && typeof mnd !== 'undefined';
    this.modelServ.moneda_codigo = validar ? mnd.code : '';
    validar ? this.validator.correctoSelectBrowser(servRegMonedaCode) : this.validator.errorSelectBrowser(servRegMonedaCode);
  }

  keyupUnidadMedidaSalidaApiServ(unidad:any){
    console.log(unidad);
    var servRegUnidadMedida = document.getElementById("servRegUnidadMedida");
    const uMed = this.catalogoUnidadesMedINVENT.find((row: any) => row.nombre === unidad);
    const validacion = unidad != "" && this.validator.filtroAlfaNumerico(unidad) && typeof uMed !== 'undefined';
    this.modelServ.unidad_medida_clave = validacion ? uMed.nombre : '';
    validacion ? this.validator.correctoSelectBrowser(servRegUnidadMedida) : this.validator.errorSelectBrowser(servRegUnidadMedida);
  }

  apagar_encender(event:any,cliente:any){
    cliente.encendido = event.checked;
    cliente.tiene_clave = event.checked ? 'false' : null;
    cliente.asigned_clave = event.checked ? '' : null;
  }

  decideHabilitaClave(event:any,cliente:any){
    cliente.tiene_clave = event.checked == true ? 'true' : 'false';
  }

  keyupClientServClave(event:any,cliente:any){
    const validar = event.value != '' && this.validator.filtroAlfaNumerico(event.value);
    cliente.asigned_clave = validar ? event.value : '';
    validar ? this.validator.correctoInputRow(event) : this.validator.errorInputRow(event);
  }

  keypressClientServClave(event:any){
    var clave = String.fromCharCode(!event.charCode ? event.which :event.charCode);
    if (this.validator.strFilter(clave) == false) {
      this.validator.deten(event);
    }
  }

  get validaDataServ():boolean{
    const serv = this.modelServ;
    
    const okConcepto = serv.concepto != '' && this.validator.filtroAlfaNumerico(serv.concepto);
    const okPrecioAplicable = serv.precio_aplicable > 0 && this.validator.filtroNum(serv.precio_aplicable);

    const mnd = this.catalogoMonedasApi.find((row: any) => row.code === serv.moneda_codigo);
    const okMoneda = serv.moneda_codigo != '' && this.validator.filtroAlfaNumerico(serv.moneda_codigo) && typeof mnd !== 'undefined';

    const uMed = this.catalogoUnidadesMedINVENT.find((row: any) => row.nombre === serv.unidad_medida_clave);
    const okUnidadMedida = serv.unidad_medida_clave != "" && this.validator.filtroAlfaNumerico(serv.unidad_medida_clave) && typeof uMed !== 'undefined';
    
    const clientsEncendidos = this.arrayCatClient.filter((client: any) => client.encendido);
    
    const okClientes =
      clientsEncendidos.length > 0 &&
      clientsEncendidos.every((client: any) =>
        client.tiene_clave === 'true' ? Boolean(client.asigned_clave?.trim()) : true
      );

    return okConcepto && okPrecioAplicable && okMoneda && okUnidadMedida && okClientes;
  }

  registraServ(form:{reset:() => void;}):void{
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
        this.modelServ.cliente = this.arrayCatClient
          .filter((row: any) => row.encendido == true)
          .map((row: any) => ({
            token_cat_clientes: row.token_cat_clientes,
            encendido: row.encendido,
            tiene_clave: row.tiene_clave,
            clave: row.asigned_clave
          }));
        this._servicioServ.servicioVentasRegistro(//InventariosCatalogosMostradorCreateServicio
          this.modelServ.concepto,
          this.modelServ.precio_aplicable,
          this.modelServ.unidad_medida_clave,
          this.modelServ.moneda_codigo,
          this.modelServ.impuestos).subscribe(
          response => {
            let translate_response = this.translate.instant(response.message);
            if (response.status == 'success') {
              this.progressBarRegistro = false;
              form.reset();
              setTimeout(function(){
                Swal.fire({
                  position:'center',
                  icon: 'success',
                  title: translate_response,
                  showConfirmButton:false,
                  timer: 3000
                })
              },1000);
              setTimeout(function(){
                window.location.reload();
              },3000);
            }
            if (response.status == 'error') {
              this.progressBarRegistro = false;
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
