import { HttpErrorResponse } from '@angular/common/http';
import { Component, OnInit } from '@angular/core';
import { Router } from '@angular/router';
import { TableLazyLoadEvent } from 'primeng/table';
import Swal from 'sweetalert2';
import {
  AsientoListItem,
  AsientosContablesService,
  EstadoAsiento,
  TipoPolizaOption
} from '../../../../../../servicios/modulo_ssic_contabilidad/asientos-contables.service';

@Component({
  selector: 'app-asientos-contables-lista',
  templateUrl: './asientos_contables_lista.component.html',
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
    './asientos_contables_lista.component.css'
  ]
})
export class AsientosContablesListaComponent implements OnInit {
  listaAsientos: AsientoListItem[] = [];
  tiposPoliza: TipoPolizaOption[] = [];
  fecha_inicio = '';
  fecha_fin = '';
  tipo_poliza = '';
  loading = false;
  errorMensaje = '';
  totalRecords = 0;
  rows = 10;
  first = 0;

  contVerVentanaRegistro:boolean = false;
  contVerVentanaConfiguracion:boolean = false;
  
  contVerVentanaDetalleAsiento:boolean = false;
  detalleAsientoToken:string = "";
  detalleAsientoFolio:string = "";

  constructor(
    private readonly asientosService: AsientosContablesService,
    private readonly router: Router
  ) {}

  ngOnInit(): void {
    this.cargarTiposPoliza();
  }

  cargarTiposPoliza(): void {
    this.asientosService.catalogoTiposPoliza().subscribe({
      next: response => {
        if (response.status === 'success' && response.tipos_poliza) {
          this.tiposPoliza = response.tipos_poliza;
        } else {
          this.mostrarError(response.message || 'No se pudieron cargar los tipos de póliza.');
        }
      },
      error: error => this.mostrarError(this.obtenerMensajeError(error))
    });
  }

  onLazyLoad(event: TableLazyLoadEvent): void {
    const rows = event.rows || this.rows;
    const first = event.first || 0;
    this.buscarAsientos(Math.floor(first / rows) + 1, rows);
  }

  buscarAsientos(page = 1, perPage = this.rows): void {
    this.loading = true;
    this.errorMensaje = '';
    this.rows = perPage;
    this.first = (page - 1) * perPage;

    this.asientosService.listaAsientosContables(
      this.fecha_inicio,
      this.fecha_fin,
      this.tipo_poliza,
      page,
      perPage
    ).subscribe({
      next: response => {
        this.loading = false;
        if (response.status !== 'success') {
          this.listaAsientos = [];
          this.totalRecords = 0;
          this.mostrarError(response.message || 'No se pudieron cargar los asientos contables.');
          return;
        }
        this.listaAsientos = response.asientos_contables || [];
        this.totalRecords = response.pagination?.total || 0;
      },
      error: error => {
        this.loading = false;
        this.listaAsientos = [];
        this.totalRecords = 0;
        this.mostrarError(this.obtenerMensajeError(error));
      }
    });
  }

  buscarDesdeFiltros(): void {
    this.buscarAsientos(1, this.rows);
  }

  limpiarFiltros(): void {
    this.fecha_inicio = '';
    this.fecha_fin = '';
    this.tipo_poliza = '';
    this.buscarAsientos(1, this.rows);
  }

  verDetalle(asiento: any): void {
    this.contVerVentanaDetalleAsiento = true;
    this.detalleAsientoToken = asiento.token_asiento;
    this.detalleAsientoFolio = asiento.folio;
    //this.router.navigate(['/plataformas/ssic/contabilidad/asientos_contables_consulta', token_asiento]);
  }

  configurarReglas(): void {
    this.router.navigate(['/plataformas/ssic/contabilidad/asientos_contables_configuracion']);
  }

  editarAsiento(token_asiento: string): void {
    this.router.navigate(['/plataformas/ssic/contabilidad/asientos_contables_registro', token_asiento]);
  }

