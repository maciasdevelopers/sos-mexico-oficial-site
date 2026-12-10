import { ChangeDetectorRef, Component, ElementRef, Input, OnInit, Output, Renderer2, ViewChild } from '@angular/core';
import { PuntoVentaService } from '../../../../../../servicios/punto-venta.service';
import { Usuarios } from '../../../../../../modelos/Usuarios';
import { ValidatorServService } from '../../../../../../servicios/validator-serv.service';
import { ServEncryptService } from '../../../../../../servicios/ssic/serv-encrypt.service';
import Swal from 'sweetalert2';
import { MonedasService } from '../../../../../../servicios/monedas.service';
import { TranslateService } from '@ngx-translate/core';
import { Table } from 'primeng/table';
import { DescargaExcel } from '../../../../../../servicios/descarga-excel';
import { ExcelColumnas } from '../../../../../../interfaces/ExcelColumnas';
import { ComunicacionInternaService } from '../../../../../../servicios/comunicacion-interna.service';
//<qrcode [qrdata]="'Tu cadena de datos'" [width]="256" [errorCorrectionLevel]="'M'"></qrcode> imports QRCodeComponent,

@Component({
  selector: 'app-interno-tesoreria-catalogos',
  templateUrl: './punto_de_venta_lista.component.html',
  standalone:false,
  styleUrls: [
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
    '../../../../../../styles/loading.css',
    '../../../../../../styles/navegador.css',
    '../../../../../../styles/listas_ps.css',
    '../../../../../../styles/landing.css',
    '../../../../../../styles/colores.css',
    '../../../../../../styles/parallax.css',
    './punto_de_venta_lista.component.css']
})
export class PuntoVentaListaComponent implements OnInit {
  public usuario:Usuarios;
  puntoVentaListaActivos:any = [];
  indicadorPuntoVenta:'hoy'|'esta_semana'|'este_mes'|'mes_anterior'|'otras_fechas'|'all_partidas' = 'hoy';
  rangoPeriodoPuntoVenta: Date[] | undefined;

  verPuntoVentaInfo:boolean = false;
  puntoVentaToken:string = "";

  puntoVentaListaEliminados:any = [];

  verPVentaRegistro:boolean = false;
  verPuntosVentaEliminados:boolean = false;
  @ViewChild('listpVentaTable') table_pv!: Table;

  constructor(
    private monedasServ:MonedasService,
    private renderer:Renderer2,
    private pvserv:PuntoVentaService,
    private validator:ValidatorServService,
    private translate:TranslateService,
    private servXlsx:DescargaExcel,
    private relInterna:ComunicacionInternaService,
    private encryptor:ServEncryptService,
    private cd: ChangeDetectorRef
  ) {
    this.usuario = new Usuarios(1,"","","","","","","",1,1,"","","","");
  }

  ngOnInit(): void {
    this.verPuntosDeVentaActivos('hoy');
    this.catalogo_puntos_de_venta_false();
  }

  getRespuestaRegistro(){
    this.relInterna.mensajeInsertCUENTA$.subscribe(
      (mensaje:any) => {
        mensaje == "registro aprobado" ? this.listaPuntosVentaActivos() : null;
      }
    );
  }

  listaPuntosVentaActivos() {
    this.verPuntosDeVentaActivos(this.indicadorPuntoVenta);
  }

  verPuntosDeVentaActivos(filtro: 'hoy'|'esta_semana'|'este_mes'|'mes_anterior'|'otras_fechas'|'all_partidas'){
    this.indicadorPuntoVenta = filtro;
    let periodo_inicio = '';
    let periodo_fin = '';

    if (filtro == 'otras_fechas') {
      var puntos_venta_otras_fechas = document.getElementById("puntos_venta_otras_fechas");
      if (this.rangoPeriodoPuntoVenta && this.rangoPeriodoPuntoVenta[1]) {
        const dateInicio = this.rangoPeriodoPuntoVenta[0];
        const dateFin = this.rangoPeriodoPuntoVenta[1];
        if (dateInicio && dateFin) {
          const validacionInicio = this.validator.filtroFecha(dateInicio.toISOString().split('T')[0]);
          const validacionFin = this.validator.filtroFecha(dateFin.toISOString().split('T')[0]);
          if (validacionInicio && validacionFin) {
            periodo_inicio = dateInicio.toISOString().split('T')[0];
            periodo_fin = dateFin.toISOString().split('T')[0];
            this.validator.correctoInputRow(puntos_venta_otras_fechas);
          } else {
            this.validator.errorInputRow(puntos_venta_otras_fechas);
          }
        } else {
          this.validator.errorInputRow(puntos_venta_otras_fechas);
          return;
        }
      } else {
        this.validator.errorInputRow(puntos_venta_otras_fechas);
      }
    }

    this.pvserv.catalogoPuntoDeVenta(filtro,periodo_inicio,periodo_fin).subscribe({
      next: (response) => this.procesarRespuestaPuntosVenta(response),
      error: (err) => this.manejarErrorPuntosVenta(err)
    });
  }

