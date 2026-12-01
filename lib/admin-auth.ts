import { createHmac, timingSafeEqual } from "node:crypto";
import { cookies } from "next/headers";
import { redirect } from "next/navigation";

export type AdminRole = "merchant" | "glocalAdmin" | "admin" | "superadmin";
type RoleDescriptor = string | { name?: string; slug?: string };
type AdminIdentity = {
    role?: RoleDescriptor;
    roles?: RoleDescriptor[];
    roleName?: string;
    role_name?: string;
    userType?: string;
    user_type?: string;
    type?: string;
};

const normalizeRole = (value: unknown): AdminRole | null => {
    if (typeof value !== "string") return null;
    const normalized = value.toLowerCase().replace(/[^a-z]/g, "");
    if (normalized === "merchant") return "merchant";
    if (normalized === "glocaladmin") return "glocalAdmin";
    if (normalized === "admin") return "admin";
    if (normalized === "superadmin") return "superadmin";
    return null;
};

export function roleFromAdmin(value: unknown): AdminRole | null {
    if (!value || typeof value !== "object") return null;
    const admin = value as AdminIdentity;
    const primaryRole = typeof admin.role === "string"
        ? admin.role
        : admin.role?.name ?? admin.role?.slug;
    const assignedRole = admin.roles?.[0];
    const listedRole = typeof assignedRole === "string"
        ? assignedRole
        : assignedRole?.name ?? assignedRole?.slug;
    const roleValue = primaryRole ?? listedRole ?? admin.roleName ??
        admin.role_name ?? admin.userType ?? admin.user_type ?? admin.type;
    return normalizeRole(roleValue);
}

export function signAdminRole(token: string, role: AdminRole) {
    return createHmac("sha256", token).update(`admin-role:${role}`).digest("hex");
}

export async function getSessionRole(): Promise<AdminRole | null> {
    const cookieStore = await cookies();
    const token = cookieStore.get("admin_token")?.value;
    const role = normalizeRole(cookieStore.get("admin_role")?.value);
    const signature = cookieStore.get("admin_role_sig")?.value;
    if (!token || !role || !signature) return null;

    const expected = signAdminRole(token, role);
    const suppliedBuffer = Buffer.from(signature, "hex");
    const expectedBuffer = Buffer.from(expected, "hex");
    if (suppliedBuffer.length !== expectedBuffer.length || !timingSafeEqual(suppliedBuffer, expectedBuffer)) {
        return null;
    }
    return role;
}

export async function requireAdminRole(allowed: AdminRole[]) {
    const role = await getSessionRole();
    if (!role) redirect("/login");
    if (!allowed.includes(role)) redirect(roleHome(role));
    return role;
}

export function roleHome(role: AdminRole) {
    if (role === "merchant") return "/admin/glocal/merchant";
    if (role === "glocalAdmin") return "/admin/glocal";
    return "/admin";
}
