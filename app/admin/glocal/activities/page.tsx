
"use client";

import { useCallback, useEffect, useMemo, useState } from "react";
import { QRCodeCanvas } from "qrcode.react";
import {
    CalendarDays,
    Coins,
    Download,
    Plus,
    QrCode,
    RefreshCw,
    Search,
    X,
    Clock,
    Users,
    CircleCheck,
    AlertCircle,
    MapPin,
} from "lucide-react";

import {
    endpoint,
    Heading,
    Panel,
    num,
} from "@/components/glocal-admin/helpers";

// --------------------------------------------------
// TYPES
// --------------------------------------------------

type Activity = {
    id: number;
    eventId?: number | null;
    requiresRegistration?: boolean;
    title: string;
    description?: string | null;
    coins: number;
    startsAt?: string | null;
    endsAt?: string | null;
    venueLatitude?: number | null;
    venueLongitude?: number | null;
    status: "active" | "inactive" | "draft";
    claims?: number;
    coinsDistributed?: number;
    createdAt?: string;
};

type ActivityQR = {
    activityId: number;
    title: string;
    qrToken: string;
};

// --------------------------------------------------
// HELPERS
// --------------------------------------------------

const emptyForm = {
    title: "",
    description: "",
    coins: "50",
    eventId: "",
    requiresRegistration: false,
    startsAt: "",
    endsAt: "",
    venueLatitude: null as number | null,
    venueLongitude: null as number | null,
    venueAccuracy: null as number | null,
};

type DeviceLocation = { latitude: number; longitude: number; accuracy: number };

function captureDeviceLocation(): Promise<DeviceLocation> {
    if (!navigator.geolocation) {
        return Promise.reject(new Error("This browser does not support location access."));
    }

    return new Promise((resolve, reject) => {
        navigator.geolocation.getCurrentPosition(
            ({ coords }) => resolve({
                latitude: coords.latitude,
                longitude: coords.longitude,
                accuracy: coords.accuracy,
            }),
            (error) => reject(new Error(
                error.code === error.PERMISSION_DENIED
                    ? "Allow location access in your browser settings and try again."
                    : "Unable to get your location. Check that location services are enabled and retry."
            )),
            { enableHighAccuracy: true, timeout: 20000, maximumAge: 0 }
        );
    });
}

function getErrorMessage(error: unknown, fallback: string) {
    return error instanceof Error ? error.message : fallback;
}

function formatDate(value?: string | null) {
    if (!value) return "Not specified";

    const date = new Date(value);

    if (Number.isNaN(date.getTime())) return "Not specified";

    return date.toLocaleString("en-IN", {
        dateStyle: "medium",
        timeStyle: "short",
    });
}

function StatusBadge({ status }: { status: string }) {
    const styles: Record<string, string> = {
        active: "bg-emerald-50 text-emerald-700",
        inactive: "bg-slate-100 text-slate-600",
        draft: "bg-amber-50 text-amber-700",
    };

    return (
        <span
            className={`rounded-full px-3 py-1 text-xs font-semibold capitalize ${styles[status] || styles.inactive
                }`}
        >
            {status}
        </span>
    );
}

// --------------------------------------------------
// MAIN PAGE
// --------------------------------------------------

