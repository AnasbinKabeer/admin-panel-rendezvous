import { requireAdminRole } from "@/lib/admin-auth";

export default async function GlocalWalletsLayout({ children }: Readonly<{ children: React.ReactNode }>) {
    await requireAdminRole(["superadmin"]);
    return children;
}
