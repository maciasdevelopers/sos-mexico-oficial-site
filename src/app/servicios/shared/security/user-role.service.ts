import { Injectable } from '@angular/core';
import { UserRoleLevel, USER_ROLE_NAMES } from '../../../modelos/user-role.enum';
import { IUserRolePermissions } from '../../../interfaces/interf-user-role';

@Injectable({
  providedIn: 'root'
})
export class UserRoleService {
  private currentRoleLevel: UserRoleLevel = UserRoleLevel.OPERATOR;

  constructor() {
    this.initUserRoleFromStorage();
  }

  public initUserRoleFromStorage(): void {
    const userInfoStr = localStorage.getItem('user_info');
    if (userInfoStr) {
      try {
        const userInfo = JSON.parse(userInfoStr);
        if (userInfo && userInfo.user_nivel !== undefined) {
          this.currentRoleLevel = Number(userInfo.user_nivel) as UserRoleLevel;
          return;
        }
      } catch (e) {
        console.error('Error parsing user_info in UserRoleService', e);
      }
    }
    this.currentRoleLevel = UserRoleLevel.OPERATOR;
  }

  public getUserRoleLevel(): UserRoleLevel {
    this.initUserRoleFromStorage();
    return this.currentRoleLevel;
  }

  public setUserRoleLevel(level: UserRoleLevel): void {
    this.currentRoleLevel = level;
    const userInfoStr = localStorage.getItem('user_info');
    let userInfo: any = {};
    if (userInfoStr) {
      try {
        userInfo = JSON.parse(userInfoStr);
      } catch (e) {}
    }
    userInfo.user_nivel = level;
    localStorage.setItem('user_info', JSON.stringify(userInfo));
  }

  public getRoleName(level?: UserRoleLevel): string {
    const lvl = level ?? this.getUserRoleLevel();
    return USER_ROLE_NAMES[lvl] || 'Operator';
  }

  public isOperator(): boolean {
    return this.getUserRoleLevel() >= UserRoleLevel.OPERATOR;
  }

  public isSupervisor(): boolean {
    return this.getUserRoleLevel() >= UserRoleLevel.SUPERVISOR;
  }

  public isOwner(): boolean {
    return this.getUserRoleLevel() >= UserRoleLevel.OWNER;
  }

  public isSuperAdmin(): boolean {
    return this.getUserRoleLevel() === UserRoleLevel.SUPERADMIN;
  }

  public getRolePermissions(level?: UserRoleLevel): IUserRolePermissions {
    const lvl = level ?? this.getUserRoleLevel();
    return {
      level: lvl,
      roleName: USER_ROLE_NAMES[lvl] || 'Operator',
      canCreateEditDrafts: lvl >= UserRoleLevel.OPERATOR,
      canConsultAssignedData: lvl >= UserRoleLevel.OPERATOR,
      canAuthorizeOrReject: lvl >= UserRoleLevel.SUPERVISOR,
      canEditOrCancelPreAuthorized: lvl >= UserRoleLevel.SUPERVISOR,
      canGenerateReports: lvl >= UserRoleLevel.SUPERVISOR,
      canManagePersonnel: lvl >= UserRoleLevel.OWNER,
      canConfigureSystem: lvl >= UserRoleLevel.OWNER,
      canManageSubscription: lvl >= UserRoleLevel.OWNER,
      canProvisionClients: lvl === UserRoleLevel.SUPERADMIN,
      canPlatformSupport: lvl === UserRoleLevel.SUPERADMIN,
      canPlatformAudit: lvl === UserRoleLevel.SUPERADMIN,
      canPlatformGovernance: lvl === UserRoleLevel.SUPERADMIN
    };
  }
}
