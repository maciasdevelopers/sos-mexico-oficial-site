import { TooltipModule } from 'primeng/tooltip';
import { CommonModule, NgOptimizedImage } from '@angular/common';
import { NgModule, LOCALE_ID } from '@angular/core';
//import { BrowserModule } from '@angular/platform-browser';
import { routing, appRoutingProviders } from './config_genaral.routing';
import { AuthGuardService } from '../../../servicios/shared/security/auth-guard.service';
import { DisAuthGuardService } from '../../../servicios/shared/security/disauth-guard.service';
//import { NgxSearchFilterModule } from 'ngx-search-filter';
import { RouterModule } from '@angular/router';

import { HttpClientModule, HttpClient, HTTP_INTERCEPTORS } from '@angular/common/http';
import { JwtInterceptorInterceptor } from '../../../interceptores/jwt-interceptor.interceptor';
import { LoadInterceptorInterceptor } from '../../../interceptores/load-interceptor.interceptor';
import { TranslateModule, TranslateLoader } from '@ngx-translate/core';
import { TRANSLATE_HTTP_LOADER_CONFIG, TranslateHttpLoader } from '@ngx-translate/http-loader';

//import { SocketIoModule, SocketIoConfig } from 'ngx-socket-io';
//import { ServLandCSSService } from './serv-land-css.service';
import { LenguajesService } from '../../../servicios/shared/catalogos/lenguajes.service';
import { DashboardModule } from '../dashboard.module';

import { style } from '@angular/animations';
import { NgxCaptureModule } from 'ngx-capture';
import { NgbAccordionModule, NgbCollapseModule, NgbModule, NgbPaginationModule } from '@ng-bootstrap/ng-bootstrap';//import { NgxPaginationModule } from 'ngx-pagination';
import { MatListModule } from '@angular/material/list';
import { MatPaginatorModule } from '@angular/material/paginator';
import { PaginatorModule } from 'primeng/paginator';
import { AccordionModule } from 'primeng/accordion';
import { FormsModule } from '@angular/forms';

import { registerLocaleData } from '@angular/common';
import localeMX from '@angular/common/locales/es-MX';

import { cajaAngularModelo } from '../../../modelos/cajaAngularModelo';
import { NavegadorPrincipalModule } from '../NavegadorModule/NavegadorPrincipal.module';
import { FooterModule } from '../footerModule/footer.module';
import { BienvenidoModule } from '../bienvenidoModule/bienvenido.module';
import { LoaderModule } from '../loaderModule/loader.module';
import { TabsModule } from 'primeng/tabs';
import { DividerModule } from 'primeng/divider';
import { TableModule } from 'primeng/table';
//import { TooltipModule } from 'ng2-tooltip-directive-ng13fix';
import { ConfigGralEmpresasComponent } from './empresas/empresas_catalogos/empresas_catalogos.component';
import { ConfigGralEmpresasRegistroComponent } from './empresas/empresas-registro/empresas-registro';
import { ConfigGralUsuariosComponent } from './usuarios/catalogo-usuarios/catalogo-usuarios';
import { MultiSelectModule } from 'primeng/multiselect';
import { SelectModule } from 'primeng/select';
import { DialogModule } from 'primeng/dialog';
import { IconFieldModule } from 'primeng/iconfield';
import { InputIconModule } from 'primeng/inputicon';
import { InputTextModule } from 'primeng/inputtext';
import { Toast } from 'primeng/toast';
import { ToastModule } from 'primeng/toast';
import { ConfirmPopupModule } from 'primeng/confirmpopup';
import { ButtonModule } from 'primeng/button';
import { ProgressSpinnerModule } from 'primeng/progressspinner';
import { AdminGuardService } from '../../../servicios/modulo_configuracion_general/security/admin-guard.service';
//import { CatalogoUsuarios } from './usuarios/teci-perfiles-usuarios.component';
import { RegistroUsuarios } from './usuarios/registro-usuarios/registro-usuarios';
import { DetalleEmpresa } from './empresas/detalle-empresa/detalle-empresa';
import { UserDatosGrales } from './usuarios/detalle-usuario/user-datos-grales/user-datos-grales';
import { UserPermisosGerencia } from './usuarios/detalle-usuario/user-permisos-gerencia/user-permisos-gerencia';
import { UserPermisosIngresos } from './usuarios/detalle-usuario/user-permisos-ingresos/user-permisos-ingresos';
import { UserPermisosEgresos } from './usuarios/detalle-usuario/user-permisos-egresos/user-permisos-egresos';
import { UserPermisosInventarios } from './usuarios/detalle-usuario/user-permisos-inventarios/user-permisos-inventarios';
import { UserPermisosProdprocess } from './usuarios/detalle-usuario/user-permisos-prodprocess/user-permisos-prodprocess';
import { UserPermisosFinanzas } from './usuarios/detalle-usuario/user-permisos-finanzas/user-permisos-finanzas';
import { UserPermisosVhumano } from './usuarios/detalle-usuario/user-permisos-vhumano/user-permisos-vhumano';
import { UserPermisosContabilidad } from './usuarios/detalle-usuario/user-permisos-contabilidad/user-permisos-contabilidad';
import { UserPermisosTecInfo } from './usuarios/detalle-usuario/user-permisos-tec-info/user-permisos-tec-info';
import { UserPermisosModules } from './usuarios/detalle-usuario/user-permisos-modules/user-permisos-modules';
import { ConfirmDialogModule } from 'primeng/confirmdialog';
import { UserPermisosRequest } from './usuarios/detalle-usuario/user-permisos-request/user-permisos-request';

