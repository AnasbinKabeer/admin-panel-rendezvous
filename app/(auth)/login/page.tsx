"use client";

import { FormEvent, useState } from "react";
import Image from "next/image";
import { useRouter } from "next/navigation";
import { apiFetch } from "@/lib/api";
import {
    ArrowRight,
    Eye,
    EyeOff,
    Loader2,
} from "lucide-react";

export default function LoginPage() {
    const router = useRouter();

    const [email, setEmail] = useState("");
    const [password, setPassword] = useState("");
    const [showPassword, setShowPassword] = useState(false);
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState("");

    async function handleLogin(e: FormEvent<HTMLFormElement>) {
        e.preventDefault();
        setLoading(true);
        setError("");

        try {
            const response = await apiFetch("auth/login", {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify({ email, password }),
            });

            const result = await response.json();
            if (!response.ok || !result.success) {
                throw new Error(result.message || "Login failed");
            }

            router.replace(result.redirectTo || "/admin");
            router.refresh();
        } catch (err) {
            setError(err instanceof Error ? err.message : "Something went wrong");
        } finally {
            setLoading(false);
        }
    }

    return (
        <main className="flex min-h-[100svh] items-center justify-center bg-[#f3f8f4] px-4 py-8 text-slate-900 sm:px-8">
            <div className="grid w-full max-w-[1020px] overflow-hidden rounded-[28px] border border-slate-200 bg-white shadow-[0_24px_80px_-32px_rgb(15_23_42/25%)] md:min-h-[630px] md:grid-cols-[0.92fr_1.08fr]">
                <aside className="relative hidden flex-col justify-between overflow-hidden bg-[#10271f] p-10 text-white md:flex lg:p-12">
                    <div aria-hidden="true" className="absolute -right-28 -top-24 h-80 w-80 rounded-full border border-white/10" />
                    <div aria-hidden="true" className="absolute -bottom-44 -left-32 h-[420px] w-[420px] rounded-full bg-[#0b8d74]/20 blur-2xl" />
                    <div className="relative flex items-center gap-3">
                        <div className="h-11 w-11 overflow-hidden rounded-xl bg-white shadow-lg">
                            <Image src="/512X512LOGO.jpeg" alt="Rendezvous logo" width={44} height={44} className="h-11 w-11 object-cover" />
                        </div>
                        <div>
                            <p className="text-sm font-bold tracking-[0.1em]">RENDEZVOUS</p>
                        </div>
                    </div>
                    <div className="relative max-w-sm">
                        <h2 className="text-4xl font-bold leading-[1.12] tracking-tight lg:text-[44px]">Your event,<br />under control.</h2>
                        <p className="mt-5 max-w-xs text-sm leading-6 text-slate-300">A single workspace for schedules, live stages, audience updates and Glocal points.</p>
                    </div>
                </aside>

                <section className="flex items-center px-6 py-10 sm:px-12 md:px-10 lg:px-16">
                    <div className="mx-auto w-full max-w-[390px]">
                        <header className="mb-9">
                            <h1 className="mt-2 text-3xl font-bold tracking-tight text-slate-950">Welcome back</h1>
                            <p className="mt-2 text-sm leading-6 text-slate-500">Sign in with your administrator account to continue.</p>
                        </header>

                <form onSubmit={handleLogin} className="space-y-4">
                    <div>
                        <label htmlFor="email" className="sr-only">Email</label>
                        <input
                            id="email"
                            type="email"
                            value={email}
                            onChange={(e) => setEmail(e.target.value)}
                            placeholder="Email"
                            autoComplete="username"
                            inputMode="email"
                            autoCapitalize="none"
                            spellCheck={false}
                            required
                            className="h-12 w-full rounded-xl border border-slate-200 bg-white px-4 text-sm text-slate-900 shadow-sm outline-none transition placeholder:text-slate-400 focus:border-[#087e68] focus:ring-4 focus:ring-[#087e68]/10"
                        />
                    </div>

                    <div className="relative">
                        <label htmlFor="password" className="sr-only">Password</label>
                        <input
                            id="password"
                            type={showPassword ? "text" : "password"}
                            value={password}
                            onChange={(e) => setPassword(e.target.value)}
                            placeholder="Password"
                            autoComplete="current-password"
                            required
                            className="h-12 w-full rounded-xl border border-slate-200 bg-white px-4 pr-14 text-sm text-slate-900 shadow-sm outline-none transition placeholder:text-slate-400 focus:border-[#087e68] focus:ring-4 focus:ring-[#087e68]/10"
                        />
                        <button
                            type="button"
                            onClick={() => setShowPassword((visible) => !visible)}
                            aria-label={showPassword ? "Hide password" : "Show password"}
                            aria-pressed={showPassword}
                            className="absolute right-1.5 top-1/2 flex h-9 w-9 -translate-y-1/2 items-center justify-center rounded-lg text-slate-400 outline-none transition hover:bg-slate-100 hover:text-[#087e68] focus-visible:ring-2 focus-visible:ring-[#087e68]"
                        >
                            {showPassword ? <EyeOff size={19} /> : <Eye size={19} />}
                        </button>
                    </div>

                    {error && (
                        <div role="alert" className="rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm leading-5 text-red-700">
                            {error}
                        </div>
                    )}

                    <button
                        type="submit"
                        disabled={loading}
                        className="mt-2 flex h-12 w-full items-center justify-center gap-2 rounded-xl bg-[#087e68] px-5 text-sm font-semibold text-white shadow-[0_10px_22px_-12px_rgba(8,126,104,0.7)] outline-none transition hover:bg-[#066a58] focus-visible:ring-4 focus-visible:ring-[#087e68]/25 disabled:cursor-not-allowed disabled:opacity-60"
                    >
                        {loading ? (
                            <><Loader2 size={19} className="animate-spin" /> Signing in…</>
                        ) : (
                            <>Sign in <ArrowRight size={19} aria-hidden="true" /></>
                        )}
                    </button>
                </form>

                    </div>
                </section>
            </div>
        </main>
    );
}
