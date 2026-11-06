import { ChangeDetectorRef, Component, input, OnInit, output } from '@angular/core';
import Swal from 'sweetalert2';
import { MonedasService } from '../../../../../../../servicios/monedas.service';
import { TranslateService } from '@ngx-translate/core';
import { ClientesService } from '../../../../../../../servicios/ssic/clientes.service';
import { ValidatorServService } from '../../../../../../../servicios/validator-serv.service';
import { MessageService } from 'primeng/api';
import { FormGroup } from '@angular/forms';

@Component({
  selector: 'ingresos_cliente_info_creditos',
  standalone: false,
  templateUrl: './cliente-info-creditos.html',
  styleUrl: './cliente-info-creditos.css'
})
export class ClienteInfoCreditos implements OnInit{
  clientInfoSig = input<any>();
  get clientInfo(): any {
    return this.clientInfoSig();
  }

  formInsideDataSig = input.required<FormGroup>();
  get formInsideData(): any {
    return this.formInsideDataSig();
  }

  catalogo_monedas_api:any = [];
  cred_comienza_cobro: any = [
    { clave: 'Cada inicio de mes', valor: 'cada.inicio.mes' },
    { clave: 'Se emite/envía orden de cobro', valor: 'sistem.emite.orden.cobro' },
    { clave: 'Se emite factura al cliente', valor: 'seemite.facturaal.cliente' },
    { clave: 'El producto salga de nuestras bodegas', valor: 'producto.sale.nuestras.bodegas' },
    { clave: 'El producto es entregado en las bodegas del cliente', valor: 'producto.entregado.bodegas.cliente' },
  ];

  constructor(
    //private renderer: Renderer2,
    private translate:TranslateService,
    private _clientServ: ClientesService,
    private validator: ValidatorServService,
    private _monedasServ: MonedasService,
    private cd: ChangeDetectorRef,
    private messageService: MessageService
  ) {
  }

  ngOnInit(): void {
    if (this.clientInfo.tieneCreditoAsignado_edit && this.catalogo_monedas_api.length === 0) this.listarMonedas();
  }

  aceptaCreditoClient(event:any,clientInfo:any){
    event.checked == true ? $("#decidecredito").removeClass("noneView") : $("#decidecredito").addClass("noneView");
    clientInfo.tieneCreditoAsignado_edit = event.checked == true ? true : false;
    //clientInfo.creditos_acepta_edit = event.checked == true ? true : false;
    if (clientInfo.tieneCreditoAsignado_edit && this.catalogo_monedas_api.length === 0) this.listarMonedas();
  }

  listarMonedas(){
    this._monedasServ.getApiMonedasCatalogo().subscribe(
      response => {
        if (response.status == 'success') {
          console.log(response.monedas);
          this.catalogo_monedas_api = response.monedas;
        }
      },
      error => {
        console.log(error);
      }
    );
  }

  keypressLimiteCredito(event:any){
    var clave = String.fromCharCode(!event.charCode ? event.which :event.charCode);
    if (!(/^[0-9$.,]+$/.test(clave))) {
      this.validator.deten(event);
    }
  }

  keypressDiasPagoCredito(event:any){
    var clave = String.fromCharCode(!event.charCode ? event.which :event.charCode);
    if (!(/^[0-9$.,]+$/.test(clave))) {
      this.validator.deten(event);
    }
  }

  credMonedaChange(opcion:any,clientInfo:any){
    var creditoMonedaClient = document.getElementById("creditoMonedaClient");
    const mnd = this.catalogo_monedas_api.find((row: any) => row._filtro_busqueda === opcion._filtro_busqueda);
    clientInfo.creditos_moneda_code_edit = typeof mnd !== 'undefined' ? mnd.code : '';
    clientInfo.creditos_moneda_decimales_edit = typeof mnd !== 'undefined' ? mnd.decimales : '';
    typeof mnd !== 'undefined' ? this.validator.correctoSelectBrowser(creditoMonedaClient) : this.validator.errorSelectBrowser(creditoMonedaClient);
  }

  credLimiteCredito(event:any,clientInfo:any){
    clientInfo.creditos_limite_edit = event.value;
    const validacion = event.value != "" && this.validator.filtroNum(event.value) && clientInfo.creditos_limite_edit != clientInfo.creditos_limite;
    validacion ? this.validator.correctoInputRow(event) : this.validator.errorInputRow(event);
  }

  credDiasPagoCredito(event:any,clientInfo:any){
    clientInfo.creditos_dias_edit = event.value;
    const validacion = event.value != '' && this.validator.filtroNum(event.value) && clientInfo.creditos_dias_edit != clientInfo.creditos_dias;
    validacion ? this.validator.correctoInputRow(event) : this.validator.errorInputRow(event);
  }

