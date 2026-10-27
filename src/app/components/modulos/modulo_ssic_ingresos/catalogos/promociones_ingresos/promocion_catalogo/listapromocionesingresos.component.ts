import { Component,OnInit, Renderer2 } from '@angular/core';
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
  selector: 'ingr_catalogos_promiociones_catalogo',
  templateUrl:
  './listapromocionesingresos.component.html',
  standalone:false,
  styleUrls: [
    '../../../../../../styles/listas_ps.css',
    '../../../../../../styles/datatable.css',
    '../../../../../../styles/dropdown.css',
    '../../../../../../styles/explain.css',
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
    './listapromocionesingresos.component.css']
})

export class ListaPromocionesIngresosComponent implements OnInit {
  options = {};

  public isTrueCollapsed:boolean = true;
  public isDisabledCollapsed:boolean = false;
  public isDeletedCollapsed:boolean = false;

  pagePromoVigentes:number = 1;
  pagePromoDesact:number = 1;
  pagePromoDeleted:number = 1;

  public mayusAccess:boolean;
  public numberAccess:boolean;
  public symbolAccess:boolean;
  public accessCode:any;
  public enabledAccess:any;

  public promocionesModelo: promocionesAngularModelo;

  public usuario: Usuarios;
  arrayServiciosVig : InterfServicios[] = [];
  public tknPromocion:string;

  datosDetallePromo:any = [];

  servDetallePromo:any = []; pageservDetallePromo:number = 1;
  servDetalleVinculados:any = []; pageservDetalleVinculados:number = 1;
  servDetalleDeleted:any = []; pageservDetalleDeleted:number = 1;

  prodDetallePromo:any = []; pageprodDetallePromo:number = 1;
  prodDetalleVinculados:any = []; pageprodDetalleVinculados:number = 1;
  prodDetalleDeleted:any = []; pageprodDetalleDeleted:number = 1;

  arrayServiciosDel : InterfServicios[] = [];

  arrayPromociones: IntefPromociones[] = [];
  arrayPromocionesdesact: IntefPromociones[] = [];
  arrayPromocionesdelete: IntefPromociones[] = [];
  public view_lista_promociones:boolean = false;
  public view_lista_promociones_deshabilitadas:boolean = false;
  public view_lista_promociones_eliminadas:boolean = false;

  constructor(
    private renderer: Renderer2,
    private _promoServ: PromocionesService,
    private validator:ValidatorServService,
    private sentinela:SentinelArkManager,
    private encryptor:ServEncryptService,
    private translate:TranslateService) {
      this.promocionesModelo = new promocionesAngularModelo('','','','','','','');
      this.usuario = new Usuarios(1,"","","","","","","",1,1,"","","","");
      this.tknPromocion = '';
      this.mayusAccess = false;
      this.numberAccess = false;
      this.symbolAccess = false;
      this.accessCode = null;
      this.enabledAccess = null;
    }

  ngOnInit(): void {
    var elems = document.querySelectorAll('.tooltipped');
    this.listasPromociones();
    this.listasDesactPromociones();
    this.listasDeletedPromociones();
  }

  listasPromociones(){
    this.view_lista_promociones = false;
    this._promoServ.getListaPromociones().subscribe((data: any) => {
      this.view_lista_promociones = true;
      console.log(data);
      if (data.status == 'success') {        
        this.arrayPromociones = Object.values(data.promociones);
      }
    });
  }

  listasDesactPromociones(){
    this.view_lista_promociones_deshabilitadas = false;
    this._promoServ.getListapromocionesdesac().subscribe((data: any) => {
      this.view_lista_promociones_deshabilitadas = true;
      console.log(data);
      if (data.status == 'success') {        
        this.arrayPromocionesdesact = Object.values(data.promociones);
      }
    });
  }

  listasDeletedPromociones(){
    this.view_lista_promociones_eliminadas = false;
    this._promoServ.getListapromocionesdelete().subscribe((data: any) => {
      this.view_lista_promociones_eliminadas = true;
      console.log(data);
      if (data.status == 'success') {        
        this.arrayPromocionesdelete = Object.values(data.promociones);
      }
    });
  }

  cerrarModal(modal:any){
    $(modal).removeClass("open");
    this.datosDetallePromo = [];
    this.enabledAccess = null;
  }

