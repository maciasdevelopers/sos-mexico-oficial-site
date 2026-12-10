import { ChangeDetectorRef, Component, ElementRef, Input, OnInit, Output, Renderer2, ViewChild } from '@angular/core';
import { CuentbancService } from '../../../../../../servicios/ssic/cuentbanc.service';
import { BancosServService } from '../../../../../../servicios/ssic/bancos-serv.service';
import { cuentasModelo } from '../../../../../../modelos/cuentasModelo';
import { Usuarios } from '../../../../../../modelos/Usuarios';
import { ValidatorServService } from '../../../../../../servicios/validator-serv.service';
import { ServEncryptService } from '../../../../../../servicios/ssic/serv-encrypt.service';
import Swal from 'sweetalert2';
import { MonedasService } from '../../../../../../servicios/monedas.service';
//<qrcode [qrdata]="'Tu cadena de datos'" [width]="256" [errorCorrectionLevel]="'M'"></qrcode> imports QRCodeComponent,
import { TranslateService } from '@ngx-translate/core';
import { ComunicacionInternaService } from '../../../../../../servicios/comunicacion-interna.service';
import { DescargaExcel } from '../../../../../../servicios/descarga-excel';
import { Table } from 'primeng/table';
import { ExcelColumnas } from '../../../../../../interfaces/ExcelColumnas';
import { FormBuilder, FormGroup } from '@angular/forms';

@Component({
  selector: 'fnzs_cuentas_bancarias_catalogo',
  templateUrl: './cuentas_bank_lista.component.html',
  standalone:false,
  styleUrls: [
    '../../../../../../styles/loading.css',
    '../../../../../../styles/listas_ps.css',
    '../../../../../../styles/dropdown.css',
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
    '../../../../../../styles/colores.css',
    '../../../../../../styles/field_header.css',
    '../../../../../../styles/switches.css',
    '../../../../../../styles/navegador.css',
    '../../../finanzas.css',
  './cuentas_bank_lista.component.css'
  ]
})
export class ListaCuentasTesoreriaComponent implements OnInit {
  public usuario:Usuarios;
  arrayCuentBanc:any = [];
  indicadorCuentBanc:'hoy'|'esta_semana'|'este_mes'|'mes_anterior'|'otras_fechas'|'all_partidas' = 'hoy';
  rangoPeriodoCuentBanc: Date[] | undefined;
  
  public viewModalNuevaCBancaria = false;
  public verModalCuentaRegistrada = false;
  tokenCuentaRegistrada:string = "";
  
  public viewModalCuentBankDelet = false;
  arrayCuentBankDelet:any = [];
  @ViewChild('listCuentBanc') table_cbank!: Table;
  
  constructor(
    private bancos:BancosServService,
    private monedasServ:MonedasService,
    private cuentaBan:CuentbancService,
    private validator:ValidatorServService,
    private relInterna:ComunicacionInternaService,
    private translate:TranslateService,
    private servXlsx:DescargaExcel,
    private encryptor:ServEncryptService,
    private fb: FormBuilder,
    private cd: ChangeDetectorRef
  ) {
      this.usuario = new Usuarios(1,"","","","","","","",1,1,"","","","");
  }

  ngOnInit(): void {
    this.verCuentasBancariaTRUE('hoy');
    this.listaCuentasBancariasDeleted();
    this.getRespuestaRegistro();
    this.getRespuestaCuentaUpdate();
  }

  verVentanaNuevaCuentaBancaria(){
    this.viewModalNuevaCBancaria = true;
  }

  getRespuestaRegistro(){
    this.relInterna.mensajeInsertCUENTA$.subscribe(
      (mensaje:any) => {
        mensaje == "registro aprobado" ? this.listaCuentasBancariaTRUE() : null;
      }
    );
  }

  getRespuestaCuentaUpdate(){
    this.relInterna.mensajeUpdateCUENTA$.subscribe(
      (mensaje:any) => {
        mensaje == "cuenta_actualizada" ? this.listaCuentasBancariaTRUE() : null;
      }
    );
  }

  listaCuentasBancariaTRUE() {
    this.verCuentasBancariaTRUE(this.indicadorCuentBanc);
  }

  verCuentasBancariaTRUE(filtro: 'hoy'|'esta_semana'|'este_mes'|'mes_anterior'|'otras_fechas'|'all_partidas'){
    this.indicadorCuentBanc = filtro;
    let periodo_inicio = '';
    let periodo_fin = '';

    if (filtro == 'otras_fechas') {
      var account_bank_otras_fechas = document.getElementById("account_bank_otras_fechas");
      if (this.rangoPeriodoCuentBanc && this.rangoPeriodoCuentBanc[1]) {
        const dateInicio = this.rangoPeriodoCuentBanc[0];
        const dateFin = this.rangoPeriodoCuentBanc[1];
        if (dateInicio && dateFin) {
          const validacionInicio = this.validator.filtroFecha(dateInicio.toISOString().split('T')[0]);
          const validacionFin = this.validator.filtroFecha(dateFin.toISOString().split('T')[0]);
          if (validacionInicio && validacionFin) {
            periodo_inicio = dateInicio.toISOString().split('T')[0];
            periodo_fin = dateFin.toISOString().split('T')[0];
            this.validator.correctoInputRow(account_bank_otras_fechas);
          } else {
            this.validator.errorInputRow(account_bank_otras_fechas);
          }
        } else {
          this.validator.errorInputRow(account_bank_otras_fechas);
          return;
        }
      } else {
        this.validator.errorInputRow(account_bank_otras_fechas);
      }
    }

    this.cuentaBan.catCuentasBancariasMain(filtro,periodo_inicio,periodo_fin).subscribe({
      next: (response) => this.procesarRespuestaCuentasBank(response),
      error: (err) => this.manejarErrorCuentasBank(err)
    });
  }

