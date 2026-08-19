import { UserRoleLevel } from '../modelos/user-role.enum';

export interface IUserRolePermissions {
  level: UserRoleLevel;
  roleName: string;
  canCreateEditDrafts: boolean;
  canConsultAssignedData: boolean;
  canAuthorizeOrReject: boolean;
  canEditOrCancelPreAuthorized: boolean;
  canGenerateReports: boolean;
  canManagePersonnel: boolean;
  canConfigureSystem: boolean;
  canManageSubscription: boolean;
  canProvisionClients: boolean;
  canPlatformSupport: boolean;
  canPlatformAudit: boolean;
  canPlatformGovernance: boolean;
}
