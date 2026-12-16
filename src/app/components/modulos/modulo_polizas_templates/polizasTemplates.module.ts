import { CommonModule, NgOptimizedImage } from '@angular/common';
import { NgModule,LOCALE_ID } from '@angular/core';
//import { BrowserModule } from '@angular/platform-browser';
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

import { NavegadorPrincipalModule } from '../NavegadorModule/NavegadorPrincipal.module';
import { FooterModule } from '../footerModule/footer.module';
import { BienvenidoModule } from '../bienvenidoModule/bienvenido.module';
import { LoaderModule } from '../loaderModule/loader.module';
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
import { DialogModule } from 'primeng/dialog';
import { DatePickerModule } from 'primeng/datepicker';
import { Toast } from 'primeng/toast';

// Asientos contables
import { TooltipModule } from 'primeng/tooltip';
import { PolizaDeDiario } from './poliza_diario/poliza_diario';
import { PolizaDeEgresos } from './poliza_egresos/poliza_egresos';
import { PolizaDeIngresos } from './poliza_ingresos/poliza_ingresos';
import { NgHeaderTemplateDirective } from '@ng-select/ng-select';
import { CardModule } from 'primeng/card';
import { PolizaVariacionCambiaria } from './poliza-variacion-cambiaria/poliza-variacion-cambiaria';
import { PolizaGlobalVentIngr } from './poliza-global-vent-ingr/poliza-global-vent-ingr';
import { PolizaIntercompanias } from './poliza-intercompanias/poliza-intercompanias';
import { PolizaClosePerTrasp } from './poliza-close-per-trasp/poliza-close-per-trasp';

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
    PolizaDeDiario,
    PolizaDeEgresos,
    PolizaDeIngresos,
    PolizaVariacionCambiaria,
    PolizaGlobalVentIngr,
    PolizaIntercompanias,
    PolizaClosePerTrasp
  ],
  imports: [
    CommonModule,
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
    FormsModule,
    PolizaDeDiario,
    PolizaDeEgresos,
    PolizaDeIngresos,
    PolizaVariacionCambiaria,
    PolizaGlobalVentIngr,
    PolizaIntercompanias,
    PolizaClosePerTrasp
  ],
  providers: [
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
export class PolizasTemplatesModule { }
//export function HttpLoaderFactory(http: HttpClient) {
//return new TranslateHttpLoader(http);
//}
