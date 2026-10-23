import { ChangeDetectorRef, Component, Input, OnInit, Renderer2 } from '@angular/core';
import Swal from 'sweetalert2';
import { cuentasModelo } from '../../../../../../modelos/cuentasModelo';
import { FormBuilder, FormGroup } from '@angular/forms';
import { BancosServService } from '../../../../../../servicios/ssic/bancos-serv.service';
import { MonedasService } from '../../../../../../servicios/monedas.service';
import { CuentbancService } from '../../../../../../servicios/ssic/cuentbanc.service';
import { ValidatorServService } from '../../../../../../servicios/validator-serv.service';
import { ComunicacionInternaService } from '../../../../../../servicios/comunicacion-interna.service';
import { TranslateService } from '@ngx-translate/core';
import { ServEncryptService } from '../../../../../../servicios/ssic/serv-encrypt.service';

@Component({
  selector: 'fnzs_cuentas_bancarias_info',
  standalone: false,
  templateUrl: './cuentas-bank-info.html',
  styleUrls: [
    '../../../../../../styles/loading.css',
    '../../../../../../styles/listas_ps.css',
    '../../../../../../styles/dropdown.css',
    '../../../../../../styles/tabs.css',
    '../../../../../../styles/input_group.css',
    '../../../../../../styles/file_input.css',
    '../../../../../../styles/buttons.css',
    '../../../../../../styles/modals.css',
    '../../../../../../styles/cabecera.css',
    '../../../../../../styles/cards.css',
    '../../../../../../styles/clientes.css',
    '../../../../../../styles/collapsible.css',
    '../../../../../../styles/row.css',
    '../../../../../../styles/encabezados.css',
    '../../../../../../styles/buscador.css',
    '../../../../../../styles/radioButtons.css',
    '../../../../../../styles/paginador.css',
    '../../../../../../styles/landing.css',
    '../../../../../../styles/colores.css',
    '../../../../../../styles/explain.css',
    '../../../../../../styles/switches.css',
    '../../../../../../styles/navegador.css',
    '../../../finanzas.css',
    './cuentas-bank-info.css'
  ]
})
export class CuentasBankInfo implements OnInit{
  public cuentaBanc:cuentasModelo;
  infoCuentaRegistrada:any = [];
  tokenCuentaRegistrada:string = "";

  catalogoBancos:any = [];
  catalogoMonedasApi:any = [];

  //manewjo de cuenta
  arrayAdicionales:any = [];
  public manejoCuentaTipo:string = "";
  public manejoCuentaReferencia:string = "";
  public manejoCuentaVigencia:string = "";

  formCuentaBank!: FormGroup;

  constructor(
    private bancos:BancosServService,
    private monedasServ:MonedasService,
    private cuentaBan:CuentbancService,
    private renderer:Renderer2,
    private validator:ValidatorServService,
    private relInterna:ComunicacionInternaService,
    private translate:TranslateService,
    private encryptor:ServEncryptService,
    private fb: FormBuilder,
    private cd: ChangeDetectorRef
  ) {
      this.cuentaBanc = new cuentasModelo('','','','','','','','','','','','',false,false,false,'');
      this.formCuentaBank = this.fb.group({
        banco: [this.cuentaBanc.banco_clave || null],
        moneda: [this.cuentaBanc.moneda_code || null],
      });
  }

  ngOnInit(): void {
    this.getCatalogoBancos();
    this.monedasCatalogoApi();
  }

  @Input() set cuenta_bank_id(value: string) {
    if (value) {
      this.tokenCuentaRegistrada = value;
      this.verCuentaInfo();
    }
  }

  getCatalogoBancos(){
    this.bancos.getApiListaBancos().subscribe(
      response => {
         if (response.status == 'success') {
          console.log(response);
          this.catalogoBancos = response.catalogo;
        }
      },
      error => {
        console.log(error);
      }
    )
  }

  monedasCatalogoApi(){
    this.monedasServ.getApiMonedasCatalogo().subscribe(
      response => {
        if (response.status == 'success') {
          console.log(response.monedas);
          this.catalogoMonedasApi = response.monedas;
        }
      },
      error => {
        console.log(error);
      }
    );
  }

