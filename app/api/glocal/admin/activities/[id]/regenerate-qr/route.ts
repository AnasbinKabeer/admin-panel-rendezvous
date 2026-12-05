import { NextRequest } from "next/server";
import { proxy } from "@/lib/glocal-admin-proxy";

export async function POST(
    request: NextRequest,
    { params }: { params: Promise<{ id: string }> }
) {
    const { id } = await params;
    return proxy(request, `glocal/admin/activities/${id}/regenerate-qr`, "POST");
}
