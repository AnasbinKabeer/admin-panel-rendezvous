import { requireAdminRole } from "@/lib/admin-auth";

export default async function GlocalActivitiesLayout({ children }: Readonly<{ children: React.ReactNode }>) {
    await requireAdminRole(["glocalAdmin", "superadmin"]);
    return children;
}