  limpiaData(){
    this.infoCuentaRegistrada = [];
    this.arrayAdicionales = [];
    this.cuentaBanc.banco_nombre_comercial = "";
    this.cuentaBanc.banco_clave = "";
    this.cuentaBanc.contrato = "";
    this.cuentaBanc.cuenta = "";
    this.cuentaBanc.clabe_inter = "";
    this.cuentaBanc.vigencia = "";
    this.cuentaBanc.sucursal = "";
    this.cuentaBanc.titularCuenta = "";
    this.cuentaBanc.moneda_code = "";
    this.cuentaBanc.moneda_decimales = "";
    this.cuentaBanc.areaEgresos = false;
    this.cuentaBanc.areaIngresos = false;
    this.cuentaBanc.areaValHumano = false;
    this.cuentaBanc.opciones_adicionales = [];
  }

  verCuentaInfo(){
    this.limpiaData();
    this.cuentaBan.detalleCuentaBancaria(this.tokenCuentaRegistrada).subscribe(
      response => {
        if (response.status == 'success') {
          console.log(response.cuenta);
          this.infoCuentaRegistrada = response.cuenta;
          this.infoCuentaRegistrada.forEach((row:any) => {
            console.log(row.contrato);
            this.cuentaBanc.banco_nombre_comercial = row.banco_token;
            this.cuentaBanc.banco_clave = row.banco_clave;
            this.formCuentaBank.patchValue({banco: row.banco_clave});

            this.cuentaBanc.contrato = row.contrato;
            this.cuentaBanc.cuenta = row.cuenta;
            this.cuentaBanc.clabe_inter = row.clabe_inter;
            this.cuentaBanc.vigencia = row.vigencia;
            this.cuentaBanc.sucursal = row.sucursal;
            this.cuentaBanc.titularCuenta = row.titular;
            
            this.cuentaBanc.moneda_code = row.moneda_code;
            this.formCuentaBank.patchValue({moneda: row.moneda_code});

            const currency = this.catalogoMonedasApi.find((mon:any) => mon.code === row.moneda_code);
            row.moneda_name = currency.langEN;
            this.cuentaBanc.moneda_decimales = currency.decimales;

            this.cuentaBanc.cuenta_contable = row.cuenta_contable;

            this.cuentaBanc.areaEgresos = row.egresos;
            this.cuentaBanc.areaIngresos = row.ingresos;
            this.cuentaBanc.areaValHumano = row.v_humano;
            this.cuentaBanc.opciones_adicionales = row.opciones_adicionales;
          });
        }
      },
      error =>{
        console.log(error);
      }
    );
  }

  selectListaBanco(clave:any,account:any){
    console.log(clave);
    var editBancoCuenta = document.getElementById("editBancoCuenta");
    const bank = this.catalogoBancos.find((row:any) => row.clave === clave);
    this.cuentaBanc.banco_clave = bank.clave;
    this.cuentaBanc.banco_nombre_comercial = bank.nombre_comercial;
    this.cuentaBanc.banco_pais_origen = bank.pais_origen;
    const validacion = clave != '' && this.validator.filtroAlfaNumerico(clave) && typeof bank !== 'undefined' && this.cuentaBanc.banco_clave != account.banco_clave;
    validacion ? this.validator.correctoSelectBrowser(editBancoCuenta) : this.validator.errorSelectBrowser(editBancoCuenta);
  }

  validaNoContrato(event:any){
    const account = this.infoCuentaRegistrada.find((row:any) => row.token_cuenta === this.tokenCuentaRegistrada);
    this.cuentaBanc.contrato = event.value;
    const validacion = event.value != '' && this.validator.filtroNum(event.value) == true && typeof account !== 'undefined' && this.cuentaBanc.contrato != account.contrato;
    validacion ? this.validator.correctoInputRow(event) : this.validator.errorInputRow(event);
    console.log(this.cuentaBanc.contrato);
  }

  verContrato(){
    const account = this.infoCuentaRegistrada.find((row:any) => row.token_cuenta === this.tokenCuentaRegistrada);
    account.contrato_view = account.contrato_view ? false : true;
    var contrato:any = document.getElementById("contratoCuentaRegistrada");
    contrato.type = contrato.type === "password" ? "text" : "password";
  }

  validaNoCuenta(event:any){
    const account = this.infoCuentaRegistrada.find((row:any) => row.token_cuenta === this.tokenCuentaRegistrada);
    this.cuentaBanc.cuenta = event.value;
    const validacion = event.value != '' && this.validator.filtroCuenta(event.value) == true && typeof account !== 'undefined' && this.cuentaBanc.cuenta != account.cuenta;
    //console.log(this.encryptor.decryptBankAccount(this.cuentaBanc.cuenta));
    validacion ? this.validator.correctoInputRow(event) : this.validator.errorInputRow(event);
  }

