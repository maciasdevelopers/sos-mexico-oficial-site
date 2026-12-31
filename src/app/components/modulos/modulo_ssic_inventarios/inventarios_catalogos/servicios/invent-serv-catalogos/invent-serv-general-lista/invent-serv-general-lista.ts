import { Component,OnInit, signal, ChangeDetectorRef, OnDestroy} from '@angular/core';
import { ServiciosService } from '../../../../../../../servicios/modulo_ssic_inventarios/inventarios_servicios/servicios.service';
import { TranslateService } from '@ngx-translate/core';
import Swal from 'sweetalert2';
import { ComunicacionInternaService } from '../../../../../../../servicios/shared/communications/comunicacion-interna.service';
import { ValidatorServService } from '../../../../../../../servicios/shared/forms/validator-serv.service';
import { DescargaExcel } from '../../../../../../../servicios/shared/ui/descarga-excel';
import { ExcelColumnas } from '../../../../../../../interfaces/ExcelColumnas';
import { Subject, takeUntil } from 'rxjs';
import { Html5Qrcode, Html5QrcodeScanner } from 'html5-qrcode';
import { ServiciosComprasService } from '../../../../../../../servicios/modulo_ssic_inventarios/inventarios_servicios/servicios-compras-service';
import { ServiciosVentasService } from '../../../../../../../servicios/modulo_ssic_inventarios/inventarios_servicios/servicios-ventas-service';
import { ServiciosMostradorVentasService } from '../../../../../../../servicios/modulo_ssic_inventarios/inventarios_servicios/servicios-mostrador-ventas-service';

@Component({
  selector: 'inventarios_serv_general_lista',
  standalone: false,
  templateUrl: './invent-serv-general-lista.html',
  styleUrl: './invent-serv-general-lista.css'
})
export class InventServGeneralLista implements OnInit, OnDestroy{
  listaGeneralServiciosTRUE:any = [];
  indicadorServiciosGeneral:'hoy'|'esta_semana'|'este_mes'|'mes_anterior'|'otras_fechas'|'all_partidas' = 'hoy';
  rangoPeriodoServicios: Date[] | undefined;
  loading = false;
  
  // Estado de modales QR y detalle de cliente
  windowQRScanToViewServ = false;
  windowServViewQRGenerado = false;
  validateQRcodeServ = false;
  procesandoQrServ = false;
  windowInfoServCompras = false;
  windowInfoServVentas = false;
  windowInfoServMostradorVent = false;
  tokenInfoServ: string = "";
  folioInfoServ: string = "";

  readonly qrUrl = signal<string | null>(null);
  qrScanner?: Html5QrcodeScanner;

  private abrirModalTimer?: ReturnType<typeof setTimeout>;
    
  private destruir$ = new Subject<void>();

  constructor(
    private translate:TranslateService,
    private _servicioServ:ServiciosService,
    private comprasServServ:ServiciosComprasService,
    private ventServServ:ServiciosVentasService,
    private mostrServicioServ:ServiciosMostradorVentasService,
    private validator:ValidatorServService,
    private relInterna:ComunicacionInternaService,
    private servXlsx:DescargaExcel,
    private cd: ChangeDetectorRef
  ) {
  }

  ngOnInit(): void {
    this.getRespuestaRegistroINVENT();
    this.getRespuestaRestoreServ();
    this.verServiciosGralList('hoy');
  }

  getRespuestaRestoreServ(){
    this.relInterna.mensajeRestoreServ$.subscribe(
      (mensaje:any) => {
        if (mensaje == "servicio_restaurado_compras" || mensaje == "servicio_restaurado_ventas" || mensaje == "servicio_restaurado_mostrador") {
          this.listaGeneralServicios();
        }
      }
    );
  }

  listaGeneralServicios(){
   this.verServiciosGralList(this.indicadorServiciosGeneral);
  }

