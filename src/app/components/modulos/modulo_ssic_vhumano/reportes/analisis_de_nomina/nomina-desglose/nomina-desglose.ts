import { ChangeDetectorRef, Component, Input, OnInit } from '@angular/core';
import { NominaService } from '../../../../../../servicios/modulo_ssic_vhumano/nomina-service';
import { nominaTotalesModelo } from '../../../../../../modelos/nominas/nominaTotalesModelo';
import numeral from 'numeral';
import { CFDIService } from '../../../../../../servicios/shared/integraciones/xml/cfdi.service';
import { MessageService } from 'primeng/api';
import { nodeFromXmlElement } from '@nodecfdi/cfdi-core';
import { SessionContextService } from '../../../../../../servicios/shared/security/session-context';
import { ValidatorServService } from '../../../../../../servicios/shared/forms/validator-serv.service';
import Swal from 'sweetalert2';
import { TranslateService } from '@ngx-translate/core';

@Component({
  selector: 'vhum_desglose_de_nomina',
  standalone: false,
  templateUrl: './nomina-desglose.html',
  styleUrls: [
    '../../../../../../styles/listas_ps.css',
    '../../../../../../styles/datatable.css',
    '../../../../../../styles/tabs.css',
    '../../../../../../styles/input_group.css',
    '../../../../../../styles/buttons.css',
    '../../../../../../styles/modals.css',
    '../../../../../../styles/cabecera.css',
    '../../../../../../styles/clientes.css',
    '../../../../../../styles/collapsible.css',
    '../../../../../../styles/encabezados.css',
    '../../../../../../styles/buscador.css',
    '../../../../../../styles/radioButtons.css',
    '../../../../../../styles/paginador.css',
    '../../../../../../styles/breadcrumb.css',
    '../../../../../../styles/dropdown.css',
    '../../../../../../styles/canvas.css',
    '../../../../../../styles/loading.css',
    '../../../../../../styles/navegador.css',
    '../../../../../../styles/listas_ps.css',
    '../../../../../../styles/landing.css',
    '../../../../../../styles/colores.css',
    '../../../../../../styles/field_header.css',
    '../../../../../../styles/switches.css',
    '../../../../../../styles/cards.css',
    '../../../vhumano.css',
    './nomina-desglose.css'
  ],
})
export class NominaDesglose implements OnInit{
  public dataReporteNomina:any = [];
  nomina_desglose_dispersion: any = [];
  nomina_busqueda_filtro: any = [];
  public nomina_detalle_token: string = "";
  public nomina_totales: nominaTotalesModelo;

  public imagenEvidenciaXml: any;
  public imagenEvidenciaPdf: any;
  archivosXmlMasivos: File[] = [];
  public cargando_masiv_xml:boolean = false;
  archivosPdfMasivos: File[] = [];

  public window_info_cfdi:boolean = false;
  nomina_dispersion_trabajador: any = [];

  constructor(
    private translate: TranslateService,
    private validator: ValidatorServService,
    private primeAlerts: MessageService,
    //private relInterna: ComunicacionInternaService,
    private nominaServ: NominaService,
    //private sentinela: SentinelArkManager,
    private cfdiServ: CFDIService,
    protected readonly sessionContext: SessionContextService,
    //private _monedasServ: MonedasService,
    private cd: ChangeDetectorRef,
    //private servXlsx: DescargaExcel
  ) {
    this.nomina_totales = new nominaTotalesModelo('0.00', '0.00', '0.00', '0.00', '0.00', '0.00', '0.00', '0.00', '0.00', '0.00', '0.00', '0.00', '0.00', '0.00', '0.00', '0.00', '0.00', '0.00', '0.00', '0.00', '0.00', '0.00', '0.00', '0.00', '0.00', '0.00', '0.00', '0.00', '0.00', '0.00', '0.00', '0.00', '0.00', '0.00', '0.00');
    //,'0.00'
  }

  ngOnInit(): void {
    this.nomina_busqueda_filtro = [
      'nomina_clave',
      'nomina_empleado_token',
      'nomina_empleado_nombre',
      'nomina_dias_trabajados',
      'nomina_sueldo',
      'nomina_otras_percepciones',
      'nomina_total_percepciones',
      'nomina_neto_pagado',
      'nomina_total_en_especie',
      'nomina_salario_por_hora',
      'nomina_total_imss',
      'nomina_horas_por_dia',
      'nomina_total_isr',
      'nomina_subsidio_empleo',
      'nomina_otras_deducciones',
      'nomina_total_deducciones',
      'nomina_total_efectivo',
      'nomina_empleado_nss',
      'nomina_empleado_rfc',
      'nomina_empleado_curp',
      'nomina_salario_diario',
      'nomina_salario_integrado',
      'nomina_dias_jornada',
      'nomina_empleado_fecha_alta',
      'nomina_faltas'
    ];
  }

  @Input() set registroNominaDesglose(value: string) {
    if (value) {
      this.dataReporteNomina = value;
      this.verNominaDesglose(this.dataReporteNomina);
    }
  }

  verNominaDesglose(nomina: any) {
    this.nominaServ.nominaDesgloseDispersion(nomina.token_nominas_periodos).subscribe(
      response => {
        //console.log(response.status);
        if (response.status == 'success') {
          this.nomina_detalle_token = nomina.token_nominas_periodos;
          this.nomina_desglose_dispersion = response.desglose;
          //console.log(this.nomina_desglose_dispersion);
          this.calculaNominaTotales();
        }
      },
      error => {
        console.log(error);
      }
    )
  }

