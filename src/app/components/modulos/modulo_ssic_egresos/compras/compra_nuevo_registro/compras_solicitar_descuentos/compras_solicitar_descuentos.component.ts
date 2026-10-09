import { ChangeDetectorRef, Component, OnInit } from '@angular/core';
import { ValidatorServService } from '../../../../../../servicios/validator-serv.service';
import { MessageService } from 'primeng/api';
import { TranslateService } from '@ngx-translate/core';
import { CFDIService } from '../../../../../../servicios/xml/cfdi.service';
import { Subject } from 'rxjs';
import { nodeFromXmlElement } from '@nodecfdi/cfdi-core';
import { SessionContextService } from '../../../../../../servicios/session-context';
import numeral from 'numeral';
import { MonedasService } from '../../../../../../servicios/monedas.service';

@Component({
  selector: 'app_interno_egresos_compras_descuentos_solicitar',
  standalone: false,
  
  templateUrl: './compras_solicitar_descuentos.component.html',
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
    '../../../../../../styles/explain.css',
    '../../../../../../styles/switches.css',
    '../../../../../../styles/cfdi.css',
    '../../../egresos.css',
    './compras_solicitar_descuentos.component.css'
  ]
})
export class ComprasSolicitarDescuentosComponent implements OnInit{
  public descuento_fecha_contab:string = ""; 

  public cargandoXml:boolean = false;
  public resultXml: string = '';
  public documentoCFDIXml: any;
  documentoCFDIXmlName: string = '';

  //monedas
  catalogo_monedas_api: any = [];

  //cfdi:Comprobante
  dataCFDI_comprobante_obj: any = {};
  public dataCFDI_comprobante_TipoComprobante: string = '';
  public dataCFDI_comprobante_TipoCambio: string = '1.00';
  public dataCFDI_comprobante_Moneda: string = '';
  public dataCFDI_comprobante_MoneDecimales: number = 2;
  public dataCFDI_comprobante_Total: string = '';
  public dataCFDI_comprobante_formaPago: string = '';
  public dataCFDI_comprobante_MetodoPago: string = '';

  //dataCFDIRelacionados:any = [];
  dataCFDIRelacionados_obj: any = {};

  //cfdi:Comprobante//cfdi:Emisor
  dataCFDIEmisor_obj: any = {};
  dataEmisor: any = [];
  public dataCFDI_emisor_rfc: string = '';
  public dataCFDI_emisor_token: string = '';

  //cfdi:Comprobante//cfdi:Receptor
  dataCFDIReceptor_obj: any = {};
  public dataCFDI_receptor_Rfc: string = '';
  public dataCFDI_receptor_UsoCFDI: string = '';

  //cfdi:Comprobante//cfdi:Conceptos'
  dataCFDI_conceptos: any = [];
  dataCFDIBuscarConcepto: any = [];

  //impuestos //cfdi:Comprobante/cfdi:Impuestos
  public dataCFDI_impuestos_retenidos_total: number = 0;
  dataCFDI_impuestos_retenidos_lista: any = [];
  public dataCFDI_impuestos_trasladados_total: number = 0;
  dataCFDI_impuestos_trasladados_lista: any = [];

  //cfdi:Comprobante//cfdi:Complemento//t:TimbreFiscalDigital
  dataCFDIComplemento_obj: any = {};
  dataCFDIComplemento_pagos_obj: any = {};
  public dataCFDI_complemento_UUID: string = '';
  public dataCFDI_complemento_SelloCFD: string = '';

  public compra_subtotal: string = '0.00';
  public compra_descuento: string = '0.00';
  public compra_retenciones: string = '0.00';
  public compra_traslados: string = '0.00';
  public compra_total: string = '0.00';

  //Factura CFDI (PDF)
  public documentoCFDIPdf: any;
  documentoCFDIPdfName: string = '';

  //verificacion de comprobante
  public documentoCFDISATPdf: any;
  documentoCFDISATPdfName: string = '';

  //extras
  public vinculacion_observaciones: string = '';

  private destruir$ = new Subject<void>();

  constructor(
    private validator: ValidatorServService,
    private translate: TranslateService,
    private cd: ChangeDetectorRef,
    private cfdiServ: CFDIService,
    private _monedasServ: MonedasService,
    private sessionContext: SessionContextService,
    private primeAlerts: MessageService
  ){}

  ngOnInit(): void {
    this.monedasCatalogoApi();
    //this.getRespuestaRegistroINVENT();
    //this.getRespuestaProveedorServicios();
    //this.getRespuestaRegistroPago();
    //this.getRespuestaRegistroEstablecimiento();
    //this.getRespuestaRegistroProveed();
  }

  keepOrder = (a: any, b: any): number => {
    return 0;
  }

  formatLabel(key: string): string {
    return key.replace(/_/g, ' ').replace(/\b\w/g, l => l.toUpperCase());
  }

  monedasCatalogoApi() {
    this._monedasServ.getApiMonedasCatalogo().subscribe(
      response => {
        if (response.status == 'success') {
          this.catalogo_monedas_api = response.monedas;
          console.log(this.catalogo_monedas_api);
        }
      }
    )
  }

  private disparaErrorLocal(objeto: any,xml_input:any, mensaje: string) {
    this.primeAlerts.add({ severity: 'error', summary: this.translate.instant('sos_mexico_informa'), detail: mensaje });
    this.validator.errorInputRow(xml_input);
    this.resultXml = 'errorXml';
  }

  private leerXmlAsText(file: File): Promise<string> {
    return new Promise((resolve, reject) => {
      const reader = new FileReader();
      reader.onload = (e) => resolve(e.target?.result as string);
      reader.onerror = (e) => reject(e);
      reader.readAsText(file);
    });
  }

  abrirPaginaSAT() {
    const total = parseFloat(this.dataCFDI_comprobante_Total).toFixed(6);
    const urlSAT = `https://verificacfdi.facturaelectronica.sat.gob.mx/default.aspx?id=${this.dataCFDI_complemento_UUID}&re=${this.dataCFDI_emisor_rfc}&rr=${this.dataCFDI_receptor_Rfc}&tt=${total}&fe=${this.dataCFDI_complemento_SelloCFD.slice(-8)}`;
    // Características de la ventana
    const features = 'popup=true,width=1000,height=800,left=200,top=100,resizable=yes,scrollbars=yes';
    // "_blank" garantiza que se abre una ventana/pestaña nueva
    const nuevaVentana = window.open(urlSAT, '_blank', features);
  }

  select_fecha_contabilizacion(event: any): void {
    const validacion_xml = event.value != "" && this.validator.filtroFecha(event.value);
    this.descuento_fecha_contab = validacion_xml ? event.value : '';
    validacion_xml ? this.validator.correctoInputRow(event) : this.validator.errorInputRow(event);
  }