  private procesarRespuestaPuntosVenta(response: any) {
    if (response.status === 'success') {
      this.puntoVentaListaActivos = response.catalogo;
      this.cd.detectChanges();
    } else {
      this.puntoVentaListaActivos = [];
    }
  }

  private manejarErrorPuntosVenta(error: any) {
    console.error('Error al cargar puntos de venta:', error);
    this.puntoVentaListaActivos = [];
  }

  descarga_excel_pventa(){ 
    const columnas:ExcelColumnas[] = [
      {label: "folio", field: "folio_puntodeventa", align: "center"},
      {label: "alias", field: "pv_alias", align: "left"},
      {label: "Establecimiento", field: "pv_direccion", align: "center"},
      {label: "Responsable", field: "pv_responsable", align: "center"},
      {label: this.translate.instant("observ"), field: "pv_observaciones", align: "left"}
    ];
    this.servXlsx.descarga_xlsx_documento(this.puntoVentaListaActivos,columnas,'Punto de venta','catálogo de puntos de venta.xlsx');
  }

  desglosePuntoVenta(token_puntodeventa:any):void{
    this.verPuntoVentaInfo = true;
    this.puntoVentaToken = token_puntodeventa;
  }

  actualizaPuntoVenta(token_puntodeventa:any,pv_alias:any,pv_tipo:any,pv_tasa_tarifa:any,pv_importe:any):void{
    /*Swal.fire({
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
        this.pvserv.actualizarPuntoVenta(token_puntodeventa,pv_alias,pv_tipo,pv_tasa_tarifa,pv_importe).subscribe(
          response => {
            let translate_response = this.translate.instant(response.message);
            if (response.status == 'success') {
              setTimeout(function(){
                Swal.fire({
                  position:'center',
                  icon: 'success',
                  title: translate_response,
                  showConfirmButton:false,
                  timer: 3000
                })
              },1000);
              this.listaPuntosVentaActivos();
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
            //console.log(error);
          }
        )
      }
    });*/
  }

  eliminaPuntoVenta(token_puntodeventa:any){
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
        this.pvserv.papeleraSavePuntoVenta(token_puntodeventa).subscribe(
          response => {
            let translate_response = this.translate.instant(response.message);
            if (response.status == 'success') {
              setTimeout(function(){
                Swal.fire({
                  position:'center',
                  icon: 'success',
                  title: translate_response,
                  showConfirmButton:false,
                  timer: 3000
                })
              },1000);
              this.listaPuntosVentaActivos();
              this.catalogo_puntos_de_venta_false();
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
            //console.log(error);
          }
        )
      }
    });
  }

  catalogo_puntos_de_venta_false(){
    this.pvserv.catalogoPuntoVentaEliminados().subscribe(
      response => {
        //console.log(response.status);
        if (response.status == 'success') {
          this.puntoVentaListaEliminados = response.catalogo;
        } else {
          this.puntoVentaListaEliminados = [];
        }
      },
      error =>{
        //console.log(error);
      }
    );
  }

  restauraPuntoVenta(token_puntodeventa:any){
    Swal.fire({
      title: this.translate.instant("swal_attenc"),
      text: this.translate.instant("swal_restore"),
      icon: 'warning',
      confirmButtonColor: '#388E3C',
      confirmButtonText: this.translate.instant("swal_yes_restore"),
      showCancelButton: true,
      cancelButtonColor: '#D32F2F',
      cancelButtonText: this.translate.instant("swal_cancel"),
    }).then((result) => {
      if (result.isConfirmed) {
        this.pvserv.restaurarPuntoVenta(token_puntodeventa).subscribe(
          response => {
            let translate_response = this.translate.instant(response.message);
            if (response.status == 'success') {
              setTimeout(function(){
                Swal.fire({
                  position:'center',
                  icon: 'success',
                  title: translate_response,
                  showConfirmButton:false,
                  timer: 3000
                })
              },1000);
              this.listaPuntosVentaActivos();
              this.catalogo_puntos_de_venta_false();
              this.cd.detectChanges();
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
            //console.log(error);
          }
        )
      }
    });
  }

  eliminaPermPuntoVenta(token_puntodeventa:any){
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
        this.pvserv.eliminarPermPuntoVenta(token_puntodeventa).subscribe(
          response => {
            let translate_response = this.translate.instant(response.message);
            if (response.status == 'success') {
              setTimeout(function(){
                Swal.fire({
                  position:'center',
                  icon: 'success',
                  title: translate_response,
                  showConfirmButton:false,
                  timer: 3000
                })
              },1000);
              this.listaPuntosVentaActivos();
              this.catalogo_puntos_de_venta_false();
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
            //console.log(error);
          }
        )
      }
    });
  }
}
