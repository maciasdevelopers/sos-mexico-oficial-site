import { TestBed } from '@angular/core/testing';
import { provideZonelessChangeDetection } from '@angular/core';
import { UserRoleService } from './user-role.service';
import { UserRoleLevel } from '../../../modelos/user-role.enum';

describe('UserRoleService', () => {
  let service: UserRoleService;

  beforeEach(() => {
    localStorage.clear();
    TestBed.configureTestingModule({
      providers: [
        UserRoleService,
        provideZonelessChangeDetection()
      ]
    });
    service = TestBed.inject(UserRoleService);
  });

  afterEach(() => {
    localStorage.clear();
  });

  it('should be created', () => {
    expect(service).toBeTruthy();
  });

  it('should default to OPERATOR level if localStorage is empty', () => {
    expect(service.getUserRoleLevel()).toBe(UserRoleLevel.OPERATOR);
    expect(service.getRoleName()).toBe('Operator');
  });

  it('should set and retrieve role level correctly', () => {
    service.setUserRoleLevel(UserRoleLevel.OWNER);
    expect(service.getUserRoleLevel()).toBe(UserRoleLevel.OWNER);
    expect(service.getRoleName()).toBe('Owner');
    expect(service.isOwner()).toBeTrue();
  });

  it('should verify permissions hierarchy for Operator', () => {
    service.setUserRoleLevel(UserRoleLevel.OPERATOR);
    const permissions = service.getRolePermissions();
    expect(permissions.canCreateEditDrafts).toBeTrue();
    expect(permissions.canAuthorizeOrReject).toBeFalse();
    expect(permissions.canManagePersonnel).toBeFalse();
    expect(permissions.canProvisionClients).toBeFalse();
  });

  it('should verify permissions hierarchy for Supervisor', () => {
    service.setUserRoleLevel(UserRoleLevel.SUPERVISOR);
    const permissions = service.getRolePermissions();
    expect(permissions.canCreateEditDrafts).toBeTrue();
    expect(permissions.canAuthorizeOrReject).toBeTrue();
    expect(permissions.canGenerateReports).toBeTrue();
    expect(permissions.canManagePersonnel).toBeFalse();
  });

  it('should verify permissions hierarchy for Owner', () => {
    service.setUserRoleLevel(UserRoleLevel.OWNER);
    const permissions = service.getRolePermissions();
    expect(permissions.canAuthorizeOrReject).toBeTrue();
    expect(permissions.canManagePersonnel).toBeTrue();
    expect(permissions.canConfigureSystem).toBeTrue();
    expect(permissions.canManageSubscription).toBeTrue();
    expect(permissions.canProvisionClients).toBeFalse();
  });

  it('should verify permissions hierarchy for SuperAdmin', () => {
    service.setUserRoleLevel(UserRoleLevel.SUPERADMIN);
    const permissions = service.getRolePermissions();
    expect(permissions.canManagePersonnel).toBeTrue();
    expect(permissions.canProvisionClients).toBeTrue();
    expect(permissions.canPlatformSupport).toBeTrue();
    expect(permissions.canPlatformGovernance).toBeTrue();
  });
});
