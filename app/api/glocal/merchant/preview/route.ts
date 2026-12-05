import { NextRequest } from "next/server";
import { adminBackendRequest } from "@/lib/adminBackend";

export async function POST(request: NextRequest) {
    try {
        const body = await request.json();

        if (typeof body.jamiaNo !== "string" || !body.jamiaNo.trim()) {
            return Response.json(
                {
                    success: false,
                    message: "Jamia number is required",
                },
                { status: 400 }
            );
        }

        return adminBackendRequest(
            "/glocal/merchant/preview",
            { jamiaNo: body.jamiaNo.trim() }
        );
    } catch {
        return Response.json(
            {
                success: false,
                message: "Invalid request",
            },
            { status: 400 }
        );
    }
}
