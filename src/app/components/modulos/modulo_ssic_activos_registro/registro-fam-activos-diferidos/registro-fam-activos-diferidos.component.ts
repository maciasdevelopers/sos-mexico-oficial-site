import { NgForm,ReactiveFormsModule } from '@angular/forms';
import { FormControl,FormGroup,Validators } from '@angular/forms';
import { Component,OnInit, ElementRef, ViewEncapsulation, Renderer2, ViewChild, Input} from '@angular/core';
import { Usuarios } from '../../../../modelos/Usuarios';
import { ValidatorServService } from '../../../../servicios/validator-serv.service';
import { CatSatServService } from '../../../../servicios/ssic/cat-sat-serv.service';
import { InterfUmedida } from '../../../../interfaces/interf-umedida';
import { ActIntangiblesService } from '../../../../servicios/ssic/act-intangibles.service';
import { InterfUsoCFDI } from '../../../../interfaces/interf-uso-cfdi';
import { activoIntangibleAngularModelo } from '../../../../modelos/activoIntangibleAngularModelo';
import { ProveedoresService } from '../../../../servicios/proveedores.service';
import { CFDIService } from '../../../../servicios/xml/cfdi.service';
import { ServEncryptService } from '../../../../servicios/ssic/serv-encrypt.service';
import { TranslateService } from '@ngx-translate/core';
import Swal from 'sweetalert2';
import { DomSanitizer } from '@angular/platform-browser';
import numeral from 'numeral';
import { QRCodeComponent } from 'angularx-qrcode';
//<qrcode [qrdata]="'Tu cadena de datos'" [width]="256" [errorCorrectionLevel]="'M'"></qrcode> imports QRCodeComponent,

@Component({
  selector: 'inventarios_registro_fam_activos_diferidos',
  templateUrl: './registro-fam-activos-diferidos.component.html',
  standalone:false,
  styleUrls: [
    '../../../../styles/listas_ps.css',
    '../../../../styles/datatable.css',
    '../../../../styles/dropdown.css',
    '../../../../styles/tabs.css',
    '../../../../styles/input_group.css',
    '../../../../styles/file_input.css',
    '../../../../styles/buttons.css',
    '../../../../styles/footer.css',
    '../../../../styles/modals.css',
    '../../../../styles/cabecera.css',
    '../../../../styles/cards.css',
    '../../../../styles/clientes.css',
    '../../../../styles/collapsible.css',
    '../../../../styles/row.css',
    '../../../../styles/encabezados.css',
    '../../../../styles/buscador.css',
    '../../../../styles/radioButtons.css',
    '../../../../styles/paginador.css',
    '../../../../styles/landing.css',
    './registro-fam-activos-diferidos.component.css'
  ],
  encapsulation: ViewEncapsulation.None,
})

export class RegistroFamActivosDiferidosComponent implements OnInit {

  declare Instascan: any;
  options = {};
  public usuario: Usuarios;
  public modeloActIntangible: activoIntangibleAngularModelo;
  arrayCatUMedida: InterfUmedida[] = [];
  classifmedidaArray:any = [];
  arraUsoCFDI: InterfUsoCFDI[] = [];

  public arrayCatSat:any = [];
  public arrayGeneroClass:any = [];
  public arrayClassFullClass:string;
  public h6SatDesc:string;
  public h6SatDescDetalle:string;
  public tknSatDetalle:string;

  public filtroBuscaSat: string;

  //public imgActClassCaarga:any;
  public porccoutact:any;
  public imgactvofCaarga:any;
  arrayClassifActFjos:any = [];
  arraActFij:any = [];
  datosDetalleActivoFijo:any = [];
  arraActFijDeleted:any = [];
  arrayClaveProvActF:any = [];
  arrayCatProv:any = [];
  public paginaPageProv:number;
  public paginaSizeProv:number;
  public paginaCountProv:number;

  public imgActClassIntanCaarga:any;
  arrayClassifActIntan:any = [];
  arraYntangibles:any = [];
  datosDetalleActivoIntangible:any = [];
  arraYntangiblesDeleted:any = [];
  arrayClaveProvActIntan:any = [];
  public periodo_amortizacion:string;

  @ViewChild('btnAddLogotipo') btnAddLogotipo: ElementRef = {} as ElementRef;
  @ViewChild('h6Sat') h6Sat: ElementRef = {} as ElementRef;
  @ViewChild('catSATServHiddenProd') catSATServHiddenProd: ElementRef = {} as ElementRef;
  @ViewChild('catalogoSAT') catalogoSAT: ElementRef = {} as ElementRef;
  @ViewChild('buscaClaveSat') buscaClaveSat: ElementRef = {} as ElementRef;

