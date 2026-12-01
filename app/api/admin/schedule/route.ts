
import { cookies } from "next/headers";
import { NextRequest, NextResponse } from "next/server";
import { backendApiUrl } from "@/lib/backend-api";
import { requireAdminApiRole } from "@/lib/admin-api-auth";

async function handler(request: NextRequest) {
    try {
        const denied = await requireAdminApiRole(["admin", "superadmin"]);
        if (denied) return denied;
        const token = (await cookies()).get("admin_token")?.value;
        if (!token) {
            return NextResponse.json({ success: false, message: "Unauthorized" }, { status: 401 });
        }

        const response = await fetch(
            backendApiUrl("schedule"),
            {
                method: request.method,
                headers: {
                    "Content-Type": "application/json",
                    Authorization: `Bearer ${token}`,
                    Cookie: `admin_token=${token}`,
                },
                body: ["GET", "HEAD"].includes(request.method)
                    ? undefined
                    : await request.text(),
                cache: "no-store",
            }
        );

        const data = await response.text();

        return new NextResponse(data, {
            status: response.status,
            headers: {
                "Content-Type":
                    response.headers.get("content-type") ||
                    "application/json",
            },
        });
    } catch (error) {
        console.error("Schedule proxy:", error);

        return NextResponse.json(
            {
                success: false,
                message: error instanceof Error
                    ? error.message
                    : "Backend connection failed",
            },
            { status: 502 }
        );
    }
}

export const GET = handler;
export const POST = handler;
export const PUT = handler;
export const PATCH = handler;
export const DELETE = handler;