  calculaNominaTotales() {
    var totales_nomi_salario_diario = 0;
    var totales_nomi_salario_integrado = 0;
    var totales_nomi_dias_trabajados = 0;
    var totales_nomi_faltas = 0;
    var totales_nomi_sueldo = 0;
    var totales_nomi_horas_extras_dobles = 0;
    var totales_nomi_aguinaldo = 0;
    var totales_nomi_horas_extras_triples = 0;
    var totales_nomi_vacaciones = 0;
    var totales_nomi_prima_vacacional = 0;
    var totales_nomi_reparto_de_utilidades = 0;
    var totales_nomi_despensa = 0;
    var totales_nomi_premios_de_asistencia = 0;
    var totales_nomi_premios_de_puntualidad = 0;
    var totales_nomi_prima_dominical = 0;
    var totales_nomi_bno_extra_x_comision_otro_edo = 0;
    var totales_nomi_indemnizacion = 0;
    var totales_nomi_prima_de_antiguedad = 0;
    var totales_nomi_isr_ajustado_por_subsidio = 0;
    var totales_nomi_total_isr = 0;
    var totales_nomi_total_imss = 0;
    var totales_nomi_credito_fonacot = 0;
    var totales_nomi_credito_infonavit = 0;
    var totales_nomi_subsidio_empleo = 0;
    //var totales_nomi_subsidio_empleo_aplicado = 0;
    var totales_nomi_otras_percepciones = 0;
    var totales_nomi_total_percepciones = 0;
    var totales_nomi_otras_deducciones = 0;
    var totales_nomi_total_deducciones = 0;
    var totales_nomi_total_efectivo = 0;
    var totales_nomi_total_en_especie = 0;
    var totales_nomi_neto_pagado = 0;
    var totales_nomi_salario_por_hora = 0;
    var totales_nomi_horas_por_dia = 0;
    var totales_nomi_u_t_laboradas = 0;

    this.nomina_desglose_dispersion.forEach((nom: any) => {
      totales_nomi_salario_diario += parseFloat(nom.nomina_salario_diario) || 0;
      totales_nomi_salario_integrado += parseFloat(nom.nomina_salario_integrado) || 0;
      totales_nomi_dias_trabajados += parseFloat(nom.nomina_dias_trabajados) || 0;
      totales_nomi_faltas += parseFloat(nom.nomina_faltas) || 0;
      totales_nomi_sueldo += parseFloat(nom.nomina_sueldo) || 0;
      totales_nomi_horas_extras_dobles += parseFloat(nom.nomina_horas_extras_dobles) || 0;
      totales_nomi_aguinaldo += parseFloat(nom.nomina_aguinaldo) || 0;
      totales_nomi_horas_extras_triples += parseFloat(nom.nomina_horas_extras_triples) || 0;
      totales_nomi_vacaciones += parseFloat(nom.nomina_vacaciones) || 0;
      totales_nomi_prima_vacacional += parseFloat(nom.nomina_prima_vacacional) || 0;
      totales_nomi_reparto_de_utilidades += parseFloat(nom.nomina_reparto_de_utilidades) || 0;
      totales_nomi_despensa += parseFloat(nom.nomina_despensa) || 0;
      totales_nomi_premios_de_asistencia += parseFloat(nom.nomina_premios_de_asistencia) || 0;
      totales_nomi_premios_de_puntualidad += parseFloat(nom.nomina_premios_de_puntualidad) || 0;
      totales_nomi_prima_dominical += parseFloat(nom.nomina_prima_dominical) || 0;
      totales_nomi_bno_extra_x_comision_otro_edo += parseFloat(nom.nomina_bno_extra_x_comision_otro_edo) || 0;
      totales_nomi_indemnizacion += parseFloat(nom.nomina_indemnizacion) || 0;
      totales_nomi_prima_de_antiguedad += parseFloat(nom.nomina_prima_de_antiguedad) || 0;
      totales_nomi_isr_ajustado_por_subsidio += parseFloat(nom.nomina_isr_ajustado_por_subsidio) || 0;
      totales_nomi_total_isr += parseFloat(nom.nomina_total_isr) || 0;
      totales_nomi_total_imss += parseFloat(nom.nomina_total_imss) || 0;
      totales_nomi_credito_fonacot += parseFloat(nom.nomina_credito_fonacot) || 0;
      totales_nomi_credito_infonavit += parseFloat(nom.nomina_credito_infonavit) || 0;
      totales_nomi_subsidio_empleo += parseFloat(nom.nomina_subsidio_empleo) || 0;
      //totales_nomi_subsidio_empleo_aplicado += parseFloat(nom.nomina_subsidio_empleo_aplicado) || 0;
      totales_nomi_otras_percepciones += parseFloat(nom.nomina_otras_percepciones) || 0;
      totales_nomi_total_percepciones += parseFloat(nom.nomina_total_percepciones) || 0;
      totales_nomi_otras_deducciones += parseFloat(nom.nomina_otras_deducciones) || 0;
      totales_nomi_total_deducciones += parseFloat(nom.nomina_total_deducciones) || 0;
      totales_nomi_total_efectivo += parseFloat(nom.nomina_total_efectivo) || 0;
      totales_nomi_total_en_especie += parseFloat(nom.nomina_total_en_especie) || 0;
      totales_nomi_neto_pagado += parseFloat(nom.nomina_neto_pagado) || 0;
      totales_nomi_salario_por_hora += parseFloat(nom.nomina_salario_por_hora) || 0;
      totales_nomi_horas_por_dia += parseFloat(nom.nomina_horas_por_dia) || 0;
    });

    this.nomina_totales.salario_diario = numeral(totales_nomi_salario_diario).format('0,0.' + '0'.repeat(2));
    this.nomina_totales.salario_integrado = numeral(totales_nomi_salario_integrado).format('0,0.' + '0'.repeat(2));
    this.nomina_totales.dias_trabajados = totales_nomi_dias_trabajados.toString();
    this.nomina_totales.faltas = totales_nomi_faltas.toString();
    this.nomina_totales.sueldo = numeral(totales_nomi_sueldo).format('0,0.' + '0'.repeat(2));
    this.nomina_totales.horas_extras_dobles = numeral(totales_nomi_horas_extras_dobles).format('0,0.' + '0'.repeat(2));
    this.nomina_totales.aguinaldo = numeral(totales_nomi_aguinaldo).format('0,0.' + '0'.repeat(2));
    this.nomina_totales.horas_extras_triples = numeral(totales_nomi_horas_extras_triples).format('0,0.' + '0'.repeat(2));
    this.nomina_totales.vacaciones = numeral(totales_nomi_vacaciones).format('0,0.' + '0'.repeat(2));
    this.nomina_totales.prima_vacacional = numeral(totales_nomi_prima_vacacional).format('0,0.' + '0'.repeat(2));
    this.nomina_totales.reparto_de_utilidades = numeral(totales_nomi_reparto_de_utilidades).format('0,0.' + '0'.repeat(2));
    this.nomina_totales.despensa = numeral(totales_nomi_despensa).format('0,0.' + '0'.repeat(2));
    this.nomina_totales.premios_de_asistencia = numeral(totales_nomi_premios_de_asistencia).format('0,0.' + '0'.repeat(2));
    this.nomina_totales.premios_de_puntualidad = numeral(totales_nomi_premios_de_puntualidad).format('0,0.' + '0'.repeat(2));
    this.nomina_totales.prima_dominical = numeral(totales_nomi_prima_dominical).format('0,0.' + '0'.repeat(2));
    this.nomina_totales.bno_extra_x_comision_otro_edo = numeral(totales_nomi_bno_extra_x_comision_otro_edo).format('0,0.' + '0'.repeat(2));
    this.nomina_totales.indemnizacion = numeral(totales_nomi_indemnizacion).format('0,0.' + '0'.repeat(2));
    this.nomina_totales.prima_de_antiguedad = numeral(totales_nomi_prima_de_antiguedad).format('0,0.' + '0'.repeat(2));
    this.nomina_totales.isr_ajustado_por_subsidio = numeral(totales_nomi_isr_ajustado_por_subsidio).format('0,0.' + '0'.repeat(2));
    this.nomina_totales.total_isr = numeral(totales_nomi_total_isr).format('0,0.' + '0'.repeat(2));
    this.nomina_totales.total_imss = numeral(totales_nomi_total_imss).format('0,0.' + '0'.repeat(2));
    this.nomina_totales.credito_fonacot = numeral(totales_nomi_credito_fonacot).format('0,0.' + '0'.repeat(2));
    this.nomina_totales.credito_infonavit = numeral(totales_nomi_credito_infonavit).format('0,0.' + '0'.repeat(2));
    this.nomina_totales.subsidio_empleo = numeral(totales_nomi_subsidio_empleo).format('0,0.' + '0'.repeat(2));
    //this.nomina_totales.subsidio_empleo_aplicado = numeral(totales_nomi_subsidio_empleo_aplicado).format('0,0.'+'0'.repeat(2));
    this.nomina_totales.otras_percepciones = numeral(totales_nomi_otras_percepciones).format('0,0.' + '0'.repeat(2));
    this.nomina_totales.total_percepciones = numeral(totales_nomi_total_percepciones).format('0,0.' + '0'.repeat(2));
    this.nomina_totales.otras_deducciones = numeral(totales_nomi_otras_deducciones).format('0,0.' + '0'.repeat(2));
    this.nomina_totales.total_deducciones = numeral(totales_nomi_total_deducciones).format('0,0.' + '0'.repeat(2));
    this.nomina_totales.total_efectivo = numeral(totales_nomi_total_efectivo).format('0,0.' + '0'.repeat(2));
    this.nomina_totales.total_en_especie = numeral(totales_nomi_total_en_especie).format('0,0.' + '0'.repeat(2));
    this.nomina_totales.neto_pagado = numeral(totales_nomi_neto_pagado).format('0,0.' + '0'.repeat(2));
    this.nomina_totales.salario_por_hora = numeral(totales_nomi_salario_por_hora).format('0,0.' + '0'.repeat(2));
    this.nomina_totales.horas_por_dia = numeral(totales_nomi_horas_por_dia).format('0,0.' + '0'.repeat(2));
    //this.nomina_totales.u_t_laboradas
  }
  
  onSeleccionarXMLMasivo(event: Event,objeto_xml_masivo: any): void {
    const input = event.target as HTMLInputElement;
    if (!input.files || input.files.length === 0) return;
  
    const files = Array.from(input.files).filter(f => f.name.toLowerCase().endsWith('.xml'));
    if (files.length === 0) return;
  
    Promise.resolve().then(() => {
      this.parsearNominasXML(files,objeto_xml_masivo);
    });
  }

