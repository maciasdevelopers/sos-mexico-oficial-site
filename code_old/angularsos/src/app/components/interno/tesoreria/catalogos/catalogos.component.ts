import { Component, ElementRef, OnInit, Renderer2, ViewChild } from '@angular/core';
import { CuentbancService } from 'src/app/components/configServices/cuentbanc.service';
import { BancosServService } from 'src/app/components/configServices/bancos-serv.service';
import { InterfBancos } from 'src/app/components/interfaces/interf-bancos';
import { cuentasModelo } from 'src/app/modelos/cuentasModelo';
import { cajaAngularModelo } from 'src/app/modelos/cajaAngularModelo';
import { DireccionesService } from 'src/app/components/configServices/direcciones.service';
import { PersonalService } from 'src/app/components/configServices/personal.service';
import { Usuarios } from 'src/app/modelos/usuarios';
import { CajaServService } from 'src/app/components/configServices/caja-serv.service';
import { ValidatorServService } from 'src/app/components/configServices/validator-serv.service';
//import { format } from 'path';
import { NumeralPipe } from 'ngx-numeral';
import Swal from 'sweetalert2';
//import * as JSpdf from 'jspdf';
//import html2canvas from 'html2canvas';

@Component({
  selector: 'app-interno-tesoreria-catalogos',
  templateUrl: './catalogos.component.html',
  styleUrls: ['../../principal/principal.component.css','../tesoreria.css','./catalogos.component.css']
})
export class TesoreriaCatalogosComponent implements OnInit {
  public usuario:Usuarios;
  public cuentaBanc:cuentasModelo;
  public caja:cajaAngularModelo;

  arrayCuentBanc:any = [];
  arrayListBancos:any = []; 
  arrayAdicionales:any = [];
  arrayListaCaja:any = [];
  arrayDetListCaja:any = [];
  arrayListDirAlm:any = [];
  arrayListRespons:any = [];
  arrayTurnosCaja:any = [];
  arrayLlenaTurnosCaja:any = [];
  arrayHorariosCaja:any = [];
  arrayTurnoFinDia:any = [];

  public tipoBusBanco: string;
  public manejoCuenta: string;
  public referencsManejoCuent: string;

  @ViewChild('txtbuscaBanco') txtbuscaBanco: ElementRef = {} as ElementRef;
  @ViewChild('noCuenta') noCuenta: ElementRef = {} as ElementRef;
  @ViewChild('btnAddManej') btnAddManej: ElementRef = {} as ElementRef;
  @ViewChild('txtReferenciaManejo') txtReferenciaManejo: ElementRef = {} as ElementRef;
  @ViewChild('btnGuardarCaja') btnGuardarCaja: ElementRef = {} as ElementRef;
  @ViewChild('txtDetResponsCaja') txtDetResponsCaja: ElementRef = {} as ElementRef;

  constructor(private renderer:Renderer2,
    public cuentaBan:CuentbancService,
    public bancos:BancosServService,
    public cajaServ:CajaServService,
    public almacen:DireccionesService,
    public responsable:PersonalService,
    public validator:ValidatorServService,) { 
    this.usuario = new Usuarios(1,'','','','','','','',1,1,'','');
    this.cuentaBanc = new cuentasModelo('','','','','','','',false,false,false,'');
    this.tipoBusBanco = '';
    this.caja = new cajaAngularModelo('','','',false,false,false,'','');
    this.arrayTurnosCaja[0] = '1';
    this.arrayHorariosCaja[0] = '1';
    this.manejoCuenta = '';
    this.referencsManejoCuent = '';
  } 

  ngOnInit(): void {
    this.cuentaBan.catCuentasBanc(this.usuario).subscribe(
      response =>{
        if (response.status == 'success') {
          this.arrayCuentBanc = response.cuentas
        }
      },
      error => {
        console.log(error);
      }
    )

    this.bancos.getListaBancos().subscribe(
      response => {
         if (response.status == 'success') {
           this.arrayListBancos = response.banco;
        }
      }, 
      error => {
        console.log(error);
      }
    ) 

    this.cajaServ.verListaCaja(this.usuario).subscribe(
      response => {
        console.log(response.status);
        if (response.status == 'success') {
          this.arrayListaCaja = response.caja;
          //console.log(this.arrayListaCaja);
        }
      },
      error =>{
        console.log(error);
      }
    )

    this.almacen.listaAlmacenes(this.usuario).subscribe(
      response => {
        console.log(response.status);
        if (response.status == 'success') {
          this.arrayListDirAlm = response.dirAlm;
          //console.log(this.arrayListDirAlm);
        }
      },
      error =>{
        console.log(error);
      }
    )
  }

