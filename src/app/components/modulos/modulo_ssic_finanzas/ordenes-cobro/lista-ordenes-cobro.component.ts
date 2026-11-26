import { Component, OnInit, ElementRef, ViewChild, AfterViewInit, inject, PLATFORM_ID, ChangeDetectorRef, effect } from '@angular/core';
import { TranslateService } from '@ngx-translate/core';
import { Chart } from 'chart.js/auto';
import { ComunicacionInternaService } from '../../../../servicios/comunicacion-interna.service';
import { SessionContextService } from '../../../../servicios/session-context';

interface SeccionOrdenCobro {
  id: string;
  etiqueta: string;
  titulo: string;
  descripcion: string;
}

@Component({
  selector: 'app-lista-ordenes-cobro',
  standalone: false,
  templateUrl: './lista-ordenes-cobro.component.html',
  styleUrls: [
    '../../../../styles/listas_ps.css',
    '../../../../styles/datatable.css',
    '../../../../styles/tabs.css',
    '../../../../styles/input_group.css',
    '../../../../styles/buttons.css',
    '../../../../styles/modals.css',
    '../../../../styles/cabecera.css',
    '../../../../styles/clientes.css',
    '../../../../styles/collapsible.css',
    '../../../../styles/encabezados.css',
    '../../../../styles/buscador.css',
    '../../../../styles/radioButtons.css',
    '../../../../styles/paginador.css',
    '../../../../styles/breadcrumb.css',
    '../../../../styles/dropdown.css',
    '../../../../styles/canvas.css',
    '../../../../styles/loading.css',
    '../../../../styles/navegador.css',
    '../../../../styles/listas_ps.css',
    '../../../../styles/landing.css',
    '../../../../styles/colores.css',
    '../../../../styles/field_header.css',
    '../../../../styles/switches.css',
    '../finanzas.css',
    './lista-ordenes-cobro.component.css'
  ]
})
export class ListaOrdenesCobroComponent {

  constructor(
    private translate: TranslateService,
    private sessionContext: SessionContextService,
    private relInterna: ComunicacionInternaService,
    private cd: ChangeDetectorRef) {
  }

  readonly secciones: [SeccionOrdenCobro, ...SeccionOrdenCobro[]] = [
    {
      id: 'general',
      etiqueta: 'General',
      titulo: 'Resumen de órdenes de cobro',
      descripcion: 'Consulta la cartera, los saldos y el avance de cobranza.'
    },
    {
      id: 'pendientes',
      etiqueta: 'Pendientes',
      titulo: 'Órdenes pendientes',
      descripcion: 'Órdenes en preparación o pendientes de autorización.'
    },
    {
      id: 'emitidas',
      etiqueta: 'Emitidas',
      titulo: 'Órdenes emitidas',
      descripcion: 'Órdenes autorizadas y enviadas a los clientes.'
    },
    {
      id: 'vencidas',
      etiqueta: 'Vencidas',
      titulo: 'Cuentas vencidas',
      descripcion: 'Saldos cuyo vencimiento ya pasó y requieren seguimiento.'
    },
    {
      id: 'concluidas',
      etiqueta: 'Concluidas',
      titulo: 'Órdenes concluidas',
      descripcion: 'Órdenes cubiertas o cerradas.'
    },
    {
      id: 'cobros',
      etiqueta: 'Cobros registrados',
      titulo: 'Cobros registrados',
      descripcion: 'Importes recibidos y aplicados a una o varias órdenes de cobro.'
    },
    {
      id: 'cfdi',
      etiqueta: 'Complementos de pago',
      titulo: 'CFDI de complemento de pago',
      descripcion: 'Consulta y administra los comprobantes asociados a cobros recibidos.'
    },
    {
      id: 'clientes',
      etiqueta: 'Clientes',
      titulo: 'Saldos por cliente',
      descripcion: 'Consulta la cartera pendiente agrupada por cliente.'
    },
    {
      id: 'anticipos',
      etiqueta: 'Anticipos',
      titulo: 'Anticipos de clientes',
      descripcion: 'Consulta anticipos recibidos y su aplicación a cuentas por cobrar.'
    }
  ];

  readonly indicadores = [
    { etiqueta: 'Por cobrar', descripcion: 'Saldo pendiente' },
    { etiqueta: 'Pendientes', descripcion: 'Por emitir o autorizar' },
    { etiqueta: 'Vencidas', descripcion: 'Requieren seguimiento' },
    { etiqueta: 'Cobrado', descripcion: 'Cobros aplicados' }
  ];

  seccionActiva = 'general';

  get seccionActual(): SeccionOrdenCobro {
    return this.secciones.find(seccion => seccion.id === this.seccionActiva) ?? this.secciones[0];
  }

  seleccionarSeccion(id: string): void {
    if (this.secciones.some(seccion => seccion.id === id)) {
      this.seccionActiva = id;
    }
  }

  cambioDeSeccion(tabIndex: string | number){
    const index_tabla = tabIndex.toString();
    switch (index_tabla) {
      case '1': this.relInterna.mensajeOrdPagoSeccionModule('seccion_op_pendientes'); break;
      case '2': this.relInterna.mensajeOrdPagoSeccionModule('seccion_op_liberadas'); break;
      case '3': this.relInterna.mensajeOrdPagoSeccionModule('seccion_op_concluidas'); break;
      case '4': this.relInterna.mensajeOrdPagoSeccionModule('seccion_op_pagos_done'); break;
      case '5': this.relInterna.mensajeOrdPagoSeccionModule('seccion_op_acreedores'); break;
      case '6': this.relInterna.mensajeOrdPagoSeccionModule('seccion_op_deudores'); break;
      case '7': this.relInterna.mensajeOrdPagoSeccionModule('seccion_op_anticipos'); break;
      default:
        break;
    }
  }
}
