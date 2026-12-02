/** Client-safe role definitions. Roles are NEVER accepted from client input. */
export const roles = ["customer", "student", "instructor", "support", "admin", "owner"] as const;
export type Role = (typeof roles)[number];

/** Roles that may open the admin area (Phase 5 narrows per-module permissions). */
export const staffRoles: Role[] = ["support", "admin", "owner"];
