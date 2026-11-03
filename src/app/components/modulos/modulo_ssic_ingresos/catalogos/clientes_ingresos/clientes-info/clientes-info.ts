import { Component, Input, OnInit } from '@angular/core';

@Component({
  selector: 'ingresos_cliente_info',
  standalone: false,
  templateUrl: './clientes-info.html',
  styleUrl: './clientes-info.css'
})
export class ClientesInfo implements OnInit{
  public tokenInfoCliente:string = "";

  detalleClienteArray:any = [];

  constructor(){}

  @Input() set desglose_info_cliente(valor: string){
    if (valor) {
      this.tokenInfoCliente = valor;
      this.extraerClienteData();
    }
  }

  ngOnInit(): void {
    
  }

  extraerClienteData(){
    const phoneUtil = PhoneNumberUtil.getInstance();
    const parsedPhone = phoneUtil.parseAndKeepRawInput(this.existingPhoneNumber);
    const formattedPhone = phoneUtil.format(parsedPhone, PhoneNumberFormat.E164);
    this.detalleClienteArray = [];
    this._clientServ.getViewcliente(this.tokenInfoCliente).subscribe(
      response => {
        if (response.status == 'success') {
          console.log(response.datosCliente);
          this.detalleClienteArray = response.datosCliente;
          console.log(this.detalleClienteArray[0]['nombre_cliente_edit'].length);
          for (let a = 0; a < this.detalleClienteArray[0]["contacto_registrado"].length; a++) {
            const cont = this.detalleClienteArray[0]["contacto_registrado"][a];
            for (let b = 0; b < cont.telefonos.length; b++) {
              const tel = cont.telefonos[b];
              console.log(tel["telefono"]);
              tel["phoneForm"] = this.fb.group({phone: [formattedPhone, [Validators.required]]});
              tel["phoneForm"].get('phone')?.setValue(tel["telefono"]);
            }
          }

          this.detalleClienteArray[0]["tiene_contacto_registrado"] == true ? $("#decideinfocontacto").removeClass("noneView") : $("#decideinfocontacto").addClass("noneView");
          this.detalleClienteArray[0]["tieneCreditoAsignado"] == true ? $("#decidecredito").removeClass("noneView") : $("#decidecredito").addClass("noneView");
          this.detalleClienteArray[0]["forma_cobro_pref_tiene"] == true ? $("#decideformacobroDetail").removeClass("noneView") : $("#decideformacobroDetail").addClass("noneView");

          for (let a = 0; a < this.detalleClienteArray[0]["ubicaciones"].length; a++) {
            const ubica = this.detalleClienteArray[0]["ubicaciones"][a];
            if (ubica["adicional"] == "api") {
              this.dipomex_cod_postal_colonias.length = 0;
              this.dipomex_cod_postal_estado = "";
              this.dipomex_cod_postal_municipio = "";
              this.dipomex_cod_postal_cp = "";
              this.dipomex_cod_postal_colonia_vinculada = "";
              this.dirServ.postCodPostalDipomex(ubica["c_postal_edit"]).subscribe(
                response => {
                  if (response.status == "success") {
                    console.log(response.cod_postal);
                    this.dipomex_cod_postal_estado = response.cod_postal["estado"]+" ("+response.cod_postal["estado_abreviatura"]+")";
                    this.dipomex_cod_postal_municipio = response.cod_postal["municipio"] != '---' ? response.cod_postal["municipio"] : this.translate.instant("unk_nown");
                    this.dipomex_cod_postal_cp = response.cod_postal["codigo_postal"];
  
                    for (let b = 0; b < response.cod_postal["colonias"].length; b++) {
                      const col = response.cod_postal["colonias"][b];
                      if (col == ubica["colonia_edit"]) {
                        this.dipomex_cod_postal_colonia_vinculada = col;
                      }
                    }
  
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
              );
            }
          }
        }
      },
      error => {
        console.log(error);
      }
    );
  }

  validaNewNombreClient(valor:any){
    let pos_cero = this.detalleClienteArray[0];
    pos_cero["nombre_cliente_edit"] = valor.value;
    if (valor.value != "" && valor.value.length >= 4 && this.validator.strFilter(valor.value) == true && valor.value != pos_cero.nombre_cliente) {
      this.validator.correctoInput(valor,"Nombre completo / razón social del cliente");
    } else {
      this.validator.errorInput(valor,"Ingresa nombre completo / razón social del cliente");
    }
  }
}
