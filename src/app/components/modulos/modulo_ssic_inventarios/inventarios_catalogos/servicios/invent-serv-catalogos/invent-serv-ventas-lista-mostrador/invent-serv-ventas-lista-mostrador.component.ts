import { Component,OnInit, OnDestroy, ElementRef, ViewEncapsulation, Renderer2, ViewChild, Input, ChangeDetectorRef} from '@angular/core';
import { ServiciosService } from '../../../../../../../servicios/modulo_ssic_inventarios/inventarios_servicios/servicios.service';
import { ServiciosMostradorVentasService } from '../../../../../../../servicios/modulo_ssic_inventarios/inventarios_servicios/servicios-mostrador-ventas-service';
import { TranslateService } from '@ngx-translate/core';
import Swal from 'sweetalert2';
import { ComunicacionInternaService } from '../../../../../../../servicios/shared/communications/comunicacion-interna.service';
import { ValidatorServService } from '../../../../../../../servicios/shared/forms/validator-serv.service';
import { DescargaExcel } from '../../../../../../../servicios/shared/ui/descarga-excel';
import { Subject, takeUntil } from 'rxjs';
import { ExcelColumnas } from '../../../../../../../interfaces/ExcelColumnas';

@Component({
  selector: 'inventarios_serv_mostrador_ventas_lista',
  templateUrl: './invent-serv-ventas-lista-mostrador.component.html',
  standalone:false,
  styleUrls: [
    '../../../../../../../styles/listas_ps.css',
    '../../../../../../../styles/dropdown.css',
    '../../../../../../../styles/tabs.css',
    '../../../../../../../styles/input_group.css',
    '../../../../../../../styles/file_input.css',
    '../../../../../../../styles/buttons.css',
    '../../../../../../../styles/modals.css',
    '../../../../../../../styles/cabecera.css',
    '../../../../../../../styles/cards.css',
    '../../../../../../../styles/clientes.css',
    '../../../../../../../styles/collapsible.css',
    '../../../../../../../styles/row.css',
    '../../../../../../../styles/encabezados.css',
    '../../../../../../../styles/buscador.css',
    '../../../../../../../styles/radioButtons.css',
    '../../../../../../../styles/paginador.css',
    '../../../../../../../styles/landing.css',
    '../../../../../../../styles/loading.css',
    '../../../../../../../styles/listas_ps.css',
    '../../../../../../../styles/colores.css',
    '../../../../inventarios.css',
    './invent-serv-ventas-lista-mostrador.component.css'
  ],
  encapsulation: ViewEncapsulation.None,
})

export class InventServVentasMostradorListaComponent implements OnInit, OnDestroy{
  listaServTrueMostrador:any = [];
  indicadorServiciosMostrador:'hoy'|'esta_semana'|'este_mes'|'mes_anterior'|'otras_fechas'|'all_partidas' = 'hoy';
  rangoPeriodoMostradorServicios: Date[] | undefined;
  loading = false;

  buscarServTrueMostrador:any;

  windowInfoServMostradorVent = false;
  tokenInfoServ: string = "";
  folioInfoServ: string = "";
      
  private destruir$ = new Subject<void>();

  constructor(
    private translate:TranslateService,
    private servMainServ:ServiciosService,
    private mostrServicioServ:ServiciosMostradorVentasService,
    private validator:ValidatorServService,
    private relInterna:ComunicacionInternaService,
    private servXlsx:DescargaExcel,
    private cd: ChangeDetectorRef
  ) {
    //this.usuario = new Usuarios(1,"","","","","","","",1,1,"","","","");
  }

  ngOnInit(): void {
    this.verServiciosMostrador('hoy');
    this.getRespuestaRestoreServ();
    this.buscarServTrueMostrador = [
      'token_cat_servicios',
      'folio_sistema',
      'servicio',
      'authorized',
      'authorized_fecha',
      'utilizado'
    ];
  }

  getRespuestaRestoreServ(){
    this.relInterna.mensajeRestoreServ$.subscribe(
      (mensaje:any) => {
        if (mensaje == "servicio_restaurado_mostrador") {
          this.listaServiciosMostrador();
        }
      }
    );
  }

  listaServiciosMostrador() {
    this.verServiciosMostrador(this.indicadorServiciosMostrador);
  }

