import { APP_BASE_HREF, HashLocationStrategy, PlatformLocation } from '@angular/common';
import { Inject, Injectable, Optional } from '@angular/core';

@Injectable()
export class ActivationHashLocationStrategy extends HashLocationStrategy {
  constructor(
    private readonly platformLocation: PlatformLocation,
    @Optional() @Inject(APP_BASE_HREF) baseHref?: string
  ) {
    super(platformLocation, baseHref);
  }

  override path(includeHash = false): string {
    if (this.esRutaLimpia()) {
      return this.platformLocation.pathname + this.platformLocation.search;
    }

    return super.path(includeHash);
  }

  override prepareExternalUrl(internal: string): string {
    const path = internal.split(/[?#]/, 1)[0].replace(/\/$/, '');
    if (path === '/activar_reloj_checador') {
      return internal;
    }

    if (this.esRutaLimpia()) {
      return `/#${internal}`;
    }

    return super.prepareExternalUrl(internal);
  }

  private esRutaLimpia(): boolean {
    return this.platformLocation.pathname.replace(/\/$/, '') === '/activar_reloj_checador'
      && !this.platformLocation.hash;
  }
}
