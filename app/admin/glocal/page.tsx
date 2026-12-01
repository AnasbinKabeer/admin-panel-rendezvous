import {
    Coins,
    TrendingUp,
    Users,
    CalendarDays,
    ArrowUpRight,
} from "lucide-react";
import { requireAdminRole } from "@/lib/admin-auth";

const stats = [
    {
        title: "Total Coins Distributed",
        value: "0",
        description: "Lifetime earnings",
        icon: Coins,
    },
    {
        title: "Coins Redeemed",
        value: "0",
        description: "Total redemptions",
        icon: TrendingUp,
    },
    {
        title: "Active Wallets",
        value: "0",
        description: "Participating students",
        icon: Users,
    },
    {
        title: "Active Activities",
        value: "0",
        description: "Currently running",
        icon: CalendarDays,
    },
];

export default async function GlocalDashboard() {
    await requireAdminRole(["glocalAdmin", "superadmin"]);
    return (
        <main className="admin-page space-y-7">
            <div className="flex flex-wrap items-end justify-between gap-4">
                <div>
                    <p className="text-sm text-gray-500">
                        Welcome to your rewards management system.
                    </p>
                    <h1 className="mt-1.5 text-3xl font-bold tracking-tight text-slate-950">
                        Glocal Overview
                    </h1>
                </div>

                <div className="rounded-lg bg-[#EAF2EC] px-4 py-2 text-xs font-semibold text-[#183C30]">
                    Rendezvous ’26
                </div>
            </div>

            <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
                {stats.map((stat) => {
                    const Icon = stat.icon;

                    return (
                        <div
                            key={stat.title}
                            className="rounded-2xl border border-slate-200/80 bg-white p-5 shadow-[0_1px_2px_rgb(15_23_42/3%),0_8px_24px_rgb(15_23_42/3%)]"
                        >
                            <div className="flex items-center justify-between">
                                <div className="rounded-xl bg-[#EAF2EC] p-3 text-[#183C30]">
                                    <Icon size={21} />
                                </div>
                                <ArrowUpRight size={17} className="text-gray-400" />
                            </div>

                            <p className="mt-5 text-sm text-gray-500">
                                {stat.title}
                            </p>

                            <h2 className="mt-1 text-3xl font-bold text-[#183C30]">
                                {stat.value}
                            </h2>

                            <p className="mt-2 text-xs text-gray-400">
                                {stat.description}
                            </p>
                        </div>
                    );
                })}
            </div>

            <div className="grid gap-5 xl:grid-cols-3">
                <div className="rounded-2xl border border-slate-200/80 bg-white p-6 shadow-[0_1px_2px_rgb(15_23_42/3%),0_8px_24px_rgb(15_23_42/3%)] xl:col-span-2">
                    <h3 className="font-bold text-[#183C30]">
                        Coins Activity
                    </h3>
                    <p className="mt-1 text-xs text-gray-400">
                        Earnings and redemptions overview
                    </p>

                    <div className="flex min-h-[260px] items-center justify-center text-sm text-gray-400">
                        Analytics will appear here once connected to the API.
                    </div>
                </div>

                <div className="rounded-2xl border border-slate-200/80 bg-white p-6 shadow-[0_1px_2px_rgb(15_23_42/3%),0_8px_24px_rgb(15_23_42/3%)]">
                    <h3 className="font-bold text-[#183C30]">
                        Quick Overview
                    </h3>

                    <div className="mt-5 space-y-4 text-sm text-gray-500">
                        <p>Activity management</p>
                        <p>Student wallet management</p>
                        <p>Merchant redemption</p>
                        <p>Transaction monitoring</p>
                    </div>
                </div>
            </div>
        </main>
    );
}
