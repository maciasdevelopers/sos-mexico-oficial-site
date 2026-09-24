import { APP_INITIALIZER, NgModule, provideBrowserGlobalErrorListeners, provideZonelessChangeDetection } from '@angular/core';
import { BrowserModule, provideClientHydration, withEventReplay } from '@angular/platform-browser';
import { IniciarSesionComponent } from './componentes_soporte/iniciar_sesion_component/iniciar_sesion_component'; 
import { TranslateModule, TranslateLoader } from '@ngx-translate/core';
import { TRANSLATE_HTTP_LOADER_CONFIG, TranslateHttpLoader } from '@ngx-translate/http-loader';
import { HttpClientModule,provideHttpClient, HttpClient, HTTP_INTERCEPTORS, withFetch } from '@angular/common/http';
import { MessageService } from 'primeng/api';

import { AppRoutingModule, appRoutingProviders } from './app-routing-module';
import { App } from './app';
import { providePrimeNG } from 'primeng/config';
import { AutenticadorInterceptor } from './soporte_interceptors/AutenticadorInterceptor';
import { SupportSesionService } from './soporte_services/support-sesion-service';
import MyMaterialLight from './presset';
import { LoadingInterceptor } from './soporte_interceptors/loading-interceptor';
import { JwtInterceptor } from './soporte_interceptors/jwt-interceptor';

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
    BrowserModule,
    AppRoutingModule,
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