  constructor(
    private sanitizer:DomSanitizer,
    private renderer:Renderer2,
    public validator:ValidatorServService,
    public encryptor:ServEncryptService,
    public _catSat: CatSatServService,
    public _intanServ:ActIntangiblesService,
    public _usoCFDI:CFDIService,
    private translate:TranslateService,
    public _provServ: ProveedoresService) {
    this.translate.setDefaultLang('en');
    this.filtroBuscaSat = '';
    this.usuario = new Usuarios(1,"","","","","","","",1,1,"","","","");

    this.arrayClassFullClass = '####-####-####';
    this.h6SatDesc = 'Descripción de código de SAT:';
    this.h6SatDescDetalle = 'Descripción de código de SAT:';
    this.tknSatDetalle = '';

    this.modeloActIntangible = new activoIntangibleAngularModelo('','','','','','','','','','-');
    this.imgActClassIntanCaarga = null;
    this.periodo_amortizacion = '';
    this.paginaSizeProv = 10;
    this.paginaPageProv = 1;
    this.paginaCountProv = 0;
  }

  ngOnInit(): void {
    //this._intanServ.activosIntangClassif().subscribe(
    //  response => {
    //    if (response.status == 'success') {
    //      this.arrayClassifActIntan = response.datosActivo;
    //    }
    //  },
    //  error => {
    //    console.log(error);
    //  }
    //);

    //this._provServ.catalogoProveedoresForProcesos().subscribe(
    //  response => {
    //    if (response.status == 'success') {
    //      console.log(response);
    //      this.arrayCatProv = response.proveedores;
    //      this.paginaCountProv = this.arrayCatProv.length;
    //      let token = 'R3gzNVEzRWVwejRYOXFQbmF3eGx2WDFKYVY2ZW93U2FVdWlsK25zNWYrVFREbW5BTFhrandCZUdkRE9sU1pyc1lIR2M3blFhVi9zMVpVRGMzbHdNTFE9PTo6MTIzNDU2NzgxMjM0NTY3OA==';
    //      for (let index = 0; index < this.arrayCatProv.length; index++) {
    //        if (this.arrayCatProv[index]['token_cat_proveedores'] == token) {
    //          console.log("index "+index);
    //        }
    //      }
    //    }
    //  },
    //  error => {
    //    console.log(error);
    //  }
    //);
  }

  simulaCanti(paginaSizeProv:any,countProv:any){
    var resultCociente = parseInt(countProv) / parseInt(paginaSizeProv);
    var resultResiduo = parseInt(countProv) % parseInt(paginaSizeProv);
    if (resultResiduo == 0) {
      console.log(resultCociente);
      this.paginaCountProv = countProv;
    } else {
      var redondeo = 10 - resultResiduo;
      this.paginaCountProv = countProv + redondeo;
      console.log("es entero");
    }
    console.log(resultCociente);
  }

  cambiaPagina(event:any) {
    console.log(event);
    this.paginaPageProv = event;
    console.log(event+" "+this.paginaPageProv);
  }

  pressLetrasIntan($scope:any){}

  changeImagenClassIntan(e:any){
    let reader = new FileReader();
    //lectura de archivo subido y pasar al reader
    reader.readAsDataURL(e.target.files[0]);
    var typoElement = e.target.files[0].type;
    if (e.target.files[0].size <= 2000000 && (typoElement == 'image/jpeg' || typoElement == 'image/jpg' || typoElement == 'image/png')) {
      this.imgActClassIntanCaarga = e.target.files[0];
      reader.onload =  function(){
        $("#divImgClassActivoIntan").removeClass("btnError");
        let imgPerfil = '<img class="circle responsive-img" style="width: 30px!important;max-width: 30px; height: 30px!important;"'+
        'src="'+reader.result+'">';
        $("#divImgClassActivoIntan").html(imgPerfil);
      };
    } else {
      let mensajeError = '';
      if (e.target.files[0].size > 2000000) {
        mensajeError = 'La imagen excede el tamaño permitido (2MB)';
      }

      if (typoElement != 'image/jpeg' && typoElement != 'image/jpg' && typoElement != 'image/png') {
        mensajeError = 'La imagen debe ser en formato jpg o png';
      }
      Swal.fire({
        position:'top-end',
        icon: 'warning',
        title: mensajeError,
        showConfirmButton:false,
        timer: 3000
      })
    }
  }

