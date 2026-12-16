import { Injectable } from '@angular/core';
import { ActivatedRouteSnapshot, CanActivate, Router, RouterStateSnapshot, UrlTree } from '@angular/router';
import { SessionContextService } from '../../shared/security/session-context';

@Injectable({
  providedIn: 'root'
})
export class ProductionProcessGuard implements CanActivate {
  constructor(
    private sessionContext: SessionContextService,
    private router: Router
  ) {}

  canActivate(route: ActivatedRouteSnapshot, state: RouterStateSnapshot): boolean | UrlTree{
    const sector_produ_process = this.sessionContext.empresa_data?.conf_produ_process || [];
    const acceso_produ_process: boolean = sector_produ_process.some((gere: any) => Boolean(gere.bool_acceso));
    const tiene_sesion_local = localStorage.length > 0;

    if (!tiene_sesion_local) {
      return this.router.parseUrl('/');
    }

    if (acceso_produ_process) {
      return true;
    }

    return this.router.parseUrl('/plataformas/home');
  }
}
