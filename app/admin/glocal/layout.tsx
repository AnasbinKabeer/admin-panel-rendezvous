import type { Metadata } from "next";
import AdminShell from "@/components/layout/AdminShell";
import { requireAdminRole } from "@/lib/admin-auth";

export const metadata: Metadata = {
    title: "Glocal Admin | Rendezvous",
    description: "Glocal Points Management",
};

export default async function GlocalLayout({
    children,
}: {
    children: React.ReactNode;
}) {
    const role = await requireAdminRole(["glocalAdmin", "merchant", "superadmin"]);
    return <AdminShell role={role}>{children}</AdminShell>;
}
