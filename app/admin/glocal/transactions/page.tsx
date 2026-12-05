
"use client";

import { useCallback, useEffect, useMemo, useState } from "react";
import {
    ArrowDownLeft,
    ArrowUpRight,
    RefreshCw,
    Search,
    ReceiptText,
    Coins,
    TrendingUp,
    TrendingDown,
    Loader2,
    Filter,
    CalendarDays,
    UserRound,
    X,
} from "lucide-react";

import {
    endpoint,
    Heading,
    Panel,
    num,
} from "@/components/glocal-admin/helpers";

type TransactionType = "earn" | "redeem" | "adjustment";

type Transaction = {
    id: number;
    reference: string;
    jamiaNo: string;
    name: string | null;
    type: TransactionType;
    amount: number;
    balanceBefore: number;
    balanceAfter: number;
    activityId: number | null;
    description: string | null;
    actorId: string | null;
    merchantId: string | null;
    merchantName: string | null;
    createdAt: string;
};

const formatDate = (value: string) => {
    if (!value) return "—";

    const date = new Date(value);

    if (Number.isNaN(date.getTime())) return value;

    return date.toLocaleString("en-IN", {
        day: "2-digit",
        month: "short",
        year: "numeric",
        hour: "2-digit",
        minute: "2-digit",
    });
};

const transactionLabel = (type: TransactionType) => {
    switch (type) {
        case "earn":
            return "Earned";
        case "redeem":
            return "Redeemed";
        case "adjustment":
            return "Adjustment";
        default:
            return type;
    }
};

