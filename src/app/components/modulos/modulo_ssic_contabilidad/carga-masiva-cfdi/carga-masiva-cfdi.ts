import { ChangeDetectorRef, Component, OnInit } from '@angular/core';
import { CFDIService } from '../../../../servicios/xml/cfdi.service';
import { CfdiCarga, RespuestaCarga } from '../../../../interfaces/cfdi_interface';

@Component({
  selector: 'app-carga-masiva-cfdi',
  standalone: false,
  templateUrl: './carga-masiva-cfdi.html',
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
    '../../../../styles/explain.css',
    '../../../../styles/switches.css',
    '../../../../styles/cards.css',
    '../contabilidad.css',
    './carga-masiva-cfdi.css'
  ]
})
export class CargaMasivaCFDI implements OnInit{
  origenProceso: string = 'compra';
  cargando: boolean = false;
  respuestaBackend: RespuestaCarga | null = null;
  cfdisLeidos: CfdiCarga[] = [];

  constructor(
    private cfdiServ: CFDIService,
    private cdr: ChangeDetectorRef
  ) {}

  ngOnInit(): void {
    
  }

  onFilesSelected(event: Event): void {
    const input = event.target as HTMLInputElement;
    if (!input.files || input.files.length === 0) return;

    const files = Array.from(input.files).filter(f => f.name.toLowerCase().endsWith('.xml'));
    if (files.length === 0) return;

    // Desplazamos la ejecución al siguiente microtick para evitar NG0100 durante el evento change
    Promise.resolve().then(() => {
      this.parsearArchivos(files);
    });
  }

  async parsearArchivos(files: File[]): Promise<void> {
    this.cargando = true;
    this.respuestaBackend = null;
    this.cfdisLeidos = [];
    
    // Forzamos la detección de cambios para actualizar el estado 'disabled' en los inputs inmediatamente
    this.cdr.detectChanges();

    try {
      const promesas = files.map(file => this.leerXml(file));
      const resultados = await Promise.all(promesas);

      this.cfdisLeidos = resultados.filter((item): item is CfdiCarga => item !== null);
    } catch (error) {
      console.error('Error procesando archivos XML localmente:', error);
    } finally {
      this.cargando = false;
      this.cdr.detectChanges(); // Forzamos la actualización al liberar los controles
    }
  }

  private leerXml(file: File): Promise<CfdiCarga | null> {
    return new Promise((resolve) => {
      const reader = new FileReader();

      reader.onload = (e) => {
        try {
          const xmlText = e.target?.result as string;
          const parser = new DOMParser();
          const xmlDoc = parser.parseFromString(xmlText, 'text/xml');

          if (xmlDoc.getElementsByTagName('parsererror').length > 0) {
            resolve(null);
            return;
          }

          const parsed = this.extraerDatosXml(xmlDoc);
          resolve(parsed);
        } catch {
          resolve(null);
        }
      };

      reader.onerror = () => resolve(null);
      reader.readAsText(file);
    });
  }

  private extraerDatosXml(xmlDoc: Document): CfdiCarga | null {
    const getTag = (name: string) => xmlDoc.getElementsByTagName(`cfdi:${name}`)[0] || xmlDoc.getElementsByTagName(name)[0];
    const getTimbre = () => xmlDoc.getElementsByTagName('tfd:TimbreFiscalDigital')[0] || xmlDoc.getElementsByTagName('TimbreFiscalDigital')[0];

    const comprobante = getTag('Comprobante');
    const emisor = getTag('Emisor');
    const receptor = getTag('Receptor');
    const timbre = getTimbre();

    const uuid = timbre?.getAttribute('UUID') || '';
    if (!uuid) return null;

    return {
      //comprobante
      comprob_version: comprobante?.getAttribute('Version') || '4.0',
      comprob_serie: comprobante?.getAttribute('Serie') || '',
      comprob_folio: comprobante?.getAttribute('Folio') || '',
      comprob_fecha: comprobante?.getAttribute('Fecha') || '',
      comprob_forma_pago: comprobante?.getAttribute('FormaPago') || '',
      comprob_subtotal: parseFloat(comprobante?.getAttribute('SubTotal') || '0'),
      comprob_descuento: parseFloat(comprobante?.getAttribute('Descuento') || '0'),
      comprob_moneda: comprobante?.getAttribute('Moneda') || 'MXN',
      comprob_tipo_de_cambio: parseFloat(comprobante?.getAttribute('TipoCambio') || '1'),
      comprob_total: parseFloat(comprobante?.getAttribute('Total') || '0'),
      comprob_tipo_de_comprobante: comprobante?.getAttribute('TipoDeComprobante') || 'I',
      comprob_metodo_de_pago: comprobante?.getAttribute('MetodoPago') || '',
      comprob_lugar_de_expedicion: comprobante?.getAttribute('LugarExpedicion') || '',
      comprob_no_de_certificado: comprobante?.getAttribute('NoCertificado') || '',
      comprob_sello: comprobante?.getAttribute('Sello') || '',
      comprob_certificado: comprobante?.getAttribute('Certificado') || '',
      //emisor
      emisor_rfc: emisor?.getAttribute('Rfc') || '',
      emisor_nombre: emisor?.getAttribute('Nombre') || '',
      emisor_regimen_fiscal: emisor?.getAttribute('RegimenFiscal') || '',
      //receptor
      receptor_rfc: receptor?.getAttribute('Rfc') || '',
      receptor_uso_del_cfdi: receptor?.getAttribute('UsoCFDI') || '',
      receptor_regimen_fiscal: receptor?.getAttribute('RegimenFiscalReceptor') || '',
      receptor_domicilio_fiscal: receptor?.getAttribute('DomicilioFiscalReceptor') || '',
      //complemento
      complem_uuid: uuid.trim(),
      complem_version: timbre?.getAttribute('Version') || '1.1',
      complem_fecha_timbrado: timbre?.getAttribute('FechaTimbrado') || '',
      complem_rfc_prov_certif: timbre?.getAttribute('RfcProvCertif') || '',
      complem_no_certificado_sat: timbre?.getAttribute('NoCertificadoSAT') || '',
      complem_sello_cfd: timbre?.getAttribute('SelloCFD') || '',
      complem_sello_sat: timbre?.getAttribute('SelloSAT') || ''
    };
  }

  enviarAlServidor(): void {
    if (this.cfdisLeidos.length === 0) return;

    this.cargando = true;
    this.cfdiServ.procesarLoteCFDIConciliar(this.cfdisLeidos, this.origenProceso).subscribe({
      next: (res) => {
        this.respuestaBackend = res;
        this.cargando = false;
      },
      error: (err) => {
        console.error('Error procesando lote:', err);
        this.cargando = false;
      }
    });
  }
}
