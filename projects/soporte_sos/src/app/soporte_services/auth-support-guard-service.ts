import { Injectable } from '@angular/core';
import { CanActivate, Router, RouterStateSnapshot, ActivatedRouteSnapshot } from '@angular/router';

@Injectable({
  providedIn: 'root'
})
export class AuthSupportGuardService implements CanActivate {

  constructor(
    //private sessionContext: SessionContextService,
    private router: Router
  ) {}

  canActivate(route: ActivatedRouteSnapshot, state: RouterStateSnapshot): boolean {
    const isLoggedIn = localStorage.length > 0;
    //const hasCompany = !!this.sessionContext.empresa_data;

    if (!isLoggedIn) {
      this.router.navigate(['/']);
      return false;
    }

    return true;
  }
}
