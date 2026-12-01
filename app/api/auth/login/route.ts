import { NextRequest, NextResponse } from "next/server";
import { backendApiUrl } from "@/lib/backend-api";
import { roleFromAdmin, roleHome, signAdminRole } from "@/lib/admin-auth";

export async function POST(request: NextRequest) {
    try {
        const { email, password } = await request.json();

        if (!email || !password) {
            return NextResponse.json(
                { success: false, message: "Email and password are required" },
                { status: 400 }
            );
        }

        const response = await fetch(backendApiUrl("admin/login"), {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({ email, password }),
            cache: "no-store",
        });

        const result = await response.json();

        if (!response.ok || !result.success || !result.token) {
            return NextResponse.json(
                {
                    success: false,
                    message: result.message || "Login failed",
                },
                { status: response.status || 401 }
            );
        }

        const admin = result.admin ?? result.user ?? result.data?.admin ??
            (result.role ? { role: result.role } : null);
        const role = roleFromAdmin(admin);
        if (!role) {
            return NextResponse.json(
                { success: false, message: "This account does not have a supported admin portal role." },
                { status: 403 }
            );
        }

        const res = NextResponse.json({
            success: true,
            message: "Login successful",
            admin,
            role,
            redirectTo: roleHome(role),
        });

        const cookieOptions = {
            httpOnly: true,
            secure: process.env.NODE_ENV === "production",
            sameSite: "lax" as const,
            path: "/",
            maxAge: 8 * 60 * 60,
        };
        res.cookies.set("admin_token", result.token, cookieOptions);
        res.cookies.set("admin_role", role, cookieOptions);
        res.cookies.set("admin_role_sig", signAdminRole(result.token, role), cookieOptions);

        return res;
    } catch (error) {
        console.error("Admin login API:", error);

        return NextResponse.json(
            { success: false, message: "Unable to connect to the backend" },
            { status: 500 }
        );
    }
}