  credComienzaPagoClient(valor: any,clientInfo:any){
    var creditoComiCompDeDiasDeCredClient = document.getElementById("creditoComiCompDeDiasDeCredClient");
    const c_cobro = this.cred_comienza_cobro.find((row: any) => row.valor === valor);
    const valida_c_cob = valor != "" && typeof c_cobro !== 'undefined' && this.validator.filtroAlfaNumerico(c_cobro?.clave);
    clientInfo.creditos_comienza_edit = valida_c_cob ? valor : '';

    const validacion = valida_c_cob && clientInfo.creditos_comienza_edit != clientInfo.creditos_comienza;
    validacion ? this.validator.correctoSelectBrowser(creditoComiCompDeDiasDeCredClient) : this.validator.errorSelectBrowser(creditoComiCompDeDiasDeCredClient);
  }

  creditosValidate(clientInfo:any){
    if (!clientInfo.creditos_acepta_edit) {
      const oKMoneda = clientInfo.creditos_moneda_code_edit != "" && this.validator.filtroAlfaNumerico(clientInfo.creditos_moneda_code_edit);
      const oKMonDec = clientInfo.creditos_moneda_decimales_edit != 0 && this.validator.filtroAlfaNumerico(clientInfo.creditos_moneda_decimales_edit);
      const oKLimite = clientInfo.creditos_limite_edit != "" && this.validator.filtroNum(clientInfo.creditos_limite_edit);
      const oKDiasCo = clientInfo.creditos_dias_edit != 0 && this.validator.filtroNum(clientInfo.creditos_dias_edit);
      const oKComien = clientInfo.creditos_comienza_edit != "" && this.validator.strFilEmp(clientInfo.creditos_comienza_edit);
      return oKMoneda && oKMonDec && oKLimite && oKDiasCo && oKComien;
    } else {
      const oKDifMoneda = clientInfo.creditos_moneda_code_edit != "" && this.validator.filtroAlfaNumerico(clientInfo.creditos_moneda_code_edit) && clientInfo.creditos_moneda_code_edit != clientInfo.creditos_moneda_code;
      const oKDifLimite = clientInfo.creditos_limite_edit != "" && this.validator.filtroNum(clientInfo.creditos_limite_edit) && clientInfo.creditos_limite_edit != clientInfo.creditos_limite;
      const oKDifDiasCo = clientInfo.creditos_dias_edit != 0 && this.validator.filtroNum(clientInfo.creditos_dias_edit) && clientInfo.creditos_dias_edit != clientInfo.creditos_dias;
      const oKDifComien = clientInfo.creditos_comienza_edit != "" && this.validator.strFilEmp(clientInfo.creditos_comienza_edit) && clientInfo.creditos_comienza_edit != clientInfo.creditos_comienza;
      return oKDifMoneda || oKDifLimite || oKDifDiasCo || oKDifComien;
    }
  }

  seccionCreditosCliente(clientInfo:any){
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
        console.log(clientInfo.creditos_dias_edit);
        this._clientServ.actualizaCreditosCliente(
          clientInfo.token_cliente,
          clientInfo.creditos_token_creditos,
          clientInfo.creditos_moneda_code_edit,
          clientInfo.creditos_moneda_decimales_edit,
          clientInfo.creditos_limite_edit,
          clientInfo.creditos_dias_edit,
          clientInfo.creditos_comienza_edit,
        ).subscribe(
          response => {
            console.log(response.message);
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
              //this.listaGeneralClientes();
              //this.listaMXClientes();
              //this.listaEXTClientes();
              //this.extraerClienteData();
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

        /*if (clientInfo.creditos_acepta_edit) {
        } else {
          this._clientServ.registraCreditosCliente(
            token_cliente,
            this.decideaceptcredito,
            index["creditos_moneda_code_edit"],
            index["creditos_moneda_decimales_edit"],
            index["creditos_limite_edit"],
            index["creditos_dias_edit"],
            index["creditos_comienza_edit"],
          ).subscribe(
            response => {
              console.log(response.message);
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
                //this.listaGeneralClientes();
                //this.listaMXClientes();
                //this.listaEXTClientes();
                this.bool_valida_creditos = false;
                //this.extraerClienteData();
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
        }*/
      }
    })
  }

  elimninaCreditosCliente(token_cliente:string,creditos_token_creditos:any){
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
        this._clientServ.eliminaCreditosCliente(token_cliente,creditos_token_creditos).subscribe(
          response => {
            console.log(response.message);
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
              //this.listaGeneralClientes();
              //this.listaMXClientes();
              //this.listaEXTClientes();
              //this.extraerClienteData();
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
        );
      }
    })
  }
}
