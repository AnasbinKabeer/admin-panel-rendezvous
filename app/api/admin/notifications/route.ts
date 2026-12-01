import { cookies } from "next/headers";
import { NextRequest, NextResponse } from "next/server";
import { backendApiUrl } from "@/lib/backend-api";
import { requireAdminApiRole } from "@/lib/admin-api-auth";

async function getToken() {
    const cookieStore = await cookies();
    return cookieStore.get("admin_token")?.value;
}

export async function GET() {
    try {
        const denied = await requireAdminApiRole(["admin", "superadmin"]);
        if (denied) return denied;
        const token = await getToken();

        if (!token) {
            return NextResponse.json(
                { success: false, message: "Unauthorized" },
                { status: 401 }
            );
        }

        const response = await fetch(
            backendApiUrl("admin/notifications"),
            {
                headers: { Authorization: `Bearer ${token}` },
                cache: "no-store",
            }
        );

        const result = await response.json();

        return NextResponse.json(result, {
            status: response.status,
        });
    } catch {
        return NextResponse.json(
            { success: false, message: "Backend connection failed" },
            { status: 500 }
        );
    }
}

export async function POST(request: NextRequest) {
    try {
        const denied = await requireAdminApiRole(["admin", "superadmin"]);
        if (denied) return denied;
        const token = await getToken();

        if (!token) {
            return NextResponse.json(
                { success: false, message: "Unauthorized" },
                { status: 401 }
            );
        }

        const payload = await request.json();

        const response = await fetch(
            backendApiUrl("admin/notifications/send"),
            {
                method: "POST",
                headers: {
                    Authorization: `Bearer ${token}`,
                    "Content-Type": "application/json",
                },
                body: JSON.stringify(payload),
                cache: "no-store",
            }
        );

        const result = await response.json();

        return NextResponse.json(result, {
            status: response.status,
        });
    } catch {
        return NextResponse.json(
            { success: false, message: "Backend connection failed" },
            { status: 500 }
        );
    }
}
