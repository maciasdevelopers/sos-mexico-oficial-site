import { ChangeDetectorRef, Component,OnInit, Renderer2 } from '@angular/core';
import { InterfServicios } from '../../../../../../interfaces/intef-servicios';
import Swal from 'sweetalert2';
import { IntefPromociones } from '../../../../../../interfaces/intef-promociones';
import { PromocionesService } from '../../../../../../servicios/ssic/promociones.service';
import { SentinelArkManager } from '../../../../../../servicios/sentinel-ark-manager';
import { Usuarios } from '../../../../../../modelos/Usuarios';
import { promocionesAngularModelo } from '../../../../../../modelos/promocionesAngularModelo';
import { ValidatorServService } from '../../../../../../servicios/validator-serv.service';
import { ServEncryptService } from '../../../../../../servicios/ssic/serv-encrypt.service';
import { TranslateService } from '@ngx-translate/core';

@Component({
  selector: 'ingr_catalogos_promociones_catalogo',
  templateUrl:'./promocion_catalogo.component.html',
  standalone:false,
  styleUrls: [
    '../../../../../../styles/listas_ps.css',
    '../../../../../../styles/datatable.css',
    '../../../../../../styles/dropdown.css',
    '../../../../../../styles/field_header.css',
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
    '../../../../../../styles/paginador.css',
    '../../../../../../styles/loading.css',
    '../../../../../../styles/navegador.css',
    '../../../../../../styles/colores.css',
    '../../../ingresos.css',
    './promocion_catalogo.component.css']
})

export class ListaPromocionesIngresosComponent implements OnInit {
  options = {};
  public usuario: Usuarios;
  arrayPromociones:any = [];
  indicadorPromocionesEnabled:'hoy'|'esta_semana'|'este_mes'|'mes_anterior'|'otras_fechas'|'all_partidas' = 'hoy';
  rangoPeriodoPromocionesEnabled: Date[] | undefined;

  listPromocionesDisabled:any = [];
  indicadorPromocionesDisabled:'hoy'|'esta_semana'|'este_mes'|'mes_anterior'|'otras_fechas'|'all_partidas' = 'hoy';
  rangoPeriodoPromocionesDisabled: Date[] | undefined;
  
  public windowPromocionesInfo:boolean = false;
  public tokenPromocionInfo:string = "";

  arrayPromocionesDelete:any = [];
  public windowPromocionesDeleted:boolean = false;

  constructor(
    private renderer: Renderer2,
    private _promoServ: PromocionesService,
    private validator:ValidatorServService,
    private sentinela:SentinelArkManager,
    private encryptor:ServEncryptService,
    private translate:TranslateService,
    private cd: ChangeDetectorRef
  ) {
      this.usuario = new Usuarios(1,"","","","","","","",1,1,"","","","");
    }

  ngOnInit(): void {
    this.verPromocionesHabilitadas('hoy');
    this.verPromocionesDeshabilitadas('hoy');
    this.listasDeletedPromociones();
  }

  listaPromocionesHabilitadas() {
    this.verPromocionesHabilitadas(this.indicadorPromocionesEnabled);
  }

  verPromocionesHabilitadas(filtro: 'hoy'|'esta_semana'|'este_mes'|'mes_anterior'|'otras_fechas'|'all_partidas'){
    this.indicadorPromocionesEnabled = filtro;
    let periodo_inicio = '';
    let periodo_fin = '';

    if (filtro == 'otras_fechas') {
      var promo_vig_otras_fechas = document.getElementById("promo_vig_otras_fechas");
      if (this.rangoPeriodoPromocionesEnabled && this.rangoPeriodoPromocionesEnabled[1]) {
        const dateInicio = this.rangoPeriodoPromocionesEnabled[0];
        const dateFin = this.rangoPeriodoPromocionesEnabled[1];
        if (dateInicio && dateFin) {
          const validacionInicio = this.validator.filtroFecha(dateInicio.toISOString().split('T')[0]);
          const validacionFin = this.validator.filtroFecha(dateFin.toISOString().split('T')[0]);
          if (validacionInicio && validacionFin) {
            periodo_inicio = dateInicio.toISOString().split('T')[0];
            periodo_fin = dateFin.toISOString().split('T')[0];
            this.validator.correctoInputRow(promo_vig_otras_fechas);
          } else {
            this.validator.errorInputRow(promo_vig_otras_fechas);
          }
        } else {
          this.validator.errorInputRow(promo_vig_otras_fechas);
          return;
        }
      } else {
        this.validator.errorInputRow(promo_vig_otras_fechas);
      }
    }
    
    //this._descServ.getListaDescuentos(filtro,periodo_inicio,periodo_fin).subscribe({
    //  next: (response) => {        
    //    if (response.status === 'success') {
    //      this.listaDescuentos = response.descuentos;
    //      this.cd.detectChanges();
    //    } else {
    //      this.listaDescuentos = [];
    //    }
    //  },
    //  error: (err) => {
    //    console.error('Error al cargar cuentas bancarias:', err);
    //    this.listaDescuentos = [];
    //  }
    //});

    this._promoServ.getListaPromociones().subscribe((data: any) => {
      console.log(data);
      if (data.status == 'success') {        
        this.arrayPromociones = Object.values(data.promociones);
      }
    });
  }