  verServiciosMostrador(filtro: 'hoy'|'esta_semana'|'este_mes'|'mes_anterior'|'otras_fechas'|'all_partidas') {
    this.indicadorServiciosMostrador = filtro;
    this.loading = true; // Recomendado activar loading
    let periodo_inicio = '';
    let periodo_fin = '';

    if (filtro == 'otras_fechas') {
      var serv_mostrador_otras_fechas = document.getElementById("serv_mostrador_otras_fechas");
      if (this.rangoPeriodoMostradorServicios && this.rangoPeriodoMostradorServicios.length === 2) {
        const dateInicio = this.rangoPeriodoMostradorServicios[0];
        const dateFin = this.rangoPeriodoMostradorServicios[1];
        if (dateInicio && dateFin) {
          const validacionInicio = this.validator.filtroFecha(dateInicio.toISOString().split('T')[0]);
          const validacionFin = this.validator.filtroFecha(dateFin.toISOString().split('T')[0]);
          if (validacionInicio && validacionFin) {
            periodo_inicio = dateInicio.toISOString().split('T')[0];
            periodo_fin = dateFin.toISOString().split('T')[0];
            this.validator.correctoInputRow(serv_mostrador_otras_fechas);
          } else {
            this.validator.errorInputRow(serv_mostrador_otras_fechas);
            return;
          }
        } else {
          this.validator.errorInputRow(serv_mostrador_otras_fechas);
          return;
        }
      } else {
        this.validator.errorInputRow(serv_mostrador_otras_fechas);
        return;
      }
    }
    
    this.mostrServicioServ.servicioMostradorVentasCatalogo(filtro,periodo_inicio,periodo_fin).pipe(takeUntil(this.destruir$)).subscribe({
      next: (response) => {
        this.loading = false;
        if (response.status === 'success') {
          this.listaServTrueMostrador = response.datosServicio;
          this.cd.detectChanges(); // Forzamos detección de cambios si es necesario
        } else {
          this.listaServTrueMostrador = []; // O manejar mensaje de "sin datos"
        }
      },
      error: (err) => {
        this.loading = false;
        console.error('Error al obtener la información solicitada:', err);
        this.listaServTrueMostrador = [];
      }
    });
  }
  
  descarga_excel_servicios(){
    const columnas:ExcelColumnas[] = [
      {label: "folio", field: "folio_sistema", align: "left"},
      {label: "servicio", field: "servicio", align: "left"},
      {label: "catalogo de sat", field: "catalogo_sat", align: "center"},
      {label: "Cuenta contable", field: "cuenta_contable", align: "center"},
    ];
    this.servXlsx.descarga_xlsx_documento(this.listaServTrueMostrador,columnas,'Servicios','catálogo de servicios.xlsx');
  }

  verServicioMostrador(servicio:any){
    //this.relInterna.mensajeVerServMostrador("ver servicio",token_cat_servicios);
    this.windowInfoServMostradorVent = true;
  
    // Asignar datos del servicio
    this.tokenInfoServ = servicio.token_cat_servicios;
    this.folioInfoServ = servicio.folio_sistema;
  }
  
  solicita_auth_servicio(token_cat_servicios:any){
    //console.log(token_cat_servicios);
    Swal.fire({
      title: this.translate.instant("swal_attenc"),
      text: this.translate.instant("swal_update"),
      icon: "warning",
      confirmButtonColor: "#388E3C",
      confirmButtonText: this.translate.instant("swal_yes_update"),
      showCancelButton: true,
      cancelButtonColor: "#D32F2F",
      cancelButtonText: this.translate.instant("swal_cancel"),
    }).then((result) => {
      if (result.isConfirmed) {
        this.servMainServ.solicitarValidateServicio(token_cat_servicios).subscribe(
          response => {
            let translate_response = this.translate.instant(response.message);
            if (response.status == "success") {
              setTimeout(function(){
                Swal.fire({
                  position:"center",
                  icon: "success",
                  title: translate_response,
                  showConfirmButton:false,
                  timer: 3000
                })
              },1000);
            }
            if (response.status == "error") {
              Swal.fire({
                position:"top-end",
                icon: "warning",
                title: translate_response,
                showConfirmButton:false,
                timer: 3000
              })
            }
          }, error => {
        console.log(error);
      }
        );
      }
    });
  }

  funcDeleteServEgr(token_cat_servicios:any){
    Swal.fire({
      title: this.translate.instant("swal_attenc"),
      text: "¿Desea eliminar este servicio?",
      icon: 'warning',
      confirmButtonColor: '#388E3C',
      confirmButtonText: this.translate.instant("swal_yes_delete"),
      showCancelButton: true,
      cancelButtonColor: '#D32F2F',
        cancelButtonText: this.translate.instant("swal_cancel"),
    }).then((result) => {
      if (result.isConfirmed) {
        //alert(dattknprod);
        this.mostrServicioServ.servicioMostradorVentasEliminar(token_cat_servicios).subscribe(
          response => {
            let translate_response = this.translate.instant(response.message);
            if (response.status == 'success') {
              Swal.fire({
                position:'center',
                icon: 'success',
                title: translate_response,
                showConfirmButton:false,
                timer: 3000
              });
              this.listaServiciosMostrador();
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
        )
      }
    });
  }

  ngOnDestroy() {
    this.destruir$.next();
    this.destruir$.complete();
  }
}
