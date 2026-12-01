import { requireAdminRole } from "@/lib/admin-auth";

export default async function GlocalMerchantLayout({ children }: Readonly<{ children: React.ReactNode }>) {
    await requireAdminRole(["merchant", "superadmin"]);
    return children;
}
