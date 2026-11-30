import { HTTP_INTERCEPTORS, HttpClientModule } from '@angular/common/http';
import { FormsModule } from '@angular/forms';
import { NgModule, provideBrowserGlobalErrorListeners } from '@angular/core';
import { BrowserModule } from '@angular/platform-browser';

import { AppRoutingModule } from './app-routing-module';
import { App } from './app';
import { AsistenciaDashboardComponent } from './asistencia-dashboard/asistencia-dashboard.component';
import { RelojLoginComponent } from './login/reloj-login.component';
import { RelojAuthInterceptor } from './reloj-auth.interceptor';

@NgModule({
  declarations: [
    App,
    AsistenciaDashboardComponent,
    RelojLoginComponent
  ],
  imports: [
    BrowserModule,
    AppRoutingModule,
    FormsModule,
    HttpClientModule
  ],
  providers: [
    provideBrowserGlobalErrorListeners(),
    { provide: HTTP_INTERCEPTORS, useClass: RelojAuthInterceptor, multi: true }
  ],
  bootstrap: [App]
})
export class AppModule { }
