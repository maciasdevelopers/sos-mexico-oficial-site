import { ChangeDetectorRef, Component, OnInit } from '@angular/core';
import { Subject, takeUntil } from 'rxjs';
import { ValidatorServService } from '../../../../../../servicios/shared/forms/validator-serv.service';
import { ComunicacionInternaService } from '../../../../../../servicios/shared/communications/comunicacion-interna.service';
import { TranslateService } from '@ngx-translate/core';
import { DescargaExcel } from '../../../../../../servicios/shared/ui/descarga-excel';
import { PeriodContabService } from '../../../../../../servicios/modulo_ssic_contabilidad/period-contab-service';
import Swal from "sweetalert2";

@Component({
  selector: 'cont_periodos_contables_historico',
  standalone: false,
  templateUrl: './periodos-contables-historico.html',
  styleUrls: [
    '../../../../../../styles/loading.css',
    '../../../../../../styles/listas_ps.css',
    '../../../../../../styles/datatable.css',
    '../../../../../../styles/dropdown.css',
    '../../../../../../styles/tabs.css',
    '../../../../../../styles/input_group.css',
    '../../../../../../styles/file_input.css',
    '../../../../../../styles/buttons.css',
    '../../../../../../styles/modals.css',
    '../../../../../../styles/cabecera.css',
    '../../../../../../styles/cards.css',
    '../../../../../../styles/clientes.css',
    '../../../../../../styles/collapsible.css',
    '../../../../../../styles/row.css',
    '../../../../../../styles/encabezados.css',
    '../../../../../../styles/buscador.css',
    '../../../../../../styles/radioButtons.css',
    '../../../../../../styles/paginador.css',
    '../../../../../../styles/landing.css',
    '../../../../../../styles/colores.css',
    '../../../../../../styles/switches.css',
    '../../../../../../styles/navegador.css',
    '../../../../../../styles/field_header.css',
    '../../../contabilidad.css',
    './periodos-contables-historico.css'
  ]
})
export class PeriodosContablesHistorico implements OnInit{
  contWindowRegistroPeriodoCont:boolean = false;

  listaPeriodosContables:any = [];
  indicador_contabl_periodos:'hoy'|'esta_semana'|'este_mes'|'mes_anterior'|'otras_fechas'|'all_partidas' = 'hoy';
  rangoPeriodoPerContables: Date[] | undefined;

  contWindowPeriodoContDesglose:boolean = false;
  periodoContDesgloseToken:string = "";
  periodoContDesgloseFolio:string = "";
  
  private destruir$ = new Subject<void>();

  constructor(
    private per_cont_serv: PeriodContabService,
    private validator:ValidatorServService,
    private relInterna:ComunicacionInternaService,
    private translate:TranslateService,
    private servXlsx:DescargaExcel,
    private cd: ChangeDetectorRef
  ) {
  }

  ngOnInit(): void {
    this.listadoPeriodosContables('hoy');
  }

  onPeriodoRegistrado() {
    this.contWindowRegistroPeriodoCont = false;
    this.recargar_listado_per_contables();
  }
  
  recargar_listado_per_contables() {
    this.listadoPeriodosContables(this.indicador_contabl_periodos);
  }

  listadoPeriodosContables(filtro: 'hoy'|'esta_semana'|'este_mes'|'mes_anterior'|'otras_fechas'|'all_partidas'){
    this.indicador_contabl_periodos = filtro;
    let periodo_inicio = '';
    let periodo_fin = '';

    if (filtro == 'otras_fechas') {
      var pcont_list_otras_fechas = document.getElementById("pcont_list_otras_fechas");
      if (this.rangoPeriodoPerContables && this.rangoPeriodoPerContables.length === 2) {
        const dateInicio = this.rangoPeriodoPerContables[0];
        const dateFin = this.rangoPeriodoPerContables[1];
        if (dateInicio && dateFin) {
          const validacionInicio = this.validator.filtroFecha(dateInicio.toISOString().split('T')[0]);
          const validacionFin = this.validator.filtroFecha(dateFin.toISOString().split('T')[0]);
          if (validacionInicio && validacionFin) {
            periodo_inicio = dateInicio.toISOString().split('T')[0];
            periodo_fin = dateFin.toISOString().split('T')[0];
            this.validator.correctoInputRow(pcont_list_otras_fechas);
          } else {
            this.validator.errorInputRow(pcont_list_otras_fechas);
            return;
          }
        } else {
          this.validator.errorInputRow(pcont_list_otras_fechas);
          return;
        }
      } else {
        this.validator.errorInputRow(pcont_list_otras_fechas);
        return;
      }
    }

    this.per_cont_serv.periodosContablesLista(filtro,periodo_inicio,periodo_fin).pipe(takeUntil(this.destruir$)).subscribe({
      next: (response) => {
        if (response.status === 'success') {
          this.listaPeriodosContables = response.periodosLista;
          this.cd.detectChanges();
        } else {
          this.listaPeriodosContables = [];
        }
      },
      error: (err) => {        
        console.error('Error al obtener la información solicitada:', err);
        this.listaPeriodosContables = [];
      }
    });
  }

  verDesglosePeriodo(periodoContable:any){
    this.contWindowPeriodoContDesglose = true;
    this.periodoContDesgloseToken = periodoContable.token_periodo;
    this.periodoContDesgloseFolio = periodoContable.folio_periodo_contable;
  }