  llenaCfdiRelacionados(cfdi_relacionados: any) {
    cfdi_relacionados.forEach((child: any) => {
      var tipoRelacion = child.getAttribute('TipoRelacion');
      var relacionados_uuid = '';
      const child_relacionados = child.children();
      child_relacionados.forEach((rChild: any) => {
        relacionados_uuid = rChild.getAttribute('CfdiRelacionado');
      });

      this.dataCFDIRelacionados_obj = {
        tipo_de_relacion: tipoRelacion || '---',
        UUID: relacionados_uuid || '---',
      };
    });
  }

  obtenEmisor(nodo_emisor: any) {
    nodo_emisor.forEach((child: any) => {
      this.dataCFDIEmisor_obj = {
        rfc_del_emisor: child.getAttribute('Rfc') || '---',
        nombre_del_emisor: child.getAttribute('Nombre') || '---',
        regimen_fiscal_del_emisor: child.getAttribute('RegimenFiscal') || '---',
      };
    });
  }

  obtenReceptor(nodo_receptor: any) {
    nodo_receptor.forEach((child: any) => {
      this.dataCFDIReceptor_obj = {
        rfc_del_receptor: child.getAttribute('Rfc') || '---',
        uso_del_cfdi: child.getAttribute('UsoCFDI') || '---',
      };
      this.dataCFDI_receptor_UsoCFDI = child.getAttribute('UsoCFDI');
    });
  }

