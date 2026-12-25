import type { AuthUser } from "@/types/auth";

const adminRoleID = "ddb8e1b1-f6c6-11f1-9d33-744ca147b89b";

export function isAdminUser(user: AuthUser) {
  return (
    user.role.trim().toLowerCase() === "admin" || user.role_id === adminRoleID
  );
}

export function dashboardPathFor(user: AuthUser) {
  return isAdminUser(user) ? "/admin" : "/dashboard";
}
