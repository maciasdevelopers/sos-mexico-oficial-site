//import { Component, OnInit } from '@angular/core';
import { ChangeDetectorRef, Component,OnInit } from '@angular/core';
import Swal from 'sweetalert2';
import { ServEncryptService } from '../../../../../../servicios/ssic/serv-encrypt.service';
import { DescuentosService } from '../../../../../../servicios/ssic/descuentos.service';
import { Usuarios } from '../../../../../../modelos/Usuarios';
import { ValidatorServService } from '../../../../../../servicios/validator-serv.service';
import { TranslateService } from '@ngx-translate/core';

@Component({
  selector: 'ingr_catalogos_descuentos_catalogo',
  templateUrl: './descuento_catalogo.component.html',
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
    '../../../ingresos.css',
    './descuento_catalogo.component.css'
  ]
})

export class ListaDescuentosIngresosComponent implements OnInit {
  public usuario: Usuarios;

  listaDescuentos:any = [];
  indicadorDescuentosEnabled:'hoy'|'esta_semana'|'este_mes'|'mes_anterior'|'otras_fechas'|'all_partidas' = 'hoy';
  rangoPeriodoDescuentosEnabled: Date[] | undefined;

  listaDescuentosDeshabilitados:any = [];
  indicadorDescuentosDisabled:'hoy'|'esta_semana'|'este_mes'|'mes_anterior'|'otras_fechas'|'all_partidas' = 'hoy';
  rangoPeriodoDescuentosDisabled: Date[] | undefined;

  public windowDescuentosInfo:boolean = false;
  public tokenDescuentosInfo:string = "";

  listaDescuentosEliminados:any = [];
  public windowDescuentosDeleted:boolean = false;

  constructor(
    private _descServ: DescuentosService,
    private validator:ValidatorServService,
    private encryptor:ServEncryptService,
    private translate:TranslateService,
    private cd: ChangeDetectorRef
  ) {
    this.usuario = new Usuarios(1,"","","","","","","",1,1,"","","","");
  }

  ngOnInit(): void {
    this.verDescuentosHabilitados('hoy');
    this.verDescuentosDeshabilitados('hoy');
    this.listasDescuentosEliminados();
  }

  listaDescuentosHabilitados() {
    this.verDescuentosHabilitados(this.indicadorDescuentosEnabled);
  }

  verDescuentosHabilitados(filtro: 'hoy'|'esta_semana'|'este_mes'|'mes_anterior'|'otras_fechas'|'all_partidas'){
    this.indicadorDescuentosEnabled = filtro;
    let periodo_inicio = '';
    let periodo_fin = '';

    if (filtro == 'otras_fechas') {
      var descu_vig_otras_fechas = document.getElementById("descu_vig_otras_fechas");
      if (this.rangoPeriodoDescuentosEnabled && this.rangoPeriodoDescuentosEnabled[1]) {
        const dateInicio = this.rangoPeriodoDescuentosEnabled[0];
        const dateFin = this.rangoPeriodoDescuentosEnabled[1];
        if (dateInicio && dateFin) {
          const validacionInicio = this.validator.filtroFecha(dateInicio.toISOString().split('T')[0]);
          const validacionFin = this.validator.filtroFecha(dateFin.toISOString().split('T')[0]);
          if (validacionInicio && validacionFin) {
            periodo_inicio = dateInicio.toISOString().split('T')[0];
            periodo_fin = dateFin.toISOString().split('T')[0];
            this.validator.correctoInputRow(descu_vig_otras_fechas);
          } else {
            this.validator.errorInputRow(descu_vig_otras_fechas);
          }
        } else {
          this.validator.errorInputRow(descu_vig_otras_fechas);
          return;
        }
      } else {
        this.validator.errorInputRow(descu_vig_otras_fechas);
      }
    }

    //this._descServ.getListaDescuentos().subscribe((data: any) => {
    //  //console.log(data);
    //  if (data.status == 'success') {        
    //    this.listaDescuentos = Object.values(data.descuentos);
    //  }
    //});
    this._descServ.getListaDescuentos(filtro,periodo_inicio,periodo_fin).subscribe({
      next: (response) => {        
        if (response.status === 'success') {
          this.listaDescuentos = response.descuentos;
          this.cd.detectChanges();
        } else {
          this.listaDescuentos = [];
        }
      },
      error: (err) => {
        console.error('Error al cargar descuentos:', err);
        this.listaDescuentos = [];
      }
    });
  }

