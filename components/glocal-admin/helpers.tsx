import React from "react";
import { apiFetch } from "@/lib/api";
export const endpoint = async (url: string, init?: RequestInit) => { const r = await apiFetch(url, { ...init, headers: { "Content-Type": "application/json", ...(init?.headers || {}) } }); const d = await r.json().catch(() => ({})); if (!r.ok || d.success === false) throw Error(d.message || `HTTP ${r.status}`); return d; };
export function Heading({ title, desc }: { title: string; desc: string }) { return <header className="page-heading"><p className="text-sm font-medium text-slate-500">{desc}</p><h1 className="mt-1.5 text-2xl font-bold tracking-tight text-slate-900 sm:text-[28px]">{title}</h1></header> }
export function Panel({ children }: { children: React.ReactNode }) { return <section className="admin-panel mt-4 p-5 sm:p-6">{children}</section> }
export function Input({ label, className, ...props }: React.InputHTMLAttributes<HTMLInputElement> & { label: string }) { return <label className="block text-sm font-medium text-slate-700">{label}<input {...props} className={`admin-input mt-1.5 ${className || ""}`} /></label> }
export const num = (v: any) => Number(v || 0).toLocaleString("en-IN");
