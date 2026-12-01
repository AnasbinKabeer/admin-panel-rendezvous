import { cookies } from "next/headers";
import { NextRequest, NextResponse } from "next/server";
import { backendApiUrl } from "@/lib/backend-api";
import { requireAdminApiRole } from "@/lib/admin-api-auth";

async function proxy(request: NextRequest, context: RouteContext<"/api/store/admin/products/[id]">, method: "PUT" | "DELETE") {
    try {
        const denied = await requireAdminApiRole(["glocalAdmin", "superadmin"]);
        if (denied) return denied;
        const token = (await cookies()).get("admin_token")?.value;
        if (!token) return NextResponse.json({ success: false, message: "Admin session expired" }, { status: 401 });

        const { id } = await context.params;
        const upstream = await fetch(backendApiUrl(`store/admin/products/${encodeURIComponent(id)}`), {
            method,
            headers: { Authorization: `Bearer ${token}`, ...(method === "PUT" ? { "Content-Type": "application/json" } : {}) },
            body: method === "PUT" ? await request.text() : undefined,
            cache: "no-store",
        });
        return new NextResponse(await upstream.text(), {
            status: upstream.status,
            headers: { "Content-Type": upstream.headers.get("content-type") || "application/json", "Cache-Control": "no-store" },
        });
    } catch (error) {
        console.error("Store product update proxy:", error);
        return NextResponse.json({ success: false, message: "Store backend unavailable" }, { status: 502 });
    }
}

export const PUT = (request: NextRequest, context: RouteContext<"/api/store/admin/products/[id]">) => proxy(request, context, "PUT");
export const DELETE = (request: NextRequest, context: RouteContext<"/api/store/admin/products/[id]">) => proxy(request, context, "DELETE");
