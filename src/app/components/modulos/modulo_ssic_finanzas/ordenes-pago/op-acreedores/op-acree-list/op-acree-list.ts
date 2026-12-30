import { ChangeDetectorRef, Component, OnInit } from '@angular/core';
import { AcreedoresService } from '../../../../../../servicios/modulo_ssic_finanzas/acreedores.service';
import { ComunicacionInternaService } from '../../../../../../servicios/shared/communications/comunicacion-interna.service';
import { ValidatorServService } from '../../../../../../servicios/shared/forms/validator-serv.service';
import { TranslateService } from '@ngx-translate/core';
import { ExcelColumnas } from '../../../../../../interfaces/ExcelColumnas';
import { DescargaExcel } from '../../../../../../servicios/shared/ui/descarga-excel';

@Component({
  selector: 'app_ordenes_pago_op_acreedores',
  standalone: false,
  templateUrl: './op-acree-list.html',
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
    './op-acree-list.css'
  ]
})
export class OpAcreeList implements OnInit {
  indicadorAcree:'hoy'|'esta_semana'|'este_mes'|'mes_anterior'|'otras_fechas'|'all_partidas' = 'hoy';
  rangoPeriodoAcree: Date[] | undefined;
  list_acreedores_general: any = [];

  //ventanas emergentes
  public acreeWindowDesgloseDeudaVer:boolean = false;
  public acreeTokenDesgloseDeuda:string = "";

  public acreeWindowRegistroMovVer:boolean = false;
  public acreeTokenRegistroMov:string = "";

  constructor(
    private acreedServ: AcreedoresService,
    private relInterna: ComunicacionInternaService,
    private validator: ValidatorServService,
    private translate: TranslateService,
    private servXlsx: DescargaExcel,
    private cd: ChangeDetectorRef
  ) {
  }

  ngOnInit(): void {
    this.getRespuestaOrdSeccionModule();
    this.getRespuestaAcreedores();
    this.getRespuestaAnticipos();
    //this.emp_moneda_code = this.sessionContext.empresa_data?.e_moneda_code;
    //this.emp_moneda_decimales = this.sessionContext.empresa_data?.e_moneda_decimales;
  }

  getRespuestaOrdSeccionModule() {
    this.relInterna.mensajeOrdPagoSeccionModule$.subscribe(
      (mensaje: any) => {
        if (mensaje == "seccion_op_acreedores") {
          //console.log(mensaje);
          if (this.list_acreedores_general.length === 0) this.catalogo_acreedores('hoy');
        }
      }
    );
  }

  getRespuestaAnticipos() {
    this.relInterna.mensajeAnticipoDeudorInsert$.subscribe(
      (mensaje: any) => {
        if (mensaje == "anticipo_autorizado") {
          this.lista_acreedores();
        }
      }
    );
  }

  getRespuestaAcreedores() {
    this.relInterna.mensajeListaAcreedores$.subscribe(
      (mensaje: any) => {
        //console.log(mensaje)
        if (mensaje == "listar_acreedores") {
          this.lista_acreedores();
        }
      }
    );
  }

  lista_acreedores() {
    this.catalogo_acreedores(this.indicadorAcree);
  }

  catalogo_acreedores(filtro: 'hoy'|'esta_semana'|'este_mes'|'mes_anterior'|'otras_fechas'|'all_partidas') {
    this.indicadorAcree = filtro;
    let periodo_inicio = '';
    let periodo_fin = '';

    if (filtro == 'otras_fechas') {
      var acree_gral_otras_fechas = document.getElementById("acree_gral_otras_fechas");
      if (this.rangoPeriodoAcree && this.rangoPeriodoAcree[1]) {
        const dateInicio = this.rangoPeriodoAcree[0];
        const dateFin = this.rangoPeriodoAcree[1];
        if (dateInicio && dateFin) {
          const validacionInicio = this.validator.filtroFecha(dateInicio.toISOString().split('T')[0]);
          const validacionFin = this.validator.filtroFecha(dateFin.toISOString().split('T')[0]);
          if (validacionInicio && validacionFin) {
            periodo_inicio = dateInicio.toISOString().split('T')[0];
            periodo_fin = dateFin.toISOString().split('T')[0];
            this.validator.correctoInputRow(acree_gral_otras_fechas);
          } else {
            this.validator.errorInputRow(acree_gral_otras_fechas);
          }
        } else {
          this.validator.errorInputRow(acree_gral_otras_fechas);
          return;
        }
      } else {
        this.validator.errorInputRow(acree_gral_otras_fechas);
      }
    }

    this.acreedServ.catalogoAcreedoresGeneral(filtro,periodo_inicio,periodo_fin).subscribe({
      next: (response) => this.procesarRespuestaAcree(response),
      error: (err) => this.manejarErrorAcree(err)
    });
  }

  private procesarRespuestaAcree(response: any) {
    if (response.status === 'success') {
      this.list_acreedores_general = response.acreedores;
      this.cd.detectChanges();
    } else {
      this.list_acreedores_general = [];
    }
  }

  private manejarErrorAcree(error: any) {
    console.error('Error al obtener la información solicitada:', error);
    this.list_acreedores_general = [];
  }

  descarga_excel_acredores() {
    const columnas: ExcelColumnas[] = [
      { label: "folio", field: "folio", align: "left" },
      { label: "acreedor", field: "nombre", align: "left" },
      { label: this.translate.instant("comercial_name"), field: "nombre_comercial", align: "left" },
      { label: "pais", field: "pais", align: "left" },
      { label: "rfc", field: "rfc_acree", align: "left" },
      { label: "idTax", field: "tax_id_acree", align: "left" },
      { label: "Cuenta contable", field: "cuenta_contable", align: "left" },
      { label: "Deuda al acreedor", field: "deuda_al_acreedor", align: "right" }
    ];
    this.servXlsx.descarga_xlsx_documento(this.list_acreedores_general, columnas, 'Acreedores', 'acreedores.xlsx');
  }

  onMovAcreeRegistrado(): void {
    //console.log('Movimiento registrado, actualizando información general...');
    this.acreeWindowDesgloseDeudaVer = true;
    this.acreeTokenDesgloseDeuda = this.acreeTokenRegistroMov;

    this.acreeWindowRegistroMovVer = false;
    this.acreeTokenRegistroMov = "";
  }

  infoAcreeDeudaDesg(acreedor: any) {
    this.acreeWindowDesgloseDeudaVer = true;
    this.acreeTokenDesgloseDeuda = acreedor.token_cat_acreedores;
  }

  infoAcreeNuevoMovimiento(acreedor: any) {
    this.acreeWindowRegistroMovVer = true;
    this.acreeTokenRegistroMov = acreedor.token_cat_acreedores;
  }
}
