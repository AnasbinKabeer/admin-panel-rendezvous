import type { Metadata } from "next";

export const metadata: Metadata = {
    title: "Glocal Admin | Rendezvous",
    description: "Glocal Points Management",
};

export default function GlocalLayout({
    children,
}: {
    children: React.ReactNode;
}) {
    return children;
}
