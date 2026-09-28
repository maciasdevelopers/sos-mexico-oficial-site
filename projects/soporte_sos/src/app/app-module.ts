import { APP_INITIALIZER, NgModule, provideBrowserGlobalErrorListeners, provideZonelessChangeDetection } from '@angular/core';
import { BrowserModule, provideClientHydration, withEventReplay } from '@angular/platform-browser';
import { BrowserAnimationsModule } from '@angular/platform-browser/animations';
import { IniciarSesionComponent } from './componentes_soporte/iniciar_sesion_component/iniciar_sesion_component';
import { AppRoutingModule,routing,routingDos, appRoutingProviders } from './app-routing-module';
import { App } from './app';
import { providePrimeNG } from 'primeng/config';
import { AutenticadorInterceptor } from './soporte_interceptors/AutenticadorInterceptor';
import { SupportSesionService } from './soporte_services/sesiones/support-sesion-service';
import { FormsModule, ReactiveFormsModule } from '@angular/forms';   // <-- este es el bueno

import { TagModule } from 'primeng/tag';
import { IconFieldModule } from 'primeng/iconfield';
import { InputIconModule } from 'primeng/inputicon';
import { InputTextModule } from 'primeng/inputtext';
import { MultiSelectModule } from 'primeng/multiselect';
import { SelectModule } from 'primeng/select';
import { CommonModule } from '@angular/common';
import { TableModule } from 'primeng/table';
import { ProgressBar } from 'primeng/progressbar';
import { ButtonModule } from 'primeng/button';
import { SliderModule } from 'primeng/slider';
import MyMaterialLight from './presset';
import { NgbModule } from '@ng-bootstrap/ng-bootstrap';
import { AccordionModule } from 'primeng/accordion';
import { CardModule } from 'primeng/card';
import { DialogModule } from 'primeng/dialog';
import { ServiceWorkerModule } from '@angular/service-worker';
import { NgSelectModule } from '@ng-select/ng-select';
import { PanelModule } from 'primeng/panel';
import { Toast } from 'primeng/toast';
import { MessageService } from 'primeng/api';
import { ConfirmPopupModule } from 'primeng/confirmpopup';
//import { AuthInterceptor } from './interceptores/auth-interceptor';
import { DividerModule } from 'primeng/divider';

import { AngularFireModule } from '@angular/fire/compat';
import { AngularFireMessagingModule } from '@angular/fire/compat/messaging';
import { environment } from '../environments/environment';

import { TranslateModule, TranslateLoader } from '@ngx-translate/core';
import { TRANSLATE_HTTP_LOADER_CONFIG, TranslateHttpLoader } from '@ngx-translate/http-loader';
import { NgOptimizedImage, registerLocaleData } from '@angular/common';
import { HttpClientModule,provideHttpClient, HttpClient, HTTP_INTERCEPTORS, withFetch } from '@angular/common/http';

import { NgxMaterialIntlTelInputComponent } from 'ngx-material-intl-tel-input';

//interceptores
import { JwtInterceptor } from './soporte_interceptors/jwt-interceptor';
import { LoadingInterceptor } from './soporte_interceptors/loading-interceptor';
import { EnvInterceptor } from './soporte_interceptors/env-interceptor-interceptor';

export function HttpLoaderFactory(http: HttpClient) {
  return new TranslateHttpLoader();
}

export function iniciaSesionFactory(sessionSupport:SupportSesionService){
  return () => sessionSupport.recuperarSession();
}

@NgModule({
  declarations: [
    App,
    IniciarSesionComponent,
  ],
  imports: [
    FormsModule,
    ReactiveFormsModule,
    BrowserModule,

    TagModule,
    IconFieldModule,
    InputIconModule,
    InputTextModule,
    MultiSelectModule,
    SelectModule,
    CommonModule,
    TableModule,
    ProgressBar,
    ButtonModule,
    SliderModule,

    BrowserAnimationsModule,
    AppRoutingModule,
    AngularFireModule.initializeApp(environment.firebase),
    AngularFireMessagingModule,
    routing,
    routingDos,
    NgOptimizedImage,
    NgxMaterialIntlTelInputComponent,
    AccordionModule,
    CardModule,
    DialogModule,
    NgSelectModule,
    PanelModule,
    Toast,
    ConfirmPopupModule,
    DividerModule,
    BrowserModule,
    HttpClientModule,
    //FooterModule,

    TranslateModule.forRoot({
      loader: {
        provide: TranslateLoader,
        useFactory: HttpLoaderFactory,
        deps: [HttpClient]
      }
    }),
  ],
  providers: [
    MessageService,
    {
      provide: HTTP_INTERCEPTORS,
      useClass: AutenticadorInterceptor,
      multi: true
    },
    {
      provide: HTTP_INTERCEPTORS,
      useClass: EnvInterceptor,
      multi: true
    },
    {
      provide: TRANSLATE_HTTP_LOADER_CONFIG,
      useValue: {
        prefix: './assets/i18n/',
        suffix: '.json'
      }
    },
    {
      provide: APP_INITIALIZER,
      useFactory: iniciaSesionFactory,
      deps: [SupportSesionService],
      multi: true
    },
    //providePrimeNG({
    //  theme: AuraLight
    //}),
    providePrimeNG({
      theme: {
        preset: MyMaterialLight
      }
    }),
    provideBrowserGlobalErrorListeners(),
    provideZonelessChangeDetection(),
    provideClientHydration(withEventReplay()),

    appRoutingProviders,
    provideHttpClient(withFetch()),
    MessageService,
    //AuthGuardService,
    //DisAuthGuardService,
    //NotificacionesService,
    { provide: HTTP_INTERCEPTORS, useClass: JwtInterceptor, multi: true },
    { provide: HTTP_INTERCEPTORS, useClass: LoadingInterceptor, multi: true },
    /*{
      provide:LOCALE_ID,
      deps:[LenguajesService],
      useFactory:(lenguajesService:any) => lenguajesService.getLenguaje()
    },*/
  ],
  bootstrap: [App]
})
export class AppModule { }
