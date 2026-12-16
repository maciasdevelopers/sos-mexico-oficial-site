import { Injectable } from '@angular/core';
import { CanActivate, ActivatedRouteSnapshot, RouterStateSnapshot, Router } from '@angular/router';
import { UserRoleService } from './user-role.service';
import { UserRoleLevel } from '../../../modelos/user-role.enum';

@Injectable({
  providedIn: 'root'
})
export class RoleGuardService implements CanActivate {
  constructor(
    private userRoleService: UserRoleService,
    private router: Router
  ) {}

  canActivate(route: ActivatedRouteSnapshot, state: RouterStateSnapshot): boolean {
    const minLevel = route.data?.['minLevel'] as UserRoleLevel;
    const requiredRole = route.data?.['requiredRole'] as UserRoleLevel;
    const userLevel = this.userRoleService.getUserRoleLevel();

    if (requiredRole !== undefined) {
      if (userLevel === requiredRole) {
        return true;
      }
    } else if (minLevel !== undefined) {
      if (userLevel >= minLevel) {
        return true;
      }
    } else {
      // Default: allow if logged in
      return true;
    }

    this.router.navigate(['/permission_denied']);
    return false;
  }
}
