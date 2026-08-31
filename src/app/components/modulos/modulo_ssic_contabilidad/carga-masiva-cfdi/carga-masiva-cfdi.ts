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
      uuid: uuid.trim(),
      total: parseFloat(comprobante?.getAttribute('Total') || '0'),
      subtotal: parseFloat(comprobante?.getAttribute('SubTotal') || '0'),
      descuento: parseFloat(comprobante?.getAttribute('Descuento') || '0'),
      fecha: comprobante?.getAttribute('Fecha') || '',
      version: comprobante?.getAttribute('Version') || '4.0',
      serie: comprobante?.getAttribute('Serie') || '',
      folio: comprobante?.getAttribute('Folio') || '',
      formaPago: comprobante?.getAttribute('FormaPago') || '',
      metodoPago: comprobante?.getAttribute('MetodoPago') || '',
      moneda: comprobante?.getAttribute('Moneda') || 'MXN',
      tipoCambio: parseFloat(comprobante?.getAttribute('TipoCambio') || '1'),
      tipoComprobante: comprobante?.getAttribute('TipoDeComprobante') || 'I',
      lugarExpedicion: comprobante?.getAttribute('LugarExpedicion') || '',
      noCertificado: comprobante?.getAttribute('NoCertificado') || '',
      sello: comprobante?.getAttribute('Sello') || '',
      certificado: comprobante?.getAttribute('Certificado') || '',
      rfcEmisor: emisor?.getAttribute('Rfc') || '',
      regimenEmisor: emisor?.getAttribute('RegimenFiscal') || '',
      rfcReceptor: receptor?.getAttribute('Rfc') || '',
      usoCfdiReceptor: receptor?.getAttribute('UsoCFDI') || '',
      regimenReceptor: receptor?.getAttribute('RegimenFiscalReceptor') || '',
      domicilioReceptor: receptor?.getAttribute('DomicilioFiscalReceptor') || '',
      versionTimbre: timbre?.getAttribute('Version') || '1.1',
      fechaTimbrado: timbre?.getAttribute('FechaTimbrado') || '',
      rfcProvCertif: timbre?.getAttribute('RfcProvCertif') || '',
      noCertificadoSAT: timbre?.getAttribute('NoCertificadoSAT') || '',
      selloCFD: timbre?.getAttribute('SelloCFD') || '',
      selloSAT: timbre?.getAttribute('SelloSAT') || ''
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
