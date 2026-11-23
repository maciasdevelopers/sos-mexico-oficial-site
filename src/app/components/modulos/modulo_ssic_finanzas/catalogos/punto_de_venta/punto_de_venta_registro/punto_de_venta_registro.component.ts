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
import { MonederoElectService } from '../../../../../../servicios/ssic/monedero-elect.service';
import { DispositivosServService } from '../../../../../../servicios/ssic/dispositivos-serv.service';
import { EstablecimientosService } from '../../../../../../servicios/establecimientos';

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
  arrayEstablecimientos:any = [];
  listTrabajadoresRespons:any = [];
  trabajador_responsable = null;

  listaCajasRegistradas:any = [];
  indicador_cajas_registradas:'hoy'|'esta_semana'|'este_mes'|'mes_anterior'|'otras_fechas'|'all_partidas' = 'hoy';
  rangoPeriodoCajasRegistradas: Date[] | undefined;

  arrayCuentBanc:any = [];
  indicadorCuentBanc:'hoy'|'esta_semana'|'este_mes'|'mes_anterior'|'otras_fechas'|'all_partidas' = 'hoy';
  rangoPeriodoCuentBanc: Date[] | undefined;

  listMonederoElectro:any = [];
  indicadorMonederoElectro:'hoy'|'esta_semana'|'este_mes'|'mes_anterior'|'otras_fechas'|'all_partidas' = 'hoy';
  rangoPeriodoMonederoElectro: Date[] | undefined;

  listaDispositivosRegistrados:any = [];
  indicadorDevices:'hoy'|'esta_semana'|'este_mes'|'mes_anterior'|'otras_fechas'|'all_partidas' = 'hoy';
  rangoPeriodoDevices: Date[] | undefined;

  pageAltaEstabPostal:number = 1;
  declare Instascan: any;
  options = {};
  public usuario: Usuarios;

  public puntoVenta_alias:string = "";
  public puntoVenta_establecimiento:string = "";
  public puntoVenta_responsable:string = "";

  public vinculado_con_fondo_caja:boolean = false;
  public puntoVenta_cajas_vinculadas:any = [];

  public vinculado_con_cuentas_banc:boolean = false;
  public puntoVenta_cuentas_banc_vinculadas:any = [];
  
  public vinculado_con_monederos_electr:boolean = false;
  public puntoVenta_monederos_electr_vinculados:any = [];

  public vinculado_con_dispositivos:boolean = false;
  public puntoVenta_dispositivos_vinculados:any = [];

  public puntoVenta_observaciones:string = "";

  private destruir$ = new Subject<void>();

  constructor(
    private sanitizer:DomSanitizer,
    private renderer:Renderer2,
    private relInterna:ComunicacionInternaService,
    private estabServ:EstablecimientosService,
    private employServ:EmpleadosService,
    private cajaServ:CajaServService,
    private cuentaBan:CuentbancService,
    private monedero:MonederoElectService,
    private deviceService:DispositivosServService,
    public validator:ValidatorServService,
    public encryptor:ServEncryptService,
    private translate:TranslateService,
    public pvserv:PuntoVentaService,
    public _pais:PaisService,
    private cd: ChangeDetectorRef
  ) {
    this.usuario = new Usuarios(1,"","","","","","","",1,1,"","","","");
  }

  ngOnInit(): void {
    this.listarEstablecimientos();
    this.listaResponsablesEstablecimiento("---");
    this.getRespuestaRegistroCajas();
    this.getRespuestaRegistroCBank();
    this.getRespuestaRegistroMoned();
  }

  listarEstablecimientos(){
    this.estabServ.listaEstablecimientoscomplete().subscribe(
      response => {
        console.log(response.status);
        if (response.status == 'success') {
          this.arrayEstablecimientos = response.listaEstablecimientos;
          console.log(this.arrayEstablecimientos);
        }
      },
      error =>{
        console.log(error);
      }
    )
  }

  onKeyPressAlfa(e:KeyboardEvent) {
    this.validator.key_press_alfa(e);
  }

  keyupPuntoVentaAlias(event:any){
    const validacion = event.value != "" && this.validator.filtroAlfaNumerico(event.value);
    this.puntoVenta_alias = validacion ? event.value : "";
    validacion ? this.validator.correctoInputRow(event) : this.validator.errorInputRow(event);
  }

  validaEstablecimiento(opcion:any){
    var selectedEstabLista = document.getElementById("selectedEstabLista");
    const estab = this.arrayEstablecimientos.find((row:any) => row.estab_folio === opcion.estab_folio);

    const validacion = opcion.estab_folio != '' && typeof estab !== 'undefined';
    this.puntoVenta_establecimiento = validacion ? estab.token_establecimiento : '';
    validacion ? this.validator.correctoInputRow(selectedEstabLista) : this.validator.errorInputRow(selectedEstabLista);
    if (validacion) {
      this.listaResponsablesEstablecimiento(this.puntoVenta_establecimiento);
    }
  }  
  
  listaResponsablesEstablecimiento(folio_establecimiento:any){
    if (folio_establecimiento != "---") {
      this.employServ.listaResponsables(folio_establecimiento).subscribe(
        response => {
          console.log(response);
          if (response.status == 'success') {
            this.listTrabajadoresRespons = response.personal;
            //console.log(this.listTrabajadoresRespons);
          }
        },
        error =>{
          console.log(error);
        }
      ); 
    } else {
      this.employServ.catalogoGeneralTrabajadores().subscribe(
        response => {
          if (response.status == 'success') {
            this.listTrabajadoresRespons = response.empleados;
            console.log(this.listTrabajadoresRespons);
          }
        },
        error => {
          console.log(error);
        }
      );
    }
  }

  changeEmpleadoComision(trabajador_token: string) {
    console.log(trabajador_token);
    var selectedTrabajador = document.getElementById("selectedTrabajador")
    const workerList = this.listTrabajadoresRespons.find((trab: any) => trab.token_empleado_vhum === trabajador_token);
    const validacion = trabajador_token != "" && typeof workerList !== 'undefined';
    this.puntoVenta_responsable = validacion ? workerList.token_empleado_vhum : '';
    validacion ? this.validator.correctoSelectBrowser(selectedTrabajador) : this.validator.errorSelectBrowser(selectedTrabajador);

    if (!validacion) {
      Swal.fire({
        position: 'top-end',
        icon: 'warning',
        title: "trabajador invalido, revisa tu información o comunicate a soporte",
        showConfirmButton: false,
        timer: 3000
      })
    }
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

  estaCajaVinculada(cja:any):boolean {
    return this.puntoVenta_cajas_vinculadas.some((item: any) => item.token_caja === cja.token_caja);
  }

  onToggleCaja(cja: any, event: Event): void {
    const checked = (event.target as HTMLInputElement).checked;
    if (checked) {
      if (!this.estaCajaVinculada(cja)) {
        this.puntoVenta_cajas_vinculadas.push(cja);
      }
    } else {
      this.puntoVenta_cajas_vinculadas = this.puntoVenta_cajas_vinculadas.filter(
        (item: any) => item.token_caja !== cja.token_caja
      );
    }
    console.log('Cajas vinculadas:', this.puntoVenta_cajas_vinculadas);
  }

  decideVinculaBankAccounts(event: any) {
    this.vinculado_con_cuentas_banc = event.checked ? true : false;
    event.checked ? $("#seccion_lista_cuentas_bancarias").removeClass("noneView") : $("#seccion_lista_cuentas_bancarias").addClass("noneView");
    if (this.vinculado_con_cuentas_banc) {
      this.verCuentasBancariaTRUE('hoy');
    }
  }

  getRespuestaRegistroCBank(){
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

  estaCuentaBankVinculada(ctaBank:any):boolean {
    return this.puntoVenta_cuentas_banc_vinculadas.some((item: any) => item.token_cuenta === ctaBank.token_cuenta);
  }

  onToggleCuentaBank(ctaBank: any, event: Event): void {
    const checked = (event.target as HTMLInputElement).checked;
    if (checked) {
      if (!this.estaCuentaBankVinculada(ctaBank)) {
        this.puntoVenta_cuentas_banc_vinculadas.push(ctaBank);
      }
    } else {
      this.puntoVenta_cuentas_banc_vinculadas = this.puntoVenta_cuentas_banc_vinculadas.filter(
        (item: any) => item.token_cuenta !== ctaBank.token_cuenta
      );
    }
    console.log('Cuentas vinculadas:', this.puntoVenta_cuentas_banc_vinculadas);
  }

  decideVinculaMonedElectr(event: any) {
    this.vinculado_con_monederos_electr = event.checked ? true : false;
    event.checked ? $("#seccion_lista_monederos").removeClass("noneView") : $("#seccion_lista_monederos").addClass("noneView");
    if (this.vinculado_con_monederos_electr) {
      this.verMonederosElect('hoy');
    }
  }

  listaMonederosElect() {
    this.verMonederosElect(this.indicadorMonederoElectro);
  }

  getRespuestaRegistroMoned(){
    this.relInterna.mensajeInsertMONEDERO$.subscribe(
      (mensaje:any) => {
        if (mensaje == "registro aprobado" && this.vinculado_con_monederos_electr) {
          this.listaMonederosElect();
        }
      }
    );
  }

  verMonederosElect(filtro: 'hoy'|'esta_semana'|'este_mes'|'mes_anterior'|'otras_fechas'|'all_partidas'){
    this.indicadorMonederoElectro = filtro;
    let periodo_inicio = '';
    let periodo_fin = '';

    if (filtro == 'otras_fechas') {
      var moned_otras_fechas = document.getElementById("moned_otras_fechas");
      if (this.rangoPeriodoMonederoElectro && this.rangoPeriodoMonederoElectro[1]) {
        const dateInicio = this.rangoPeriodoMonederoElectro[0];
        const dateFin = this.rangoPeriodoMonederoElectro[1];
        if (dateInicio && dateFin) {
          const validacionInicio = this.validator.filtroFecha(dateInicio.toISOString().split('T')[0]);
          const validacionFin = this.validator.filtroFecha(dateFin.toISOString().split('T')[0]);
          if (validacionInicio && validacionFin) {
            periodo_inicio = dateInicio.toISOString().split('T')[0];
            periodo_fin = dateFin.toISOString().split('T')[0];
            this.validator.correctoInputRow(moned_otras_fechas);
          } else {
            this.validator.errorInputRow(moned_otras_fechas);
          }
        } else {
          this.validator.errorInputRow(moned_otras_fechas);
          return;
        }
      } else {
        this.validator.errorInputRow(moned_otras_fechas);
      }
    }

    this.monedero.catalogoMonederosElect(filtro,periodo_inicio,periodo_fin).subscribe({
      next: (response) => {
        if (response.status === 'success') {
          this.listMonederoElectro = response.monedero
          this.cd.detectChanges();
        } else {
          this.listMonederoElectro = [];
        }
      },
      error: (err) => {
        console.error('Error al cargar monederos electrónicos:', err);
        this.listMonederoElectro = [];
      }
    });
  }

  estaMonedElectVinculado(monElect:any):boolean {
    return this.puntoVenta_monederos_electr_vinculados.some((item: any) => item.token_cuentaMon === monElect.token_cuentaMon);
  }

  onToggleMonedElect(monElect: any, event: Event): void {
    const checked = (event.target as HTMLInputElement).checked;
    if (checked) {
      if (!this.estaMonedElectVinculado(monElect)) {
        this.puntoVenta_monederos_electr_vinculados.push(monElect);
      }
    } else {
      this.puntoVenta_monederos_electr_vinculados = this.puntoVenta_monederos_electr_vinculados.filter(
        (item: any) => item.token_cuentaMon !== monElect.token_cuentaMon
      );
    }
    console.log('Monederos vinculados:', this.puntoVenta_monederos_electr_vinculados);
  }

  decideVinculaDevices(event: any) {
    this.vinculado_con_dispositivos = event.checked ? true : false;
    event.checked ? $("#seccion_lista_dispositivos").removeClass("noneView") : $("#seccion_lista_dispositivos").addClass("noneView");
    if (this.vinculado_con_dispositivos) {
      this.listadoCajas('hoy');
    }
  }

  getRespuestaRegistro(){
    this.relInterna.mensajeInsertDEVICE$.subscribe(
      (mensaje:any) => {
        mensaje == "registro aprobado" ? this.listaDispositivosTRUE() : null;
      }
    );
  }

  listaDispositivosTRUE() {
    this.verDispositivosTRUE(this.indicadorDevices);
  }
  
  verDispositivosTRUE(filtro: 'hoy'|'esta_semana'|'este_mes'|'mes_anterior'|'otras_fechas'|'all_partidas'){
    this.indicadorDevices = filtro;
    let periodo_inicio = '';
    let periodo_fin = '';

    if (filtro == 'otras_fechas') {
      var devices_otras_fechas = document.getElementById("devices_otras_fechas");
      if (this.rangoPeriodoDevices && this.rangoPeriodoDevices[1]) {
        const dateInicio = this.rangoPeriodoDevices[0];
        const dateFin = this.rangoPeriodoDevices[1];
        if (dateInicio && dateFin) {
          const validacionInicio = this.validator.filtroFecha(dateInicio.toISOString().split('T')[0]);
          const validacionFin = this.validator.filtroFecha(dateFin.toISOString().split('T')[0]);
          if (validacionInicio && validacionFin) {
            periodo_inicio = dateInicio.toISOString().split('T')[0];
            periodo_fin = dateFin.toISOString().split('T')[0];
            this.validator.correctoInputRow(devices_otras_fechas);
          } else {
            this.validator.errorInputRow(devices_otras_fechas);
          }
        } else {
          this.validator.errorInputRow(devices_otras_fechas);
          return;
        }
      } else {
        this.validator.errorInputRow(devices_otras_fechas);
      }
    }

    this.deviceService.verListaDispositivos(filtro,periodo_inicio,periodo_fin).pipe(takeUntil(this.destruir$)).subscribe({
      next: (response) => {
        if (response.status === 'success') {
          this.listaDispositivosRegistrados = response.dispositivo;
          this.cd.detectChanges();
        } else {
          this.listaDispositivosRegistrados = [];
        }
      },
      error: (err) => {
        console.error('Error al cargar la lista de dispositivos:', err);
        this.listaDispositivosRegistrados = [];
      }
    }); 
  }

  estaDispositivoVinculado(disp:any):boolean {
    return this.puntoVenta_dispositivos_vinculados.some((item: any) => item.token_dispositivos === disp.token_dispositivos);
  }

  onToggleDispositivo(disp: any, event: Event): void {
    const checked = (event.target as HTMLInputElement).checked;
    if (checked) {
      if (!this.estaDispositivoVinculado(disp)) {
        this.puntoVenta_dispositivos_vinculados.push(disp);
      }
    } else {
      this.puntoVenta_dispositivos_vinculados = this.puntoVenta_dispositivos_vinculados.filter(
        (item: any) => item.token_dispositivos !== disp.token_dispositivos
      );
    }
    console.log('Dispositivos vinculados:', this.puntoVenta_dispositivos_vinculados);
  }

  keyupPuntoVentaObservaciones(event:any){
    const validacion = event.value != "" && this.validator.filtroAlfaNumerico(event.value) && event.value.length >= 4;
    this.puntoVenta_observaciones = validacion ? event.value : "";
    validacion ? this.validator.correctoInputRow(event) : this.validator.errorInputRow(event);
  }

  get validateToRegistro():Boolean{
    const okAlias = this.puntoVenta_alias != "" && this.validator.filtroAlfaNumerico(this.puntoVenta_alias);
    const okEstablecimiento = this.puntoVenta_establecimiento != "";
    const okResponsable = this.puntoVenta_responsable != "";
    const okObservaciones = this.puntoVenta_observaciones != "" && this.validator.filtroAlfaNumerico(this.puntoVenta_observaciones) && this.puntoVenta_observaciones.length >= 4;

    if (!okAlias || !okEstablecimiento || !okResponsable || !okObservaciones) {
      return false;
    }

    if (this.vinculado_con_fondo_caja && this.puntoVenta_cajas_vinculadas.length == 0) {
      return false;
    }

    if (this.vinculado_con_cuentas_banc && this.puntoVenta_cuentas_banc_vinculadas.length == 0) {
      return false;
    }

    if (this.vinculado_con_monederos_electr && this.puntoVenta_monederos_electr_vinculados.length == 0) {
      return false;
    }

    if (this.vinculado_con_dispositivos && this.puntoVenta_dispositivos_vinculados.length == 0) {
      return false;
    }
    return true;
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
        this.pvserv.newPuntoVentaFinanzas(
          this.puntoVenta_alias, 
          this.puntoVenta_establecimiento,
          this.puntoVenta_responsable,

          this.vinculado_con_fondo_caja,
          this.puntoVenta_cajas_vinculadas,
        
          this.vinculado_con_cuentas_banc,
          this.puntoVenta_cuentas_banc_vinculadas,
        
          this.vinculado_con_monederos_electr,
          this.puntoVenta_monederos_electr_vinculados,
        
          this.vinculado_con_dispositivos,
          this.puntoVenta_dispositivos_vinculados,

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
