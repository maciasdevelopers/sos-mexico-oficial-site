import { ChangeDetectorRef, Component, OnDestroy, OnInit } from '@angular/core';
import { CFDIService } from '../../../../servicios/shared/integraciones/xml/cfdi.service';
import { CfdiCarga, RespuestaCarga } from '../../../../interfaces/cfdi_interface';
import { ValidatorServService } from '../../../../servicios/shared/forms/validator-serv.service';
import { Subject, takeUntil } from 'rxjs';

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
    '../../../../styles/field_header.css',
    '../../../../styles/switches.css',
    '../../../../styles/cards.css',
    '../contabilidad.css',
    './carga-masiva-cfdi.css'
  ]
})
export class CargaMasivaCFDI implements OnInit, OnDestroy {
  //catalogo genaral de CFDI
  catalogo_gral_cfdi_list: any = [];
  indicadorCFDIGral:'hoy'|'esta_semana'|'este_mes'|'mes_anterior'|'otras_fechas'|'all_partidas' = 'hoy';
  rangoCFDIGral: Date[] | undefined;
  public loading_gral:boolean = false;

  catalogo_cfdi_concil_list: any = [];
  indicadorCFDIConcil:'hoy'|'esta_semana'|'este_mes'|'mes_anterior'|'otras_fechas'|'all_partidas' = 'hoy';
  rangoCFDIConcil: Date[] | undefined;
  public loading_concil:boolean = false;

  catalogo_cfdi_diferencia_list: any = [];
  indicadorCFDIDifer:'hoy'|'esta_semana'|'este_mes'|'mes_anterior'|'otras_fechas'|'all_partidas' = 'hoy';
  rangoCFDIDifer: Date[] | undefined;
  public loading_difer:boolean = false;

  catalogo_cfdi_sin_concil_list: any = [];
  indicadorCFDISinConcil:'hoy'|'esta_semana'|'este_mes'|'mes_anterior'|'otras_fechas'|'all_partidas' = 'hoy';
  rangoCFDISinConcil: Date[] | undefined;
  public loading_sin_concil:boolean = false;

  origenProceso: string = 'compra';
  public cargando: boolean = false;
  respuestaBackend: RespuestaCarga | null = null;
  cfdisLeidos: CfdiCarga[] = [];

  conciliaciones_list: any = [];
  indicadorConciliaciones:'hoy'|'esta_semana'|'este_mes'|'mes_anterior'|'otras_fechas'|'all_partidas' = 'hoy';
  rangoConciliaciones: Date[] | undefined;
  public loading_conciliaciones:boolean = false;

  conciliaciones_desglose: any = [];
  public desglose_consil_view:boolean = false;

  private destruir$ = new Subject<void>();

  constructor(
    private cfdiServ: CFDIService,
    private validator: ValidatorServService,
    private cdr: ChangeDetectorRef
  ) {}

  ngOnInit(): void {
    this.ver_cat_gral_cfdi('hoy');
  }

  listando_gral_cfdi() {
    this.ver_cat_gral_cfdi(this.indicadorCFDIGral);
  }

