import { ChangeDetectorRef, Component, OnDestroy, OnInit } from '@angular/core';
import { FormGroup } from '@angular/forms';
import { ValidatorServService } from '../../../../../servicios/validator-serv.service';
import { ActFijosService } from '../../../../../servicios/ssic/act-fijos.service';
import { TranslateService } from '@ngx-translate/core';
import { MessageService } from 'primeng/api';
import Swal from 'sweetalert2';
import { forkJoin } from 'rxjs';

@Component({
  selector: 'app-cont-act-fijos-component',
  standalone: false,
  templateUrl: './cont-act-fijos-component.html',
  //styleUrl: './cont-act-fijos-component.css'

  styleUrls: [
    '../../../../../styles/listas_ps.css',
    '../../../../../styles/input_group.css',
    '../../../../../styles/file_input.css',
    '../../../../../styles/buttons.css',
    '../../../../../styles/modals.css',
    '../../../../../styles/cabecera.css',
    '../../../../../styles/clientes.css',
    '../../../../../styles/collapsible.css',
    '../../../../../styles/tabs.css',
    '../../../../../styles/cards.css',
    '../../../../../styles/row.css',
    '../../../../../styles/encabezados.css',
    '../../../../../styles/buscador.css',
    '../../../../../styles/radioButtons.css',
    '../../../../../styles/paginador.css',
    '../../../../../styles/loading.css',
    '../../../../../styles/dropdown.css',
    '../../../../../styles/landing.css',
    '../../../../../styles/loading.css',
    '../../../../../styles/colores.css',
    '../../../../../styles/explain.css',
    '../../../../../styles/navegador.css',
    '../../contabilidad.css',
    './cont-act-fijos-component.css'
  ]
})
export class ContActFijosComponent implements OnInit,OnDestroy{
  listActivosCont: any = [];
  rangoPeriodoActivos: Date[] | undefined;
  indicadorActivosGeneral:'hoy'|'esta_semana'|'este_mes'|'mes_anterior'|'otras_fechas'|'all_partidas' = 'hoy';
  loading = false;

  public modal_activo_deprec_detalle: boolean = false;
  deprec_pendientes_activo: any = [];
  deprec_registradas_activo: any = [];
  mejoras_registradas_activo: any = [];
  public view_form_reg_act_fijo: boolean = true;
  categorias_list: any = [];
  depreciacion_tipos: any = [];
  depreciacion_periodos: any = [];

  constructor(
    public validator: ValidatorServService,
    public actFijo: ActFijosService,
    private translate: TranslateService,
    private primeAlerts: MessageService,
    private cd: ChangeDetectorRef
  ){
    this.translate.setDefaultLang('en');
  }
  
  ngOnInit(): void {
    this.listActFijosTrue('hoy');
  }
  
  listActFijosTrue(filtro: 'hoy'|'esta_semana'|'este_mes'|'mes_anterior'|'otras_fechas'|'all_partidas') {
    this.indicadorActivosGeneral = filtro;
    this.loading = true; // Recomendado activar loading

    switch (this.indicadorActivosGeneral) {
      case "este_mes":
        this.actFijo.contabActFijosEsteMes().subscribe({
          next: (response) => this.procesar_respuesta_activo(response),
          error: (err) => this.error_alerta_activo(err)
        });
        break;
      case "mes_anterior":
        this.actFijo.contabActFijosMesAnterior().subscribe({
          next: (response) => this.procesar_respuesta_activo(response),
          error: (err) => this.error_alerta_activo(err)
        });
        break;
      case "otras_fechas":
        this.changeActivosPeriodos();
        break;
      case "all_partidas":
        this.actFijo.contabActFijosAllRegistros().subscribe({
          next: (response) => this.procesar_respuesta_activo(response),
          error: (err) => this.error_alerta_activo(err)
        });
        break;
      default:
        break;
    }
  }

  procesar_respuesta_activo(response: any){
    this.loading = false;
    if (response.status === 'success') {
      this.listActivosCont = response.datosActivo;
      this.cd.detectChanges(); // Forzamos detección de cambios si es necesario
    } else {
      this.listActivosCont = []; // O manejar mensaje de "sin datos"
    }
  }

