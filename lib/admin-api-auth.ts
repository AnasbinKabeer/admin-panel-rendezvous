import { NextResponse } from "next/server";
import { getSessionRole, type AdminRole } from "@/lib/admin-auth";

export async function requireAdminApiRole(allowed: AdminRole[]) {
    const role = await getSessionRole();
    if (!role) {
        return NextResponse.json({ success: false, message: "Admin session expired" }, { status: 401 });
    }
    if (!allowed.includes(role)) {
        return NextResponse.json({ success: false, message: "You do not have permission to perform this action" }, { status: 403 });
    }
    return null;
}