  //cuentas bancarias
  validaNoContrato(event:any){
    if (event.value == '' || !this.validator.filtroNum(event.value) == true) {
      this.validator.errorInput(event,"No. de contrato invalido");
    } else {
      this.validator.correctoInput(event,"No. de contrato");
    }
  }

  validaNoCuenta(event:any){
    if (event.value == '' || !this.validator.filtroCuenta(event.value) == true) {
      this.validator.errorInput(event,"No. de cuenta invalido");
    } else {
      this.validator.correctoInput(event,"No. de cuenta");
    }
  }

  validaClabeInter(event:any){
    if (event.value == '' || !this.validator.filtroCuenta(event.value) == true) {
      this.validator.errorInput(event,"Clabe interbancaria invalida");
    } else {
      this.validator.correctoInput(event,"Clabe interbancaria");
    }
  }

  validaCliente(event:any){
    if (event.value == '' || !this.validator.filtroNum(event.value) == true) {
      this.validator.errorInput(event,"Cliente invalido");
    } else {
      this.validator.correctoInput(event,"Cliente");
    }
  }

  validaSucursal(event:any){
    if (event.value == '' || !this.validator.filtroNum(event.value) == true) {
      this.validator.errorInput(event,"Sucursal invalida");
    } else {
      this.validator.correctoInput(event,"Sucursal");
    }
  }

  validaNoReferencia(event:any){
    if (event.value == '' || !this.validator.filtroCuenta(event.value) == true) {
      this.validator.errorInput(event,"No. de referencia invalido");
    } else {
      this.validator.correctoInput(event,"No. de referencia");
    }
  }

  selectBuscaBanco(event:any){
    if (event.value != ''){
      this.tipoBusBanco = event.value;
      //alert(event.value);
    }
  } 

  keyupBanco(event:any){
    if (event.value != ''){
      if (this.tipoBusBanco == 'clave' && event.value.length <= 3) {
        this.bancos.listaBancosClave(event.value).subscribe(
          response => {
            if (response.status == 'success') {
              this.arrayListBancos = response.banco;
            }
          }, 
          error => {
            console.log(error);
          }
        )
      } 

      if (this.tipoBusBanco == 'nombreCom' && event.value.length >= 3) {
        
      }
    } else {
      this.bancos.getListaBancos();
    }
  }

  selectListaBanco(event:any){ 
    let claveBanco:any = $(event).parents("td").parent("tr").find("td").eq(0).html();
    if(event.value !=''){
      this.cuentaBanc.token_banco = event.value;
      this.cuentaBanc.clave_banco = claveBanco;

    }
  } 

  verCuenta(event:any){
    //btnVerCuenta
    var cuenta:any = document.getElementById("txtPassCuenta");
    let iconSpan:any = $(event).parents(".field-tesCuentaBancView").find("span");
    event.innerHTML = '&#xf070;';
    //alert(event.nodeName+" "+event.innerHTML);
    if (cuenta.type === "password") {
        cuenta.type = "text";
    } else {
        cuenta.type = "password";
        event.innerHTML = '&#xf06e;';
    }
  }

  verClabeInter(event:any){
    //btnVerCuenta
    var clabeInter:any = document.getElementById("txtPassClabeInter");
    let iconSpan:any = $(event).parents(".field-tesCuentaBancView").find("span");
    event.innerHTML = '&#xf070;';
    //alert(event.nodeName+" "+event.innerHTML);
    if (clabeInter.type === "password") {
        clabeInter.type = "text";
    } else {
        clabeInter.type = "password";
        event.innerHTML = '&#xf06e;';
    }
  }

  selectManejoCuenta(event:any){
    if (event.value != '') {
      this.manejoCuenta = event.value;
    }
  }

  referenciaManejoCuenta(event:any){
    if (event.value != '') {
      this.referencsManejoCuent = event.value;
      this.renderer.removeAttribute(this.btnAddManej.nativeElement,"disabled");
    } else {
      this.renderer.setAttribute(this.btnAddManej.nativeElement,"disabled","disabled");
    }
  }

  addManejoCuenta(){
    Swal.fire({
      title: "Alerta",
      text: "¿Desea agregar este registro?",
      icon: 'warning',
      confirmButtonColor: '#388E3C',
      confirmButtonText: 'Sí, agregar',
      showCancelButton: true,
      cancelButtonColor: '#D32F2F',
    }).then((result) => {
      if (result.isConfirmed) {
        if (this.manejoCuenta != '' && this.referencsManejoCuent != '') {
          this.arrayAdicionales.push({"posicion":this.arrayAdicionales.length,"clave":this.manejoCuenta,"valor":this.referencsManejoCuent});
          //this.renderer.setAttribute(this.txtReferenciaManejo.nativeElement,"value","");
          this.cuentaBanc.opciones_adicionales = this.arrayAdicionales;
          $("#txtReferenciaManejo").val('');
          //console.log(this.arrayAdicionales);
        } else {
          
        }
      }
    });
  }

