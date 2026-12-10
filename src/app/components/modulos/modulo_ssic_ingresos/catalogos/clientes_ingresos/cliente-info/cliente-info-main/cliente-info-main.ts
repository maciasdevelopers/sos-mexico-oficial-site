import { ChangeDetectorRef, Component, Input, OnInit } from '@angular/core';
import { TranslateService } from '@ngx-translate/core';
import { ClientesService } from '../../../../../../../servicios/ssic/clientes.service';
import { ValidatorServService } from '../../../../../../../servicios/validator-serv.service';
import { RegimenFiscalService } from '../../../../../../../servicios/regimen-fiscal.service';
import { FormBuilder, FormGroup, Validators } from '@angular/forms';
import { CountryISO } from 'ngx-material-intl-tel-input';
import { PhoneNumberUtil, PhoneNumberFormat } from 'google-libphonenumber';
import Swal from 'sweetalert2';
import { InterfUmedida } from '../../../../../../../interfaces/interf-umedida';
import { InterfPais } from '../../../../../../../interfaces/interf-pais';
import { MessageService } from 'primeng/api';
import { ListaPreciosServiceService } from '../../../../../../../servicios/ssic/lista-precios-service.service';
//<qrcode [qrdata]="'Tu cadena de datos'" [width]="256" [errorCorrectionLevel]="'M'"></qrcode> imports QRCodeComponent,

@Component({
  selector: 'ingresos_cliente_info',
  standalone: false,
  templateUrl: './cliente-info-main.html',
  styleUrls: [
    '../../../../../../../styles/input_group.css',
    '../../../../../../../styles/buttons.css',
    '../../../../../../../styles/modals.css',
    '../../../../../../../styles/proveedores.css',
    '../../../../../../../styles/collapsible.css',
    '../../../../../../../styles/row.css',
    '../../../../../../../styles/cards.css',
    '../../../../../../../styles/encabezados.css',
    '../../../../../../../styles/div_busqueda.css',
    '../../../../../../../styles/radioButtons.css',
    '../../../../../../../styles/paginador.css',
    '../../../../../../../styles/tabs.css',
    '../../../../../../../styles/loading.css',
    '../../../../../../../styles/listas_ps.css',
    '../../../../../../../styles/landing.css',
    '../../../../../../../styles/colores.css',
    '../../../../../../../styles/navegador.css',
    '../../../../../../../styles/switches.css',
    '../../../../../../../styles/ubicaciones.css',
    '../../../../../../../styles/field_header.css',
    '../../../../../../../styles/docs_facturas.css',
    '../../../../ingresos.css',
    './cliente-info-main.css'
  ]
})
export class ClientesInfo implements OnInit{
  AllRegFisArray:any = [];
  PfAllRegFisArray:any = [];
  PmAllRegFisArray:any = [];
  catalogo_listas_precios:any = [];

  prorrateo_moneda_opcion = null;
  arrayUmedida: InterfUmedida[] = [];
  arraYpais: InterfPais[] = [];
  arraycolonias:any = [];
  arraycpostales:any = [];
  public imagenPerfilPdfFiscal:any;
  public imagenPerfilPdfEstCuenta:any;

  public tokenInfoCliente:string = "";
  detalleClienteArray:any = [];

  //contacto
  separateDialCode = false;
  CountryISO = CountryISO.Mexico;
  preferredCountries: CountryISO[] = [CountryISO.Mexico, CountryISO.UnitedStates];
  formInsideData: FormGroup;
  existingPhoneNumber: string = '+1234567890';

  //creditos
  public decideaceptcredito:boolean = false; 

  public decideformacobroDetail:boolean = false;
  //public bool_valida_creditos:boolean = false;

  constructor(
    //private renderer: Renderer2,
    private translate:TranslateService,
    private _clientServ: ClientesService,
    private validator: ValidatorServService,
    private _regimen:RegimenFiscalService,
    private fb: FormBuilder,
    private precServ:ListaPreciosServiceService,
    private cd: ChangeDetectorRef,
    private messageService: MessageService
  ) {
    this.formInsideData = this.fb.group({
      phone: ['', [Validators.required]],
      lista_de_precios: null,
      regimen_fiscal: null,
      creditos_moneda: null,
      comienza_cobro: null
    });
  }

