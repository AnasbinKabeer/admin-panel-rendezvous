import { requireAdminRole } from "@/lib/admin-auth";

export default async function GlocalAwardsLayout({ children }: Readonly<{ children: React.ReactNode }>) {
    await requireAdminRole(["glocalAdmin", "superadmin"]);
    return children;
}
