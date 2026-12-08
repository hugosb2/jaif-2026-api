function iso(value) {
  if (!value) return null;
  if (typeof value === "string") return value;
  return value.toISOString();
}

export function userView(user) {
  return {
    id: user.id,
    name: user.name,
    email: user.email,
    role: user.role,
    active: user.active,
    lastLoginAt: iso(user.lastLoginAt),
    createdAt: iso(user.createdAt),
    updatedAt: iso(user.updatedAt),
  };
}
