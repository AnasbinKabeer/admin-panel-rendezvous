
"use client";

import { useState, type FormEvent } from "react";
import {
    Search,
    Wallet,
    Coins,
    TrendingUp,
    TrendingDown,
    UserRound,
    X,
    Loader2,
    RefreshCw,
    ArrowUpDown,
    ShieldCheck,
} from "lucide-react";

import {
    endpoint,
    Heading,
    Panel,
    num,
} from "@/components/glocal-admin/helpers";

type WalletRecord = {
    name: string;
    jamiaNo: string;
    balance: number;
    totalEarned: number;
    totalRedeemed: number;
    status: "active" | "blocked";
};

export default function WalletsPage() {
    const [query, setQuery] = useState("");
    const [rows, setRows] = useState<WalletRecord[]>([]);
    const [searched, setSearched] = useState(false);
    const [loading, setLoading] = useState(false);

    const [selected, setSelected] = useState<WalletRecord | null>(null);
    const [amount, setAmount] = useState("10");
    const [reason, setReason] = useState("");

    const [adjusting, setAdjusting] = useState(false);
    const [message, setMessage] = useState("");
    const [error, setError] = useState("");

    const totalBalance = rows.reduce(
        (sum, row) => sum + Number(row.balance || 0),
        0
    );

    const totalEarned = rows.reduce(
        (sum, row) => sum + Number(row.totalEarned || 0),
        0
    );

    const totalRedeemed = rows.reduce(
        (sum, row) => sum + Number(row.totalRedeemed || 0),
        0
    );

    async function searchWallets(e?: FormEvent) {
        e?.preventDefault();

        if (!query.trim()) {
            setError("Enter a student name or Jamia number.");
            return;
        }

        setLoading(true);
        setError("");
        setMessage("");

        try {
            const result = await endpoint(
                `/api/glocal/admin/wallets?search=${encodeURIComponent(
                    query.trim()
                )}`
            );

            setRows(result.data || []);
            setSearched(true);
        } catch (err: any) {
            setError(err.message || "Unable to search wallets.");
        } finally {
            setLoading(false);
        }
    }

    async function refreshWallets() {
        if (!query.trim()) return;

        setLoading(true);

        try {
            const result = await endpoint(
                `/api/glocal/admin/wallets?search=${encodeURIComponent(
                    query.trim()
                )}`
            );

            setRows(result.data || []);
        } catch (err: any) {
            setError(err.message || "Unable to refresh wallets.");
        } finally {
            setLoading(false);
        }
    }

    async function submitAdjustment(e: FormEvent) {
        e.preventDefault();

        if (!selected) return;

        const parsedAmount = Number(amount);

        if (!Number.isSafeInteger(parsedAmount) || parsedAmount === 0) {
            setError("Enter a valid non-zero whole number.");
            return;
        }

        if (!reason.trim()) {
            setError("Please provide a reason for this adjustment.");
            return;
        }

        setAdjusting(true);
        setError("");
        setMessage("");

        try {
            const result = await endpoint("/api/glocal/admin/adjust", {
                method: "POST",
                body: JSON.stringify({
                    jamiaNo: selected.jamiaNo,
                    amount: parsedAmount,
                    reason: reason.trim(),
                }),
            });

            setMessage(
                `Wallet updated successfully. New balance: ${num(
                    result.data?.balance
                )}`
            );

            setSelected(null);
            setAmount("10");
            setReason("");

            await refreshWallets();
        } catch (err: any) {
            setError(err.message || "Wallet adjustment failed.");
        } finally {
            setAdjusting(false);
        }
    }

    return (
        <main className="admin-page space-y-6">
            <Heading
                title="Student Wallets"
                desc="Search student wallets, monitor balances and make audited coin adjustments."
            />

            {/* Search */}
            <Panel>
                <form
                    onSubmit={searchWallets}
                    className="flex flex-col gap-3 sm:flex-row"
                >
                    <div className="relative flex-1">
                        <Search
                            size={18}
                            className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400"
                        />

                        <input
                            value={query}
                            onChange={(e) => setQuery(e.target.value)}
                            placeholder="Search by student name or Jamia number..."
                            className="w-full rounded-xl border border-slate-200 bg-white py-3 pl-11 pr-4 text-sm outline-none transition focus:border-emerald-700 focus:ring-2 focus:ring-emerald-100"
                        />
                    </div>

                    <button
                        type="submit"
                        disabled={loading}
                        className="flex items-center justify-center gap-2 rounded-xl bg-[#183c30] px-6 py-3 text-sm font-semibold text-white transition hover:bg-[#245440] disabled:opacity-60"
                    >
                        {loading ? (
                            <Loader2 size={17} className="animate-spin" />
                        ) : (
                            <Search size={17} />
                        )}
                        Search wallets
                    </button>

                    <button
                        type="button"
                        onClick={refreshWallets}
                        disabled={loading || !searched}
                        className="flex items-center justify-center gap-2 rounded-xl border border-slate-200 px-4 py-3 text-sm font-semibold text-slate-600 hover:bg-slate-50 disabled:opacity-50"
                    >
                        <RefreshCw size={16} />
                        Refresh
                    </button>
                </form>

                {error && (
                    <p className="mt-3 rounded-lg bg-red-50 p-3 text-sm text-red-700">
                        {error}
                    </p>
                )}

                {message && (
                    <p className="mt-3 rounded-lg bg-emerald-50 p-3 text-sm text-emerald-800">
                        {message}
                    </p>
                )}
            </Panel>

            {/* Summary */}
            {searched && (
                <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
                    <SummaryCard
                        title="Students found"
                        value={String(rows.length)}
                        icon={<UserRound size={19} />}
                    />

                    <SummaryCard
                        title="Total balance"
                        value={num(totalBalance)}
                        icon={<Wallet size={19} />}
                    />

                    <SummaryCard
                        title="Total earned"
                        value={num(totalEarned)}
                        icon={<TrendingUp size={19} />}
                    />

                    <SummaryCard
                        title="Total redeemed"
                        value={num(totalRedeemed)}
                        icon={<TrendingDown size={19} />}
                    />
                </div>
            )}

            {/* Wallet results */}
            <Panel>
                <div className="mb-5 flex flex-wrap items-center justify-between gap-3">
                    <div>
                        <h2 className="font-semibold text-slate-900">
                            Wallet records
                        </h2>
                        <p className="mt-1 text-xs text-slate-500">
                            Search results for student Glocal wallets
                        </p>
                    </div>

                    {searched && (
                        <span className="rounded-full bg-slate-100 px-3 py-1.5 text-xs font-semibold text-slate-600">
                            {rows.length} results
                        </span>
                    )}
                </div>

                {!searched ? (
                    <div className="flex flex-col items-center justify-center py-16 text-center">
                        <div className="mb-4 grid size-14 place-items-center rounded-2xl bg-emerald-50 text-emerald-800">
                            <Search size={24} />
                        </div>

                        <h3 className="font-semibold text-slate-800">
                            Search for a student
                        </h3>

                        <p className="mt-1 max-w-sm text-sm text-slate-500">
                            Enter a student name or Jamia number to view their
                            Glocal wallet.
                        </p>
                    </div>
                ) : rows.length === 0 ? (
                    <div className="py-16 text-center">
                        <Wallet
                            size={30}
                            className="mx-auto mb-3 text-slate-300"
                        />
                        <p className="font-medium text-slate-700">
                            No wallets found
                        </p>
                        <p className="mt-1 text-sm text-slate-500">
                            Try another name or Jamia number.
                        </p>
                    </div>
                ) : (
                    <div className="overflow-x-auto">
                        <table className="w-full min-w-[850px] text-left text-sm">
                            <thead>
                                <tr className="border-b border-slate-100 text-xs uppercase tracking-wide text-slate-400">
                                    <th className="px-3 py-3">Student</th>
                                    <th className="px-3 py-3">Jamia No.</th>
                                    <th className="px-3 py-3">Balance</th>
                                    <th className="px-3 py-3">Earned</th>
                                    <th className="px-3 py-3">Redeemed</th>
                                    <th className="px-3 py-3">Status</th>
                                    <th className="px-3 py-3 text-right">
                                        Action
                                    </th>
                                </tr>
                            </thead>

                            <tbody>
                                {rows.map((wallet) => (
                                    <tr
                                        key={wallet.jamiaNo}
                                        className="border-b border-slate-50 transition hover:bg-slate-50/70"
                                    >
                                        <td className="px-3 py-4">
                                            <div className="flex items-center gap-3">
                                                <div className="grid size-9 shrink-0 place-items-center rounded-xl bg-emerald-50 text-emerald-800">
                                                    <UserRound size={17} />
                                                </div>

                                                <span className="font-semibold text-slate-800">
                                                    {wallet.name || "Unknown"}
                                                </span>
                                            </div>
                                        </td>

                                        <td className="px-3 py-4 font-mono text-xs text-slate-600">
                                            {wallet.jamiaNo}
                                        </td>

                                        <td className="px-3 py-4">
                                            <span className="font-bold text-slate-900">
                                                {num(wallet.balance)}
                                            </span>
                                            <span className="ml-1 text-xs text-slate-400">
                                                coins
                                            </span>
                                        </td>

                                        <td className="px-3 py-4 font-medium text-emerald-700">
                                            +{num(wallet.totalEarned)}
                                        </td>

                                        <td className="px-3 py-4 font-medium text-orange-700">
                                            {num(wallet.totalRedeemed)}
                                        </td>

                                        <td className="px-3 py-4">
                                            <Status status={wallet.status} />
                                        </td>

                                        <td className="px-3 py-4 text-right">
                                            <button
                                                type="button"
                                                onClick={() => {
                                                    setSelected(wallet);
                                                    setAmount("10");
                                                    setReason("");
                                                    setError("");
                                                }}
                                                className="rounded-lg border border-emerald-200 px-3 py-2 text-xs font-semibold text-emerald-800 transition hover:bg-emerald-50"
                                            >
                                                Adjust wallet
                                            </button>
                                        </td>
                                    </tr>
                                ))}
                            </tbody>
                        </table>
                    </div>
                )}
            </Panel>

            {/* Adjustment modal */}
            {selected && (
                <div className="fixed inset-0 z-50 flex items-center justify-center overflow-y-auto bg-slate-950/50 p-4 backdrop-blur-sm">
                    <div className="my-auto w-full max-w-md rounded-2xl bg-white p-6 shadow-2xl">
                        <div className="mb-5 flex items-start justify-between">
                            <div>
                                <h2 className="text-lg font-bold text-slate-900">
                                    Adjust wallet
                                </h2>
                                <p className="mt-1 text-sm text-slate-500">
                                    Make a manual Glocal Coins adjustment.
                                </p>
                            </div>

                            <button
                                type="button"
                                onClick={() => setSelected(null)}
                                className="rounded-lg p-2 text-slate-400 hover:bg-slate-100 hover:text-slate-700"
                            >
                                <X size={19} />
                            </button>
                        </div>

                        <div className="mb-5 rounded-xl bg-slate-50 p-4">
                            <p className="font-semibold text-slate-900">
                                {selected.name}
                            </p>
                            <p className="mt-1 text-xs text-slate-500">
                                Jamia No: {selected.jamiaNo}
                            </p>

                            <div className="mt-3 flex items-center justify-between border-t border-slate-200 pt-3">
                                <span className="text-sm text-slate-500">
                                    Current balance
                                </span>
                                <span className="font-bold text-slate-900">
                                    {num(selected.balance)} coins
                                </span>
                            </div>
                        </div>

                        <form
                            onSubmit={submitAdjustment}
                            className="space-y-4"
                        >
                            <div>
                                <label className="mb-2 block text-sm font-semibold text-slate-700">
                                    Adjustment amount
                                </label>

                                <input
                                    type="number"
                                    step="1"
                                    required
                                    value={amount}
                                    onChange={(e) => setAmount(e.target.value)}
                                    placeholder="Example: 50 or -20"
                                    className="w-full rounded-xl border border-slate-200 px-4 py-3 text-sm outline-none focus:border-emerald-700 focus:ring-2 focus:ring-emerald-100"
                                />

                                <p className="mt-1.5 text-xs text-slate-400">
                                    Positive adds coins. Negative deducts coins.
                                </p>
                            </div>

                            <div>
                                <label className="mb-2 block text-sm font-semibold text-slate-700">
                                    Reason for adjustment
                                </label>

                                <textarea
                                    required
                                    rows={3}
                                    value={reason}
                                    onChange={(e) => setReason(e.target.value)}
                                    placeholder="Explain why this adjustment is required..."
                                    className="w-full resize-none rounded-xl border border-slate-200 px-4 py-3 text-sm outline-none focus:border-emerald-700 focus:ring-2 focus:ring-emerald-100"
                                />
                            </div>

                            {error && (
                                <p className="rounded-lg bg-red-50 p-3 text-sm text-red-700">
                                    {error}
                                </p>
                            )}

                            <div className="flex gap-3 pt-2">
                                <button
                                    type="button"
                                    onClick={() => setSelected(null)}
                                    disabled={adjusting}
                                    className="flex-1 rounded-xl border border-slate-200 px-4 py-3 text-sm font-semibold text-slate-600 hover:bg-slate-50"
                                >
                                    Cancel
                                </button>

                                <button
                                    type="submit"
                                    disabled={adjusting}
                                    className="flex flex-1 items-center justify-center gap-2 rounded-xl bg-[#183c30] px-4 py-3 text-sm font-semibold text-white hover:bg-[#245440] disabled:opacity-60"
                                >
                                    {adjusting ? (
                                        <Loader2
                                            size={17}
                                            className="animate-spin"
                                        />
                                    ) : (
                                        <ArrowUpDown size={17} />
                                    )}
                                    Confirm
                                </button>
                            </div>
                        </form>
                    </div>
                </div>
            )}
        </main>
    );
}

function SummaryCard({
    title,
    value,
    icon,
}: {
    title: string;
    value: string;
    icon: React.ReactNode;
}) {
    return (
        <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
            <div className="flex items-center justify-between">
                <p className="text-sm text-slate-500">{title}</p>
                <div className="grid size-9 place-items-center rounded-xl bg-emerald-50 text-emerald-800">
                    {icon}
                </div>
            </div>

            <p className="mt-3 text-2xl font-bold tracking-tight text-slate-900">
                {value}
            </p>
        </div>
    );
}

function Status({ status }: { status: string }) {
    const active = status === "active";

    return (
        <span
            className={`inline-flex items-center gap-1.5 rounded-full px-2.5 py-1 text-xs font-semibold ${active
                    ? "bg-emerald-50 text-emerald-700"
                    : "bg-red-50 text-red-700"
                }`}
        >
            {active ? (
                <ShieldCheck size={13} />
            ) : (
                <X size={13} />
            )}
            {status}
        </span>
    );
}
