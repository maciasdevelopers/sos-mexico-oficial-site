import { CommonModule, NgOptimizedImage } from '@angular/common';
import { NgModule,LOCALE_ID } from '@angular/core';
//import { BrowserModule } from '@angular/platform-browser';
import { routing, appRoutingProviders } from './contabilidad.routing';
import { AuthGuardService } from '../../../servicios/shared/security/auth-guard.service';
import { DisAuthGuardService } from '../../../servicios/shared/security/disauth-guard.service';
//import { NgxSearchFilterModule } from 'ngx-search-filter';
import { NgxFileDropModule } from 'ngx-file-drop';

import { HttpClientModule, HttpClient, HTTP_INTERCEPTORS } from '@angular/common/http';
import { JwtInterceptorInterceptor } from '../../../interceptores/jwt-interceptor.interceptor';
import { LoadInterceptorInterceptor } from '../../../interceptores/load-interceptor.interceptor';
import { TranslateModule, TranslateLoader } from '@ngx-translate/core';
import { TranslateHttpLoader } from '@ngx-translate/http-loader';

//import { SocketIoModule, SocketIoConfig } from 'ngx-socket-io';
//import { ServLandCSSService } from './serv-land-css.service';
import { DashboardModule } from '../dashboard.module';

//catalogos
  //impuestos
    import { CatalogoGeneralImpuestosComponent } from './catalogos/impuestos/cat_impuestos_main/catalogo_general_impuestos.component';
  //cuentas contables
    import { CuentasContablesListaComponent } from './catalogos/cuentas_contables/cuentas_contables_lista/cuentas_contables_lista.component';
    import { CuentasContablesRegistroComponent } from './catalogos/cuentas_contables/cuentas_contables_registro/cuentas_contables_registro.component';

  //Aportaciones
    import { CalculoAportacionesSegSocialComponent } from './catalogos/calculo_aport_seg_social/calculo_aport_seg_social.component';

  //DerMejoras
    import { CalculoDeDerechosComponent } from './catalogos/calculo_de_derechos/calculo_de_derechos.component';
    import { CalculoDeOtrasContribucionesComponent } from './catalogos/calculo_de_otras_contribuciones/calculo_de_otras_contribuciones.component';

  //DerMejoras
    import { ContabilidadPoliticasHomeComponent } from './politicas/politicas_home/politicas_home.component';
    import { ContabPoliticComiComponent } from './politicas/politicas_comisiones/politicas_comisiones.component';
    import { ContabPoliticReemComponent } from './politicas/politicas_reembolsos/politicas_reembolsos.component';
    import { ContabPoliticProvComponent } from './politicas/politicas_proveedores/politicas_proveedores.component';

import { style } from '@angular/animations';
import { NgxCaptureModule } from 'ngx-capture';
import { NgbCollapseModule, NgbModule, NgbPaginationModule } from '@ng-bootstrap/ng-bootstrap';//import { NgxPaginationModule } from 'ngx-pagination';
import { MatListModule } from '@angular/material/list';
import { MatPaginatorModule } from '@angular/material/paginator';
import { PaginatorModule } from 'primeng/paginator';
import { FormsModule, ReactiveFormsModule } from '@angular/forms';
//import { TooltipModule } from 'ng2-tooltip-directive-ng13fix';

import { registerLocaleData } from '@angular/common';
import localeMX from '@angular/common/locales/es-MX';
import { ContabPoliticDetalleComponent } from './politicas/politicas_detalle/politicas_detalle.component';