  keyupConceptoIntanActivoAlta(event:any){
    if (event.value == '' || !this.validator.filtroAlfaNumerico(event.value)) {
      event.classList.remove("correcto");
      event.classList.add("error");
    } else {
      event.classList.remove("error");
      event.classList.add("correcto");
    }
  }

  keyupContableIntanActivoAlta(event:any){
    if (event.value == '' || !this.validator.filtroPorcentaje(event.value) == true) {
      event.classList.remove("correcto");
      event.classList.add("error");
    } else {
      event.classList.remove("error");
      event.classList.add("correcto");
    }
  }

  keyupFiscalIntanActivoAlta(event:any){
    if (event.value == '' || !this.validator.filtroPorcentaje(event.value) == true) {
      event.classList.remove("correcto");
      event.classList.add("error");
    } else {
      event.classList.remove("error");
      event.classList.add("correcto");
    }
  }

  enableAgregaClassIntanActivo(event:any){
    var txtConceptoIntanClass:any = document.getElementById("txtConceptoIntanClass");
    var txtAmortContableIntanClass:any = document.getElementById("txtAmortContableIntanClass");
    var txtAmortFiscalIntanClass:any = document.getElementById("txtAmortFiscalIntanClass");
    var agregaClassActivoIntan:any = $(event).parent("td").parent("tr").find("a.agregaClassActivoIntan");
    if (txtConceptoIntanClass.value != '' && this.validator.filtroAlfaNumerico(txtConceptoIntanClass.value) == true &&
      txtAmortContableIntanClass.value != '' && this.validator.filtroPorcentaje(txtAmortContableIntanClass.value) == true &&
      txtAmortFiscalIntanClass.value != '' && this.validator.filtroPorcentaje(txtAmortFiscalIntanClass.value) == true) {
        $(agregaClassActivoIntan).removeAttr("disabled");
    } else {
      $(agregaClassActivoIntan).attr("disabled","disabled");
      if (txtConceptoIntanClass.value == '') {
        txtConceptoIntanClass.classList.add("error");
      }
      if (txtAmortContableIntanClass.value == '') {
        txtAmortContableIntanClass.classList.add("error");
      }
      if (txtAmortFiscalIntanClass.value == '') {
        txtAmortFiscalIntanClass.classList.add("error");
      }
    }
  }

  selectClassIntanActivo(event:any){
    let trclass = $(event).parents("td").parent("tr");
    if (event.value != '') {
      this.modeloActIntangible.categoria = event.value;
    } else {
      $(trclass).addClass("error");
    }
  }

