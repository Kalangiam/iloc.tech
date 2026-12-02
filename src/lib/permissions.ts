import type { Role } from "./roles";

/** Single source of truth for who may do what. Enforced server-side in every admin page and action. */
export const permissions = {
  "catalog:read": ["support", "admin", "owner"],
  "catalog:write": ["admin", "owner"],
  "enquiries:manage": ["support", "admin", "owner"],
  "users:read": ["admin", "owner"],
  "users:manage": ["owner"],
  "audit:read": ["admin", "owner"],
  "settings:write": ["admin", "owner"],
  "reviews:manage": ["admin", "owner"],
  "coupons:manage": ["admin", "owner"],
  "orders:read": ["support", "admin", "owner"],
} as const satisfies Record<string, readonly Role[]>;

export type Permission = keyof typeof permissions;

export const can = (role: Role, p: Permission): boolean => (permissions[p] as readonly Role[]).includes(role);
