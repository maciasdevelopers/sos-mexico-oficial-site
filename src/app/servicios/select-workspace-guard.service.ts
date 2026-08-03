import { Injectable } from '@angular/core';
import { CanActivate, Router, ActivatedRouteSnapshot, RouterStateSnapshot } from '@angular/router';
import { SessionContextService } from './session-context';

@Injectable({
  providedIn: 'root'
})
export class SelectWorkspaceGuardService implements CanActivate {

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

    if (hasCompany) {
      this.router.navigate(['/plataformas/home']);
      return false;
    }

    return true;
  }
}
