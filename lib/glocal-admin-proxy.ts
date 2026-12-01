import { cookies } from "next/headers";
import { NextRequest, NextResponse } from "next/server";
import { backendApiUrl } from "@/lib/backend-api";
import { requireAdminApiRole } from "@/lib/admin-api-auth";
export async function proxy(req: NextRequest, path: string, method: "GET" | "POST" = "GET") {
    try {
        const allowedRoles = path.includes("wallets") || path.includes("adjust")
            ? ["superadmin"] as const
            : ["glocalAdmin", "superadmin"] as const;
        const denied = await requireAdminApiRole([...allowedRoles]);
        if (denied) return denied;
        const token = (await cookies()).get("admin_token")?.value;
        if (!token) return NextResponse.json({ success: false, message: "Admin session expired" }, { status: 401 });
        const incoming = new URL(req.url);
        const url = new URL(backendApiUrl(path));
        url.search = incoming.search;
        const body = method === "POST" ? await req.text() : undefined;
        const upstream = await fetch(url, { method, headers: { Authorization: `Bearer ${token}`, ...(method === "POST" ? { "Content-Type": "application/json" } : {}) }, body, cache: "no-store" });
        return new NextResponse(await upstream.text(), { status: upstream.status, headers: { "Content-Type": upstream.headers.get("content-type") || "application/json", "Cache-Control": "no-store" } });
    } catch { return NextResponse.json({ success: false, message: "Glocal backend unavailable" }, { status: 502 }); }
}