  private procesarRespuestaCuentasBank(response: any) {
    if (response.status === 'success') {
      this.arrayCuentBanc = response.cuentas;
      this.arrayCuentBanc = this.arrayCuentBanc.map((item:any) => ({
        ...item,
        banco_completo: item.banco_clave + ' ' + item.banco_nombre_comercial
      }));
      this.cd.detectChanges();
    } else {
      this.arrayCuentBanc = [];
    }
  }

  private manejarErrorCuentasBank(error: any) {
    console.error('Error al cargar cuentas bancarias:', error);
    this.arrayCuentBanc = [];
  }

  descarga_excel_bancos(){
    const columnas:ExcelColumnas[] = [
      {label: "folio", field: "folio_cuenta", align: "center"},
      {label: "banco", field: "banco_completo", align: "center"},
      {label: "cuenta", field: "cuenta_bancaria", align: "center"},
      {label: "Egresos y cuentas por pagar", field: "egresos", align: "center"},
      {label: "Ingresos y cuentas por cobrar", field: "ingresos", align: "center"},
      {label: "Valor humano", field: "v_humano", align: "center"},
    ];
    this.servXlsx.descarga_xlsx_documento(this.arrayCuentBanc,columnas,'Bancos','catálogo de bancos.xlsx');
  }

  functViewCuenta(ctaBank:any){
    this.verModalCuentaRegistrada = true;
    this.tokenCuentaRegistrada = ctaBank.token_cuenta;
  }

  functCuentaNumber(token_cuenta:any){
    let account = this.arrayCuentBanc.find((row:any) => row.token_cuenta === token_cuenta);
    account.cuenta_view = account.cuenta_view ? false : true;
    var intervalo:any = null;
    if (account.cuenta_view) {
      this.cuentaBan.verCuentaBancariaCompleta(token_cuenta).subscribe(
        response => {
          if (response.status == 'success') {
            account.cuenta_bancaria = response.cuenta_bancaria;
            account.cuenta_time = 30;
            intervalo = setInterval(() => {
              account.cuenta_time = account.cuenta_time - 1;
              if (account.cuenta_time == 0 || !account.cuenta_view) {
                account.cuenta_view = false;
                account.cuenta_time = 0;
                clearInterval(intervalo);
                this.cuentaBan.verCuentaBancaria4Digitos(token_cuenta).subscribe(
                  response => {
                    if (response.status == 'success') {
                      account.cuenta_bancaria = response.cuenta_bancaria;
                    }
                  },
                  error =>{
                    //console.log(error);
                  }
                );
              }
            },1000);
          }
        },
        error =>{
          //console.log(error);
        }
      );
    } else {
      this.cuentaBan.verCuentaBancaria4Digitos(token_cuenta).subscribe(
        response => {
          if (response.status == 'success') {
            account.cuenta_bancaria = response.cuenta_bancaria;
          }
        },
        error =>{
          //console.log(error);
        }
      );
      return;
    }
  }

  functDeleteCuenta(token_cuenta:any){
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
        this.cuentaBan.deleteCuentaBancaria(token_cuenta).subscribe(
          response => {
            //console.log(response.status);
            let translate_response = this.translate.instant(response.message);
            if (response.status == 'success') {
              this.listaCuentasBancariaTRUE();
              this.listaCuentasBancariasDeleted();
              Swal.fire({
                position:'center',
                icon: 'success',
                title: translate_response,
                showConfirmButton:false,
                timer: 3000
              });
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
          error =>{
            //console.log(error);
            Swal.fire({
              position: 'top-end',
              icon: 'error',
              title: error,
              showConfirmButton: false,
              timer: 3000
            });
          }
        );
      }
    });
  }

  verVentanaNuevaCBankDelet(){
    this.viewModalCuentBankDelet = true;
  }

  listaCuentasBancariasDeleted(){
    this.cuentaBan.cuentasDelete().subscribe(
      response =>{
        if (response.status == 'success') {
          this.arrayCuentBankDelet = response.cuentas
          //console.log(response.cuentas);
          for (let i = 0; i < response.cuentas.length; i++) {
            //console.log(response.cuentas[i]['cuenta']);
            var cuuentaCifrado = this.encryptor.decryptBankAccount(response.cuentas[i]['cuenta']);
            //console.log(cuuentaCifrado);
            this.arrayCuentBankDelet[i]['cuenta'] = cuuentaCifrado.replace(cuuentaCifrado.substring(cuuentaCifrado.length-4,0),'**** **** **** ');
            //console.log(this.arrayCuentBankDelet[i]['cuenta']);
          }
        }
      },
      error => {
        //console.log(error);
      }
    )
  }

  functRestauraCuenta(token_cuenta:any){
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
        this.cuentaBan.restauraCuentaBancaria(token_cuenta).subscribe(
          response => {
            //console.log(response.status);
            let translate_response = this.translate.instant(response.message);
            if (response.status == 'success') {
              this.listaCuentasBancariaTRUE();
              this.listaCuentasBancariasDeleted();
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
          error =>{
            //console.log(error);
          }
        );
      }
    });
  }

  functDeletPermCuenta(token_cuenta:any){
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
        this.cuentaBan.eliminaPermCuentaBancaria(token_cuenta).subscribe(
          response => {
            //console.log(response.status);
            let translate_response = this.translate.instant(response.message);
            if (response.status == 'success') {
              this.listaCuentasBancariaTRUE();
              this.listaCuentasBancariasDeleted();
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
          error =>{
            //console.log(error);
          }
        );
      }
    });
  }
}
