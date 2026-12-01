import { cookies } from "next/headers";
import { NextRequest, NextResponse } from "next/server";
import { backendApiUrl } from "@/lib/backend-api";
import { requireAdminApiRole } from "@/lib/admin-api-auth";

async function proxy(request: NextRequest) {
    try {
        const denied = await requireAdminApiRole(["admin", "superadmin"]);
        if (denied) return denied;
        const token = (await cookies()).get("admin_token")?.value;
        if (!token) return NextResponse.json({ success: false, message: "Unauthorized" }, { status: 401 });

        const response = await fetch(backendApiUrl("admin/events"), {
            method: request.method,
            headers: {
                "Content-Type": "application/json",
                Authorization: `Bearer ${token}`,
            },
            body: request.method === "GET" ? undefined : await request.text(),
            cache: "no-store",
        });
        return new NextResponse(await response.text(), {
            status: response.status,
            headers: { "Content-Type": response.headers.get("content-type") || "application/json" },
        });
    } catch (error) {
        console.error("Admin events proxy:", error);
        return NextResponse.json({ success: false, message: "Backend connection failed" }, { status: 502 });
    }
}

export const GET = proxy;
export const POST = proxy;