  @Input() set desglose_info_cliente(valor: string){
    if (valor) {
      this.tokenInfoCliente = valor;
      this.extraerClienteData();
    }
  }

  ngOnInit(): void {
    this.reg_fiscal_all();
    this.reg_fiscal_pf();
    this.reg_fiscal_pm();
    this.catalogoListaPrecios();
  }

  catalogoListaPrecios(){
    this.precServ.getCatalogoListaPrecios().subscribe(
      response => {
        if (response.status == 'success') {
          this.catalogo_listas_precios = response.price_list;
        }
      },
      error => {
        //console.log(error);
      }
    );
  }

  reg_fiscal_all(){
    this._regimen.getAllRegimenFiscal().subscribe((data) => {
      if (data.status == 'success') {
        this.AllRegFisArray = data.listRegFisc;
      }
      //console.log(this.AllRegFisArray);
    });
  }

  reg_fiscal_pf(){
    this._regimen.getPfRegimenFiscal().subscribe((data) => {
      if (data.status == 'success') {
        this.PfAllRegFisArray = data.listRegFisc;
      }
      //console.log(this.PfAllRegFisArray);
    });
  }

  reg_fiscal_pm(){
    this._regimen.getPmRegimenFiscal().subscribe((data) => {
      if (data.status == 'success') {
        this.PmAllRegFisArray = data.listRegFisc;
      }
      //console.log(this.PmAllRegFisArray);
      //
    });
  }
  
  onContactoActualizado(): void {
    //console.log('El contacto cambió, actualizando información general...');
    this.extraerClienteData(); 
  }
  
  onFiscalesActualizado(): void {
    //console.log('Documento fiscal modificado. Refrescando datos...');
    this.extraerClienteData(); 
  }
  
  onCreditoActualizado(): void {
    //console.log('Línea de crédito modificada. Refrescando datos...');
    this.extraerClienteData(); 
  }
  
  onCobroActualizado(): void {
    //console.log('Forma de cobro preferencial modificada. Refrescando datos...');
    this.extraerClienteData(); 
  }
  
  onLocationUpdated(): void {
    //console.log('Ubicación modificada. Refrescando datos...');
    this.extraerClienteData(); 
  }

  extraerClienteData(){
    const phoneUtil = PhoneNumberUtil.getInstance();
    const parsedPhone = phoneUtil.parseAndKeepRawInput(this.existingPhoneNumber);
    const formattedPhone = phoneUtil.format(parsedPhone, PhoneNumberFormat.E164);
    this.detalleClienteArray = [];
    this._clientServ.getViewcliente(this.tokenInfoCliente).subscribe(
      response => {
        if (response.status == 'success') {
          //console.log(response.datosCliente);
          this.detalleClienteArray = response.datosCliente;

          this.detalleClienteArray.forEach((cli:any) => {
            //this.imagenPerfilPdfFiscal = this.sanitizer.bypassSecurityTrustHtml(cli.const_sit_fiscal);
            //this.imagenPerfilPdfEstCuenta = this.sanitizer.bypassSecurityTrustHtml(cli.forma_cobro_preferencial[0]['doc_estado_cuenta']);

            this.formInsideData.patchValue({
              lista_de_precios: cli.lista_precios_token,
              regimen_fiscal: cli.regimen_fiscal_token,// prv.regimen_fiscal_descripcion
              creditos_moneda: cli.creditos_moneda_code,
              comienza_cobro: cli.creditos_comienza
            });

            //console.log(cli.nombre_cliente_edit.length);
            cli.contacto_registrado.forEach((cont:any) => {
              cont.telefonos.forEach((tels:any) => {
                //console.log(tels.telefono);
                tels.phoneForm = this.fb.group({phone: [formattedPhone, [Validators.required]]});
                tels.phoneForm.get('phone')?.setValue(tels.telefono);
              });
              for (let b = 0; b < cont.telefonos.length; b++) {
                const tel = cont.telefonos[b];
              }
            });
  
            cli.tiene_contacto_registrado ? $("#decideinfocontacto").removeClass("noneView") : $("#decideinfocontacto").addClass("noneView");
            cli.tieneCreditoAsignado ? $("#decidecredito").removeClass("noneView") : $("#decidecredito").addClass("noneView");
            cli.forma_cobro_pref_tiene ? $("#decideformacobroDetail").removeClass("noneView") : $("#decideformacobroDetail").addClass("noneView");
          });
        }
      },
      error => {
        //console.log(error);
      }
    );
  }

