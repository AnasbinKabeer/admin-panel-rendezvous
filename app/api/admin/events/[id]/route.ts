import { cookies } from "next/headers";
import { NextRequest, NextResponse } from "next/server";
import { backendApiUrl } from "@/lib/backend-api";
import { requireAdminApiRole } from "@/lib/admin-api-auth";

async function proxy(
    request: NextRequest,
    context: { params: Promise<{ id: string }> }
) {
    try {
        const denied = await requireAdminApiRole(["admin", "superadmin"]);
        if (denied) return denied;
        const token = (await cookies()).get("admin_token")?.value;
        if (!token) return NextResponse.json({ success: false, message: "Unauthorized" }, { status: 401 });

        const { id } = await context.params;
        const response = await fetch(backendApiUrl(`admin/events/${encodeURIComponent(id)}`), {
            method: request.method,
            headers: {
                "Content-Type": "application/json",
                Authorization: `Bearer ${token}`,
            },
            body: request.method === "DELETE" ? undefined : await request.text(),
            cache: "no-store",
        });
        return new NextResponse(await response.text(), {
            status: response.status,
            headers: { "Content-Type": response.headers.get("content-type") || "application/json" },
        });
    } catch (error) {
        console.error("Admin event proxy:", error);
        return NextResponse.json({ success: false, message: "Backend connection failed" }, { status: 502 });
    }
}

export const PUT = proxy;
export const DELETE = proxy;
