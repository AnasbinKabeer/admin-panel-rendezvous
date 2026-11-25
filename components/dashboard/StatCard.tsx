import type { LucideIcon } from "lucide-react";

interface StatCardProps {
    title: string;
    value: string;
    description: string;
    icon: LucideIcon;
}

export default function StatCard({
    title,
    value,
    description,
    icon: Icon,
}: StatCardProps) {
    return (
        <div className="group rounded-2xl border border-[#e6ebf1] bg-white p-5 shadow-[0_1px_2px_rgb(15_23_42/3%),0_8px_24px_rgb(15_23_42/3%)] transition hover:-translate-y-0.5 hover:shadow-[0_8px_28px_rgb(15_23_42/8%)]">
            <div className="flex items-start justify-between">
                <p className="text-[13px] font-semibold text-slate-500">{title}</p>
                <div className="rounded-xl bg-[#e9f7f2] p-2.5 text-[#087e68]">
                    <Icon size={18} strokeWidth={1.8} />
                </div>
            </div>

            <h3 className="mt-5 text-[30px] font-bold tracking-tight text-slate-900">
                {value}
            </h3>

            <p className="mt-1.5 text-xs text-slate-400">{description}</p>
        </div>
    );
}
