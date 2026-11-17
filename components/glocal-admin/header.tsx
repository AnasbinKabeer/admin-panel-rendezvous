"use client";

import { usePathname } from "next/navigation";
import { Bell, ChevronRight, CircleUserRound } from "lucide-react";

const pageNames: Record<string, string> = {
    "/admin/glocal": "Overview",
    "/admin/glocal/activities": "Activities",
    "/admin/glocal/wallets": "Student Wallets",
    "/admin/glocal/transactions": "Transactions",
    "/admin/glocal/merchant": "Merchant",
};

export function GlocalHeader() {
    const pathname = usePathname();

    const currentPage =
        pageNames[pathname] ||
        Object.entries(pageNames)
            .filter(([path]) => path !== "/admin/glocal" && pathname.startsWith(path + "/"))
            .sort((a, b) => b[0].length - a[0].length)[0]?.[1] ||
        "Glocal Admin";

    return (
        <header className="sticky top-0 z-30 flex h-[76px] items-center justify-between border-b border-gray-200 bg-white/90 px-5 backdrop-blur-xl sm:px-8">
            <div>
                <div className="flex items-center gap-2 text-xs text-gray-400">
                    Rendezvous
                    <ChevronRight size={13} />
                    Glocal
                    <ChevronRight size={13} />
                    <span className="font-semibold text-[#183C30]">
                        {currentPage}
                    </span>
                </div>

                <h2 className="mt-1 text-lg font-bold text-[#183C30]">
                    {currentPage}
                </h2>
            </div>

            <div className="flex items-center gap-3">
                <button className="relative rounded-xl border border-gray-200 p-2.5 text-gray-600 hover:bg-gray-50">
                    <Bell size={19} />
                </button>

                <div className="hidden h-9 w-px bg-gray-200 sm:block" />

                <div className="flex items-center gap-2">
                    <div className="hidden text-right sm:block">
                        <p className="text-xs font-bold text-gray-800">
                            Glocal Admin
                        </p>
                        <p className="text-[10px] text-gray-400">
                            Administrator
                        </p>
                    </div>

                    <div className="rounded-full bg-[#E7F0E9] p-2.5 text-[#183C30]">
                        <CircleUserRound size={20} />
                    </div>
                </div>
            </div>
        </header>
    );
}