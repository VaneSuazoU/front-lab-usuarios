export const ROLES = {
  ADMIN: 'ADMIN',
  TECH: 'TECH',
  VIEWER: 'VIEWER'
} as const;

export type RoleKey = keyof typeof ROLES;
export type RoleValue = typeof ROLES[RoleKey];
