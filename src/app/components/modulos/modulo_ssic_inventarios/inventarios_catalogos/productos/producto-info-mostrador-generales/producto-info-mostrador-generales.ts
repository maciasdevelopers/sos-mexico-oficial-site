import { Component, Input, OnInit } from '@angular/core';
import { productoAngularModelo } from '../../../../../../modelos/productoAngularModelo';
import { TranslateService } from '@ngx-translate/core';
import { ProductosService } from '../../../../../../servicios/modulo_ssic_inventarios/productos.service';
import { ComunicacionInternaService } from '../../../../../../servicios/shared/communications/comunicacion-interna.service';
import { ClasificacionService } from '../../../../../../servicios/modulo_ssic_inventarios/clasificacion.service';
import { MonedasService } from '../../../../../../servicios/shared/catalogos/monedas.service';
import { ProveedoresService } from '../../../../../../servicios/modulo_ssic_egresos/proveedores.service';
import { ValidatorServService } from '../../../../../../servicios/shared/forms/validator-serv.service';
import { UniMedServService } from '../../../../../../servicios/shared/catalogos/uni-med-serv.service';
import numeral from 'numeral';
import Swal from 'sweetalert2';

@Component({
  selector: 'invent_producto_mostrador_informacion_general',
  standalone: false,
  templateUrl: './producto-info-mostrador-generales.html',
  styleUrl: './producto-info-mostrador-generales.css'
})
export class ProductoInfoMostradorGenerales implements OnInit{
  tokenProdMostradorRegistrado:string = "";
  public modelProd: productoAngularModelo;
  productoMostradorDetalle:any = [];
  unidadMedidaCatalogoApi:any = [];
  catalogoMonedasApi:any = [];
  public new_clave_registro: string = "";
  public new_clave_valor: string = "";
  listaClaveProdNEW:any = [];
  listaClaveProdOLD:any = [];
  clavesDeleted:number = 0;
  public successMensajes:any []= [];
  arrayCatProv:any = [];

  constructor(
    private translate:TranslateService,
    private productoServ: ProductosService,
    private relInterna:ComunicacionInternaService,
    private _clasifServ: ClasificacionService,
    private _monedasServ: MonedasService,
    private _provServ: ProveedoresService,
    private validator:ValidatorServService,
    private _medidasCat:UniMedServService
  ) {
    this.modelProd = new productoAngularModelo('','','','','','','','','',0,0,'','','','','','','',false,false,false,'',0,'','','','',[]);
  }

  ngOnInit(): void {
    this.getRespuestaRegistroProveed();
    this.monedasCatalogoApi();
    this.proveedores_lista();
  }

  @Input() set producto_token_mostrador(value: string) {
    if (value) {
      this.tokenProdMostradorRegistrado = value;
      this.verGeneralesMostraVentProd();
    }
  }

  getRespuestaRegistroProveed() {
    this.relInterna.mensajeProveedorEgresos$.subscribe(
      (mensaje: any) => {
        if (mensaje == "registro aprobado") {
          this.proveedores_lista();
        }
      }
    );
  }

  proveedores_lista(){
    this._provServ.catalogoProvedoresForClaves().subscribe(
      response => {
        this.arrayCatProv = response.status == 'success'? response.proveedores : [];
      },
      error => {
        console.log(error);
      }
    );
  }

  catalogoUnidadDeMedidaApi(){
    this._medidasCat.inventUnidadesMedidaCatalogo().subscribe(
      response => {
        if (response.status == 'success') {
          //console.log(response.unidades_medida);
          this.unidadMedidaCatalogoApi = response.unidades_medida;
        }
      },
      error => {
        console.log(error);
      }
    );
  }

  monedasCatalogoApi(){
    this._monedasServ.getApiMonedasCatalogo().subscribe(
      response => {
        if (response.status == 'success') {
          //console.log(response.monedas);
          this.catalogoMonedasApi = response.monedas;
        }
      },
      error => {
        console.log(error);
      }
    );
  }

  verGeneralesMostraVentProd(){
    this.successMensajes = [];
    this.listaClaveProdNEW = [];
    this.productoServ.mostradorDetalleProducto(this.tokenProdMostradorRegistrado).subscribe(
      response => {        
        if (response.status === 'success') {
          this.productoMostradorDetalle = response.producto;
          
          /*if (this.arrayClasifProductos.length === 0) {
            this.listarClasificacionProductos();
          }
  
          if (this.unidadMedidaCatalogoApi.length === 0) {
            this.catalogoUnidadDeMedidaApi();
          }*/
          
          this.productoMostradorDetalle.forEach((product_v:any) => {
            //console.log(product_v);
            this.modelProd.concepto = product_v.producto;
            this.modelProd.precio_aplicable = product_v.precio_aplicable
            this.modelProd.unidad_salida_clave = product_v.unidad_medida_salida_clave;
            this.modelProd.moneda_codigo = product_v.moneda_aplicable_clave;
            this.modelProd.moneda_decimales = product_v.moneda_aplicable_clave_decimales;
            this.listaClaveProdOLD = product_v.clavesInternas;
          });
        }
      },
      error => {
        console.log(error);
      }
    );
  }