  obtenUUID(nodo_complemento:any) {
    nodo_complemento.forEach((child: any) => {
      const raiz_complemento: any = child.children();
      console.log(raiz_complemento)
      const nodo_timbre_fiscal = raiz_complemento.getNodesByName("tfd:TimbreFiscalDigital");
      nodo_timbre_fiscal.forEach((rChild: any) => {
        this.dataCFDIComplemento_obj = {
          Version: rChild.getAttribute("Version") || '---',
          UUID: rChild.getAttribute("UUID") || '---',
          FechaTimbrado: rChild.getAttribute("FechaTimbrado") || '---',
          RfcProvCertif: rChild.getAttribute("RfcProvCertif") || '---',
          NoCertificadoSAT: rChild.getAttribute("NoCertificadoSAT") || '---',
          SelloCFD: rChild.getAttribute("SelloCFD") || '---',
          SelloSAT: rChild.getAttribute("SelloSAT") || '---',
        };
      });

      const nodo_carta_aporte = raiz_complemento.getNodesByName("cartaporte31:CartaPorte");
      nodo_carta_aporte.forEach((rcp: any) => {
        const raiz_cporte: any = rcp.children();
        let raiz_merc: any = null;
        let list_ubicaciones: any = [];
        let list_mercancias: any = [];
        let list_figura_transporte: any = [];

        const nodo_ubicaciones = raiz_cporte.getNodesByName("cartaporte31:Ubicaciones");
        nodo_ubicaciones.forEach((ubir:any) => {
          const raiz_ubica: any = ubir.children();
          const nodo_ubicacion = raiz_ubica.getNodesByName("cartaporte31:Ubicacion");
          nodo_ubicacion.forEach((ubid:any) => {
            let ubi_domi_calle:string = "";
            let ubi_numero_exterior:string = "";
            let ubi_numero_interior:string = "";
            let ubi_domi_colonia:string = "";
            let ubi_domi_localidad:string = "";
            let ubi_domi_referencia:string = "";
            let ubi_domi_municipio:string = "";
            let ubi_domi_estado:string = "";
            let ubi_domi_pais:string = "";
            let ubi_domi_codigopostal:string = "";
            const ubica_domi: any = ubid.children();
            const nodo_domicilio = ubica_domi.getNodesByName("cartaporte31:Domicilio");
            nodo_domicilio.forEach((udomi:any) => {
              ubi_domi_calle = udomi.getAttribute("Calle") || "";
              ubi_numero_exterior = udomi.getAttribute("NumeroExterior") || "";
              ubi_numero_interior = udomi.getAttribute("NumeroInterior") || "";
              ubi_domi_colonia = udomi.getAttribute("Colonia") || "";
              ubi_domi_localidad = udomi.getAttribute("Localidad") || "";
              ubi_domi_referencia = udomi.getAttribute("Referencia") || "";
              ubi_domi_municipio = udomi.getAttribute("Municipio") || "";
              ubi_domi_estado = udomi.getAttribute("Estado") || "";
              ubi_domi_pais = udomi.getAttribute("Pais") || "";
              ubi_domi_codigopostal = udomi.getAttribute("CodigoPostal") || "";
            });
  
            const row_ubicacion = {
              TipoUbicacion: ubid.getAttribute("TipoUbicacion") || "",
              IdUbicacion: ubid.getAttribute("IdUbicacion") || "",
              RFCRemitenteDestinatario: ubid.getAttribute("RFCRemitenteDestinatario") || "", 
              NombreRemitenteDestinatario: ubid.getAttribute("NombreRemitenteDestinatario") || "", 
              NumRegIdTrib: ubid.getAttribute("NumRegIdTrib") || "", 
              ResidenciaFiscal: ubid.getAttribute("ResidenciaFiscal") || "",
              NumEstacion: ubid.getAttribute("NumEstacion") || "",
              NombreEstacion: ubid.getAttribute("NombreEstacion") || "",
              NavegacionTrafico: ubid.getAttribute("NavegacionTrafico") || "",
              FechaHoraSalidaLlegada: ubid.getAttribute("FechaHoraSalidaLlegada") || "",
              TipoEstacion: ubid.getAttribute("TipoEstacion") || "",
              DistanciaRecorrida: ubid.getAttribute("DistanciaRecorrida") || 0,

              Calle: ubi_domi_calle,
              NumeroExterior: ubi_numero_exterior,
              NumeroInterior: ubi_numero_interior,
              Colonia: ubi_domi_colonia,
              Localidad: ubi_domi_localidad,
              Referencia: ubi_domi_referencia,
              Municipio: ubi_domi_municipio,
              Estado: ubi_domi_estado,
              Pais: ubi_domi_pais,
              CodigoPostal: ubi_domi_codigopostal,
            };
            list_ubicaciones.push(row_ubicacion);
          });
        });
        console.log(list_ubicaciones);

        const nodo_mercancias = raiz_cporte.getNodesByName("cartaporte31:Mercancias");
        nodo_mercancias.forEach((mercr:any) => {
          let mercancia: any = [];
          raiz_merc = mercr.children();
          const nodo_mercancia = raiz_merc.getNodesByName("cartaporte31:Mercancia");
          nodo_mercancia.forEach((merca:any) => {
            let documentacionAduanera: any = [];//
            const raiz_autot: any = merca.children();
            const nodo_doc_aduanera = raiz_autot.getNodesByName("cartaporte31:DocumentacionAduanera");
            nodo_doc_aduanera.forEach((aduan:any) => {
              documentacionAduanera.push({
                TipoDocumento: aduan.getAttribute("TipoDocumento") || "",
                NumPedimento: aduan.getAttribute("NumPedimento") || "", 
                IdentDocAduanero: aduan.getAttribute("IdentDocAduanero") || "", 
                RFCImpo: aduan.getAttribute("RFCImpo") || ""
              });
            });

            let guias_identificacion: any = [];//
            const nodo_identif_guias = raiz_autot.getNodesByName("cartaporte31:GuiasIdentificacion");
            nodo_identif_guias.forEach((guia_id:any) => {
              guias_identificacion.push({
                NumeroGuiaIdentificacion: guia_id.getAttribute("NumeroGuiaIdentificacion") || "",
                DescripGuiaIdentificacion: guia_id.getAttribute("DescripGuiaIdentificacion") || "", 
                PesoGuiaIdentificacion: guia_id.getAttribute("PesoGuiaIdentificacion") || ""
              });
            });

            let cantidad_transporta: any = [];//
            const nodo_cant_transporta = raiz_autot.getNodesByName("cartaporte31:CantidadTransporta");
            nodo_cant_transporta.forEach((cntTr:any) => {
              cantidad_transporta.push({
                Cantidad: cntTr.getAttribute("Cantidad") || "",
                IDOrigen: cntTr.getAttribute("IDOrigen") || "", 
                IDDestino: cntTr.getAttribute("IDDestino") || "", 
                CvesTransporte: cntTr.getAttribute("CvesTransporte") || ""
              });
            });

            let detalle_mercancia: any = [];//
            const nodo_merc_det = raiz_autot.getNodesByName("cartaporte31:DetalleMercancia");
            nodo_merc_det.forEach((detMr:any) => {
              detalle_mercancia.push({
                UnidadPesoMerc: detMr.getAttribute("UnidadPesoMerc") || "",
                PesoBruto: detMr.getAttribute("PesoBruto") || "", 
                PesoNeto: detMr.getAttribute("PesoNeto") || "", 
                PesoTara: detMr.getAttribute("PesoTara") || "", 
                NumPiezas: detMr.getAttribute("NumPiezas") || ""
              });
            });

            let descripcionesespecificas: any = [];//
            const nodo_desc_espe = raiz_autot.getNodesByName("cartaporte31:DescripcionesEspecificas");
            nodo_desc_espe.forEach((detMr:any) => {
              descripcionesespecificas.push({
                Marca: detMr.getAttribute("Marca") || "",
                Modelo: detMr.getAttribute("Modelo") || "", 
                SubModelo: detMr.getAttribute("SubModelo") || "", 
                NumeroSerie: detMr.getAttribute("NumeroSerie") || ""
              });
            });

            const row_mercancia = {
              BienesTransp: merca.getAttribute("BienesTransp") || "",
              ClaveSTCC: merca.getAttribute("ClaveSTCC") || "",
              Descripcion: merca.getAttribute("Descripcion") || "", 
              Cantidad: merca.getAttribute("Cantidad") || 0, 
              ClaveUnidad: merca.getAttribute("ClaveUnidad") || "",
              Unidad: merca.getAttribute("Unidad") || "",
              Dimensiones: merca.getAttribute("Dimensiones") || "",
              MaterialPeligroso: merca.getAttribute("MaterialPeligroso") || "",
              CveMaterialPeligroso: merca.getAttribute("CveMaterialPeligroso") || "",
              Embalaje: merca.getAttribute("Embalaje") || "",
              DescripEmbalaje: merca.getAttribute("DescripEmbalaje") || "",
              SectorCOFEPRIS: merca.getAttribute("SectorCOFEPRIS") || "",
              NombreIngredienteActivo: merca.getAttribute("NombreIngredienteActivo") || "",
              NomQuimico: merca.getAttribute("NomQuimico") || "",
              DenominacionGenericaProd: merca.getAttribute("DenominacionGenericaProd") || "",
              DenominacionDistintivaProd: merca.getAttribute("DenominacionDistintivaProd") || "",
              Fabricante: merca.getAttribute("Fabricante") || "",

              FechaCaducidad: merca.getAttribute("FechaCaducidad") || "",
              LoteMedicamento: merca.getAttribute("LoteMedicamento") || "",
              FormaFarmaceutica: merca.getAttribute("FormaFarmaceutica") || "",
              CondicionesEspTransp: merca.getAttribute("CondicionesEspTransp") || "",
              RegistroSanitarioFolioAutorizacion: merca.getAttribute("RegistroSanitarioFolioAutorizacion") || "",
              PermisoImportacion: merca.getAttribute("PermisoImportacion") || "",
              FolioImpoVUCEM: merca.getAttribute("FolioImpoVUCEM") || "",
              NumCAS: merca.getAttribute("NumCAS") || "",
              RazonSocialEmpImp: merca.getAttribute("RazonSocialEmpImp") || "",
              NumRegSanPlagCOFEPRIS: merca.getAttribute("NumRegSanPlagCOFEPRIS") || "",
              DatosFabricante: merca.getAttribute("DatosFabricante") || "",
              DatosFormulador: merca.getAttribute("DatosFormulador") || "",
              DatosMaquilador: merca.getAttribute("DatosMaquilador") || "",
              UsoAutorizado: merca.getAttribute("UsoAutorizado") || "",
              PesoEnKg: merca.getAttribute("PesoEnKg") || 0,
              ValorMercancia: merca.getAttribute("ValorMercancia") || 0,
              Moneda: merca.getAttribute("Moneda") || "",
              FraccionArancelaria: merca.getAttribute("FraccionArancelaria") || "",
              UUIDComercioExt: merca.getAttribute("UUIDComercioExt") || "",
              TipoMateria: merca.getAttribute("TipoMateria") || "",
              DescripcionMateria: merca.getAttribute("DescripcionMateria") || "",
              DocumentacionAduanera:documentacionAduanera,
              GuiasIdentificacion:guias_identificacion,
              CantidadTransporta:cantidad_transporta,
              DetalleMercancia:detalle_mercancia,
              DescripcionesEspecificas:descripcionesespecificas
            };
            mercancia.push(row_mercancia);
          });

          const row_merc_raiz = {
            PesoBrutoTotal: mercr.getAttribute("PesoBrutoTotal") || 0,
            UnidadPeso: mercr.getAttribute("UnidadPeso") || "", 
            PesoNetoTotal: mercr.getAttribute("PesoNetoTotal") || 0,
            NumTotalMercancias: mercr.getAttribute("NumTotalMercancias") || 0,
            CargoPorTasacion: mercr.getAttribute("CargoPorTasacion") || 0,
            LogisticaInversaRecoleccionDevolucion: mercr.getAttribute("LogisticaInversaRecoleccionDevolucion") || "",
            Mercancia:mercancia
          };
          list_mercancias.push(row_merc_raiz);
        });
        console.log(list_mercancias);

        let autotransporte: any = [];
        const nodo_autotransp = raiz_cporte.getNodesByName("cartaporte31:Autotransporte").length > 0 
          ? raiz_cporte.getNodesByName("cartaporte31:Autotransporte") 
          : raiz_merc.getNodesByName("cartaporte31:Autotransporte");
        
        nodo_autotransp.forEach((autot:any) => {
          let ident_vehi_config_vehicular: string = "";
          let ident_vehi_peso_bruto_vehicular: string = "";
          let ident_vehi_placa_vm: string = "";
          let ident_vehi_anio_modelo_vm: string = "";
          
          const raiz_autot: any = autot.children();
          const nodo_ident_vehi = raiz_autot.getNodesByName("cartaporte31:IdentificacionVehicular");
          nodo_ident_vehi.forEach((vehi:any) => {
            ident_vehi_config_vehicular = vehi.getAttribute("ConfigVehicular") || "";
            ident_vehi_peso_bruto_vehicular = vehi.getAttribute("PesoBrutoVehicular") || 0; 
            ident_vehi_placa_vm = vehi.getAttribute("PlacaVM") || ""; 
            ident_vehi_anio_modelo_vm = vehi.getAttribute("AnioModeloVM") || "";
          });

          let seguros_AseguraRespCivil: string = "";
          let seguros_PolizaRespCivil: string = "";
          let seguros_AseguraMedAmbiente: string = "";
          let seguros_PolizaMedAmbiente: string = "";
          let seguros_AseguraCarga: string = "";
          let seguros_PolizaCarga: string = "";
          let seguros_PrimaSeguro: string = "";
          const nodo_seguros = raiz_autot.getNodesByName("cartaporte31:Seguros");
          nodo_seguros.forEach((segu_ro:any) => {
            seguros_AseguraRespCivil = segu_ro.getAttribute("AseguraRespCivil") || "";
            seguros_PolizaRespCivil = segu_ro.getAttribute("PolizaRespCivil") || "";
            seguros_AseguraMedAmbiente = segu_ro.getAttribute("AseguraMedAmbiente") || "";
            seguros_PolizaMedAmbiente = segu_ro.getAttribute("PolizaMedAmbiente") || "";
            seguros_AseguraCarga = segu_ro.getAttribute("AseguraCarga") || "";
            seguros_PolizaCarga = segu_ro.getAttribute("PolizaCarga") || "";
            seguros_PrimaSeguro = segu_ro.getAttribute("PrimaSeguro") || 0;
          });

          let remolques: any = [];//
          const nodo_remolques = raiz_autot.getNodesByName("cartaporte31:Remolques");
          nodo_remolques.forEach((remo_r:any) => {
            const raiz_remolques: any = remo_r.children();
            const nodo_remolque = raiz_remolques.getNodesByName("cartaporte31:Remolque");
            nodo_remolque.forEach((remol:any) => {
              const row_remolque = {
                SubTipoRem: remol.getAttribute("SubTipoRem") || "",
                Placa: remol.getAttribute("Placa") || ""
              };
              remolques.push(row_remolque);
            });
          });

          const row_autot = {
            PermSCT: autot.getAttribute("PermSCT") || "",
            NumPermisoSCT: autot.getAttribute("NumPermisoSCT") || "",
            //IdentificacionVehicular
            ConfigVehicular: ident_vehi_config_vehicular,
            PesoBrutoVehicular:  ident_vehi_peso_bruto_vehicular, 
            PlacaVM:  ident_vehi_placa_vm, 
            AnioModeloVM: ident_vehi_anio_modelo_vm,
            //Seguros
            AseguraRespCivil: seguros_AseguraRespCivil,
            PolizaRespCivil: seguros_PolizaRespCivil,
            AseguraMedAmbiente: seguros_AseguraMedAmbiente,
            PolizaMedAmbiente: seguros_PolizaMedAmbiente,
            AseguraCarga: seguros_AseguraCarga,
            PolizaCarga: seguros_PolizaCarga,
            PrimaSeguro: seguros_PrimaSeguro,
            //remolques
            Remolques: remolques,
          };
          autotransporte.push(row_autot);
        });
        
        let transporte_maritimo: any = [];//
        const nodoTransporteMaritimo = raiz_cporte.getNodesByName("cartaporte31:TransporteMaritimo");
        nodoTransporteMaritimo.forEach((marit:any) => {
          let ContenedorMar: any = [];//
          const raiz_marit: any = marit.children();
          const nodoContenedorMar = raiz_marit.getNodesByName("cartaporte31:ContenedorM");
          nodoContenedorMar.forEach((contM:any) => {
            ContenedorMar.push({
              TipoContenedor: contM.getAttribute("TipoContenedor") || "",
              MatriculaContenedor: contM.getAttribute("MatriculaContenedor") || "",
              NumPrecinto: contM.getAttribute("NumPrecinto") || "",
              IdCCPRelacionado: contM.getAttribute("IdCCPRelacionado") || "",
              PlacaVMCCP: contM.getAttribute("PlacaVMCCP") || "",
              FechaCertificacionCCP: contM.getAttribute("FechaCertificacionCCP") || "",
            });
          });
          
          const row_marit = {
            PermSCT: marit.getAttribute("PermSCT") || "",
            NumPermisoSCT: marit.getAttribute("NumPermisoSCT") || "",
            NombreAseg: marit.getAttribute("NombreAseg") || "",
            NumPolizaSeguro: marit.getAttribute("NumPolizaSeguro") || "",
            TipoEmbarcacion: marit.getAttribute("TipoEmbarcacion") || "",
            Matricula: marit.getAttribute("Matricula") || "",
            NumeroOMI: marit.getAttribute("NumeroOMI") || "",
            AnioEmbarcacion: marit.getAttribute("AnioEmbarcacion") || "",
            NombreEmbarc: marit.getAttribute("NombreEmbarc") || "",
            NacionalidadEmbarc: marit.getAttribute("NacionalidadEmbarc") || "",
            UnidadesDeArqBruto: marit.getAttribute("UnidadesDeArqBruto") || 0,
            TipoCarga: marit.getAttribute("TipoCarga") || "",
            Eslora: marit.getAttribute("Eslora") || 0,
            Manga: marit.getAttribute("Manga") || 0,
            Calado: marit.getAttribute("Calado") || 0,
            Puntal: marit.getAttribute("Puntal") || 0,
            LineaNaviera: marit.getAttribute("LineaNaviera") || "",
            NombreAgenteNaviero: marit.getAttribute("NombreAgenteNaviero") || "",
            NumAutorizacionNaviero: marit.getAttribute("NumAutorizacionNaviero") || "",
            NumViaje: marit.getAttribute("NumViaje") || "",
            NumConocEmbarc: marit.getAttribute("NumConocEmbarc") || "",
            PermisoTempNavegacion: marit.getAttribute("PermisoTempNavegacion") || "",
            ContenedorM:ContenedorMar
          };
          transporte_maritimo.push(row_marit);
        });

        let transporte_aereo: any = [];//
        const nodoTransporteAereo = raiz_cporte.getNodesByName("cartaporte31:TransporteAereo");
        nodoTransporteAereo.forEach((t_air:any) => {
          transporte_aereo.push({
            PermSCT: t_air.getAttribute("PermSCT") || "",
            NumPermisoSCT: t_air.getAttribute("NumPermisoSCT") || "",
            MatriculaAeronave: t_air.getAttribute("MatriculaAeronave") || "",
            NombreAseg: t_air.getAttribute("NombreAseg") || "",
            NumPolizaSeguro: t_air.getAttribute("NumPolizaSeguro") || "",
            NumeroGuia: t_air.getAttribute("NumeroGuia") || "",
            LugarContrato: t_air.getAttribute("LugarContrato") || "",
            CodigoTransportista: t_air.getAttribute("CodigoTransportista") || "",
            RFCEmbarcador: t_air.getAttribute("RFCEmbarcador") || "",
            NumRegIdTribEmbarc: t_air.getAttribute("NumRegIdTribEmbarc") || "",
            ResidenciaFiscalEmbarc: t_air.getAttribute("ResidenciaFiscalEmbarc") || "",
            NombreEmbarcador: t_air.getAttribute("NombreEmbarcador") || "",
          });
        });

        let transporte_ferroviario: any = [];//
        const nodoTransporteFerroviario = raiz_cporte.getNodesByName("cartaporte31:TransporteFerroviario");
        nodoTransporteFerroviario.forEach((tFerro:any) => {
          const raiz_ferro: any = tFerro.children();
          let derechos_de_paso: any = [];//
          const nodoTransFerroDerechos = raiz_ferro.getNodesByName("cartaporte31:DerechosDePaso");
          nodoTransFerroDerechos.forEach((dere:any) => {
            derechos_de_paso.push({
              TipoDerechoDePaso: dere.getAttribute("TipoDerechoDePaso") || "",
              KilometrajePagado: dere.getAttribute("KilometrajePagado") || 0
            });
          });

          let carro: any = [];//
          const nodoTransFerroCarro = raiz_ferro.getNodesByName("cartaporte31:Carro");
          nodoTransFerroCarro.forEach((car_f:any) => {
            let carro_contenedor: any = [];//
            const nodoTransFerroCarroContenedor = raiz_cporte.getNodesByName("cartaporte31:Contenedor");
            nodoTransFerroCarroContenedor.forEach((conten_car:any) => {
              carro_contenedor.push({
                TipoContenedor: conten_car.getAttribute("TipoContenedor") || "",
                PesoContenedorVacio: conten_car.getAttribute("PesoContenedorVacio") || 0,
                PesoNetoMercancia: conten_car.getAttribute("PesoNetoMercancia") || 0
              });
            });
          
            carro.push({
              TipoCarro: car_f.getAttribute("TipoCarro") || "",
              MatriculaCarro: car_f.getAttribute("MatriculaCarro") || "",
              GuiaCarro: car_f.getAttribute("GuiaCarro") || "",
              ToneladasNetasCarro: car_f.getAttribute("ToneladasNetasCarro") || 0,
              Contenedor: carro_contenedor
            });
          });

          const row_ferrovia = {
            TipoDeServicio: tFerro.getAttribute("TipoDeServicio") || "",
            TipoDeTrafico: tFerro.getAttribute("TipoDeTrafico") || "",
            NombreAseg: tFerro.getAttribute("NombreAseg") || "",
            NumPolizaSeguro: tFerro.getAttribute("NumPolizaSeguro") || "",
            DerechosDePaso: derechos_de_paso,
            Carro: carro
          };
          transporte_ferroviario.push(row_ferrovia);
        });

        let partes_transporte: any = [];//
        const nodoPartesTransporte = raiz_cporte.getNodesByName("cartaporte31:PartesTransporte");
        nodoPartesTransporte.forEach((remo_r:any) => {
          partes_transporte.push({
            ParteTransporte: remo_r.getAttribute("ParteTransporte") || "",
            IdPartesTransporte: remo_r.getAttribute("IdPartesTransporte") || ""
          });
        });

        const nodo_figura_transporte = raiz_cporte.getNodesByName("cartaporte31:FiguraTransporte");
        nodo_figura_transporte.forEach((fig_t:any) => {
          const raiz_fig_t: any = fig_t.children();
          const nodo_tipos_figura = raiz_fig_t.getNodesByName("cartaporte31:TiposFigura");
          nodo_tipos_figura.forEach((ctf:any) => {
            const row_tipos_figura = {
              TipoFigura: ctf.getAttribute("TipoFigura") || "",
              RFCFigura: ctf.getAttribute("RFCFigura") || "", 
              NumLicencia: ctf.getAttribute("NumLicencia") || "", 
              NombreFigura: ctf.getAttribute("NombreFigura") || "", 
              NumRegIdTribFigura: ctf.getAttribute("NumRegIdTribFigura") || "", 
              ResidenciaFiscalFigura: ctf.getAttribute("ResidenciaFiscalFigura") || ""
            };
            list_figura_transporte.push(row_tipos_figura);
          });
        });
      });
    });
  }

