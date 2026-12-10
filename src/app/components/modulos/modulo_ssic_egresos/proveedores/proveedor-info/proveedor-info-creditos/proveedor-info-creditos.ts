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
export class ProveedorInfoCreditos implements OnInit{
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
  cred_comienza_pago: any = [
    {clave: 'Cada inicio de mes', valor: 'cada.inicio.mes'},
    {clave: 'Se emite/envía orden de pago', valor: 'sistem.emite.orden.pago'},
    {clave: 'Se recibe factura del proveedor', valor: 'serecibe.facturadel.proveedor'},
    {clave: 'El producto salga de las bodegas del proveedor', valor: 'producto.sale.bodegas.proveedor'},
    {clave: 'El producto es recibido en nuestras bodegas', valor: 'producto.recibido.nuestras.bodegas'}
  ];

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

  ngOnInit(): void {
    if (this.provInfo.tieneCreditoAsignado_edit && this.catalogo_monedas_api.length === 0) this.listarMonedas();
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
          //console.log(response.monedas);
          this.catalogo_monedas_api = response.monedas;
        }
      },
      error => {
        //console.log(error);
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
    var creditoMonedaProv = document.getElementById("creditoMonedaProv");
    const mnd = this.catalogo_monedas_api.find((row: any) => row._filtro_busqueda === opcion._filtro_busqueda);
    provInfo.moneda_code = typeof mnd !== 'undefined' ? mnd.code : '';
    provInfo.moneda_decimales = typeof mnd !== 'undefined' ? mnd.decimales : '';
    typeof mnd !== 'undefined' ? this.validator.correctoSelectBrowser(creditoMonedaProv) : this.validator.errorSelectBrowser(creditoMonedaProv);
  }

  credLimiteCredito(event: any,provInfo:any) {
    provInfo.creditos_limite_edit = event.value;
    const validacion = event.value != "" && this.validator.filtroNum(event.value) == true && provInfo.creditos_limite_edit != provInfo.creditos_limite;
    validacion ? this.validator.correctoInputRow(event) : this.validator.errorInputRow(event);
  }

  credDiasPagoCredito(event: any,provInfo:any) {
    provInfo.creditos_dias_edit = event.value;
    const validacion = event.value != '' && this.validator.filtroNum(event.value) == true && provInfo.creditos_dias_edit != provInfo.creditos_dias;
    validacion ? this.validator.correctoInputRow(event) : this.validator.errorInputRow(event);
  }

  credComienzaPagoProv(valor: any,provInfo:any) {
    var creditoComiCompDeDiasDeCredProv = document.getElementById("creditoComiCompDeDiasDeCredProv");
    const c_cobro = this.cred_comienza_pago.find((row: any) => row.valor === valor);
    const valida_c_cob = valor != "" && typeof c_cobro !== 'undefined' && this.validator.filtroAlfaNumerico(c_cobro?.clave);
    provInfo.creditos_comienza_edit = valida_c_cob ? valor : '';
    const validacion = valida_c_cob && provInfo.creditos_comienza_edit != provInfo.creditos_comienza;
    validacion ? this.validator.correctoSelectBrowser(creditoComiCompDeDiasDeCredProv) : this.validator.errorSelectBrowser(creditoComiCompDeDiasDeCredProv);
  }

  creditosValidate(provInfo: any): Boolean {
    if (!provInfo.creditos_acepta_edit) {
      const oKMoneda = provInfo.creditos_moneda_code_edit != "" && this.validator.filtroAlfaNumerico(provInfo.creditos_moneda_code_edit);
      const oKMonDec = provInfo.creditos_moneda_decimales_edit != 0 && this.validator.filtroAlfaNumerico(provInfo.creditos_moneda_decimales_edit);
      const oKLimite = provInfo.creditos_limite_edit != "" && this.validator.filtroNum(provInfo.creditos_limite_edit);
      const oKDiasCo = provInfo.creditos_dias_edit != 0 && this.validator.filtroNum(provInfo.creditos_dias_edit);
      const oKComien = provInfo.creditos_comienza_edit != "" && this.validator.strFilEmp(provInfo.creditos_comienza_edit);
      return oKMoneda && oKMonDec && oKLimite && oKDiasCo && oKComien;
    } else {
      const oKDifMoneda = provInfo.creditos_moneda_code_edit != "" && this.validator.filtroAlfaNumerico(provInfo.creditos_moneda_code_edit) && provInfo.creditos_moneda_code_edit != provInfo.creditos_moneda_code;
      const oKDifLimite = provInfo.creditos_limite_edit != "" && this.validator.filtroNum(provInfo.creditos_limite_edit) && provInfo.creditos_limite_edit != provInfo.creditos_limite;
      const oKDifDiasCo = provInfo.creditos_dias_edit != 0 && this.validator.filtroNum(provInfo.creditos_dias_edit) && provInfo.creditos_dias_edit != provInfo.creditos_dias;
      const oKDifComien = provInfo.creditos_comienza_edit != "" && this.validator.strFilEmp(provInfo.creditos_comienza_edit) && provInfo.creditos_comienza_edit != provInfo.creditos_comienza;
      return oKDifMoneda || oKDifLimite || oKDifDiasCo || oKDifComien;
    }
  }

  actualizaCreditosProv(provInfo: any) {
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
          provInfo.creditos_token_creditos,
          provInfo.creditos_moneda_code_edit,
          provInfo.creditos_moneda_decimales_edit,
          provInfo.creditos_limite_edit,
          provInfo.creditos_dias_edit,
          provInfo.creditos_comienza_edit,
        ).subscribe(
          response => {
            //console.log(response.message);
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

  eliminaCreditosProv(token_proveedor:string, creditos_token_creditos:string) {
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
        this.proveedorServ.eliminaCreditosProv(token_proveedor, creditos_token_creditos).subscribe(
          response => {
            //console.log(response.message);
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