  async parsearNominasXML(files: File[],objeto_xml_masivo: any): Promise<void> {
    this.cargando_masiv_xml = true;
    this.cd.detectChanges();

    try {
      //Procesamos cada archivo de forma asíncrona secuencial o paralela
      const promesas = files.map(file => this.leerYProcesarXML(file,objeto_xml_masivo));
      await Promise.all(promesas);

      // Guardamos la lista de archivos cargados masivamente
      this.archivosXmlMasivos = files;
    
      // Verificamos si todos los trabajadores de la nómina ya tienen XML válido
      this.validarEstatusBotonGuardar();
    } catch (error) {
      console.error('Error procesando archivos XML localmente:', error);
      this.primeAlerts.add({ severity: 'error', summary: this.translate.instant('sos_mexico_informa_no_space'), detail: this.translate.instant('err_bulk_processing') });
      this.validator.errorInputRow(objeto_xml_masivo);
    } finally {
      this.cargando_masiv_xml = false;
      this.cd.detectChanges();
    }
  }

  private leerYProcesarXML(file: File,objeto_xml_masivo: any):Promise<void> {
    return new Promise((resolve) => {
      const reader = new FileReader();

      reader.onload = async (e:any) => {
        try {
          const xmlText = e.target?.result as string;
          const parser = new DOMParser();
          const xmlDoc = parser.parseFromString(xmlText,'text/xml');

          if (xmlDoc.getElementsByTagName('parsererror').length > 0) {
            this.primeAlerts.add({ severity: 'error', summary: 'SOS-México informa:', detail: `El archivo ${file.name} no es un XML válido.` });
            resolve();
            return;
          }

          // Ejecutamos la lectura interna enviando el documento parseado y el archivo
          await this.lecturaInternaXMLMasiva(xmlDoc,file,objeto_xml_masivo);
        } catch (error) {
          console.error(`Error leyendo ${file.name}:`, error);
        }
        resolve();
      };

      reader.readAsText(file);
    });
  }

