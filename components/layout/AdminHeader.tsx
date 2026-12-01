"use client";

import { Menu } from "lucide-react";

interface AdminHeaderProps {
    onMenuClick: () => void;
}

export default function AdminHeader({ onMenuClick }: AdminHeaderProps) {
    return (
        <header className="mobile-header sticky top-0 z-30 flex min-h-[60px] items-center justify-between border-b border-[#e5e8ed] bg-white/95 px-4 backdrop-blur-xl sm:px-6 lg:hidden">
            <div className="flex min-w-0 items-center gap-3">
                <button
                    onClick={onMenuClick}
                    className="rounded-xl border border-slate-200 p-2 text-slate-600 hover:bg-emerald-50 lg:hidden"
                    aria-label="Open menu"
                >
                    <Menu size={21} />
                </button>
                <div className="min-w-0">
                    <p className="text-sm font-bold leading-5 text-[#075b4e]">Rendezvous</p>
                    <p className="text-[10px] font-medium leading-4 text-slate-500">Admin portal</p>
                </div>
            </div>
        </header>
    );
}
