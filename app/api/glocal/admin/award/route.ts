import { NextRequest } from "next/server";
import { proxy } from "@/lib/glocal-admin-proxy";

export const POST = (request: NextRequest) =>
    proxy(request, "glocal/admin/award", "POST");