  verCuenta(){
    const account = this.infoCuentaRegistrada.find((row:any) => row.token_cuenta === this.tokenCuentaRegistrada);
    account.cuenta_view = account.cuenta_view ? false : true;
    var contrato:any = document.getElementById("accountCuentaRegistrada");
    contrato.type = contrato.type === "password" ? "text" : "password";
  }

  validaClabeInter(event:any){
    var inputSucursal:any = document.getElementById("sucursalCuentaRegistrada");
    const account = this.infoCuentaRegistrada.find((row:any) => row.token_cuenta === this.tokenCuentaRegistrada);
    this.cuentaBanc.clabe_inter = event.value;
    const validacion = event.value != '' && this.validator.filtroCuenta(event.value) == true && typeof account !== 'undefined' && this.cuentaBanc.clabe_inter != account.clabe_inter;
    inputSucursal.value = validacion ? event.value.substring(3,6) : '';
    this.cuentaBanc.sucursal = validacion ? event.value.substring(3,6) : '';
    validacion ? this.validator.correctoInputRow(event) : this.validator.errorInputRow(event);
  }

  verClabeInter(){
    const account = this.infoCuentaRegistrada.find((row:any) => row.token_cuenta === this.tokenCuentaRegistrada);
    account.clabe_inter_view = account.clabe_inter_view ? false : true;
    var interbank:any = document.getElementById("clabeInterCuentaRegistrada");
    interbank.type = interbank.type === "password" ? "text" : "password";
  }

  validaTitular(event:any){
    const account = this.infoCuentaRegistrada.find((row:any) => row.token_cuenta === this.tokenCuentaRegistrada);
    this.cuentaBanc.titularCuenta = event.value;
    const validacion = event.value != '' && this.validator.filtroAlfaNumerico(event.value) && typeof account !== 'undefined' && this.cuentaBanc.titularCuenta != account.titular;
    validacion ? this.validator.correctoInputRow(event) : this.validator.errorInputRow(event);
  }

  keyupValidateMonedaApi(code:any){
    var editMonedaCuenta = document.getElementById("editMonedaCuenta");
    console.log(code);
    const account = this.infoCuentaRegistrada.find((row:any) => row.token_cuenta === this.tokenCuentaRegistrada);
    const mnd = this.catalogoMonedasApi.find((row: any) => row.code === code);
    this.cuentaBanc.moneda_code = mnd.code;
    this.cuentaBanc.moneda_decimales = mnd.decimales;
    const validacion = code != '' && this.validator.filtroAlfaNumerico(code) == true && typeof mnd !== 'undefined' && typeof account !== 'undefined' && this.cuentaBanc.moneda_code != account.moneda_code;
    validacion ? this.validator.correctoSelectBrowser(editMonedaCuenta) : this.validator.errorSelectBrowser(editMonedaCuenta);
  }

  validaCuentaContable(event:any){
    const account = this.infoCuentaRegistrada.find((row:any) => row.token_cuenta === this.tokenCuentaRegistrada);
    this.cuentaBanc.cuenta_contable = event.value;
    const validacion = event.value != "" && this.validator.filtroAlfaNumerico(event.value) && event.value.length > 4 && typeof account !== 'undefined' && this.cuentaBanc.cuenta_contable != account.cuenta_contable;
    validacion ? this.validator.correctoInputRow(event) : this.validator.errorInputRow(event);
  }

  validaAreaEgresos(event:any){
    this.cuentaBanc.areaEgresos = event.checked;
  }

  validaAreaIngresos(event:any){
    this.cuentaBanc.areaIngresos = event.checked;
  }

  validaAreaVHumano(event:any){
    this.cuentaBanc.areaValHumano = event.checked;
  }

  selectManejoCuenta(event:any){
    const validacion = event.value != "" && this.validator.filtroAlfaNumerico(event.value);
    this.manejoCuentaTipo = validacion ? event.value : '';
    validacion ? this.validator.correctoSelectBrowser(event) : this.validator.errorSelectBrowser(event);
  }

  referenciaManejoCuenta(event:any){
    const validacion = event.value != "" && this.validator.filtroCuenta(event.value) == true;
    this.manejoCuentaReferencia = validacion ? event.value : '';
    validacion ? this.validator.correctoInputRow(event) : this.validator.errorInputRow(event);
  }

