import { ChangeDetectorRef, Component, OnDestroy, OnInit } from '@angular/core';
import { Subject, takeUntil } from 'rxjs';
import { NominaDispersionService } from '../../../../../servicios/ssic/nomina-dispersion-service';
import { ValidatorServService } from '../../../../../servicios/validator-serv.service';
import { TranslateService } from '@ngx-translate/core';
import { SentinelArkManager } from '../../../../../servicios/sentinel-ark-manager';
import { Usuarios } from '../../../../../modelos/Usuarios';
import { DescargaExcel } from '../../../../../servicios/descarga-excel';
import Swal from 'sweetalert2';
import { OrdenPagoService } from '../../../../../servicios/ssic/orden-pago.service';

@Component({
  selector: 'fnzs_dispersion_nominas_general',
  standalone: false,
  templateUrl: './dispersion-nominas-general.html',
  styleUrls: [
    '../../../../../styles/listas_ps.css',
    '../../../../../styles/datatable.css',
    '../../../../../styles/tabs.css',
    '../../../../../styles/input_group.css',
    '../../../../../styles/buttons.css',
    '../../../../../styles/modals.css',
    '../../../../../styles/cabecera.css',
    '../../../../../styles/clientes.css',
    '../../../../../styles/collapsible.css',
    '../../../../../styles/encabezados.css',
    '../../../../../styles/buscador.css',
    '../../../../../styles/radioButtons.css',
    '../../../../../styles/paginador.css',
    '../../../../../styles/breadcrumb.css',
    '../../../../../styles/dropdown.css',
    '../../../../../styles/canvas.css',
    '../../../../../styles/loading.css',
    '../../../../../styles/navegador.css',
    '../../../../../styles/listas_ps.css',
    '../../../../../styles/landing.css',
    '../../../../../styles/colores.css',
    '../../../../../styles/explain.css',
    '../../../../../styles/switches.css',
    '../../finanzas.css',
    './dispersion-nominas-general.css',
  ]
})
export class DispersionNominasGeneral implements OnInit, OnDestroy {
  public usuario: Usuarios;
  public identidad: any;

  searchPagoGeneral: any = [];
  ordenes_disper_general: any = [];
  indicadorDisperNomOrdGral: 'hoy' | 'esta_semana' | 'este_mes' | 'mes_anterior' | 'otras_fechas' | 'all_partidas' = 'hoy';
  rangoPeriodoNomGralOrd: Date[] | undefined;

  private destruir$ = new Subject<void>();

  constructor(
    private ordenDisper: NominaDispersionService,
    private ordenPago: OrdenPagoService,
    private validator: ValidatorServService,
    private translate: TranslateService,
    private sentinela: SentinelArkManager,
    private servXlsx: DescargaExcel,
    private cd: ChangeDetectorRef
  ) {
    translate.setDefaultLang('en');
    this.usuario = new Usuarios(1, "", "", "", "", "", "", "", 1, 1, "", "", "", "");
    this.identidad = this.sentinela.getIdentifUsuario();
  }

  ngOnInit(): void {
    this.searchPagoGeneral = ['folio_ordenPago', 'fecha_contabilizacion_orden_pago', 'factura_relacionada_string', 'orden_bloqueada', 'fecha_contabilizacion_doc_anterior', 'orden_emisor_personal_folio', 'orden_emisor_personal_nombre',
      'orden_emisor_personal_nombre_comercial', 'orden_emisor_emp', 'autorizacion_pay_text', 'fecha_autorizacion_pay', 'pago_anticipado', 'status_pago', 'status_pago_date', 'pago_realizado_folio', 'pago_realizado_fecha_contabilizacion',
      'pago_realizado_proveedor_name', 'pago_realizado_acreedor_name', 'pago_realizado_forma_pago_vinculada', 'pago_realizado_forma_metodo_pago_cfdi', 'pago_realizado_monto', 'pago_realizado_tipo_cambio', 'pago_realizado_observaciones',
      'importe_total_inicial', 'importe_autorizado_inicial_format', 'importe_autorizado_final', 'debe_format'];

    this.lista_gral_dispersion('hoy');
  }

  recargar_lista_gral_dispersion() {
    this.lista_gral_dispersion(this.indicadorDisperNomOrdGral);
  }

  lista_gral_dispersion(filtro: 'hoy' | 'esta_semana' | 'este_mes' | 'mes_anterior' | 'otras_fechas' | 'all_partidas') {
    this.indicadorDisperNomOrdGral = filtro;
    let periodo_inicio = '';
    let periodo_fin = '';

    if (filtro == 'otras_fechas') {
      var disper_otras_fechas = document.getElementById("disper_otras_fechas");
      if (this.rangoPeriodoNomGralOrd && this.rangoPeriodoNomGralOrd.length === 2) {
        const dateInicio = this.rangoPeriodoNomGralOrd[0];
        const dateFin = this.rangoPeriodoNomGralOrd[1];
        if (dateInicio && dateFin) {
          const validacionInicio = this.validator.filtroFecha(dateInicio.toISOString().split('T')[0]);
          const validacionFin = this.validator.filtroFecha(dateFin.toISOString().split('T')[0]);
          if (validacionInicio && validacionFin) {
            periodo_inicio = dateInicio.toISOString().split('T')[0];
            periodo_fin = dateFin.toISOString().split('T')[0];
            this.validator.correctoInputRow(disper_otras_fechas);
          } else {
            this.validator.errorInputRow(disper_otras_fechas);
            return;
          }
        } else {
          this.validator.errorInputRow(disper_otras_fechas);
          return;
        }
      } else {
        this.validator.errorInputRow(disper_otras_fechas);
        return;
      }
    }

    this.ordenDisper.lista_general_ordenes_dispersion(filtro, periodo_inicio, periodo_fin).pipe(takeUntil(this.destruir$)).subscribe({
      next: (response) => this.procesarRespuestaGralDispersion(response),
      error: (err) => this.manejarErrorGralDispersion(err)
    });
  }

