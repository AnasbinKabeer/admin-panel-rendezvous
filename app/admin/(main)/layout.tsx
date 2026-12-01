import AdminShell from "@/components/layout/AdminShell";
import { requireAdminRole } from "@/lib/admin-auth";

export default async function MainAdminLayout({ children }: Readonly<{ children: React.ReactNode }>) {
    const role = await requireAdminRole(["admin", "superadmin"]);
    return <AdminShell role={role}>{children}</AdminShell>;
}
