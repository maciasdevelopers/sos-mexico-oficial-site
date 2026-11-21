import { NgForm,ReactiveFormsModule } from '@angular/forms';
import { FormControl,FormGroup,Validators } from '@angular/forms';
import { Component,OnInit, ElementRef, ViewEncapsulation, Renderer2, ViewChild, Input, ChangeDetectorRef} from '@angular/core';
import { Usuarios } from '../../../../../../modelos/Usuarios';
import { ValidatorServService } from '../../../../../../servicios/validator-serv.service';

import { InterfPais } from '../../../../../../interfaces/interf-pais';
import { PaisService } from '../../../../../../servicios/ssic/pais.service';
import { PuntoVentaService } from '../../../../../../servicios/punto-venta.service';
import { ServEncryptService } from '../../../../../../servicios/ssic/serv-encrypt.service';
import { TranslateService } from '@ngx-translate/core';
import { EmpleadosService } from '../../../../../../servicios/ssic/empleados.service';

import Swal from 'sweetalert2';
import { DomSanitizer } from '@angular/platform-browser';
import { CajaServService } from '../../../../../../servicios/ssic/caja-serv.service';
import { Subject, takeUntil } from 'rxjs';
import { ComunicacionInternaService } from '../../../../../../servicios/comunicacion-interna.service';
import { CuentbancService } from '../../../../../../servicios/ssic/cuentbanc.service';

@Component({
  selector: 'finanzas_catalogos_puntodeventa_registro',
  templateUrl: './punto_de_venta_registro.component.html',
  standalone:false,
  styleUrls: [
    '../../../../../../styles/listas_ps.css',
    '../../../../../../styles/datatable.css',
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
    '../../../../../../styles/loading.css',
    '../../../../../../styles/navegador.css',
    '../../../../../../styles/listas_ps.css',
    '../../../../../../styles/landing.css',
    '../../../../../../styles/colores.css',
    '../../../../../../styles/parallax.css',
    '../../../../../../styles/field_header.css',
    '../../../../../../styles/switches.css',
  './punto_de_venta_registro.component.css']
})
export class PuntoVentaRegistroComponent implements OnInit {
  listaCajasRegistradas:any = [];
  indicador_cajas_registradas:'hoy'|'esta_semana'|'este_mes'|'mes_anterior'|'otras_fechas'|'all_partidas' = 'hoy';
  rangoPeriodoCajasRegistradas: Date[] | undefined;

  arrayCuentBanc:any = [];
  indicadorCuentBanc:'hoy'|'esta_semana'|'este_mes'|'mes_anterior'|'otras_fechas'|'all_partidas' = 'hoy';
  rangoPeriodoCuentBanc: Date[] | undefined;

  pageAltaEstabPostal:number = 1;
  declare Instascan: any;
  options = {};
  public usuario: Usuarios;

  public puntoVenta_alias:string = "";
  public puntoVenta_nombre:string = "";
  public puntoVenta_responsable:string = "";
  public vinculado_con_fondo_caja:boolean = false;
  public vinculado_con_cuentas_banc:boolean = false;
  public vinculado_con_monederos_electr:boolean = false;
  public vinculado_con_fondo_dispositivos:boolean = false;
  public puntoVenta_observaciones:string = "";
  public validateToRegistro:boolean = false;

  private destruir$ = new Subject<void>();

  constructor(
    private sanitizer:DomSanitizer,
    private renderer:Renderer2,
    private relInterna:ComunicacionInternaService,
    private cajaServ:CajaServService,
    private cuentaBan:CuentbancService,
    public validator:ValidatorServService,
    public encryptor:ServEncryptService,
    private translate:TranslateService,
    public pvserv:PuntoVentaService,
    public _pais:PaisService,
    private cd: ChangeDetectorRef,
    public _personal:EmpleadosService) {
      this.usuario = new Usuarios(1,"","","","","","","",1,1,"","","","");
  }

  ngOnInit(): void {}