  vigenciaManejoCuenta(event:any){
    const validacion = event.value != '' && this.validator.filtroFechaMesAño(event.value) == true;
    this.manejoCuentaVigencia = validacion ? event.value : '';
    validacion ? this.validator.correctoInputRow(event) : this.validator.errorInputRow(event);
  }

  get validaNoReferencia():boolean{
    const validacionManejoCuenta = this.manejoCuentaTipo != "" && this.validator.filtroAlfaNumerico(this.manejoCuentaTipo) == true;
    const validacionreferencia = this.manejoCuentaReferencia != "" && this.validator.filtroCuenta(this.manejoCuentaReferencia) == true;
    return validacionManejoCuenta && validacionreferencia;
  }

  addManejoCuenta(){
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
        var num_lista = this.arrayAdicionales.length+1;
        const validacionVigencia = this.manejoCuentaVigencia != "" && this.validator.filtroFechaMesAño(this.manejoCuentaVigencia) == true;
        this.arrayAdicionales.push({"num_lista":num_lista,"clave":this.manejoCuentaTipo,"valor":this.manejoCuentaReferencia,"vigencia":(validacionVigencia ? this.manejoCuentaVigencia : '---')});
        this.cuentaBanc.opciones_adicionales = this.arrayAdicionales;
        this.manejoCuentaTipo = "";this.manejoCuentaReferencia = "";this.manejoCuentaVigencia = "";
        this.validator.limpiaSelect(document.getElementById("selectManejo"));
        this.validator.limpiaInputRow(document.getElementById("txtReferenciaManejo"));
        this.validator.limpiaInputRow(document.getElementById("txtVigenciaManejo"));
      }
    });
  }

  deleteManejoCuentaNuevo(num_lista:any){
    Swal.fire({
      title: this.translate.instant("swal_attenc"),
      text: this.translate.instant("swal_delete"),
      icon: 'warning',
      confirmButtonColor: '#388E3C',
      confirmButtonText: this.translate.instant("swal_yes_delete"),
      showCancelButton: true,
      cancelButtonColor: '#D32F2F',
        cancelButtonText: this.translate.instant("swal_cancel"),
    }).then((result) => {
      if (result.isConfirmed) {
        let index = this.arrayAdicionales.findIndex((row:any) => row.num_lista === num_lista);
        this.arrayAdicionales.splice(index,1);
        Swal.fire(
          'Eliminado!',
          'Este registro se ha eliminado correctamente',
          'success'
        )
      }
    });
  }

  deleteManejoCuentaRegistrado(token_medio_operacion:any){
    Swal.fire({
      title: this.translate.instant("swal_attenc"),
      text: this.translate.instant("swal_delete"),
      icon: 'warning',
      confirmButtonColor: '#388E3C',
      confirmButtonText: this.translate.instant("swal_yes_delete"),
      showCancelButton: true,
      cancelButtonColor: '#D32F2F',
        cancelButtonText: this.translate.instant("swal_cancel"),
    }).then((result) => {
      if (result.isConfirmed) {
        let option = this.cuentaBanc.opciones_adicionales.find((row:any) => row.token_medio_operacion === token_medio_operacion);
        option.proceso_eliminacion = option.proceso_eliminacion ? false : true;
      }
    });
  }

  get validaActualizacionCuenta():boolean{
    if (this.infoCuentaRegistrada.length > 0) {
      const account = this.infoCuentaRegistrada.find((row:any) => row.token_cuenta === this.tokenCuentaRegistrada);
    
      const bank = this.catalogoBancos.find((row:any) => row.token_bancos === this.cuentaBanc.banco_nombre_comercial);
      const validacion_banco = this.cuentaBanc.banco_nombre_comercial != "" && this.cuentaBanc.banco_clave != "" && typeof bank !== 'undefined' && typeof account !== 'undefined' && this.cuentaBanc.banco_nombre_comercial != account.banco_token;
  
      const validacion_contrato = this.cuentaBanc.contrato != '' && typeof account !== 'undefined' && this.cuentaBanc.contrato != account.contrato;
      const validacion_cuenta = this.cuentaBanc.cuenta != '' && typeof account !== 'undefined' && this.cuentaBanc.cuenta != account.cuenta;
      const validacion_clabe_inter = this.cuentaBanc.clabe_inter != '' && typeof account !== 'undefined' && this.cuentaBanc.clabe_inter != account.clabe_inter;
      const validacion_sucursal = this.cuentaBanc.sucursal != '' && typeof account !== 'undefined' && this.cuentaBanc.sucursal != account.sucursal;
      const validacion_titularCuenta = this.cuentaBanc.titularCuenta != '' && typeof account !== 'undefined' && this.cuentaBanc.titularCuenta != account.titular;
  
      const currency = this.catalogoMonedasApi.find((row:any) => row.code === this.cuentaBanc.moneda_code);
      const validacion_moneda_code = this.cuentaBanc.moneda_code != "" && this.cuentaBanc.moneda_decimales != "" && typeof currency !== 'undefined' && typeof account !== 'undefined' && this.cuentaBanc.moneda_code != account.moneda_code;
      
      const validacion_cuenta_contable = this.cuentaBanc.cuenta_contable != "" && this.validator.filtroAlfaNumerico(this.cuentaBanc.cuenta_contable) && this.cuentaBanc.cuenta_contable.length > 4 && typeof account !== 'undefined' && this.cuentaBanc.cuenta_contable != account.cuenta_contable;

      const validaAreaEgresos = this.cuentaBanc.areaEgresos != account.egresos;
      const validaAreaIngresos = this.cuentaBanc.areaIngresos != account.ingresos;
      const validaAreaVHumano = this.cuentaBanc.areaValHumano != account.v_humano;
  
      const validacion_adicionales_new = this.arrayAdicionales.length > 0;
      let option = this.cuentaBanc.opciones_adicionales.filter((row:any) => row.proceso_eliminacion === true);
      const validacion_adicionales_old = option.length > 0;
  
      return validacion_banco || 
        validacion_contrato || 
        validacion_cuenta || 
        validacion_clabe_inter || 
        validacion_sucursal || 
        validacion_titularCuenta || 
        validacion_moneda_code || 
        validacion_cuenta_contable ||
        validaAreaEgresos || 
        validaAreaIngresos || 
        validaAreaVHumano || 
        validacion_adicionales_new || 
        validacion_adicionales_old;
    } else {
      return false;
    }
  }

  actualizaCuentaBan(token_cuenta:any){
    let eliminacion_proceso = this.cuentaBanc.opciones_adicionales.filter((row:any) => row.proceso_eliminacion === true);
    Swal.fire({
      title: this.translate.instant("swal_attenc"),
      text: this.translate.instant("swal_update"),
      icon: 'warning',
      confirmButtonColor: '#388E3C',
      confirmButtonText: this.translate.instant("swal_yes_update"),
      showCancelButton: true,
      cancelButtonColor: '#D32F2F',
        cancelButtonText: this.translate.instant("swal_cancel"),
    }).then((result) => {
      if (result.isConfirmed) {
        //let cuenta_cipher_contrado:string = btoa(this.cuentaBanc.contrato);
        //let cuenta_cipher_cuenta:string = btoa(this.cuentaBanc.cuenta);
        //let cuenta_cipher_clabe_inter:string = btoa(this.cuentaBanc.clabe_inter);
        //let cuenta_cipher_sucursal:string = btoa(this.cuentaBanc.sucursal);
        //let cuenta_cipher_titularCuenta:string = btoa(this.cuentaBanc.titularCuenta);
        //console.log(cuenta_cipher_contrado);
        this.cuentaBan.updateCuentBanc(token_cuenta,
          this.cuentaBanc.banco_nombre_comercial,
          this.cuentaBanc.contrato,//cuenta_cipher_contrado,
          this.cuentaBanc.cuenta,//cuenta_cipher_cuenta,
          this.cuentaBanc.clabe_inter,//cuenta_cipher_clabe_inter,
          this.cuentaBanc.sucursal,//cuenta_cipher_sucursal,
          this.cuentaBanc.titularCuenta,//cuenta_cipher_titularCuenta,
          this.cuentaBanc.moneda_code,
          this.cuentaBanc.cuenta_contable,
          this.cuentaBanc.areaEgresos,
          this.cuentaBanc.areaIngresos,
          this.cuentaBanc.areaValHumano,
          eliminacion_proceso,
          this.arrayAdicionales).subscribe(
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
              //$('#'+ventana).modal('hide');
              //$('.modal-backdrop').remove();
              this.verCuentaInfo();
              //this.listaCuentasBancariaTRUE();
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
          error=> {
            console.log(error);
          }
        );
      }
    });
  }
}