  deleteManejoCuenta(event:any){
    Swal.fire({
      title: "Alerta",
      text: "¿Desea eliminar este registro?",
      icon: 'warning',
      confirmButtonColor: '#388E3C',
      confirmButtonText: 'Sí, aliminar',
      showCancelButton: true,
      cancelButtonColor: '#D32F2F',
    }).then((result) => {
      if (result.isConfirmed) {
        let trTabManejoCuent = $(event).parent("td").parent("tr");
        this.arrayAdicionales.splice(trTabManejoCuent.index(),1);
        if (this.arrayAdicionales.length == 0) {
          this.cuentaBanc.opciones_adicionales = '';
        }
        Swal.fire(
          'Eliminado!',
          'Este registro se ha eliminado correctamente',
          'success'
        )
      } 
    }); 
  }

  regCuentaBan(form:{reset:() => void;}):void{
    Swal.fire({
      title: "Alerta",
      text: "¿Desea guardar esta cuenta bancaria?",
      icon: 'warning',
      confirmButtonColor: '#388E3C',
      confirmButtonText: 'Sí, guardar',
      showCancelButton: true,
      cancelButtonColor: '#D32F2F',
    }).then((result) => {
      if (result.isConfirmed) {
        if (this.cuentaBanc.token_banco !='' && this.cuentaBanc.clave_banco != '') {
          this.cuentaBan.registroCuentBanc(this.cuentaBanc).subscribe(
            response => {
              if (response.status == 'success') {
                form.reset();
              }
            }, 
            error=> {
              console.log(error);
            }
          );
        } else {
          
        }
        Swal.fire(
          'Guardado!',
          'Esta cuenta bancaria se ha guardado correctamente',
          'success'
        )
      } 
    });
  }
 
  //caja
  functViewCaja(event:any){
    let tokenCaja:any = $(event).parent("td").parent("tr").find("td").eq(0).html();
    this.cajaServ.detalleCaja(tokenCaja).subscribe(
      response => {
        console.log(response.status);
        if (response.status == 'success') {
          this.arrayDetListCaja = response.caja;
          //console.log(this.arrayDetListCaja);
          this.responsable.listaResponsables(response.caja[0]['tknAlmacen']).subscribe(
            response => {
              //console.log(response.status);
              if (response.status == 'success') {
                this.arrayListRespons = response.personal;
                for (let lista1 = 0; lista1 < this.arrayListRespons.length; lista1++) {
                  for (let lista2 = 0; lista2 < this.arrayDetListCaja[0]['responsable'].length; lista2++) {
                    //console.log(this.arrayListRespons[lista1]['token_personal']);
                    //console.log(this.arrayDetListCaja[0]['responsable'][lista2]['token_responsables']);
                    if (this.arrayListRespons[lista1]['token_personal'] == this.arrayDetListCaja[0]['responsable'][lista2]['token_responsables']){
                      let txtRespons = $(event).find(".txtDetResponsCaja");
                      //this.renderer.setAttribute(this.txtDetResponsCaja.nativeElement,"checked","checked");
                    } 
                  }
                }
              }
            },
            error =>{
              console.log(error);
            }
          )
        }
      },
      error =>{
        console.log(error);
      }
    )

  }

  selectDetDirAlm(event:any){
    if (event.value != '') {
      this.caja.token_diralmacen = event.value;
    }
  }

  selectDetRespons(event:any){
    alert(event.value);
    if (event.value != '') {
      this.caja.token_responsable = event.value;
      this.cajaServ.updateDirResponsCaja(this.caja,this.arrayDetListCaja[0]['token_caja']).subscribe(
        response => {
          console.log(response.status);
          if (response.status == 'success') {
            this.cajaServ.detalleCaja(this.arrayDetListCaja[0]['token_caja']).subscribe(
              response => {
                console.log(response.status);
                if (response.status == 'success') {
                  this.arrayDetListCaja = response.caja;
                  //console.log(this.arrayDetListCaja);
                  this.responsable.listaResponsables(response.caja[0]['tknAlmacen']).subscribe(
                    response => {
                      //console.log(response.status);
                      if (response.status == 'success') {
                        this.arrayListRespons = response.personal;
                        for (let lista1 = 0; lista1 < this.arrayListRespons.length; lista1++) {
                          for (let lista2 = 0; lista2 < this.arrayDetListCaja[0]['responsable'].length; lista2++) {
                            //console.log(this.arrayListRespons[lista1]['token_personal']);
                            //console.log(this.arrayDetListCaja[0]['responsable'][lista2]['token_responsables']);
                            if (this.arrayListRespons[lista1]['token_personal'] == this.arrayDetListCaja[0]['responsable'][lista2]['token_responsables']){
                              let txtRespons = $(event).find(".txtDetResponsCaja");
                              //this.renderer.setAttribute(this.txtDetResponsCaja.nativeElement,"checked","checked");
                            } 
                          }
                        }
                      }
                    },
                    error =>{
                      console.log(error);
                    }
                  )
                }
              },
              error =>{
                console.log(error);
              }
            )
          }
        },
        error =>{
          console.log(error);
        }
      )
    }
  }