  error_alerta_activo(error: any){
    this.loading = false;
    console.error('Error al cargar compras:', error);
    this.listActivosCont = [];
  }

  changeActivosPeriodos(){
    var act_otras_fechas = document.getElementById("act_otras_fechas");
    if (this.rangoPeriodoActivos && this.rangoPeriodoActivos[1]) {
      const dateInicio = this.rangoPeriodoActivos[0];
      const dateFin = this.rangoPeriodoActivos[1];
      if (dateInicio && dateFin) {
        const data_fecha_inicio = dateInicio.toISOString().split('T')[0];
        const data_fecha_fin = dateFin.toISOString().split('T')[0];
        const validacionInicio = dateInicio && this.validator.filtroFecha(data_fecha_inicio);
        const validacionFin = dateFin && this.validator.filtroFecha(data_fecha_fin);
        if (validacionInicio && validacionFin) {
          this.actFijo.contabActFijosPeriodoFechas(data_fecha_inicio,data_fecha_fin).subscribe({
            next: (response) => this.procesar_respuesta_activo(response),
            error: (err) => this.error_alerta_activo(err)
          });
        } else {
          this.loading = false;
          this.validator.errorInputRow(act_otras_fechas);
        }
      } else {
        this.validator.errorInputRow(act_otras_fechas);
        return;
      }
    } else {
      this.loading = false;
      this.validator.errorInputRow(act_otras_fechas);
    }
  }

  recargar_lista_activos() {
    this.listActFijosTrue(this.indicadorActivosGeneral);
  }

  descarga_excel_activos_fijos() { }

  verActivoFijoToDeprec(token_activof_unidad: any) {
    this.deprec_pendientes_activo = [];
    this.deprec_registradas_activo = [];
    this.mejoras_registradas_activo = [];

    forkJoin({
      detalle: this.actFijo.activoFijoDetalleToDeprec(token_activof_unidad),
      depreciaciones: this.actFijo.activoFijoDeprecionesRegistradas(token_activof_unidad),
      mejoras: this.actFijo.activoFijoMejorasRegistradas(token_activof_unidad)
    }).subscribe({
      next: (res:any) => {
        if (res.detalle.status === 'success' && res.depreciaciones.status === 'success') {
          this.deprec_pendientes_activo = res.detalle.lista_pendientes;
          this.deprec_registradas_activo = res.depreciaciones.depreciaciones;
          this.mejoras_registradas_activo = res.mejoras.mejoras;
          this.modal_activo_deprec_detalle = true;
          console.log("Datos cargados correctamente para el activo:", token_activof_unidad);
        }
      },
      error: (err) => {
        console.error("Fallo en la comunicación con el servidor contable", err);
      },
    });
  }

