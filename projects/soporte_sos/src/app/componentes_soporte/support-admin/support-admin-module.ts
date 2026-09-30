import { CommonModule } from '@angular/common';
import { NgModule,LOCALE_ID } from '@angular/core';
import { routing, appRoutingProviders } from './support-admin.routing';
//import { AuthGuardService } from '../../servicios/auth-guard.service';
//import { DisAuthGuardService } from '../../servicios/disauth-guard.service';
import { NgSelectModule } from '@ng-select/ng-select';////import { NgxSearchFilterModule } from 'ngx-search-filter';
import { HttpClientModule, HttpClient, HTTP_INTERCEPTORS } from '@angular/common/http';
import { JwtInterceptor } from '../../soporte_interceptors/jwt-interceptor';
import { LoadingInterceptor } from '../../soporte_interceptors/loading-interceptor';
import { TranslateModule, TranslateLoader } from '@ngx-translate/core';
import { TRANSLATE_HTTP_LOADER_CONFIG, TranslateHttpLoader } from '@ngx-translate/http-loader';
import { NgOptimizedImage } from '@angular/common';
//import { SocketIoModule, SocketIoConfig } from 'ngx-socket-io';
//import { ServLandCSSService } from './serv-land-css.service';
import { NgxCaptureModule } from 'ngx-capture';
import { NgbModule, NgbPaginationModule } from '@ng-bootstrap/ng-bootstrap';//import { NgxPaginationModule } from 'ngx-pagination';
import { FormsModule, ReactiveFormsModule } from '@angular/forms';
import { registerLocaleData } from '@angular/common';
import localeMX from '@angular/common/locales/es-MX';
import { NgxFileDropModule } from 'ngx-file-drop';
//import { TooltipModule } from 'ng2-tooltip-directive-ng13fix';

//const configSocket:SocketIoConfig = {url:'',options:{}};
import { App } from '../../app';
import { CardModule } from 'primeng/card';
import { DialogModule } from 'primeng/dialog';
import { ImageModule } from 'primeng/image';
import { SelectModule } from 'primeng/select';

import { AdminSoporteHome } from './admin-soporte-home/admin-soporte-home';
import { BienvenidoComponent } from './bienvenido-component/bienvenido-component';
import { NavegadorSoporte } from './navegador-soporte/navegador-soporte';
import { AdminSoporteEmpresas } from './admin-soporte-empresas/admin-soporte-empresas';
import { AdminSoporteUsuarios } from './admin-soporte-usuarios/admin-usuarios-catalogo/admin-usuarios-catalogo';
import { AdminSoporteSosNoticias } from './admin-soporte-sos-noticias/admin-soporte-sos-noticias';
import { TableModule } from 'primeng/table';
import { IconFieldModule } from 'primeng/iconfield';
import { InputIconModule } from 'primeng/inputicon';
import { TabsModule } from 'primeng/tabs';
import { ProgressSpinnerModule } from 'primeng/progressspinner';
import { DividerModule } from 'primeng/divider';
import { ConfirmPopupModule } from 'primeng/confirmpopup';
import { ButtonModule } from 'primeng/button';
import { MultiSelectModule } from 'primeng/multiselect';
import { SpermisosUserModules } from './admin-soporte-usuarios/admin-usuarios-detalle/spermisos-user-modules/spermisos-user-modules';
import { SpermisosUserGerencia } from './admin-soporte-usuarios/admin-usuarios-detalle/spermisos-user-gerencia/spermisos-user-gerencia';
import { SpermisosUserIngresos } from './admin-soporte-usuarios/admin-usuarios-detalle/spermisos-user-ingresos/spermisos-user-ingresos';
import { SpermisosUserEgresos } from './admin-soporte-usuarios/admin-usuarios-detalle/spermisos-user-egresos/spermisos-user-egresos';
import { SpermisosUserInventarios } from './admin-soporte-usuarios/admin-usuarios-detalle/spermisos-user-inventarios/spermisos-user-inventarios';
import { SpermisosUserProdprocess } from './admin-soporte-usuarios/admin-usuarios-detalle/spermisos-user-prodprocess/spermisos-user-prodprocess';
import { SpermisosUserFinanzas } from './admin-soporte-usuarios/admin-usuarios-detalle/spermisos-user-finanzas/spermisos-user-finanzas';
import { SpermisosUserVhumano } from './admin-soporte-usuarios/admin-usuarios-detalle/spermisos-user-vhumano/spermisos-user-vhumano';
import { SpermisosUserContabilidad } from './admin-soporte-usuarios/admin-usuarios-detalle/spermisos-user-contabilidad/spermisos-user-contabilidad';
import { SpermisosUserTecInfo } from './admin-soporte-usuarios/admin-usuarios-detalle/spermisos-user-tec-info/spermisos-user-tec-info';
import { SpermisosUserRequest } from './admin-soporte-usuarios/admin-usuarios-detalle/spermisos-user-request/spermisos-user-request';
import { AdminUsuariosRegistro } from './admin-soporte-usuarios/admin-usuarios-registro/admin-usuarios-registro';

registerLocaleData(localeMX);
export function HttpLoaderFactory(http: HttpClient) {
  return new TranslateHttpLoader();
}

@NgModule({
  declarations: [
    AdminSoporteHome,
    BienvenidoComponent,
    NavegadorSoporte,
    AdminSoporteEmpresas,
    AdminSoporteUsuarios,
    AdminSoporteSosNoticias,
    SpermisosUserModules,
    SpermisosUserGerencia,
    SpermisosUserIngresos,
    SpermisosUserEgresos,
    SpermisosUserInventarios,
    SpermisosUserProdprocess,
    SpermisosUserFinanzas,
    SpermisosUserVhumano,
    SpermisosUserContabilidad,
    SpermisosUserTecInfo,
    SpermisosUserRequest,
    AdminUsuariosRegistro
  ],
  imports: [
    //BrowserModule,
    CommonModule,
    routing,
    HttpClientModule,
    FormsModule,
    ReactiveFormsModule,
    NgbPaginationModule,//NgxPaginationModule,
    NgxCaptureModule,
    NgSelectModule,//NgxFilterPipeModule,
    NgxFileDropModule,
    //RouterModule.forChild(routing),
    //TooltipModule,
    NgOptimizedImage,
    CardModule,
    DialogModule,
    ImageModule,
    SelectModule,
    TableModule,
    IconFieldModule,
    InputIconModule,
    TabsModule,
    DividerModule,
    ProgressSpinnerModule,
    ConfirmPopupModule,
    ButtonModule,
    MultiSelectModule,
    TranslateModule.forRoot({
      loader: {
        provide: TranslateLoader,
        useFactory: HttpLoaderFactory,
        deps: [HttpClient]
      }
    }),
    NgbModule,
    //SocketIoModule.forRoot(configSocket)
  ],
  exports:[
    FormsModule,
    CommonModule, 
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
    //AuthGuardService,
    //DisAuthGuardService,
    //NotificacionesServService,
    { provide: HTTP_INTERCEPTORS, useClass: JwtInterceptor, multi: true },
    { provide: HTTP_INTERCEPTORS, useClass: LoadingInterceptor, multi: true },
  ],
})
export class SupportAdminModule { }