  ver_cat_gral_cfdi(filtro: 'hoy'|'esta_semana'|'este_mes'|'mes_anterior'|'otras_fechas'|'all_partidas') {
    this.indicadorCFDIGral = filtro;
    let periodo_inicio = '';
    let periodo_fin = '';
    this.loading_gral = true;
    
    if (filtro == 'otras_fechas') {
      var cat_gral_cfdi_otras_fechas = document.getElementById("cat_gral_cfdi_otras_fechas");
      if (this.rangoCFDIGral && this.rangoCFDIGral.length === 2) {
        const dateInicio = this.rangoCFDIGral[0];
        const dateFin = this.rangoCFDIGral[1];
        if (dateInicio && dateFin) {
          const validacionInicio = this.validator.filtroFecha(dateInicio.toISOString().split('T')[0]);
          const validacionFin = this.validator.filtroFecha(dateFin.toISOString().split('T')[0]);
          if (validacionInicio && validacionFin) {
            periodo_inicio = dateInicio.toISOString().split('T')[0];
            periodo_fin = dateFin.toISOString().split('T')[0];
            this.validator.correctoInputRow(cat_gral_cfdi_otras_fechas);
          } else {
            this.validator.errorInputRow(cat_gral_cfdi_otras_fechas);
            return;
          }
        } else {
          this.validator.errorInputRow(cat_gral_cfdi_otras_fechas);
          return;
        }
      } else {
        this.validator.errorInputRow(cat_gral_cfdi_otras_fechas);
        return;
      }
    }
     
    this.cfdiServ.catalogoGeneralCFDI(filtro,periodo_inicio,periodo_fin).pipe(takeUntil(this.destruir$)).subscribe({
      next: (response) => {
        this.loading_gral = false;
        if (response.status === 'success') {
          this.catalogo_gral_cfdi_list = response.lista_cfdis;
          //console.log(this.catalogo_gral_cfdi_list);
          this.cdr.detectChanges(); // Forzamos detección de cambios si es necesario
        } else {
          this.catalogo_gral_cfdi_list = []; // O manejar mensaje de "sin datos"
        }
      },
      error: (err) => {
        this.loading_gral = false;
        console.error('Error al obtener la información solicitada:', err);
        this.catalogo_gral_cfdi_list = [];
      }
    });
  }

  listando_concil_cfdi() {
    this.ver_cat_concil_cfdi(this.indicadorCFDIConcil);
  }

  ver_cat_concil_cfdi(filtro: 'hoy'|'esta_semana'|'este_mes'|'mes_anterior'|'otras_fechas'|'all_partidas') {
    this.indicadorCFDIConcil = filtro;
    let periodo_inicio = '';
    let periodo_fin = '';
    this.loading_concil = true;
    
    if (filtro == 'otras_fechas') {
      var cfdi_concil_otras_fechas = document.getElementById("cfdi_concil_otras_fechas");
      if (this.rangoCFDIConcil && this.rangoCFDIConcil.length === 2) {
        const dateInicio = this.rangoCFDIConcil[0];
        const dateFin = this.rangoCFDIConcil[1];
        if (dateInicio && dateFin) {
          const validacionInicio = this.validator.filtroFecha(dateInicio.toISOString().split('T')[0]);
          const validacionFin = this.validator.filtroFecha(dateFin.toISOString().split('T')[0]);
          if (validacionInicio && validacionFin) {
            periodo_inicio = dateInicio.toISOString().split('T')[0];
            periodo_fin = dateFin.toISOString().split('T')[0];
            this.validator.correctoInputRow(cfdi_concil_otras_fechas);
          } else {
            this.validator.errorInputRow(cfdi_concil_otras_fechas);
            return;
          }
        } else {
          this.validator.errorInputRow(cfdi_concil_otras_fechas);
          return;
        }
      } else {
        this.validator.errorInputRow(cfdi_concil_otras_fechas);
        return;
      }
    }
     
    this.cfdiServ.catalogoCFDIConciliados(filtro,periodo_inicio,periodo_fin).pipe(takeUntil(this.destruir$)).subscribe({
      next: (response) => {
        this.loading_concil = false;
        if (response.status === 'success') {
          this.catalogo_cfdi_concil_list = response.lista_cfdis;
          //console.log(this.catalogo_cfdi_concil_list);
          this.cdr.detectChanges(); // Forzamos detección de cambios si es necesario
        } else {
          this.catalogo_cfdi_concil_list = []; // O manejar mensaje de "sin datos"
        }
      },
      error: (err) => {
        this.loading_concil = false;
        console.error('Error al obtener la información solicitada:', err);
        this.catalogo_cfdi_concil_list = [];
      }
    });
  }

