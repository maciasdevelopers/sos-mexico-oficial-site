import { Component, OnInit, Renderer2 } from '@angular/core';
import { ComunicacionInternaService } from '../../../../../../servicios/comunicacion-interna.service';
import { DomSanitizer } from '@angular/platform-browser';
import { TranslateService } from '@ngx-translate/core';
import { ProductosService } from '../../../../../../servicios/ssic/productos.service';
import Swal from 'sweetalert2';

@Component({
  selector: 'app-productos-vmostrador-catalogo',
  standalone: false,
  
  templateUrl: './productos-vmostrador-catalogo.component.html',
  styleUrl: './productos-vmostrador-catalogo.component.css'
})
export class ProductosVmostradorCatalogoComponent implements OnInit{
  listaProductosInventarios:any = [];
  public mensajeRegistro:string = "";
  buscList_prod:any = [];
  constructor(
    private relInterna:ComunicacionInternaService,
    private sanitizer:DomSanitizer,
    private translate:TranslateService,
    private _prodService: ProductosService,
    private renderer: Renderer2){

  }

  ngOnInit(): void {
    this.getRespuestaRegistro();
    this.getRespuestaMoveToPapelera();
    this.getRespuestaRestaurarProd();
    this.listar_productos_mostrador();
    this.buscList_prod = ['folio_prod','producto','sat_clave_code','ventanas','token_cat_productos','authorized','authorized_fecha','utilizado'];
  }

  getRespuestaRegistro(){
    this.relInterna.mensajeProdInvent$.subscribe(
      (mensaje:any) => {
        mensaje == "registro aprobado" ? this.listar_productos_mostrador() : null;
      }
    );
  }

  getRespuestaMoveToPapelera(){
    this.relInterna.mensajeMoveToPepelera$.subscribe(
      (mensaje:any) => {
        mensaje == "registro eliminado" ? this.listar_productos_mostrador() : null;
      }
    );
  }

  getRespuestaRestaurarProd(){
    this.relInterna.mensajeRestaurarProd$.subscribe(
      (mensaje:any) => {
        mensaje == "registro restaurado" ? this.listar_productos_mostrador() : null;
      }
    );
  }

  listar_productos_mostrador(){
    this._prodService.prodVentasMostradorLista().subscribe(
      response => {
        if (response.status == 'success') {
          this.listaProductosInventarios = response.listado;
        }
      },
      error => {
        console.log(error);
      }
    );
  }

  solicita_auth_producto(token_cat_productos:any){
    console.log(token_cat_productos);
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
        this._prodService.solicitarValidateProducto(token_cat_productos).subscribe(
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
          }, error => {console.log(error);}
        );
      }
    });
  }
  
  verGeneralesProd(token_cat_productos:any){
    this.relInterna.mensajeVerGeneralesProd("ver producto mostra_vent",token_cat_productos);
  }

  btnDeleteProducto(token_cat_productos:any){
    Swal.fire({
      title: this.translate.instant("swal_attenc"),
      text: "¿Desea eliminar este producto?",
      icon: 'warning',
      confirmButtonColor: '#388E3C',
      confirmButtonText: this.translate.instant("swal_yes_delete"),
      showCancelButton: true,
      cancelButtonColor: '#D32F2F',
        cancelButtonText: this.translate.instant("swal_cancel"),
    }).then((result) => {
      if (result.isConfirmed) {
        this._prodService.moverPapeleraProducto(token_cat_productos).subscribe(
          response => {
            let translate_response = this.translate.instant(response.message);
            if (response.status == 'success') {
              this.listar_productos_mostrador();
              //this.lista_productos_eliminados();
              Swal.fire({
                position:'center',
                icon: 'success',
                title: translate_response,
                showConfirmButton:false,
                timer: 3000
              })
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
}
