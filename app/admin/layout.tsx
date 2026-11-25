import { Suspense } from "react";
import AdminAuthGate from "@/components/layout/AdminAuthGate";

function AdminLoading() {
    return (
        <main className="flex min-h-screen items-center justify-center bg-[#f7f8fa]">
            <p className="text-sm font-medium text-emerald-800">Loading your workspace…</p>
        </main>
    );
}

export default function AdminLayout({
    children,
}: Readonly<{ children: React.ReactNode }>) {
    return (
        <Suspense fallback={<AdminLoading />}>
            <AdminAuthGate>{children}</AdminAuthGate>
        </Suspense>
    );
}
