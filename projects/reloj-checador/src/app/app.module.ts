import { HTTP_INTERCEPTORS, HttpClientModule } from '@angular/common/http';
import { FormsModule } from '@angular/forms';
import { APP_INITIALIZER, NgModule, provideBrowserGlobalErrorListeners } from '@angular/core';
import { BrowserModule } from '@angular/platform-browser';

import { AppRoutingModule } from './app-routing.module';
import { AppComponent } from './app.component';
import { RelojLayoutComponent } from './components/layout/reloj-layout.component';
import { RelojHomeRedirectComponent } from './components/layout/reloj-home-redirect.component';
import { RelojInvitationActivationComponent } from './components/login/reloj-invitation-activation.component';
import { RelojLoginComponent } from './components/login/reloj-login.component';
import { RelojAuthInterceptor } from './interceptores/reloj-auth.interceptor';
import { RelojApiConfigService } from './servicios/reloj-api-config.service';

export function initializeRelojApiConfig(config: RelojApiConfigService): () => Promise<void> {
  return () => config.initialize();
}

@NgModule({
  declarations: [
    AppComponent,
    RelojLayoutComponent,
    RelojHomeRedirectComponent,
    RelojLoginComponent,
    RelojInvitationActivationComponent
  ],
  imports: [
    BrowserModule,
    AppRoutingModule,
    FormsModule,
    HttpClientModule
  ],
  providers: [
    provideBrowserGlobalErrorListeners(),
    {
      provide: APP_INITIALIZER,
      useFactory: initializeRelojApiConfig,
      deps: [RelojApiConfigService],
      multi: true
    },
    { provide: HTTP_INTERCEPTORS, useClass: RelojAuthInterceptor, multi: true }
  ],
  bootstrap: [AppComponent]
})
export class AppModule { }
