import { Injectable } from '@angular/core';
import { CanActivate, Router, RouterStateSnapshot, ActivatedRouteSnapshot } from '@angular/router';
import { SessionContextService } from './session-context';

@Injectable()
export class AuthGuardService implements CanActivate {

  constructor(
    private sessionContext: SessionContextService,
    private router: Router
  ) {}

  canActivate(route: ActivatedRouteSnapshot, state: RouterStateSnapshot): boolean {
    const isLoggedIn = localStorage.length > 0;
    const hasCompany = !!this.sessionContext.empresa_data;

    if (!isLoggedIn) {
      this.router.navigate(['/']);
      return false;
    }

    // If navigating to the select company screen, let it pass (SelectWorkspaceGuardService handles redirects if a company is already selected).
    if (state.url.includes('/plataformas/selecciona_empresa')) {
      return true;
    }

    // For any other plataformas/SSIC route, they must have a company selected.
    if (!hasCompany) {
      this.router.navigate(['/plataformas/selecciona_empresa']);
      return false;
    }

    return true;
  }
}