  keyupProdConcepto(event:any,product_v:any){
    this.modelProd.concepto = event.value;
    const validacion = event.value != "" && this.validator.filtroAlfaNumerico(event.value) && this.modelProd.concepto != product_v.producto;
    validacion ? this.validator.correctoInputRow(event) : this.validator.errorInputRow(event);
  }

  keyupPrecioAplicableProd(event:any,product_v:any){
    this.modelProd.precio_aplicable = event.value;
    const validacion = event.value != "" && this.validator.filtroNum(event.value) == true && this.modelProd.precio_aplicable != product_v.precio_aplicable;
    validacion ? this.validator.correctoInputRow(event) : this.validator.errorInputRow(event);
    product_v.precio_aplicable_format = numeral(this.modelProd.precio_aplicable).format('$0,0.'+'0'.repeat(parseInt(this.modelProd.moneda_decimales)))+" "+this.modelProd.moneda_codigo;
  }

  keyupUnidadMedidaSalidaApiProd(event:any,product_v:any){
    const medUni = this.unidadMedidaCatalogoApi.find((row:any) => row.nombre === event.value);
    this.modelProd.unidad_salida_clave = medUni.nombre;
    const validacion = event.value != "" && this.validator.filtroAlfaNumerico(event.value) && this.modelProd.unidad_salida_clave != product_v.unidad_medida_entrada_clave;
    validacion && medUni ? this.validator.correctoInputRow(event) : this.validator.errorInputRow(event);
  }

  keyupMostraVentProdValidateMonedaApi(event:any,product_v:any){
    const monData = this.catalogoMonedasApi.find((row:any) => row.langEN === event.value || row.code === event.value);
    this.modelProd.moneda_codigo = monData.code;
    this.modelProd.moneda_decimales = monData.decimales;
    const validacion = event.value != "" && this.validator.filtroAlfaNumerico(event.value) && this.modelProd.moneda_codigo != product_v.moneda_aplicable_clave;
    validacion && monData ? this.validator.correctoInputRow(event) : this.validator.errorInputRow(event);
    //console.log(this.modelProd.moneda_codigo);
    product_v.precio_aplicable_format = numeral(this.modelProd.precio_aplicable).format('$0,0.'+'0'.repeat(parseInt(this.modelProd.moneda_decimales)))+" "+this.modelProd.moneda_codigo;
  }

  keyupListaClaveInternaClaveNew(objetoTextClave:any){
    const validar = objetoTextClave.value != '' && this.validator.filtroAlfaNumerico(objetoTextClave.value) == true;
    this.new_clave_registro = validar ? objetoTextClave.value : '';
    validar ? this.validator.correctoInputRow(objetoTextClave) : this.validator.errorInputRow(objetoTextClave);
  }

  keyupListaClaveInternaValorNew(objetoTextClave:any){
    const validar = objetoTextClave.value != '' && this.validator.filtroAlfaNumerico(objetoTextClave.value) == true;
    this.new_clave_valor = validar ? objetoTextClave.value : '';
    validar ? this.validator.correctoInputRow(objetoTextClave) : this.validator.errorInputRow(objetoTextClave);
  }
  
