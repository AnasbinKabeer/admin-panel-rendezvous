import { NextRequest } from "next/server";
import { adminBackendRequest } from "@/lib/adminBackend";

export async function POST(request: NextRequest) {
    try {
        const body = await request.json();

        if (
            typeof body.jamiaNo !== "string" ||
            !body.jamiaNo.trim() ||
            typeof body.purpose !== "string" ||
            !body.purpose.trim() ||
            body.purpose.trim().length > 180 ||
            !Number.isInteger(Number(body.amount)) ||
            Number(body.amount) <= 0 ||
            !body.idempotencyKey
        ) {
            return Response.json(
                {
                    success: false,
                    message: "Valid Jamia number, purchase purpose, amount and idempotency key are required",
                },
                { status: 400 }
            );
        }

        return adminBackendRequest(
            "/glocal/merchant/redeem",
            {
                jamiaNo: body.jamiaNo.trim(),
                purpose: body.purpose.trim(),
                amount: Number(body.amount),
                idempotencyKey: body.idempotencyKey,
            }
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