  validaNoCaja(event:any){
    if (event.value == '' || !this.validator.filtroNum(event.value) == true) {
      this.validator.errorInput(event,"No. de caja invalido");
    } else {
      this.validator.correctoInput(event,"No. de caja");
    }
  }

  validaAlias(event:any){
    if (event.value == '' || !this.validator.filtroletras(event.value) == true) {
      this.validator.errorInput(event,"Alias invalido");
    } else {
      this.validator.correctoInput(event,"Alias");
    }
  }

  validaNoTurnos(event:any){
    if (event.value == '' || !this.validator.filtroNum(event.value) == true) {
      this.validator.errorInput(event,"No. de turnos invalido");
    } else {
      this.validator.correctoInput(event,"No. de turnos");
    }
  }

  validaTimeTurno(event:any){
    if (event.value == '' || !/^(\d{4})(\s)([0-1][0-9]|2[0-3])(:)([0-5][0-9])(:)([0-5][0-9])$/.test(event.value)) {
      this.validator.errorInput;
    } else {
      this.validator.correctoInput;
    }
  }

  listaResponsableAlmacen(event:any){
    let valInputDirALm = $(event).parent("label").parent("p").parent("td").parent("tr").index();
    let tknAlmacen = this.arrayListDirAlm[valInputDirALm].tknDireccion;
    this.responsable.listaResponsables(tknAlmacen).subscribe(
      response => {
        console.log(response.status);
        if (response.status == 'success') {
          this.arrayListRespons = response.personal;
          //console.log(this.arrayListRespons);
        }
      },
      error =>{
        console.log(error);
      }
    )
  }

  generaTurnosCorte(event:any){
    this.arrayTurnosCaja = [];
    for (let i = 0; i < event.value; i++) {
      this.arrayTurnosCaja[i] = '1'; 
    }

    if (this.arrayTurnosCaja.length > event.value) {
      var restaPosicion = this.arrayTurnosCaja.length - event.value;
      this.arrayTurnosCaja.splice(this.arrayTurnosCaja.length,restaPosicion);
    }
    //console.log(this.arrayTurnosCaja.length);
  }

  llenaCorteCajaTurno(event:any){
    let trIndex = $(event).parent("td").parent("tr").index();
    if (event.value != '') {
      this.arrayLlenaTurnosCaja[trIndex] = event.value; 
      let contador = 0;
      for (let i = 0; i < this.arrayLlenaTurnosCaja.length; i++) {
        if (this.arrayLlenaTurnosCaja[i] != '') {
          contador++;
        }
      }
      if (contador == this.arrayTurnosCaja.length) {
        this.caja.turnos = this.arrayLlenaTurnosCaja;
        this.validaFormCaja();
      }
    }
    console.log(this.caja.turnos);
  }

  validaFormCaja(){
    if (this.caja.token_diralmacen != '' && this.caja.noCaja != '' && this.caja.alias != '' &&
      (this.caja.servegresos == true || this.caja.servingresos == true || this.caja.servpropias == true) &&
      this.caja.token_responsable != '' &&
      this.caja.turnos != '') {
      //alert(this.caja.token_diralmacen);
      this.renderer.removeAttribute(this.btnGuardarCaja.nativeElement,"disabled");
    } else {
      this.renderer.setAttribute(this.btnGuardarCaja.nativeElement,"disabled","disabled");
      //alert("datos vacio");
    }
  }

  registraDataCaja(form:{reset:() => void;}):void{
    Swal.fire({
      title: "Alerta",
      text: "¿Desea registrar esta caja?",
      icon: 'warning',
      confirmButtonColor: '#388E3C',
      confirmButtonText: 'Sí, registrar',
      showCancelButton: true,
      cancelButtonColor: '#D32F2F',
    }).then((result) => {
      if (result.isConfirmed) {
        this.cajaServ.registraCaja(this.caja).subscribe(
          response => {
            if (response.status == 'success') {
              form.reset();
            }
          }, 
          error=> {
            console.log(error);
          }
        );
        Swal.fire(
          'Guardado!',
          'Esta caja se ha guardado correctamente',
          'success'
        )
      } 
    });
  }


}