//const configSocket:SocketIoConfig = {url:'',options:{}};

registerLocaleData(localeMX);
export function HttpLoaderFactory(http: HttpClient) {
  return new TranslateHttpLoader();
}

@NgModule({
  declarations: [
    ConfigGralEmpresasComponent,
    ConfigGralUsuariosComponent,
    ConfigGralEmpresasRegistroComponent,
    //CatalogoUsuarios,
    RegistroUsuarios,
    DetalleEmpresa,
    UserDatosGrales,
    UserPermisosGerencia,
    UserPermisosIngresos,
    UserPermisosEgresos,
    UserPermisosInventarios,
    UserPermisosProdprocess,
    UserPermisosFinanzas,
    UserPermisosVhumano,
    UserPermisosContabilidad,
    UserPermisosTecInfo,
    UserPermisosModules,
    UserPermisosRequest,
  ],
  imports: [
    TooltipModule,
    //BrowserModule,
    CommonModule,
    routing,
    HttpClientModule,
    FormsModule,
    NgbModule,
    NgbPaginationModule,
    MatListModule,
    MatPaginatorModule,
    PaginatorModule,
    NgxCaptureModule,
    //NgxSearchFilterModule,
    NgbAccordionModule,
    NgbCollapseModule,
    //RouterModule.forChild(routing),
    BienvenidoModule,
    LoaderModule,
    DashboardModule,
    NavegadorPrincipalModule,
    FooterModule,
    NgbModule,
    NgOptimizedImage,
    AccordionModule,
    TabsModule,
    DividerModule,
    TableModule,
    //TooltipModule,
    MultiSelectModule,
    SelectModule,
    DialogModule,
    IconFieldModule,
    InputIconModule,
    InputTextModule,
    Toast,
    ToastModule,
    ConfirmPopupModule,
    ButtonModule,
    ProgressSpinnerModule,
    ConfirmDialogModule,
    TranslateModule.forRoot({
      loader: {
        provide: TranslateLoader,
        useFactory: HttpLoaderFactory,
        deps: [HttpClient]
      }
    })
    //SocketIoModule.forRoot(configSocket)
  ],
  exports: [
    FormsModule,
    NgbAccordionModule,
  ],
  providers: [
    {
      provide: TRANSLATE_HTTP_LOADER_CONFIG,
      useValue: {
        prefix: './assets/i18n/',
        suffix: '.json'
      }
    },
    appRoutingProviders,
    AuthGuardService,
    DisAuthGuardService,
    AdminGuardService,
    { provide: HTTP_INTERCEPTORS, useClass: JwtInterceptorInterceptor, multi: true },
    { provide: HTTP_INTERCEPTORS, useClass: LoadInterceptorInterceptor, multi: true },

    /*{
      provide:LOCALE_ID,
      deps:[LenguajesService],
      useFactory:(lenguajesService:any) => lenguajesService.getLenguaje()
    },*/
  ],
})
export class ConfiguracionGeneralModule { }
//export function HttpLoaderFactory(http: HttpClient) {
//return new TranslateHttpLoader(http);
//}
