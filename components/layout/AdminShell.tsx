"use client";

import { useState } from "react";
import AdminHeader from "@/components/layout/AdminHeader";
import AdminSidebar from "@/components/layout/AdminSidebar";
import MobileNavigation from "@/components/layout/MobileNavigation";
import type { AdminRole } from "@/lib/admin-auth";

export default function AdminShell({ children, role }: Readonly<{ children: React.ReactNode; role: AdminRole }>) {
    const [sidebarOpen, setSidebarOpen] = useState(false);

    return (
        <div className="min-h-screen">
            <AdminSidebar open={sidebarOpen} onClose={() => setSidebarOpen(false)} role={role} />
            <div className="min-h-screen min-w-0 bg-[#f7f8fa] pb-[calc(5rem+env(safe-area-inset-bottom))] lg:pb-0 lg:pl-[286px]">
                <AdminHeader onMenuClick={() => setSidebarOpen(true)} />
                <div className="min-h-screen min-w-0">{children}</div>
            </div>
            <MobileNavigation role={role} onMoreClick={() => setSidebarOpen(true)} />
        </div>
    );
}