  listaPromocionesDeshabilitadas() {
    this.verPromocionesDeshabilitadas(this.indicadorPromocionesDisabled);
  }

  verPromocionesDeshabilitadas(filtro: 'hoy'|'esta_semana'|'este_mes'|'mes_anterior'|'otras_fechas'|'all_partidas'){
    this.indicadorPromocionesDisabled = filtro;
    let periodo_inicio = '';
    let periodo_fin = '';

    if (filtro == 'otras_fechas') {
      var promo_disabled_otras_fechas = document.getElementById("promo_disabled_otras_fechas");
      if (this.rangoPeriodoPromocionesDisabled && this.rangoPeriodoPromocionesDisabled[1]) {
        const dateInicio = this.rangoPeriodoPromocionesDisabled[0];
        const dateFin = this.rangoPeriodoPromocionesDisabled[1];
        if (dateInicio && dateFin) {
          const validacionInicio = this.validator.filtroFecha(dateInicio.toISOString().split('T')[0]);
          const validacionFin = this.validator.filtroFecha(dateFin.toISOString().split('T')[0]);
          if (validacionInicio && validacionFin) {
            periodo_inicio = dateInicio.toISOString().split('T')[0];
            periodo_fin = dateFin.toISOString().split('T')[0];
            this.validator.correctoInputRow(promo_disabled_otras_fechas);
          } else {
            this.validator.errorInputRow(promo_disabled_otras_fechas);
          }
        } else {
          this.validator.errorInputRow(promo_disabled_otras_fechas);
          return;
        }
      } else {
        this.validator.errorInputRow(promo_disabled_otras_fechas);
      }
    }

    //this._descServ.getListadescuentosdesac(filtro,periodo_inicio,periodo_fin).subscribe({
    //  next: (response) => {        
    //    if (response.status === 'success') {
    //      this.listaDescuentosDeshabilitados = response.descuentos;
    //      this.cd.detectChanges();
    //    } else {
    //      this.listaDescuentosDeshabilitados = [];
    //    }
    //  },
    //  error: (err) => {
    //    console.error('Error al cargar cuentas bancarias:', err);
    //    this.listaDescuentosDeshabilitados = [];
    //  }
    //});


    this._promoServ.getListapromocionesdesac().subscribe((data: any) => {
      console.log(data);
      if (data.status == 'success') {        
        this.listPromocionesDisabled = Object.values(data.promociones);
      }
    });
  }

  openPromocionInfo(listaPromo:any){
    this.windowPromocionesInfo = true;
    this.tokenPromocionInfo = listaPromo.token_promocion;
  }

  eliminaPromocion(token_promocion:any){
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
        this._promoServ.eliminarPromocion(token_promocion).subscribe(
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
              this.listaPromocionesHabilitadas();
              this.listaPromocionesDeshabilitadas();
              this.listasDeletedPromociones();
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

  openWindowPromocionesEliminadas(){
    this.windowPromocionesDeleted = true;
  }

  listasDeletedPromociones(){
    this._promoServ.getListapromocionesdelete().subscribe((data: any) => {
      console.log(data);
      if (data.status == 'success') {        
        this.arrayPromocionesDelete = Object.values(data.promociones);
      }
    });
  }

  restauraPromocion(token_promocion:any){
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
        this._promoServ.restaurarPromocion(token_promocion).subscribe(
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
              this.listaPromocionesHabilitadas();
              this.listaPromocionesDeshabilitadas();
              this.listasDeletedPromociones();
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

  eliminaPermPromocion(token_promocion:any){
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
        this._promoServ.eliminarPermPromocion(token_promocion).subscribe(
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
              this.listaPromocionesHabilitadas();
              this.listaPromocionesDeshabilitadas();
              this.listasDeletedPromociones();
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
}
