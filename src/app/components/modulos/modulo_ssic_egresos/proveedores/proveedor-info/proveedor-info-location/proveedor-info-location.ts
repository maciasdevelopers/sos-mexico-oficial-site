import { ChangeDetectorRef, Component, input, OnInit, output } from '@angular/core';
import { ValidatorServService } from '../../../../../../servicios/shared/forms/validator-serv.service';
import { DireccionesService } from '../../../../../../servicios/shared/catalogos/direcciones.service';
import { ProveedoresService } from '../../../../../../servicios/modulo_ssic_egresos/proveedores.service';
import { TranslateService } from '@ngx-translate/core';
import Swal from 'sweetalert2';

@Component({
  selector: 'egresos_proveedor_info_location',
  standalone: false,
  templateUrl: './proveedor-info-location.html',
  styleUrls: [
    '../../../../../../styles/input_group.css',
    '../../../../../../styles/buttons.css',
    '../../../../../../styles/modals.css',
    '../../../../../../styles/proveedores.css',
    '../../../../../../styles/collapsible.css',
    '../../../../../../styles/row.css',
    '../../../../../../styles/cards.css',
    '../../../../../../styles/encabezados.css',
    '../../../../../../styles/div_busqueda.css',
    '../../../../../../styles/radioButtons.css',
    '../../../../../../styles/paginador.css',
    '../../../../../../styles/tabs.css',
    '../../../../../../styles/loading.css',
    '../../../../../../styles/listas_ps.css',
    '../../../../../../styles/landing.css',
    '../../../../../../styles/colores.css',
    '../../../../../../styles/navegador.css',
    '../../../../../../styles/switches.css',
    '../../../../../../styles/ubicaciones.css',
    '../../../../../../styles/field_header.css',
    '../../../egresos.css',
    './proveedor-info-location.css'
  ]
})
export class ProveedorInfoLocation {
  provInfoSig = input<any>();
  get provInfo(): any {
    return this.provInfoSig();
  }

  // Salidas (Outputs para notificar al componente padre si es necesario recargar)
  ubicacionProvActualizada = output<void>();

  nuevo_contacto_form: any = [{ "paterno": "", "materno": "", "nombre": "", "area": "", "cargo": "", "emails": "", "telefonos": "" }];

  public cod_postal: string = "";
  //dipomex
  public dipomex_cod_postal_estado: string = "---";
  public dipomex_cod_postal_municipio: string = "---";
  public dipomex_cod_postal_cp: string = "---";
  public dipomex_cod_postal_colonias: any = [];
  public dipomex_cod_postal_colonia_vinculada: string = "";
  public validaCPNew: boolean = false;
  listnewdireccionNac: any = [];
  public validateDipoMexUbica: boolean = false;
  editUbicacionSeccion: string = "";

  constructor(
    private validator: ValidatorServService,
    private dirServ: DireccionesService,
    private proveedorServ: ProveedoresService,
    private translate: TranslateService,
    private cd: ChangeDetectorRef
  ) {
  }

  verEditUbicacion(ubicacion: any) {
    this.editUbicacionSeccion = this.editUbicacionSeccion === ubicacion ? null : ubicacion;
  }

  buscaCodPostalDipomex(event: any) {
    if (event.value != "" && event.value.length == 5) {
      this.validator.correctoInputRow(event);
      this.dipomex_cod_postal_colonias.length = 0;
      this.dipomex_cod_postal_estado = "";
      this.dipomex_cod_postal_municipio = "";
      this.dipomex_cod_postal_cp = "";
      this.dipomex_cod_postal_colonia_vinculada = "";
      this.dirServ.postCodPostalDipomex(event.value).subscribe(
        response => {
          if (response.status == "success") {
            //console.log(response.cod_postal);
            this.dipomex_cod_postal_estado = response.cod_postal["estado"] + " (" + response.cod_postal["estado_abreviatura"] + ")";
            this.dipomex_cod_postal_municipio = response.cod_postal["municipio"] != '---' ? response.cod_postal["municipio"] : this.translate.instant("unk_nown");
            this.dipomex_cod_postal_cp = response.cod_postal["codigo_postal"];
            this.dipomex_cod_postal_colonias = response.cod_postal["colonias"];
            if (response.cod_postal["colonias"].length == 1) {
              this.dipomex_cod_postal_colonia_vinculada = response.cod_postal["colonias"][0];
              this.validateDipoMexUbica = true;
            } else {
              this.validateDipoMexUbica = false;
            }
          } else {
            this.validateDipoMexUbica = false;
            Swal.fire({ position: "top-end", icon: "warning", title: this.translate.instant(response.message), showConfirmButton: false, timer: 3000 })
            if (response.message == "postal_empty") {
              this.dipomex_cod_postal_estado = this.translate.instant("unk_nown");
              this.dipomex_cod_postal_municipio = this.translate.instant("unk_nown");
              this.dipomex_cod_postal_cp = this.translate.instant("unk_nown");
            }
          }
        },
        error => {
          console.log(error);
        }
      )
    } else {
      this.validator.errorInputRow(event)
    }
  }

