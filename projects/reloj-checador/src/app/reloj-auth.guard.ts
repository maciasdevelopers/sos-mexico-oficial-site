import { inject } from '@angular/core';
import { CanActivateFn, Router } from '@angular/router';
import { RelojAuthService } from './reloj-auth.service';

export const relojAuthGuard: CanActivateFn = () => {
  const auth = inject(RelojAuthService);
  const router = inject(Router);
  return auth.isAuthenticated ? true : router.createUrlTree(['/login']);
};

export const relojLoginGuard: CanActivateFn = () => {
  const auth = inject(RelojAuthService);
  const router = inject(Router);
  return auth.isAuthenticated ? router.createUrlTree(['/']) : true;
};