  verServiciosGralList(filtro: 'hoy'|'esta_semana'|'este_mes'|'mes_anterior'|'otras_fechas'|'all_partidas') {
    this.indicadorServiciosGeneral = filtro;
    this.loading = true; // Recomendado activar loading
    let periodo_inicio = '';
    let periodo_fin = '';

    if (filtro == 'otras_fechas') {
      var servicios_otras_fechas = document.getElementById("servicios_otras_fechas");
      if (this.rangoPeriodoServicios && this.rangoPeriodoServicios.length === 2) {
        const dateInicio = this.rangoPeriodoServicios[0];
        const dateFin = this.rangoPeriodoServicios[1];
        if (dateInicio && dateFin) {
          const validacionInicio = this.validator.filtroFecha(dateInicio.toISOString().split('T')[0]);
          const validacionFin = this.validator.filtroFecha(dateFin.toISOString().split('T')[0]);
          if (validacionInicio && validacionFin) {
            periodo_inicio = dateInicio.toISOString().split('T')[0];
            periodo_fin = dateFin.toISOString().split('T')[0];
            this.validator.correctoInputRow(servicios_otras_fechas);
          } else {
            this.validator.errorInputRow(servicios_otras_fechas);
            return;
          }
        } else {
          this.validator.errorInputRow(servicios_otras_fechas);
          return;
        }
      } else {
        this.validator.errorInputRow(servicios_otras_fechas);
        return;
      }
    }
    
    this._servicioServ.serviciosCatalogoGeneral(filtro,periodo_inicio,periodo_fin).pipe(takeUntil(this.destruir$)).subscribe({
      next: (response) => {
        this.loading = false;
        if (response.status === 'success') {
          this.listaGeneralServiciosTRUE = response.datosServicio;
          this.cd.detectChanges(); // Forzamos detección de cambios si es necesario
        } else {
          this.listaGeneralServiciosTRUE = []; // O manejar mensaje de "sin datos"
        }
      },
      error: (err) => {
        this.loading = false;
        console.error('Error al obtener la información solicitada:', err);
        this.listaGeneralServiciosTRUE = [];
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
    this.servXlsx.descarga_xlsx_documento(this.listaGeneralServiciosTRUE,columnas,'Servicios','catálogo de servicios.xlsx');
  }

  verServicioDesglose(servicio:any){
    console.log(servicio.proceso);
    if (!servicio) return;    
    // Reiniciar estados de las ventanas
    this.windowInfoServCompras = false;
    this.windowInfoServVentas = false;
    this.windowInfoServMostradorVent = false;
  
    // Asignar ventana según el proceso (evitando else anidados)
    if (servicio.proceso === 'compra') {
      this.windowInfoServCompras = true;
    } else if (servicio.modulo_mostrador) {
      this.windowInfoServMostradorVent = true;
    } else {
      this.windowInfoServVentas = true;
    }
  
    // Asignar datos del servicio
    this.tokenInfoServ = servicio.token_cat_servicios;
    this.folioInfoServ = servicio.folio_sistema;
  }
  
  cargarEImprimirQr(tokenServicios: string): void {
    this.windowServViewQRGenerado = false;
    this._servicioServ.getQrServImagen(tokenServicios).subscribe({
      next: (blob) => {
        const url = URL.createObjectURL(blob);
        this.qrUrl.set(url);
        this.windowServViewQRGenerado = true;
      },
      error: (err) => console.error(err),
    });
  }

  getRespuestaRegistroINVENT(){
    this.relInterna.mensajeInsertServCompras$.subscribe(
      (mensaje:any) => {
        if (mensaje == "servicio registrado") {
          this.listaGeneralServicios();
          //this.viewSeccionServInventComprasReg = false;
        }
      }
    );
  }

  funcDeleteServEgr(servicio:any){
    if (!servicio) return;    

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
        // Asignar ventana según el proceso (evitando else anidados)
        if (servicio.proceso === 'compra') {
          this.comprasServServ.servicioComprasEliminar(servicio.token_cat_servicios).subscribe(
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
                this.listaGeneralServicios();
                //this.listaEliminadosServicios();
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
        } else if (servicio.modulo_mostrador) {
          this.ventServServ.servicioVentasEliminar(servicio.token_cat_servicios).subscribe(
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
                this.listaGeneralServicios();
                //this.listaEliminadosServicios();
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
        } else {
          this.mostrServicioServ.servicioMostradorVentasEliminar(servicio.token_cat_servicios).subscribe(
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
                this.listaGeneralServicios();
                //this.listaEliminadosServicios();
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
      }
    });
  }

  ngOnDestroy() {
    this.destruir$.next();
    this.destruir$.complete();
  }
}