import { NavegadorPrincipalModule } from '../NavegadorModule/NavegadorPrincipal.module';
import { FooterModule } from '../footerModule/footer.module';
import { BienvenidoModule } from '../bienvenidoModule/bienvenido.module';
import { LoaderModule } from '../loaderModule/loader.module';
import { RegistrosParaAutorizarComponent } from './registros_contables/registros_para_autorizar/registros_para_autorizar.component';
import { TabsModule } from 'primeng/tabs';
import { AccordionModule } from 'primeng/accordion';
import { TableModule } from 'primeng/table';
import { TreeModule } from 'primeng/tree';
import { DividerModule } from 'primeng/divider';
//import { DropdownModule } from 'primeng/dropdown';
import { InputNumberModule } from 'primeng/inputnumber';
import { SelectModule } from 'primeng/select';
import { TreeTableModule } from 'primeng/treetable';
import { TagModule } from 'primeng/tag';
import { ButtonModule } from 'primeng/button';
import { IconFieldModule } from 'primeng/iconfield';
import { InputIconModule } from 'primeng/inputicon';
import { InputTextModule } from 'primeng/inputtext';
import { DeclaracionesListaComponent } from './registros_fiscales/declaraciones/declaraciones_lista/declaraciones-component';
import { DeclaracionesRegistroComponent } from './registros_fiscales/declaraciones/declaraciones-registro/declaraciones-registro';
import { DialogModule } from 'primeng/dialog';
import { DatePickerModule } from 'primeng/datepicker';
import { Toast } from 'primeng/toast';
import { ContActFijosComponent } from './catalogos/cont-act-fijos/cont-act-fijos-component';
import { ContActDiferidosComponent } from './catalogos/cont-act-diferidos/cont-act-diferidos-component';

// Asientos contables
import { AsientosContablesListaComponent } from './registros_contables/asientos_contables/lista/asientos_contables_lista.component';
import { AsientosContablesRegistroComponent } from './registros_contables/asientos_contables/registro/asientos_contables_registro.component';
import { AsientosContablesConsultaComponent } from './registros_contables/asientos_contables/consulta/asientos_contables_consulta.component';
import { AsientosContablesConfiguracionComponent } from './registros_contables/asientos_contables/configuracion/asientos_contables_configuracion.component';
import { ContabilidadOrdenesDevengacionComponent } from './registros_contables/contabilidad_ordenes_devengacion/contabilidad_ordenes_devengacion.component';
import { ContabilidadSolicitudesCancelacion } from './contabilidad-solicitudes-cancelacion/contabilidad_cancel_soli_list/contabilidad_cancel_soli_list';
import { CruceXmlinternosVsXmlsat } from './registros_fiscales/cruce-xmlinternos-vs-xmlsat/cruce-xmlinternos-vs-xmlsat';
import { ReporteDeContabilidad } from './reportes/reporte-de-contabilidad/reporte-de-contabilidad';
import { ReporteComprasSinCfdi } from './reportes/reporte-compras-sin-cfdi/reporte-compras-sin-cfdi';
import { ReporteNominas } from './reportes/reporte-nominas/reporte-nominas';
import { ReporteImpuestosSobreNomina } from './reportes/reporte-impuestos-sobre-nomina/reporte-impuestos-sobre-nomina';
import { ReporteAportacionesSeguridadSocial } from './reportes/reporte-aportaciones-seguridad-social/reporte-aportaciones-seguridad-social';
import { ReporteDepreciaciones } from './reportes/reporte-depreciaciones/reporte-depreciaciones';
import { ReporteAmortizaciones } from './reportes/reporte-amortizaciones/reporte-amortizaciones';
import { ReportePagos } from './reportes/reporte-pagos/reporte-pagos';
import { TooltipModule } from 'primeng/tooltip';
import { CargaMasivaCFDI } from './carga-masiva-cfdi/carga-masiva-cfdi';
import { EsquemasImpuestos } from './catalogos/impuestos/esquemas-impuestos/esquemas-impuestos';
import { CatGeneralImpuestos } from './catalogos/impuestos/cat-general-impuestos/cat-general-impuestos';
import { NgHeaderTemplateDirective } from '@ng-select/ng-select';
import { CardModule } from 'primeng/card';
import { DecImpFedCancelacion } from './contabilidad-solicitudes-cancelacion/dec-imp-fed-cancelacion/dec-imp-fed-cancelacion';
import { PolizasTemplatesModule } from '../modulo_polizas_templates/polizasTemplates.module';
import { PeriodoContableRegistro } from './registros_contables/periodos_contables/periodo-contable-registro/periodo-contable-registro';
import { PeriodosContablesHistorico } from './registros_contables/periodos_contables/periodos-contables-historico/periodos-contables-historico';
import { PeriodoContableDesglose } from './registros_contables/periodos_contables/periodo-contable-desglose/periodo-contable-desglose';

