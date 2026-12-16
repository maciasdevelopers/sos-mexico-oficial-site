import { CommonModule } from '@angular/common';
import { NgModule,LOCALE_ID,CUSTOM_ELEMENTS_SCHEMA } from '@angular/core';
//import { BrowserModule } from '@angular/platform-browser';
import { routing, appRoutingProviders } from './finanzas.routing';
import { AuthGuardService } from '../../../servicios/shared/security/auth-guard.service';
import { DisAuthGuardService } from '../../../servicios/shared/security/disauth-guard.service';
//import { NgxSearchFilterModule } from 'ngx-search-filter';
import { RouterModule } from '@angular/router';

import { HttpClientModule, HttpClient, HTTP_INTERCEPTORS } from '@angular/common/http';
import { JwtInterceptorInterceptor } from '../../../interceptores/jwt-interceptor.interceptor';
import { LoadInterceptorInterceptor } from '../../../interceptores/load-interceptor.interceptor';
import { TranslateModule, TranslateLoader } from '@ngx-translate/core';
import { TranslateHttpLoader } from '@ngx-translate/http-loader';

//import { SocketIoModule, SocketIoConfig } from 'ngx-socket-io';
//import { ServLandCSSService } from './serv-land-css.service';
import { LenguajesService } from '../../../servicios/shared/catalogos/lenguajes.service';
import { DashboardModule } from '../dashboard.module';

import { PuntoVentaRegistroComponent } from './catalogos/punto_de_venta/punto_de_venta_registro/punto_de_venta_registro.component';
import { PuntoVentaListaComponent } from './catalogos/punto_de_venta/punto_de_venta_lista/punto_de_venta_lista.component';

import { ListaCuentasTesoreriaComponent } from './catalogos/cuentas_bancarias/cuentas_bank_lista/cuentas_bank_lista.component';
import { AltaCuentasTesoreriaComponent } from './catalogos/cuentas_bancarias/cuentas_bank_registro/cuentas_bank_registro.component';
import { ListaCajasTesoreriaComponent } from './catalogos/cajas/lista/tes_listacajas.component';
import { AltaCajasTesoreriaComponent } from './catalogos/cajas/alta/tes_altacajas.component';
import { ListaMonederoTesoreriaComponent } from './catalogos/monederos/lista/tes_listamon.component';
import { AltaMonederoTesoreriaComponent } from './catalogos/monederos/alta/tes_altamon.component';
import { ListaDevicesTesoreriaComponent } from './catalogos/dispositivos/lista/tes_listadevices.component';
import { AltaDevicesTesoreriaComponent } from './catalogos/dispositivos/alta/tes_altadevices.component';

import { ControlMovBancComponent } from './registro_de_movimientos_financieros/control-mov-banc/control-mov-banc.component';
import { ControlMovEfectComponent } from './registro_de_movimientos_financieros/control-mov-efect/control-mov-efect.component';
//ordenes de cobro
import { ListaOrdenesCobroComponent } from './ordenes-cobro/lista-ordenes-cobro.component';
//ordenes de pago
import { ListaOrdenesPagoComponent } from './ordenes-pago/lista-ordenes-pago.component';
//import { OrdenPagoProvDetTesComponent } from "./ordenes-pago/detalle-orden-pago-prov/orden-pago-prov-tes-det.component";
//import { OrdenPagoClientDetTesComponent } from "./ordenes-pago/detalle-orden-pago-cliente/orden-pago-client-tes-det.component";
//import { OrdenPagoJustDetTesComponent } from "./ordenes-pago/detalle-orden-pago-just/orden-pago-just-tes-det.component";
//import { OrdenPagoReemDetTesComponent } from "./ordenes-pago/detalle-orden-pago-reem/orden-pago-reem-tes-det.component";

import { InfoBancariaComponent } from './registro_de_movimientos_financieros/info-bancaria/info-bancaria.component';

import { style } from '@angular/animations';
import { NgxCaptureModule } from 'ngx-capture';
import { NgbCollapseModule, NgbModule, NgbPaginationModule } from '@ng-bootstrap/ng-bootstrap';//import { NgxPaginationModule } from 'ngx-pagination';
import { MatListModule } from '@angular/material/list';
import { MatPaginatorModule } from '@angular/material/paginator';
import { PaginatorModule } from 'primeng/paginator';
import { NgxFileDropModule } from 'ngx-file-drop';
//import { TooltipModule } from 'ng2-tooltip-directive-ng13fix';
import { FormsModule, ReactiveFormsModule } from '@angular/forms';

