import { Component, OnInit } from '@angular/core';
import { NgForm } from '@angular/forms';
import { Router } from '@angular/router';
import {
  FacturacionSatConfiguracion,
  FacturacionSatConcepto,
  FacturacionSatResultado,
  FacturacionSatService,
  FacturacionSatSolicitud
} from '../../../../../servicios/modulo_ssic_ingresos/facturacion-sat.service';

@Component({
  selector: 'app-new-fact',
  templateUrl: './new-fact.component.html',
  standalone:false,
  styleUrls: [
    '../../../../../styles/listas_ps.css',
    '../../../../../styles/datatable.css',
    '../../../../../styles/dropdown.css',
    '../../../../../styles/tabs.css',
    '../../../../../styles/input_group.css',
    '../../../../../styles/file_input.css',
    '../../../../../styles/buttons.css',
    '../../../../../styles/modals.css',
    '../../../../../styles/cabecera.css',
    '../../../../../styles/cards.css',
    '../../../../../styles/clientes.css',
    '../../../../../styles/collapsible.css',
    '../../../../../styles/row.css',
    '../../../../../styles/encabezados.css',
    '../../../../../styles/buscador.css',
    '../../../../../styles/radioButtons.css',
    '../../../../../styles/paginador.css',
    '../../../../../styles/landing.css',
    '../../ingresos.css',
    './new-fact.component.css'
  ]
})
export class NewFactComponent implements OnInit {
  configuracion: FacturacionSatConfiguracion | null = null;
  factura: FacturacionSatSolicitud;
  resultado: FacturacionSatResultado | null = null;
  error = '';
  cargando = false;
  private intentoRealizado = false;

  get totalEstimado(): number {
    return this.factura.items.reduce((totalFactura, concepto) => {
      const base = Math.max(
        0,
        Number(concepto.quantity) * Number(concepto.unit_price) - Number(concepto.discount || 0)
      );
      const impuestos = concepto.taxes.reduce((totalImpuestos, impuesto) => {
        const importe = base * Number(impuesto.rate || 0);
        return totalImpuestos + (impuesto.is_retention ? -importe : importe);
      }, 0);
      return totalFactura + base + impuestos;
    }, 0);
  }

  constructor(
    private readonly facturacionSat: FacturacionSatService,
    private readonly router: Router
  ) {
    this.factura = this.nuevaFactura();
  }

  ngOnInit(): void {
    this.facturacionSat.configuracion().subscribe({
      next: response => {
        this.configuracion = response.configuracion;
      },
      error: error => {
        this.error = error?.error?.message ?? 'No se pudo consultar la configuración del proveedor.';
      }
    });
  }

  agregarConcepto(): void {
    this.factura.items.push(this.nuevoConcepto());
  }

  quitarConcepto(indice: number): void {
    if (this.factura.items.length > 1) {
      this.factura.items.splice(indice, 1);
    }
  }

  agregarImpuesto(concepto: FacturacionSatConcepto): void {
    concepto.taxes.push({ name: 'IVA', rate: '', is_retention: false });
  }

  quitarImpuesto(concepto: FacturacionSatConcepto, indice: number): void {
    concepto.taxes.splice(indice, 1);
  }

  alEditar(): void {
    if (this.intentoRealizado) {
      this.factura.request_token = crypto.randomUUID();
      this.intentoRealizado = false;
      this.resultado = null;
    }
  }

  emitir(formulario: NgForm): void {
    if (!formulario.valid || !this.configuracion?.configured || this.cargando) {
      return;
    }

    this.error = '';
    this.cargando = true;
    this.intentoRealizado = true;
    this.facturacionSat.emitir(this.factura).subscribe({
      next: response => {
        this.resultado = response.factura;
        this.cargando = false;
      },
      error: error => {
        this.error = error?.error?.message ?? 'No fue posible emitir el CFDI. Revisa el historial antes de reintentar.';
        this.cargando = false;
      }
    });
  }

  descargarXml(): void {
    if (!this.resultado) {
      return;
    }

    this.facturacionSat.descargarXml(this.resultado.token_factura).subscribe({
      next: archivo => {
        const url = URL.createObjectURL(archivo);
        const enlace = document.createElement('a');
        enlace.href = url;
        enlace.download = `CFDI-${this.resultado?.uuid_sat}.xml`;
        enlace.click();
        URL.revokeObjectURL(url);
      },
      error: error => {
        this.error = error?.error?.message ?? 'No se pudo descargar el XML timbrado.';
      }
    });
  }

  nuevaEmision(): void {
    this.factura = this.nuevaFactura();
    this.resultado = null;
    this.error = '';
    this.intentoRealizado = false;
  }

  volverAlListado(): void {
    this.router.navigate(['/sos_inside/ingresos/solicitudes_facturacion']);
  }

  private nuevaFactura(): FacturacionSatSolicitud {
    return {
      request_token: crypto.randomUUID(),
      folio: `CF${Date.now()}`,
      serie: '',
      currency: 'MXN',
      payment_form: '03',
      payment_method: 'PUE',
      exportation: '01',
      receiver: {
        rfc: '',
        name: '',
        cfdi_use: '',
        fiscal_regime: '',
        tax_zip_code: ''
      },
      items: [this.nuevoConcepto()]
    };
  }

  private nuevoConcepto(): FacturacionSatConcepto {
    return {
      product_code: '',
      description: '',
      unit: '',
      unit_code: '',
      quantity: 1,
      unit_price: '',
      discount: 0,
      tax_object: '02',
      taxes: []
    };
  }
}