  private async lecturaInternaXMLMasiva(xmlDoc: Document, file: File,objeto_xml_masivo: any): Promise<void> {
    const xmlElement:any = xmlDoc.documentElement;
    const xmlNode = nodeFromXmlElement(xmlElement);
    const childNodes = xmlNode.children();

    // 1. Extraer identificadores del XML
    const emisor_rfc = this.cfdiServ.obtenRFCEmisor(childNodes.getNodesByName("cfdi:Emisor")).toString();
    const receptor_rfc = this.cfdiServ.obtenReceptor(childNodes.getNodesByName("cfdi:Receptor")).toString();
    const complemento_UUID = this.cfdiServ.obtenComplementoUUID(childNodes.getNodesByName("cfdi:Complemento")).toString();
    const fechaInicialPago = this.cfdiServ.obtenComplementoFechaInicialPago(childNodes.getNodesByName("cfdi:Complemento")).toString();
    const fechaFinalPago = this.cfdiServ.obtenComplementoFechaFinalPago(childNodes.getNodesByName("cfdi:Complemento")).toString();

    const rfc_emp_nomina_emisor = this.sessionContext.empresa_data?.rfc_emp || "";
    const company_emp_nomina_emisor = this.sessionContext.empresa_data?.company_name_large || "";
    
    // 2. Buscar al trabajador correspondiente en el arreglo nomina_desglose_dispersion
    const disper_list = this.nomina_desglose_dispersion.find((trab: any) => 
      trab.nomina_empleado_rfc && trab.nomina_empleado_rfc.toLowerCase().trim() === receptor_rfc.toLowerCase().trim()
    );

    if (!disper_list) {
      disper_list.xml_documento_errores = `No se encontró trabajador registrado para el RFC Receptor: ${receptor_rfc}`;
      this.primeAlerts.add({ severity: 'warn', summary: 'SOS-México informa:', detail: `No se encontró trabajador registrado para el RFC Receptor: ${receptor_rfc}` });
      this.validator.errorInputRow(objeto_xml_masivo);
      return;
    }
    
    // 3. Validaciones
    const valida_cion_emisor_rfc = emisor_rfc.toLowerCase() === rfc_emp_nomina_emisor.toLowerCase();
    const valida_cion_receptor_Rfc = receptor_rfc.toLowerCase() === disper_list.nomina_empleado_rfc.toLowerCase();
    const valida_cion_periodo = disper_list.nomina_periodo_fecha_inicio === fechaInicialPago && disper_list.nomina_periodo_fecha_fin === fechaFinalPago;
    const valida_cion_UUID = !!(complemento_UUID && receptor_rfc && xmlNode.getAttribute('Total'));
    
    if (!valida_cion_emisor_rfc) {
      disper_list.xml_documento_errores = 'El rfc del emisor no coincide con el rfc de ' + company_emp_nomina_emisor + '.';
      this.primeAlerts.add({ severity: 'error', summary: 'SOS-México informa: ', detail: 'El rfc del emisor no coincide con el rfc de ' + company_emp_nomina_emisor + '.' });
      disper_list.nomina_valida_xml = 'errorXml';
      this.validator.errorInputRow(objeto_xml_masivo);
      return;
    }

    if (!valida_cion_receptor_Rfc) {
      disper_list.xml_documento_errores = 'El rfc del receptor no coincide con el rfc de ' + disper_list.nomina_empleado_nombre + '.';
      this.primeAlerts.add({ severity: 'error', summary: 'SOS-México informa: ', detail: 'El rfc del receptor no coincide con el rfc de ' + disper_list.nomina_empleado_nombre + '.' });
      disper_list.nomina_valida_xml = 'errorXml';
      this.validator.errorInputRow(objeto_xml_masivo);
      return;
    }

    if (!valida_cion_periodo) {
      disper_list.xml_documento_errores = 'Los periodos de pago del documento CFDI no coinciden';
      this.primeAlerts.add({ severity: 'error', summary: 'SOS-México informa: ', detail: 'Los periodos de pago del documento CFDI no coinciden' });
      disper_list.nomina_valida_xml = 'errorXml';
      this.validator.errorInputRow(objeto_xml_masivo);
      return;
    }

    if (!valida_cion_UUID) {
      disper_list.xml_documento_errores = 'Faltan datos para validar el CFDI en el SAT.';
      this.primeAlerts.add({ severity: 'error', summary: 'SOS-México informa: ', detail: 'Faltan datos para validar el CFDI en el SAT.' });
      disper_list.nomina_valida_xml = 'errorXml';
      this.validator.errorInputRow(objeto_xml_masivo);
      return;
    }

    const total = parseFloat(xmlNode.getAttribute('Total')).toFixed(6);
    try {
      const response:any = await this.cfdiServ.validaEstadoCFDINominas(complemento_UUID, emisor_rfc, receptor_rfc, total).toPromise();

      if (response?.status === 'success' && response?.estado === 'Vigente' && xmlNode.getAttribute('TipoDeComprobante') === "N") {
        if (response.encontrado) {
          disper_list.nomina_valida_xml = 'errorXml';
          disper_list.xml_documento_errores = `El CFDI de ${disper_list.nomina_empleado_nombre} ya está vinculado a otros procesos.`;
          this.primeAlerts.add({ severity: 'error', summary: 'SOS-México informa:', detail: `El CFDI de ${disper_list.nomina_empleado_nombre} ya está vinculado a otros procesos.` });
          this.validator.errorInputRow(objeto_xml_masivo);
          return;
        }

        disper_list.nomina_valida_xml = 'validoXml';
        disper_list.nomina_factura_xml = file; // Guardamos la referencia del archivo cargado

        // Reiniciamos y rellenamos los arreglos del objeto
        disper_list.nomina_cfdi_comprobante = [{
          "FechaContabilizacion": xmlNode.getAttribute('Fecha') || '---',
          "Version": xmlNode.getAttribute('Version') || '---',
          "Serie": xmlNode.getAttribute('Serie') || '---',
          "Folio": xmlNode.getAttribute('Folio') || '---',
          "Fecha": xmlNode.getAttribute('Fecha') || '---',
          "FormaDePago": xmlNode.getAttribute('FormaPago') || '---',
          "Subtotal": xmlNode.getAttribute('SubTotal') || '---',
          "Descuento": xmlNode.getAttribute('Descuento') || '0.00',
          "Moneda": xmlNode.getAttribute('Moneda') || '---',
          "TipoDeCambio": xmlNode.getAttribute('TipoCambio') || '1.00',
          "Total": xmlNode.getAttribute('Total') || '0.00',
          "Confirmacion": xmlNode.getAttribute('Confirmacion') || '---',
          "TipoDeComprobante": xmlNode.getAttribute('TipoDeComprobante') || '---',
          "MetodoDePago": xmlNode.getAttribute('MetodoPago') || '---',
          "LugarDeExpedicion": xmlNode.getAttribute('LugarExpedicion') || '---',
          "NoDeCertificado": xmlNode.getAttribute('NoCertificado') || '---',
          "Sello": xmlNode.getAttribute('Sello') || '---',
          "Certificado": xmlNode.getAttribute('Certificado') || '---',
        }];

        // Emisor
        disper_list.nomina_cfdi_emisor = [];
        childNodes.getNodesByName("cfdi:Emisor").forEach((child: any) => {
          disper_list.nomina_cfdi_emisor.push({
            "EmisorRfc": child.getAttribute('Rfc') || '---',
            "EmisorNombre": child.getAttribute('Nombre') || '---',
            "EmisorRegimenFiscal": child.getAttribute('RegimenFiscal') || '---',
          });
        });

        // Receptor
        disper_list.nomina_cfdi_receptor = [];
        childNodes.getNodesByName("cfdi:Receptor").forEach((child: any) => {
          disper_list.nomina_cfdi_receptor.push({
            "ReceptorRfc": child.getAttribute('Rfc') || '---', 
            "ReceptorNombre": child.getAttribute('Nombre') || '---', 
            "ReceptorUsoCFDI": child.getAttribute('UsoCFDI') || '---',
            "ReceptorRegimenFiscal": child.getAttribute('RegimenFiscalReceptor') || '---', 
            "ReceptorDomicilioFiscal": child.getAttribute('DomicilioFiscalReceptor') || '---',
          });
        });

        // Conceptos
        disper_list.nomina_cfdi_conceptos = [];
        childNodes.getNodesByName("cfdi:Conceptos").forEach((concepts: any) => {
          concepts.children().forEach((cChild: any) => {
            disper_list.nomina_cfdi_conceptos.push({
              "ClaveProdServ": cChild.getAttribute("ClaveProdServ") || "",
              "Cantidad": cChild.getAttribute("Cantidad") || "",
              "ClaveUnidad": cChild.getAttribute("ClaveUnidad") || "",
              "Descripcion": cChild.getAttribute("Descripcion") || "",
              "ValorUnitario": cChild.getAttribute("ValorUnitario") || "",
              "Importe": cChild.getAttribute("Importe") || "",
              "Descuento": cChild.getAttribute("Descuento") || "",
              "ObjetoImp": cChild.getAttribute("ObjetoImp") || "",
            });
          });
        });
        
        const nodo_cfdi_relacionados = childNodes.getNodesByName("cfdi:CfdiRelacionados");
        nodo_cfdi_relacionados.forEach((child: any) => {
          var tipoRelacion = child.getAttribute('TipoRelacion');
          var relacionados_uuid = '';
          const child_relacionados = child.children();
          child_relacionados.forEach((rChild: any) => {
            relacionados_uuid = rChild.getAttribute('CfdiRelacionado');
          });
    
          disper_list.nomina_cfdi_relacionados.push({
            tipo_de_relacion: tipoRelacion || '---',
            UUID: relacionados_uuid || '---',
          });
        });
        
        // Complemento Nómina
        disper_list.nomina_cfdi_complemento = [];
        disper_list.nomina_cfdi_nomina = [];

        childNodes.getNodesByName("cfdi:Complemento").forEach((child: any) => {
          const cNodes = child.children();
          
          cNodes.getNodesByName("tfd:TimbreFiscalDigital").forEach((timbre: any) => {
            disper_list.nomina_cfdi_complemento.push({
              "Version": timbre.getAttribute("Version") || '---',
              "UUID": timbre.getAttribute("UUID") || '---',
              "FechaTimbrado": timbre.getAttribute("FechaTimbrado") || '---',
              "RfcProvCertif": timbre.getAttribute("RfcProvCertif") || '---',
              "NoCertificadoSAT": timbre.getAttribute("NoCertificadoSAT") || '---',
              "SelloCFD": timbre.getAttribute("SelloCFD") || '---',
              "SelloSAT": timbre.getAttribute("SelloSAT") || '---'
            });
          });

          cNodes.getNodesByName("nomina12:Nomina").forEach((nomina: any) => {
            const childNomina = nomina.children();

            let nomina_emisor: any[] = [];
            childNomina.getNodesByName("nomina12:Emisor").forEach((nEmisor: any) => {
              nomina_emisor.push({ "RegistroPatronal": nEmisor.getAttribute("RegistroPatronal") });
            });

            let nomina_receptor: any[] = [];
            childNomina.getNodesByName("nomina12:Receptor").forEach((nReceptor: any) => {
              nomina_receptor.push({
                "Antiguedad": nReceptor.getAttribute("Antigüedad"),
                "Banco": nReceptor.getAttribute("Banco"),
                "ClaveEntFed": nReceptor.getAttribute("ClaveEntFed"),
                "CuentaBancaria": nReceptor.getAttribute("CuentaBancaria"),
                "Curp": nReceptor.getAttribute("Curp"),
                "Departamento": nReceptor.getAttribute("Departamento"),
                "FechaInicioRelLaboral": nReceptor.getAttribute("FechaInicioRelLaboral"),
                "NumEmpleado": nReceptor.getAttribute("NumEmpleado"),
                "NumSeguridadSocial": nReceptor.getAttribute("NumSeguridadSocial"),
                "PeriodicidadPago": nReceptor.getAttribute("PeriodicidadPago"),
                "Puesto": nReceptor.getAttribute("Puesto"),
                "RiesgoPuesto": nReceptor.getAttribute("RiesgoPuesto"),
                "SalarioBaseCotApor": nReceptor.getAttribute("SalarioBaseCotApor"),
                "SalarioDiarioIntegrado": nReceptor.getAttribute("SalarioDiarioIntegrado"),
                "Sindicalizado": nReceptor.getAttribute("Sindicalizado"),
                "TipoContrato": nReceptor.getAttribute("TipoContrato"),
                "TipoJornada": nReceptor.getAttribute("TipoJornada"),
                "TipoRegimen": nReceptor.getAttribute("TipoRegimen"),
              });
            });
            
            var nomina_percepciones: any[] = [];
            childNomina.getNodesByName("nomina12:Percepciones").forEach((nPercepciones: any) => {
              var percepciones_percepcion: any[] = [];
              const childPercepciones = nPercepciones.children();
              childPercepciones.getNodesByName("nomina12:Percepcion").forEach((pPercepcion: any) => {
                percepciones_percepcion.push({
                  "Clave": pPercepcion.getAttribute("Clave"),
                  "Concepto": pPercepcion.getAttribute("Concepto"),
                  "ImporteExento": pPercepcion.getAttribute("ImporteExento"),
                  "ImporteGravado": pPercepcion.getAttribute("ImporteGravado"),
                  "TipoPercepcion": pPercepcion.getAttribute("TipoPercepcion")
                });
              });

              nomina_percepciones.push({
                "TotalExento": nPercepciones.getAttribute("TotalExento"),
                "TotalGravado": nPercepciones.getAttribute("TotalGravado"),
                "TotalSueldos": nPercepciones.getAttribute("TotalSueldos"),
                "Percepcion": percepciones_percepcion,
              });
            });

            var nomina_deducciones: any[] = [];
            childNomina.getNodesByName("nomina12:Deducciones").forEach((nDeducciones: any) => {
              var deducciones_deduccion: any[] = [];
              const childDeducciones = nDeducciones.children();
              childDeducciones.getNodesByName("nomina12:Deduccion").forEach((dDeduccion: any) => {
                deducciones_deduccion.push({
                  "Clave": dDeduccion.getAttribute("Clave"),
                  "Concepto": dDeduccion.getAttribute("Concepto"),
                  "Importe": dDeduccion.getAttribute("Importe"),
                  "TipoDeduccion": dDeduccion.getAttribute("TipoDeduccion")
                });
              });

              nomina_deducciones.push({
                "TotalImpuestosRetenidos": nDeducciones.getAttribute("TotalImpuestosRetenidos"),
                "TotalOtrasDeducciones": nDeducciones.getAttribute("TotalOtrasDeducciones"),
                "Deduccion": deducciones_deduccion,
              });
            });

            var nomina_otros_pagos: any[] = [];
            childNomina.getNodesByName("nomina12:OtrosPagos").forEach((nOtrosPagos: any) => {
              const childOtrosPagos = nOtrosPagos.children();
              childOtrosPagos.getNodesByName("nomina12:OtroPago").forEach((nOtroPago: any) => {
                var subsidio_al_empleo: any[] = [];
                const childOtroPago = nOtroPago.children();
                childOtroPago.getNodesByName("nomina12:SubsidioAlEmpleo").forEach((nSubsidioAlEmpleo: any) => {
                  subsidio_al_empleo.push({
                    "SubsidioCausado": nSubsidioAlEmpleo.getAttribute("SubsidioCausado"),
                  });
                });

                nomina_otros_pagos.push({
                  "Clave": nOtroPago.getAttribute("Clave"),
                  "Concepto": nOtroPago.getAttribute("Concepto"),
                  "Importe": nOtroPago.getAttribute("Importe"),
                  "TipoOtroPago": nOtroPago.getAttribute("TipoOtroPago"),
                  "SubsidioAlEmpleo": subsidio_al_empleo,
                });
              });
            });

            disper_list.nomina_cfdi_nomina.push({
              "FechaFinalPago": nomina.getAttribute("FechaFinalPago") || '---',
              "FechaInicialPago": nomina.getAttribute("FechaInicialPago") || '---',
              "FechaPago": nomina.getAttribute("FechaPago") || '---',
              "NumDiasPagados": nomina.getAttribute("NumDiasPagados") || '---',
              "TipoNomina": nomina.getAttribute("TipoNomina") || '---',
              "TotalDeducciones": nomina.getAttribute("TotalDeducciones") || '---',
              "TotalOtrosPagos": nomina.getAttribute("TotalOtrosPagos") || '---',
              "TotalPercepciones": nomina.getAttribute("TotalPercepciones") || '---',
              "Version": nomina.getAttribute("Version") || '---',
              "Emisor": nomina_emisor,
              "Receptor": nomina_receptor,
              "Percepciones": nomina_percepciones,
              "Deducciones": nomina_deducciones,
              "OtrosPagos": nomina_otros_pagos,
            });
          });
        });

        this.primeAlerts.add({ severity: 'success', summary: this.translate.instant('sos_mexico_informa_no_space'), detail: this.translate.instant('cfdi_loaded_successfully_for', { name: disper_list.nomina_empleado_nombre }) });
        this.validator.correctoInputRow(objeto_xml_masivo);
      } else {
        disper_list.nomina_valida_xml = 'errorXml';
        disper_list.xml_documento_errores = `Estado inválido en SAT para el comprobante de ${disper_list.nomina_empleado_nombre}.`;
        this.primeAlerts.add({ severity: 'error', summary: 'SOS-México informa:', detail: `Estado inválido en SAT para el comprobante de ${disper_list.nomina_empleado_nombre}.` });
      }
    } catch (err) {
      console.error('Error al validar con el servidor:', err);
      disper_list.nomina_valida_xml = 'errorXml';
    }
  }
  