import { registerLocaleData } from '@angular/common';
import localeMX from '@angular/common/locales/es-MX';
import { cajaAngularModelo } from '../../../modelos/cajaAngularModelo';
import { TreeModule } from '@ali-hm/angular-tree-component';
import { IndicadoresEconomicosComponent } from './catalogos/indicadores-economicos/indicadores-economicos.component';
import { NavegadorPrincipalModule } from '../NavegadorModule/NavegadorPrincipal.module';
import { FooterModule } from '../footerModule/footer.module';
import { BienvenidoModule } from '../bienvenidoModule/bienvenido.module';
import { LoaderModule } from '../loaderModule/loader.module';
//const configSocket:SocketIoConfig = {url:'',options:{}};
import { TabsModule } from 'primeng/tabs';
import { TableModule } from 'primeng/table';
import { InputTextModule } from 'primeng/inputtext';
import { AccordionModule } from 'primeng/accordion';
import { PanelModule } from 'primeng/panel';
import { MovimientosCuentasPropiasComponent } from './registro_de_movimientos_financieros/movimientos-cuentas-propias/movimientos-cuentas-propias.component';
import { EstadoMovimientosFinancierosComponent } from './reportes/estado-movim-financieros/estado-movimientos-financieros.component';
import { SelectModule } from 'primeng/select';
import { DividerModule } from 'primeng/divider';
import { MultiSelectModule } from 'primeng/multiselect';
import { ChartModule } from 'primeng/chart';
import { AcreedoresListaComponent } from './catalogos/acreedores/acreedores-lista/acreedores-lista.component';
import { AcreedoresRegistroComponent } from './catalogos/acreedores/acreedores-registro/acreedores-registro.component';
import { DeudoresListaComponent } from './catalogos/deudores/deudores-lista/deudores-lista.component';
import { DeudoresRegistroComponent } from './catalogos/deudores/deudores-registro/deudores-registro.component';
import { ListboxModule } from 'primeng/listbox';
import { DialogModule } from 'primeng/dialog';
import { OpAnticiposListGralComponent } from './ordenes-pago/op-anticipos/op_anticipos_list_gral/op_anticipos_list_gral.component';
import { DatePickerModule } from 'primeng/datepicker';
import { IconFieldModule } from 'primeng/iconfield';
import { InputIconModule } from 'primeng/inputicon';
import { OpLiberadas } from './ordenes-pago/op-liberadas/op-liberadas';
import { FederacionEstadosMunicipios } from './catalogos/federacion-estados-municipios/federacion-estados-municipios';
import { OpCatalogoGeneral } from './ordenes-pago/op-catalogo-general/op-catalogo-general';
import { OpCatalogoPendientes } from './ordenes-pago/op-catalogo-pendientes/op-catalogo-pendientes';
import { OpCatalogoConcluidas } from './ordenes-pago/op-catalogo-concluidas/op-catalogo-concluidas';
import { OpPagosCatalogoGeneral } from './ordenes-pago/op-pagos-catalogo-general/op-pagos-catalogo-general';
import { OpPagosCargaCFDI } from './ordenes-pago/op-pagos-carga-cfdi/op-pagos-carga-cfdi';
import { FinanzasSolicitudesDeCancelacion } from './finanzas-solicitudes-cancelacion/cancelacion_lista_solicitudes/cancelacion_lista_solicitudes';
import { OpGraficaGeneral } from './ordenes-pago/op-grafica-general/op-grafica-general';
//import { OpDetalleFacturaInformative } from './ordenes-pago/op-detalle-factura-informative/op-detalle-factura-informative';
import { OpDetalleFactAnticipo } from './ordenes-pago/op-detalle-factura-informative/op-info-fact-anticipo/op-info-fact-anticipo';
import { OpDetalleFactCompra } from './ordenes-pago/op-detalle-factura-informative/op-info-fact-compra/op-info-fact-compra';
import { OpDetalleFactImpFed } from './ordenes-pago/op-detalle-factura-informative/op-info-fact-impfed/op-info-fact-impfed';
import { OpDetalleFactIMSS } from './ordenes-pago/op-detalle-factura-informative/op-info-fact-imss/op-info-fact-imss';
import { OpDetalleFactISN } from './ordenes-pago/op-detalle-factura-informative/op-info-fact-isn/op-info-fact-isn';
import { OpDetalleFactNomiEF } from './ordenes-pago/op-detalle-factura-informative/op-info-fact-nomina-efect/op-info-fact-nomina-efect';
import { OpDetalleFactNomiESP } from './ordenes-pago/op-detalle-factura-informative/op-info-fact-nomina-esp/op-info-fact-nomina-esp';
import { OpDetalleFactReembolso } from './ordenes-pago/op-detalle-factura-informative/op-info-fact-reem/op-info-fact-reem';
import { OpDetalleFactVenta } from './ordenes-pago/op-detalle-factura-informative/op-info-fact-venta/op-info-fact-venta';