  validaNewNombreClient(valor:any,clientInfo:any){
    clientInfo.nombre_cliente_edit = valor.value;
    const validacion = valor.value != "" && valor.value.length >= 4 && this.validator.strFilter(valor.value) && valor.value != clientInfo.nombre_cliente; 
    validacion ? this.validator.correctoInput(valor,"Nombre completo / razón social del cliente") : this.validator.errorInput(valor,"Ingresa nombre completo / razón social del cliente");
  }

  validaNewRfcClient(event:any,clientInfo:any){
    clientInfo.rfc_client_edit = event.value;
    if (clientInfo.subClasificacionSimple == "PF") {
      const validacion = event.value != "" && this.validator.filtroRFCGeneral(event.value) && event.value.length == 13 && event.value != clientInfo.rfc_client;
      validacion ? this.validator.correctoInput(event,"Escriba su rfc con Homoclave") : this.validator.errorInput(event,"Rfc incorrecto (13 caracteres Ej. ABCD000000XXX)");
    }
    if (clientInfo.subClasificacionSimple == "PM") {
      const validacion = event.value != "" && this.validator.filtroRFCGeneral(event.value) && event.value.length == 12 && event.value != clientInfo.rfc_client;
      validacion ? this.validator.correctoInput(event,"Escriba su rfc con Homoclave") : this.validator.errorInput(event,"Rfc incorrecto (12 caracteres Ej. ABC000000XXX)");
    }
  }

  validaNewTaxIdClient(event:any,clientInfo:any){
    clientInfo.tax_id_client_edit = event.value;
    const validacion = event.value != "" && event.value.length >= 9 && event.value.length <= 40 && this.validator.strFilEmp(event.value) && event.value != clientInfo.tax_id_client;
    validacion ? this.validator.correctoInput(event,"Escriba Tax ID del cliente") : this.validator.errorInput(event,"Tax ID del cliente no es correcto");
  }

  keyupComercialName(event:any,clientInfo:any){
    clientInfo.nombre_comercial_edit = event.value;
    const validacion = event.value != "" && this.validator.strFilEmp(event.value) && event.value != clientInfo.nombre_comercial;
    validacion ? this.validator.correctoInputRow(event) : this.validator.errorInputRow(event);
  }

  changeSitioWeb(event:any,clientInfo:any){
    clientInfo.sitio_web_edit = event.value;
    const validacion = event.value != "" && this.validator.filtroUrl("https://"+event.value) && event.value != clientInfo.sitio_web;
    validacion ? this.validator.correctoInputRow(event) : this.validator.errorInputRow(event);
  }

  selectListaPrecios(lista_precios_id: any,clientInfo:any){
    var selListaPrecios = document.getElementById("selListaPrecios");
    const lprec = this.catalogo_listas_precios.find((row: any) => row.token_lista_precios === lista_precios_id);
    clientInfo.lista_precios_token_edit = lprec.token_lista_precios;

    const validacion = lista_precios_id != "" && typeof lprec !== 'undefined' && clientInfo.lista_precios_token_edit != clientInfo.lista_precios_token;
    validacion ? this.validator.correctoSelectBrowser(selListaPrecios) : this.validator.errorSelectBrowser(selListaPrecios);
  }

  changeRegimenFiscal(token_regimen_fiscal:any,clientInfo:any){
    var selRegimenFiscal = document.getElementById("selRegimenFiscal");
    const regfis = this.AllRegFisArray.find((row:any) => row.token_regimen_fiscal === token_regimen_fiscal);
    clientInfo.regimen_fiscal_token_edit = regfis.token_regimen_fiscal;

    const validacion = token_regimen_fiscal != "" && this.validator.filtroAlfaNumerico(regfis?.regimen) && typeof regfis !== 'undefined' && clientInfo.regimen_fiscal_token_edit != clientInfo.regimen_fiscal_token;
    validacion ? this.validator.correctoSelectBrowser(selRegimenFiscal) : this.validator.errorSelectBrowser(selRegimenFiscal);
  }

