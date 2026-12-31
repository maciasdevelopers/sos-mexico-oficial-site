import { Component, Input, OnInit } from '@angular/core';
import { TranslateService } from '@ngx-translate/core';
import { ServiciosMostradorVentasService } from '../../../../../../../servicios/modulo_ssic_inventarios/inventarios_servicios/servicios-mostrador-ventas-service';
import { ClasificacionService } from '../../../../../../../servicios/modulo_ssic_inventarios/clasificacion.service';
import { ValidatorServService } from '../../../../../../../servicios/shared/forms/validator-serv.service';
import { UniMedServService } from '../../../../../../../servicios/shared/catalogos/uni-med-serv.service';
import { MonedasService } from '../../../../../../../servicios/shared/catalogos/monedas.service';
import { ComunicacionInternaService } from '../../../../../../../servicios/shared/communications/comunicacion-interna.service';
import { ProveedoresService } from '../../../../../../../servicios/modulo_ssic_egresos/proveedores.service';
import { FormBuilder, FormGroup } from '@angular/forms';
import { servicioVentasAngularModelo } from '../../../../../../../modelos/servicios/servicioVentasAngularModelo';
import Swal from 'sweetalert2';

@Component({
  selector: 'inventarios_serv_ventas_mostrador_desglose',
  standalone: false,
  templateUrl: './invent-serv-info-mostrador-vent.html',
  styleUrl: './invent-serv-info-mostrador-vent.css'
})
export class InventServInfoMostradorVent implements OnInit{
  public tokenServicioInfo:string = "";

  public servicioModelo: servicioVentasAngularModelo;
  public modelServ: servicioVentasAngularModelo;
  public modelServBack: servicioVentasAngularModelo;
  infoForm: FormGroup;
  datosDetalleServMostrador:any = [];
  catalogoUnidadesMedINVENT:any = [];
  catProvLista:any = [];
  catProvNewClaves:any = [];
  catalogoMonedasApi:any = [];
  public data_moneda:string = "";
  public data_moneda_back:string = "";

  constructor(
    private translate:TranslateService,
    private _servicioServ:ServiciosMostradorVentasService,
    private _clasifServ: ClasificacionService,
    private validator:ValidatorServService,
    private uni_med:UniMedServService,
    private _monedasServ: MonedasService,
    private relInterna:ComunicacionInternaService,
    private _provServ: ProveedoresService,
    private fb: FormBuilder) {
    this.servicioModelo = new servicioVentasAngularModelo({
      clasificacion: 'L1IzLzhPMTFRSmhMeDMvY1E3ZnhkZz09OjoxMjM0NTY3ODEyMzQ1Njc4',
      unidad_medida_clave: 'ZG5IOHVYOU13QjlqaW1McmwvZ0E5Zz09OjoxMjM0NTY3ODEyMzQ1Njc4'
    });
    this.modelServ = new servicioVentasAngularModelo({
      clasificacion: 'L1IzLzhPMTFRSmhMeDMvY1E3ZnhkZz09OjoxMjM0NTY3ODEyMzQ1Njc4'
    });
    this.modelServBack = new servicioVentasAngularModelo({
      clasificacion: 'L1IzLzhPMTFRSmhMeDMvY1E3ZnhkZz09OjoxMjM0NTY3ODEyMzQ1Njc4'
    });

    this.infoForm = this.fb.group({
      serv_medida_unidad: [this.servicioModelo.unidad_medida_clave || null],
    });
  }

  ngOnInit(): void {
    this.monedasCatalogoApi();
    this.unidadMedidaCatalogoGeneral();
  }