  activo_det_lock_deprec(actf:any){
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
        this.actFijo.bloqueaDepreciacionActivos(actf.token_activof_unidad).subscribe(
          response => {
            let translate_response = this.translate.instant(response.message);
            if (response.status == 'success') {
              Swal.fire({
                position:'center',
                icon: 'success',
                title: translate_response,
                showConfirmButton:false,
                timer: 3000
              })
              this.verActivoFijoToDeprec(actf.token_activof_unidad);
              this.recargar_lista_activos();
            }
            if (response.status == 'error') {
              Swal.fire({
                position:'top-end',
                icon: 'warning',
                title: translate_response,
                showConfirmButton:false,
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

  activo_det_unlock_deprec(actf:any){
    Swal.fire({
      title: this.translate.instant("swal_attenc"),
      text: this.translate.instant("swal_insert"),
      icon: 'warning',
      input: 'date', // <--- Esto genera el input de fecha automáticamente
      inputLabel: 'Fecha de registro',
      inputValue: new Date().toISOString().split('T')[0],
      confirmButtonColor: '#388E3C',
      confirmButtonText: this.translate.instant("swal_yes_insert"),
      showCancelButton: true,
      cancelButtonColor: '#D32F2F',
      cancelButtonText: this.translate.instant("swal_cancel"),
    }).then((result) => {
      if (result.isConfirmed) {
        const fechaSeleccionada = result.value; // Aquí tienes la fecha
        this.actFijo.desbloqueaDepreciacionActivos(actf.token_activof_unidad,fechaSeleccionada).subscribe(
          response => {
            let translate_response = this.translate.instant(response.message);
            if (response.status == 'success') {
              Swal.fire({
                position:'center',
                icon: 'success',
                title: translate_response,
                showConfirmButton:false,
                timer: 3000
              })
              this.verActivoFijoToDeprec(actf.token_activof_unidad);
              this.recargar_lista_activos();
            }
            if (response.status == 'error') {
              Swal.fire({
                position:'top-end',
                icon: 'warning',
                title: translate_response,
                showConfirmButton:false,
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

  activo_guarda_depreciacion(actf:any){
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
        this.actFijo.activoFijoDepreciar(actf.token_activof_unidad).subscribe(
          response => {
            let translate_response = this.translate.instant(response.message);
            if (response.status == 'success') {
              Swal.fire({
                position:'center',
                icon: 'success',
                title: translate_response,
                showConfirmButton:false,
                timer: 3000
              })
              this.recargar_lista_activos();
            }
            if (response.status == 'error') {
              Swal.fire({
                position:'top-end',
                icon: 'warning',
                title: translate_response,
                showConfirmButton:false,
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

  iniciar_deprec_fecha(event:any,actf:any){
    const validacion = event.value != '' && this.validator.filtroFecha(event.value) && actf;
    actf.fecha_iniciar_depreciacion = validacion ? event.value : '';
    validacion ? this.validator.correctoInputRow(event) : this.validator.errorInputRow(event);
  }

  activo_valida_deprec_save_fecha(actf:any): boolean {
    return actf.fecha_iniciar_depreciacion != "";
  }

  activo_guarda_deprec_fecha(actf:any){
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
        this.actFijo.guardarFechaDepreciacionActivos(actf.token_activof_unidad,actf.fecha_iniciar_depreciacion).subscribe(
          response => {
            let translate_response = this.translate.instant(response.message);
            if (response.status == 'success') {
              Swal.fire({
                position:'center',
                icon: 'success',
                title: translate_response,
                showConfirmButton:false,
                timer: 3000
              })
              this.recargar_lista_activos();
            }
            if (response.status == 'error') {
              Swal.fire({
                position:'top-end',
                icon: 'warning',
                title: translate_response,
                showConfirmButton:false,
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

  activo_lock_deprec(actf:any){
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
        this.actFijo.bloqueaDepreciacionActivos(actf.token_activof_unidad).subscribe(
          response => {
            let translate_response = this.translate.instant(response.message);
            if (response.status == 'success') {
              Swal.fire({
                position:'center',
                icon: 'success',
                title: translate_response,
                showConfirmButton:false,
                timer: 3000
              })
              this.recargar_lista_activos();
            }
            if (response.status == 'error') {
              Swal.fire({
                position:'top-end',
                icon: 'warning',
                title: translate_response,
                showConfirmButton:false,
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

  activo_unlock_deprec(actf:any){
    Swal.fire({
      title: this.translate.instant("swal_attenc"),
      text: this.translate.instant("swal_insert"),
      icon: 'warning',
      input: 'date', // <--- Esto genera el input de fecha automáticamente
      inputLabel: 'Fecha de registro',
      inputValue: new Date().toISOString().split('T')[0],
      confirmButtonColor: '#388E3C',
      confirmButtonText: this.translate.instant("swal_yes_insert"),
      showCancelButton: true,
      cancelButtonColor: '#D32F2F',
      cancelButtonText: this.translate.instant("swal_cancel"),
    }).then((result) => {
      if (result.isConfirmed) {
        const fechaSeleccionada = result.value; // Aquí tienes la fecha
        this.actFijo.desbloqueaDepreciacionActivos(actf.token_activof_unidad,fechaSeleccionada).subscribe(
          response => {
            let translate_response = this.translate.instant(response.message);
            if (response.status == 'success') {
              Swal.fire({
                position:'center',
                icon: 'success',
                title: translate_response,
                showConfirmButton:false,
                timer: 3000
              })
              this.recargar_lista_activos();
            }
            if (response.status == 'error') {
              Swal.fire({
                position:'top-end',
                icon: 'warning',
                title: translate_response,
                showConfirmButton:false,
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
    //this._proyServ.proyectosList().subscribe().unsubscribe();
  }   
}
