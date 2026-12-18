import { inject } from '@angular/core';
import { CanActivateFn, Router } from '@angular/router';
import { map } from 'rxjs';
import { RelojChecadorService } from './reloj-checador.service';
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

export const relojAdminGuard: CanActivateFn = () => {
  const reloj = inject(RelojChecadorService);
  const router = inject(Router);
  return reloj.estado().pipe(
    map(response => response.puede_gestionar
      ? true
      : router.createUrlTree(['/asistencia']))
  );
};
