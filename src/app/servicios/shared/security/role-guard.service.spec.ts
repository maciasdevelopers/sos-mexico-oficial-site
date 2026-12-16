import { TestBed } from '@angular/core/testing';
import { Router } from '@angular/router';
import { provideZonelessChangeDetection } from '@angular/core';
import { RoleGuardService } from './role-guard.service';
import { UserRoleService } from './user-role.service';
import { UserRoleLevel } from '../../../modelos/user-role.enum';

describe('RoleGuardService', () => {
  let service: RoleGuardService;
  let userRoleService: UserRoleService;
  let router: Router;

  beforeEach(() => {
    TestBed.configureTestingModule({
      providers: [
        RoleGuardService,
        UserRoleService,
        provideZonelessChangeDetection(),
        {
          provide: Router,
          useValue: jasmine.createSpyObj('Router', ['navigate'])
        }
      ]
    });
    service = TestBed.inject(RoleGuardService);
    userRoleService = TestBed.inject(UserRoleService);
    router = TestBed.inject(Router);
    localStorage.clear();
  });

  afterEach(() => {
    localStorage.clear();
  });

  it('should be created', () => {
    expect(service).toBeTruthy();
  });

  it('should allow access if user meets minimum role level', () => {
    userRoleService.setUserRoleLevel(UserRoleLevel.OWNER);
    const route = { data: { minLevel: UserRoleLevel.SUPERVISOR } } as any;

    const canActivate = service.canActivate(route, {} as any);
    expect(canActivate).toBeTrue();
  });

  it('should deny access and navigate if user is below minimum role level', () => {
    userRoleService.setUserRoleLevel(UserRoleLevel.OPERATOR);
    const route = { data: { minLevel: UserRoleLevel.OWNER } } as any;

    const canActivate = service.canActivate(route, {} as any);
    expect(canActivate).toBeFalse();
    expect(router.navigate).toHaveBeenCalledWith(['/permission_denied']);
  });

  it('should allow access if exact required role matches', () => {
    userRoleService.setUserRoleLevel(UserRoleLevel.SUPERADMIN);
    const route = { data: { requiredRole: UserRoleLevel.SUPERADMIN } } as any;

    const canActivate = service.canActivate(route, {} as any);
    expect(canActivate).toBeTrue();
  });
});
