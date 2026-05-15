import { NgForm, ReactiveFormsModule } from '@angular/forms';
import { FormControl, FormGroup, Validators } from '@angular/forms';
import { Component, OnInit, ElementRef, ViewEncapsulation, Renderer2, ViewChild, Input } from '@angular/core';
import { Usuarios } from '../../../../../modelos/Usuarios';
import { ValidatorServService } from '../../../../../servicios/validator-serv.service';
import { InterfClasificacion } from '../../../../../interfaces/interf-clasificacion';
import { CatSatServService } from '../../../../../servicios/ssic/cat-sat-serv.service';
import { global } from '../../../../../servicios/global_ssic';
import { InterfUmedida } from '../../../../../interfaces/interf-umedida';

import { InterfActIntangibles } from '../../../../../interfaces/interf-act-intangibles';
import { ActIntangiblesService } from '../../../../../servicios/ssic/act-intangibles.service';
import { InterfUsoCFDI } from '../../../../../interfaces/interf-uso-cfdi';
import { activoIntangibleAngularModelo } from '../../../../../modelos/activoIntangibleAngularModelo';

import { InterfPais } from '../../../../../interfaces/interf-pais';
import { PaisService } from '../../../../../servicios/ssic/pais.service';

import { ProveedoresService } from '../../../../../servicios/proveedores.service';
import { CFDIService } from '../../../../../servicios/xml/cfdi.service';
import { ServEncryptService } from '../../../../../servicios/ssic/serv-encrypt.service';
import { TranslateService } from '@ngx-translate/core';
import { EmpleadosService } from '../../../../../servicios/ssic/empleados.service';

import Swal from 'sweetalert2';
import { DomSanitizer } from '@angular/platform-browser';
import numeral from 'numeral';
import { QRCodeComponent } from 'angularx-qrcode';
//<qrcode [qrdata]="'Tu cadena de datos'" [width]="256" [errorCorrectionLevel]="'M'"></qrcode> imports QRCodeComponent,

@Component({
  selector: 'app-interno-egresos-catalogos-listaactivointang',
  templateUrl: './listaactivointangegresos.component.html',
  standalone: false,
  styleUrls: [
    '../../../../../styles/listas_ps.css',
    '../../../../../styles/input_group.css',
    '../../../../../styles/file_input.css',
    '../../../../../styles/buttons.css',
    '../../../../../styles/footer.css',
    '../../../../../styles/modals.css',
    '../../../../../styles/cabecera.css',
    '../../../../../styles/clientes.css',
    '../../../../../styles/collapsible.css',
    '../../../../../styles/tabs.css',
    '../../../../../styles/cards.css',
    '../../../../../styles/row.css',
    '../../../../../styles/encabezados.css',
    '../../../../../styles/buscador.css',
    '../../../../../styles/radioButtons.css',
    '../../../../../styles/paginador.css',
    '../../../../../styles/loading.css',
    '../../../../../styles/dropdown.css',
    '../../../../../styles/landing.css',
    '../../../../../styles/loading.css',
    '../../../../../styles/colores.css',
    '../../../../../styles/explain.css',
    '../../../../../styles/navegador.css',
    '../../inventarios.css',
    './listaactivointangegresos.component.css'
  ],
  encapsulation: ViewEncapsulation.None,
})

export class ListaActivoDiferidoInventariosComponent implements OnInit {

  //registro
  public usuario: Usuarios;
  public modeloActIntangible: activoIntangibleAngularModelo;
  public porccoutact: string = '';
  public view_proveedores: boolean = false;
  public validateRegistroActivo: boolean = false;
  @ViewChild('formRegActIntang') formRegActIntang!: NgForm;

  listActivosTrue: any = [];
  listDeletedActivos: any = [];

  constructor(
    private sanitizer: DomSanitizer,
    private renderer: Renderer2,
    public validator: ValidatorServService,
    public encryptor: ServEncryptService,
    public _catSat: CatSatServService,
    public _intanServ: ActIntangiblesService,
    public _usoCFDI: CFDIService,
    private translate: TranslateService,
    public _provServ: ProveedoresService) {
    this.translate.setDefaultLang('en');
    this.usuario = new Usuarios(1, "", "", "", "", "", "", "", 1, 1, "", "", "", "");
    this.modeloActIntangible = new activoIntangibleAngularModelo('', '', '', '', '', '', '', '', '', '');
  }

