
import { Suspense } from "react";
import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import DashboardClient from "@/components/dashboard/DashboardClient";
import { backendApiUrl } from "@/lib/backend-api";
import { requireAdminRole } from "@/lib/admin-auth";
import type { DashboardData } from "@/components/dashboard/DashboardClient";

async function DashboardContent() {
    const role = await requireAdminRole(["admin", "superadmin"]);
    const cookieStore = await cookies();
    const token = cookieStore.get("admin_token")?.value;

    if (!token) {
        redirect("/login");
    }

    let dashboardData: DashboardData | null = null;
    let errorMessage: string | null = null;
    let shouldRedirect = false;

    try {
        const response = await fetch(
            backendApiUrl("admin/dashboard"),
            {
                headers: {
                    Authorization: `Bearer ${token}`,
                },
                cache: "no-store",
            }
        );

        if (response.status === 401 || response.status === 403) {
            shouldRedirect = true;
        } else if (!response.ok) {
            errorMessage = "Unable to load dashboard statistics.";
        } else {
            const result = await response.json();
            dashboardData = result.data as DashboardData;
        }
    } catch (error) {
        console.error("Dashboard API:", error);
        errorMessage = "Cannot connect to the backend API.";
    }

    if (shouldRedirect) redirect("/login");
    return <DashboardClient dashboardData={dashboardData} error={errorMessage} role={role} />;
}

function DashboardSkeleton() {
    return (
        <div className="space-y-6 p-5 sm:p-7 lg:p-9 animate-pulse">
            <div className="h-9 w-56 rounded-xl bg-slate-200" />
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                {[1, 2, 3].map((item) => (
                    <div
                        key={item}
                        className="h-32 rounded-2xl bg-slate-200"
                    />
                ))}
            </div>
            <div className="h-64 rounded-2xl bg-slate-200" />
        </div>
    );
}

export default function DashboardPage() {
    return (
        <Suspense fallback={<DashboardSkeleton />}>
            <DashboardContent />
        </Suspense>
    );
}
