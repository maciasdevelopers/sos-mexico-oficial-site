import { Component,OnInit, Input, ChangeDetectorRef} from '@angular/core';
import { ValidatorServService } from '../../../../../../servicios/shared/forms/validator-serv.service';

import { PuntoVentaService } from '../../../../../../servicios/modulo_ssic_finanzas/punto-venta.service';
import { TranslateService } from '@ngx-translate/core';
import { EmpleadosService } from '../../../../../../servicios/modulo_ssic_vhumano/empleados.service';

import Swal from 'sweetalert2';
import { CajaServService } from '../../../../../../servicios/modulo_ssic_finanzas/caja-serv.service';
import { Subject, takeUntil } from 'rxjs';
import { ComunicacionInternaService } from '../../../../../../servicios/shared/communications/comunicacion-interna.service';
import { CuentbancService } from '../../../../../../servicios/modulo_ssic_finanzas/cuentbanc.service';
import { MonederoElectService } from '../../../../../../servicios/modulo_ssic_finanzas/monedero-elect.service';
import { DispositivosServService } from '../../../../../../servicios/modulo_ssic_finanzas/dispositivos-serv.service';
import { EstablecimientosService } from '../../../../../../servicios/modulo_establecimientos/establecimientos';
import { puntoDeVentaModelo } from '../../../../../../modelos/puntoDeVentaModelo';
import { FormBuilder, FormGroup } from '@angular/forms';

@Component({
  selector: 'finanzas_catalogos_puntodeventa_desglose',
  standalone: false,
  templateUrl: './punto-de-venta-info.html',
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
    './punto-de-venta-info.css'
  ]
})

export class PuntoDeVentaInfo implements OnInit {
  tokenPuntoDeVentaRegistrado:string = "";
  puntoVentaDetalle:any = [];
  public pVentaModel:puntoDeVentaModelo;
  arrayEstablecimientos:any = [];
  listTrabajadoresRespons:any = [];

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

  infoPuntoVenta: FormGroup;

  private destruir$ = new Subject<void>();

  constructor(
    private fb: FormBuilder,
    private relInterna:ComunicacionInternaService,
    private estabServ:EstablecimientosService,
    private employServ:EmpleadosService,
    private cajaServ:CajaServService,
    private cuentaBan:CuentbancService,
    private monedero:MonederoElectService,
    private deviceService:DispositivosServService,
    private validator:ValidatorServService,
    private translate:TranslateService,
    public pvserv:PuntoVentaService,
    private cd: ChangeDetectorRef
  ) {
    this.infoPuntoVenta = this.fb.group({
      establecimiento_alias: [null],
      responsable_nombre: [null],
    });
    this.pVentaModel = new puntoDeVentaModelo(
      ""/*alias*/,""/*establecimiento*/,""/*responsable*/,
      false,/*vinculado_con_fondo_caja*/
      [],/*cajas_vinculadas*/
    
      false,/*vinculado_con_cuentas_banc*/
      [],/*cuentas_banc_vinculadas*/
      
      false,/*vinculado_con_monederos_electr*/
      [],/*monederos_electr_vinculados*/
    
      false,/*vinculado_con_dispositivos*/
      [],/*dispositivos_vinculados*/
      ""
    );
  }

  ngOnInit(): void {
    this.listarEstablecimientos();
    this.listaResponsablesEstablecimiento("---");
    this.getRespuestaRegistroCajas();
    this.getRespuestaRegistroCBank();
    this.getRespuestaRegistroMoned();
    this.getRespuestaRegistroDevices();
  }

  @Input() set punto_venta_id(value: string) {
    if (value) {
      this.tokenPuntoDeVentaRegistrado = value;
      this.desglosePuntoVenta();
    }
  }