  async cargaXmlDescuento(e: any, objeto: any): Promise<void> {
    const doc_xml = objeto.files[0];
    if (!doc_xml) return;
    
    // 1. Activar spinner/loading
    this.cargandoXml = true;
    this.documentoCFDIXmlName = doc_xml.name;
    
    var xml_input = document.getElementById("fact_xml_pago_input");
    const xml_tipo = doc_xml.type == 'text/xml' && doc_xml.name.toLowerCase().endsWith('.xml');
    const xml_size = doc_xml.size <= 2000000;

    if (!xml_tipo || !xml_size) {
      this.primeAlerts.add({ severity: 'error', summary: this.translate.instant('sos_mexico_informa'), detail: !xml_tipo ? this.translate.instant('err_file_not_xml') : this.translate.instant('err_file_exceeds_2mb') });
      this.validator.errorInputRow(xml_input);
      return;
    }

    this.documentoCFDIXml = doc_xml;
    // 2. Dar 50ms al navegador para que dibuje el Spinner/Cargando en pantalla
    await new Promise(resolve => setTimeout(resolve, 50));

    // 3. Desconectar la detección de cambios justo antes del parseo pesado
    this.cd.detach();

    try {
      await this.lecturaInternaXML(objeto,xml_input);
      //await this.conciliarDocumentosRelacionados();
    } catch (error) {
      console.error(error);
      this.primeAlerts.add({ severity: 'error', summary: this.translate.instant('sos_mexico_informa'), detail: this.translate.instant('err_info_processing') });
    } finally {
      // 5. Reacoplar y forzar UN SOLO renderizado general con toda la data ya procesada
      this.cargandoXml = false;
      this.cd.reattach();
      this.cd.detectChanges();
    }
  }