  private validarEstatusBotonGuardar(): void {
    //this.validaTrabCFDILoaded = this.nomina_desglose_dispersion.every((trab: any) => {
    //  return trab.nomina_valida_xml === 'validoXml';
    //});
  }

  onSeleccionarPdfMasivo(event: Event,objeto_pdf_masivo: any): void {
    const input = event.target as HTMLInputElement;
    if (!input.files || input.files.length === 0) {
      this.validator.errorInputRow(objeto_pdf_masivo);
      return;
    }

    const files = Array.from(input.files).filter(f => f.name.toLowerCase().endsWith('.pdf'));
    if (files.length === 0) return;

    this.archivosPdfMasivos = files;
    this.asociarPDFsATrabajadores(files,objeto_pdf_masivo);
  }

  private asociarPDFsATrabajadores(files: File[],objeto_pdf_masivo: any): void {
    let asignados = 0;

    files.forEach(pdfFile => {
      const pdfBaseName = this.obtenerNombreSinExtension(pdfFile.name);
      // Buscar trabajador coincidente por RFC en el nombre del archivo PDF
      const trabajador = this.nomina_desglose_dispersion.find((trab: any) => {
        if (!trab.nomina_factura_xml) return false;

        const xmlBaseName = this.obtenerNombreSinExtension(trab.nomina_factura_xml.name);
        return xmlBaseName.toLowerCase().trim() === pdfBaseName.toLowerCase().trim();
      });

      if (!trabajador) this.validator.errorInputRow(objeto_pdf_masivo);

      if (trabajador) {
        trabajador.nomina_factura_pdf = pdfFile;
        trabajador.nomina_valida_pdf = true;
        asignados++;
      }
    });

    if (asignados > 0) {
      this.validator.correctoInputRow(objeto_pdf_masivo);
      this.primeAlerts.add({ 
        severity: 'success', 
        summary: this.translate.instant('sos_mexico_informa_no_space'),
        detail: this.translate.instant('pdf_files_automatically_associated', { count: asignados })
      });
    } else {
      this.validator.errorInputRow(objeto_pdf_masivo);
      this.primeAlerts.add({ 
        severity: 'warn', 
        summary: this.translate.instant('sos_mexico_informa_no_space'),
        detail: this.translate.instant('err_no_rfc_matches_pdf_filenames')
      });
    }

    this.cd.detectChanges();
  }
  
  private obtenerNombreSinExtension(filename: string): string {
    return filename.substring(0, filename.lastIndexOf('.')) || filename;
  }

  cargaXmlDispersionIndividual(disper_list:any, e: any, objeto: any): void {
    const doc_xml = objeto.files[0];
    //console.log(doc_xml.type);
    const validacion_xml = doc_xml.size <= 2000000 && doc_xml.type == 'text/xml';
    this.imagenEvidenciaXml = validacion_xml ? doc_xml : null;
    validacion_xml ? this.lecturaInternaXMLIndividual(disper_list, objeto) : this.primeAlerts.add({ severity: 'error', summary: this.translate.instant('sos_mexico_informa'), detail: this.translate.instant('cfdi_is_invalid') });
  }

