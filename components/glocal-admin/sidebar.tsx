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
    ChevronLeft,
    X,
} from "lucide-react";
import { useState } from "react";

const navigation = [
    {
        title: "OVERVIEW",
        items: [
            {
                name: "Dashboard",
                href: "/admin/glocal",
                icon: LayoutDashboard,
            },
        ],
    },
    {
        title: "MANAGEMENT",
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
        title: "OPERATIONS",
        items: [
            {
                name: "Merchant",
                href: "/admin/glocal/merchant",
                icon: Store,
            },
        ],
    },
];

export function GlocalSidebar() {
    const pathname = usePathname();
    const [mobileOpen, setMobileOpen] = useState(false);

    return (
        <>
            {mobileOpen && (
                <div
                    className="fixed inset-0 z-40 bg-black/40 md:hidden"
                    onClick={() => setMobileOpen(false)}
                />
            )}

            <aside
                className={`fixed inset-y-0 left-0 z-50 flex w-[260px] flex-col border-r border-white/10 bg-[#102D25] text-white transition-transform duration-300
        ${mobileOpen ? "translate-x-0" : "-translate-x-full md:translate-x-0"}`}
            >
                {/* Brand */}
                <div className="flex h-[76px] items-center justify-between border-b border-white/10 px-6">
                    <Link href="/admin/glocal" className="flex items-center gap-3">
                        <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-[#D7F36A] text-[#102D25]">
                            <Coins size={23} />
                        </div>

                        <div>
                            <h1 className="text-lg font-bold tracking-tight">
                                GLOCAL
                            </h1>
                            <p className="text-[10px] font-medium tracking-[2px] text-white/50">
                                RENDEZVOUS ADMIN
                            </p>
                        </div>
                    </Link>

                    <button
                        onClick={() => setMobileOpen(false)}
                        className="md:hidden"
                    >
                        <X size={20} />
                    </button>
                </div>

                {/* Navigation */}
                <nav className="flex-1 space-y-7 overflow-y-auto px-4 py-7">
                    {navigation.map((section) => (
                        <div key={section.title}>
                            <p className="mb-3 px-3 text-[10px] font-bold tracking-[1.8px] text-white/35">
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
                                            onClick={() => setMobileOpen(false)}
                                            className={`flex items-center gap-3 rounded-xl px-3 py-3 text-sm font-medium transition-all
                      ${active
                                                    ? "bg-[#D7F36A] text-[#102D25] shadow-lg shadow-black/10"
                                                    : "text-white/65 hover:bg-white/10 hover:text-white"
                                                }`}
                                        >
                                            <Icon size={19} strokeWidth={1.8} />
                                            {item.name}

                                            {active && (
                                                <ChevronLeft
                                                    size={15}
                                                    className="ml-auto rotate-180"
                                                />
                                            )}
                                        </Link>
                                    );
                                })}
                            </div>
                        </div>
                    ))}
                </nav>

                {/* Footer */}
                <div className="border-t border-white/10 p-4">
                    <div className="rounded-xl bg-white/5 p-4">
                        <p className="text-xs font-semibold">Glocal Points</p>
                        <p className="mt-1 text-[11px] text-white/45">
                            Rewards &amp; engagement platform
                        </p>
                        <div className="mt-3 h-1.5 overflow-hidden rounded-full bg-white/10">
                            <div className="h-full w-full rounded-full bg-[#D7F36A]" />
                        </div>
                    </div>
                </div>
            </aside>

            {/* Mobile menu trigger */}
            <button
                onClick={() => setMobileOpen(true)}
                className="fixed bottom-5 left-5 z-30 rounded-full bg-[#102D25] p-4 text-white shadow-xl md:hidden"
                aria-label="Open menu"
            >
                <LayoutDashboard size={20} />
            </button>
        </>
    );
}