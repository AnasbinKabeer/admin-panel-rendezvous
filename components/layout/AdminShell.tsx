"use client";

import { useState } from "react";
import AdminHeader from "@/components/layout/AdminHeader";
import AdminSidebar from "@/components/layout/AdminSidebar";

export default function AdminShell({ children }: Readonly<{ children: React.ReactNode }>) {
    const [sidebarOpen, setSidebarOpen] = useState(false);

    return (
        <div className="min-h-screen">
            <AdminSidebar open={sidebarOpen} onClose={() => setSidebarOpen(false)} />
            <div className="min-h-screen min-w-0 bg-[#f7f8fa] lg:pl-[286px]">
                <AdminHeader onMenuClick={() => setSidebarOpen(true)} />
                <div className="min-h-screen min-w-0">{children}</div>
            </div>
        </div>
    );
}