export default function TransactionsPage() {
    const [transactions, setTransactions] = useState<Transaction[]>([]);
    const [loading, setLoading] = useState(true);
    const [refreshing, setRefreshing] = useState(false);
    const [error, setError] = useState("");

    const [search, setSearch] = useState("");
    const [typeFilter, setTypeFilter] = useState("all");
    const [dateFilter, setDateFilter] = useState("all");
    const [page, setPage] = useState(1);
    const [hasNextPage, setHasNextPage] = useState(false);
    const pageSize = 25;

    const fetchTransactions = useCallback(async (refresh = false) => {
        if (refresh) {
            setRefreshing(true);
        } else {
            setLoading(true);
        }

        setError("");

        try {
            const result = await endpoint(
                "/api/glocal/admin/transactions?limit=200&offset=0"
            );

            setTransactions(result.data || []);
        } catch (err: any) {
            setError(err.message || "Unable to load transactions.");
        } finally {
            setLoading(false);
            setRefreshing(false);
        }
    }, []);

    useEffect(() => {
        fetchTransactions();
    }, [fetchTransactions]);

    const filteredTransactions = useMemo(() => {
        const term = search.trim().toLowerCase();

        return transactions.filter((transaction) => {
            const matchesSearch =
                !term ||
                transaction.name?.toLowerCase().includes(term) ||
                transaction.jamiaNo?.toLowerCase().includes(term) ||
                transaction.reference?.toLowerCase().includes(term) ||
                transaction.merchantName?.toLowerCase().includes(term) ||
                transaction.description?.toLowerCase().includes(term);

            const matchesType =
                typeFilter === "all" ||
                transaction.type === typeFilter;

            let matchesDate = true;

            if (dateFilter !== "all") {
                const transactionDate = new Date(transaction.createdAt);
                const now = new Date();

                if (dateFilter === "today") {
                    matchesDate =
                        transactionDate.toDateString() === now.toDateString();
                }

                if (dateFilter === "week") {
                    const weekAgo = new Date();
                    weekAgo.setDate(now.getDate() - 7);
                    matchesDate = transactionDate >= weekAgo;
                }

                if (dateFilter === "month") {
                    const monthAgo = new Date();
                    monthAgo.setDate(now.getDate() - 30);
                    matchesDate = transactionDate >= monthAgo;
                }
            }

            return matchesSearch && matchesType && matchesDate;
        });
    }, [transactions, search, typeFilter, dateFilter]);

    const stats = useMemo(() => {
        const earned = transactions
            .filter((t) => t.type === "earn")
            .reduce((sum, t) => sum + Number(t.amount), 0);

        const redeemed = transactions
            .filter((t) => t.type === "redeem")
            .reduce((sum, t) => sum + Math.abs(Number(t.amount)), 0);

        const adjustments = transactions
            .filter((t) => t.type === "adjustment")
            .reduce((sum, t) => sum + Number(t.amount), 0);

        return {
            total: transactions.length,
            earned,
            redeemed,
            adjustments,
        };
    }, [transactions]);

    return (
        <main className="admin-page space-y-6">
            <Heading
                title="Transactions"
                desc="Monitor every Glocal Coin earning, redemption and wallet adjustment."
            />

            {/* Summary cards */}
            <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
                <SummaryCard
                    title="Total transactions"
                    value={num(stats.total)}
                    icon={<ReceiptText size={19} />}
                />

                <SummaryCard
                    title="Coins earned"
                    value={num(stats.earned)}
                    icon={<TrendingUp size={19} />}
                    color="emerald"
                />

                <SummaryCard
                    title="Coins redeemed"
                    value={num(stats.redeemed)}
                    icon={<TrendingDown size={19} />}
                    color="orange"
                />

                <SummaryCard
                    title="Net adjustments"
                    value={`${stats.adjustments > 0 ? "+" : ""}${num(stats.adjustments)}`}
                    icon={<Coins size={19} />}
                    color="blue"
                />
            </div>

            {/* Filters */}
            <Panel>
                <div className="flex flex-col gap-4">
                    <div className="flex flex-wrap items-center justify-between gap-3">
                        <div>
                            <h2 className="font-semibold text-slate-900">
                                Transaction history
                            </h2>
                            <p className="mt-1 text-xs text-slate-500">
                                Showing the latest 200 records
                            </p>
                        </div>

                        <button
                            type="button"
                            onClick={() => fetchTransactions(true)}
                            disabled={refreshing}
                            className="flex items-center gap-2 rounded-xl border border-slate-200 px-4 py-2.5 text-sm font-semibold text-slate-600 transition hover:bg-slate-50 disabled:opacity-50"
                        >
                            {refreshing ? (
                                <Loader2 size={16} className="animate-spin" />
                            ) : (
                                <RefreshCw size={16} />
                            )}
                            Refresh
                        </button>
                    </div>

                    <div className="grid gap-3 lg:grid-cols-[1fr_190px_190px]">
                        <div className="relative">
                            <Search
                                size={17}
                                className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400"
                            />

                            <input
                                value={search}
                                onChange={(e) => setSearch(e.target.value)}
                                placeholder="Search student, Jamia No, reference..."
                                className="w-full rounded-xl border border-slate-200 py-3 pl-11 pr-10 text-sm outline-none transition focus:border-emerald-700 focus:ring-2 focus:ring-emerald-100"
                            />

                            {search && (
                                <button
                                    type="button"
                                    onClick={() => setSearch("")}
                                    className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-700"
                                >
                                    <X size={16} />
                                </button>
                            )}
                        </div>

                        <div className="relative">
                            <Filter
                                size={16}
                                className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400"
                            />

                            <select
                                value={typeFilter}
                                onChange={(e) => setTypeFilter(e.target.value)}
                                className="w-full appearance-none rounded-xl border border-slate-200 bg-white py-3 pl-9 pr-4 text-sm outline-none focus:border-emerald-700"
                            >
                                <option value="all">All transaction types</option>
                                <option value="earn">Earnings</option>
                                <option value="redeem">Redemptions</option>
                                <option value="adjustment">Adjustments</option>
                            </select>
                        </div>

                        <div className="relative">
                            <CalendarDays
                                size={16}
                                className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400"
                            />

                            <select
                                value={dateFilter}
                                onChange={(e) => setDateFilter(e.target.value)}
                                className="w-full appearance-none rounded-xl border border-slate-200 bg-white py-3 pl-9 pr-4 text-sm outline-none focus:border-emerald-700"
                            >
                                <option value="all">All dates</option>
                                <option value="today">Today</option>
                                <option value="week">Last 7 days</option>
                                <option value="month">Last 30 days</option>
                            </select>
                        </div>
                    </div>
                </div>

                {error && (
                    <div className="mt-4 rounded-xl bg-red-50 p-3 text-sm text-red-700">
                        {error}
                        <button
                            type="button"
                            onClick={() => fetchTransactions()}
                            className="ml-2 font-semibold underline"
                        >
                            Retry
                        </button>
                    </div>
                )}
            </Panel>

            {/* Transaction table */}
            <Panel>
                <div className="mb-4 flex items-center justify-between">
                    <div>
                        <h3 className="font-semibold text-slate-900">
                            All transactions
                        </h3>
                        <p className="mt-1 text-xs text-slate-500">
                            {filteredTransactions.length} matching records
                        </p>
                    </div>

                    <span className="rounded-full bg-slate-100 px-3 py-1.5 text-xs font-semibold text-slate-600">
                        {typeFilter === "all"
                            ? "All types"
                            : transactionLabel(typeFilter as TransactionType)}
                    </span>
                </div>

                {loading ? (
                    <div className="flex flex-col items-center justify-center py-16">
                        <Loader2
                            size={28}
                            className="animate-spin text-emerald-800"
                        />
                        <p className="mt-3 text-sm text-slate-500">
                            Loading transactions...
                        </p>
                    </div>
                ) : filteredTransactions.length === 0 ? (
                    <div className="py-16 text-center">
                        <ReceiptText
                            size={32}
                            className="mx-auto mb-3 text-slate-300"
                        />
                        <p className="font-semibold text-slate-700">
                            No transactions found
                        </p>
                        <p className="mt-1 text-sm text-slate-500">
                            Try changing your search or filters.
                        </p>
                    </div>
                ) : (
                    <div className="overflow-x-auto">
                        <table className="w-full min-w-[1200px] text-left text-sm">
                            <thead>
                                <tr className="border-b border-slate-100 text-[11px] font-semibold uppercase tracking-wider text-slate-400">
                                    <th className="px-3 py-3">Transaction</th>
                                    <th className="px-3 py-3">Student</th>
                                    <th className="px-3 py-3">Merchant</th>
                                    <th className="px-3 py-3">Type</th>
                                    <th className="px-3 py-3">Amount</th>
                                    <th className="px-3 py-3">Balance</th>
                                    <th className="px-3 py-3">Date</th>
                                    <th className="px-3 py-3">Reference</th>
                                </tr>
                            </thead>

                            <tbody>
                                {filteredTransactions.map((transaction) => (
                                    <tr
                                        key={transaction.id}
                                        className="border-b border-slate-50 transition hover:bg-slate-50/70"
                                    >
                                        <td className="px-3 py-4">
                                            <div className="flex items-center gap-3">
                                                <TransactionIcon
                                                    type={transaction.type}
                                                />

                                                <div>
                                                    <p className="font-semibold text-slate-800">
                                                        {transaction.description ||
                                                            transactionLabel(transaction.type)}
                                                    </p>
                                                    <p className="mt-1 text-xs text-slate-400">
                                                        ID #{transaction.id}
                                                    </p>
                                                </div>
                                            </div>
                                        </td>

                                        <td className="px-3 py-4">
                                            <p className="font-semibold text-slate-800">
                                                {transaction.name || "Unknown student"}
                                            </p>
                                            <p className="mt-1 font-mono text-xs text-slate-400">
                                                {transaction.jamiaNo}
                                            </p>
                                        </td>

                                        <td className="px-3 py-4">
                                            <p className="font-semibold text-slate-800">
                                                {transaction.merchantName || "—"}
                                            </p>
                                            {transaction.merchantId && (
                                                <p className="mt-1 font-mono text-xs text-slate-400">
                                                    ID {transaction.merchantId}
                                                </p>
                                            )}
                                        </td>

                                        <td className="px-3 py-4">
                                            <TypeBadge type={transaction.type} />
                                        </td>

                                        <td className="px-3 py-4">
                                            <span
                                                className={`font-bold tabular-nums ${Number(transaction.amount) > 0
                                                        ? "text-emerald-700"
                                                        : Number(transaction.amount) < 0
                                                            ? "text-orange-700"
                                                            : "text-slate-600"
                                                    }`}
                                            >
                                                {Number(transaction.amount) > 0
                                                    ? "+"
                                                    : ""}
                                                {num(transaction.amount)}
                                            </span>
                                            <span className="ml-1 text-xs text-slate-400">
                                                coins
                                            </span>
                                        </td>

                                        <td className="px-3 py-4">
                                            <p className="font-semibold text-slate-800">
                                                {num(transaction.balanceAfter)}
                                            </p>
                                            <p className="mt-1 text-xs text-slate-400">
                                                Before: {num(transaction.balanceBefore)}
                                            </p>
                                        </td>

                                        <td className="px-3 py-4 text-xs text-slate-500">
                                            {formatDate(transaction.createdAt)}
                                        </td>

                                        <td className="px-3 py-4">
                                            <span
                                                title={transaction.reference}
                                                className="font-mono text-xs text-slate-500"
                                            >
                                                {transaction.reference?.slice(0, 15) || "—"}
                                            </span>
                                        </td>
                                    </tr>
                                ))}
                            </tbody>
                        </table>
                    </div>
                )}
            </Panel>
        </main>
    );
}

