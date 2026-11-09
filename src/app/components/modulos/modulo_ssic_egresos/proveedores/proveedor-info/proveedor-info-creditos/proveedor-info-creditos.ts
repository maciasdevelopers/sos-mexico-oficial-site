import { ChangeDetectorRef, Component, input, OnInit, output } from '@angular/core';
import { FormBuilder, FormGroup } from '@angular/forms';
import { ValidatorServService } from '../../../../../../servicios/validator-serv.service';
import { MonedasService } from '../../../../../../servicios/monedas.service';
import { ProveedoresService } from '../../../../../../servicios/proveedores.service';
import { TranslateService } from '@ngx-translate/core';
import Swal from 'sweetalert2';

@Component({
  selector: 'egresos_proveedor_info_creditos',
  standalone: false,
  templateUrl: './proveedor-info-creditos.html',
  styleUrls: [
    '../../../../../../styles/input_group.css',
    '../../../../../../styles/buttons.css',
    '../../../../../../styles/modals.css',
    '../../../../../../styles/proveedores.css',
    '../../../../../../styles/collapsible.css',
    '../../../../../../styles/row.css',
    '../../../../../../styles/cards.css',
    '../../../../../../styles/encabezados.css',
    '../../../../../../styles/div_busqueda.css',
    '../../../../../../styles/radioButtons.css',
    '../../../../../../styles/paginador.css',
    '../../../../../../styles/tabs.css',
    '../../../../../../styles/loading.css',
    '../../../../../../styles/listas_ps.css',
    '../../../../../../styles/landing.css',
    '../../../../../../styles/colores.css',
    '../../../../../../styles/navegador.css',
    '../../../../../../styles/switches.css',
    '../../../../../../styles/ubicaciones.css',
    '../../../../../../styles/field_header.css',
    '../../../egresos.css',
    './proveedor-info-creditos.css'
  ]
})
export class ProveedorInfoCreditos {
  provInfoSig = input<any>();
  get provInfo(): any {
    return this.provInfoSig();
  }

  formInsideDataSig = input.required<FormGroup>();
  get formInsideData(): any {
    return this.formInsideDataSig();
  }

  creditoProvActualizado = output<void>();

  catalogo_monedas_api: any = [];

  public decideaceptcredito: boolean = false;
  public bool_valida_creditos: boolean = false;

  constructor(
    private validator: ValidatorServService,
    private monedasServ: MonedasService,
    private proveedorServ: ProveedoresService,
    private translate: TranslateService,
    private fb: FormBuilder,
    private cd: ChangeDetectorRef
  ) {
  }

  aceptaCreditoProv(event: any,provInfo:any){
    event.checked == true ? $("#decidecredito").removeClass("noneView") : $("#decidecredito").addClass("noneView");
    provInfo.tieneCreditoAsignado_edit = event.checked == true ? true : false;
    if (provInfo.tieneCreditoAsignado_edit && this.catalogo_monedas_api.length === 0) this.listarMonedas();
  }

