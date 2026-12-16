import { HttpErrorResponse } from '@angular/common/http';
import { Component, OnInit } from '@angular/core';
import { ActivatedRoute, Router } from '@angular/router';
import Swal from 'sweetalert2';
import {
  AsientoDetalle,
  AsientoPayload,
  AsientosContablesService,
  CuentaContableOption,
  EstadoAsiento,
  MovimientoAsiento,
  MovimientoAsientoPayload,
  TipoMovimientoAsiento,
  TipoPolizaOption
} from '../../../../../../servicios/modulo_ssic_contabilidad/asientos-contables.service';

interface MovimientoCaptura extends MovimientoAsiento {
  cuenta_contable?: CuentaContableOption;
}

@Component({
  selector: 'cont_asientos_contables_registro',
  templateUrl: './asientos_contables_registro.component.html',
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
    '../../../contabilidad.css',
    './asientos_contables_registro.component.css'
  ]
})
export class AsientosContablesRegistroComponent implements OnInit {
  tokenAsiento: string | null = null;
  esEdicion = false;
  fecha = '';
  tipo_poliza = '';
  concepto = '';
  observaciones = '';
  estado: EstadoAsiento = 'BORRADOR';
  tiposPoliza: TipoPolizaOption[] = [];
  cuentasContables: CuentaContableOption[] = [];
  tiposMovimiento = [
    { label: 'DEBE', value: 'DEBE' as const },
    { label: 'HABER', value: 'HABER' as const }
  ];
  movimientos: MovimientoCaptura[] = [];
  nuevoMovimiento: {
    cuenta_contable: CuentaContableOption | null;
    tipo_movimiento: TipoMovimientoAsiento;
    monto: number | null;
    concepto: string;
  } = this.crearMovimientoVacio();
  loading = false;
  cargandoCatalogos = false;
  totalDebe = 0;
  totalHaber = 0;
  diferencia = 0;

  constructor(
    private readonly asientosService: AsientosContablesService,
    private readonly route: ActivatedRoute,
    private readonly router: Router
  ) {}

  ngOnInit(): void {
    this.tokenAsiento = this.route.snapshot.paramMap.get('token_asiento');
    this.esEdicion = Boolean(this.tokenAsiento);
    this.cargarCatalogos();

    if (this.tokenAsiento) {
      this.cargarAsiento(this.tokenAsiento);
    }
  }

  get tieneDiferencia(): boolean {
    return Math.abs(this.diferencia) > 0.00005;
  }

  get puedeEditar(): boolean {
    return !this.esEdicion || this.estado === 'BORRADOR';
  }

  cargarCatalogos(): void {
    this.cargandoCatalogos = true;
    this.asientosService.catalogoTiposPoliza().subscribe({
      next: response => {
        if (response.status === 'success' && response.tipos_poliza) {
          this.tiposPoliza = response.tipos_poliza;
        } else {
          this.mostrarError(response.message || 'No se pudieron cargar los tipos de póliza.');
        }
        this.cargandoCatalogos = false;
      },
      error: error => {
        this.cargandoCatalogos = false;
        this.mostrarError(this.obtenerMensajeError(error));
      }
    });

    this.asientosService.catalogoCuentasParaMovimientos().subscribe({
      next: response => {
        if (response.status === 'success' && response.cuentas_contables) {
          this.cuentasContables = response.cuentas_contables.map(cuenta => ({
            ...cuenta,
            label: `${cuenta.numero_cuenta} - ${cuenta.nombre_cuenta}`
          }));
        } else {
          this.mostrarError(response.message || 'No se pudieron cargar las cuentas contables.');
        }
      },
      error: error => this.mostrarError(this.obtenerMensajeError(error))
    });
  }

  cargarAsiento(token: string): void {
    this.loading = true;
    this.asientosService.detalleAsientoContable(token).subscribe({
      next: response => {
        this.loading = false;
        if (response.status !== 'success' || !response.asiento_contable) {
          this.mostrarError(response.message || 'No se encontró el asiento contable.');
          return;
        }
        this.asignarAsiento(response.asiento_contable);
      },
      error: error => {
        this.loading = false;
        this.mostrarError(this.obtenerMensajeError(error));
      }
    });
  }

  agregarMovimiento(): void {
    const cuenta = this.nuevoMovimiento.cuenta_contable;
    const monto = Number(this.nuevoMovimiento.monto);
    if (!cuenta) {
      this.mostrarError('Seleccione una cuenta contable.', 'warning');
      return;
    }
    if (!Number.isFinite(monto) || monto <= 0) {
      this.mostrarError('Ingrese un monto mayor a cero.', 'warning');
      return;
    }

    this.movimientos = [
      ...this.movimientos,
      {
        token_cuenta_contable: cuenta.token_cuenta_contable,
        tipo_movimiento: this.nuevoMovimiento.tipo_movimiento,
        monto: String(monto),
        concepto: this.nuevoMovimiento.concepto.trim(),
        numero_cuenta: cuenta.numero_cuenta,
        nombre_cuenta: cuenta.nombre_cuenta
      }
    ];
    this.calcularTotales();
    this.nuevoMovimiento = this.crearMovimientoVacio();
  }