  lecturaInternaXMLIndividual(disper_list:any, objeto: any) {
    disper_list.nomina_cfdi_comprobante = [];
    if (this.imagenEvidenciaXml) {
      const reader = new FileReader();
      reader.onload = (e: any) => {
        const xmlString = e.target.result;
        const xmlDoc = new DOMParser().parseFromString(xmlString, 'text/xml');
        if (xmlDoc.getElementsByTagName('parsererror').length == 0) {
          const xmlElement: any = xmlDoc.documentElement;
          const xmlNode = nodeFromXmlElement(xmlElement);
          const childNodes = xmlNode.children();

          const emisor_Rfc = this.cfdiServ.obtenRFCEmisor(childNodes.getNodesByName("cfdi:Emisor")).toString();
          const receptor_Rfc = this.cfdiServ.obtenReceptor(childNodes.getNodesByName("cfdi:Receptor")).toString();
          const complemento_UUID = this.cfdiServ.obtenComplementoUUID(childNodes.getNodesByName("cfdi:Complemento")).toString();
          const fechaInicialPago = this.cfdiServ.obtenComplementoFechaInicialPago(childNodes.getNodesByName("cfdi:Complemento")).toString();
          const fechaFinalPago = this.cfdiServ.obtenComplementoFechaFinalPago(childNodes.getNodesByName("cfdi:Complemento")).toString();

          const rfc_emp_nomina_emisor = this.sessionContext.empresa_data?.rfc_emp || "";
          const company_emp_nomina_emisor = this.sessionContext.empresa_data?.company_name_large || "";

          const valida_cion_emisor_rfc = emisor_Rfc.toLowerCase() === rfc_emp_nomina_emisor.toLowerCase();
          const valida_cion_receptor_Rfc = receptor_Rfc.toLowerCase() === disper_list.nomina_empleado_rfc.toLowerCase();
          const valida_cion_periodo = disper_list.nomina_periodo_fecha_inicio === fechaInicialPago && disper_list.nomina_periodo_fecha_fin === fechaFinalPago;
          const valida_cion_UUID = complemento_UUID && receptor_Rfc && receptor_Rfc && xmlNode.getAttribute('Total');

          const nodo_emisor = childNodes.getNodesByName("cfdi:Emisor");
          const nodo_receptor = childNodes.getNodesByName("cfdi:Receptor");
          const nodo_conceptos = childNodes.getNodesByName("cfdi:Conceptos");
          const nodo_complemento = childNodes.getNodesByName("cfdi:Complemento");
          
          if (!valida_cion_emisor_rfc) {
            disper_list.xml_documento_errores = 'El rfc del emisor no coincide con el rfc de ' + company_emp_nomina_emisor + '.';
            this.primeAlerts.add({ severity: 'error', summary: 'SOS-México informa: ', detail: 'El rfc del emisor no coincide con el rfc de ' + company_emp_nomina_emisor + '.' });
            disper_list.nomina_valida_xml = 'errorXml';
            this.validator.errorInputRow(objeto);
            return;
          }

          if (!valida_cion_receptor_Rfc) {
            disper_list.xml_documento_errores = 'El rfc del receptor no coincide con el rfc de ' + disper_list.nomina_empleado_nombre + '.';
            this.primeAlerts.add({ severity: 'error', summary: 'SOS-México informa: ', detail: 'El rfc del receptor no coincide con el rfc de ' + disper_list.nomina_empleado_nombre + '.' });
            disper_list.nomina_valida_xml = 'errorXml';
            this.validator.errorInputRow(objeto);
            return;
          }

          if (!valida_cion_periodo) {
            disper_list.xml_documento_errores = 'Los periodos de pago del documento CFDI no coinciden';
            this.primeAlerts.add({ severity: 'error', summary: 'SOS-México informa: ', detail: 'Los periodos de pago del documento CFDI no coinciden' });
            disper_list.nomina_valida_xml = 'errorXml';
            this.validator.errorInputRow(objeto);
            return;
          }

          if (!valida_cion_UUID) {
            disper_list.xml_documento_errores = 'Faltan datos para validar el CFDI en el SAT.';
            this.primeAlerts.add({ severity: 'error', summary: 'SOS-México informa: ', detail: 'Faltan datos para validar el CFDI en el SAT.' });
            disper_list.nomina_valida_xml = 'errorXml';
            this.validator.errorInputRow(objeto);
            return;
          }

          const total = parseFloat(xmlNode.getAttribute('Total')).toFixed(6);

          this.cfdiServ.validaEstadoCFDINominas(complemento_UUID, emisor_Rfc, receptor_Rfc, total).subscribe(
            response => {
              if (response.status == 'success' && response.estado == 'Vigente' && xmlNode.getAttribute('TipoDeComprobante') == "N") {
                if (response.encontrado) {
                  this.validator.errorInputRow(objeto);
                  disper_list.xml_documento_errores = 'El documento CFDI ya se encuentra vinculado a otros procesos de nómina';
                  this.primeAlerts.add({ severity: 'error', summary: 'SOS-México informa: ', detail: 'El documento CFDI ya se encuentra vinculado a otros procesos de nómina' });
                  return;
                }

                this.validator.correctoInputRow(objeto);
                this.primeAlerts.add({ severity: 'success', summary: this.translate.instant('sos_mexico_informa'), detail: this.translate.instant('cfdi_is_valid') });
                disper_list.nomina_valida_xml = 'validoXml';

                disper_list.nomina_cfdi_comprobante.push({
                  "FechaContabilizacion": xmlNode.getAttribute('Fecha') ? xmlNode.getAttribute('Fecha') : '---',
                  "Version": xmlNode.getAttribute('Version') ? xmlNode.getAttribute('Version') : '---',
                  "Serie": xmlNode.getAttribute('Serie') ? xmlNode.getAttribute('Serie') : '---',
                  "Folio": xmlNode.getAttribute('Folio') ? xmlNode.getAttribute('Folio') : '---',
                  "Fecha": xmlNode.getAttribute('Fecha') ? xmlNode.getAttribute('Fecha') : '---',
                  "FormaDePago": xmlNode.getAttribute('FormaPago') ? xmlNode.getAttribute('FormaPago') : '---',
                  "Subtotal": xmlNode.getAttribute('SubTotal') ? xmlNode.getAttribute('SubTotal') : '---',
                  "Descuento": xmlNode.getAttribute('Descuento') ? xmlNode.getAttribute('Descuento') : '0.00',
                  "Moneda": xmlNode.getAttribute('Moneda') ? xmlNode.getAttribute('Moneda') : '---',
                  "TipoDeCambio": xmlNode.getAttribute('TipoCambio') ? xmlNode.getAttribute('TipoCambio') : '1.00',
                  "Total": xmlNode.getAttribute('Total') ? xmlNode.getAttribute('Total') : '0.00',
                  "Confirmacion": xmlNode.getAttribute('Confirmacion') ? xmlNode.getAttribute('Confirmacion') : '---',
                  "TipoDeComprobante": xmlNode.getAttribute('TipoDeComprobante') ? xmlNode.getAttribute('TipoDeComprobante') : '---',
                  "MetodoDePago": xmlNode.getAttribute('MetodoPago') ? xmlNode.getAttribute('MetodoPago') : '---',
                  "LugarDeExpedicion": xmlNode.getAttribute('LugarExpedicion') ? xmlNode.getAttribute('LugarExpedicion') : '---',
                  "NoDeCertificado": xmlNode.getAttribute('NoCertificado') ? xmlNode.getAttribute('NoCertificado') : '---',
                  "Sello": xmlNode.getAttribute('Sello') ? xmlNode.getAttribute('Sello') : '---',
                  "Certificado": xmlNode.getAttribute('Certificado') ? xmlNode.getAttribute('Certificado') : '---',
                });

                nodo_emisor.forEach((child: any) => {
                  disper_list.nomina_cfdi_emisor.push({
                    "EmisorRfc": child.getAttribute('Rfc') ? child.getAttribute('Rfc') : '---',
                    "EmisorNombre": child.getAttribute('Nombre') ? child.getAttribute('Nombre') : '---',
                    "EmisorRegimenFiscal": child.getAttribute('RegimenFiscal') ? child.getAttribute('RegimenFiscal') : '---',
                  });
                  //this.revisa_emisor_proveedor_registrado();
                });

                nodo_receptor.forEach((child: any) => {
                  disper_list.nomina_cfdi_receptor.push({
                    "ReceptorRfc": child.getAttribute('Rfc') || '---', 
                    "ReceptorNombre": child.getAttribute('Nombre') || '---', 
                    "ReceptorUsoCFDI": child.getAttribute('UsoCFDI') || '---',
                    "ReceptorRegimenFiscal": child.getAttribute('RegimenFiscalReceptor') || '---', 
                    "ReceptorDomicilioFiscal": child.getAttribute('DomicilioFiscalReceptor') || '---',
                  });
                });

                //console.log(disper_list.nomina_cfdi_comprobante);

                nodo_conceptos.forEach(concepts => {
                  var list_conceptos: any = [];
                  concepts.children().forEach((cChild: any) => {
                    list_conceptos.push({
                      "ClaveProdServ": cChild.getAttribute("ClaveProdServ") ? cChild.getAttribute("ClaveProdServ") : "",
                      "Cantidad": cChild.getAttribute("Cantidad") ? cChild.getAttribute("Cantidad") : "",
                      "ClaveUnidad": cChild.getAttribute("ClaveUnidad") ? cChild.getAttribute("ClaveUnidad") : "",
                      "Descripcion": cChild.getAttribute("Descripcion") ? cChild.getAttribute("Descripcion") : "",
                      "ValorUnitario": cChild.getAttribute("ValorUnitario") ? cChild.getAttribute("ValorUnitario") : "",
                      "Importe": cChild.getAttribute("Importe") ? cChild.getAttribute("Importe") : "",
                      "Descuento": cChild.getAttribute("Descuento") ? cChild.getAttribute("Descuento") : "",
                      "ObjetoImp": cChild.getAttribute("ObjetoImp") ? cChild.getAttribute("ObjetoImp") : "",
                    });
                  });
                  disper_list.nomina_cfdi_conceptos = list_conceptos;
                  //console.log(disper_list.nomina_cfdi_conceptos);
                });
                
                const nodo_cfdi_relacionados = childNodes.getNodesByName("cfdi:CfdiRelacionados");
                nodo_cfdi_relacionados.forEach((child: any) => {
                  var tipoRelacion = child.getAttribute('TipoRelacion');
                  var relacionados_uuid = '';
                  const child_relacionados = child.children();
                  child_relacionados.forEach((rChild: any) => {
                    relacionados_uuid = rChild.getAttribute('CfdiRelacionado');
                  });
            
                  disper_list.nomina_cfdi_relacionados.push({
                    tipo_de_relacion: tipoRelacion || '---',
                    UUID: relacionados_uuid || '---',
                  });
                });

                nodo_complemento.forEach((child: any) => {
                  const childNodes = child.children();
                  const timbreFiscalDigital = childNodes.getNodesByName("tfd:TimbreFiscalDigital");
                  timbreFiscalDigital.forEach((timbre: any) => {
                    disper_list.nomina_cfdi_complemento.push({
                      "Version": timbre.getAttribute("Version") || '---',
                      "UUID": timbre.getAttribute("UUID") ? timbre.getAttribute("UUID") : '---',
                      "FechaTimbrado": timbre.getAttribute("FechaTimbrado") ? timbre.getAttribute("FechaTimbrado") : '---',
                      "RfcProvCertif": timbre.getAttribute("RfcProvCertif") ? timbre.getAttribute("RfcProvCertif") : '---',
                      "NoCertificadoSAT": timbre.getAttribute("NoCertificadoSAT") ? timbre.getAttribute("NoCertificadoSAT") : '---',
                      "SelloCFD": timbre.getAttribute("SelloCFD") ? timbre.getAttribute("SelloCFD") : '---',
                      "SelloSAT": timbre.getAttribute("SelloSAT") ? timbre.getAttribute("SelloSAT") : '---'
                    });
                  });
                  //const timbreFDNodes = timbre.children();
                  const nomina12Nomina = childNodes.getNodesByName("nomina12:Nomina");
                  nomina12Nomina.forEach((nomina: any) => {
                    const childNomina = nomina.children();

                    var nomina_emisor: any = [];
                    const nomiEmisor = childNomina.getNodesByName("nomina12:Emisor");
                    nomiEmisor.forEach((nEmisor: any) => {
                      nomina_emisor.push({
                        "RegistroPatronal": nEmisor.getAttribute("RegistroPatronal")
                      });
                    });

                    var nomina_receptor: any = [];
                    const nomiReceptor = childNomina.getNodesByName("nomina12:Receptor");
                    nomiReceptor.forEach((nReceptor: any) => {
                      nomina_receptor.push({
                        "Antiguedad": nReceptor.getAttribute("Antigüedad"),
                        "Banco": nReceptor.getAttribute("Banco"),
                        "ClaveEntFed": nReceptor.getAttribute("ClaveEntFed"),
                        "CuentaBancaria": nReceptor.getAttribute("CuentaBancaria"),
                        "Curp": nReceptor.getAttribute("Curp"),
                        "Departamento": nReceptor.getAttribute("Departamento"),
                        "FechaInicioRelLaboral": nReceptor.getAttribute("FechaInicioRelLaboral"),
                        "NumEmpleado": nReceptor.getAttribute("NumEmpleado"),
                        "NumSeguridadSocial": nReceptor.getAttribute("NumSeguridadSocial"),
                        "PeriodicidadPago": nReceptor.getAttribute("PeriodicidadPago"),
                        "Puesto": nReceptor.getAttribute("Puesto"),
                        "RiesgoPuesto": nReceptor.getAttribute("RiesgoPuesto"),
                        "SalarioBaseCotApor": nReceptor.getAttribute("SalarioBaseCotApor"),
                        "SalarioDiarioIntegrado": nReceptor.getAttribute("SalarioDiarioIntegrado"),
                        "Sindicalizado": nReceptor.getAttribute("Sindicalizado"),
                        "TipoContrato": nReceptor.getAttribute("TipoContrato"),
                        "TipoJornada": nReceptor.getAttribute("TipoJornada"),
                        "TipoRegimen": nReceptor.getAttribute("TipoRegimen"),
                      });
                    });

                    var nomina_percepciones: any = [];
                    const nomiPercepciones = childNomina.getNodesByName("nomina12:Percepciones");
                    nomiPercepciones.forEach((nPercepciones: any) => {
                      var percepciones_percepcion: any = [];
                      const childPercepciones = nPercepciones.children();
                      const percepcionesPercepcion = childPercepciones.getNodesByName("nomina12:Percepcion");
                      percepcionesPercepcion.forEach((pPercepcion: any) => {
                        percepciones_percepcion.push({
                          "Clave": pPercepcion.getAttribute("Clave"),
                          "Concepto": pPercepcion.getAttribute("Concepto"),
                          "ImporteExento": pPercepcion.getAttribute("ImporteExento"),
                          "ImporteGravado": pPercepcion.getAttribute("ImporteGravado"),
                          "TipoPercepcion": pPercepcion.getAttribute("TipoPercepcion")
                        });
                      });

                      nomina_percepciones.push({
                        "TotalExento": nPercepciones.getAttribute("TotalExento"),
                        "TotalGravado": nPercepciones.getAttribute("TotalGravado"),
                        "TotalSueldos": nPercepciones.getAttribute("TotalSueldos"),
                        "Percepcion": percepciones_percepcion,
                      });
                    });

                    var nomina_deducciones: any = [];
                    const nomiDeducciones = childNomina.getNodesByName("nomina12:Deducciones");
                    nomiDeducciones.forEach((nDeducciones: any) => {
                      var deducciones_deduccion: any = [];
                      const childDeducciones = nDeducciones.children();
                      const deduccionesDeduccion = childDeducciones.getNodesByName("nomina12:Deduccion");
                      deduccionesDeduccion.forEach((dDeduccion: any) => {
                        deducciones_deduccion.push({
                          "Clave": dDeduccion.getAttribute("Clave"),
                          "Concepto": dDeduccion.getAttribute("Concepto"),
                          "Importe": dDeduccion.getAttribute("Importe"),
                          "TipoDeduccion": dDeduccion.getAttribute("TipoDeduccion")
                        });
                      });

                      nomina_deducciones.push({
                        "TotalImpuestosRetenidos": nDeducciones.getAttribute("TotalImpuestosRetenidos"),
                        "TotalOtrasDeducciones": nDeducciones.getAttribute("TotalOtrasDeducciones"),
                        "Deduccion": deducciones_deduccion,
                      });
                    });

                    var nomina_otros_pagos: any = [];
                    const nomiOtrosPagos = childNomina.getNodesByName("nomina12:OtrosPagos");
                    nomiOtrosPagos.forEach((nOtrosPagos: any) => {
                      const childOtrosPagos = nOtrosPagos.children();
                      const nomiOtroPago = childOtrosPagos.getNodesByName("nomina12:OtroPago");
                      nomiOtroPago.forEach((nOtroPago: any) => {
                        var subsidio_al_empleo: any = [];
                        const childOtroPago = nOtroPago.children();
                        const nomiSubsidioAlEmpleo = childOtroPago.getNodesByName("nomina12:SubsidioAlEmpleo");

                        nomiSubsidioAlEmpleo.forEach((nSubsidioAlEmpleo: any) => {
                          subsidio_al_empleo.push({
                            "SubsidioCausado": nSubsidioAlEmpleo.getAttribute("SubsidioCausado"),
                          });
                        });

                        nomina_otros_pagos.push({
                          "Clave": nOtroPago.getAttribute("Clave"),
                          "Concepto": nOtroPago.getAttribute("Concepto"),
                          "Importe": nOtroPago.getAttribute("Importe"),
                          "TipoOtroPago": nOtroPago.getAttribute("TipoOtroPago"),
                          "SubsidioAlEmpleo": subsidio_al_empleo,
                        });
                      });
                    });

                    disper_list.nomina_cfdi_nomina.push(
                      {
                        "FechaFinalPago": nomina.getAttribute("FechaFinalPago") ? nomina.getAttribute("FechaFinalPago") : '---',
                        "FechaInicialPago": nomina.getAttribute("FechaInicialPago") ? nomina.getAttribute("FechaInicialPago") : '---',
                        "FechaPago": nomina.getAttribute("FechaPago") ? nomina.getAttribute("FechaPago") : '---',
                        "NumDiasPagados": nomina.getAttribute("NumDiasPagados") ? nomina.getAttribute("NumDiasPagados") : '---',
                        "TipoNomina": nomina.getAttribute("TipoNomina") ? nomina.getAttribute("TipoNomina") : '---',
                        "TotalDeducciones": nomina.getAttribute("TotalDeducciones") ? nomina.getAttribute("TotalDeducciones") : '---',
                        "TotalOtrosPagos": nomina.getAttribute("TotalOtrosPagos") ? nomina.getAttribute("TotalOtrosPagos") : '---',
                        "TotalPercepciones": nomina.getAttribute("TotalPercepciones") ? nomina.getAttribute("TotalPercepciones") : '---',
                        "Version": nomina.getAttribute("Version") ? nomina.getAttribute("Version") : '---',
                        "Emisor": nomina_emisor,
                        "Receptor": nomina_receptor,
                        "Percepciones": nomina_percepciones,
                        "Deducciones": nomina_deducciones,
                        "OtrosPagos": nomina_otros_pagos,
                      }
                    );
                  });
                });

                //console.log(disper_list.nomina_cfdi_nomina);
                //console.log(disper_list.nomina_cfdi_complemento);
                disper_list.nomina_factura_xml = this.imagenEvidenciaXml;
                //console.log(disper_list);
              } else {
                this.validator.errorInputRow(objeto);
                this.primeAlerts.add({ severity: 'error', summary: this.translate.instant('sos_mexico_informa'), detail: this.translate.instant('err_missing_data_sat_cfdi_validation') });
              }
            },
            error => {
              console.log(error);
            }
          );
        } else {
          disper_list.nomina_valida_xml = 'errorXml';
          disper_list.xml_documento_errores = 'CFDI es inválido.';
          this.primeAlerts.add({ severity: 'error', summary: 'SOS-México informa: ', detail: 'CFDI es inválido.' });
          this.validator.errorInputRow(objeto);
        }
      };
      reader.readAsText(this.imagenEvidenciaXml);
    } else {
      this.validator.errorInputRow(objeto);
    }
  }