export default function ActivitiesPage() {
    const [activities, setActivities] = useState<Activity[]>([]);

    const [form, setForm] = useState(emptyForm);

    const [qr, setQR] = useState<ActivityQR | null>(null);

    const [search, setSearch] = useState("");

    const [statusFilter, setStatusFilter] = useState("all");

    const [loading, setLoading] = useState(true);
    const [creating, setCreating] = useState(false);
    const [regeneratingId, setRegeneratingId] = useState<number | null>(null);
    const [locationUpdatingId, setLocationUpdatingId] = useState<number | null>(null);

    const [error, setError] = useState("");
    const [success, setSuccess] = useState("");

    // --------------------------------------------------
    // FETCH ACTIVITIES
    // --------------------------------------------------

    const loadActivities = useCallback(async () => {
        setLoading(true);
        setError("");

        try {
            const response = await endpoint(
                "/api/glocal/admin/activities"
            );

            setActivities(
                Array.isArray(response.data)
                    ? response.data
                    : []
            );
        } catch (err: any) {
            setError(
                err.message || "Unable to load activities"
            );
        } finally {
            setLoading(false);
        }
    }, []);

    useEffect(() => {
        loadActivities();
    }, [loadActivities]);

    // --------------------------------------------------
    // CREATE ACTIVITY
    // --------------------------------------------------

    async function createActivity(
        e: React.FormEvent<HTMLFormElement>
    ) {
        e.preventDefault();

        setError("");
        setSuccess("");

        const coins = Number(form.coins);

        if (
            !form.title.trim() ||
            !Number.isSafeInteger(coins) ||
            coins <= 0
        ) {
            setError(
                "Enter a valid activity title and positive whole-number coin amount."
            );
            return;
        }

        if (
            form.requiresRegistration &&
            (
                !form.eventId.trim() ||
                !Number.isSafeInteger(Number(form.eventId)) ||
                Number(form.eventId) <= 0
            )
        ) {
            setError("Enter a valid Event ID when registration is required.");
            return;
        }

        if (
            form.eventId.trim() &&
            (
                !Number.isSafeInteger(Number(form.eventId)) ||
                Number(form.eventId) <= 0
            )
        ) {
            setError("Enter a valid positive Event ID.");
            return;
        }

        if (
            form.startsAt &&
            form.endsAt &&
            new Date(form.startsAt).getTime() >=
            new Date(form.endsAt).getTime()
        ) {
            setError(
                "End date must be later than start date."
            );
            return;
        }

        setCreating(true);

        try {
            const payload = {
                title: form.title.trim(),
                description: form.description.trim(),
                coins,
                eventId: form.eventId.trim()
                    ? Number(form.eventId)
                    : null,
                requiresRegistration: form.requiresRegistration,

                startsAt: form.startsAt
                    ? new Date(form.startsAt).toISOString()
                    : null,

                endsAt: form.endsAt
                    ? new Date(form.endsAt).toISOString()
                    : null,
                venueLatitude: form.venueLatitude,
                venueLongitude: form.venueLongitude,
            };

            const response = await endpoint(
                "/api/glocal/admin/activities",
                {
                    method: "POST",
                    body: JSON.stringify(payload),
                }
            );

            const activity = response.data;

            // Store the raw token in temporary UI state.
            // Backend returns it only once.
            setQR({
                activityId: Number(activity.id),
                title: activity.title,
                qrToken: activity.qrToken,
            });

            setSuccess(
                "Activity created successfully. Download its QR code."
            );

            setForm(emptyForm);

            await loadActivities();
        } catch (err: any) {
            setError(
                err.message || "Unable to create activity"
            );
        } finally {
            setCreating(false);
        }
    }

    async function captureFormLocation() {
        setError("");
        try {
            const location = await captureDeviceLocation();
            setForm((current) => ({
                ...current,
                venueLatitude: location.latitude,
                venueLongitude: location.longitude,
                venueAccuracy: location.accuracy,
            }));
        } catch (err: unknown) {
            setError(getErrorMessage(err, "Unable to capture venue location"));
        }
    }

    async function updateActivityLocation(activity: Activity) {
        setError("");
        setSuccess("");
        setLocationUpdatingId(activity.id);
        try {
            const location = await captureDeviceLocation();
            await endpoint(`/api/glocal/admin/activities/${activity.id}/location`, {
                method: "POST",
                body: JSON.stringify({ latitude: location.latitude, longitude: location.longitude }),
            });
            setActivities((current) => current.map((item) => item.id === activity.id
                ? { ...item, venueLatitude: location.latitude, venueLongitude: location.longitude }
                : item));
            setSuccess(`Venue location updated for ${activity.title}. GPS accuracy: ±${location.accuracy.toFixed(1)} m.`);
        } catch (err: unknown) {
            setError(getErrorMessage(err, "Unable to update venue location"));
        } finally {
            setLocationUpdatingId(null);
        }
    }

    async function clearActivityLocation(activity: Activity) {
        if (!window.confirm(`Clear the venue location for "${activity.title}"? Participants will not be able to claim until a location is added again.`)) return;
        setError("");
        setSuccess("");
        setLocationUpdatingId(activity.id);
        try {
            await endpoint(`/api/glocal/admin/activities/${activity.id}/location`, {
                method: "POST",
                body: JSON.stringify({ latitude: null, longitude: null }),
            });
            setActivities((current) => current.map((item) => item.id === activity.id
                ? { ...item, venueLatitude: null, venueLongitude: null }
                : item));
            setSuccess(`Venue location cleared for ${activity.title}.`);
        } catch (err: unknown) {
            setError(getErrorMessage(err, "Unable to clear venue location"));
        } finally {
            setLocationUpdatingId(null);
        }
    }

    // --------------------------------------------------
    // REGENERATE QR
    // --------------------------------------------------

    async function regenerateQR(activity: Activity) {
        const confirmed = window.confirm(
            `Regenerate the QR code for "${activity.title}"?\n\nThe previous QR code will stop working immediately.`
        );

        if (!confirmed) return;

        setError("");
        setSuccess("");

        setRegeneratingId(activity.id);

        try {
            const response = await endpoint(
                `/api/glocal/admin/activities/${activity.id}/regenerate-qr`,
                {
                    method: "POST",
                    body: JSON.stringify({}),
                }
            );

            setQR({
                activityId: activity.id,
                title: activity.title,
                qrToken: response.data.qrToken,
            });

            setSuccess(
                "New QR generated. The previous QR is now invalid."
            );
        } catch (err: any) {
            setError(
                err.message || "Unable to regenerate QR"
            );
        } finally {
            setRegeneratingId(null);
        }
    }

    // --------------------------------------------------
    // DOWNLOAD QR
    // --------------------------------------------------

    function downloadQR() {
        const canvas = document.querySelector(
            "#glocal-activity-qr canvas"
        ) as HTMLCanvasElement | null;

        if (!canvas || !qr) {
            setError("QR image is not ready.");
            return;
        }

        const link = document.createElement("a");

        link.download = `glocal-activity-${qr.activityId}.png`;

        link.href = canvas.toDataURL("image/png");

        link.click();
    }

    // --------------------------------------------------
    // FILTER ACTIVITIES
    // --------------------------------------------------

    const filteredActivities = useMemo(() => {
        return activities.filter((activity) => {
            const matchesSearch =
                activity.title
                    .toLowerCase()
                    .includes(search.toLowerCase()) ||
                String(activity.id).includes(search);

            const matchesStatus =
                statusFilter === "all" ||
                activity.status === statusFilter;

            return matchesSearch && matchesStatus;
        });
    }, [activities, search, statusFilter]);

    // --------------------------------------------------
    // STATISTICS
    // --------------------------------------------------

    const stats = useMemo(() => {
        return {
            total: activities.length,

            active: activities.filter(
                (a) => a.status === "active"
            ).length,

            claims: activities.reduce(
                (sum, a) => sum + Number(a.claims || 0),
                0
            ),

            distributed: activities.reduce(
                (sum, a) =>
                    sum + Number(a.coinsDistributed || 0),
                0
            ),
        };
    }, [activities]);

    // --------------------------------------------------
    // UI
    // --------------------------------------------------

    return (
        <main className="admin-page space-y-6">

            <Heading
                title="Activities & QR Codes"
                desc="Create reward activities, manage shared QR codes and monitor student claims."
            />

            {/* ALERTS */}

            {error && (
                <div className="flex items-center gap-3 rounded-xl border border-red-200 bg-red-50 p-4 text-sm text-red-700">
                    <AlertCircle size={18} />
                    {error}
                    <button
                        onClick={() => setError("")}
                        className="ml-auto"
                    >
                        <X size={16} />
                    </button>
                </div>
            )}

            {success && (
                <div className="flex items-center gap-3 rounded-xl border border-emerald-200 bg-emerald-50 p-4 text-sm text-emerald-700">
                    <CircleCheck size={18} />
                    {success}
                    <button
                        onClick={() => setSuccess("")}
                        className="ml-auto"
                    >
                        <X size={16} />
                    </button>
                </div>
            )}

            {/* STATISTICS */}

            <div className="grid grid-cols-2 mt-6 gap-3 xl:grid-cols-4">

                {[
                    {
                        label: "Total activities",
                        value: stats.total,
                        icon: CalendarDays,
                    },
                    {
                        label: "Active activities",
                        value: stats.active,
                        icon: CircleCheck,
                    },
                    {
                        label: "Total claims",
                        value: stats.claims,
                        icon: Users,
                    },
                    {
                        label: "Coins distributed",
                        value: stats.distributed,
                        icon: Coins,
                    },
                ].map((item) => {
                    const Icon = item.icon;

                    return (
                        <Panel key={item.label}>
                            <div className="flex items-center justify-between">
                                <span className="text-xs font-medium text-slate-500">
                                    {item.label}
                                </span>

                                <span className="rounded-xl bg-[#eaf2ec] p-2 text-[#183c30]">
                                    <Icon size={18} />
                                </span>
                            </div>

                            <p className="mt-4 text-2xl font-bold text-[#183c30]">
                                {num(item.value)}
                            </p>
                        </Panel>
                    );
                })}

            </div>

            {/* MAIN CONTENT */}

            <div className="grid items-start gap-5 xl:grid-cols-[360px_1fr]">

                {/* CREATE ACTIVITY */}

                <Panel>
                    <div className="mb-5 flex items-center gap-3">
                        <div className="rounded-xl bg-[#eaf2ec] p-3 text-[#183c30]">
                            <Plus size={20} />
                        </div>

                        <div>
                            <h2 className="font-bold text-[#183c30]">
                                Create activity
                            </h2>

                            <p className="text-xs text-slate-400">
                                Add a new reward program
                            </p>
                        </div>
                    </div>

                    <form
                        onSubmit={createActivity}
                        className="space-y-4"
                    >

                        {/* TITLE */}

                        <div>
                            <label className="text-sm font-medium text-slate-700">
                                Activity title
                            </label>

                            <input
                                type="text"
                                required
                                maxLength={150}
                                value={form.title}
                                onChange={(e) =>
                                    setForm({
                                        ...form,
                                        title: e.target.value,
                                    })
                                }
                                placeholder="e.g. Expert Convos"
                                className="mt-1.5 w-full rounded-xl border border-slate-200 px-3 py-3 text-sm outline-none transition focus:border-[#527d67] focus:ring-2 focus:ring-[#527d67]/10"
                            />
                        </div>

                        {/* DESCRIPTION */}

                        <div>
                            <label className="text-sm font-medium text-slate-700">
                                Description
                            </label>

                            <textarea
                                rows={3}
                                value={form.description}
                                onChange={(e) =>
                                    setForm({
                                        ...form,
                                        description: e.target.value,
                                    })
                                }
                                placeholder="Describe this activity..."
                                className="mt-1.5 w-full resize-none rounded-xl border border-slate-200 px-3 py-3 text-sm outline-none transition focus:border-[#527d67] focus:ring-2 focus:ring-[#527d67]/10"
                            />
                        </div>

                        {/* OPTIONAL VENUE POINT */}
                        <div className="rounded-xl border border-slate-200 p-4">
                            <div className="flex items-start justify-between gap-3">
                                <div>
                                    <p className="text-sm font-semibold text-slate-700">Venue location</p>
                                    <p className="mt-1 text-xs leading-5 text-slate-400">
                                        Optional during creation. Claims stay disabled until an admin saves this venue point.
                                    </p>
                                    {form.venueLatitude != null && form.venueLongitude != null && (
                                        <p className="mt-2 text-xs text-emerald-700">
                                            Captured ({form.venueLatitude.toFixed(6)}, {form.venueLongitude.toFixed(6)}) · accuracy ±{(form.venueAccuracy ?? 0).toFixed(1)} m
                                        </p>
                                    )}
                                </div>
                                <button
                                    type="button"
                                    onClick={captureFormLocation}
                                    className="inline-flex shrink-0 items-center gap-1.5 rounded-lg border border-slate-200 px-3 py-2 text-xs font-semibold text-[#315c48] hover:bg-emerald-50"
                                >
                                    <MapPin size={14} />
                                    {form.venueLatitude == null ? "Capture location" : "Capture again"}
                                </button>
                            </div>
                        </div>

                        {/* LINKED EVENT ID */}

                        <div>
                            <label className="text-sm font-medium text-slate-700">
                                Linked Event ID
                                <span className="ml-2 text-xs text-slate-400">
                                    Optional
                                </span>
                            </label>

                            <input
                                type="number"
                                min="1"
                                step="1"
                                value={form.eventId}
                                onChange={(e) =>
                                    setForm({
                                        ...form,
                                        eventId: e.target.value,
                                    })
                                }
                                placeholder="Enter event ID (e.g. 12)"
                                className="mt-1.5 w-full rounded-xl border border-slate-200 px-3 py-3 text-sm outline-none transition focus:border-[#527d67] focus:ring-2 focus:ring-[#527d67]/10"
                            />

                            <p className="mt-1 text-xs text-slate-400">
                                Link this Glocal activity to an existing event.
                            </p>
                        </div>

                        {/* REQUIRE EVENT REGISTRATION */}

                        <div className="rounded-xl border border-slate-200 p-4">
                            <label className="flex cursor-pointer items-start gap-3">
                                <input
                                    type="checkbox"
                                    checked={form.requiresRegistration}
                                    onChange={(e) =>
                                        setForm({
                                            ...form,
                                            requiresRegistration: e.target.checked,
                                        })
                                    }
                                    className="mt-1 h-4 w-4 accent-[#183c30]"
                                />

                                <div>
                                    <p className="text-sm font-semibold text-slate-700">
                                        Require Event Registration
                                    </p>

                                    <p className="mt-1 text-xs leading-5 text-slate-400">
                                        Students must register for the linked event before claiming Glocal Coins.
                                    </p>
                                </div>
                            </label>
                        </div>

                        {/* COINS */}

                        <div>
                            <label className="text-sm font-medium text-slate-700">
                                Reward coins
                            </label>

                            <div className="relative mt-1.5">
                                <Coins
                                    size={17}
                                    className="absolute left-3 top-1/2 -translate-y-1/2 text-amber-500"
                                />

                                <input
                                    type="number"
                                    min="1"
                                    step="1"
                                    required
                                    value={form.coins}
                                    onChange={(e) =>
                                        setForm({
                                            ...form,
                                            coins: e.target.value,
                                        })
                                    }
                                    className="w-full rounded-xl border border-slate-200 py-3 pl-10 pr-3 text-sm outline-none focus:border-[#527d67]"
                                />
                            </div>
                        </div>

                        {/* START DATE */}

                        <div>
                            <label className="text-sm font-medium text-slate-700">
                                Starts at
                                <span className="ml-2 text-xs text-slate-400">
                                    Optional
                                </span>
                            </label>

                            <input
                                type="datetime-local"
                                value={form.startsAt}
                                onChange={(e) =>
                                    setForm({
                                        ...form,
                                        startsAt: e.target.value,
                                    })
                                }
                                className="mt-1.5 w-full rounded-xl border border-slate-200 px-3 py-3 text-sm outline-none focus:border-[#527d67]"
                            />
                        </div>

                        {/* END DATE */}

                        <div>
                            <label className="text-sm font-medium text-slate-700">
                                Ends at
                                <span className="ml-2 text-xs text-slate-400">
                                    Optional
                                </span>
                            </label>

                            <input
                                type="datetime-local"
                                value={form.endsAt}
                                onChange={(e) =>
                                    setForm({
                                        ...form,
                                        endsAt: e.target.value,
                                    })
                                }
                                className="mt-1.5 w-full rounded-xl border border-slate-200 px-3 py-3 text-sm outline-none focus:border-[#527d67]"
                            />
                        </div>

                        {/* SUBMIT */}

                        <button
                            type="submit"
                            disabled={creating}
                            className="flex w-full items-center justify-center gap-2 rounded-xl bg-[#183c30] px-4 py-3 text-sm font-semibold text-white transition hover:bg-[#245342] disabled:opacity-50"
                        >
                            {creating ? (
                                <RefreshCw
                                    size={17}
                                    className="animate-spin"
                                />
                            ) : (
                                <Plus size={17} />
                            )}

                            {creating
                                ? "Creating activity..."
                                : "Create activity & generate QR"}
                        </button>

                        <p className="text-xs leading-5 text-slate-400">
                            A secure QR token will be generated automatically.
                            New activities are created as active by your current backend.
                        </p>
                    </form>
                </Panel>

                {/* ACTIVITY LIST */}

                <Panel>

                    <div className="mb-5 flex flex-wrap items-center justify-between gap-3">

                        <div>
                            <h2 className="font-bold text-[#183c30]">
                                All activities
                            </h2>

                            <p className="mt-1 text-xs text-slate-400">
                                Manage activities and their QR codes
                            </p>
                        </div>

                        <button
                            onClick={loadActivities}
                            disabled={loading}
                            className="rounded-xl border border-slate-200 p-2.5 text-slate-500 transition hover:bg-slate-50"
                        >
                            <RefreshCw
                                size={17}
                                className={loading ? "animate-spin" : ""}
                            />
                        </button>

                    </div>

                    {/* SEARCH AND FILTER */}

                    <div className="mb-5 flex flex-col gap-3 sm:flex-row">

                        <div className="relative flex-1">
                            <Search
                                size={17}
                                className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400"
                            />

                            <input
                                value={search}
                                onChange={(e) =>
                                    setSearch(e.target.value)
                                }
                                placeholder="Search activities..."
                                className="w-full rounded-xl border border-slate-200 py-2.5 pl-10 pr-3 text-sm outline-none focus:border-[#527d67]"
                            />
                        </div>

                        <select
                            value={statusFilter}
                            onChange={(e) =>
                                setStatusFilter(e.target.value)
                            }
                            className="rounded-xl border border-slate-200 px-3 py-2.5 text-sm outline-none focus:border-[#527d67]"
                        >
                            <option value="all">All statuses</option>
                            <option value="active">Active</option>
                            <option value="inactive">Inactive</option>
                            <option value="draft">Draft</option>
                        </select>

                    </div>

                    {/* TABLE */}

                    <div className="overflow-x-auto">

                        <table className="w-full min-w-[720px] text-left text-sm">

                            <thead>
                                <tr className="border-b border-slate-100 text-xs font-semibold uppercase tracking-wide text-slate-400">
                                    <th className="px-3 py-3">Activity</th>
                                    <th className="px-3 py-3">Reward</th>
                                    <th className="px-3 py-3">Claims</th>
                                    <th className="px-3 py-3">Distributed</th>
                                    <th className="px-3 py-3">Status</th>
                                    <th className="px-3 py-3 text-right">Action</th>
                                </tr>
                            </thead>

                            <tbody>

                                {filteredActivities.map((activity) => (

                                    <tr
                                        key={activity.id}
                                        className="border-b border-slate-100 transition hover:bg-slate-50/70"
                                    >

                                        {/* ACTIVITY */}

                                        <td className="px-3 py-4">
                                            <p className="font-semibold text-slate-800">
                                                {activity.title}
                                            </p>

                                            <p className="mt-1 text-xs text-slate-400">
                                                ID: {activity.id}
                                            </p>

                                            {activity.eventId != null && (
                                                <p className="mt-1 text-xs text-slate-500">
                                                    Event ID: {activity.eventId}
                                                    {activity.requiresRegistration && (
                                                        <span className="ml-2 text-emerald-600">
                                                            · Registration required
                                                        </span>
                                                    )}
                                                </p>
                                            )}

                                            <p className="mt-1 text-xs text-slate-400">
                                                {formatDate(activity.startsAt)}
                                            </p>
                                            <p className={`mt-1 text-xs ${activity.venueLatitude != null && activity.venueLongitude != null ? "text-emerald-700" : "text-amber-700"}`}>
                                                {activity.venueLatitude != null && activity.venueLongitude != null
                                                    ? `Venue set · ${activity.venueLatitude.toFixed(6)}, ${activity.venueLongitude.toFixed(6)}`
                                                    : "Venue location not set · claims blocked"}
                                            </p>
                                        </td>

                                        {/* COINS */}

                                        <td className="px-3 py-4">
                                            <span className="inline-flex items-center gap-1.5 font-semibold text-amber-600">
                                                <Coins size={15} />
                                                {num(activity.coins)}
                                            </span>
                                        </td>

                                        {/* CLAIMS */}

                                        <td className="px-3 py-4">
                                            <span className="inline-flex items-center gap-1.5">
                                                <Users
                                                    size={15}
                                                    className="text-slate-400"
                                                />
                                                {num(activity.claims)}
                                            </span>
                                        </td>

                                        {/* DISTRIBUTED */}

                                        <td className="px-3 py-4 font-medium text-emerald-700">
                                            {num(activity.coinsDistributed)}
                                        </td>

                                        {/* STATUS */}

                                        <td className="px-3 py-4">
                                            <StatusBadge
                                                status={activity.status}
                                            />
                                        </td>

                                        {/* ACTION */}

                                        <td className="px-3 py-4 text-right">

                                            <div className="flex flex-col items-end gap-2">
                                                <button
                                                    onClick={() => updateActivityLocation(activity)}
                                                    disabled={locationUpdatingId === activity.id}
                                                    className="inline-flex items-center gap-1.5 whitespace-nowrap rounded-lg border border-slate-200 px-3 py-2 text-xs font-semibold text-[#315c48] transition hover:border-[#315c48] hover:bg-emerald-50 disabled:opacity-50"
                                                >
                                                    <MapPin size={14} />
                                                    {locationUpdatingId === activity.id
                                                        ? "Saving location..."
                                                        : activity.venueLatitude != null ? "Update location" : "Set location"}
                                                </button>
                                                {activity.venueLatitude != null && (
                                                    <button
                                                        onClick={() => clearActivityLocation(activity)}
                                                        disabled={locationUpdatingId === activity.id}
                                                        className="text-xs font-medium text-rose-600 hover:underline disabled:opacity-50"
                                                    >
                                                        Clear location
                                                    </button>
                                                )}

                                            <button
                                                onClick={() =>
                                                    regenerateQR(activity)
                                                }
                                                disabled={
                                                    regeneratingId === activity.id
                                                }
                                                className="inline-flex items-center gap-1.5 whitespace-nowrap rounded-lg border border-slate-200 px-3 py-2 text-xs font-semibold text-[#315c48] transition hover:border-[#315c48] hover:bg-emerald-50 disabled:opacity-50"
                                            >
                                                <QrCode size={14} />

                                                {regeneratingId === activity.id
                                                    ? "Generating..."
                                                    : "Regenerate QR"}
                                            </button>
                                            </div>

                                        </td>

                                    </tr>

                                ))}

                                {!loading &&
                                    filteredActivities.length === 0 && (
                                        <tr>
                                            <td
                                                colSpan={6}
                                                className="py-16 text-center"
                                            >
                                                <CalendarDays
                                                    size={30}
                                                    className="mx-auto mb-3 text-slate-300"
                                                />

                                                <p className="font-medium text-slate-500">
                                                    No activities found
                                                </p>

                                                <p className="mt-1 text-xs text-slate-400">
                                                    Create an activity or change your search.
                                                </p>
                                            </td>
                                        </tr>
                                    )}

                                {loading && (
                                    <tr>
                                        <td
                                            colSpan={6}
                                            className="py-16 text-center text-sm text-slate-400"
                                        >
                                            Loading activities...
                                        </td>
                                    </tr>
                                )}

                            </tbody>

                        </table>

                    </div>

                    <div className="mt-4 border-t border-slate-100 pt-4 text-xs text-slate-400">
                        Showing {filteredActivities.length} of {activities.length} activities
                    </div>

                </Panel>

            </div>

            {/* QR MODAL */}

            {qr && (
                <div className="fixed inset-0 z-[100] flex items-center justify-center bg-black/50 p-4">

                    <div className="w-full max-w-md rounded-3xl bg-white p-6 shadow-2xl">

                        <div className="mb-5 flex items-center justify-between">

                            <div>
                                <h2 className="text-lg font-bold text-[#183c30]">
                                    Activity QR Code
                                </h2>

                                <p className="mt-1 text-xs text-slate-400">
                                    {qr.title} · ID {qr.activityId}
                                </p>
                            </div>

                            <button
                                onClick={() => setQR(null)}
                                className="rounded-xl p-2 text-slate-400 transition hover:bg-slate-100"
                            >
                                <X size={20} />
                            </button>

                        </div>

                        {/* QR */}

                        <div className="flex justify-center rounded-2xl bg-slate-50 p-5">

                            <div
                                id="glocal-activity-qr"
                                className="rounded-xl bg-white p-3 shadow-sm"
                            >
                                <QRCodeCanvas
                                    value={qr.qrToken}
                                    size={250}
                                    level="H"
                                    includeMargin
                                />

                            </div>

                        </div>

                        <div className="mt-5 text-center">

                            <p className="font-semibold text-[#183c30]">
                                Ready for student scanning
                            </p>

                            <p className="mt-2 text-xs leading-5 text-slate-500">
                                Students can scan this shared activity QR
                                using their Rendezvous app. Each student
                                can claim this activity only once.
                            </p>

                        </div>

                        <button
                            onClick={downloadQR}
                            className="mt-5 flex w-full items-center justify-center gap-2 rounded-xl bg-[#183c30] px-4 py-3 text-sm font-semibold text-white transition hover:bg-[#245342]"
                        >
                            <Download size={17} />
                            Download QR Code
                        </button>

                        <button
                            onClick={() => setQR(null)}
                            className="mt-2 w-full rounded-xl border border-slate-200 px-4 py-3 text-sm font-medium text-slate-600 hover:bg-slate-50"
                        >
                            Close
                        </button>

                    </div>

                </div>
            )}

        </main>
    );
}
