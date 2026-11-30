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
} from '../../../../../../servicios/ssic/asientos-contables.service';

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
  styleUrls: ['../../../contabilidad.css']
})
export class AsientosContablesConfiguracionComponent implements OnInit {
  eventos: EventoOption[] = [];
  cuentas: CuentaContableOption[] = [];
  reglas: ReglaContable[] = [];
  evento = '';
  clave_regla = '';
  cuenta_token = '';
  lado: TipoMovimientoAsiento = 'DEBE';
  activo = true;
  loading = false;
  saving = false;
  errorMensaje = '';

  constructor(
    private readonly asientosService: AsientosContablesService,
    private readonly router: Router
  ) {}

  ngOnInit(): void {
    this.cargarDatos();
  }

  get clavesDisponibles(): ClaveOption[] {
    const evento = this.eventos.find(option => option.value === this.evento);
    return (evento?.claves || []).map(clave => ({ label: clave, value: clave }));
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
        this.reglas = response.reglas || [];
        if (!this.evento && this.eventos.length) {
          this.evento = this.eventos[0].value;
          this.clave_regla = this.clavesDisponibles[0]?.value || '';
        }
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
        this.cuentas = response.cuentas_contables.map(cuenta => ({
          ...cuenta,
          label: `${cuenta.numero_cuenta} - ${cuenta.nombre_cuenta}`
        }));
      },
      error: error => {
        this.loading = false;
        this.mostrarError(this.obtenerMensajeError(error));
      }
    });
  }

  cambiarEvento(): void {
    this.clave_regla = this.clavesDisponibles[0]?.value || '';
  }

  guardarRegla(): void {
    if (!this.evento || !this.clave_regla || !this.cuenta_token) {
      this.mostrarError('Seleccione evento, clave y cuenta contable.', 'warning');
      return;
    }

    this.saving = true;
    this.asientosService.guardarReglaContable({
      evento: this.evento,
      clave_regla: this.clave_regla,
      cuenta_token: this.cuenta_token,
      lado: this.lado,
      activo: this.activo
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
    const cuenta = this.cuentas.find(option => option.token_cuenta_contable === token);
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