import { EstadoMovimientosFinancierosCajasComponent } from './reportes/estado-movim-financieros/est-movim-financ-cajas/est-movim-financ-cajas-component';
import { EstadoMovimientosFinancierosCuentasBankComponent } from './reportes/estado-movim-financieros/est-movim-financ-cuenta-bank/est-movim-financ-cuenta-bank-component';
import { EstadoMovimientosFinancierosMonedElectComponent } from './reportes/estado-movim-financieros/est-movim-financ-moned-elect/est-movim-financ-moned-elect-component';
import { EstadoMovimientosFinancierosClienteComponent } from './reportes/estado-movim-financieros/est-movim-financ-cliente/est-movim-financ-cliente-component';
import { EstadoMovimientosFinancierosDeudorComponent } from './reportes/estado-movim-financieros/est-movim-financ-deudor/est-movim-financ-deudor-component';
import { EstadoMovimientosFinancierosProveedorComponent } from './reportes/estado-movim-financieros/est-movim-financ-proveedor/est-movim-financ-proveedor-component';
import { EstadoMovimientosFinancierosAcreeComponent } from './reportes/estado-movim-financieros/est-movim-financ-acree/est-movim-financ-acree-component';
import { DispersionNominasComponent } from './dispersion-nominas/dispersion-nominas';
import { DispersionNominasGeneral } from './dispersion-nominas/dispersion-nominas-general/dispersion-nominas-general';
import { DispersionNominasPendientes } from './dispersion-nominas/dispersion-nominas-pendientes/dispersion-nominas-pendientes';
import { DispersionNominasLiberadas } from './dispersion-nominas/dispersion-nominas-liberadas/dispersion-nominas-liberadas';
import { DispersionNominasConcluidas } from './dispersion-nominas/dispersion-nominas-concluidas/dispersion-nominas-concluidas';
import { DispersionNominasPagos } from './dispersion-nominas/dispersion-nominas-pagos/dispersion-nominas-pagos';
import { DispersionNominasTrabajadores } from './dispersion-nominas/dispersion-nominas-trabajadores/dispersion-nominas-trabajadores';
import { PagoNominaEfectivoComponent } from './procesos_pagar/pago-nomina-efectivo-component/pago-nomina-efectivo-component';
import { PagoNominaEspecieComponent } from './procesos_pagar/pago-nomina-especie-component/pago-nomina-especie-component';
import { PagoOrdenGeneralComponent } from './procesos_pagar/pago-orden-general-component/pago-orden-general-component';
import { MultiPagoOrdenComponent } from './procesos_pagar/multipago-orden-component/multipago-orden-component';
import { SoliCancelacionPago } from './finanzas-solicitudes-cancelacion/soli-cancelacion-pago/soli-cancelacion-pago';
import { SoliCancelacionOrdenDePago } from './finanzas-solicitudes-cancelacion/soli-cancelacion-orden-de-pago/soli-cancelacion-orden-de-pago';
import { SoliCancelacionReembolsos } from './finanzas-solicitudes-cancelacion/soli-cancelacion-reembolsos/soli-cancelacion-reembolsos';
import { SoliCancelacionMovCpropias } from './finanzas-solicitudes-cancelacion/soli-cancelacion-mov-cpropias/soli-cancelacion-mov-cpropias';
import { SoliCancelacionGralNomina } from './finanzas-solicitudes-cancelacion/soli-cancelacion-gral-nomina/soli-cancelacion-gral-nomina';
import { SoliCancelacionNominaEfectivo } from './finanzas-solicitudes-cancelacion/soli-cancelacion-nomina-efectivo/soli-cancelacion-nomina-efectivo';
import { SoliCancelacionNominaEspecie } from './finanzas-solicitudes-cancelacion/soli-cancelacion-nomina-especie/soli-cancelacion-nomina-especie';
import { SoliCancelacionAnticipos } from './finanzas-solicitudes-cancelacion/soli-cancelacion-anticipos/soli-cancelacion-anticipos';
import { TooltipModule } from 'primeng/tooltip';
import { CuentasBankInfo } from './catalogos/cuentas_bancarias/cuentas-bank-info/cuentas-bank-info';
import { PuntoDeVentaInfo } from './catalogos/punto_de_venta/punto-de-venta-info/punto-de-venta-info';
import { CardModule } from 'primeng/card';
import { OcCatalogoGeneral } from './ordenes-cobro/oc-catalogo-general/oc-catalogo-general';
import { OcCatalogoPendientes } from './ordenes-cobro/oc-catalogo-pendientes/oc-catalogo-pendientes';
import { OcEmitidas } from './ordenes-cobro/oc-emitidas/oc-emitidas';
import { OcCatalogoVencidas } from './ordenes-cobro/oc-catalogo-vencidas/oc-catalogo-vencidas';
import { OcCatalogoConcluidas } from './ordenes-cobro/oc-catalogo-concluidas/oc-catalogo-concluidas';
import { OcCobrosCatalogoGeneral } from './ordenes-cobro/oc-cobros-catalogo-general/oc-cobros-catalogo-general';
import { OcCobrosCargaCfdi } from './ordenes-cobro/oc-cobros-carga-cfdi/oc-cobros-carga-cfdi';
import { OcClientes } from './ordenes-cobro/oc-clientes/oc-clientes';
import { OcAnticipos } from './ordenes-cobro/oc-anticipos/oc-anticipos';
import { OcGraficaGeneral } from './ordenes-cobro/oc-grafica-general/oc-grafica-general';
import { OcInfoFactVenta } from './ordenes-cobro/oc-detalle-factura-informative/oc-info-fact-venta/oc-info-fact-venta';
import { OpAcreeList } from './ordenes-pago/op-acreedores/op-acree-list/op-acree-list';
import { OpAcreeDesgDeuda } from './ordenes-pago/op-acreedores/op-acree-desg-deuda/op-acree-desg-deuda';
import { OpAcreeRegMovim } from './ordenes-pago/op-acreedores/op-acree-reg-movim/op-acree-reg-movim';
import { OpDeudorList } from './ordenes-pago/op-deudores/op-deudor-list/op-deudor-list';
import { OpDeudorDeuda } from './ordenes-pago/op-deudores/op-deudor-deuda/op-deudor-deuda';
import { OpDeudorRegmovim } from './ordenes-pago/op-deudores/op-deudor-regmovim/op-deudor-regmovim';
import { SoliCancelacionMovAcree } from './finanzas-solicitudes-cancelacion/soli-cancelacion-mov-acree/soli-cancelacion-mov-acree';
import { SoliCancelacionMovDeu } from './finanzas-solicitudes-cancelacion/soli-cancelacion-mov-deu/soli-cancelacion-mov-deu';
import { OpAnticiposListAutorizar } from './ordenes-pago/op-anticipos/op-anticipos-list-autorizar/op-anticipos-list-autorizar';
import { OpAnticiposInfo } from './ordenes-pago/op-anticipos/op-anticipos-info/op-anticipos-info';

