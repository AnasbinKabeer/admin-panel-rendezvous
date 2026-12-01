"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { CalendarDays, CalendarPlus, Coins, House, Menu, ReceiptText, Sparkles, Store } from "lucide-react";
import type { AdminRole } from "@/lib/admin-auth";

type Item = { label: string; href: string; icon: typeof House };

const itemsByRole: Record<AdminRole, Item[]> = {
    admin: [
        { label: "Home", href: "/admin", icon: House },
        { label: "Schedule", href: "/admin/schedule", icon: CalendarDays },
        { label: "Events", href: "/admin/events", icon: CalendarPlus },
    ],
    superadmin: [
        { label: "Home", href: "/admin", icon: House },
        { label: "Schedule", href: "/admin/schedule", icon: CalendarDays },
        { label: "Events", href: "/admin/events", icon: CalendarPlus },
    ],
    glocalAdmin: [
        { label: "Overview", href: "/admin/glocal", icon: Coins },
        { label: "Activities", href: "/admin/glocal/activities", icon: Sparkles },
        { label: "History", href: "/admin/glocal/transactions", icon: ReceiptText },
    ],
    merchant: [
        { label: "Redeem", href: "/admin/glocal/merchant", icon: Store },
        { label: "Overview", href: "/admin/glocal", icon: Coins },
    ],
};

const glocalItems: Item[] = [
    { label: "Overview", href: "/admin/glocal", icon: Coins },
    { label: "Activities", href: "/admin/glocal/activities", icon: Sparkles },
    { label: "Store", href: "/admin/glocal/store", icon: Store },
    { label: "History", href: "/admin/glocal/transactions", icon: ReceiptText },
];

export default function MobileNavigation({ role, onMoreClick }: { role: AdminRole; onMoreClick: () => void }) {
    const pathname = usePathname();
    const items = role === "superadmin" && pathname.startsWith("/admin/glocal")
        ? glocalItems
        : itemsByRole[role];

    return (
        <nav aria-label="Quick navigation" className="mobile-navigation fixed inset-x-0 bottom-0 z-30 grid grid-cols-4 border-t border-slate-200/80 bg-white/95 px-2 pt-2 backdrop-blur-xl lg:hidden">
            {items.map(({ label, href, icon: Icon }) => {
                const active = pathname === href || (href !== "/admin" && href !== "/admin/glocal" && pathname.startsWith(`${href}/`));
                return (
                    <Link key={href} href={href} aria-current={active ? "page" : undefined} className={`flex min-h-12 flex-col items-center justify-center gap-1 rounded-xl text-[10px] font-semibold transition ${active ? "text-emerald-700" : "text-slate-500"}`}>
                        <Icon size={20} strokeWidth={active ? 2.2 : 1.8} />
                        <span>{label}</span>
                    </Link>
                );
            })}
            <button type="button" onClick={onMoreClick} className="flex min-h-12 flex-col items-center justify-center gap-1 rounded-xl text-[10px] font-semibold text-slate-500" aria-label="Open all admin sections">
                <Menu size={20} />
                <span>More</span>
            </button>
        </nav>
    );
}
