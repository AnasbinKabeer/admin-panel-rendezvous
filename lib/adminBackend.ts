
import { cookies } from "next/headers";
import { NextResponse } from "next/server";
import { backendApiUrl } from "@/lib/backend-api";
import { requireAdminApiRole } from "@/lib/admin-api-auth";

export async function adminBackendRequest(
    endpoint: string,
    body: Record<string, unknown>,
    allowedRoles: ("merchant" | "glocalAdmin" | "admin" | "superadmin")[] = ["merchant", "superadmin"]
) {
    try {
        const denied = await requireAdminApiRole(allowedRoles);
        if (denied) return denied;
        const cookieStore = await cookies();
        const token = cookieStore.get("admin_token")?.value;

        if (!token) {
            return NextResponse.json(
                {
                    success: false,
                    message: "Admin session expired. Please log in again.",
                },
                { status: 401 }
            );
        }

        const response = await fetch(
            backendApiUrl(endpoint),
            {
                method: "POST",
                headers: {
                    "Content-Type": "application/json",
                    Authorization: `Bearer ${token}`,
                },
                body: JSON.stringify(body),
                cache: "no-store",
            }
        );

        const data = await response.json().catch(() => ({
            success: false,
            message: "Invalid response from backend",
        }));

        return NextResponse.json(data, {
            status: response.status,
        });
    } catch (error) {
        console.error("Admin backend proxy error:", error);

        return NextResponse.json(
            {
                success: false,
                message: "Unable to connect to backend",
            },
            { status: 500 }
        );
    }
}
