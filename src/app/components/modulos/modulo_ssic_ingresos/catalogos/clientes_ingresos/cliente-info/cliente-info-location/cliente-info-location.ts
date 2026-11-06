import { ChangeDetectorRef, Component, input, OnInit, output } from '@angular/core';
import { DireccionesService } from '../../../../../../../servicios/ssic/direcciones.service';
import { PaisService } from '../../../../../../../servicios/ssic/pais.service';
import { ValidatorServService } from '../../../../../../../servicios/validator-serv.service';
import { ClientesService } from '../../../../../../../servicios/ssic/clientes.service';
import { TranslateService } from '@ngx-translate/core';
import { FormBuilder } from '@angular/forms';
import { MessageService } from 'primeng/api';
import Swal from 'sweetalert2';

@Component({
  selector: 'ingresos_cliente_info_location',
  standalone: false,
  templateUrl: './cliente-info-location.html',
  styleUrl: './cliente-info-location.css'
})
export class ClienteInfoLocation implements OnInit{
  clientInfoSig = input<any>();
  get clientInfo(): any {
    return this.clientInfoSig();
  }

  nuevo_contacto_form:any = [{"paterno":"","materno":"","nombre":"","area":"","cargo":"","emails":"","telefonos":""}];
  editUbicacionSeccion:string = "";
  public cod_postal:string = "";
  //dipomex
  public dipomex_cod_postal_estado:string = "---";
  public dipomex_cod_postal_municipio:string = "---";
  public dipomex_cod_postal_cp:string = "---";
  public dipomex_cod_postal_colonias:any = [];
  public dipomex_cod_postal_colonia_vinculada:string = "";
  public validaCPNew:boolean = false;
  listnewdireccionNac:any = [];
  options = {};
  public validateDipoMexUbica:boolean = false;

  constructor(
    //private renderer: Renderer2,
    private dirServ:DireccionesService,
    private translate:TranslateService,
    private _clientServ: ClientesService,
    private validator: ValidatorServService,
    private fb: FormBuilder,
    private cd: ChangeDetectorRef,
    private messageService: MessageService
  ) {
  }

  ngOnInit(): void {
    this.clientInfo.ubicaciones.forEach((ubica:any) => {
      if (ubica.adicional == "api") {
        this.dipomex_cod_postal_colonias.length = 0;
        this.dipomex_cod_postal_estado = "";
        this.dipomex_cod_postal_municipio = "";
        this.dipomex_cod_postal_cp = "";
        this.dipomex_cod_postal_colonia_vinculada = "";
        this.dipomexGetCodPostal(ubica.c_postal_edit,ubica.colonia_edit);
      }
    });
  }