  onKeyPressAlfa(e:KeyboardEvent) {
    this.validator.key_press_alfa(e);
    this.getRespuestaRegistroCajas();
  }

  keyupPuntoVentaAlias(event:any){
    if (event.value != "" && this.validator.filtroAlfaNumerico(event.value)) {
      this.puntoVenta_alias = event.value;
      this.validator.correctoInputRow(event);
    } else {
      this.puntoVenta_alias = "";
      this.validator.errorInputRow(event);
    }
    this.validarRegistroPV();
  }

  keyupPuntoVentaNombre(event:any){
    if (event.value != "" && this.validator.filtroDom(event.value) == true) {
      this.puntoVenta_nombre = event.value;
      this.validator.correctoInputRow(event);
    } else {
      this.puntoVenta_nombre = "";
      this.validator.errorInputRow(event);
    }
    this.validarRegistroPV();
  }

  keyupPuntoVentaResponsable(event:any) {
    if (event.value != "" && this.validator.filtroAlfaNumerico(event.value)) {
      this.puntoVenta_responsable = event.value;
      this.validator.correctoInputRow(event);
    } else {
      this.puntoVenta_responsable = '';
      this.validator.errorInputRow(event);
    }
    this.validarRegistroPV();
  }

  decideVinculaFondoCaja(event: any) {
    this.vinculado_con_fondo_caja = event.checked ? true : false;
    event.checked ? $("#seccion_lista_fondo_caja").removeClass("noneView") : $("#seccion_lista_fondo_caja").addClass("noneView");
    if (this.vinculado_con_fondo_caja) {
      this.listadoCajas('hoy');
    }
  }

  getRespuestaRegistroCajas(){
    this.relInterna.mensajeInsertCAJA$.subscribe(
      (mensaje:any) => {
        if (mensaje == "registro aprobado" && this.vinculado_con_fondo_caja) {
          this.recargar_listadoCajas();
        }
      }
    );
  }

  recargar_listadoCajas() {
    this.listadoCajas(this.indicador_cajas_registradas);
  }

  listadoCajas(filtro: 'hoy'|'esta_semana'|'este_mes'|'mes_anterior'|'otras_fechas'|'all_partidas'){
    this.indicador_cajas_registradas = filtro;
    let periodo_inicio = '';
    let periodo_fin = '';

    if (filtro == 'otras_fechas') {
      var caja_list_otras_fechas = document.getElementById("caja_list_otras_fechas");
      if (this.rangoPeriodoCajasRegistradas && this.rangoPeriodoCajasRegistradas.length === 2) {
        const dateInicio = this.rangoPeriodoCajasRegistradas[0];
        const dateFin = this.rangoPeriodoCajasRegistradas[1];
        if (dateInicio && dateFin) {
          const validacionInicio = this.validator.filtroFecha(dateInicio.toISOString().split('T')[0]);
          const validacionFin = this.validator.filtroFecha(dateFin.toISOString().split('T')[0]);
          if (validacionInicio && validacionFin) {
            periodo_inicio = dateInicio.toISOString().split('T')[0];
            periodo_fin = dateFin.toISOString().split('T')[0];
            this.validator.correctoInputRow(caja_list_otras_fechas);
          } else {
            this.validator.errorInputRow(caja_list_otras_fechas);
            return;
          }
        } else {
          this.validator.errorInputRow(caja_list_otras_fechas);
          return;
        }
      } else {
        this.validator.errorInputRow(caja_list_otras_fechas);
        return;
      }
    }

    this.cajaServ.verListaCajas(filtro,periodo_inicio,periodo_fin).pipe(takeUntil(this.destruir$)).subscribe({
      next: (response) => {
        if (response.status === 'success') {
          this.listaCajasRegistradas = response.caja;
          this.cd.detectChanges();
        } else {
          this.listaCajasRegistradas = [];
        }
      },
      error: (err) => {
        console.error('Error al cargar la lista de cajas:', err);
        this.listaCajasRegistradas = [];
      }
    });
  }

