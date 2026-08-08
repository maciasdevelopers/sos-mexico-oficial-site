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

    if (!isLoggedIn) {
      this.router.navigate(['/']);
      return false;
    }

    // Since they are explicitly visiting /plataformas/selecciona_empresa,
    // we clear any active company in the frontend context so they can perform a clean selection,
    // and stay on this page even upon reload.
    this.sessionContext.setEmpresa(null as any);

    return true;
  }
}