  validateaccessCode(event:any){
    if (event.value != '') {

      if (this.validator.filterPasswordMayus(event.value[0]) == true) {
        this.mayusAccess = true;//correctobtn(mayusConfirmacion);
      } else {
        this.mayusAccess = false;//correctobtn(mayusPrimera);
      }

      if (this.validator.filterPasswordNumber(event.value.trim()) == true) {
        this.numberAccess = true;//correctobtn(numberConfirmacion);
      } else {
        this.numberAccess = false;//correctobtn(numberPrimera);
      }

      if (this.validator.filterPasswordSymbol(event.value) == true) {
        this.symbolAccess = true;//correctobtn(symbolConfirmacion);
      } else {
        this.symbolAccess = false;//correctobtn(symbolConfirmacion);
      }

      if (this.mayusAccess == true && this.numberAccess == true && this.symbolAccess == true) {
        if (this.validator.filterPassword(event.value) == true && event.value.length == 8) {
          this.validator.correctoInput2(event,'&nbsp;&#xf023; Contraseña incorrecta');
          this.accessCode = this.encryptor.santoEncryptPass(event.value);
          //console.log(this.encryptor.)
        } else {
          this.accessCode = '';
          this.validator.errorInput2(event,'&nbsp;&#xf023; Número de caracteres invalido');
        }
      } else {
        this.accessCode = '';
        this.validator.errorInput2(event,'&nbsp;&#xf023; código de acceso invalida');
      }

    } else {
      this.accessCode = '';
      this.validator.errorInput2(event,'&nbsp;&#xf023; Ingrese código de acceso');
      this.mayusAccess = false;//errorbtn(mayusPrimera);
      this.numberAccess = false;//errorbtn(numberPrimera);
      this.symbolAccess = false;//errorbtn(symbolPrimera);
    }
  }

  functViewPromocion(token_promocion:any){
    this._promoServ.getViewPromociones(token_promocion).subscribe(
      response => {
        if (response.status == 'success') {
          console.log(response.datosPromocion);
          this.datosDetallePromo = response.datosPromocion;
          this.tknPromocion = response.datosPromocion[0]['token_promocion'];
          this.promocionesModelo.alias = response.datosPromocion[0]['alias_promocion'];
					this.promocionesModelo.concepto = response.datosPromocion[0]['concepto_promocion'];
					this.promocionesModelo.aplicacion = response.datosPromocion[0]['cuo_porc'];
					this.promocionesModelo.monto = response.datosPromocion[0]['cantidad_base'];
					this.promocionesModelo.tipo = response.datosPromocion[0]['aplicacion'];
					this.promocionesModelo.fecha_inicia = response.datosPromocion[0]['periodo_inicio'];
					this.promocionesModelo.fecha_termina = response.datosPromocion[0]['periodo_fin'];

          console.log(this.promocionesModelo.alias+" + "+response.datosPromocion[0]['alias_promocion']);

          this.servDetallePromo = response.datosPromocion[0]['servicios'];
          this.servDetalleVinculados = response.datosPromocion[0]['serviciosVinculados'];
          this.servDetalleDeleted = response.datosPromocion[0]['serviciosDeleted'];
          this.prodDetallePromo = response.datosPromocion[0]['productos'];
          this.prodDetalleVinculados = response.datosPromocion[0]['productosVinculados'];
          this.prodDetalleDeleted = response.datosPromocion[0]['productosDeleted'];

          var porcentajeCarga = 0;
          var intervalo = setInterval(() => {
            porcentajeCarga = porcentajeCarga +1;
            var porcentDiv = porcentajeCarga+'%';
            $(".h6CargaModalPromo").html('cargando... '+porcentDiv);
            if (porcentajeCarga == 100) {
              clearInterval(intervalo);
              setTimeout(function(){
                $("#loadingmodalPromocion").fadeOut("slow");
              },3000);
            }
          },30);

        }

      },
      error => {
        console.log(error);
      }
    )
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
              this.listasPromociones();
              this.listasDesactPromociones();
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
              this.listasPromociones();
              this.listasDesactPromociones();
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
              this.listasPromociones();
              this.listasDesactPromociones();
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