  decideVinculaBankAccounts(event: any) {
    this.vinculado_con_cuentas_banc = event.checked ? true : false;
    event.checked ? $("#seccion_lista_cuentas_bancarias").removeClass("noneView") : $("#seccion_lista_cuentas_bancarias").addClass("noneView");
    if (this.vinculado_con_cuentas_banc) {
      this.verCuentasBancariaTRUE('hoy');
    }
  }

  getRespuestaRegistro(){
    this.relInterna.mensajeInsertCUENTA$.subscribe(
      (mensaje:any) => {
        if (mensaje == "registro aprobado" && this.vinculado_con_cuentas_banc) {
          this.listaCuentasBancariaTRUE();
        }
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
      next: (response) => {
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
      },
      error: (err) => {
        console.error('Error al cargar cuentas bancarias:', err);
        this.arrayCuentBanc = [];
      }
    });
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
                    console.log(error);
                  }
                );
              }
            },1000);
          }
        },
        error =>{
          console.log(error);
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
          console.log(error);
        }
      );
      return;
    }
  }

  decideVinculaMonedElectr(event: any) {
    this.vinculado_con_monederos_electr = event.checked ? true : false;
    event.checked ? $("#seccion_lista_monederos").removeClass("noneView") : $("#seccion_lista_monederos").addClass("noneView");
    if (this.vinculado_con_monederos_electr) {
      this.listadoCajas('hoy');
    }
  }

  decideVinculaDevices(event: any) {
    this.vinculado_con_fondo_dispositivos = event.checked ? true : false;
    event.checked ? $("#seccion_lista_dispositivos").removeClass("noneView") : $("#seccion_lista_dispositivos").addClass("noneView");
    if (this.vinculado_con_fondo_dispositivos) {
      this.listadoCajas('hoy');
    }
  }

  keyupPuntoVentaObservaciones(event:any){
    if (event.value != "" && this.validator.strFilter(event.value) == true && event.value.length >= 4) {
      this.puntoVenta_observaciones = event.value;
      this.validator.correctoInputRow(event);
    } else {
      this.puntoVenta_observaciones = "";
      this.validator.errorInputRow(event);
    }
    this.validarRegistroPV();
  }

  validarRegistroPV(){
    if ((this.puntoVenta_alias != "" && this.validator.filtroAlfaNumerico(this.puntoVenta_alias) == true) &&
      (this.puntoVenta_nombre != "" && this.validator.filtroDom(this.puntoVenta_nombre) == true) &&
      (this.puntoVenta_responsable != "" && this.validator.filtroAlfaNumerico(this.puntoVenta_responsable) == true) &&
      (this.puntoVenta_observaciones != "" && this.validator.strFilter(this.puntoVenta_observaciones) == true && this.puntoVenta_observaciones.length >= 4)) {
      this.validateToRegistro = true;
    } else {
      this.validateToRegistro = false;
    }
  }

  registrarPuntoVenta(){
    Swal.fire({
      title: this.translate.instant("swal_attenc"),
      text: "¿Deseas registrar este punto de venta?",
      icon: 'warning',
      confirmButtonColor: '#388E3C',
      confirmButtonText: this.translate.instant("swal_yes_insert"),
      showCancelButton: true,
      cancelButtonColor: '#D32F2F',
      cancelButtonText: this.translate.instant("swal_cancel"),
    }).then((result) => {
      if (result.isConfirmed) {
        this.pvserv.newPuntoVentaAsociados(
          this.puntoVenta_alias, 
          this.puntoVenta_nombre,
          this.puntoVenta_responsable,
          this.puntoVenta_observaciones).subscribe(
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
              setTimeout(function(){
                window.location.reload();
              },3000);
            }
            if (response.status == 'error') {
              Swal.fire({
                position:'top-end',
                icon: 'warning',
                title: translate_response,
                showConfirmButton:false,
                timer: 3000
              });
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