  eliminarMovimiento(index: number): void {
    this.movimientos = this.movimientos.filter((_, currentIndex) => currentIndex !== index);
    this.calcularTotales();
  }

  calcularTotales(): void {
    this.totalDebe = this.sumarMovimientos('DEBE');
    this.totalHaber = this.sumarMovimientos('HABER');
    this.diferencia = Math.round((this.totalDebe - this.totalHaber) * 10000) / 10000;
  }

  guardarAsiento(): void {
    if (!this.validarFormulario()) return;

    const payload: AsientoPayload = {
      fecha: this.fecha,
      tipo_poliza: this.tipo_poliza,
      concepto: this.concepto.trim(),
      observaciones: this.observaciones.trim(),
      movimientos: this.movimientos.map(movimiento => this.aPayload(movimiento))
    };

    this.loading = true;
    const solicitud = this.tokenAsiento
      ? this.asientosService.actualizarAsientoContable(this.tokenAsiento, payload)
      : this.asientosService.registrarAsientoContable(payload);

    solicitud.subscribe({
      next: response => {
        this.loading = false;
        if (response.status !== 'success') {
          this.mostrarError(response.message || 'No se pudo guardar el asiento.');
          return;
        }
        Swal.fire({
          position: 'center',
          icon: 'success',
          title: response.message || (this.esEdicion
            ? 'Asiento actualizado correctamente'
            : 'Asiento registrado correctamente'),
          showConfirmButton: false,
          timer: 2500
        }).then(() => this.regresar());
      },
      error: error => {
        this.loading = false;
        this.mostrarError(this.obtenerMensajeError(error));
      }
    });
  }

  cancelar(): void {
    Swal.fire({
      title: '¿Cancelar la operación?',
      text: 'Los datos no guardados se perderán',
      icon: 'warning',
      showCancelButton: true,
      confirmButtonColor: '#388E3C',
      cancelButtonColor: '#D32F2F',
      confirmButtonText: 'Sí, cancelar',
      cancelButtonText: 'No'
    }).then(result => {
      if (result.isConfirmed) this.regresar();
    });
  }

  private asignarAsiento(asiento: AsientoDetalle): void {
    this.fecha = asiento.fecha.substring(0, 10);
    this.tipo_poliza = asiento.tipo_poliza;
    this.concepto = asiento.concepto;
    this.observaciones = asiento.observaciones || '';
    this.estado = asiento.estado;
    this.movimientos = (asiento.movimientos || []).map(movimiento => ({
      ...movimiento,
      cuenta_contable: this.cuentasContables.find(
        cuenta => cuenta.token_cuenta_contable === movimiento.token_cuenta_contable
      )
    }));
    this.calcularTotales();
  }

  private validarFormulario(): boolean {
    if (!this.puedeEditar) {
      this.mostrarError('Solo se pueden modificar asientos en borrador.');
      return false;
    }
    if (!this.fecha) {
      this.mostrarError('Seleccione la fecha del asiento.', 'warning');
      return false;
    }
    if (!this.tipo_poliza) {
      this.mostrarError('Seleccione el tipo de póliza.', 'warning');
      return false;
    }
    if (!this.concepto.trim()) {
      this.mostrarError('Ingrese el concepto del asiento.', 'warning');
      return false;
    }
    if (this.movimientos.length < 2) {
      this.mostrarError('El asiento debe tener al menos dos movimientos.', 'warning');
      return false;
    }
    this.calcularTotales();
    if (this.tieneDiferencia) {
      this.mostrarError(`El asiento no está cuadrado. Diferencia: ${this.diferencia.toFixed(4)}`);
      return false;
    }
    return true;
  }

  private aPayload(movimiento: MovimientoAsiento): MovimientoAsientoPayload {
    return {
      token_cuenta_contable: movimiento.token_cuenta_contable,
      tipo_movimiento: movimiento.tipo_movimiento,
      monto: movimiento.monto,
      concepto: movimiento.concepto
    };
  }

  private sumarMovimientos(tipo: TipoMovimientoAsiento): number {
    return Math.round(this.movimientos
      .filter(movimiento => movimiento.tipo_movimiento === tipo)
      .reduce((total, movimiento) => total + Number(movimiento.monto), 0) * 10000) / 10000;
  }

  private crearMovimientoVacio(): {
    cuenta_contable: CuentaContableOption | null;
    tipo_movimiento: TipoMovimientoAsiento;
    monto: number | null;
    concepto: string;
  } {
    return {
      cuenta_contable: null,
      tipo_movimiento: 'DEBE',
      monto: null,
      concepto: ''
    };
  }

  private regresar(): void {
    this.router.navigate(['/plataformas/ssic/contabilidad/asientos_contables']);
  }

  private mostrarError(message: string, icon: 'error' | 'warning' = 'error'): void {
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