  ngOnInit(): void {
    this.listar_activos_intang_true();
    this.listar_activos_intang_deleted();
  }

  //registro
  keyPressNumerico(objetoKeyPress: KeyboardEvent) {
    this.validator.key_press_numbers_clave_sat(objetoKeyPress);
  }

  activoCategoria(event: any) {
    let validacion = event.value != '' && this.validator.filtroAlfaSimbolos(event.value) == true;
    this.modeloActIntangible.categoria = validacion ? event.value : '';
    validacion ? this.validator.correctoSelectBrowser(event) : this.validator.errorSelectBrowser(event);
    this.activoValidate();
  }

  selectTipoAmortizacion(event: any) {
    let validacion = event.value != '' && this.validator.filtroAlfaNumerico(event.value);
    this.porccoutact = validacion ? event.value : '';
    this.modeloActIntangible.amortizacionMetodo = validacion ? event.value == "porcentaje" ? '00001111' : '11110000' : '';
    validacion ? this.validator.correctoSelectBrowser(event) : this.validator.errorSelectBrowser(event);
    this.activoValidate();
  }

  amortContableUpKey(event: any) {//Depreciaci&oacute;n contable
    const valida_dep_porcentaje = this.porccoutact == 'porcentaje' && this.validator.filtroPorcentaje(event.value) == true;
    const valida_dep_cuota = this.porccoutact == 'cuota' && this.validator.filtroCosto(event.value) == true;
    const validacion = event.value != '' && (valida_dep_porcentaje || valida_dep_cuota);
    this.modeloActIntangible.amortizacionContable = validacion ? event.value : '';
    validacion ? this.validator.correctoInputRow(event) : this.validator.errorInputRow(event);
    this.activoValidate();
  }

  amortFiscalUpKey(event: any) {//Depreciaci&oacute;n fiscal
    const valida_dep_porcentaje = this.porccoutact == 'porcentaje' && this.validator.filtroPorcentaje(event.value) == true;
    const valida_dep_cuota = this.porccoutact == 'cuota' && this.validator.filtroCosto(event.value) == true;
    const validacion = event.value != '' && (valida_dep_porcentaje || valida_dep_cuota);
    this.modeloActIntangible.amortizacionFiscal = validacion ? event.value : '';
    validacion ? this.validator.correctoInputRow(event) : this.validator.errorInputRow(event);
    this.activoValidate();
  }

  changePeriodoAmort(event: any) {
    const validacion = event.value != '' && this.validator.filtroAlfaNumerico(event.value);
    this.modeloActIntangible.periodoAmortizacion = validacion ? event.value : '';
    validacion ? this.validator.correctoSelectBrowser(event) : this.validator.errorSelectBrowser(event);
    this.activoValidate();
  }

  keypressProvServClave(event: any) {
    var clave = String.fromCharCode(!event.charCode ? event.which : event.charCode);
    if (this.validator.strFilter(clave) == false) {
      this.validator.deten(event);
    }
  }

  activoValidate() {
    const validacion_categoria = this.modeloActIntangible.categoria != '' && this.validator.filtroAlfaSimbolos(this.modeloActIntangible.categoria) == true;
    const validacion_deprecTipo = this.porccoutact != '' && this.modeloActIntangible.amortizacionMetodo != '';

    const valida_dep_cont_porcentaje = this.porccoutact == 'porcentaje' && this.validator.filtroPorcentaje(this.modeloActIntangible.amortizacionContable) == true;
    const valida_dep_cont_cuota = this.porccoutact == 'cuota' && this.validator.filtroCosto(this.modeloActIntangible.amortizacionContable) == true;
    const validacion_deprec_contable = this.modeloActIntangible.amortizacionContable != '' && (valida_dep_cont_porcentaje || valida_dep_cont_cuota);

    const valida_dep_fis_porcentaje = this.porccoutact == 'porcentaje' && this.validator.filtroPorcentaje(this.modeloActIntangible.amortizacionFiscal) == true;
    const valida_dep_fis_cuota = this.porccoutact == 'cuota' && this.validator.filtroCosto(this.modeloActIntangible.amortizacionFiscal) == true;
    const validacion_deprec_fiscal = this.modeloActIntangible.amortizacionFiscal != '' && (valida_dep_fis_porcentaje || valida_dep_fis_cuota);
    const validacion_periodo_deprec = this.modeloActIntangible.periodoAmortizacion != '' && this.validator.filtroAlfaNumerico(this.modeloActIntangible.periodoAmortizacion) == true;
    this.validateRegistroActivo = validacion_categoria && validacion_deprecTipo && validacion_deprec_contable && validacion_deprec_fiscal && validacion_periodo_deprec ? true : false;
  }

