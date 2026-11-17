import React from "react";
export const endpoint = async (url: string, init?: RequestInit) => { const r = await fetch(url, { ...init, headers: { "Content-Type": "application/json", ...(init?.headers || {}) }, cache: "no-store" }); const d = await r.json().catch(() => ({})); if (!r.ok || d.success === false) throw Error(d.message || `HTTP ${r.status}`); return d; };
export function Heading({ title, desc }: { title: string; desc: string }) { return <div className="mb-6"><p className="text-sm text-slate-500">{desc}</p><h1 className="mt-1 text-2xl font-bold text-[#183c30]">{title}</h1></div> }
export function Panel({ children }: { children: React.ReactNode }) { return <section className="rounded-2xl border bg-white p-5 shadow-sm">{children}</section> }
export function Input(props: React.InputHTMLAttributes<HTMLInputElement> & { label: string }) { return <label className="block text-sm font-medium">{props.label}<input {...props} className="mt-1 block w-full rounded-xl border px-3 py-2.5 text-sm outline-none focus:border-emerald-700" /></label> }
export const num = (v: any) => Number(v || 0).toLocaleString("en-IN");
