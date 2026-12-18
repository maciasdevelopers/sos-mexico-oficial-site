import { HTTP_INTERCEPTORS, HttpClientModule } from '@angular/common/http';
import { FormsModule } from '@angular/forms';
import { APP_INITIALIZER, NgModule, provideBrowserGlobalErrorListeners } from '@angular/core';
import { BrowserModule } from '@angular/platform-browser';

import { AppRoutingModule } from './app-routing-module';
import { App } from './app';
import { RelojLayoutComponent } from './layout/reloj-layout.component';
import { RelojInvitationActivationComponent } from './login/reloj-invitation-activation.component';
import { RelojLoginComponent } from './login/reloj-login.component';
import { RelojAuthInterceptor } from './reloj-auth.interceptor';
import { RelojApiConfigService } from './reloj-api-config.service';

export function initializeRelojApiConfig(config: RelojApiConfigService): () => Promise<void> {
  return () => config.initialize();
}

@NgModule({
  declarations: [
    App,
    RelojLayoutComponent,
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
  bootstrap: [App]
})
export class AppModule { }