  private procesarRespuestaGralDispersion(response: any) {
    if (response.status === 'success') {
      this.ordenes_disper_general = response.ordenes;//.map((lPay: any) => ({ ...lPay, autorizacion_pay_text: lPay.autorizacion_pay ? this.translate.instant('yes_auth') : this.translate.instant('not_auth') }));
      this.cd.detectChanges();
    } else {
      this.ordenes_disper_general = [];
    }
  }

  private manejarErrorGralDispersion(error: any) {
    console.error('Error al cargar la lista de ordenes de dispersión de nómina:', error);
    this.ordenes_disper_general = [];
  }

  getModalToggle(tipo: string): string | null {
    return tipo === 'compras' || tipo === 'ventas' || tipo === 'reembolsos' ? 'modal' : null;
  }

  getModalTarget(tipo: string): string | null {
    switch (tipo) {
      case 'compras':
        return '#modalInformativeCompras';
      case 'ventas':
        return '#modalInformativeVentas';
      case 'reembolsos':
        return '#modalInformativeReembolsos';
      default:
        return null;
    }
  }

  handleClick(lPay: any): void {
    switch (lPay.factura_relacionada_typo) {
      case 'compras':
        //this.ver_detalle_compra(lPay.factura_relacionada_token);
        break;
      case 'ventas':
        //this.ver_detalle_venta(lPay.factura_relacionada_token);
        break;
      case 'reembolsos':
        //this.ver_detalle_reembolso(lPay.factura_relacionada_token);
        break;
      default:
        null
        break;
    }
  }

  auth_rechaz_ord_pago(token_ordenPago: any) {
    const ordp = this.ordenes_disper_general.find((ordp: any) => ordp.token_ordenPago === token_ordenPago);
    const class_disabled = ordp.orden_bloqueada || ordp.status_pago ? 'disabled' : '';
    return !ordp.autorizacion_pay ? class_disabled + ' text-bg-success' : class_disabled + ' text-bg-danger';
  }

  autorizar_orden_pago(token_ordenPago: any, status_pago: any) {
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
        if (status_pago == false) {
          this.ordenPago.autorizar_ordenpago(token_ordenPago).subscribe(
            response => {
              let translate_response = this.translate.instant(response.message);
              if (response.status == 'success') {
                this.recargar_lista_gral_dispersion();
                //this.recargar_lista_dispersion_pend();
                //this.recargar_lista_dispersion_liberadas();
                //this.recargar_lista_dispersion_concluidas();
                Swal.fire({
                  position: 'center',
                  icon: 'success',
                  title: translate_response,
                  showConfirmButton: false,
                  timer: 3000
                })
              }
              if (response.status == 'error') {
                Swal.fire({
                  position: 'top-end',
                  icon: 'warning',
                  title: translate_response,
                  showConfirmButton: false,
                  timer: 3000
                })
              }
            },
            error => {
              console.log(error);
            }
          );
        } else {
          Swal.fire({
            position: 'top-end',
            icon: 'warning',
            title: "orden de pago concluida",
            showConfirmButton: false,
            timer: 3000
          })
        }
      }
    })
  }

  desautorizar_orden_pago(token_ordenPago: any, status_pago: any) {
    Swal.fire({
      title: this.translate.instant("swal_attenc"),
      text: "¿Desea desautorizar esta orden de pago?",
      icon: 'warning',
      confirmButtonColor: '#388E3C',
      confirmButtonText: this.translate.instant("desauth"),
      showCancelButton: true,
      cancelButtonColor: '#D32F2F',
      cancelButtonText: this.translate.instant("swal_cancel"),
    }).then((result) => {
      if (result.isConfirmed) {
        this.ordenPago.desautorizar_ordenespago(token_ordenPago).subscribe(
          response => {
            let translate_response = this.translate.instant(response.message);
            if (response.status == 'success') {
              this.recargar_lista_gral_dispersion();
              //this.recargar_lista_dispersion_pend();
              //this.recargar_lista_dispersion_liberadas();
              //this.recargar_lista_dispersion_concluidas();
              Swal.fire({
                position: 'center',
                icon: 'success',
                title: translate_response,
                showConfirmButton: false,
                timer: 3000
              })
            }
            if (response.status == 'error') {
              Swal.fire({
                position: 'top-end',
                icon: 'warning',
                title: translate_response,
                showConfirmButton: false,
                timer: 3000
              })
            }
          },
          error => {
            console.log(error);
          }
        );
      }
    })
  }

  ngOnDestroy() {
    this.destruir$.next();
    this.destruir$.complete();
  }
}
