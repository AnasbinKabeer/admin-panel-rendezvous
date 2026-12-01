import { requireAdminRole } from "@/lib/admin-auth";

export default async function StoreManagementLayout({ children }: Readonly<{ children: React.ReactNode }>) {
    await requireAdminRole(["glocalAdmin", "superadmin"]);
    return children;
}