  deleteXmlDescuento(): void {
    this.documentoCFDIXml = null;
  }

  limpiaXMLData() {
    this.resultXml = '';
    //cfdi:Comprobante
    this.dataCFDI_comprobante_obj = {};
    this.dataCFDI_comprobante_TipoComprobante = '';
    //this.dataCFDI_comprobante_Moneda = '';
    //this.dataCFDI_comprobante_MoneDecimales = 2;
    //this.dataCFDI_comprobante_Total = '';
    ////cfdi:Comprobante//cfdi:CfdiRelacionados
    //this.dataCFDIRelacionados_obj = {};
    ////cfdi:Comprobante//cfdi:Emisor
    //this.dataCFDI_emisor_rfc = '';
    //this.dataCFDIEmisor_obj = {};
    ////cfdi:Comprobante//cfdi:Receptor
    //this.dataCFDIReceptor_obj = {};
    //this.dataCFDI_receptor_Rfc = '';
    //this.dataCFDI_receptor_UsoCFDI = '';
    ////cfdi:Comprobante//cfdi:Conceptos'
    //this.dataCFDI_conceptos = [];
    ////impuestos //cfdi:Comprobante/cfdi:Impuestos
    //this.dataCFDI_impuestos_retenidos_total = 0;
    //this.dataCFDI_impuestos_retenidos_lista = [];
    //this.dataCFDI_impuestos_trasladados_total = 0;
    //this.dataCFDI_impuestos_trasladados_lista = [];
    ////cfdi:Comprobante//cfdi:Complemento//t:TimbreFiscalDigital
    //this.dataCFDIComplemento_obj = {};
    //this.dataCFDIComplemento_pagos_obj = {};
    //this.dataCFDI_complemento_UUID = '';
    //this.dataCFDI_complemento_SelloCFD = '';
  }