  validaGeneralesCliente(clientInfo:any){
    return (
      (clientInfo.nombre_cliente_edit == '' || clientInfo.nombre_cliente_edit == clientInfo.nombre_cliente) &&
      (clientInfo.rfc_client == clientInfo.rfc_client_edit) && 
      (clientInfo.id_tax_back == '' || clientInfo.id_tax == clientInfo.id_tax_back) &&
      (clientInfo.nombre_comercial_edit == '' || clientInfo.nombre_comercial_edit == clientInfo.nombre_comercial) &&
      (clientInfo.sitio_web_edit == '' || clientInfo.sitio_web_edit == clientInfo.sitio_web) &&
      (clientInfo.lista_precios_token_edit == '' || clientInfo.lista_precios_token_edit == clientInfo.lista_precios_token) &&
      (clientInfo.regimen_fiscal_token_edit == '' || clientInfo.regimen_fiscal_token_edit == clientInfo.regimen_fiscal_token)
    );
  }

  guardaNew_DataCliente(clientInfo:any){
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
        this._clientServ.updateGeneralesCliente(clientInfo).subscribe(
          response => {
            let translate_response = this.translate.instant(response.message);
            if (response.status == "success") {
              Swal.fire({
                position:"center",
                icon: "success",
                title: translate_response,
                showConfirmButton:false,
                timer: 3000
              });
              //this.listaGeneralClientes();
              //this.listaMXClientes();
              //this.listaEXTClientes();
              this.extraerClienteData();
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
          },
          error => {
            //console.log(error);
          }
        )
      }
    })  
  }

  //facturacion
  emitirFactAntesDespues(token_cliente:string,event:any){
    //console.log(event.checked);
    if (event.checked == true) {
      this._clientServ.habilitaEmitirFacturaAntesCobro(token_cliente).subscribe(
        response => {
          let translate_response = this.translate.instant(response.message);
          if (response.status == 'success') {
            setTimeout(function(){
              Swal.fire({
                position:'center',
                icon: 'success',
                title: translate_response,
                showConfirmButton:false,
                timer: 3000
              })
            },1000);
            //this.listaGeneralClientes();
            //this.listaMXClientes();
            //this.listaEXTClientes();
            this.extraerClienteData();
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
          //console.log(error);
        }
      )
    } else {
      this._clientServ.deshabilitaEmitirFacturaAntesCobro(token_cliente).subscribe(
        response => {
          let translate_response = this.translate.instant(response.message);
          if (response.status == 'success') {
            setTimeout(function(){
              Swal.fire({
                position:'center',
                icon: 'success',
                title: translate_response,
                showConfirmButton:false,
                timer: 3000
              })
            },1000);
            //this.listaGeneralClientes();
            //this.listaMXClientes();
            //this.listaEXTClientes();
            this.extraerClienteData();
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
          //console.log(error);
        }
      )
    }
    //
  }

  entregaDeProdAntesDespues(token_cliente:string,event:any){
    //console.log(event.checked);
    if (event.checked == true) {
      this._clientServ.habilitaEntregaDeProdAntesCobro(token_cliente).subscribe(
        response => {
          let translate_response = this.translate.instant(response.message);
          if (response.status == 'success') {
            setTimeout(function(){
              Swal.fire({
                position:'center',
                icon: 'success',
                title: translate_response,
                showConfirmButton:false,
                timer: 3000
              })
            },1000);
            //this.listaGeneralClientes();
            //this.listaMXClientes();
            //this.listaEXTClientes();
            this.extraerClienteData();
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
          //console.log(error);
        }
      )
    } else {
      this._clientServ.deshabilitaEntregaDeProdAntesCobro(token_cliente).subscribe(
        response => {
          let translate_response = this.translate.instant(response.message);
          if (response.status == 'success') {
            setTimeout(function(){
              Swal.fire({
                position:'center',
                icon: 'success',
                title: translate_response,
                showConfirmButton:false,
                timer: 3000
              })
            },1000);
            //this.listaGeneralClientes();
            //this.listaMXClientes();
            //this.listaEXTClientes();
            this.extraerClienteData();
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
          //console.log(error);
        }
      )
    }
  }
}
