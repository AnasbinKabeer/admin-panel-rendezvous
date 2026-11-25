import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import AdminShell from "@/components/layout/AdminShell";

export default async function AdminAuthGate({
    children,
}: Readonly<{ children: React.ReactNode }>) {
    const token = (await cookies()).get("admin_token")?.value;

    if (!token) redirect("/login");

    return <AdminShell>{children}</AdminShell>;
}