  async lecturaInternaXML(objeto: any,xml_input:any) {
    this.resultXml = 'errorXml';
    this.limpiaXMLData();

    if (!this.documentoCFDIXml) {
      this.validator.errorInputRow(xml_input);
      return;
    }

    const reader = new FileReader();

    try {
      const xmlString = await this.leerXmlAsText(this.documentoCFDIXml);
      const xmlDoc = new DOMParser().parseFromString(xmlString, 'text/xml');

      if (xmlDoc.getElementsByTagName('parsererror').length > 0) {
        throw new Error('XML_PARSE_ERROR');
      }

      const xmlElement: any = xmlDoc.documentElement;
      const xmlNode = nodeFromXmlElement(xmlElement);
      const childNodes = xmlNode.children();

      this.dataCFDI_comprobante_Total = xmlNode.getAttribute('Total');
      this.dataCFDI_comprobante_TipoComprobante = xmlNode.getAttribute('TipoDeComprobante');
      this.dataCFDI_emisor_rfc = this.cfdiServ.obtenRFCEmisor(childNodes.getNodesByName("cfdi:Emisor")).toString();
      this.dataCFDI_receptor_Rfc = this.cfdiServ.obtenReceptor(childNodes.getNodesByName("cfdi:Receptor")).toString();
      this.dataCFDI_complemento_UUID = this.cfdiServ.obtenComplementoUUID(childNodes.getNodesByName("cfdi:Complemento")).toString();
      this.dataCFDI_complemento_SelloCFD = this.cfdiServ.obtenComplementoSelloCFD(childNodes.getNodesByName("cfdi:Complemento")).toString();

      const rfc_emp_user_receptor = this.sessionContext.empresa_data?.rfc_emp || "";
      const company_emp_user_receptor = this.sessionContext.empresa_data?.company_name_large || "";

      const valida_cion_emisor_rfc = rfc_emp_user_receptor.toLowerCase() === this.dataCFDI_receptor_Rfc.toLowerCase();
      if (!valida_cion_emisor_rfc) {
        this.disparaErrorLocal(objeto,xml_input, 'El rfc del receptor no coincide con el rfc de ' + company_emp_user_receptor + '.');
        return;
      }

      const generales_cfdi_validacion = this.dataCFDI_complemento_UUID && this.dataCFDI_emisor_rfc && this.dataCFDI_receptor_Rfc && this.dataCFDI_comprobante_Total;
      if (!generales_cfdi_validacion) {
        this.disparaErrorLocal(objeto,xml_input, 'Faltan datos para validar el CFDI en el SAT.');
        return;
      }
      const total = parseFloat(this.dataCFDI_comprobante_Total).toFixed(6);

      this.revisa_emisor_proveedor_registrado();

      this.cfdiServ.validaEstadoCFDIPagos(this.dataCFDI_complemento_UUID, this.dataCFDI_emisor_rfc, this.dataCFDI_receptor_Rfc, total).subscribe(
        response => {
          console.log(response);
          const valida_resp_estado = response.status == 'success' && response.estado == 'Vigente' && this.dataCFDI_comprobante_TipoComprobante == "E";
          if (!valida_resp_estado) {
            this.disparaErrorLocal(objeto,xml_input, 'Faltan datos para validar el CFDI en el SAT.');
            return;
          }

          if (response.encontrado) {
            this.disparaErrorLocal(objeto,xml_input, 'El documento CFDI ya se encuentra vinculado a otros procesos de pagos');
            return;
          }

          this.procesaCuerpoCFDI(xmlNode, childNodes);
          this.validator.correctoInputRow(xml_input);
          this.abrirPaginaSAT();
          this.primeAlerts.add({ severity: 'success', summary: this.translate.instant('sos_mexico_informa'), detail: this.translate.instant('cfdi_is_valid') });
          this.resultXml = 'validoXml';
        },
        error => {
          console.log(error);
        }
      );
    } catch (error: any) {
      this.disparaErrorLocal(objeto,xml_input, error.message || 'Error crítico al procesar el CFDI.');
    }
  }

  revisa_emisor_proveedor_registrado() {
    //this._provServ.verificaExistProveedorByRFC(this.dataCFDI_emisor_rfc).subscribe(
    //  response => {
    //    let translate_response = this.translate.instant(response.message);
    //    if (response.status == "success") {
    //      this.primeAlerts.add({ severity: 'success', summary: this.translate.instant('sos_mexico_informa'), detail: translate_response });
    //      this.dataCFDI_emisor_token = response.token;
    //      this.descarga_info_proveedor(response.token);
    //    }
    //    if (response.status == "error") {
    //      this.primeAlerts.add({ severity: 'error', summary: this.translate.instant('sos_mexico_informa'), detail: translate_response });
    //    }
    //  },
    //  error => {
    //    console.log(error);
    //  }
    //);
  }