registerLocaleData(localeMX);
export function HttpLoaderFactory(http: HttpClient) {
  return new TranslateHttpLoader();
}

@NgModule({
  declarations: [
    PuntoVentaRegistroComponent,
    PuntoVentaListaComponent,
    ListaCuentasTesoreriaComponent,
    AltaCuentasTesoreriaComponent,
    ListaCajasTesoreriaComponent,
    AltaCajasTesoreriaComponent,
    ListaMonederoTesoreriaComponent,
    AltaMonederoTesoreriaComponent,
    ListaDevicesTesoreriaComponent,
    AltaDevicesTesoreriaComponent,

    ControlMovBancComponent,
    ControlMovEfectComponent,
    //ordenes de cobros
    ListaOrdenesCobroComponent,
    //ordenes de pagos
    ListaOrdenesPagoComponent,

    //OrdenPagoProvDetTesComponent,
    //OrdenPagoClientDetTesComponent,
		//OrdenPagoJustDetTesComponent,
		//OrdenPagoReemDetTesComponent,

    InfoBancariaComponent,
    IndicadoresEconomicosComponent,
    MovimientosCuentasPropiasComponent,
    EstadoMovimientosFinancierosComponent,
    AcreedoresListaComponent,
    AcreedoresRegistroComponent,
    DeudoresListaComponent,
    DeudoresRegistroComponent,
    OpAnticiposListGralComponent,
    OpLiberadas,
    DispersionNominasComponent,
    FederacionEstadosMunicipios,
    OpCatalogoGeneral,
    OpCatalogoPendientes,
    OpCatalogoConcluidas,
    OpPagosCatalogoGeneral,
    OpPagosCargaCFDI,
    FinanzasSolicitudesDeCancelacion,
    OpGraficaGeneral,
    //OpDetalleFacturaInformative,
    OpDetalleFactAnticipo,
    OpDetalleFactCompra,
    OpDetalleFactImpFed,
    OpDetalleFactIMSS,
    OpDetalleFactISN,
    OpDetalleFactNomiEF,
    OpDetalleFactNomiESP,
    OpDetalleFactReembolso,
    OpDetalleFactVenta,

    EstadoMovimientosFinancierosCajasComponent,
    EstadoMovimientosFinancierosCuentasBankComponent,
    EstadoMovimientosFinancierosMonedElectComponent,
    EstadoMovimientosFinancierosClienteComponent,
    EstadoMovimientosFinancierosDeudorComponent,
    EstadoMovimientosFinancierosProveedorComponent,
    EstadoMovimientosFinancierosAcreeComponent,
    DispersionNominasGeneral,
    DispersionNominasPendientes,
    DispersionNominasLiberadas,
    DispersionNominasConcluidas,
    DispersionNominasPagos,
    DispersionNominasTrabajadores,
    PagoNominaEfectivoComponent,
    PagoNominaEspecieComponent,
    PagoOrdenGeneralComponent,
    MultiPagoOrdenComponent,
    SoliCancelacionPago,
    SoliCancelacionOrdenDePago,
    SoliCancelacionReembolsos,
    SoliCancelacionMovCpropias,
    SoliCancelacionGralNomina,
    SoliCancelacionNominaEfectivo,
    SoliCancelacionNominaEspecie,
    SoliCancelacionAnticipos,
    CuentasBankInfo,
    PuntoDeVentaInfo,
    OcCatalogoGeneral,
    OcCatalogoPendientes,
    OcEmitidas,
    OcCatalogoVencidas,
    OcCatalogoConcluidas,
    OcCobrosCatalogoGeneral,
    OcCobrosCargaCfdi,
    OcClientes,
    OcAnticipos,
    OcGraficaGeneral,
    OcInfoFactVenta,
    OpAcreeList,
    OpAcreeDesgDeuda,
    OpAcreeRegMovim,
    OpDeudorList,
    OpDeudorDeuda,
    OpDeudorRegmovim,
    SoliCancelacionMovAcree,
    SoliCancelacionMovDeu,
    OpAnticiposListAutorizar,
    OpAnticiposInfo,
  ],
  imports: [
    //BrowserModule,
    CommonModule,
    routing,
    HttpClientModule,
    FormsModule,
    NgbCollapseModule, 
    NgbModule, 
    NgbPaginationModule,
    MatListModule,
    MatPaginatorModule,
    PaginatorModule,
    NgxCaptureModule,
    TooltipModule,
    //NgxSearchFilterModule,
    BienvenidoModule,
    LoaderModule, 
    DashboardModule,
    NavegadorPrincipalModule,
    FooterModule,
    TreeModule,
    TabsModule,
    TableModule,
    InputTextModule,
    AccordionModule,
    PanelModule,
    SelectModule,
    MultiSelectModule,
    DividerModule,
    ListboxModule,
    DatePickerModule,
    //RouterModule.forChild(routing),
    NgxFileDropModule,
    ReactiveFormsModule,
    DialogModule,
    ChartModule,
    IconFieldModule,
    InputIconModule,
    CardModule,
    TranslateModule.forRoot({
      loader: {
        provide: TranslateLoader,
        useFactory: HttpLoaderFactory,
        deps: [ HttpClient ]
      }
    })
    //SocketIoModule.forRoot(configSocket)
  ],
  exports:[
    FormsModule,
  ],
  providers: [
    appRoutingProviders,
    AuthGuardService,
    DisAuthGuardService,
    { provide: HTTP_INTERCEPTORS, useClass: JwtInterceptorInterceptor, multi: true },
    { provide: HTTP_INTERCEPTORS, useClass: LoadInterceptorInterceptor, multi: true },

    /*{
      provide:LOCALE_ID,
      deps:[LenguajesService],
      useFactory:(lenguajesService:any) => lenguajesService.getLenguaje()
    },*/
  ],
  schemas: [ CUSTOM_ELEMENTS_SCHEMA ]
})
export class FinanzasModule { }
//export function HttpLoaderFactory(http: HttpClient) {
//return new TranslateHttpLoader(http);
//}
