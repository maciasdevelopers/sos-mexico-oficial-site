import { Injectable } from '@angular/core';
import { ActivatedRouteSnapshot, CanActivate, Router, RouterStateSnapshot, UrlTree } from '@angular/router';
import { SessionContextService } from '../../shared/security/session-context';

@Injectable({
  providedIn: 'root'
})
export class GerenciaGuard implements CanActivate {
  constructor(
    private sessionContext: SessionContextService,
    private router: Router
  ) {}

  canActivate(route: ActivatedRouteSnapshot, state: RouterStateSnapshot): boolean | UrlTree{
    const sector_gerencia = this.sessionContext.empresa_data?.conf_gerencia || [];
    const acceso_gerencia: boolean = sector_gerencia.some((gere: any) => Boolean(gere.bool_acceso));
    const tiene_sesion_local = localStorage.length > 0;

    if (!tiene_sesion_local) {
      return this.router.parseUrl('/');
    }

    if (acceso_gerencia) {
      return true;
    }

    return this.router.parseUrl('/plataformas/home');
  }
}