  seleccionaColoniaCPDipomex(colonia_name: any) {
    if (colonia_name != "") {
      for (let i = 0; i < this.dipomex_cod_postal_colonias.length; i++) {
        if (this.dipomex_cod_postal_colonias[i] == colonia_name) {
          this.dipomex_cod_postal_colonia_vinculada = colonia_name;
          this.validateDipoMexUbica = true;
        }
      }
    } else {
      this.validateDipoMexUbica = false;
    }
  }

  actualizaUbicaDipoMexProv(token_cat_proveedores: any,token_direccion:any){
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
        this.proveedorServ.dipoMexUpdateUbicaProv(token_cat_proveedores, token_direccion, this.dipomex_cod_postal_estado, this.dipomex_cod_postal_municipio, this.dipomex_cod_postal_cp, this.dipomex_cod_postal_colonia_vinculada).subscribe(
          response => {
            let translate_response = this.translate.instant(response.message);
            if (response.status == 'success') {
              setTimeout(function () {
                Swal.fire({
                  position: 'center',
                  icon: 'success',
                  title: translate_response,
                  showConfirmButton: false,
                  timer: 3000
                })
              }, 1000);
              this.ubicacionProvActualizada.emit();
            }
            if (response.status == 'error') {
              Swal.fire({
                position: 'top-end',
                icon: 'warning',
                title: translate_response,
                showConfirmButton: false,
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

  keyupCPostal_EstName(event: any,ubica:any){
    ubica.estado_edit = event.value;
    if (event.value != "" && this.validator.filtroAlfaNumerico(event.value) && ubica.estado_edit != ubica.estado_main) {
      this.validator.correctoInputRow(event);
    } else {
      this.validator.errorInputRow(event);
    }
  }

  keyupCPostal_Municipio(event: any,ubica:any){
    ubica.municipio_edit = event.value;
    if (event.value != "" && this.validator.filtroAlfaNumerico(event.value) && ubica.municipio_edit != ubica.municipio_main) {
      this.validator.correctoInputRow(event);
    } else {
      this.validator.errorInputRow(event);
    }
  }

  keyupCPostal_CP(event: any,ubica:any){
    ubica.c_postal_edit = event.value;
    if (event.value != "" && this.validator.filtroNum(event.value) == true && event.value.length == 5 && ubica.c_postal_edit != ubica.c_postal_main) {
      this.validator.correctoInputRow(event);
    } else {
      this.validator.errorInputRow(event);
    }
  }

  keyupCPostal_Colonia(event: any,ubica:any){
    ubica.colonia_edit = event.value;
    if (event.value != "" && this.validator.filtroAlfaNumerico(event.value) && ubica.colonia_edit != ubica.colonia_main) {
      this.validator.correctoInputRow(event);
    } else {
      this.validator.errorInputRow(event);
    }
  }

  validatecPostal(ubica:any) {
    return (
      (ubica.estado_edit != "" && this.validator.filtroAlfaNumerico(ubica.estado_edit) == true && ubica.estado_edit != ubica.estado_main) ||
      (ubica.municipio_edit != "" && this.validator.filtroAlfaNumerico(ubica.municipio_edit) == true && ubica.estado_edit != ubica.estado_main) ||
      (ubica.c_postal_edit != "" && this.validator.filtroNum(ubica.c_postal_edit) == true && ubica.c_postal_edit.length == 5 && ubica.c_postal_edit != ubica.c_postal_main) ||
      (ubica.colonia_edit != "" && this.validator.filtroAlfaNumerico(ubica.colonia_edit) == true && ubica.colonia_edit != ubica.colonia_main)
    );
  }

  actualizaUbicacionProv(provInfo: any,ubica:any){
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
        this.proveedorServ.noApiUpdateUbicaProv(
          provInfo.token_proveedor, 
          ubica.token_direccion, 
          ubica.estado_edit, 
          ubica.municipio_edit, 
          ubica.c_postal_edit, 
          ubica.colonia_edit
        ).subscribe(
          response => {
            let translate_response = this.translate.instant(response.message);
            if (response.status == 'success') {
              setTimeout(function () {
                Swal.fire({
                  position: 'center',
                  icon: 'success',
                  title: translate_response,
                  showConfirmButton: false,
                  timer: 3000
                })
              }, 1000);
              this.ubicacionProvActualizada.emit();
            }
            if (response.status == 'error') {
              Swal.fire({
                position: 'top-end',
                icon: 'warning',
                title: translate_response,
                showConfirmButton: false,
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

  deleteListCPostal(posicion: any) {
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
        this.listnewdireccionNac.splice(posicion, 1);
        if (this.listnewdireccionNac.length == 0) {
          this.validateDipoMexUbica = false;
          //this.activaFunctionRegistro();
        }
      }
    });
  }
}
