import Link from "next/link";
import {
    Send,
    Users,
    CalendarPlus,
    Trophy,
    ArrowUpRight,
} from "lucide-react";
import type { AdminRole } from "@/lib/admin-auth";

const actions = [
    {
        title: "Send a notification",
        description: "Broadcast an update to participants",
        icon: Send,
        href: "/admin/notifications",
        roles: ["admin", "superadmin"],
    },
    {
        title: "Manage Glocal wallets",
        description: "View student points and wallets",
        icon: Users,
        href: "/admin/glocal/wallets",
        roles: ["superadmin"],
    },
    {
        title: "Manage schedule",
        description: "View and update the event schedule",
        icon: CalendarPlus,
        href: "/admin/schedule",
        roles: ["admin", "superadmin"],
    },
    {
        title: "Glocal activities",
        description: "Manage points activities",
        icon: Trophy,
        href: "/admin/glocal/activities",
        roles: ["glocalAdmin", "superadmin"],
    },
    {
        title: "Award competition winners",
        description: "Give fixed Glocal Points for podium places",
        icon: Trophy,
        href: "/admin/glocal/awards",
        roles: ["glocalAdmin", "superadmin"],
    },
];

export default function QuickActions({ role }: { role: AdminRole }) {
    const visibleActions = actions.filter((action) => action.roles.includes(role));
    return (
        <div className="rounded-2xl border border-[#e6ebf1] bg-white p-5 shadow-[0_1px_2px_rgb(15_23_42/3%),0_8px_24px_rgb(15_23_42/3%)] sm:p-6">
            <h2 className="text-sm font-bold text-slate-900">Quick actions</h2>
            <p className="mt-1 text-[11px] text-gray-400">
                Frequently used management tools
            </p>

            <div className="mt-4 grid gap-2 sm:grid-cols-2">
                {visibleActions.map((action) => {
                    const Icon = action.icon;

                    return (
                        <Link
                            href={action.href}
                            key={action.title}
                            className="group flex items-center gap-3 rounded-xl border border-[#e8edf2] p-3.5 transition hover:border-[#b7dacf] hover:bg-[#f6fbf9]"
                        >
                            <div className="rounded-xl bg-[#e9f7f2] p-2.5 text-[#087e68]">
                                <Icon size={17} />
                            </div>

                            <div className="min-w-0 flex-1">
                                <p className="text-xs font-semibold">{action.title}</p>
                                <p className="mt-1 text-[10px] text-gray-400">
                                    {action.description}
                                </p>
                            </div>

                            <ArrowUpRight
                                size={15}
                                className="text-gray-300 transition group-hover:text-[#087e68]"
                            />
                        </Link>
                    );
                })}
            </div>
        </div>
    );
}
