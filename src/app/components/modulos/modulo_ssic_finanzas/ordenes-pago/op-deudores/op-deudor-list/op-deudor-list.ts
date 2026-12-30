import { ChangeDetectorRef, Component, OnInit, ViewChild } from '@angular/core';
import { NgForm } from '@angular/forms';
import { NgxFileDropEntry } from 'ngx-file-drop';
import { DeudoresService } from '../../../../../../servicios/modulo_ssic_finanzas/deudores.service';
import { ValidatorServService } from '../../../../../../servicios/shared/forms/validator-serv.service';
import Swal from 'sweetalert2';
import { TranslateService } from '@ngx-translate/core';
import { OrdenPagoService } from '../../../../../../servicios/modulo_ssic_finanzas/orden-pago.service';
import { CajaServService } from '../../../../../../servicios/modulo_ssic_finanzas/caja-serv.service';
import { CuentbancService } from '../../../../../../servicios/modulo_ssic_finanzas/cuentbanc.service';
import { MonederoElectService } from '../../../../../../servicios/modulo_ssic_finanzas/monedero-elect.service';
import { MonedasService } from '../../../../../../servicios/shared/catalogos/monedas.service';
import { Usuarios } from '../../../../../../modelos/Usuarios';
import { SentinelArkManager } from '../../../../../../servicios/shared/security/sentinel-ark-manager';
import numeral from 'numeral';
import { ComunicacionInternaService } from '../../../../../../servicios/shared/communications/comunicacion-interna.service';
import { ExcelColumnas } from '../../../../../../interfaces/ExcelColumnas';
import { DescargaExcel } from '../../../../../../servicios/shared/ui/descarga-excel';
import { AcreedoresService } from '../../../../../../servicios/modulo_ssic_finanzas/acreedores.service';
import { SessionContextService } from '../../../../../../servicios/shared/security/session-context';

@Component({
  selector: 'app_ordenes_pago_op_deudores',
  standalone: false,
  
  templateUrl: './op-deudor-list.html',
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
    '../../../finanzas.css',
    './op-deudor-list.css',
  ]
})
export class OpDeudorList {
  list_deudores_general: any = [];
  indicadorDeudores:'hoy'|'esta_semana'|'este_mes'|'mes_anterior'|'otras_fechas'|'all_partidas' = 'hoy';
  rangoPeriodoDeudores: Date[] | undefined;

  public deuWindowDesgloseDeudaVer:boolean = false;
  public deuTokenDesgloseDeuda:string = '';
  public deuWindowRegistroMovimientoVer:boolean = false;
  public deuTokenRegistroMov:string = '';
  
  constructor(
    private deudorServ: DeudoresService,
    private relInterna: ComunicacionInternaService,
    private validator: ValidatorServService,
    private translate: TranslateService,
    private servXlsx: DescargaExcel,
    private cd: ChangeDetectorRef
  ) {
  
  }

  ngOnInit(): void {
    this.getRespuestaOrdSeccionModule();
    this.getRespuestaDeudores();
    this.getRespuestaAnticipos();
  }

  getRespuestaOrdSeccionModule() {
    this.relInterna.mensajeOrdPagoSeccionModule$.subscribe(
      (mensaje: any) => {
        if (mensaje == "seccion_op_deudores") {
          //console.log(mensaje);
          if (this.list_deudores_general.length === 0) this.ver_lista_deudores('hoy');
        }
      }
    );
  }

  getRespuestaAnticipos() {
    this.relInterna.mensajeAnticipoDeudorInsert$.subscribe(
      (mensaje: any) => {
        if (mensaje == "anticipo_autorizado") {
          this.lista_deudores();
        }
      }
    );
  }

  getRespuestaDeudores() {
    this.relInterna.mensajeListaDeudores$.subscribe(
      (mensaje: any) => {
        //console.log(mensaje)
        if (mensaje == "listar_deudores") {
          this.lista_deudores();
        }
      }
    );
  }

  lista_deudores() {
    this.ver_lista_deudores(this.indicadorDeudores);
  }

  ver_lista_deudores(filtro: 'hoy'|'esta_semana'|'este_mes'|'mes_anterior'|'otras_fechas'|'all_partidas') {
    this.indicadorDeudores = filtro;
    let periodo_inicio = '';
    let periodo_fin = '';

    if (filtro == 'otras_fechas') {
      var deu_gral_otras_fechas = document.getElementById("deu_gral_otras_fechas");
      if (this.rangoPeriodoDeudores && this.rangoPeriodoDeudores[1]) {
        const dateInicio = this.rangoPeriodoDeudores[0];
        const dateFin = this.rangoPeriodoDeudores[1];
        if (dateInicio && dateFin) {
          const validacionInicio = this.validator.filtroFecha(dateInicio.toISOString().split('T')[0]);
          const validacionFin = this.validator.filtroFecha(dateFin.toISOString().split('T')[0]);
          if (validacionInicio && validacionFin) {
            periodo_inicio = dateInicio.toISOString().split('T')[0];
            periodo_fin = dateFin.toISOString().split('T')[0];
            this.validator.correctoInputRow(deu_gral_otras_fechas);
          } else {
            this.validator.errorInputRow(deu_gral_otras_fechas);
          }
        } else {
          this.validator.errorInputRow(deu_gral_otras_fechas);
          return;
        }
      } else {
        this.validator.errorInputRow(deu_gral_otras_fechas);
      }
    }

    this.deudorServ.catalogoDeudoresGeneral(filtro,periodo_inicio,periodo_fin).subscribe({
      next: (response) => this.procesarRespuestaDeudores(response),
      error: (err) => this.manejarErrorDeudores(err)
    });
  }

  private procesarRespuestaDeudores(response: any) {
    if (response.status === 'success') {
      this.list_deudores_general = response.deudores;
      this.cd.detectChanges();
    } else {
      this.list_deudores_general = [];
    }
  }

  private manejarErrorDeudores(error: any) {
    console.error('Error al obtener la información solicitada:', error);
    this.list_deudores_general = [];
  }

  descarga_excel_deudores() {
    const columnas: ExcelColumnas[] = [
      { label: "folio", field: "folio", align: "left" },
      { label: "deudor", field: "deu_titular", align: "left" },
      { label: this.translate.instant("comercial_name"), field: "nombre_comercial", align: "left" },
      { label: "pais", field: "pais", align: "left" },
      { label: "rfc", field: "deu_rfc", align: "left" },
      { label: "idTax", field: "deu_taxId", align: "left" },
      { label: "Cuenta contable", field: "cuenta", align: "left" },
      { label: "Deuda al deudor", field: "deuda_al_deudor", align: "right" }
    ];
    this.servXlsx.descarga_xlsx_documento(this.list_deudores_general, columnas, 'Deudores', 'deudores.xlsx');
  }

  onMovDeudorRegistrado(): void {
    //console.log('Movimiento registrado, actualizando información general...');
    this.deuWindowDesgloseDeudaVer = true;
    this.deuTokenDesgloseDeuda = this.deuTokenRegistroMov;

    this.deuWindowRegistroMovimientoVer = false;
    this.deuTokenRegistroMov = "";
  }

  infodeuDeudaDesglose(deudor: any) {
    this.deuWindowDesgloseDeudaVer = true;
    this.deuTokenDesgloseDeuda = deudor.token_cat_deudores;
  }

  infodeuNuevoMovimiento(deudor: any) {
    this.deuWindowRegistroMovimientoVer = true;
    this.deuTokenRegistroMov = deudor.token_cat_deudores;
  }
}
