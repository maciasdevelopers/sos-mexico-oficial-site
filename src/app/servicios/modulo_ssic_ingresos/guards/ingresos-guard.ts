import { Injectable } from '@angular/core';
import { ActivatedRouteSnapshot, CanActivate, Router, RouterStateSnapshot, UrlTree } from '@angular/router';
import { SessionContextService } from '../../shared/security/session-context';

@Injectable({
  providedIn: 'root'
})
export class IngresosGuard implements CanActivate {
  constructor(
    private sessionContext: SessionContextService,
    private router: Router
  ) {}

  canActivate(route: ActivatedRouteSnapshot, state: RouterStateSnapshot): boolean | UrlTree{
    const sector_ingresos = this.sessionContext.empresa_data?.conf_ingresos || [];
    const acceso_ingresos: boolean = sector_ingresos.some((gere: any) => Boolean(gere.bool_acceso));
    const tiene_sesion_local = localStorage.length > 0;

    if (!tiene_sesion_local) {
      return this.router.parseUrl('/');
    }

    if (acceso_ingresos) {
      return true;
    }

    return this.router.parseUrl('/plataformas/home');
  }
}
