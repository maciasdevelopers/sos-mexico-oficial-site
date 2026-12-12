import { HttpErrorResponse } from '@angular/common/http';
import { Component, Input, OnInit } from '@angular/core';
import { ActivatedRoute, Router } from '@angular/router';
import Swal from 'sweetalert2';
import {
  AsientoDetalle,
  AsientosContablesService,
  EstadoAsiento,
  TipoMovimientoAsiento
} from '../../../../../../servicios/ssic/asientos-contables.service';

@Component({
  selector: 'contab_asientos_contables_consulta',
  templateUrl: './asientos_contables_consulta.component.html',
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
    './asientos_contables_consulta.component.css'
  ]
})
export class AsientosContablesConsultaComponent implements OnInit {
  tokenAsiento: string | null = null;
  asiento: AsientoDetalle | null = null;
  loading = false;
  errorMensaje = '';

  constructor(
    private readonly asientosService: AsientosContablesService,
    private readonly router: Router
  ) {}

  @Input() set desglose_info_asiento(valor: string){
    if (valor) {
      this.tokenAsiento = valor;
      this.cargarAsiento(this.tokenAsiento);
    } else {
      this.errorMensaje = 'No se indicó el asiento que se desea consultar.';
      return;
    }
  }

  ngOnInit(): void {
  }

  get diferencia(): number {
    if (!this.asiento) return 0;
    return Number(this.asiento.total_debe) - Number(this.asiento.total_haber);
  }

  get estaCuadrado(): boolean {
    return Math.abs(this.diferencia) < 0.00005;
  }

  get movimientos(): AsientoDetalle['movimientos'] {
    return this.asiento?.movimientos || [];
  }

  getClassEstado(estado: EstadoAsiento): string {
    switch (estado) {
      case 'BORRADOR':
        return 'content_warning';
      case 'AUTORIZADO':
        return 'content_success';//content_success
      case 'CANCELADO':
        return 'content_danger';
      default:
        return 'content_info';
    }
  }

  getSeverityEstado(estado: EstadoAsiento): string {
    switch (estado) {
      case 'BORRADOR':
        return 'warn';
      case 'AUTORIZADO':
        return 'success';//success
      case 'CANCELADO':
        return 'danger';
      default:
        return 'info';
    }
  }

  getClassTipo(tipo: TipoMovimientoAsiento): string {
    return tipo === 'DEBE' ? 'tipo_debe' : 'tipo_haber';
  }

  getSeverityTipo(tipo: TipoMovimientoAsiento): string {
    return tipo === 'DEBE' ? 'success' : 'danger';
  }

  cargarAsiento(token: string): void {
    this.loading = true;
    this.errorMensaje = '';
    this.asientosService.detalleAsientoContable(token).subscribe({
      next: response => {
        this.loading = false;
        if (response.status !== 'success' || !response.asiento_contable) {
          this.errorMensaje = response.message || 'No se encontró información del asiento contable.';
          return;
        }
        this.asiento = response.asiento_contable;
      },
      error: error => {
        this.loading = false;
        this.errorMensaje = this.obtenerMensajeError(error);
        Swal.fire({
          position: 'top-end',
          icon: 'error',
          title: this.errorMensaje,
          showConfirmButton: false,
          timer: 4000
        });
      }
    });
  }

  imprimir(): void {
    window.print();
  }

  private obtenerMensajeError(error: unknown): string {
    if (error instanceof HttpErrorResponse) {
      const body = error.error as { message?: string } | null;
      return body?.message || error.message || 'Ocurrió un error al consultar el asiento.';
    }
    return 'Ocurrió un error al consultar el asiento.';
  }
}
