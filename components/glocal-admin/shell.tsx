
"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import {
    LayoutDashboard,
    CalendarDays,
    Wallet,
    ReceiptText,
    Store,
    Coins,
    Menu,
    X,
    ChevronRight,
    LogOut,
    ExternalLink,
} from "lucide-react";
import { useState } from "react";

const navigation = [
    {
        title: "Overview",
        items: [
            {
                name: "Dashboard",
                href: "/admin/glocal",
                icon: LayoutDashboard,
            },
        ],
    },
    {
        title: "Management",
        items: [
            {
                name: "Activities",
                href: "/admin/glocal/activities",
                icon: CalendarDays,
            },
            {
                name: "Student Wallets",
                href: "/admin/glocal/wallets",
                icon: Wallet,
            },
            {
                name: "Transactions",
                href: "/admin/glocal/transactions",
                icon: ReceiptText,
            },
        ],
    },
    {
        title: "Operations",
        items: [
            {
                name: "Merchant Redemption",
                href: "/admin/glocal/merchant",
                icon: Store,
            },
        ],
    },
];

export function GlocalSidebar() {
    const pathname = usePathname();
    const [mobileOpen, setMobileOpen] = useState(false);

    const closeMobile = () => setMobileOpen(false);

    const sidebarContent = (
        <div className="flex h-full flex-col bg-[#102c23] text-white">
            {/* Brand */}
            <div className="flex h-20 items-center justify-between border-b border-white/10 px-6">
                <Link
                    href="/admin/glocal"
                    onClick={closeMobile}
                    className="flex items-center gap-3"
                >
                    <div className="grid size-10 place-items-center rounded-xl bg-emerald-400 text-[#102c23]">
                        <Coins size={23} strokeWidth={2.5} />
                    </div>

                    <div>
                        <h1 className="text-lg font-bold tracking-tight">
                            Glocal
                        </h1>
                        <p className="text-[10px] font-semibold uppercase tracking-[2px] text-emerald-300">
                            Admin Console
                        </p>
                    </div>
                </Link>

                <button
                    onClick={closeMobile}
                    className="rounded-lg p-2 text-white/60 hover:bg-white/10 lg:hidden"
                    aria-label="Close navigation"
                >
                    <X size={19} />
                </button>
            </div>

            {/* Navigation */}
            <div className="flex-1 space-y-8 overflow-y-auto px-4 py-7">
                {navigation.map((section) => (
                    <div key={section.title}>
                        <p className="mb-3 px-3 text-[10px] font-bold uppercase tracking-[2px] text-emerald-300/60">
                            {section.title}
                        </p>

                        <div className="space-y-1">
                            {section.items.map((item) => {
                                const Icon = item.icon;

                                const active =
                                    item.href === "/admin/glocal"
                                        ? pathname === item.href
                                        : pathname === item.href ||
                                        pathname.startsWith(item.href + "/");

                                return (
                                    <Link
                                        key={item.href}
                                        href={item.href}
                                        onClick={closeMobile}
                                        className={`group flex items-center justify-between rounded-xl px-3 py-3 text-sm transition ${active
                                                ? "bg-emerald-400 text-[#102c23] shadow-lg shadow-black/10"
                                                : "text-white/65 hover:bg-white/10 hover:text-white"
                                            }`}
                                    >
                                        <span className="flex items-center gap-3">
                                            <Icon size={18} />

                                            <span
                                                className={
                                                    active
                                                        ? "font-bold"
                                                        : "font-medium"
                                                }
                                            >
                                                {item.name}
                                            </span>
                                        </span>

                                        {active && (
                                            <ChevronRight size={16} />
                                        )}
                                    </Link>
                                );
                            })}
                        </div>
                    </div>
                ))}
            </div>

            {/* Footer */}
            <div className="border-t border-white/10 p-4">
                <Link
                    href="/admin"
                    className="flex items-center gap-3 rounded-xl px-3 py-3 text-sm text-white/60 transition hover:bg-white/10 hover:text-white"
                >
                    <ExternalLink size={17} />
                    <span>Admin Home</span>
                </Link>

                <div className="mt-3 flex items-center gap-3 rounded-xl bg-white/5 p-3">
                    <div className="grid size-9 place-items-center rounded-full bg-emerald-400/20 text-sm font-bold text-emerald-300">
                        A
                    </div>

                    <div className="min-w-0">
                        <p className="text-sm font-semibold text-white">
                            Administrator
                        </p>
                        <p className="text-xs text-white/40">
                            Glocal Management
                        </p>
                    </div>
                </div>
            </div>
        </div>
    );

    return (
        <>
            {/* Mobile menu button */}
            <button
                onClick={() => setMobileOpen(true)}
                className="fixed left-4 top-4 z-40 grid size-10 place-items-center rounded-xl border border-slate-200 bg-white text-slate-700 shadow-sm lg:hidden"
                aria-label="Open navigation"
            >
                <Menu size={20} />
            </button>

            {/* Desktop sidebar */}
            <aside className="fixed inset-y-0 left-0 z-30 hidden w-[260px] lg:block">
                {sidebarContent}
            </aside>

            {/* Mobile overlay */}
            {mobileOpen && (
                <div className="fixed inset-0 z-50 lg:hidden">
                    <button
                        onClick={closeMobile}
                        className="absolute inset-0 bg-black/50"
                        aria-label="Close menu overlay"
                    />

                    <aside className="absolute inset-y-0 left-0 w-[280px] shadow-2xl">
                        {sidebarContent}
                    </aside>
                </div>
            )}
        </>
    );
}

export function GlocalShell({
    children,
}: {
    children: React.ReactNode;
}) {
    return (
        <div className="min-h-screen bg-[#f5f7f6]">
            <GlocalSidebar />

            <main className="min-h-screen lg:pl-[260px]">
                <div className="mx-auto w-full max-w-[1600px] px-5 pb-10 pt-20 sm:px-8 lg:px-10 lg:pt-10">
                    {children}
                </div>
            </main>
        </div>
    );
}
