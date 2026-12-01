import { NextRequest } from "next/server";
import { proxy } from "@/lib/glocal-admin-proxy";

export const GET = (request: NextRequest) =>
    proxy(request, "glocal/admin/award/students");