  monedasCatalogoApi(){
    this._monedasServ.getApiMonedasCatalogo().subscribe(
      response => {
        if (response.status == 'success') {
          this.catalogoMonedasApi = response.monedas;
        }
      },
      error => {
        console.log(error);
      }
    );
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

  @Input() set desglose_servicio_mostrador_ventas(valor: string){
    if (valor) {
      this.tokenServicioInfo = valor;
      this.verServicioVentasMostrador();
    }
  }

  verServicioVentasMostrador(){
    this._servicioServ.servicioMostradorVentasDesglose(this.tokenServicioInfo).subscribe(
      response => {
        if (response.status == 'success') {
          //console.log(response.datosServicio);
          this.datosDetalleServMostrador = response.datosServicio;
          this.modelServ.concepto = response.datosServicio[0]['servicio'];
          this.modelServ.fechaAlta = response.datosServicio[0]['fechaAlta'];
          this.modelServ.precio_aplicable = response.datosServicio[0]['precioBase'];          
          this.modelServ.unidad_medida_clave = response.datosServicio[0]['unidad_medida_clave'];
          this.modelServ.moneda_codigo = response.datosServicio[0]['moneda_clave_code'];
          this.modelServBack.moneda_codigo = response.datosServicio[0]['moneda_clave_code'];
          this.modelServBack.concepto = response.datosServicio[0]['servicio'];
          this.modelServBack.fechaAlta = response.datosServicio[0]['fechaAlta'];
          this.modelServBack.precio_aplicable = response.datosServicio[0]['precioBase'];
          this.modelServBack.unidad_medida_clave = response.datosServicio[0]['unidad_medida_clave'];

          const persona = this.catalogoMonedasApi.find((p:any) => p.code === 'MXN');
          this.data_moneda = persona.langEN;
          this.data_moneda_back = persona.langEN;
        }
      },
      error => {
        console.log(error);
      }
    )
  }

  conceptoMostradorKeyup(event:any){
    this.modelServBack.concepto = event.value;
    const validacion = event.value != '' && this.validator.filtroAlfaNumerico(event.value) && this.modelServBack.concepto != this.modelServ.concepto;
    validacion ? this.validator.correctoInputRow(event) : this.validator.errorInputRow(event);
  }

  keyupPrecioAplicableServ(event:any){
    this.modelServBack.precio_aplicable = event.value;
    const validacion = event.value != "" && this.validator.filtroNum(event.value) == true && this.modelServBack.precio_aplicable != this.modelServ.precio_aplicable;
    validacion ? this.validator.correctoInputRow(event) : this.validator.errorInputRow(event);
  }

  validaMonedaServicio(opcion:any){
    //console.log(opcion._filtro_busqueda);
    var selectedMonedaCode = document.getElementById("selectedMonedaCode");
    const mnd = this.catalogoMonedasApi.find((row: any) => row._filtro_busqueda === opcion._filtro_busqueda);
    this.modelServBack.moneda_codigo = mnd.code;
    const validar = opcion._filtro_busqueda != '' && this.validator.filtroAlfaNumerico(opcion._filtro_busqueda) && typeof mnd !== 'undefined';
    const validacion = validar && this.modelServBack.moneda_codigo != this.modelServ.moneda_codigo;
    validacion ? this.validator.correctoSelectBrowser(selectedMonedaCode) : this.validator.errorSelectBrowser(selectedMonedaCode);
  }

  keyupUnidadMedidaServMostrador(event:any){
    const indMed = this.catalogoUnidadesMedINVENT.find((row:any) => row.nombre == event.value);
    this.servicioModelo.unidad_medida_clave = indMed.nombre;
    const validacion = event.value != "" && this.validator.filtroAlfaNumerico(event.value) && typeof indMed !== 'undefined' && this.modelServBack.unidad_medida_clave != this.modelServ.unidad_medida_clave; 
    validacion ? this.validator.correctoInputRow(event) : this.validator.errorInputRow(event);
  }

  get servicioMostradorValidate():Boolean{
    const validacion_concepto = this.modelServBack.concepto != '' && this.validator.filtroAlfaNumerico(this.modelServBack.concepto) == true && this.modelServBack.concepto != this.modelServ.concepto;
    const validacion_precio_aplicable = this.modelServBack.precio_aplicable != 0 && this.validator.filtroNum(this.modelServBack.precio_aplicable) == true && this.modelServBack.precio_aplicable != this.modelServ.precio_aplicable;
    const validacion_moneda_codigo = this.modelServBack.moneda_codigo != "" && this.validator.filtroAlfaNumerico(this.modelServBack.moneda_codigo) == true && this.modelServBack.moneda_codigo != this.modelServ.moneda_codigo;
    const validacion_unidad_medida_clave = this.modelServBack.unidad_medida_clave != "" && this.validator.filtroAlfaNumerico(this.modelServBack.unidad_medida_clave) == true && this.modelServBack.unidad_medida_clave != this.modelServ.unidad_medida_clave;

    return validacion_concepto || validacion_precio_aplicable || validacion_moneda_codigo || validacion_unidad_medida_clave;
  }

  actualizaServicioMostrador(form:{reset:() => void;},token_cat_servicios:any):void{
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
        //alert(this.tokenServicioLink);
        this._servicioServ.servicioMostradorVentasActualizar(token_cat_servicios,this.modelServBack.concepto,
          this.modelServBack.precio_aplicable,this.modelServBack.moneda_codigo,this.modelServBack.unidad_medida_clave).subscribe(
          response => {
            let translate_response = this.translate.instant(response.message);
            if (response.status == 'success') {
              Swal.fire({
                position:'center',
                icon: 'success',
                title: translate_response,
                showConfirmButton:false,
                timer: 3000
              });
              //this.listaGeneralServicios();
              //this.verServicioCompras(token_cat_servicios);
              //this.verServicioVentasAll(token_cat_servicios);
              this.verServicioVentasMostrador();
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
      } else {

      }
    });
  }
}