// PrimeNG modules adicionales
// import { CalendarModule } from 'primeng/calendar';
// import { DropdownModule } from 'primeng/dropdown';
// import { InputTextareaModule } from 'primeng/inputtextarea';
// import { AutoCompleteModule } from 'primeng/autocomplete';
//const configSocket:SocketIoConfig = {url:'',options:{}};
registerLocaleData(localeMX);
export function HttpLoaderFactory(http: HttpClient) {
  return new TranslateHttpLoader();
}

@NgModule({
  declarations: [
    CatalogoGeneralImpuestosComponent,
    CuentasContablesListaComponent,
    CuentasContablesRegistroComponent,
    CalculoAportacionesSegSocialComponent,
    CalculoDeDerechosComponent,
    CalculoDeOtrasContribucionesComponent,
    ContabilidadPoliticasHomeComponent,
    ContabPoliticComiComponent,
    ContabPoliticReemComponent,
    ContabPoliticProvComponent,
    ContabPoliticDetalleComponent,
    RegistrosParaAutorizarComponent,
    DeclaracionesListaComponent,
    DeclaracionesRegistroComponent,
    ContActFijosComponent,
    ContActDiferidosComponent,
    AsientosContablesListaComponent,
    AsientosContablesRegistroComponent,
    AsientosContablesConsultaComponent,
    AsientosContablesConfiguracionComponent,
    ContabilidadOrdenesDevengacionComponent,
    ContabilidadSolicitudesCancelacion,
    CruceXmlinternosVsXmlsat,
    ReporteDeContabilidad,
    ReporteComprasSinCfdi,
    ReporteNominas,
    ReporteImpuestosSobreNomina,
    ReporteAportacionesSeguridadSocial,
    ReporteDepreciaciones,
    ReporteAmortizaciones,
    ReportePagos,
    CargaMasivaCFDI,
    EsquemasImpuestos,
    CatGeneralImpuestos,
    DecImpFedCancelacion,
    PeriodoContableRegistro,
    PeriodosContablesHistorico,
    PeriodoContableDesglose
  ],
  imports: [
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
    //NgxSearchFilterModule,
    //TooltipModule,
    NgxFileDropModule,
    BienvenidoModule,
    LoaderModule,
    DashboardModule,
    NavegadorPrincipalModule,
    FooterModule,
    NgbModule,
    NgOptimizedImage,
    TabsModule,
    AccordionModule,
    TableModule,
    TreeModule,
    DividerModule,
    //DropdownModule,
    InputNumberModule,
    ReactiveFormsModule,
    SelectModule,
    TreeTableModule,
    TagModule,
    ButtonModule,
    IconFieldModule,
    InputIconModule,
    InputTextModule,
    DialogModule,
    DatePickerModule,
    AccordionModule,
    Toast,
    TooltipModule,
    CardModule,
    PolizasTemplatesModule,
    TranslateModule.forRoot({
        loader: {
            provide: TranslateLoader,
            useFactory: HttpLoaderFactory,
            deps: [HttpClient]
        }
    })
    //SocketIoModule.forRoot(configSocket)
    ,
    NgHeaderTemplateDirective
],
  ///  InputTextareaModule,
  ///  AutoCompleteModule
  ///  //SocketIoModule.forRoot(configSocket)
  ///],
  exports:[
    FormsModule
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
})
export class ContabilidadModule { }
//export function HttpLoaderFactory(http: HttpClient) {
//return new TranslateHttpLoader(http);
//}
