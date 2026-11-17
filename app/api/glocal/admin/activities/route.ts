import { NextRequest } from "next/server"; import { proxy } from "@/lib/glocal-admin-proxy";
export const GET = (r: NextRequest) => proxy(r, "glocal/admin/activities");
export const POST = (r: NextRequest) => proxy(r, "glocal/admin/activities", "POST");
