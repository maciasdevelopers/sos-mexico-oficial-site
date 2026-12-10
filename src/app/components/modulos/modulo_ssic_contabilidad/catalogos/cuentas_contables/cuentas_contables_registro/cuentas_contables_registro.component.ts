import { Component, OnInit } from '@angular/core';
import { FormBuilder, FormGroup, Validators } from '@angular/forms';
import { ValidatorServService } from '../../../../../../servicios/validator-serv.service';
import { TranslateService } from '@ngx-translate/core';
import Swal from 'sweetalert2';
import { CuentasContablesService } from '../../../../../../servicios/ssic/cuentas-contables-service.service';
import { ContCuentaContableCatalogo } from '../../../../../../modelos/cuenta-unificada.model';

@Component({
  selector: 'app_contabilidad_catalogo_cuentas_contables_registro',
  templateUrl: './cuentas_contables_registro.component.html',
  standalone:false,
  styleUrls: [
    '../../../../../../styles/listas_ps.css',
    '../../../../../../styles/datatable.css',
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
    '../../../../../../styles/loading.css',
    '../../../../../../styles/listas_ps.css',
    '../../../../../../styles/landing.css',
    '../../../../../../styles/colores.css',
    '../../../../../../styles/switches.css',
    '../../../../../../styles/telefonos.css',
    '../../../../../../styles/field_header.css',
    '../../../contabilidad.css',
    './cuentas_contables_registro.component.css'
  ]
})
export class CuentasContablesRegistroComponent implements OnInit {
  listaNivelesPadre = [
    { label: 'Nivel 1 (Mayor / Rubro)', value: 1 },
    { label: 'Nivel 2 (Subcuenta)', value: 2 }
  ];

  listaRubrosNivelUno: ContCuentaContableCatalogo[] = [];
  listaTiposCuenta = [
    {clave:'Acumulativa',valor:'acum'},
    {clave:'Detalle',valor:'det'},
  ];

  listaCodigosSat: any[] = [];

  listaNaturaleza = [
    { label: 'Deudora (D)', value: 'D' },
    { label: 'Acreedora (A)', value: 'A' }
  ];

  rubroPadreSeleccionado: ContCuentaContableCatalogo | null = null;

  modelPadre: ContCuentaContableCatalogo = {
    nombre_cuenta: '',
    cuenta_clave: '',
    nivel_uno_token: null,
    nivel_dos_token: null,
    obj_nivel: 1,
    obj_tipo_cuenta: null,
    obj_naturaleza: 'D',
    obj_codigo_sat: null,
    obj_es_afectable: false, // Forzado en false por regla de negocio
    obj_aplica_diot: false,
    obj_aplica_revaluacion: false,
    s_solicitud_contexto: '',
    asses_estado_validacion: 'APROBADA',
    plan_accion: 'Habilitar estructura base para registro automático de auxiliares',
    evaluado_por: 'ADMIN_SISTEMA'
  };

  constructor(
    private validator:ValidatorServService,
    private translate:TranslateService,
    private c_contable_serv:CuentasContablesService,
    private fb: FormBuilder
  ) {
  }

  ngOnInit(): void {
    this.listar_cuenta_contable_clasificacion_nivel_uno();
  }

  listar_cuenta_contable_clasificacion_nivel_uno(){
    this.c_contable_serv.catalogoCuentaNivelUno().subscribe(
      response => {
        if (response.status == 'success') {
          //console.log(response)
          this.listaRubrosNivelUno = response.nivel_uno;
        }
      },
      error => {
        //console.log(error);
      }
    );
  }

  onCambioNivel(nivel: number): void {
    this.modelPadre.nivel_uno_token = null;
    this.rubroPadreSeleccionado = null;
    this.modelPadre.cuenta_clave = '';
    
    var selectNivelCrear = document.getElementById("selectNivelCrear");
    const validacion = nivel > 0 && this.validator.filtroNum(nivel);
    this.modelPadre.obj_nivel = validacion ? nivel : 0;
    validacion ? this.validator.correctoSelectBrowser(selectNivelCrear) : this.validator.errorSelectBrowser(selectNivelCrear);
  }

  onSeleccionarRubroPadre(rubroPadre: ContCuentaContableCatalogo): void {
    //console.log(rubroPadre);
    if (!rubroPadre) return;
    this.modelPadre.nivel_uno_token = rubroPadre.token_cuenta_contable;
    
    // Herencia directa del Nivel 1 al Nivel 2
    this.modelPadre.obj_tipo_cuenta = rubroPadre.obj_tipo_cuenta;
    this.modelPadre.obj_naturaleza = rubroPadre.obj_naturaleza;
    this.modelPadre.obj_codigo_sat = rubroPadre.obj_codigo_sat;
    
    var selectPadreSuperior = document.getElementById("selectPadreSuperior");
    const validacion = rubroPadre.token_cuenta_contable != '';
    this.rubroPadreSeleccionado = validacion ? rubroPadre : null;
    validacion ? this.validator.correctoSelectBrowser(selectPadreSuperior) : this.validator.errorSelectBrowser(selectPadreSuperior);
  }

