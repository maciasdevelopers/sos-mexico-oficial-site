import { Injectable } from '@angular/core';
import { CanActivate, Router, RouterStateSnapshot, ActivatedRouteSnapshot } from '@angular/router';
import { Observable, of } from 'rxjs';
import { map, take } from 'rxjs/operators';
import { GuardGuard } from '../../shared/security/guard.guard';
import { SessionContextService } from '../../shared/security/session-context';

@Injectable()
export class AdminGuardService implements CanActivate {

  constructor(
    private authGuard:GuardGuard,
    private sessionContext: SessionContextService,
    private router: Router
  ) {}

  canActivate(route: ActivatedRouteSnapshot, state: RouterStateSnapshot): Observable<boolean>{
    const es_admin_emp = this.sessionContext.empresa_data?.es_administradora;
    const tiene_sesion_local = localStorage.length > 0;

    if (!tiene_sesion_local || !es_admin_emp) {
      this.router.navigate(['/']);
      return of(false);
    }

    return this.sessionContext.canManageSettings$.pipe(
      take(1), // Se completa inmediatamente tras recibir el primer valor
      map(esAdmin => {
        if (esAdmin) {
          return true;
        } else {
          this.router.navigate(['/plataformas/home']);
          return false;
        }
      })
    );
  }

}
