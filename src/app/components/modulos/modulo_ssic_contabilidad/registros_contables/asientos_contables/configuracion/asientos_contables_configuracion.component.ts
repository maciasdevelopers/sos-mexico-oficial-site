import { HttpErrorResponse } from '@angular/common/http';
import { Component, OnInit } from '@angular/core';
import { Router } from '@angular/router';
import Swal from 'sweetalert2';
import {
  AsientosContablesService,
  CuentaContableOption,
  EventoContableOption,
  ReglaContable,
  TipoMovimientoAsiento
} from '../../../../../../servicios/modulo_ssic_contabilidad/asientos-contables.service';
import { ValidatorServService } from '../../../../../../servicios/shared/forms/validator-serv.service';
import { configReglaContableModelo } from '../../../../../../modelos/infoContable/configReglaContableModelo';

interface EventoOption extends EventoContableOption {
  value: string;
}

interface ClaveOption {
  label: string;
  value: string;
}

@Component({
  selector: 'cont_asientos_contables_configuracion',
  templateUrl: './asientos_contables_configuracion.component.html',
  standalone: false,
  styleUrls: [
    '../../../../../../styles/loading.css',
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
    '../../../../../../styles/landing.css',
    '../../../../../../styles/colores.css',
    '../../../../../../styles/switches.css',
    '../../../../../../styles/navegador.css',
    '../../../../../../styles/field_header.css',
    '../../../contabilidad.css'
  ]
})
export class AsientosContablesConfiguracionComponent implements OnInit {
  public configRContModelo: configReglaContableModelo;
  eventos: EventoOption[] = [];
  cuentas_contables: CuentaContableOption[] = [];
  reglas: ReglaContable[] = [];

  //config_asiento_evento:string = '';
  //config_asiento_clave_regla:string = '';
  //config_asiento_cuenta_token:string = '';
  //config_asiento_lado:string = '';//TipoMovimientoAsiento = 'DEBE'
  //config_asiento_activo:boolean = false;

  loading = false;
  saving = false;
  errorMensaje = '';

  constructor(
    private readonly asientosService: AsientosContablesService,
    private validator:ValidatorServService,
    private readonly router: Router
  ) {
    this.configRContModelo = new configReglaContableModelo("","","","",false);
  }

  ngOnInit(): void {
    this.cargarDatos();
  }

  get clavesDisponibles(): ClaveOption[] {
    const evento = this.eventos.find(option => option.value === this.configRContModelo.config_asiento_evento);
    if (this.configRContModelo.config_asiento_evento != '') {
      return (evento?.claves || []).map((clave:any) => ({ label: clave.label, value: clave.valor }));
    } else {
      return [];
    }
  }

  cargarDatos(): void {
    this.loading = true;
    this.errorMensaje = '';
    this.asientosService.configuracionContable().subscribe({
      next: response => {
        if (response.status !== 'success' || !response.eventos) {
          this.errorMensaje = response.message || 'No se pudo cargar la configuración contable.';
          this.loading = false;
          return;
        }
        this.eventos = Object.entries(response.eventos).map(([value, evento]) => ({
          value,
          ...evento
        }));
        //console.log(this.eventos);
        this.reglas = response.reglas || [];

        //if (!this.configRContModelo.config_asiento_evento && this.eventos.length) {
        //  this.configRContModelo.config_asiento_evento = this.eventos[0].value;
        //  this.configRContModelo.config_asiento_clave_regla = this.clavesDisponibles[0]?.value || '';
        //}
        this.cargarCuentas();
      },
      error: error => {
        this.loading = false;
        this.mostrarError(this.obtenerMensajeError(error));
      }
    });
  }

  cargarCuentas(): void {
    this.asientosService.catalogoCuentasParaMovimientos().subscribe({
      next: response => {
        this.loading = false;
        if (response.status !== 'success' || !response.cuentas_contables) {
          this.mostrarError(response.message || 'No se pudieron cargar las cuentas afectables.');
          return;
        }
        this.cuentas_contables = response.cuentas_contables.map(cuenta => ({
          ...cuenta,
          label: `${cuenta.numero_cuenta} - ${cuenta.nombre_cuenta}`
        }));
        //console.log(this.cuentas_contables);
      },
      error: error => {
        this.loading = false;
        this.mostrarError(this.obtenerMensajeError(error));
      }
    });
  }

