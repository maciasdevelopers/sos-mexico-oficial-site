export enum UserRoleLevel {
  OPERATOR = 1,
  SUPERVISOR = 2,
  OWNER = 3,
  SUPERADMIN = 4
}

export const USER_ROLE_NAMES: Record<UserRoleLevel, string> = {
  [UserRoleLevel.OPERATOR]: 'Operator',
  [UserRoleLevel.SUPERVISOR]: 'Supervisor',
  [UserRoleLevel.OWNER]: 'Owner',
  [UserRoleLevel.SUPERADMIN]: 'SuperAdmin'
};