  escanPdfDispersionIndividual(disper_list:any, e: any, objeto: any): void {
    const doc_pdf = objeto.files[0];
    const validacion_pdf = doc_pdf.size <= 2000000 && (doc_pdf.type == 'application/pdf');
    this.imagenEvidenciaPdf = validacion_pdf ? doc_pdf : null;
    validacion_pdf ? this.validator.correctoInputRow(objeto) : this.validator.errorInputRow(objeto);
    if (validacion_pdf) {
      disper_list.nomina_factura_pdf = this.imagenEvidenciaPdf;
    } else {
      let mensajeError = '';
      if (doc_pdf.size > 2000000) mensajeError = this.translate.instant('err_file_exceeds_2mb');
      if (doc_pdf.type != 'application/pdf') mensajeError = this.translate.instant('err_file_must_be_pdf');
      this.primeAlerts.add({ severity: 'error', summary: this.translate.instant('sos_mexico_informa'), detail: mensajeError });
    }
  }

  deletePdfCompra(): void {
    this.imagenEvidenciaPdf = null;
  }

  habilitaBtnInfoCFDI(disper_list:any):boolean{
    return disper_list.nomina_valida_xml == 'validoXml' && disper_list.nomina_cfdi_comprobante.length > 0 && disper_list.nomina_cfdi_emisor.length > 0 && 
      disper_list.nomina_cfdi_receptor.length > 0 && disper_list.nomina_cfdi_conceptos.length > 0 && disper_list.nomina_cfdi_complemento.length > 0 && disper_list.nomina_cfdi_nomina.length > 0;
  }

