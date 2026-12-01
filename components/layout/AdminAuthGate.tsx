import { redirect } from "next/navigation";
import { getSessionRole } from "@/lib/admin-auth";

export default async function AdminAuthGate({
    children,
}: Readonly<{ children: React.ReactNode }>) {
    const role = await getSessionRole();

    if (!role) redirect("/login");

    return children;
}
