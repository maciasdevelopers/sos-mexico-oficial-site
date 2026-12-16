import { Injectable } from '@angular/core';
import { ActivatedRouteSnapshot, CanActivate, Router, RouterStateSnapshot, UrlTree } from '@angular/router';
import { SessionContextService } from '../../shared/security/session-context';

@Injectable({
  providedIn: 'root'
})
export class FinanzasGuard implements CanActivate {
  constructor(
    private sessionContext: SessionContextService,
    private router: Router
  ) {}

  canActivate(route: ActivatedRouteSnapshot, state: RouterStateSnapshot): boolean | UrlTree{
    const sector_finanzas = this.sessionContext.empresa_data?.conf_finanzas || [];
    const acceso_finanzas: boolean = sector_finanzas.some((fnzs: any) => Boolean(fnzs.bool_acceso));
    const tiene_sesion_local = localStorage.length > 0;

    if (!tiene_sesion_local) {
      return this.router.parseUrl('/');
    }

    if (acceso_finanzas) {
      return true;
    }

    return this.router.parseUrl('/plataformas/home');
  }
}