  registroActivoIntangible(form: NgForm): void {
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
        this._intanServ.registraActivoIntangible(this.modeloActIntangible).subscribe(
          response => {
            let translate_response = this.translate.instant(response.message);
            if (response.status == 'success') {
              Swal.fire({
                position: 'center',
                icon: 'success',
                title: translate_response,
                showConfirmButton: false,
                timer: 3000
              })
              form.reset();
              form.resetForm();
              this.listar_activos_intang_true();
              this.formRegActIntang.resetForm();
            }
            if (response.status == 'error') {
              Swal.fire({
                position: 'top-end',
                icon: 'warning',
                title: translate_response,
                showConfirmButton: false,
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

  //catalogos
  listar_activos_intang_true() {
    this._intanServ.activosIntangGet().subscribe(
      response => {
        if (response.status == 'success') {
          this.listActivosTrue = response.datosActivo;
        }
      },
      error => {
        console.log(error);
      }
    );
  }

  funcViewActivoIntangible(token_act_intang: any) {
    this._intanServ.viewActivoIntan(token_act_intang).subscribe(
      response => {
        if (response.status == 'success') {
          console.log(response.datosActivo);
          //this.datosDetalleActivoFijo = response.datosActivo;
        }
      },
      error => {
        console.log(error);
      }
    )
  }

  funcDeleteActivoIntangible(token_act_intang: any) {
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
        //alert(dattknprod);
        this._intanServ.deletepapeleraactivointang(token_act_intang).subscribe(
          response => {
            let translate_response = this.translate.instant(response.message);
            if (response.status == 'success') {
              this.listar_activos_intang_true();
              this.listar_activos_intang_deleted();
              Swal.fire({
                position: 'center',
                icon: 'success',
                title: translate_response,
                showConfirmButton: false,
                timer: 3000
              })
            }
            if (response.status == 'error') {
              Swal.fire({
                position: 'top-end',
                icon: 'warning',
                title: translate_response,
                showConfirmButton: false,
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

  listar_activos_intang_deleted() {
    this._intanServ.listaActivosIntanDeleted().subscribe(
      response => {
        if (response.status == 'success') {
          this.listDeletedActivos = response.datosActivo;
        }
      },
      error => {
        console.log(error);
      }
    );
  }

  funcRestoreActivoIntangible(token_act_intangs: any) {
    Swal.fire({
      title: this.translate.instant("swal_attenc"),
      text: this.translate.instant("swal_restore"),
      icon: 'warning',
      confirmButtonColor: '#388E3C',
      confirmButtonText: this.translate.instant("swal_yes_restore"),
      showCancelButton: true,
      cancelButtonColor: '#D32F2F',
      cancelButtonText: this.translate.instant("swal_cancel"),
    }).then((result) => {
      if (result.isConfirmed) {
        //alert(dattknprod);
        this._intanServ.restartActivosIntang(token_act_intangs).subscribe(
          response => {
            let translate_response = this.translate.instant(response.message);
            if (response.status == 'success') {
              this.listar_activos_intang_true();
              this.listar_activos_intang_deleted();
              Swal.fire({
                position: 'center',
                icon: 'success',
                title: translate_response,
                showConfirmButton: false,
                timer: 3000
              })
            }
            if (response.status == 'error') {
              Swal.fire({
                position: 'top-end',
                icon: 'warning',
                title: translate_response,
                showConfirmButton: false,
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

  funcDeleteTotalActivoIntangible(token_act_intangs: any) {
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
        //alert(dattknprod);
        this._intanServ.deleteDeadActivosIntang(token_act_intangs).subscribe(
          response => {
            let translate_response = this.translate.instant(response.message);
            if (response.status == 'success') {
              this.listar_activos_intang_true();
              this.listar_activos_intang_deleted();
              Swal.fire({
                position: 'center',
                icon: 'success',
                title: translate_response,
                showConfirmButton: false,
                timer: 3000
              })
            }
            if (response.status == 'error') {
              Swal.fire({
                position: 'top-end',
                icon: 'warning',
                title: translate_response,
                showConfirmButton: false,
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