  listaDescuentosDesHabilitados() {
    this.verDescuentosDeshabilitados(this.indicadorDescuentosDisabled);
  }

  verDescuentosDeshabilitados(filtro: 'hoy'|'esta_semana'|'este_mes'|'mes_anterior'|'otras_fechas'|'all_partidas'){
    this.indicadorDescuentosDisabled = filtro;
    let periodo_inicio = '';
    let periodo_fin = '';

    if (filtro == 'otras_fechas') {
      var descu_disabled_otras_fechas = document.getElementById("descu_disabled_otras_fechas");
      if (this.rangoPeriodoDescuentosDisabled && this.rangoPeriodoDescuentosDisabled[1]) {
        const dateInicio = this.rangoPeriodoDescuentosDisabled[0];
        const dateFin = this.rangoPeriodoDescuentosDisabled[1];
        if (dateInicio && dateFin) {
          const validacionInicio = this.validator.filtroFecha(dateInicio.toISOString().split('T')[0]);
          const validacionFin = this.validator.filtroFecha(dateFin.toISOString().split('T')[0]);
          if (validacionInicio && validacionFin) {
            periodo_inicio = dateInicio.toISOString().split('T')[0];
            periodo_fin = dateFin.toISOString().split('T')[0];
            this.validator.correctoInputRow(descu_disabled_otras_fechas);
          } else {
            this.validator.errorInputRow(descu_disabled_otras_fechas);
          }
        } else {
          this.validator.errorInputRow(descu_disabled_otras_fechas);
          return;
        }
      } else {
        this.validator.errorInputRow(descu_disabled_otras_fechas);
      }
    }

    this._descServ.getListadescuentosdesac(filtro,periodo_inicio,periodo_fin).subscribe({
      next: (response) => {        
        if (response.status === 'success') {
          this.listaDescuentosDeshabilitados = response.descuentos;
          this.cd.detectChanges();
        } else {
          this.listaDescuentosDeshabilitados = [];
        }
      },
      error: (err) => {
        console.error('Error al cargar descuentos:', err);
        this.listaDescuentosDeshabilitados = [];
      }
    });
  }

  openwindowDescuentosEliminados(){
    this.windowDescuentosDeleted = true;
  }

  listasDescuentosEliminados(){
    //this._descServ.getListadescuentosdelete().subscribe((data: any) => {
    //  //console.log(data);
    //  if (data.status == 'success') {
    //    this.listaDescuentosEliminados = Object.values(data.descuentos);
    //  }
    //});

    this._descServ.getListadescuentosdelete().subscribe({
      next: (response) => {        
        if (response.status === 'success') {
          this.listaDescuentosEliminados = response.descuentos;
          this.cd.detectChanges();
        } else {
          this.listaDescuentosEliminados = [];
        }
      },
      error: (err) => {
        console.error('Error al cargar descuentos:', err);
        this.listaDescuentosEliminados = [];
      }
    });
  }

  openDescuentoInfo(listaDesc:any){
    this.windowDescuentosInfo = true;
    this.tokenDescuentosInfo = listaDesc.token_descuentos;
  }

  eliminaDescuento(token_descuento:any){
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
        this._descServ.eliminarDescuento(token_descuento).subscribe(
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
              this.listaDescuentosHabilitados();
              this.listaDescuentosDesHabilitados();
              this.listasDescuentosEliminados();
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
        );
      }
    })
  }

  restauraDescuento(token_descuento:any){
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
        this._descServ.restaurarDescuento(token_descuento).subscribe(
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
              this.listaDescuentosHabilitados();
              this.listaDescuentosDesHabilitados();
              this.listasDescuentosEliminados();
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
        );
      }
    })
  }

  eliminaPermDescuento(token_descuento:any){
    Swal.fire({
      title: this.translate.instant("swal_attenc"),
      text: "¿Desea eliminar el descuento seleccionado?",
      icon: 'warning',
      confirmButtonColor: '#388E3C',
      confirmButtonText: 'Sí, vincular',
      showCancelButton: true,
      cancelButtonColor: '#D32F2F',
        cancelButtonText: this.translate.instant("swal_cancel"),
    }).then((result) => {
      if (result.isConfirmed) {
        this._descServ.eliminarPermDescuento(token_descuento).subscribe(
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
              this.listaDescuentosHabilitados();
              this.listaDescuentosDesHabilitados();
              this.listasDescuentosEliminados();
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
        );
      }
    })
  }

}