  eliminarAsiento(token_asiento: string): void {
    Swal.fire({
      title: '¿Está seguro de eliminar este asiento contable?',
      text: 'Solo se pueden eliminar asientos en borrador.',
      icon: 'warning',
      showCancelButton: true,
      confirmButtonColor: '#388E3C',
      cancelButtonColor: '#D32F2F',
      confirmButtonText: 'Sí, eliminar',
      cancelButtonText: 'Cancelar'
    }).then(result => {
      if (!result.isConfirmed) return;

      this.asientosService.eliminarAsientoContable(token_asiento).subscribe({
        next: response => {
          if (response.status === 'success') {
            Swal.fire({
              position: 'center',
              icon: 'success',
              title: response.message || 'Asiento eliminado correctamente',
              showConfirmButton: false,
              timer: 2500
            });
            this.buscarAsientos(Math.floor(this.first / this.rows) + 1, this.rows);
          } else {
            this.mostrarError(response.message || 'No se pudo eliminar el asiento.');
          }
        },
        error: error => this.mostrarError(this.obtenerMensajeError(error))
      });
    });
  }

  autorizarAsiento(token_asiento: string): void {
    Swal.fire({
      title: '¿Autorizar este asiento contable?',
      text: 'Una vez autorizado no podrá modificarse.',
      icon: 'warning',
      showCancelButton: true,
      confirmButtonColor: '#388E3C',
      cancelButtonColor: '#D32F2F',
      confirmButtonText: 'Sí, autorizar',
      cancelButtonText: 'Cancelar'
    }).then(result => {
      if (!result.isConfirmed) return;

      this.asientosService.autorizarAsientoContable(token_asiento).subscribe({
        next: response => {
          if (response.status === 'success') {
            Swal.fire({
              position: 'center',
              icon: 'success',
              title: response.message || 'Asiento autorizado correctamente',
              showConfirmButton: false,
              timer: 2500
            });
            this.buscarAsientos(Math.floor(this.first / this.rows) + 1, this.rows);
          } else {
            this.mostrarError(response.message || 'No se pudo autorizar el asiento.');
          }
        },
        error: error => this.mostrarError(this.obtenerMensajeError(error))
      });
    });
  }

  revertirAsiento(token_asiento: string): void {
    const hoy = new Date();
    const fechaActual = [
      hoy.getFullYear(),
      String(hoy.getMonth() + 1).padStart(2, '0'),
      String(hoy.getDate()).padStart(2, '0')
    ].join('-');

    Swal.fire({
      title: 'Crear asiento de reversa',
      html: `<label for="fecha-reversa">Fecha contable</label>
        <input id="fecha-reversa" type="date" class="swal2-input" value="${fechaActual}">
        <label for="motivo-reversa">Motivo</label>
        <textarea id="motivo-reversa" class="swal2-textarea"
          placeholder="Indique el motivo de la reversa"></textarea>`,
      icon: 'warning',
      showCancelButton: true,
      confirmButtonText: 'Crear reversa',
      cancelButtonText: 'Cancelar',
      preConfirm: () => {
        const fecha = (document.getElementById('fecha-reversa') as HTMLInputElement).value;
        const motivo = (document.getElementById('motivo-reversa') as HTMLTextAreaElement).value.trim();
        if (!fecha || !motivo) {
          Swal.showValidationMessage('La fecha y el motivo son obligatorios.');
          return;
        }
        return { fecha, motivo };
      }
    }).then(result => {
      if (!result.isConfirmed || !result.value) return;

      this.asientosService.revertirAsientoContable(
        token_asiento,
        result.value.fecha,
        result.value.motivo
      ).subscribe({
        next: response => {
          if (response.status !== 'success') {
            this.mostrarError(response.message || 'No se pudo crear el asiento de reversa.');
            return;
          }
          Swal.fire({
            position: 'center',
            icon: 'success',
            title: response.message || 'Reversa creada correctamente',
            showConfirmButton: false,
            timer: 2500
          });
          this.buscarAsientos(Math.floor(this.first / this.rows) + 1, this.rows);
        },
        error: error => this.mostrarError(this.obtenerMensajeError(error))
      });
    });
  }

  getSeverityEstado(estado: EstadoAsiento): string {
    switch (estado) {
      case 'BORRADOR':
        return 'warn';
      case 'AUTORIZADO':
        return 'success';
      case 'CANCELADO':
        return 'danger';
      default:
        return 'info';
    }
  }

  formatDate(date: string | null): string {
    if (!date) return '';
    return date.substring(0, 10);
  }

  private mostrarError(message: string): void {
    this.errorMensaje = message;
    Swal.fire({
      position: 'top-end',
      icon: 'error',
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
