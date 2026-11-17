import { NextRequest } from "next/server"; import { proxy } from "@/lib/glocal-admin-proxy";
export const POST = (r: NextRequest) => proxy(r, "glocal/admin/adjust", "POST");
