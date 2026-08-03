import { Injectable } from '@angular/core';
import {CanActivate, Router, RouterStateSnapshot, ActivatedRouteSnapshot} from '@angular/router';
import { GuardGuard } from './guard.guard';
import { SessionContextService } from './session-context';

@Injectable()
export class AuthGuardService implements CanActivate {

  constructor(
    private authGuard:GuardGuard,
    private sessionContext: SessionContextService,
    private router: Router
  ) {}

  get empresa$() {
    return this.sessionContext.empresa$();
  }

  canActivate(route: ActivatedRouteSnapshot, state: RouterStateSnapshot): boolean | Promise<boolean>{
    const isLoggedIn = false; // ... your login logic here
    const countLocalStorage = localStorage.length;
    const countSessionStorage = sessionStorage.length;
    //console.log(countLocalStorage+" "+countSessionStorage);
    //console.log(userLogin);

    if (localStorage.length > 0 && this.empresa$) {
      return true;
    } else {
      this.router.navigate(['/']);
      return false;
    }
  }
}
