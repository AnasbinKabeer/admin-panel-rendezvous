import type { Metadata } from "next";
import { GlocalSidebar } from "@/components/glocal-admin/sidebar";
import { GlocalHeader } from "@/components/glocal-admin/header";

export const metadata: Metadata = {
    title: "Glocal Admin | Rendezvous",
    description: "Glocal Points Management",
};

import { GlocalShell } from "@/components/glocal-admin/shell";

export default function GlocalLayout({
    children,
}: {
    children: React.ReactNode;
}) {
    return <GlocalShell>{children}</GlocalShell>;
}