  listando_difer_cfdi() {
    this.ver_cat_difer_cfdi(this.indicadorCFDIDifer);
  }

  ver_cat_difer_cfdi(filtro: 'hoy'|'esta_semana'|'este_mes'|'mes_anterior'|'otras_fechas'|'all_partidas') {
    this.indicadorCFDIDifer = filtro;
    let periodo_inicio = '';
    let periodo_fin = '';
    this.loading_gral = true;
    
    if (filtro == 'otras_fechas') {
      var cfdi_difer_otras_fechas = document.getElementById("cfdi_difer_otras_fechas");
      if (this.rangoCFDIDifer && this.rangoCFDIDifer.length === 2) {
        const dateInicio = this.rangoCFDIDifer[0];
        const dateFin = this.rangoCFDIDifer[1];
        if (dateInicio && dateFin) {
          const validacionInicio = this.validator.filtroFecha(dateInicio.toISOString().split('T')[0]);
          const validacionFin = this.validator.filtroFecha(dateFin.toISOString().split('T')[0]);
          if (validacionInicio && validacionFin) {
            periodo_inicio = dateInicio.toISOString().split('T')[0];
            periodo_fin = dateFin.toISOString().split('T')[0];
            this.validator.correctoInputRow(cfdi_difer_otras_fechas);
          } else {
            this.validator.errorInputRow(cfdi_difer_otras_fechas);
            return;
          }
        } else {
          this.validator.errorInputRow(cfdi_difer_otras_fechas);
          return;
        }
      } else {
        this.validator.errorInputRow(cfdi_difer_otras_fechas);
        return;
      }
    }
     
    this.cfdiServ.catalogoCFDIConciliacionDiferencia(filtro,periodo_inicio,periodo_fin).pipe(takeUntil(this.destruir$)).subscribe({
      next: (response) => {
        this.loading_concil = false;
        if (response.status === 'success') {
          this.catalogo_cfdi_diferencia_list = response.lista_cfdis;
          //console.log(this.catalogo_cfdi_diferencia_list);
          this.cdr.detectChanges(); // Forzamos detección de cambios si es necesario
        } else {
          this.catalogo_cfdi_diferencia_list = []; // O manejar mensaje de "sin datos"
        }
      },
      error: (err) => {
        this.loading_concil = false;
        console.error('Error al obtener la información solicitada:', err);
        this.catalogo_cfdi_diferencia_list = [];
      }
    });
  }

  listando_conciliaciones() {
    this.ver_cat_conciliaciones(this.indicadorConciliaciones);
  }