  agregaClave(){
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
        var clave_nw = document.getElementById("claveNewAlta");
        var clave_Inter = document.getElementById("claveInterna");
        this.listaClaveProdNEW.push({"clave_name":this.new_clave_registro,"valor_name":this.new_clave_valor});
        this.new_clave_registro = "";
        this.new_clave_valor = "";
        this.validator.limpiaInputRow(clave_nw);
        this.validator.limpiaInputRow(clave_Inter);
      }
    });
  }

  eliminaClave(seccion:any,token_alta_clave:any){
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
        if (seccion == "new") {
          this.listaClaveProdNEW.splice(token_alta_clave,1);
        } else {
          let index = this.listaClaveProdOLD.findIndex((row:any) => row.token_alta_clave === token_alta_clave);
          this.listaClaveProdOLD[index]["eliminacion_proceso"] = true;
        }
        ++this.clavesDeleted;
      }
    });
  }

  validaUpdateMostraVentProd(product_v:any):boolean{
    if (this.productoMostradorDetalle.length == 1) {
      const validacion_concepto = this.modelProd.concepto != "" && this.validator.filtroAlfaNumerico(this.modelProd.concepto) == true && this.modelProd.concepto != product_v.producto;
      const validacion_precio_aplicable = this.modelProd.precio_aplicable != 0 && this.validator.filtroNum(this.modelProd.precio_aplicable) == true && this.modelProd.precio_aplicable != product_v.precio_aplicable;
      const validacion_unidad_salida = this.modelProd.unidad_salida_clave != "" && this.validator.filtroAlfaNumerico(this.modelProd.unidad_salida_clave) == true && this.modelProd.unidad_salida_clave != product_v.unidad_medida_salida_clave;
      const validacion_moneda_codigo = this.modelProd.moneda_codigo != "" && this.modelProd.moneda_codigo != product_v.moneda_aplicable_clave;
      const deleted_clavInside = this.listaClaveProdOLD.filter((row:any) => row.eliminacion_proceso === true);

      const validacion_main = validacion_concepto || validacion_precio_aplicable || validacion_unidad_salida || validacion_moneda_codigo || this.listaClaveProdNEW.length > 0 || deleted_clavInside.length > 0;
      return validacion_main; 
    } else {
      return false;
    }
  }

  updatesMostraVentProductos(product_mostrador:any){
    Swal.fire({
      title: this.translate.instant("swal_attenc"),
      text: this.translate.instant("swal_update"),
      icon: 'question',
      confirmButtonColor: '#388E3C',
      confirmButtonText: this.translate.instant("swal_yes_update"),
      showCancelButton: true,
      cancelButtonColor: '#D32F2F',
      cancelButtonText: this.translate.instant("swal_cancel"),
    }).then(
      (result) => {
        if (result.isConfirmed) {
          //var translate_response_error = "";
          let MPconcepto = this.modelProd.concepto;
          let MPPrecioAplicable = this.modelProd.precio_aplicable;
          let MPunidad_salida_clave = this.modelProd.unidad_salida_clave;
          let MPmoneda_codigo = this.modelProd.moneda_codigo;

          const validaciones = {
            concepto: this.modelProd.concepto != "" && this.validator.filtroAlfaNumerico(this.modelProd.concepto) && this.modelProd.concepto != product_mostrador.producto,
            precio_aplicable: this.modelProd.precio_aplicable != 0 && this.validator.filtroNum(this.modelProd.precio_aplicable) == true && this.modelProd.precio_aplicable != product_mostrador.precio_aplicable,
            unidad_salida: this.modelProd.unidad_salida_clave != "" && this.validator.filtroAlfaNumerico(this.modelProd.unidad_salida_clave) && this.modelProd.unidad_salida_clave != product_mostrador.unidad_medida_salida_clave,
            moneda_codigo: this.modelProd.moneda_codigo != "" && this.modelProd.moneda_codigo != product_mostrador.moneda_aplicable_clave,
          };
          const deleted_clavInside = this.listaClaveProdOLD.filter((row:any) => row.eliminacion_proceso === true);

          if (Object.values(validaciones).some(Boolean)) {
            this.productoServ.updateGeneralesMostraVentProducto(product_mostrador.token_cat_productos,MPconcepto,MPPrecioAplicable,MPunidad_salida_clave,MPmoneda_codigo).subscribe(
              response => {
                //console.log(response.status+" "+this.translate.instant(response.message))
                if (response.status === 'success') {
                  this.successMensajes.push(this.translate.instant(response.message));
                } else {
                  Swal.fire({
                    position:'top-end',
                    icon: 'warning',
                    title: this.translate.instant(response.message),
                    showConfirmButton:false,
                    timer: 3000
                  });
                  return;
                }
              },
              error => {
                console.log(error);
              }
            )
          }

          if (this.listaClaveProdNEW.length > 0) {
            this.productoServ.agregaClavesProd(product_mostrador.token_cat_productos,this.listaClaveProdNEW).subscribe(
              response => {
                if (response.status === "success") {
                  this.successMensajes.push(this.translate.instant(response.message));
                } else {
                  Swal.fire({
                    position: "top-end",
                    icon: "warning",
                    title: this.translate.instant(response.message),
                    showConfirmButton: false,
                    timer: 3000,
                  });
                }
              },
              error => {
                console.log(error);
              }
            )
          }

          if (deleted_clavInside.length > 0) {
            this.productoServ.eliminaClavesProd(product_mostrador.token_cat_productos,deleted_clavInside).subscribe(
              response => {
                if (response.status === "success") {
                  this.successMensajes.push(this.translate.instant(response.message));
                } else {
                  Swal.fire({
                    position: "top-end",
                    icon: "warning",
                    title: this.translate.instant(response.message),
                    showConfirmButton: false,
                    timer: 3000,
                  });
                }
              },
              error => {
                console.log(error);
              }
            )
          }
          
          setTimeout(() => {
            //console.log(this.successMensajes);
            if (this.successMensajes.length > 0) {
              this.verGeneralesMostraVentProd();
              //this.lista_general_productos();
              this.relInterna.mensajeRegistroProdVentasMostrador("registro aprobado");
              Swal.fire({
                position: "center",
                icon: "success",
                title: this.successMensajes.join("\n"),
                showConfirmButton: false,
                timer: 3000,
              });
            }
          }, 3000);
        }
      }
    );
  }
}