function SummaryCard({
    title,
    value,
    icon,
    color = "slate",
}: {
    title: string;
    value: string;
    icon: React.ReactNode;
    color?: "slate" | "emerald" | "orange" | "blue";
}) {
    const styles = {
        slate: "bg-slate-100 text-slate-700",
        emerald: "bg-emerald-50 text-emerald-700",
        orange: "bg-orange-50 text-orange-700",
        blue: "bg-blue-50 text-blue-700",
    };

    return (
        <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
            <div className="flex items-center justify-between">
                <p className="text-sm text-slate-500">{title}</p>
                <div className={`grid size-9 place-items-center rounded-xl ${styles[color]}`}>
                    {icon}
                </div>
            </div>

            <p className="mt-3 text-2xl font-bold tracking-tight text-slate-900">
                {value}
            </p>
        </div>
    );
}

function TransactionIcon({ type }: { type: TransactionType }) {
    const styles = {
        earn: "bg-emerald-50 text-emerald-700",
        redeem: "bg-orange-50 text-orange-700",
        adjustment: "bg-blue-50 text-blue-700",
    };

    return (
        <div className={`grid size-10 shrink-0 place-items-center rounded-xl ${styles[type]}`}>
            {type === "earn" ? (
                <ArrowDownLeft size={19} />
            ) : type === "redeem" ? (
                <ArrowUpRight size={19} />
            ) : (
                <Coins size={19} />
            )}
        </div>
    );
}

function TypeBadge({ type }: { type: TransactionType }) {
    const styles = {
        earn: "bg-emerald-50 text-emerald-700",
        redeem: "bg-orange-50 text-orange-700",
        adjustment: "bg-blue-50 text-blue-700",
    };

    return (
        <span className={`inline-flex rounded-full px-2.5 py-1 text-xs font-semibold ${styles[type]}`}>
            {transactionLabel(type)}
        </span>
    );
}
