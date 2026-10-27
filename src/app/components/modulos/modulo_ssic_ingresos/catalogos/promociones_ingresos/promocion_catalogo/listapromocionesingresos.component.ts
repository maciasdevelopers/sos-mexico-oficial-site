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
    './listapromocionesingresos.component.css']
})

export class ListaPromocionesIngresosComponent implements OnInit {
  options = {};
  public usuario: Usuarios;
  arrayPromociones: IntefPromociones[] = [];
  arrayPromocionesdesact: IntefPromociones[] = [];
  arrayPromocionesdelete: IntefPromociones[] = [];

  constructor(
    private renderer: Renderer2,
    private _promoServ: PromocionesService,
    private validator:ValidatorServService,
    private sentinela:SentinelArkManager,
    private encryptor:ServEncryptService,
    private translate:TranslateService) {
      this.usuario = new Usuarios(1,"","","","","","","",1,1,"","","","");
    }

  ngOnInit(): void {
    var elems = document.querySelectorAll('.tooltipped');
    this.listasPromociones();
    this.listasDesactPromociones();
    this.listasDeletedPromociones();
  }

  listasPromociones(){
    this._promoServ.getListaPromociones().subscribe((data: any) => {
      console.log(data);
      if (data.status == 'success') {        
        this.arrayPromociones = Object.values(data.promociones);
      }
    });
  }

  listasDesactPromociones(){
    this._promoServ.getListapromocionesdesac().subscribe((data: any) => {
      console.log(data);
      if (data.status == 'success') {        
        this.arrayPromocionesdesact = Object.values(data.promociones);
      }
    });
  }

  listasDeletedPromociones(){
    this._promoServ.getListapromocionesdelete().subscribe((data: any) => {
      console.log(data);
      if (data.status == 'success') {        
        this.arrayPromocionesdelete = Object.values(data.promociones);
      }
    });
  }

  functViewPromocion(token_promocion:any){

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