  cambiarEvento(evento:any) {
    //console.log(evento);
    var eventoAsientoContable = document.getElementById("eventoAsientoContable");
    const validacion = evento != '';
    this.configRContModelo.config_asiento_evento = validacion ? evento : '';
    validacion ? this.validator.correctoInputRow(eventoAsientoContable) : this.validator.errorInputRow(eventoAsientoContable);
    //console.log(this.clavesDisponibles);
    //this.configRContModelo.config_asiento_clave_regla = this.clavesDisponibles[0]?.value || '';
  }

  cambiarClaveContable(clave:any) {
    //console.log(clave);
    var claveReglaAsientoContable = document.getElementById("claveReglaAsientoContable");
    const validacion = clave != '';
    this.configRContModelo.config_asiento_clave_regla = validacion ? clave : '';
    validacion ? this.validator.correctoInputRow(claveReglaAsientoContable) : this.validator.errorInputRow(claveReglaAsientoContable);
  }

  cambiarCuentaAfectable(cuenta_contable:any) {
    //console.log(cuenta_contable);
    var cuentaReglaAsientoContable = document.getElementById("cuentaReglaAsientoContable");
    const validacion = cuenta_contable != '';
    this.configRContModelo.config_asiento_cuenta_token = validacion ? cuenta_contable : '';
    validacion ? this.validator.correctoInputRow(cuentaReglaAsientoContable) : this.validator.errorInputRow(cuentaReglaAsientoContable);
  }

  configuracionLado(config_lado:any) {
    //console.log(config_lado);
    var ladoReglaAsientoContable = document.getElementById("ladoReglaAsientoContable");
    const validacion = config_lado != '';
    this.configRContModelo.config_asiento_lado = validacion ? config_lado : '';
    validacion ? this.validator.correctoInputRow(ladoReglaAsientoContable) : this.validator.errorInputRow(ladoReglaAsientoContable);
  }

  get validarRegistroConfig():boolean{
    const as_cont_evento = this.configRContModelo.config_asiento_evento != '';
    const as_cont_clave_regla = this.configRContModelo.config_asiento_clave_regla != '';
    const as_cont_cuenta_afectable = this.configRContModelo.config_asiento_cuenta_token != '';
    const as_cont_lado = this.configRContModelo.config_asiento_lado != '';
  
    return as_cont_evento && as_cont_clave_regla && as_cont_cuenta_afectable && as_cont_lado;
  }

  guardarRegla(): void {
    if (!this.configRContModelo.config_asiento_evento || !this.configRContModelo.config_asiento_clave_regla || !this.configRContModelo.config_asiento_cuenta_token) {
      this.mostrarError('Seleccione evento, clave y cuenta contable.', 'warning');
      return;
    }

    this.saving = true;
    this.asientosService.guardarReglaContable({
      evento: this.configRContModelo.config_asiento_evento,
      clave_regla: this.configRContModelo.config_asiento_clave_regla,
      cuenta_token: this.configRContModelo.config_asiento_cuenta_token,
      lado: this.configRContModelo.config_asiento_lado,
      activo: this.configRContModelo.config_asiento_activo
    }).subscribe({
      next: response => {
        this.saving = false;
        if (response.status !== 'success') {
          this.mostrarError(response.message || 'No se pudo guardar la regla contable.');
          return;
        }
        Swal.fire({
          icon: 'success',
          title: response.message || 'Regla guardada correctamente',
          showConfirmButton: false,
          timer: 2000
        });
        this.cargarDatos();
        this.configRContModelo = new configReglaContableModelo("","","","",false);
      },
      error: error => {
        this.saving = false;
        this.mostrarError(this.obtenerMensajeError(error));
      }
    });
  }

  nombreEvento(value: string): string {
    return this.eventos.find(evento => evento.value === value)?.label || value;
  }

  nombreCuenta(token: string): string {
    const cuenta = this.cuentas_contables.find(option => option.token_cuenta_contable === token);
    return cuenta?.label || token;
  }

  regresar(): void {
    this.router.navigate(['/plataformas/ssic/contabilidad/asientos_contables']);
  }

  private mostrarError(message: string, icon: 'error' | 'warning' = 'error'): void {
    this.errorMensaje = message;
    Swal.fire({
      position: 'top-end',
      icon,
      title: message,
      showConfirmButton: false,
      timer: 4000
    });
  }

  private obtenerMensajeError(error: unknown): string {
    if (error instanceof HttpErrorResponse) {
      const body = error.error as { message?: string } | null;
      return body?.message || error.message || 'Ocurrió un error al procesar la solicitud.';
    }
    return 'Ocurrió un error al procesar la solicitud.';
  }
}
