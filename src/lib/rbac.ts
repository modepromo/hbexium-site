import type { Role } from "@prisma/client";

export const roleRank: Record<Role, number> = {
	CLIENT: 1,
	STAFF: 5,
	ADMIN: 8,
	SUPER_ADMIN: 10,
};

export function canAccessAdmin(role?: Role) {
	return role === "ADMIN" || role === "SUPER_ADMIN";
}

export function canAccessStaff(role?: Role) {
	return role === "STAFF" || canAccessAdmin(role);
}