  agregaClassIntanActivo(){
    var txtConceptoIntanClass:any = document.getElementById("txtConceptoIntanClass");
    var txtAmortContableIntanClass:any = document.getElementById("txtAmortContableIntanClass");
    var txtAmortFiscalIntanClass:any = document.getElementById("txtAmortFiscalIntanClass");
    if (txtConceptoIntanClass.value != '' && this.validator.filtroAlfaNumerico(txtConceptoIntanClass.value) == true &&
      txtAmortContableIntanClass.value != '' && this.validator.filtroPorcentaje(txtAmortContableIntanClass.value) == true &&
      txtAmortFiscalIntanClass.value != '' && this.validator.filtroPorcentaje(txtAmortFiscalIntanClass.value) == true) {
      this._intanServ.agregaClassActivoIntan(this.imgActClassIntanCaarga,txtConceptoIntanClass.value,
        txtAmortContableIntanClass.value,txtAmortFiscalIntanClass.value).subscribe(
        response => {
          let translate_response = this.translate.instant(response.message);
          if (response.status == 'success') {
            Swal.fire({
              position:'center',
              icon: 'success',
              title: translate_response,
              showConfirmButton:false,
              timer: 3000
            })
            this._intanServ.activosIntangClassif().subscribe(
              response => {
                if (response.status == 'success') {
                  this.arrayClassifActIntan = response.datosActivo;
                }
              },
              error => {
                console.log(error);
              }
            )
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
    } else {
        if (txtConceptoIntanClass.value == '') {
            txtConceptoIntanClass.classList.add("error");
        }
        if (txtAmortContableIntanClass.value == '') {
            txtAmortContableIntanClass.classList.add("error");
        }
        if (txtAmortFiscalIntanClass.value == '') {
            txtAmortFiscalIntanClass.classList.add("error");
        }
    }
  }

  checkSatInput(event:any){
    //alert(event.value);
    let catSatHiddenToken = $(event).parent("div").find("input.catSatHiddenToken");
    let h6Satcontent = $(event).parent("div").parent("div").parent("div.data-reg").find("h6.h6SatDescripcion");
    if (event.value.length == 8) {
      this._catSat.catSatClaveInput(event.value).subscribe(
        //console.log(response);
        response => {
          if (response.status == 'success') {
                  let translate_response = this.translate.instant(response.message);
            h6Satcontent.html("Descripción de código de SAT: "+response.catSatDescripcion);
            catSatHiddenToken.val(response.catSatToken);
          }
        },
        error => {
          console.log(error);
        }
      )
    }
  }

  checkSat(event:any){
    this.filtroBuscaSat = event.value;
    //buscaClaveSat
    this.renderer.removeAttribute(this.buscaClaveSat.nativeElement,"disabled");
  }

  keyupSat(event:any){
    //alert(event.value);
    if (event.value != '' && event.value.length >= 3) {
      if (this.filtroBuscaSat == 'codigo' && event.value.length >= 3 && event.value.length <= 8) {
        this._catSat.catSatProdServClave(event.value).subscribe(
          response => {
            if (response.status == 'success') {
                  let translate_response = this.translate.instant(response.message);
              this.arrayCatSat = response.catSat;
            }
          },
          error => {
            console.log(error);
          }
        )
      }

      if (this.filtroBuscaSat == 'descripcion' && event.value.length >= 3 && event.value.length <= 8) {
        this._catSat.catSatProdServDescripcion(event.value).subscribe(
          response => {
            if (response.status == 'success') {
                  let translate_response = this.translate.instant(response.message);
              this.arrayCatSat = response.catSat;
            }
          },
          error => {
            console.log(error);
          }
        )
      }
    } else {
      this.catSatProdServLimit();
    }
  }

  clickItemSat(event:any){
    //alert(event.value);
    $("#catSATServHiddenProd").val(event.value);
    let clave = $(event).parent("label").parent("p").parent("td").parent("tr").find("td").eq(1).html();
    $("#catalogoSAT").val($(event).parent("label").parent("p").parent("td").parent("tr").find("td").eq(1).html());
    $("#h6SatAltaProd").html("Descripci&oacute;n de c&oacute;digo de SAT: "+$(event).parent("label").parent("p").parent("td").parent("tr").find("td").eq(2).html())
  }

  catSatProdServLimit(){
    this._catSat.catSatProdServLimit().subscribe(
      response => {
        if (response.status == 'success') {
                  let translate_response = this.translate.instant(response.message);
          this.arrayCatSat = response.catSat;
        }
      },
      error => {
        console.log(error);
      }
    )
  }

  changelogotipoIntanActivo(e:any){
    //objeto de la clase reader
    let reader = new FileReader();
    //lectura de archivo subido y pasar al reader
    reader.readAsDataURL(e.target.files[0]);
    var typoElement = e.target.files[0].type;
    if (e.target.files[0].size <= 2000000 && (typoElement == 'image/jpeg' || typoElement == 'image/jpg' || typoElement == 'image/png')) {
      this.imgactvofCaarga = e.target.files[0];
      reader.onload = function(){
        $("#btnAddLogotipoActivo").removeClass("btnError");
        let imgPerfil = '<img class="circle responsive-img" style="width: 100px!important;max-width: 100px; height: 100px!important;"'+
        'src="'+reader.result+'">';
        $("#btnAddLogotipoActivo").html(imgPerfil);
      };
      //console.log(this.modelServ);
    } else {
      let mensajeError = '';
      if (e.target.files[0].size > 2000000) {
        mensajeError = 'La imagen excede el tamaño permitido (2MB)';
      }

      if (typoElement != 'image/jpeg' && typoElement != 'image/jpg' && typoElement != 'image/png') {
        mensajeError = 'La imagen debe ser en formato jpg o png';
      }
      Swal.fire({
        position:'top-end',
        icon: 'warning',
        title: mensajeError,
        showConfirmButton:false,
        timer: 3000
      })
    }
  }

  checaPorPorcentajeIntanAct(){
    this.porccoutact = 'porcentaje';
    this.modeloActIntangible.amortizacionMetodo = '00001111';
    console.log( this.porccoutact+" "+this.modeloActIntangible.amortizacionMetodo);
    $("#deprecContable").removeAttr("disabled");
    $("#deprecFiscal").removeAttr("disabled");
  }

  checaPorCuotaIntanAct(){
    this.porccoutact = 'cuota';
    this.modeloActIntangible.amortizacionMetodo = '11110000';
    console.log( this.porccoutact+" "+this.modeloActIntangible.amortizacionMetodo);
    $("#deprecContable").removeAttr("disabled");
    $("#deprecFiscal").removeAttr("disabled");
  }

  conceptoIntanActivo(event:any){//
    if (event.value != '' && this.validator.filtroAlfaNumerico(event.value)) {
      this.validator.correctoInput(event,'Concepto detallado de activo');
    } else {
      this.validator.errorInput(event,'Concepto detallado de activo invalido');
    }
  }

  amortContableUpKeyIntanActivo(event:any){//Depreciaci&oacute;n contable
    if (this.porccoutact == 'porcentaje') {
      if (event.value != '' && this.validator.filtroPorcentaje(event.value) == true) {
        this.validator.correctoInput(event,'Amortización contable');
      } else {
        this.validator.errorInput(event,'Amortización contable invalida');
      }
    }
    if (this.porccoutact == 'cuota') {
      if (event.value != '' && this.validator.filtroCosto(event.value) == true) {
        this.validator.correctoInput(event,'Amortización contable');
      } else {
        this.validator.errorInput(event,'Amortización contable invalida');
      }
    }
  }

  amortFiscalUpKeyIntanActivo(event:any){//Depreciaci&oacute;n fiscal
    if (this.porccoutact == 'porcentaje') {
      if (event.value != '' && this.validator.filtroPorcentaje(event.value) == true) {
        this.validator.correctoInput(event,'Amortización fiscal');
      } else {
        this.validator.errorInput(event,'Amortización fiscal invalida');
      }
    }
    if (this.porccoutact == 'cuota') {
      if (event.value != '' && this.validator.filtroCosto(event.value) == true) {
        this.validator.correctoInput(event,'Amortización fiscal');
      } else {
        this.validator.errorInput(event,'Amortización fiscal invalida');
      }
    }
  }

  changeUsoCfdiIntanActivo(event:any){
    if (event.value != ''){
      this.validator.correctoSelect(event,'Uso de cfdi');
    } else {
      this.validator.errorSelect(event,'Seleccion no realizada o invalida');
    }
  }

  changePeriodoAmort(event:any){
    if (event.value != ''){
      this.validator.correctoSelect(event,'Periodo de amortización');
    } else {
      this.validator.errorSelect(event,'Seleccion no realizada o invalida');
    }
  }

  keyupIntanActivoprovClave(event:any){//arrayClaveProvActIntan:any = []; public periodo_amortizacion:string;
    let arrayPrv = [];
    let indexTr = $(event).parent("td").parent("tr");
    let tdTknProv = indexTr.find("td").eq(0).html();
    arrayPrv[0] = tdTknProv;
    arrayPrv[1] = event.value;
    this.arrayClaveProvActIntan[indexTr.index()] = arrayPrv;
    console.log(this.arrayClaveProvActIntan);
    this.modeloActIntangible.proveedor_relacionado_token = this.arrayClaveProvActIntan;
    console.log(this.modeloActIntangible);
  }

  vincdesvaIntanActivoprov(event:any){
    let indexTr = $(event).parents("div.switch").parent("td").parent("tr");
    let txtclaveactivoprov = $(indexTr).find("input.txtclaveactivoprov");
    let selectSwitchProvActivo:any = $(indexTr).find("input.selectSwitchProvActivo");
    let checkedProvProd = $(selectSwitchProvActivo).prop('checked');
    if (checkedProvProd == true) {
      $(txtclaveactivoprov).removeAttr("disabled");
      $(selectSwitchProvActivo).attr("checked","checked");
    } else {
      $(txtclaveactivoprov).attr("disabled","disabled");
      $(selectSwitchProvActivo).removeAttr("checked");
    }
  }

  registroActivoIntangible(form:{reset:() => void;}):void{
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
        this._intanServ.registraActivoIntangible(this.modeloActIntangible).subscribe(
          response => {
            let translate_response = this.translate.instant(response.message);
            if (response.status == 'success') {
              Swal.fire({
                position:'center',
                icon: 'success',
                title: translate_response,
                showConfirmButton:false,
                timer: 3000
              })
              form.reset();
              //this.recargaActivosFijos();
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
