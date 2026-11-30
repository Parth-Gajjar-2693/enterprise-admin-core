export function hasPermission(
  grantedPermissions: readonly string[],
  requiredPermission: string,
): boolean {
  return (
    grantedPermissions.includes('*') ||
    grantedPermissions.includes(requiredPermission)
  );
}

export function hasAnyPermission(
  grantedPermissions: readonly string[],
  requiredPermissions: readonly string[],
): boolean {
  return requiredPermissions.some((permission) =>
    hasPermission(grantedPermissions, permission),
  );
}