import { Component } from '@angular/core';
import { ProductosService } from '../../../../../../servicios/modulo_ssic_inventarios/productos.service';
import convert from 'convert';
import Swal from 'sweetalert2';
import { TranslateService } from '@ngx-translate/core';

@Component({
  selector: 'invent_producto_info_almacen',
  standalone: false,
  templateUrl: './producto-info-almacen.html',
  styleUrl: './producto-info-almacen.css'
})
export class ProductoInfoAlmacen {
  productoAlmacenDetalle:any = [];
  public successMensajes:any []= [];

  constructor(
    private productoServ: ProductosService,
    private translate:TranslateService,
  ) {
  }


  verAlmacenamientoProd(token_cat_productos:any){
    this.successMensajes = [];
    this.productoAlmacenDetalle = [];
    this.productoServ.verAlmacenProducto(token_cat_productos).subscribe(
      response => {
        if (response.status === 'success') {
          this.productoAlmacenDetalle = response.producto;
          this.productoAlmacenDetalle.forEach((product_v:any) => {
            //console.log(product_v);
            product_v.almacen_materia_prima.forEach((row:any) => {
              row.datosDir.forEach((estab:any) => {
                estab.desgloseAlm1.forEach((desg:any) => {
                  desg.existencia_convert = convert(desg.existencia, desg.unidad_entrada_abrev).to(desg.unidad_salida_abrev);
                });
              });
            });
    
            product_v.almacen_produccion.forEach((row:any) => {
              row.datosDir.forEach((estab:any) => {
                estab.desgloseAlm2.forEach((desg:any) => {
                  desg.existencia_convert = convert(desg.existencia, desg.unidad_entrada_abrev).to(desg.unidad_salida_abrev);
                });
              });
            });
    
            product_v.almacen_producto_final.forEach((row:any) => {
              row.datosDir.forEach((estab:any) => {
                estab.desgloseAlm3.forEach((desg:any) => {
                  desg.existencia_convert = convert(desg.existencia, desg.unidad_entrada_abrev).to(desg.unidad_salida_abrev);
                });
              });
            });
            //const resultado = convert(5, 'miles').to('km');
            //console.log(resultado); // Salida: 8.04672
          });
        }
        
      },
      error => {
        console.log(error);
      }
    );
  }

  inpCambiaAlmacen(token_cat_productos:any,almacen_origen:any,almacen_destino:any){
    Swal.fire({
      title: this.translate.instant("swal_attenc"),
      text: "¿Desea mover de almacen este producto?",
      icon: 'warning',
      confirmButtonColor: '#388E3C',
      confirmButtonText: 'Sí, mover',
      showCancelButton: true,
      cancelButtonColor: '#D32F2F',
        cancelButtonText: this.translate.instant("swal_cancel"),
    }).then((result) => {
      if (result.isConfirmed) {
        this.productoServ.cambiaAlmacenProd(token_cat_productos,almacen_origen,almacen_destino).subscribe(
          response => {
            let translate_response = this.translate.instant(response.message);
            if (response.status == 'success') {
              this.verAlmacenamientoProd(token_cat_productos);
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
        );
      }
    });
  }
}