  ver_cat_conciliaciones(filtro: 'hoy'|'esta_semana'|'este_mes'|'mes_anterior'|'otras_fechas'|'all_partidas') {
    this.indicadorConciliaciones = filtro;
    let periodo_inicio = '';
    let periodo_fin = '';
    this.loading_conciliaciones = true;
    
    if (filtro == 'otras_fechas') {
      var conciliaciones_otras_fechas = document.getElementById("conciliaciones_otras_fechas");
      if (this.rangoConciliaciones && this.rangoConciliaciones.length === 2) {
        const dateInicio = this.rangoConciliaciones[0];
        const dateFin = this.rangoConciliaciones[1];
        if (dateInicio && dateFin) {
          const validacionInicio = this.validator.filtroFecha(dateInicio.toISOString().split('T')[0]);
          const validacionFin = this.validator.filtroFecha(dateFin.toISOString().split('T')[0]);
          if (validacionInicio && validacionFin) {
            periodo_inicio = dateInicio.toISOString().split('T')[0];
            periodo_fin = dateFin.toISOString().split('T')[0];
            this.validator.correctoInputRow(conciliaciones_otras_fechas);
          } else {
            this.validator.errorInputRow(conciliaciones_otras_fechas);
            return;
          }
        } else {
          this.validator.errorInputRow(conciliaciones_otras_fechas);
          return;
        }
      } else {
        this.validator.errorInputRow(conciliaciones_otras_fechas);
        return;
      }
    }
     
    this.cfdiServ.historicoConciliacion(filtro,periodo_inicio,periodo_fin).pipe(takeUntil(this.destruir$)).subscribe({
      next: (response) => {
        this.loading_concil = false;
        if (response.status === 'success') {
          this.conciliaciones_list = response.lista_concil;
          //console.log(this.conciliaciones_list);
          this.cdr.detectChanges(); // Forzamos detección de cambios si es necesario
        } else {
          this.conciliaciones_list = []; // O manejar mensaje de "sin datos"
        }
      },
      error: (err) => {
        this.loading_concil = false;
        console.error('Error al obtener la información solicitada:', err);
        this.conciliaciones_list = [];
      }
    });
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

  listando_cfdi_sin_conciliar() {
    this.ver_cat_difer_cfdi(this.indicadorCFDISinConcil);
  }

  ver_cat_cfdi_sin_concil(filtro: 'hoy'|'esta_semana'|'este_mes'|'mes_anterior'|'otras_fechas'|'all_partidas') {
    this.indicadorCFDISinConcil = filtro;
    let periodo_inicio = '';
    let periodo_fin = '';
    this.loading_gral = true;
    
    if (filtro == 'otras_fechas') {
      var cat_cfdi_sin_concil_otras_fechas = document.getElementById("cat_cfdi_sin_concil_otras_fechas");
      if (this.rangoCFDISinConcil && this.rangoCFDISinConcil.length === 2) {
        const dateInicio = this.rangoCFDISinConcil[0];
        const dateFin = this.rangoCFDISinConcil[1];
        if (dateInicio && dateFin) {
          const validacionInicio = this.validator.filtroFecha(dateInicio.toISOString().split('T')[0]);
          const validacionFin = this.validator.filtroFecha(dateFin.toISOString().split('T')[0]);
          if (validacionInicio && validacionFin) {
            periodo_inicio = dateInicio.toISOString().split('T')[0];
            periodo_fin = dateFin.toISOString().split('T')[0];
            this.validator.correctoInputRow(cat_cfdi_sin_concil_otras_fechas);
          } else {
            this.validator.errorInputRow(cat_cfdi_sin_concil_otras_fechas);
            return;
          }
        } else {
          this.validator.errorInputRow(cat_cfdi_sin_concil_otras_fechas);
          return;
        }
      } else {
        this.validator.errorInputRow(cat_cfdi_sin_concil_otras_fechas);
        return;
      }
    }
     
    this.cfdiServ.catalogoCFDISinConciliacion(filtro,periodo_inicio,periodo_fin).pipe(takeUntil(this.destruir$)).subscribe({
      next: (response) => {
        this.loading_concil = false;
        if (response.status === 'success') {
          this.catalogo_cfdi_sin_concil_list = response.lista_cfdis;
          //console.log(this.catalogo_cfdi_sin_concil_list);
          this.cdr.detectChanges(); // Forzamos detección de cambios si es necesario
        } else {
          this.catalogo_cfdi_sin_concil_list = []; // O manejar mensaje de "sin datos"
        }
      },
      error: (err) => {
        this.loading_concil = false;
        console.error('Error al obtener la información solicitada:', err);
        this.catalogo_cfdi_sin_concil_list = [];
      }
    });
  }

  detalle_conciliacion(concil: any) {
    this.desglose_consil_view = false;
    this.cfdiServ.desgloseConciliacion(concil.token_conciliacion).subscribe(
      response => {
        if (response.status == 'success') {
          this.conciliaciones_desglose = response.desglose_concil;
          this.desglose_consil_view = true;
        }
      },
      error => {
        console.log(error);
      }
    );
  }

  ngOnDestroy() {
    this.destruir$.next();
    this.destruir$.complete();
  }
}
