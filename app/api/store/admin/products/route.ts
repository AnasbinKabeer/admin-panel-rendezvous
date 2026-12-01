import { cookies } from "next/headers";
import { NextRequest, NextResponse } from "next/server";
import { backendApiUrl } from "@/lib/backend-api";
import { requireAdminApiRole } from "@/lib/admin-api-auth";

async function proxy(request: NextRequest, method: "GET" | "POST") {
    try {
        const denied = await requireAdminApiRole(["glocalAdmin", "superadmin"]);
        if (denied) return denied;
        const token = (await cookies()).get("admin_token")?.value;
        if (!token) return NextResponse.json({ success: false, message: "Admin session expired" }, { status: 401 });

        const upstream = await fetch(backendApiUrl("store/admin/products"), {
            method,
            headers: {
                Authorization: `Bearer ${token}`,
                ...(method === "POST" ? { "Content-Type": "application/json" } : {}),
            },
            body: method === "POST" ? await request.text() : undefined,
            cache: "no-store",
        });
        return new NextResponse(await upstream.text(), {
            status: upstream.status,
            headers: { "Content-Type": upstream.headers.get("content-type") || "application/json", "Cache-Control": "no-store" },
        });
    } catch (error) {
        console.error("Store products proxy:", error);
        return NextResponse.json({ success: false, message: "Store backend unavailable" }, { status: 502 });
    }
}

export const GET = (request: NextRequest) => proxy(request, "GET");
export const POST = (request: NextRequest) => proxy(request, "POST");