  bloquearPeriodoContable(periodo_contable:any){//periodo_contable.token_periodo
    Swal.fire({
      title: this.translate.instant("swal_attenc"),
      text: this.translate.instant("swal_update"),
      icon: 'warning',
      confirmButtonColor: '#388E3C',
      confirmButtonText: this.translate.instant("swal_yes_update"),
      showCancelButton: true,
      cancelButtonColor: '#D32F2F',
      cancelButtonText: this.translate.instant("swal_cancel"),
    }).then((result) => {
      if (result.isConfirmed) {
        this.per_cont_serv.periodoContableBloquear(periodo_contable.token_periodo).subscribe(
          response => {
            let translate_response = this.translate.instant(response.message);
            if (response.status == 'success') {
              setTimeout(function () {
                Swal.fire({
                  position: 'center',
                  icon: 'success',
                  title: translate_response,
                  showConfirmButton: false,
                  timer: 3000
                })
              }, 1000);
              this.relInterna.mensajePeriodContableRegistro("periodo_contable_registrado");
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

  cerrarPeriodoContable(periodo_contable:any){//periodo_contable.token_periodo
    Swal.fire({
      title: this.translate.instant("swal_attenc"),
      text: this.translate.instant("swal_update"),
      icon: 'warning',
      confirmButtonColor: '#388E3C',
      confirmButtonText: this.translate.instant("swal_yes_update"),
      showCancelButton: true,
      cancelButtonColor: '#D32F2F',
      cancelButtonText: this.translate.instant("swal_cancel"),
    }).then((result) => {
      if (result.isConfirmed) {
        this.per_cont_serv.periodoContableCerrar(periodo_contable.token_periodo).subscribe(
          response => {
            let translate_response = this.translate.instant(response.message);
            if (response.status == 'success') {
              setTimeout(function () {
                Swal.fire({
                  position: 'center',
                  icon: 'success',
                  title: translate_response,
                  showConfirmButton: false,
                  timer: 3000
                })
              }, 1000);
              this.relInterna.mensajePeriodContableRegistro("periodo_contable_registrado");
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

  abrirPeriodoContable(periodo_contable:any){//periodo_contable.token_periodo
    Swal.fire({
      title: this.translate.instant("swal_attenc"),
      text: this.translate.instant("swal_update"),
      icon: 'warning',
      confirmButtonColor: '#388E3C',
      confirmButtonText: this.translate.instant("swal_yes_update"),
      showCancelButton: true,
      cancelButtonColor: '#D32F2F',
      cancelButtonText: this.translate.instant("swal_cancel"),
    }).then((result) => {
      if (result.isConfirmed) {
        this.per_cont_serv.periodoContableAbrir(periodo_contable.token_periodo).subscribe(
          response => {
            let translate_response = this.translate.instant(response.message);
            if (response.status == 'success') {
              setTimeout(function () {
                Swal.fire({
                  position: 'center',
                  icon: 'success',
                  title: translate_response,
                  showConfirmButton: false,
                  timer: 3000
                })
              }, 1000);
              this.relInterna.mensajePeriodContableRegistro("periodo_contable_registrado");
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

  reabrirPeriodoContable(periodo_contable:any){//periodo_contable.token_periodo
    Swal.fire({
      title: this.translate.instant("swal_attenc"),
      text: this.translate.instant("swal_update"),
      icon: 'warning',
      confirmButtonColor: '#388E3C',
      confirmButtonText: this.translate.instant("swal_yes_update"),
      showCancelButton: true,
      cancelButtonColor: '#D32F2F',
      cancelButtonText: this.translate.instant("swal_cancel"),
    }).then((result) => {
      if (result.isConfirmed) {
        this.per_cont_serv.periodoContableReabrir(periodo_contable.token_periodo).subscribe(
          response => {
            let translate_response = this.translate.instant(response.message);
            if (response.status == 'success') {
              setTimeout(function () {
                Swal.fire({
                  position: 'center',
                  icon: 'success',
                  title: translate_response,
                  showConfirmButton: false,
                  timer: 3000
                })
              }, 1000);
              this.relInterna.mensajePeriodContableRegistro("periodo_contable_registrado");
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

  deletePeriodoContable(periodo_contable_token:string){
    Swal.fire({
      title: this.translate.instant("swal_attenc"),
      text: this.translate.instant("swal_delete"),
      icon: 'warning',
      confirmButtonColor: '#388E3C',
      confirmButtonText: this.translate.instant("swal_yes_delete"),
      showCancelButton: true,
      cancelButtonColor: '#D32F2F',
      cancelButtonText: this.translate.instant("swal_cancel"),
    }).then((result) => {
      if (result.isConfirmed) {
        this.per_cont_serv.periodoContableEnviarAPapelera(periodo_contable_token).subscribe(
          response => {
            let translate_response = this.translate.instant(response.message);
            if (response.status == 'success') {
              setTimeout(function () {
                Swal.fire({
                  position: 'center',
                  icon: 'success',
                  title: translate_response,
                  showConfirmButton: false,
                  timer: 3000
                })
              }, 1000);
              this.relInterna.mensajePeriodContableRegistro("periodo_contable_registrado");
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