  procesaCuerpoCFDI(xmlNode: any, childNodes: any) {
    this.descuento_fecha_contab = xmlNode.getAttribute('Fecha') ? xmlNode.getAttribute('Fecha')?.split('T')[0] ?? '' : '';
    //this.compra_fecha_vencimiento = xmlNode.getAttribute('Fecha') ? xmlNode.getAttribute('Fecha')?.split('T')[0] ?? '' : '';

    this.dataCFDI_comprobante_obj = {
      version: xmlNode.getAttribute('Version') || '---',
      serie: xmlNode.getAttribute('Serie') || '---',
      folio: xmlNode.getAttribute('Folio') || '---',
      fecha: xmlNode.getAttribute('Fecha') || '---',
      forma_de_pago: xmlNode.getAttribute('FormaPago') || '---',
      subtotal: xmlNode.getAttribute('SubTotal') || '---',
      descuento: xmlNode.getAttribute('Descuento') || '0.00',
      moneda: xmlNode.getAttribute('Moneda') || '---',
      tipo_de_cambio: xmlNode.getAttribute('TipoCambio') || '1.00',
      total: xmlNode.getAttribute('Total') || '---',
      confirmacion: xmlNode.getAttribute('Confirmacion') || '---',
      tipo_de_comprobante: xmlNode.getAttribute('TipoDeComprobante') || '---',
      metodo_de_pago: xmlNode.getAttribute('MetodoPago') || '---',
      lugar_de_expedicion: xmlNode.getAttribute('LugarExpedicion') || '---',
      no_de_certificado: xmlNode.getAttribute('NoCertificado') || '---',
      sello: xmlNode.getAttribute('Sello') || '---',
      certificado: xmlNode.getAttribute('Certificado') || '---'
    };

    this.dataCFDI_comprobante_formaPago = xmlNode.getAttribute('FormaPago');
    this.dataCFDI_comprobante_MetodoPago = xmlNode.getAttribute('MetodoPago');
    this.dataCFDI_comprobante_TipoCambio = xmlNode.getAttribute('TipoCambio') ? xmlNode.getAttribute('TipoCambio') : '1.00';
    this.dataCFDI_comprobante_Moneda = xmlNode.getAttribute('Moneda');
    const moneda_CFDI = this.catalogo_monedas_api.find((row: any) => row.code === this.dataCFDI_comprobante_Moneda);
    this.dataCFDI_comprobante_MoneDecimales = moneda_CFDI.decimales;
    console.log("dataCFDI_comprobante_MoneDecimales " + this.dataCFDI_comprobante_MoneDecimales);
    console.log(this.dataCFDI_comprobante_obj);

    const nodo_cfdi_relacionados = childNodes.getNodesByName("cfdi:CfdiRelacionados");
    this.llenaCfdiRelacionados(nodo_cfdi_relacionados);
    const nodo_emisor = childNodes.getNodesByName("cfdi:Emisor");
    this.obtenEmisor(nodo_emisor);
    const nodo_receptor = childNodes.getNodesByName("cfdi:Receptor");
    this.obtenReceptor(nodo_receptor);
    const nodo_conceptos_row = childNodes.getNodesByName("cfdi:Conceptos")[0]?.children() || [];

    this.dataCFDI_conceptos = nodo_conceptos_row.map((cChild: any, index: number) => {
      const expandRowsRetenciones: { [s: string]: boolean } = {};
      const expandRowsTraslados: { [s: string]: boolean } = {};
      const expandRowsActivosFijos: { [s: string]: boolean } = {};
      let list_impuestos: any = [];

      let list_retenciones: any = [];
      let total_retenciones = 0;

      var list_traslados: any = [];
      var total_traslados = 0;

      const impuestos = cChild.children().find((n: any) => n.name() === "cfdi:Impuestos");
      if (impuestos) {
        impuestos.children().forEach((tipo: any) => {
          let iNodo_name = tipo.name();
          const nodes_impuestos = tipo.children();
          console.log(iNodo_name);
          nodes_impuestos.forEach((impItem: any) => {
            const row_imp = {
              id: (iNodo_name === "cfdi:Retenciones" ? list_retenciones : list_traslados).length + 1,
              Base: impItem.getAttribute("Base") || "",
              Impuesto: impItem.getAttribute("Impuesto") || "",
              TipoFactor: impItem.getAttribute("TipoFactor") || "",
              TasaOCuota: impItem.getAttribute("TasaOCuota") || "",
              Importe: impItem.getAttribute("Importe") || 0,
              impuesto_relacionado: "",
              impuesto_relacion_nombre: "",
            };
            if (tipo.name() === "cfdi:Retenciones") {
              console.log("retenciones item");
              list_retenciones.push(row_imp);
              total_retenciones += parseFloat(row_imp.Importe);
            } else {
              list_traslados.push(row_imp);
              if (row_imp.TipoFactor !== "Exento") total_traslados += parseFloat(row_imp.Importe);
            }
            list_impuestos.push(row_imp);
          });
        });
      }

      console.log("total_retenciones: "+total_retenciones )
      if (total_retenciones == 0) {
        console.log("retenciones data importes");
        list_retenciones.forEach((calc_reten:any) => {
          total_retenciones += calc_reten.Importe;
        });
      }

      var descuentoPartida = cChild.getAttribute("Descuento") || 0;
      const cfdiSubtotal = parseFloat(cChild.getAttribute("Importe")) - parseFloat(descuentoPartida) + parseFloat(total_traslados.toString()) - parseFloat(total_retenciones.toString());
      return {
        num_lista: index + 1,
        NoIdentificacion: cChild.getAttribute("NoIdentificacion") || "",
        ObjetoImp: cChild.getAttribute("ObjetoImp") || "",
        ClaveProdServ: cChild.getAttribute("ClaveProdServ") || "",
        Cantidad: cChild.getAttribute("Cantidad") || 0,
        ClaveUnidad: cChild.getAttribute("ClaveUnidad") || "",
        Unidad: cChild.getAttribute("Unidad") || "",
        Descripcion: cChild.getAttribute("Descripcion") || "",

        ValorUnitario: numeral(cChild.getAttribute("ValorUnitario") || 0).format('0.' + '0'.repeat(this.dataCFDI_comprobante_MoneDecimales)),
        Descuento: numeral(descuentoPartida).format('0.' + '0'.repeat(this.dataCFDI_comprobante_MoneDecimales)),
        Importe: numeral(parseFloat(cChild.getAttribute("Importe")) - parseFloat(descuentoPartida)).format('0.' + '0'.repeat(this.dataCFDI_comprobante_MoneDecimales)),
        TotalRetenciones: numeral(total_retenciones).format('0.' + '0'.repeat(this.dataCFDI_comprobante_MoneDecimales)),
        TotalTraslados: numeral(total_traslados).format('0.' + '0'.repeat(this.dataCFDI_comprobante_MoneDecimales)),
        Subtotal: numeral(cfdiSubtotal).format('0.' + '0'.repeat(this.dataCFDI_comprobante_MoneDecimales)),
        //impuestos
        Impuestos: list_impuestos,
        //retenciones
        articulo_retenciones_modal: false,
        retenciones: list_retenciones,
        expandedRowsRetenciones: expandRowsRetenciones,
        retenciones_llenadas: false,
        //traslados
        articulo_traslados_modal: false,
        traslados: list_traslados,
        expandedRowsTraslados: expandRowsTraslados,
        traslados_llenados: false,
        //iva
        articulo_homologado_iva: "",
        //Articulo para guardar
        articulo_guardar_tkn: "",
        articulo_guardar_identificador: "",
        //Articulo a homologar generales
        articulo_homologado_comprobacion: true,
        articulo_homologado_ventana_registro: false,
        articulo_homologado_registro_tipo: '',
        articulo_homologado_token: "",
        articulo_homologado_view: false,
        articulo_homologado_nombre: "",
        articulo_homologado_logotipo: "",
        articulo_homologado_clasificacion: "",
        articulo_homologado_identificador: "",
        //Articulo a homologar series
        articulo_homologado_serie_bool: false,
        articulo_homologado_serie_view: false,
        articulo_homologado_serie_token: "",
        articulo_homologado_serie_numero: "",
        //Articulo a homologar lotes
        articulo_homologado_lote_bool: false,
        articulo_homologado_lote_view: false,
        articulo_homologado_lote_token: "",
        articulo_homologado_lote_numero: "",
        //Articulo a homologar pedimentos
        articulo_homologado_pedimento_bool: false,
        articulo_homologado_pedimento_view: false,
        articulo_homologado_pedimento_token: "",
        articulo_homologado_pedimento_numero: "",
        //Articulo a homologar uso
        articulo_homologado_view_uso: false,
        temp_articulo_uso: "",
        temp_articulo_efecto_fiscal: "",
        articulo_homologado_uso: "",
        articulo_homologado_efecto_fiscal: "",
        //Articulo a homologar uso
        articulo_homologado_view_activos: false,
        expandedRowsActivoFijo: expandRowsActivosFijos,
        temp_activo_fijo: "",
        articulo_homologado_activoFijo: "",
        //activos diferidos
        temp_activo_diferido: "",
        articulo_homologado_activoDiferido: "",
        temp_activo_diferido_foliado: [],
        articulo_homologado_activo_diferido_foliado: [],
        //prorrateos
        articulo_homologado_prorratea: false,
        //gastos relacionados
        articulo_homologado_gastos_rel: [],
        //periodicidad
        articulo_homologado_periodicidad_view: false,
        articulo_homologado_periodicidadPc: "",
        articulo_homologado_iteracionPc: "",
        articulo_homologado_periodoDetIndPc: "",
        articulo_homologado_fechaFinPc: "",
        //variabilidad de importe
        articulo_homologado_tipoImporteVi: "",
        articulo_homologado_monedaVi: "",
        articulo_homologado_monedaDecimalesVi: "",
        articulo_homologado_importeMinVi: "",
        articulo_homologado_importeMaxVi: "",
        articulo_homologado_periodicidad_reg: false,
        //desglose
        activa_desglose: false,
      }
    });
    console.log(this.dataCFDI_conceptos);

    this.calcularTotalesGenerales();

    const nodo_impuestos = childNodes.getNodesByName("cfdi:Impuestos");
    nodo_impuestos.forEach((child: any) => {
      this.dataCFDI_impuestos_retenidos_total = parseFloat(child.getAttribute('TotalImpuestosRetenidos') || 0);
      this.dataCFDI_impuestos_trasladados_total = parseFloat(child.getAttribute('TotalImpuestosTrasladados') || 0);
      const raiz_impuestos: any = child.children();
      console.log(raiz_impuestos);

      this.dataCFDI_impuestos_retenidos_lista = [];
      raiz_impuestos.forEach((rChild: any) => {
        let iNodo_name = rChild.name();
        const nodo_detalle: any = rChild.children();
        nodo_detalle.forEach((rtChild: any) => {
          const row_impuesto = {
            "Base": rtChild.getAttribute("Base"),
            "Impuesto": rtChild.getAttribute("Impuesto"),
            "TipoFactor": rtChild.getAttribute("TipoFactor"),
            "TasaOCuota": rtChild.getAttribute("TasaOCuota"),
            "Importe": rtChild.getAttribute("Importe"),
          };

          if (iNodo_name == "cfdi:Retenciones") {
            this.dataCFDI_impuestos_retenidos_lista.push(row_impuesto);
          } else if (iNodo_name == "cfdi:Traslados") {
            this.dataCFDI_impuestos_trasladados_lista.push(row_impuesto);
          }
          console.log(rtChild.getAttribute("Base"));
        });
      });
    });

    const nodo_complemento = childNodes.getNodesByName("cfdi:Complemento");
    this.obtenUUID(nodo_complemento);
  }