  veInfoCFDI(disper_list:any){
    this.window_info_cfdi = true;
    this.nomina_dispersion_trabajador = disper_list ? [disper_list] : [];
    //console.log(this.nomina_dispersion_trabajador);
  }

  keepOrder = (a: any, b: any): number => {
    return 0;
  }

  formatLabel(key: string): string {
    return key.replace(/_/g, ' ').replace(/\b\w/g, l => l.toUpperCase());
  }

  get validaTrabCFDILoaded(): boolean {
    const desg = this.nomina_desglose_dispersion.filter((row: any) => row.nomina_factura_doc_xml === null && row.nomina_factura_doc_pdf === null && row.nomina_factura_xml !== null && row.nomina_factura_pdf !== null);
    return desg.length > 0 ? true : false;
  }

  cargaNominaCFDIS(token_nominas_periodos: string): void {
    Swal.fire({
      title: this.translate.instant("swal_attenc"),
      text: this.translate.instant("swal_insert"),
      icon: 'warning',
      confirmButtonColor: '#388E3C',
      confirmButtonText: this.translate.instant("swal_yes_insert"),
      showCancelButton: true,
      cancelButtonColor: '#D32F2F',
      cancelButtonText: this.translate.instant("swal_cancel"),
    }).then((result) => {
      if (result.isConfirmed) {
        const trabajadoresConCfdi = this.nomina_desglose_dispersion.filter(
          (trab: any) => trab.nomina_valida_xml === 'validoXml' && trab.nomina_factura_xml instanceof File && trab.nomina_factura_pdf instanceof File
        );
      
        if (trabajadoresConCfdi.length === 0) {
          this.primeAlerts.add({
            severity: 'warn',
            summary: this.translate.instant('sos_mexico_informa_no_space'),
            detail: this.translate.instant('err_no_valid_cfdi_receipts_to_send')
          });
          return;
        }
        
        this.cd.detectChanges();

        let nominas_facts = this.nomina_desglose_dispersion.filter((row: any) => row.nomina_factura_xml !== null && row.nomina_factura_pdf !== null);
        this.nominaServ.carga_cfdi_nominas(token_nominas_periodos, trabajadoresConCfdi).subscribe({
          next: (response: any) => {
            let translate_response = this.translate.instant(response.message);
            if (response?.status === 'success' || response?.code === 200) {
              this.primeAlerts.add({
                severity: 'success',
                summary: this.translate.instant('sos_mexico_informa_no_space'),
                detail: translate_response || this.translate.instant('cfdi_processed_and_saved_successfully')
              });
              // Recargar o actualizar el listado
              this.verNominaDesglose(this.dataReporteNomina);
            } else {
              this.primeAlerts.add({
                severity: 'error',
                summary: this.translate.instant('sos_mexico_informa_no_space'),
                detail: translate_response || this.translate.instant('err_detail_processing_info')
              });
            }
            this.cd.detectChanges();
          },
          error: (err: any) => {
            console.error('Error al enviar CFDI a Laravel:', err);
            this.primeAlerts.add({
              severity: 'error',
              summary: this.translate.instant('sos_mexico_informa_no_space'),
              detail: this.translate.instant('err_server_communication')
            });
            this.cd.detectChanges();
          }
        });
      }
    });
  }
}