  listarMonedas() {
    this.monedasServ.getApiMonedasCatalogo().subscribe(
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

  keypressLimiteCredito(event: any) {
    var clave = String.fromCharCode(!event.charCode ? event.which : event.charCode);
    if (!(/^[0-9$.,]+$/.test(clave))) {
      this.validator.deten(event);
    }
  }

  keypressDiasPagoCredito(event: any) {
    var clave = String.fromCharCode(!event.charCode ? event.which : event.charCode);
    if (!(/^[0-9$.,]+$/.test(clave))) {
      this.validator.deten(event);
    }
  }

  credMonedaChange(opcion: any,provInfo:any) {
    var creditoMonedaClient = document.getElementById("creditoMonedaClient");
    const mnd = this.catalogo_monedas_api.find((row: any) => row._filtro_busqueda === opcion._filtro_busqueda);
    provInfo.moneda_code = typeof mnd !== 'undefined' ? mnd.code : '';
    provInfo.moneda_decimales = typeof mnd !== 'undefined' ? mnd.decimales : '';
    typeof mnd !== 'undefined' ? this.validator.correctoSelectBrowser(creditoMonedaClient) : this.validator.errorSelectBrowser(creditoMonedaClient);

    //const validacion = event.value != "" && this.validator.filtroAlfaNumerico(event.value) && typeof money !== 'undefined' && cred.moneda_code != cred.moneda_code_resp;
    //console.log(cred.moneda_code);
    //validacion ? this.validator.correctoInputRow(event) : this.validator.errorInputRow(event);
  }

  credLimiteCredito(event: any,provInfo:any) {
    provInfo.limite = event.value;
    const validacion = event.value != "" && this.validator.filtroNum(event.value) == true && provInfo.limite != provInfo.limite_resp;
    validacion ? this.validator.correctoInputRow(event) : this.validator.errorInputRow(event);
  }

  credDiasPagoCredito(event: any,provInfo:any) {
    provInfo.dias = event.value;
    const validacion = event.value != '' && this.validator.filtroNum(event.value) == true && provInfo.dias != provInfo.dias_resp;
    validacion ? this.validator.correctoInputRow(event) : this.validator.errorInputRow(event);
  }

  credComienzaPagoProv(event: any,provInfo:any) {
    provInfo.comienza = event.value;
    const validacion = event.value != '' && this.validator.strFilEmp(event.value) == true && provInfo.comienza != provInfo.comienza_resp;
    validacion ? this.validator.correctoSelectBrowser(event) : this.validator.errorSelectBrowser(event);
  }

  creditosValidate(provInfo: any): Boolean {
    const money = this.catalogo_monedas_api.find((row: any) => row.code === provInfo.moneda_code);
    const validacion_moneda_code = provInfo.moneda_code != "" && this.validator.filtroAlfaNumerico(provInfo.moneda_code) == true && typeof money !== 'undefined' && provInfo.moneda_code != provInfo.moneda_code_resp;
    const validacion_limite = provInfo.limite != "" && this.validator.filtroNum(provInfo.limite) == true && provInfo.limite != provInfo.limite_resp;
    const validacion_dias = provInfo.dias != '' && this.validator.filtroNum(provInfo.dias) == true && provInfo.dias != provInfo.dias_resp;
    const validacion_comienza = provInfo.comienza != '' && this.validator.strFilEmp(provInfo.comienza) == true && provInfo.comienza != provInfo.comienza_resp;
    return validacion_moneda_code || validacion_limite || validacion_dias || validacion_comienza;
  }

  seccionCreditosProv(provInfo: any) {
    //return;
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
        this.proveedorServ.actualizaCreditosProv(
          provInfo.token_proveedor,
          provInfo.token_creditos,
          provInfo.acepta,
          provInfo.moneda_code,
          provInfo.moneda_decimales,
          provInfo.limite,
          provInfo.dias,
          provInfo.comienza,
        ).subscribe(
          response => {
            console.log(response.message);
            let translate_response = this.translate.instant(response.message);
            if (response.status == "success") {
              setTimeout(function () {
                Swal.fire({
                  position: "center",
                  icon: "success",
                  title: translate_response,
                  showConfirmButton: false,
                  timer: 3000
                })
              }, 1000);
              this.creditoProvActualizado.emit();
            }
            if (response.status == "error") {
              Swal.fire({
                position: "top-end",
                icon: "warning",
                title: translate_response,
                showConfirmButton: false,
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

  elimninaCreditosProv(token_cat_proveedores: any, creditos_token_creditos: any) {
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
        this.proveedorServ.eliminaCreditosProv(token_cat_proveedores, creditos_token_creditos).subscribe(
          response => {
            console.log(response.message);
            let translate_response = this.translate.instant(response.message);
            if (response.status == "success") {
              setTimeout(function () {
                Swal.fire({
                  position: "center",
                  icon: "success",
                  title: translate_response,
                  showConfirmButton: false,
                  timer: 3000
                })
              }, 1000);
              this.creditoProvActualizado.emit();
            }
            if (response.status == "error") {
              Swal.fire({
                position: "top-end",
                icon: "warning",
                title: translate_response,
                showConfirmButton: false,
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
