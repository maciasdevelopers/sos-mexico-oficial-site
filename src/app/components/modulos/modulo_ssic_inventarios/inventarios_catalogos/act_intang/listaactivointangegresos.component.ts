import { NgForm, ReactiveFormsModule } from '@angular/forms';
import { FormControl, FormGroup, Validators } from '@angular/forms';
import { Component, OnInit, ElementRef, ViewEncapsulation, Renderer2, ViewChild, Input, OnDestroy, ChangeDetectorRef } from '@angular/core';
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
import { Subject, takeUntil } from 'rxjs';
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

export class ListaActivoDiferidoInventariosComponent implements OnInit, OnDestroy {

  //registro
  public usuario: Usuarios;
  public modeloActIntangible: activoIntangibleAngularModelo;
  public porccoutact: string = '';
  public view_proveedores: boolean = false;
  public validateRegistroActivo: boolean = false;
  @ViewChild('formRegActIntang') formRegActIntang!: NgForm;
  public modal_registro_activo_familia: boolean = false;

  listActivosTrue: any = [];
  rangoPeriodoActivos: Date[] | undefined;
  indicadorActivosGeneral:'hoy'|'esta_semana'|'este_mes'|'mes_anterior'|'otras_fechas'|'all_partidas' = 'hoy';
  loading = false;

  public modal_activo_familia_detalle: boolean = false;
  datosDetalleActivoDiferido: any = [];

  public modal_activo_familia_deleted: boolean = false;
  listDeletedActivos: any = [];
  private destruir$ = new Subject<void>();

  constructor(
    private sanitizer: DomSanitizer,
    private renderer: Renderer2,
    public validator: ValidatorServService,
    public encryptor: ServEncryptService,
    public _catSat: CatSatServService,
    public _intanServ: ActIntangiblesService,
    public _usoCFDI: CFDIService,
    private translate: TranslateService,
    private cd: ChangeDetectorRef, 
    public _provServ: ProveedoresService
  ) {
    this.translate.setDefaultLang('en');
    this.usuario = new Usuarios(1, "", "", "", "", "", "", "", 1, 1, "", "", "", "");
    this.modeloActIntangible = new activoIntangibleAngularModelo('','','','','','','','','','','');
  }

  ngOnInit(): void {
    this.ver_activos_intang_true('hoy');
    this.listar_activos_intang_deleted();
  }

  verRegistroFamiliaActivos() {
    this.modal_registro_activo_familia = true;
  }

  descarga_excel_activos_diferidos() { }

  listar_activos_intang_true(){
    this.ver_activos_intang_true(this.indicadorActivosGeneral);
  }

  ver_activos_intang_true(filtro: 'hoy'|'esta_semana'|'este_mes'|'mes_anterior'|'otras_fechas'|'all_partidas') {
    this.indicadorActivosGeneral = filtro;
    this.loading = true; // Recomendado activar loading
    let periodo_inicio = '';
    let periodo_fin = '';

    if (filtro == 'otras_fechas') {
      var act_otras_fechas = document.getElementById("act_otras_fechas");
      if (this.rangoPeriodoActivos && this.rangoPeriodoActivos.length === 2) {
        const dateInicio = this.rangoPeriodoActivos[0];
        const dateFin = this.rangoPeriodoActivos[1];
        if (dateInicio && dateFin) {
          const validacionInicio = this.validator.filtroFecha(dateInicio.toISOString().split('T')[0]);
          const validacionFin = this.validator.filtroFecha(dateFin.toISOString().split('T')[0]);
          if (validacionInicio && validacionFin) {
            periodo_inicio = dateInicio.toISOString().split('T')[0];
            periodo_fin = dateFin.toISOString().split('T')[0];
            this.validator.correctoInputRow(act_otras_fechas);
          } else {
            this.validator.errorInputRow(act_otras_fechas);
            return;
          }
        } else {
          this.validator.errorInputRow(act_otras_fechas);
          return;
        }
      } else {
        this.validator.errorInputRow(act_otras_fechas);
        return;
      }
    }
    
    this._intanServ.activosIntangGet(filtro,periodo_inicio,periodo_fin).pipe(takeUntil(this.destruir$)).subscribe({
      next: (response) => this.procesar_respuesta_activo(response),
      error: (err) => this.error_alerta_activo(err)
    });
  }

  procesar_respuesta_activo(response: any){
    this.loading = false;
    if (response.status === 'success') {
      this.listActivosTrue = response.datosActivo;
      this.cd.detectChanges(); // Forzamos detección de cambios si es necesario
    } else {
      this.listActivosTrue = []; // O manejar mensaje de "sin datos"
    }
  }

  error_alerta_activo(error: any){
    this.loading = false;
    console.error('Error al cargar compras:', error);
    this.listActivosTrue = [];
  }

  funcViewActivoIntangible(token_act_intang: any) {
    this._intanServ.viewActivoIntan(token_act_intang).subscribe(
      response => {
        if (response.status == 'success') {
          console.log(response.datosActivo);
          this.datosDetalleActivoDiferido = response.datosActivo;
          this.modal_activo_familia_detalle = true;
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

  verDeletedFamActFijos() {
    this.modal_activo_familia_deleted = false;
    this.listar_activos_intang_deleted();
  }

  listar_activos_intang_deleted() {
    this._intanServ.listaActivosIntanDeleted().subscribe(
      response => {
        if (response.status == 'success') {
          this.listDeletedActivos = response.datosActivo;
          this.modal_activo_familia_deleted = true;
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

  ngOnDestroy() {
    this.destruir$.next();
    this.destruir$.complete();
  }
}