  desglosePuntoVenta():void{
    this.pvserv.verPuntoVenta(this.tokenPuntoDeVentaRegistrado).subscribe(
      response => {
        if (response.status == 'success') {
          //console.log(response.puntoVenta)
          this.puntoVentaDetalle = response.puntoVenta;
          this.puntoVentaDetalle.forEach((pvta:any) => {
            this.pVentaModel.alias = pvta.pv_alias;

            this.pVentaModel.establecimiento = pvta.pv_direccion_token ?? "";
            this.infoPuntoVenta.patchValue({establecimiento_alias: pvta.pv_direccion_alias ?? null});
            
            this.pVentaModel.responsable = pvta.pv_responsable_token ?? "";
            this.infoPuntoVenta.patchValue({responsable_nombre: pvta.pv_responsable_nombre ?? null});

            pvta.vinculado_con_fondo_caja = !!pvta.vinculado_con_fondo_caja;
            this.pVentaModel.vincular_fondo_caja = pvta.vinculado_con_fondo_caja;
            this.pVentaModel.cajas_vinculadas = [];
            pvta.cajas_vinculadas = (pvta.cajas_vinculadas || []).map((caja: any) => ({
              ...caja,
              eliminar_caja: false
            }));

            pvta.vinculado_con_cuentas_banc = !!pvta.vinculado_con_cuentas_banc;
            this.pVentaModel.vincular_cuentas_banc = pvta.vinculado_con_cuentas_banc;
            this.pVentaModel.cuentas_banc_vinculadas = [];
            pvta.cuentas_banc_vinculadas = (pvta.cuentas_banc_vinculadas || []).map((cuenta: any) => ({
              ...cuenta,
              eliminar_cuenta: false
            }));

            pvta.vinculado_con_monederos_electr = !!pvta.vinculado_con_monederos_electr;
            this.pVentaModel.vincular_monederos_electr = pvta.vinculado_con_monederos_electr;
            this.pVentaModel.monederos_electr_vinculados = [];
            pvta.monederos_electr_vinculados = (pvta.monederos_electr_vinculados || []).map((monedero: any) => ({
              ...monedero,
              eliminar_monedero: false
            }));

            pvta.vinculado_con_dispositivos = !!pvta.vinculado_con_dispositivos;
            this.pVentaModel.vincular_dispositivos = pvta.vinculado_con_dispositivos;
            this.pVentaModel.dispositivos_vinculados = [];
            pvta.dispositivos_vinculados = (pvta.dispositivos_vinculados || []).map((dispositivo: any) => ({
              ...dispositivo,
              eliminar_dispositivo: false
            }));

            this.pVentaModel.observaciones = pvta.pv_observaciones ?? "";

            if (this.pVentaModel.vincular_fondo_caja) {
              this.listadoCajas('hoy');
            }
            if (this.pVentaModel.vincular_cuentas_banc) {
              this.verCuentasBancariaTRUE('hoy');
            }
            if (this.pVentaModel.vincular_monederos_electr) {
              this.verMonederosElect('hoy');
            }
            if (this.pVentaModel.vincular_dispositivos) {
              this.verDispositivosTRUE('hoy');
            }
          });
        }
        if (response.status == 'error') {
          let translate_response = this.translate.instant(response.message);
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

  listarEstablecimientos(){
    this.estabServ.listaEstablecimientoscomplete().pipe(takeUntil(this.destruir$)).subscribe(
      response => {
        //console.log(response.status);
        if (response.status == 'success') {
          this.arrayEstablecimientos = response.listaEstablecimientos;
          //console.log(this.arrayEstablecimientos);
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

  keyupPuntoVentaAlias(event:any,puntoVenta:any){
    const valor = event?.value ?? "";
    this.pVentaModel.alias = valor;
    const validacion = valor !== "" && this.validator.filtroAlfaNumerico(valor) && this.pVentaModel.alias !== puntoVenta.pv_alias;
    validacion ? this.validator.correctoInputRow(event) : this.validator.errorInputRow(event);
  }

  validaEstablecimiento(establecimiento_alias:any,puntoVenta:any){
    var selectedEstabLista = document.getElementById("selectedEstabLista");
    const estab = this.arrayEstablecimientos.find((row:any) => row.estab_alias === establecimiento_alias);
    this.pVentaModel.establecimiento = estab.token_establecimiento;

    const validacion = establecimiento_alias != '' && typeof estab !== 'undefined' && this.pVentaModel.establecimiento !== puntoVenta.pv_direccion_token;
    validacion ? this.validator.correctoInputRow(selectedEstabLista) : this.validator.errorInputRow(selectedEstabLista);
    if (validacion) {
      this.listaResponsablesEstablecimiento(this.pVentaModel.establecimiento);
    }
  }  
  
  listaResponsablesEstablecimiento(folio_establecimiento:any){
    if (folio_establecimiento != "---") {
      this.employServ.listaResponsables(folio_establecimiento).pipe(takeUntil(this.destruir$)).subscribe(
        response => {
          //console.log(response);
          if (response.status == 'success') {
            this.listTrabajadoresRespons = response.personal;
          }
        },
        error =>{
          console.log(error);
        }
      );
    } else {
      this.employServ.catalogoGeneralTrabajadores().pipe(takeUntil(this.destruir$)).subscribe(
        response => {
          if (response.status == 'success') {
            this.listTrabajadoresRespons = response.empleados;
            //console.log(this.listTrabajadoresRespons);
          }
        },
        error => {
          console.log(error);
        }
      );
    }
  }

  changeEmpleadoPuntoVenta(trabajador_nombre: string,puntoVenta:any) {
    //console.log(trabajador_nombre);
    var selectedTrabajador = document.getElementById("selectedTrabajador")
    const workerList = this.listTrabajadoresRespons.find((trab: any) => trab.nombre_completo === trabajador_nombre);
    this.pVentaModel.responsable = workerList.token_empleado_vhum;

    const validacion = trabajador_nombre != "" && typeof workerList !== 'undefined' && this.pVentaModel.responsable !== puntoVenta.pv_responsable_token;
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
    const checked = !!event.checked;
    this.pVentaModel.vincular_fondo_caja = checked;
    checked ? $("#seccion_lista_fondo_caja").removeClass("noneView") : $("#seccion_lista_fondo_caja").addClass("noneView");
    if (checked) {
      this.listadoCajas('hoy');
    } else {
      this.pVentaModel.cajas_vinculadas = [];
    }
  }

  getRespuestaRegistroCajas(){
    this.relInterna.mensajeInsertCAJA$.subscribe(
      (mensaje:any) => {
        if (mensaje == "registro aprobado" && this.pVentaModel.vincular_fondo_caja) {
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
          const pvtaActual = this.puntoVentaDetalle[0];
          const cjaYaVinculados = new Set(
            (pvtaActual?.cajas_vinculadas || []).map((c: any) => c.token_caja)
          );

          this.listaCajasRegistradas = response.caja.filter(
            (cja: any) => !cjaYaVinculados.has(cja.token_caja)
          );
          this.cd.detectChanges();
        } else {
          this.listaCajasRegistradas = [];
        }
      },
      error: (err) => {
        console.error('Error al obtener la información solicitada:', err);
        this.listaCajasRegistradas = [];
      }
    });
  }

  estaCajaVinculada(cja:any):boolean {
    return this.pVentaModel.cajas_vinculadas.some((item: any) => item.token_caja === cja.token_caja);
  }

  onToggleCaja(cja: any, event: Event): void {
    const checked = (event.target as HTMLInputElement).checked;
    if (checked) {
      if (!this.estaCajaVinculada(cja)) {
        this.pVentaModel.cajas_vinculadas.push(cja);
        this.cd.detectChanges();
      }
    } else {
      this.pVentaModel.cajas_vinculadas = this.pVentaModel.cajas_vinculadas.filter(
        (item: any) => item.token_caja !== cja.token_caja
      );
      this.cd.detectChanges();
    }
    //console.log('Cajas vinculadas:', this.pVentaModel.cajas_vinculadas);
  }

  decideVinculaBankAccounts(event: any) {
    //this.pVentaModel.vincular_cuentas_banc = event.checked ? true : false;
    const checked = !!event.checked;
    this.pVentaModel.vincular_cuentas_banc = checked;
    checked ? $("#seccion_lista_cuentas_bancarias").removeClass("noneView") : $("#seccion_lista_cuentas_bancarias").addClass("noneView");
    if (checked) {
      this.verCuentasBancariaTRUE('hoy');
    } else {
      this.pVentaModel.cuentas_banc_vinculadas = [];
    }
  }

  getRespuestaRegistroCBank(){
    this.relInterna.mensajeInsertCUENTA$.subscribe(
      (mensaje:any) => {
        if (mensaje == "registro aprobado" && this.pVentaModel.vincular_cuentas_banc) {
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

    this.cuentaBan.catCuentasBancariasMain(filtro,periodo_inicio,periodo_fin).pipe(takeUntil(this.destruir$)).subscribe({
      next: (response) => {
        if (response.status === 'success') {
          const pvtaActual = this.puntoVentaDetalle[0];
          const cBankYaVinculados = new Set(
            (pvtaActual?.cuentas_banc_vinculadas || []).map((cb: any) => cb.token_cuenta)
          );

          this.arrayCuentBanc = response.cuentas.filter(
            (cta: any) => !cBankYaVinculados.has(cta.token_cuenta)
          );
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
        console.error('Error al obtener la información solicitada:', err);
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
    return this.pVentaModel.cuentas_banc_vinculadas.some((item: any) => item.token_cuenta === ctaBank.token_cuenta);
  }

  onToggleCuentaBank(ctaBank: any, event: Event): void {
    const checked = (event.target as HTMLInputElement).checked;
    if (checked) {
      if (!this.estaCuentaBankVinculada(ctaBank)) {
        this.pVentaModel.cuentas_banc_vinculadas.push(ctaBank);
        this.cd.detectChanges();
      }
    } else {
      this.pVentaModel.cuentas_banc_vinculadas = this.pVentaModel.cuentas_banc_vinculadas.filter(
        (item: any) => item.token_cuenta !== ctaBank.token_cuenta
      );
      this.cd.detectChanges();
    }
    //console.log('Cuentas vinculadas:', this.pVentaModel.cuentas_banc_vinculadas);
  }

  decideVinculaMonedElectr(event: any) {
    const checked = !!event.checked;
    this.pVentaModel.vincular_monederos_electr = checked;
    checked ? $("#seccion_lista_monederos").removeClass("noneView") : $("#seccion_lista_monederos").addClass("noneView");
    if (checked) {
      this.verMonederosElect('hoy');
    } else {
      this.pVentaModel.monederos_electr_vinculados = [];
    }
  }

  listaMonederosElect() {
    this.verMonederosElect(this.indicadorMonederoElectro);
  }

  getRespuestaRegistroMoned(){
    this.relInterna.mensajeInsertMONEDERO$.subscribe(
      (mensaje:any) => {
        if (mensaje == "registro aprobado" && this.pVentaModel.vincular_monederos_electr) {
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

    this.monedero.catalogoMonederosElect(filtro,periodo_inicio,periodo_fin).pipe(takeUntil(this.destruir$)).subscribe({
      next: (response) => {
        if (response.status === 'success') {
          const pvtaActual = this.puntoVentaDetalle[0];
          const monedYaVinculados = new Set(
            (pvtaActual?.monederos_electr_vinculados || []).map((cm: any) => cm.token_cuentaMon)
          );

          this.listMonederoElectro = response.monedero.filter(
            (cta: any) => !monedYaVinculados.has(cta.token_cuentaMon)
          );
          this.cd.detectChanges();
        } else {
          this.listMonederoElectro = [];
        }
      },
      error: (err) => {
        console.error('Error al obtener la información solicitada:', err);
        this.listMonederoElectro = [];
      }
    });
  }

  estaMonedElectVinculado(monElect:any):boolean {
    return this.pVentaModel.monederos_electr_vinculados.some((item: any) => item.token_cuentaMon === monElect.token_cuentaMon);
  }

  onToggleMonedElect(monElect: any, event: Event): void {
    const checked = (event.target as HTMLInputElement).checked;
    if (checked) {
      if (!this.estaMonedElectVinculado(monElect)) {
        this.pVentaModel.monederos_electr_vinculados.push(monElect);
        this.cd.detectChanges();
      }
    } else {
      this.pVentaModel.monederos_electr_vinculados = this.pVentaModel.monederos_electr_vinculados.filter(
        (item: any) => item.token_cuentaMon !== monElect.token_cuentaMon
      );
      this.cd.detectChanges();
    }
    //console.log('Monederos vinculados:', this.pVentaModel.monederos_electr_vinculados);
  }

  decideVinculaDevices(event: any) {
    const checked = !!event.checked;
    this.pVentaModel.vincular_dispositivos = checked;
    checked ? $("#seccion_lista_dispositivos").removeClass("noneView") : $("#seccion_lista_dispositivos").addClass("noneView");
    if (checked) {
      this.verDispositivosTRUE('hoy');
    } else {
      this.pVentaModel.dispositivos_vinculados = [];
    }
  }

  getRespuestaRegistroDevices(){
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
          const pvtaActual = this.puntoVentaDetalle[0];
          const devicesYaVinculados = new Set(
            (pvtaActual?.dispositivos_vinculados || []).map((dv: any) => dv.token_dispositivos)
          );

          this.listaDispositivosRegistrados = response.dispositivo.filter(
            (cta: any) => !devicesYaVinculados.has(cta.token_dispositivos)
          );
          this.cd.detectChanges();
        } else {
          this.listaDispositivosRegistrados = [];
        }
      },
      error: (err) => {
        console.error('Error al obtener la información solicitada:', err);
        this.listaDispositivosRegistrados = [];
      }
    }); 
  }

  estaDispositivoVinculado(disp:any):boolean {
    return this.pVentaModel.dispositivos_vinculados.some((item: any) => item.token_dispositivos === disp.token_dispositivos);
  }

  onToggleDispositivo(disp: any, event: Event): void {
    const checked = (event.target as HTMLInputElement).checked;
    if (checked) {
      if (!this.estaDispositivoVinculado(disp)) {
        this.pVentaModel.dispositivos_vinculados.push(disp);
        this.cd.detectChanges();
      }
    } else {
      this.pVentaModel.dispositivos_vinculados = this.pVentaModel.dispositivos_vinculados.filter(
        (item: any) => item.token_dispositivos !== disp.token_dispositivos
      );
      this.cd.detectChanges();
    }
    //console.log('Dispositivos vinculados:', this.pVentaModel.dispositivos_vinculados);
  }

  keyupPuntoVentaObservaciones(event:any){
    const validacion = event.value != "" && this.validator.filtroAlfaNumerico(event.value) && event.value.length >= 4;
    this.pVentaModel.observaciones = validacion ? event.value : "";
    validacion ? this.validator.correctoInputRow(event) : this.validator.errorInputRow(event);
  }

  validateToUpdate(puntoVenta:any):Boolean{
    const original = puntoVenta; 
    if (!original) return false;

    const alias = this.pVentaModel.alias ?? "";
    const establecimiento = this.pVentaModel.establecimiento ?? "";
    const responsable = this.pVentaModel.responsable ?? "";
    const observaciones = this.pVentaModel.observaciones ?? "";
    
    const okAlias = alias !== "" && this.validator.filtroAlfaNumerico(alias);
    const okEstablecimiento = establecimiento !== "";
    const okResponsable = responsable !== "";
    const okObservaciones = observaciones != "" && this.validator.filtroAlfaNumerico(observaciones) && observaciones.length >= 4;

    if (!okAlias || !okEstablecimiento || !okResponsable || !okObservaciones) {
      return false;
    }

    const cajasNuevas = this.pVentaModel.cajas_vinculadas;
    const cuentasNuevas = this.pVentaModel.cuentas_banc_vinculadas;
    const monederosNuevos = this.pVentaModel.monederos_electr_vinculados;
    const dispositivosNuevos = this.pVentaModel.dispositivos_vinculados;

    const cajasExistentes = original.cajas_vinculadas || [];
    const cuentasExistentes = original.cuentas_banc_vinculadas || [];
    const monederosExistentes = original.monederos_electr_vinculados || [];
    const dispositivosExistentes = original.dispositivos_vinculados || [];

    const cajasDelete = puntoVenta.cajas_vinculadas.filter((cja:any) => cja.eliminar_caja);
    const cuentasDelete = puntoVenta.cuentas_banc_vinculadas.filter((cta:any) => cta.eliminar_cuenta);
    const moneEleDelete = puntoVenta.monederos_electr_vinculados.filter((mnd:any) => mnd.eliminar_monedero);
    const devicesDelete = puntoVenta.dispositivos_vinculados.filter((dvc:any) => dvc.eliminar_dispositivo);

    const totalCajasActivas = cajasExistentes.filter((cja:any) => !cja.eliminar_caja).length + cajasNuevas.length;
    const totalCuentasActivas = cuentasExistentes.filter((cta:any) => !cta.eliminar_cuenta).length + cuentasNuevas.length;
    const totalMonederosActivos = monederosExistentes.filter((mnd:any) => !mnd.eliminar_monedero).length + monederosNuevos.length;
    const totalDispositivosActivos = dispositivosExistentes.filter((dvc:any) => !dvc.eliminar_dispositivo).length + dispositivosNuevos.length;

    if (this.pVentaModel.vincular_fondo_caja && totalCajasActivas === 0) {
      return false;
    }

    if (this.pVentaModel.vincular_cuentas_banc && totalCuentasActivas === 0) {
      return false;
    }

    if (this.pVentaModel.vincular_monederos_electr && totalMonederosActivos === 0) {
      return false;
    }

    if (this.pVentaModel.vincular_dispositivos && totalDispositivosActivos === 0) {
      return false;
    }

    const okCajasDelete = cajasDelete.length > 0;
    const okCuentasDelete = cuentasDelete.length > 0;
    const okMoneEleDelete = moneEleDelete.length > 0;
    const okDevicesDelete = devicesDelete.length > 0;

    const huboCambios = 
      alias !== (original.pv_alias ?? "") ||
      establecimiento !== (original.pv_direccion_token ?? "") ||
      responsable !== (original.pv_responsable_token ?? "") ||
      observaciones !== (original.pv_observaciones ?? "") ||
      
      this.pVentaModel.vincular_fondo_caja !== !!original.vinculado_con_fondo_caja ||
      this.pVentaModel.vincular_cuentas_banc !== !!original.vinculado_con_cuentas_banc ||
      this.pVentaModel.vincular_monederos_electr !== !!original.vinculado_con_monederos_electr ||
      this.pVentaModel.vincular_dispositivos !== !!original.vinculado_con_dispositivos ||

      this.pVentaModel.cajas_vinculadas.length > 0 || okCajasDelete ||
      this.pVentaModel.cuentas_banc_vinculadas.length > 0 || okCuentasDelete ||
      this.pVentaModel.monederos_electr_vinculados.length > 0 || okMoneEleDelete ||
      this.pVentaModel.dispositivos_vinculados.length > 0 || okDevicesDelete;
  
    // Solo devuelve true si pasó las validaciones Y hubo al menos un cambio
    return huboCambios;
  }

  updatePuntoVenta(puntoVenta:any){
    Swal.fire({
      title: this.translate.instant("swal_attenc"),
      text: this.translate.instant("swal_update"),
      icon: 'warning',
      confirmButtonColor: '#388E3C',
      confirmButtonText: this.translate.instant("swal_yes_update"),
      showCancelButton: true,
      cancelButtonColor: '#D32F2F',
      cancelButtonText: this.translate.instant("swal_cancel"),
    }).then((result) => {
      if (result.isConfirmed) {
        const cajasEliminar = puntoVenta.cajas_vinculadas.filter((cja:any) => cja.eliminar_caja);
        const cajasNuevas = this.pVentaModel.cajas_vinculadas;

        const cuentasBankEliminar = puntoVenta.cuentas_banc_vinculadas.filter((cta:any) => cta.eliminar_cuenta);
        const cuentasBankNuevas = this.pVentaModel.cuentas_banc_vinculadas;

        const moneEleEliminar = puntoVenta.monederos_electr_vinculados.filter((mnd:any) => mnd.eliminar_monedero);
        const monederosNuevos = this.pVentaModel.monederos_electr_vinculados;
        const dispositivosEliminar = puntoVenta.dispositivos_vinculados.filter((dvc:any) => dvc.eliminar_dispositivo);
        const dispositivosNuevos = this.pVentaModel.dispositivos_vinculados;
        
        this.pvserv.actualizarPuntoVenta(
          puntoVenta.token_puntodeventa,
          this.pVentaModel.alias, 
          this.pVentaModel.establecimiento,
          this.pVentaModel.responsable,

          this.pVentaModel.vincular_fondo_caja,
          cajasEliminar,
          cajasNuevas,
        
          this.pVentaModel.vincular_cuentas_banc,
          cuentasBankEliminar,
          cuentasBankNuevas,
        
          this.pVentaModel.vincular_monederos_electr,
          moneEleEliminar,
          monederosNuevos,
        
          this.pVentaModel.vincular_dispositivos,
          dispositivosEliminar,
          dispositivosNuevos,

          this.pVentaModel.observaciones).subscribe(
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
              
              this.pVentaModel = new puntoDeVentaModelo(
                ""/*alias*/,""/*establecimiento*/,""/*responsable*/,
                false,/*vinculado_con_fondo_caja*/
                [],/*cajas_vinculadas*/
              
                false,/*vinculado_con_cuentas_banc*/
                [],/*cuentas_banc_vinculadas*/
                
                false,/*vinculado_con_monederos_electr*/
                [],/*monederos_electr_vinculados*/
              
                false,/*vinculado_con_dispositivos*/
                [],/*dispositivos_vinculados*/
                ""
              );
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