  dipomexGetCodPostal(c_postal_edit:any,colonia_edit:any){
    this.dirServ.postCodPostalDipomex(c_postal_edit).subscribe(
      response => {
        if (response.status == "success") {
          console.log(response.cod_postal);
          response.cod_postal.forEach((postalCode:any) => {
            this.dipomex_cod_postal_estado = postalCode.estado+" ("+postalCode.estado_abreviatura+")";
            this.dipomex_cod_postal_municipio = postalCode.municipio != '---' ? postalCode.municipio : this.translate.instant("unk_nown");
            this.dipomex_cod_postal_cp = postalCode.codigo_postal;
  
            this.dipomex_cod_postal_colonia_vinculada = postalCode.colonias.find((col:any) => col === colonia_edit);
  
            this.dipomex_cod_postal_colonias = postalCode.colonias;
            if (postalCode.colonias.length == 1) {
              this.dipomex_cod_postal_colonia_vinculada = postalCode.colonias[0];
              this.validateDipoMexUbica = true;
            } else {
              this.dipomex_cod_postal_colonia_vinculada = "";
              this.validateDipoMexUbica = false;
            }
          });
        } else {
          this.validateDipoMexUbica = false;
          Swal.fire({position:"top-end",icon: "warning",title: this.translate.instant(response.message),showConfirmButton:false,timer: 3000})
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
    );
  }

  //ubicacion nacional
  verEditUbicacion(ubicacion:any) {
    this.editUbicacionSeccion = this.editUbicacionSeccion === ubicacion ? null : ubicacion;
  }
  
  buscaCodPostalDipomex(event:any){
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
            console.log(response.cod_postal);
            this.dipomex_cod_postal_estado = response.cod_postal["estado"]+" ("+response.cod_postal["estado_abreviatura"]+")";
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
            Swal.fire({position:"top-end",icon: "warning",title: this.translate.instant(response.message),showConfirmButton:false,timer: 3000})
            if (response.message == "postal_empty") {
              this.dipomex_cod_postal_estado = this.translate.instant("unk_nown");
              this.dipomex_cod_postal_municipio = this.translate.instant("unk_nown");
              this.dipomex_cod_postal_cp = this.translate.instant("unk_nown");
            }
          }
        },
        error => {
          //console.log(error);
        }
      )
    } else {
      this.validator.errorInputRow(event)
    }
  }

  seleccionaColoniaCPDipomex(colonia_name:any){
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

  actualizaUbicaDipoMexCliente(token_cliente:string,token_direccion:any){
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
        this._clientServ.dipoMexUpdateUbicaCliente(token_cliente,token_direccion,this.dipomex_cod_postal_estado,this.dipomex_cod_postal_municipio,this.dipomex_cod_postal_cp,this.dipomex_cod_postal_colonia_vinculada).subscribe(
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
              //this.listaGeneralClientes();
              //this.listaMXClientes();
              //this.listaEXTClientes();
              //this.extraerClienteData();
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

  keyupCPostal_EstName(event:any,ubica:any){
    ubica.estado_edit = event.value;
    const validacion = event.value != "" && this.validator.filtroAlfaNumerico(event.value) && ubica.estado_edit != ubica.estado_main;
    validacion ? this.validator.correctoInputRow(event) : this.validator.errorInputRow(event);
  }

  keyupCPostal_Municipio(event:any,ubica:any){
    ubica.municipio_edit = event.value;
    const validacion = event.value != "" && this.validator.filtroAlfaNumerico(event.value) && ubica.municipio_edit != ubica.municipio_main;
    validacion ? this.validator.correctoInputRow(event) : this.validator.errorInputRow(event);
  }

  keyupCPostal_CP(event:any,ubica:any){
    ubica.c_postal_edit = event.value;
    const validacion = event.value != "" && this.validator.filtroNum(event.value) && event.value.length == 5 && ubica.c_postal_edit != ubica.c_postal_main;
    validacion ? this.validator.correctoInputRow(event) : this.validator.errorInputRow(event);
  }

  keyupCPostal_Colonia(event:any,ubica:any){
    ubica.colonia_edit = event.value;
    const validacion = event.value != "" && this.validator.filtroAlfaNumerico(event.value) && ubica.colonia_edit != ubica.colonia_main;
    validacion ? this.validator.correctoInputRow(event) : this.validator.errorInputRow(event);
  }

  validatecPostal(ubica:any){
    return (
      (ubica.estado_edit != "" && this.validator.filtroAlfaNumerico(ubica.estado_edit) && ubica.estado_edit != ubica.estado_main) ||
      (ubica.municipio_edit != "" && this.validator.filtroAlfaNumerico(ubica.municipio_edit) && ubica.estado_edit != ubica.estado_main) ||
      (ubica.c_postal_edit != "" && this.validator.filtroNum(ubica.c_postal_edit) && ubica.c_postal_edit.length == 5 && ubica.c_postal_edit != ubica.c_postal_main) ||
      (ubica.colonia_edit != "" && this.validator.filtroAlfaNumerico(ubica.colonia_edit) && ubica.colonia_edit != ubica.colonia_main)
    );
  }

  actualizaUbicacionCliente(clientInfo:any,ubica:any){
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
        this._clientServ.noApiUpdateUbicaCliente(
          clientInfo.token_cliente,
          ubica.token_direccion,
          ubica.estado_edit,
          ubica.municipio_edit,
          ubica.c_postal_edit,
          ubica.colonia_edit
        ).subscribe(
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
              //this.listaGeneralClientes();
              //this.listaMXClientes();
              //this.listaEXTClientes();
              //this.extraerClienteData();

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

  deleteListCPostal(posicion:any){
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
        this.listnewdireccionNac.splice(posicion,1);
        if (this.listnewdireccionNac.length == 0) {
          this.validateDipoMexUbica = false;
          //this.activaFunctionRegistro();
        }
      }
    });
  }
}