  calcularTotalesGenerales() {
    let subtotal = 0, descuento = 0, retenciones = 0, traslados = 0, total = 0;

    this.dataCFDI_conceptos.forEach((concept: any) => {
      // Usamos el operador unario (+) o parseFloat para asegurar valores numéricos
      subtotal += +concept.Importe || 0;
      descuento += +concept.Descuento || 0;
      retenciones += +concept.TotalRetenciones || 0;
      traslados += +concept.TotalTraslados || 0;
      total += +concept.Subtotal || 0;
    });

    const formato = '0.' + '0'.repeat(this.dataCFDI_comprobante_MoneDecimales);

    this.compra_subtotal = numeral(subtotal).format(formato);
    this.compra_descuento = numeral(descuento).format(formato);
    this.compra_retenciones = numeral(retenciones).format(formato);
    this.compra_traslados = numeral(traslados).format(formato);
    this.compra_total = numeral(total).format(formato);
  }

  escanPdfDescuento(e: any, objeto: any): void {
    var pdf_input = document.getElementById("fact_pdf_pago_input");
    const doc_pdf = objeto.files[0];
    const pdf_name = doc_pdf.name;
    const validacion_pdf = doc_pdf.size <= 2000000 && (doc_pdf.type == 'application/pdf');
    this.documentoCFDIPdf = validacion_pdf ? doc_pdf : null;
    this.documentoCFDIPdfName = validacion_pdf ? pdf_name : '';
    validacion_pdf ? this.validator.correctoInputRow(pdf_input) : this.validator.errorInputRow(pdf_input);

    if (!validacion_pdf) {
      let mensajeError = '';
      if (doc_pdf.size > 2000000) mensajeError = this.translate.instant('err_file_exceeds_2mb');
      if (doc_pdf.type != 'application/pdf') mensajeError = this.translate.instant('err_file_must_be_pdf');
      this.primeAlerts.add({ severity: 'error', summary: this.translate.instant('sos_mexico_informa'), detail: mensajeError });
    }
  }

  deletePdfCompra(): void {
    this.documentoCFDIPdf = null;
  }

  capturaValidacionComprobante(e: any, objeto: any) {
    var sat_pdf_input = document.getElementById("fact_sat_pdf_pago_input");
    const capt_cfdi = objeto.files[0];
    const capt_name = capt_cfdi.name;
    const validacion_comp = capt_cfdi.size <= 2000000 && (capt_cfdi.type == 'application/pdf' || capt_cfdi.type == 'image/jpeg' || capt_cfdi.type == 'image/png');
    this.documentoCFDISATPdf = validacion_comp ? capt_cfdi : null;
    this.documentoCFDISATPdfName = validacion_comp ? capt_name : '';
    validacion_comp ? this.validator.correctoInputRow(sat_pdf_input) : this.validator.errorInputRow(sat_pdf_input);
    if (!validacion_comp) {
      let mensajeError = '';
      if (capt_cfdi.size > 2000000) mensajeError = this.translate.instant('err_file_exceeds_2mb');
      if (capt_cfdi.type != 'application/pdf') mensajeError = this.translate.instant('err_file_must_be_pdf');
      this.primeAlerts.add({ severity: 'error', summary: this.translate.instant('sos_mexico_informa'), detail: mensajeError });
    }
  }

  keyupObservacionVinculacion(event: any) {
    const validacion = event.value != "" && this.validator.filtroAlfaNumerico(event.value) && event.value.length >= 4;
    this.vinculacion_observaciones = validacion ? event.value : "";
    validacion ? this.validator.correctoInputRow(event) : this.validator.errorInputRow(event);
  }
}
