
"use client";

import {
    useCallback,
    useEffect,
    useRef,
    useState,
} from "react";
import {
    ArrowLeft,
    Camera,
    CheckCircle2,
    Loader2,
    ScanLine,
    ShoppingBag,
    X,
    AlertCircle,
} from "lucide-react";
import { useRouter } from "next/navigation";
import { apiFetch } from "@/lib/api";


type Student = {
    name: string;
    jamiaNo: string;
    balance: number;
    status?: string;
    merchantName: string;
};

type PreviewData = {
    student: Student;
    balance?: number;
};

type Receipt = {
    studentName: string;
    jamiaNo: string;
    merchantName: string;
    purpose: string;
    amount: number;
    balanceAfter: number;
    reference?: string;
};

function decodeJamiaNoQr(value: string) {
    if (!/^[A-Za-z0-9_-]+$/.test(value)) return null;

    try {
        const base64 = value.replace(/-/g, "+").replace(/_/g, "/");
        const padded = base64 + "=".repeat((4 - (base64.length % 4)) % 4);
        const bytes = Uint8Array.from(atob(padded), (char) => char.charCodeAt(0));
        const jamiaNo = new TextDecoder().decode(bytes).trim();
        return jamiaNo || null;
    } catch {
        return null;
    }
}

export default function GlocalMerchantPage() {
    const router = useRouter();

    const scannerRef = useRef<any>(null);
    const processingRef = useRef(false);

    const [cameraOpen, setCameraOpen] = useState(false);

    const [loadingPreview, setLoadingPreview] = useState(false);
    const [redeeming, setRedeeming] = useState(false);

    const [student, setStudent] = useState<Student | null>(null);

    const [amount, setAmount] = useState("");
    const [purpose, setPurpose] = useState("");
    const [hasSuggestedAmount, setHasSuggestedAmount] = useState(false);
    const [error, setError] = useState("");

    const [receipt, setReceipt] = useState<Receipt | null>(null);

    // ------------------------------------------------
    // API HELPER
    // ------------------------------------------------

    const apiRequest = async (
        endpoint: string,
        body?: Record<string, unknown>
    ) => {
        const response = await apiFetch(endpoint, {
            method: body ? "POST" : "GET",
            headers: {
                "Content-Type": "application/json",
            },
            ...(body ? { body: JSON.stringify(body) } : {}),
            cache: "no-store",
        });

        const result = await response.json().catch(() => ({}));

        if (!response.ok || result.success === false) {
            throw new Error(
                result.message || "Something went wrong."
            );
        }

        return result.data ?? result;
    };

    // ------------------------------------------------
    // STOP CAMERA
    // ------------------------------------------------

    const stopScanner = useCallback(async () => {
        const scanner = scannerRef.current;

        if (scanner) {
            try {
                if (scanner.isScanning) {
                    await scanner.stop();
                }
                await scanner.clear();
            } catch (err) {
                console.warn("Scanner cleanup:", err);
            }

            scannerRef.current = null;
        }

        setCameraOpen(false);
    }, []);

    // ------------------------------------------------
    // PREVIEW STUDENT
    // ------------------------------------------------

    const previewStudent = async (submittedJamiaNo: string) => {
        if (!submittedJamiaNo || processingRef.current) return;

        processingRef.current = true;
        setLoadingPreview(true);
        setError("");
        setStudent(null);
        setReceipt(null);
        setAmount("");
        setPurpose("");
        setHasSuggestedAmount(false);

        try {
            const data = await apiRequest(
                "glocal/merchant/preview",
                { jamiaNo: submittedJamiaNo }
            );

            const studentData = data.student ?? data;
            const walletData = data.wallet ?? {};

            const studentName =
                studentData.name ??
                studentData.studentName ??
                "Unknown student";

            const jamiaNo =
                studentData.jamiaNo ??
                studentData.jamia_no ??
                studentData.jamiaNumber ??
                "";

            const balance = Number(
                walletData.balance ??
                data.balance ??
                studentData.balance ??
                0
            );

            if (!jamiaNo) {
                throw new Error(
                    "Student information is incomplete."
                );
            }

            setStudent({
                name: studentName,
                jamiaNo,
                balance,
                status: walletData.status ?? data.status ?? "active",
                merchantName: data.merchantName || "Glocal Merchant",
            });
        } catch (err: any) {
            setError(
                err.message || "Unable to verify this QR code."
            );
        } finally {
            setLoadingPreview(false);
            processingRef.current = false;
        }
    };

    // ------------------------------------------------
    // START CAMERA
    // ------------------------------------------------

    const startScanner = async () => {
        setError("");
        setStudent(null);
        setReceipt(null);
        setAmount("");
        setPurpose("");
        setCameraOpen(true);

        try {
            const { Html5Qrcode } = await import("html5-qrcode");

            // Allow the scanner container to mount first.
            await new Promise((resolve) =>
                setTimeout(resolve, 250)
            );

            const scanner = new Html5Qrcode("glocal-qr-reader");
            scannerRef.current = scanner;

            await scanner.start(
                { facingMode: "environment" },
                {
                    fps: 10,
                    qrbox: {
                        width: 240,
                        height: 240,
                    },
                    aspectRatio: 1,
                },
                async (decodedText: string) => {
                    if (processingRef.current) return;

                    await stopScanner();
                    const jamiaNo = decodeJamiaNoQr(decodedText.trim());
                    if (!jamiaNo) {
                        setError("Invalid Jamia number QR. Scan the participant's Glocal QR.");
                        return;
                    }
                    await previewStudent(jamiaNo);
                },
                () => { }
            );

        } catch (err: any) {
            console.error("Camera error:", err);

            setError(
                err?.message?.includes("NotAllowed")
                    ? "Camera permission was denied. Please allow camera access."
                    : err?.message ||
                    "Unable to access your camera. Check camera permissions."
            );

            await stopScanner();
        }
    };

    // ------------------------------------------------
    // REDEMPTION
    // ------------------------------------------------

    const redeemPoints = async () => {
        if (!student) return;

        const redeemAmount = Number(amount);

        if (
            !Number.isInteger(redeemAmount) ||
            redeemAmount <= 0
        ) {
            setError("Enter a valid whole-number amount.");
            return;
        }

        if (redeemAmount > student.balance) {
            setError("Insufficient Glocal Points.");
            return;
        }

        if (student.status && student.status !== "active") {
            setError("This student's wallet is blocked.");
            return;
        }

        if (!purpose.trim()) {
            setError("Enter what this payment is for.");
            return;
        }

        const confirmed = window.confirm(
            `Redeem ${redeemAmount} GP from ${student.name}'s wallet for ${purpose.trim()}?`
        );

        if (!confirmed) return;

        setRedeeming(true);
        setError("");

        try {
            const idempotencyKey =
                typeof crypto !== "undefined" &&
                    crypto.randomUUID
                    ? crypto.randomUUID()
                    : `${Date.now()}-${Math.random()}`;

            const data = await apiRequest(
                "glocal/merchant/redeem",
                {
                    jamiaNo: student.jamiaNo,
                    purpose: purpose.trim(),
                    amount: redeemAmount,
                    idempotencyKey,
                }
            );

            const balanceAfter = Number(
                data.balanceAfter ??
                data.balance_after ??
                data.wallet?.balance ??
                Math.max(0, student.balance - redeemAmount)
            );

            setReceipt({
                studentName: student.name,
                jamiaNo: student.jamiaNo,
                merchantName: student.merchantName,
                purpose: purpose.trim(),
                amount: redeemAmount,
                balanceAfter,
                reference: data.reference,
            });

            setStudent(null);
            setAmount("");
            setPurpose("");
        } catch (err: any) {
            setError(
                err.message || "Redemption failed. Please try again."
            );
        } finally {
            setRedeeming(false);
        }
    };

    // ------------------------------------------------
    // CLEANUP
    // ------------------------------------------------

    useEffect(() => {
        return () => {
            const scanner = scannerRef.current;

            if (scanner) {
                if (scanner.isScanning) {
                    scanner.stop().catch(() => { });
                }
                scanner.clear().catch(() => { });
                scannerRef.current = null;
            }
        };
    }, []);

    // ------------------------------------------------
    // AMOUNT CONTROLS
    // ------------------------------------------------

    const numericAmount = Number(amount) || 0;

    const changeAmount = (value: number) => {
        setAmount(
            String(
                Math.max(
                    0,
                    Math.min(student?.balance ?? 0, value)
                )
            )
        );
        setError("");
    };

    // ------------------------------------------------
    // GOOGLE PAY-INSPIRED PAYMENT UI
    // ------------------------------------------------

    if (receipt) {
        return (
            <main className="admin-page min-h-[100dvh] bg-[#f6f8fc] px-4 py-6">
                <div className="mx-auto flex min-h-[calc(100dvh-3rem)] w-full max-w-md items-center">
                    <section className="w-full overflow-hidden rounded-[2rem] bg-white text-center shadow-[0_12px_50px_rgba(20,40,80,0.08)]">
                        <div className="px-6 pb-7 pt-10">
                            <div className="mx-auto flex h-20 w-20 items-center justify-center rounded-full bg-[#e6f4ea]">
                                <CheckCircle2 size={42} className="text-[#188038]" strokeWidth={2.2} />
                            </div>
                            <p className="mt-5 text-xs font-bold uppercase tracking-[0.16em] text-[#188038]">
                                Payment complete
                            </p>
                            <h1 className="mt-2 text-[2.65rem] font-semibold tracking-tight text-[#202124]">
                                {receipt.amount.toLocaleString("en-IN")} <span className="text-xl font-medium text-gray-500">GP</span>
                            </h1>
                            <p className="mt-1 text-sm text-[#5f6368]">Glocal Points redeemed successfully</p>
                        </div>

                        <div className="mx-5 rounded-2xl border border-[#e8eaed] bg-[#f8fafd] p-4 text-left">
                            <p className="mb-3 text-xs font-semibold uppercase tracking-wider text-[#5f6368]">Transaction details</p>
                            <div className="flex justify-between gap-4 py-2 text-sm">
                                <span className="text-[#5f6368]">Participant</span>
                                <span className="text-right font-semibold text-[#202124]">{receipt.studentName}</span>
                            </div>
                            <div className="flex justify-between gap-4 py-2 text-sm">
                                <span className="text-[#5f6368]">Merchant</span>
                                <span className="text-right font-semibold text-[#202124]">{receipt.merchantName}</span>
                            </div>
                            <div className="flex justify-between gap-4 py-2 text-sm">
                                <span className="text-[#5f6368]">Purchase</span>
                                <span className="text-right font-semibold text-[#202124]">{receipt.purpose}</span>
                            </div>
                            <div className="flex justify-between gap-4 py-2 text-sm">
                                <span className="text-[#5f6368]">Jamia number</span>
                                <span className="font-medium text-[#202124]">{receipt.jamiaNo}</span>
                            </div>
                            <div className="flex justify-between gap-4 py-2 text-sm">
                                <span className="text-[#5f6368]">Redeemed</span>
                                <span className="font-semibold text-[#202124]">−{receipt.amount} GP</span>
                            </div>
                            <div className="mt-2 flex justify-between gap-4 border-t border-dashed border-gray-300 pt-4">
                                <span className="text-sm font-semibold text-[#5f6368]">Wallet balance</span>
                                <span className="text-base font-bold text-[#188038]">{receipt.balanceAfter.toLocaleString("en-IN")} GP</span>
                            </div>
                            {receipt.reference && (
                                <p className="mt-3 break-all text-[10px] text-gray-400">Ref: {receipt.reference}</p>
                            )}
                        </div>

                        <div className="space-y-2 p-5">
                            <button
                                onClick={() => { setReceipt(null); setError(""); }}
                                className="min-h-14 w-full rounded-full bg-[#123D29] px-5 text-sm font-semibold text-white transition active:scale-[0.99]"
                            >
                                New payment
                            </button>
                            <button onClick={() => router.back()} className="min-h-11 w-full rounded-full text-sm font-semibold text-[#5f6368]">
                                Back to dashboard
                            </button>
                        </div>
                    </section>
                </div>
            </main>
        );
    }

    return (
        <main className="admin-page min-h-[100dvh] bg-[#f6f8fc] px-3 pb-8 pt-3 sm:px-6 sm:pt-6">
            <div className="mx-auto w-full max-w-md">
                <header className="mb-5 flex items-center gap-3 px-1">
                    <button
                        onClick={() => router.back()}
                        aria-label="Go back"
                        className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-white text-[#3c4043] shadow-sm ring-1 ring-black/5 active:bg-gray-100"
                    >
                        <ArrowLeft size={19} />
                    </button>
                    <div className="min-w-0">
                        <p className="text-[11px] font-semibold uppercase tracking-[0.14em] text-[#5f6368]">Glocal merchant</p>
                        <h1 className="text-lg font-semibold tracking-tight text-[#202124]">Accept payment</h1>
                    </div>
                    <div className="ml-auto flex h-9 w-9 items-center justify-center rounded-full bg-[#e6f4ea] text-[#188038]">
                        <ShoppingBag size={17} />
                    </div>
                </header>

                {error && (
                    <div role="alert" className="mb-3 flex items-start gap-2 rounded-2xl border border-red-100 bg-[#fce8e6] p-3 text-sm text-[#b3261e]">
                        <AlertCircle size={17} className="mt-0.5 shrink-0" />
                        <span>{error}</span>
                    </div>
                )}

                {!student && !loadingPreview && (
                    <section className="overflow-hidden rounded-[1.75rem] bg-white shadow-[0_8px_30px_rgba(20,40,80,0.06)] ring-1 ring-black/[0.04]">
                        <div className="px-5 pb-5 pt-6 text-center">
                            <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-full bg-[#e8f0fe] text-[#1a73e8]">
                                <ScanLine size={29} />
                            </div>
                            <h2 className="mt-4 text-xl font-semibold tracking-tight text-[#202124]">Scan to get started</h2>
                            <p className="mx-auto mt-1 max-w-[260px] text-sm leading-5 text-[#5f6368]">
                                Ask the student to open their Glocal QR code.
                            </p>
                        </div>

                        {cameraOpen ? (
                            <div className="px-4 pb-5">
                                <div className="overflow-hidden rounded-2xl bg-black">
                                    <div id="glocal-qr-reader" className="min-h-[280px] w-full" />
                                </div>
                                <button onClick={stopScanner} className="mt-3 min-h-12 w-full rounded-full border border-[#dadce0] text-sm font-semibold text-[#3c4043] active:bg-gray-50">
                                    <X size={16} className="mr-2 inline" /> Close scanner
                                </button>
                            </div>
                        ) : (
                            <div className="px-5 pb-6">
                                <button
                                    onClick={startScanner}
                                    className="flex min-h-14 w-full items-center justify-center gap-2 rounded-full bg-[#123D29] px-5 text-sm font-semibold text-white shadow-sm transition active:scale-[0.99]"
                                >
                                    <Camera size={19} /> Scan student QR
                                </button>
                                <p className="mt-3 text-center text-[11px] text-[#80868b]">
                                    Secure, one-time QR verification
                                </p>
                            </div>
                        )}
                    </section>
                )}

                {loadingPreview && (
                    <section className="flex min-h-64 flex-col items-center justify-center rounded-[1.75rem] bg-white p-6 shadow-sm">
                        <Loader2 size={30} className="animate-spin text-[#188038]" />
                        <p className="mt-3 text-sm font-medium text-[#5f6368]">Verifying payment account…</p>
                    </section>
                )}

                {student && (
                    <section className="overflow-hidden rounded-[1.75rem] bg-white shadow-[0_8px_30px_rgba(20,40,80,0.06)] ring-1 ring-black/[0.04]">
                        <div className="px-5 pt-5">
                            <div className="flex items-center gap-3">
                                <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-full bg-[#e8f0fe] text-lg font-semibold text-[#1967d2]">
                                    {student.name.trim().charAt(0).toUpperCase()}
                                </div>
                                <div className="min-w-0 flex-1">
                                    <div className="flex items-center gap-1 text-[11px] font-semibold text-[#188038]">
                                        <CheckCircle2 size={13} /> VERIFIED ACCOUNT
                                    </div>
                                    <h2 className="truncate text-base font-semibold text-[#202124]">{student.name}</h2>
                                    <p className="text-xs text-[#5f6368]">Jamia No. {student.jamiaNo}</p>
                                </div>
                                <button
                                    onClick={() => { setStudent(null); setAmount(""); setPurpose(""); setError(""); }}
                                    aria-label="Change student"
                                    className="rounded-full p-2 text-[#5f6368] hover:bg-gray-100"
                                >
                                    <X size={18} />
                                </button>
                            </div>

                            <div className="mt-5 rounded-2xl bg-[#f8fafd] px-4 py-3">
                                <div className="flex items-center justify-between">
                                    <span className="text-xs font-medium text-[#5f6368]">Available Glocal balance</span>
                                    <span className="rounded-full bg-[#e6f4ea] px-2.5 py-1 text-[10px] font-semibold text-[#188038]">ACTIVE</span>
                                </div>
                                <p className="mt-1 text-2xl font-semibold tracking-tight text-[#202124]">
                                    {student.balance.toLocaleString("en-IN")} <span className="text-sm font-medium text-[#5f6368]">GP</span>
                                </p>
                            </div>
                        </div>

                        <div className="px-5 pb-5 pt-6">
                            <div className="text-center">
                                <p className="text-xs font-medium text-[#5f6368]">Enter amount to redeem</p>
                                <div className="mt-2 flex items-baseline justify-center gap-2 border-b border-[#dadce0] pb-3">
                                    <span className="text-3xl font-normal text-[#5f6368]">GP</span>
                                    <input
                                        id="redeem-amount"
                                        type="number"
                                        inputMode="numeric"
                                        min="1"
                                        max={student.balance}
                                        step="1"
                                        value={amount}
                                        onChange={(e) => { setAmount(e.target.value); setError(""); }}
                                        placeholder="0"
                                        className="w-44 min-w-0 bg-transparent text-center text-5xl font-semibold tracking-tight text-[#202124] outline-none placeholder:text-[#dadce0]"
                                    />
                                </div>
                                <p className="mt-2 text-[11px] text-[#80868b]">Maximum {student.balance.toLocaleString("en-IN")} GP</p>
                            </div>

                            <label className="mt-5 block text-left">
                                <span className="text-xs font-medium text-[#5f6368]">What is this payment for?</span>
                                <input
                                    type="text"
                                    maxLength={180}
                                    value={purpose}
                                    onChange={(event) => { setPurpose(event.target.value); setError(""); }}
                                    placeholder="e.g. Lunch, stationery, store purchase"
                                    className="mt-2 min-h-12 w-full rounded-xl border border-[#dadce0] px-3 text-sm text-[#202124] outline-none focus:border-[#188038]"
                                />
                            </label>

                            {hasSuggestedAmount && (
                                <p className="mt-3 rounded-xl bg-[#fef7e0] px-3 py-2 text-xs leading-5 text-[#8a5b00]">
                                    Cart total was added automatically. Verify the amount before proceeding.
                                </p>
                            )}

                            <div className="mt-5 grid grid-cols-4 gap-2">
                                {[10, 25, 50, 100].map((value) => (
                                    <button
                                        key={value}
                                        type="button"
                                        disabled={value > student.balance}
                                        onClick={() => changeAmount(value)}
                                        className={`min-h-11 rounded-full border text-xs font-semibold transition ${numericAmount === value
                                                ? "border-[#123D29] bg-[#e6f4ea] text-[#123D29]"
                                                : "border-[#dadce0] bg-white text-[#3c4043] active:bg-gray-50"
                                            } disabled:cursor-not-allowed disabled:opacity-30`}
                                    >
                                        {value} GP
                                    </button>
                                ))}
                            </div>

                            <div className="mt-5 rounded-2xl border border-[#e8eaed] px-4 py-3">
                                <div className="flex justify-between text-xs">
                                    <span className="text-[#5f6368]">Payment to</span>
                                    <span className="font-medium text-[#202124]">{student.merchantName}</span>
                                </div>
                                <div className="mt-2 flex justify-between gap-4 text-xs">
                                    <span className="text-[#5f6368]">For</span>
                                    <span className="text-right font-medium text-[#202124]">{purpose.trim() || "Add a purchase purpose"}</span>
                                </div>
                                <div className="mt-2 flex justify-between text-xs">
                                    <span className="text-[#5f6368]">Amount</span>
                                    <span className="font-semibold text-[#202124]">{numericAmount.toLocaleString("en-IN")} GP</span>
                                </div>
                            </div>

                            <button
                                onClick={redeemPoints}
                                disabled={redeeming || !purpose.trim() || !amount || !Number.isInteger(numericAmount) || numericAmount <= 0 || numericAmount > student.balance}
                                className="mt-5 flex min-h-14 w-full items-center justify-center gap-2 rounded-full bg-[#123D29] px-4 text-sm font-semibold text-white shadow-sm transition active:scale-[0.99] disabled:cursor-not-allowed disabled:opacity-40"
                            >
                                {redeeming ? <Loader2 size={18} className="animate-spin" /> : <ShoppingBag size={18} />}
                                {redeeming ? "Processing payment…" : `Confirm · ${numericAmount.toLocaleString("en-IN")} GP`}
                            </button>
                            <p className="mt-3 text-center text-[10px] text-[#80868b]">
                                <span className="inline-flex items-center gap-1"><CheckCircle2 size={11} /> Secure Glocal transaction</span>
                            </p>
                        </div>
                    </section>
                )}
            </div>
        </main>
    );
}