  keyupValidateClaveCuenta(event:any){
    const validacion = event.value != "" && this.validator.filtroAlfaNumerico(event.value); 
    this.modelPadre.cuenta_clave = validacion ? event.value : "";
    validacion ? this.validator.correctoInputRow(event) : this.validator.errorInputRow(event);
  }

  keyupValidateCContableNombre(event:any){
    const validacion = event.value != "" && this.validator.filtroAlfaNumerico(event.value); 
    this.modelPadre.nombre_cuenta = validacion ? event.value : "";
    validacion ? this.validator.correctoInputRow(event) : this.validator.errorInputRow(event);
  }

  selectCuentaContableTipo(tipo:any){
    var selectTipoPadre = document.getElementById("selectTipoPadre");
    let validacion = tipo != '' && this.validator.filtroAlfaNumerico(tipo);
    this.modelPadre.obj_tipo_cuenta = validacion ? tipo : '';
    validacion ? this.validator.correctoSelectBrowser(selectTipoPadre) : this.validator.errorSelectBrowser(selectTipoPadre);
  }

  selectCuentaNaturaleza(naturaleza:any){
    var selectNatPadre = document.getElementById("selectNatPadre");
    let validacion = naturaleza != '' && this.validator.filtroAlfaNumerico(naturaleza);  
    this.modelPadre.obj_naturaleza = validacion ? naturaleza : '';
    validacion ? this.validator.correctoSelectBrowser(selectNatPadre) : this.validator.errorSelectBrowser(selectNatPadre);
  }

  keyupValidateAgrupacionSATBase(event:any){
    const validacion = event.value != "" && this.validator.filtroAlfaNumerico(event.value); 
    this.modelPadre.obj_codigo_sat = validacion ? event.value : "";
    validacion ? this.validator.correctoInputRow(event) : this.validator.errorInputRow(event);
  }

  keyupObservacionCuentaContable(event:any){
    const validacion = event.value != "" && this.validator.filtroAlfaNumerico(event.value); 
    this.modelPadre.s_solicitud_contexto = validacion ? event.value : "";
    validacion ? this.validator.correctoInputRow(event) : this.validator.errorInputRow(event);
  }

  get validaCuentaContableRegistro():Boolean{
    const okCContNivel = this.modelPadre.obj_nivel > 0 && this.validator.filtroNum(this.modelPadre.obj_nivel);
    const okCContClave = this.modelPadre.cuenta_clave != "" && this.validator.filtroAlfaNumerico(this.modelPadre.cuenta_clave);
    const okCContNombre = this.modelPadre.nombre_cuenta != "" && this.validator.filtroAlfaNumerico(this.modelPadre.nombre_cuenta);
    const okCContTipo = this.modelPadre.obj_tipo_cuenta != "" && this.validator.filtroAlfaNumerico(this.modelPadre.obj_tipo_cuenta);
    const okCContNaturaleza = this.modelPadre.obj_naturaleza != "" && this.validator.filtroAlfaNumerico(this.modelPadre.obj_naturaleza);
    const okCContObservaciones = this.modelPadre.s_solicitud_contexto != "" && this.validator.filtroAlfaNumerico(this.modelPadre.s_solicitud_contexto);

    return okCContNivel && okCContClave && okCContNombre && okCContTipo && okCContNaturaleza && okCContObservaciones;
  }

  registrarCuentaPadre() {
    Swal.fire({
      title: this.translate.instant("swal_attenc"),
      text: this.translate.instant("swal_insert"),
      icon: "warning",
      confirmButtonColor: "#388E3C",
      confirmButtonText: this.translate.instant("swal_yes_insert"),
      showCancelButton: true,
      cancelButtonColor: "#D32F2F",
      customClass: {popup: 'my-swal-zindex'}
    }).then((result) => {
      if (result.isConfirmed) {
        this.c_contable_serv.registrarCuentaContable(this.modelPadre).subscribe(
          response => {
            let translate_response = this.translate.instant(response.message);
            if (response.status == "success") {
              Swal.fire({
                position:"center",
                icon: "success",
                title: translate_response,
                showConfirmButton:false,
                timer: 3000,
                customClass: {
                  popup: 'my-swal-zindex'
                }
              });             
            }
            if (response.status == "error") {
              Swal.fire({
                position:"top-end",
                icon: "warning",
                title: translate_response,
                showConfirmButton:false,
                timer: 3000,
                customClass: {
                  popup: 'my-swal-zindex'
                }
              })
            }
          },
          error => {
            //console.log(error);
          }
        );
      }
    });
  }
}
