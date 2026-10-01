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
    '../../../../../../styles/explain.css',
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
  listaTiposCuenta: any[] = [];
  listaCodigosSat: any[] = [];

  listaNaturaleza = [
    { label: 'Deudora (D)', value: 'D' },
    { label: 'Acreedora (A)', value: 'A' }
  ];

  rubroPadreSeleccionado: ContCuentaContableCatalogo | null = null;

  modelPadre: ContCuentaContableCatalogo = {
    nombre_cuenta: '',
    cuenta_clave: '',
    nivel_uno_id: null,
    nivel_dos_id: null,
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
          console.log(response)
          this.listaRubrosNivelUno = response.nivel_uno;
        }
      },
      error => {
        console.log(error);
      }
    );
  }

  onCambioNivel(nivel: number): void {
    this.modelPadre.nivel_uno_id = null;
    this.rubroPadreSeleccionado = null;
    this.modelPadre.cuenta_clave = '';
  }

  keyupValidateCContableNombre(event:any){
    const validacion = event.value != "" && this.validator.filtroAlfaNumerico(event.value); 
    this.modelPadre.nombre_cuenta = validacion ? event.value : "";
    validacion ? this.validator.correctoInputRow(event) : this.validator.errorInputRow(event);
  }

  onSeleccionarRubroPadre(rubroPadre: ContCuentaContableCatalogo): void {
    if (!rubroPadre) return;
    this.modelPadre.nivel_uno_id = rubroPadre.id;
    
    // Herencia directa del Nivel 1 al Nivel 2
    this.modelPadre.obj_tipo_cuenta = rubroPadre.obj_tipo_cuenta;
    this.modelPadre.obj_naturaleza = rubroPadre.obj_naturaleza;
    this.modelPadre.obj_codigo_sat = rubroPadre.obj_codigo_sat;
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
        /*this.c_contable_serv.registrarCuentaContable(
          this.cuenta_contable_nombre,
          this.cuenta_contable_niveluno_uuid,
          this.cuenta_contable_niveldos_uuid,
          this.cuenta_contable_numero,
          this.cuenta_contable_tipo,
          this.cuenta_contable_naturaleza,
          this.catalogo_aplicado_tipo,
          this.catalogo_aplicado_token,
          this.cuenta_contable_observaciones).subscribe(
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
        );*/
      }
    });
  }
}
