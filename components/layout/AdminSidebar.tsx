"use client";

import Image from "next/image";
import Link from "next/link";
import { usePathname } from "next/navigation";
import {
    House,
    Megaphone,
    CalendarDays,
    CalendarPlus,
    Radio,
    Coins,
    Wallet,
    ReceiptText,
    Store,
    Sparkles,
    LogOut,
    X,
} from "lucide-react";
import { useRouter } from "next/navigation";
import { apiFetch } from "@/lib/api";
import type { AdminRole } from "@/lib/admin-auth";

const navigation = [
    {
        title: "WORKSPACE",
        items: [
            { name: "Dashboard", href: "/admin", icon: House, roles: ["admin", "superadmin"] },
        ],
    },
    {
        title: "MANAGEMENT",
        items: [
            { name: "Notifications", href: "/admin/notifications", icon: Megaphone, roles: ["admin", "superadmin"] },
            { name: "App Schedule", href: "/admin/schedule", icon: CalendarDays, roles: ["admin", "superadmin"] },
            { name: "Events", href: "/admin/events", icon: CalendarPlus, roles: ["admin", "superadmin"] },
            { name: "Live management", href: "/admin/live", icon: Radio, roles: ["admin", "superadmin"] },
        ],
    },
    {
        title: "GLOCAL POINTS",
        items: [
            { name: "Overview", href: "/admin/glocal", icon: Coins, roles: ["glocalAdmin", "superadmin"] },
            { name: "Glocal Activities", href: "/admin/glocal/activities", icon: Sparkles, roles: ["glocalAdmin", "superadmin"] },
            { name: "Store products", href: "/admin/glocal/store", icon: Store, roles: ["glocalAdmin", "superadmin"] },
            { name: "Award winners", href: "/admin/glocal/awards", icon: Coins, roles: ["glocalAdmin", "superadmin"] },
            { name: "Student Wallets", href: "/admin/glocal/wallets", icon: Wallet, roles: ["superadmin"] },
            { name: "Transactions", href: "/admin/glocal/transactions", icon: ReceiptText, roles: ["glocalAdmin", "superadmin"] },
            { name: "Merchant Redemption", href: "/admin/glocal/merchant", icon: Store, roles: ["merchant", "superadmin"] },
        ],
    },
];

interface AdminSidebarProps {
    open: boolean;
    onClose: () => void;
    role: AdminRole;
}

export default function AdminSidebar({
    open,
    onClose,
    role,
}: AdminSidebarProps) {
    const pathname = usePathname();
    const router = useRouter();

    const handleLogout = async () => {
        await apiFetch("auth/logout", { method: "POST" });
        router.replace("/login");
        router.refresh();
    };

    return (
        <>
            {open && (
                <button
                    aria-label="Close sidebar"
                    onClick={onClose}
                    className="fixed inset-0 z-40 bg-black/30 lg:hidden"
                />
            )}

            <aside
                className={`fixed inset-y-0 left-0 z-50 flex w-[286px] flex-col border-r border-[#e3e7eb] bg-white text-[#16263a] transition-transform duration-200 lg:translate-x-0 ${open ? "translate-x-0" : "-translate-x-full"
                    }`}
            >
                <div className="relative flex h-[150px] shrink-0 flex-col items-center justify-center border-b border-[#e5e8ed] px-5 lg:h-[252px]">
                    <Link href="/admin" className="flex flex-col items-center text-center">
                        <div className="flex h-[64px] w-[64px] items-center justify-center overflow-hidden rounded-full bg-[#ecfbf4] lg:h-[112px] lg:w-[112px]">
                            <Image
                                src="/512X512LOGO.jpeg"
                                alt="Rendezvous logo"
                                width={112}
                                height={112}
                                className="h-full w-full object-contain"
                            />
                        </div>
                        <h1 className="mt-2 text-xl font-bold tracking-tight text-[#075b4e] lg:mt-3 lg:text-[25px]">Admin portal</h1>
                    </Link>

                    <button
                        onClick={onClose}
                        className="absolute right-3 top-3 rounded-lg p-2 text-slate-400 hover:bg-slate-100 hover:text-slate-700 lg:hidden"
                        aria-label="Close menu"
                    >
                        <X size={19} />
                    </button>
                </div>

                <nav aria-label="Admin navigation" className="flex-1 space-y-1 overflow-y-auto px-[18px] py-5">
                    {navigation.flatMap((group) => group.items).filter((item) => item.roles.includes(role)).map((item) => {
                        const Icon = item.icon;
                        const active =
                            item.href === "/admin" || item.href === "/admin/glocal"
                                ? pathname === item.href
                                : pathname === item.href ||
                                pathname.startsWith(`${item.href}/`);

                        return (
                            <Link
                                key={item.name}
                                href={item.href}
                                onClick={onClose}
                                className={`group flex min-h-11 items-center gap-3 rounded-lg px-3.5 py-2.5 text-[14px] font-medium transition ${active
                                    ? "bg-[#079b70] text-white shadow-sm"
                                    : "text-[#24344a] hover:bg-slate-100"
                                    }`}
                            >
                                <Icon size={18} strokeWidth={1.8} className={active ? "text-white" : "text-slate-400 group-hover:text-slate-700"} />
                                {item.name}
                            </Link>
                        );
                    })}
                </nav>

                <div className="flex shrink-0 items-center gap-3 border-t border-[#e5e8ed] px-4 py-4">
                    <div className="flex h-10 w-10 items-center justify-center rounded-full bg-[#d9f5e7] text-sm font-bold text-[#07825f]">{role.charAt(0).toUpperCase()}</div>
                    <div className="min-w-0 flex-1">
                        <p className="truncate text-sm font-semibold text-[#17283d]">{role === "glocalAdmin" ? "Glocal Admin" : role === "superadmin" ? "Superadmin" : role === "merchant" ? "Merchant" : "Admin"}</p>
                        <p className="text-[10px] font-semibold uppercase tracking-[0.12em] text-slate-500">{role}</p>
                    </div>
                    <button onClick={() => void handleLogout()} aria-label="Sign out" title="Sign out" className="rounded-lg bg-slate-50 p-2.5 text-slate-500 transition hover:bg-emerald-50 hover:text-emerald-700">
                        <LogOut size={17} />
                    </button>
                </div>
            </aside>
        </>
    );
}
