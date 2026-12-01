
import { cookies } from "next/headers";
import { NextRequest, NextResponse } from "next/server";
import { backendApiUrl } from "@/lib/backend-api";
import { requireAdminApiRole } from "@/lib/admin-api-auth";

async function proxyRequest(
    request: NextRequest,
    context: { params: Promise<{ path: string[] }> }
) {
    try {
        const denied = await requireAdminApiRole(["admin", "superadmin"]);
        if (denied) return denied;
        const token = (await cookies()).get("admin_token")?.value;
        if (!token) {
            return NextResponse.json({ success: false, message: "Unauthorized" }, { status: 401 });
        }

        const { path } = await context.params;

        const searchParams = request.nextUrl.searchParams.toString();

        const endpoint = `${backendApiUrl(`schedule/${path.map(encodeURIComponent).join("/")}`)}${searchParams ? `?${searchParams}` : ""
            }`;

        const headers = new Headers();

        headers.set("Content-Type", "application/json");

        headers.set("Authorization", `Bearer ${token}`);
        headers.set("Cookie", `admin_token=${token}`);

        const response = await fetch(endpoint, {
            method: request.method,
            headers,
            body: ["GET", "HEAD"].includes(request.method)
                ? undefined
                : await request.text(),
            cache: "no-store",
        });

        const data = await response.text();

        return new NextResponse(data, {
            status: response.status,
            headers: {
                "Content-Type":
                    response.headers.get("content-type") || "application/json",
            },
        });
    } catch (error) {
        console.error("Schedule proxy error:", error);

        return NextResponse.json(
            { success: false, message: "Backend connection failed" },
            { status: 502 }
        );
    }
}

export const GET = proxyRequest;
export const POST = proxyRequest;
export const PUT = proxyRequest;
export const PATCH = proxyRequest;
export const DELETE = proxyRequest;
