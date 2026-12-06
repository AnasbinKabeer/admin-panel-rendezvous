"use client";

import { useCallback, useEffect, useMemo, useState, type FormEvent } from "react";
import {
    CalendarDays,
    Clock3,
    MapPin,
    Pencil,
    Plus,
    Coins,
    Search,
    Trash2,
    X,
} from "lucide-react";
import { apiFetch } from "@/lib/api";

type EventStatus = "draft" | "published" | "cancelled";

interface FestivalEvent {
    id: number;
    title: string;
    description?: string | null;
    category?: string | null;
    venue?: string | null;
    event_date?: string | null;
    start_time?: string | null;
    end_time?: string | null;
    image_url?: string | null;
    organizer?: string | null;
    status: EventStatus | string;
}

interface EventForm {
    title: string;
    description: string;
    category: string;
    venue: string;
    event_date: string;
    start_time: string;
    end_time: string;
    image_url: string;
    organizer: string;
    status: EventStatus;
}

const blankForm: EventForm = {
    title: "",
    description: "",
    category: "",
    venue: "",
    event_date: "",
    start_time: "09:00",
    end_time: "10:00",
    image_url: "",
    organizer: "",
    status: "draft",
};

const inputClass = "w-full rounded-xl border border-slate-200 bg-white px-3.5 py-2.5 text-sm text-slate-900 outline-none transition placeholder:text-slate-400 focus:border-emerald-600 focus:ring-2 focus:ring-emerald-600/10";

function dateValue(value?: string | null) {
    return value ? String(value).slice(0, 10) : "";
}

function timeValue(value?: string | null) {
    return value ? String(value).slice(0, 5) : "";
}

function displayDate(value?: string | null) {
    const date = dateValue(value);
    if (!date) return "Date not set";
    const [year, month, day] = date.split("-").map(Number);
    return new Date(year, month - 1, day).toLocaleDateString("en-GB", {
        day: "2-digit",
        month: "short",
        year: "numeric",
    });
}

function displayTime(value?: string | null) {
    const time = timeValue(value);
    if (!time) return "Time not set";
    const [hour, minute] = time.split(":").map(Number);
    return new Date(2000, 0, 1, hour, minute).toLocaleTimeString("en-IN", {
        hour: "numeric",
        minute: "2-digit",
    });
}

function responseError(payload: unknown, fallback: string) {
    if (!payload || typeof payload !== "object") return fallback;
    const record = payload as Record<string, unknown>;
    if (typeof record.message === "string") return record.message;
    if (typeof record.error === "string") return record.error;
    return fallback;
}

export default function EventCatalogPage() {
    const [events, setEvents] = useState<FestivalEvent[]>([]);
    const [loading, setLoading] = useState(true);
    const [saving, setSaving] = useState(false);
    const [search, setSearch] = useState("");
    const [statusFilter, setStatusFilter] = useState("all");
    const [page, setPage] = useState(1);
    const pageSize = 25;
    const [modalOpen, setModalOpen] = useState(false);
    const [editing, setEditing] = useState<FestivalEvent | null>(null);
    const [form, setForm] = useState<EventForm>(blankForm);
    const [error, setError] = useState("");
    const [notice, setNotice] = useState("");

    const loadEvents = useCallback(async () => {
        setLoading(true);
        setError("");
        try {
            const response = await apiFetch("admin/events");
            const payload = await response.json();
            if (!response.ok || payload?.success === false) {
                throw new Error(responseError(payload, "Unable to load events."));
            }
            const rows = payload?.events ?? payload?.data?.events ?? payload?.data ?? [];
            setEvents(Array.isArray(rows) ? rows : []);
        } catch (err) {
            setError(err instanceof Error ? err.message : "Unable to load events.");
        } finally {
            setLoading(false);
        }
    }, []);

    useEffect(() => {
        const timer = window.setTimeout(() => void loadEvents(), 0);
        return () => window.clearTimeout(timer);
    }, [loadEvents]);

    const filteredEvents = useMemo(() => {
        const query = search.trim().toLowerCase();
        return events.filter((event) => {
            const matchesQuery = !query || [event.title, event.category, event.venue, event.organizer]
                .some((value) => String(value || "").toLowerCase().includes(query));
            const matchesStatus = statusFilter === "all" || event.status === statusFilter;
            return matchesQuery && matchesStatus;
        });
    }, [events, search, statusFilter]);

    const pageCount = Math.max(1, Math.ceil(filteredEvents.length / pageSize));
    const paginatedEvents = useMemo(
        () => filteredEvents.slice((page - 1) * pageSize, page * pageSize),
        [filteredEvents, page, pageSize]
    );

    const openCreate = () => {
        setEditing(null);
        setForm(blankForm);
        setError("");
        setModalOpen(true);
    };

    const openEdit = (event: FestivalEvent) => {
        setEditing(event);
        setForm({
            title: event.title || "",
            description: event.description || "",
            category: event.category || "",
            venue: event.venue || "",
            event_date: dateValue(event.event_date),
            start_time: timeValue(event.start_time) || "09:00",
            end_time: timeValue(event.end_time) || "10:00",
            image_url: event.image_url || "",
            organizer: event.organizer || "",
            status: event.status === "published" || event.status === "cancelled" ? event.status : "draft",
        });
        setError("");
        setModalOpen(true);
    };

    const updateForm = <K extends keyof EventForm>(key: K, value: EventForm[K]) => {
        setForm((current) => ({ ...current, [key]: value }));
    };

    const saveEvent = async (event: FormEvent<HTMLFormElement>) => {
        event.preventDefault();
        if (!form.title.trim() || !form.event_date) {
            setError("Add an event name and date before saving.");
            return;
        }
        setSaving(true);
        setError("");
        try {
            const response = await apiFetch(
                editing ? `admin/events/${editing.id}` : "admin/events",
                {
                    method: editing ? "PUT" : "POST",
                    body: JSON.stringify({
                        ...form,
                        title: form.title.trim(),
                        description: form.description.trim() || null,
                        category: form.category.trim() || null,
                        venue: form.venue.trim() || null,
                        image_url: form.image_url.trim() || null,
                        organizer: form.organizer.trim() || null,
                    }),
                }
            );
            const payload = await response.json();
            if (!response.ok || payload?.success === false) {
                throw new Error(responseError(payload, "Unable to save event."));
            }
            setModalOpen(false);
            setNotice(editing ? "Event updated." : "Event created.");
            await loadEvents();
        } catch (err) {
            setError(err instanceof Error ? err.message : "Unable to save event.");
        } finally {
            setSaving(false);
        }
    };

    const deleteEvent = async (event: FestivalEvent) => {
        if (!window.confirm(`Delete “${event.title}”? This cannot be undone.`)) return;
        setError("");
        setNotice("");
        try {
            const response = await apiFetch(`admin/events/${event.id}`, { method: "DELETE" });
            const payload = await response.json();
            if (!response.ok || payload?.success === false) {
                throw new Error(responseError(payload, "Unable to delete event."));
            }
            setNotice("Event deleted.");
            await loadEvents();
        } catch (err) {
            setError(err instanceof Error ? err.message : "Unable to delete event.");
        }
    };

    const counts = useMemo(() => ({
        total: events.length,
        published: events.filter((event) => event.status === "published").length,
        drafts: events.filter((event) => event.status === "draft").length,
    }), [events]);

    return (
        <main className="admin-page space-y-6">
            <div className="space-y-6">
                <header className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
                    <div>
                        <p className="text-xs font-bold uppercase tracking-[0.18em] text-emerald-700">Management</p>
                        <h1 className="mt-2 text-3xl font-black tracking-tight text-slate-900">Event catalog</h1>
                        <p className="mt-1 text-sm text-slate-500">Create and maintain the events shown in the participant app.</p>
                    </div>
                    <button onClick={openCreate} className="inline-flex items-center justify-center gap-2 rounded-xl bg-emerald-700 px-4 py-3 text-sm font-bold text-white shadow-sm transition hover:bg-emerald-800">
                        <Plus size={17} /> Add event
                    </button>
                </header>

                {notice && <div role="status" className="rounded-xl border border-emerald-200 bg-emerald-50 px-4 py-3 text-sm font-medium text-emerald-800">{notice}</div>}
                {error && !modalOpen && <div role="alert" className="rounded-xl border border-rose-200 bg-rose-50 px-4 py-3 text-sm font-medium text-rose-700">{error}</div>}

                <section className="flex flex-wrap items-center gap-2 rounded-xl border border-slate-200 bg-white p-3.5 shadow-sm">
                    {[
                        { label: "All events", key: "all", count: counts.total },
                        { label: "Published", key: "published", count: counts.published },
                        { label: "Draft", key: "draft", count: counts.drafts },
                        { label: "Cancelled", key: "cancelled", count: events.filter((event) => event.status === "cancelled").length },
                    ].map((item) => (
                        <button key={item.key} onClick={() => { setStatusFilter(item.key); setPage(1); }} className={`rounded-lg border px-4 py-2 text-sm font-semibold transition ${statusFilter === item.key ? "border-[#079b70] bg-[#079b70] text-white" : "border-slate-200 bg-white text-slate-700 hover:bg-slate-50"}`}>
                            {item.label} <span className={statusFilter === item.key ? "ml-1 text-white/80" : "ml-1 text-slate-400"}>{item.count}</span>
                        </button>
                    ))}
                </section>

                <section className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm">
                    <div className="flex flex-col gap-3 border-b border-slate-100 p-4 sm:flex-row sm:items-center sm:justify-between">
                        <label className="relative block w-full sm:max-w-sm">
                            <Search size={17} className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />
                            <input value={search} onChange={(event) => { setSearch(event.target.value); setPage(1); }} placeholder="Search events" className={`${inputClass} pl-10`} />
                        </label>
                        <p className="text-xs font-medium text-slate-500">Showing {filteredEvents.length} matching events</p>
                    </div>

                    {loading ? (
                        <div className="p-12 text-center text-sm text-slate-500">Loading events…</div>
                    ) : filteredEvents.length === 0 ? (
                        <div className="p-12 text-center">
                            <CalendarDays size={28} className="mx-auto text-slate-300" />
                            <p className="mt-3 font-bold text-slate-800">No events found</p>
                            <p className="mt-1 text-sm text-slate-500">Add an event or adjust your search.</p>
                        </div>
                    ) : (
                        <div className="overflow-x-auto">
                            <table className="w-full min-w-[900px] border-collapse text-left">
                                <thead className="bg-[#f8f9fb] text-[11px] font-semibold uppercase tracking-[0.1em] text-slate-500">
                                    <tr>
                                        <th className="px-5 py-3 font-semibold">Event</th>
                                        <th className="px-4 py-3 font-semibold">Status</th>
                                        <th className="px-4 py-3 font-semibold">Date &amp; time</th>
                                        <th className="px-4 py-3 font-semibold">Category</th>
                                        <th className="px-4 py-3 font-semibold">Venue</th>
                                        <th className="px-5 py-3 text-right font-semibold">Actions</th>
                                    </tr>
                                </thead>
                                <tbody className="divide-y divide-slate-200">
                                    {paginatedEvents.map((event) => (
                                        <tr key={event.id} className="transition hover:bg-slate-50/70">
                                            <td className="px-5 py-3.5">
                                                <p className="text-sm font-semibold text-slate-900">{event.title}</p>
                                                <p className="mt-0.5 text-xs text-slate-500">ID: #{event.id}{event.organizer ? ` · ${event.organizer}` : ""}</p>
                                            </td>
                                            <td className="px-4 py-3.5">
                                                <span className={`inline-flex rounded-full px-2.5 py-1 text-xs font-semibold capitalize ${event.status === "published" ? "bg-emerald-50 text-emerald-700" : event.status === "cancelled" ? "bg-rose-50 text-rose-700" : "bg-amber-50 text-amber-700"}`}>{event.status}</span>
                                            </td>
                                            <td className="px-4 py-3.5">
                                                <p className="inline-flex items-center gap-1.5 text-sm text-slate-700"><CalendarDays size={14} className="text-slate-400" />{displayDate(event.event_date)}</p>
                                                <p className="mt-1 inline-flex items-center gap-1.5 text-xs text-slate-500"><Clock3 size={13} />{displayTime(event.start_time)}{event.end_time ? ` – ${displayTime(event.end_time)}` : ""}</p>
                                            </td>
                                            <td className="px-4 py-3.5 text-sm text-slate-600">{event.category || "—"}</td>
                                            <td className="px-4 py-3.5 text-sm text-slate-600">{event.venue ? <span className="inline-flex items-center gap-1.5"><MapPin size={14} className="text-slate-400" />{event.venue}</span> : "—"}</td>
                                            <td className="px-5 py-3.5">
                                                <div className="flex justify-end gap-2">
                                                    <a href={`/admin/glocal/activities?eventId=${event.id}`} className="inline-flex items-center gap-1.5 rounded-lg bg-emerald-50 px-3 py-2 text-xs font-semibold text-emerald-700 transition hover:bg-emerald-100" aria-label={`Create Glocal activity for ${event.title}`} title="Create linked Glocal activity"><Coins size={15} /> <span className="hidden xl:inline">Glocal activity</span></a>
                                                    <button onClick={() => openEdit(event)} className="rounded-lg bg-blue-50 p-2.5 text-blue-600 transition hover:bg-blue-100" aria-label={`Edit ${event.title}`} title="Edit"><Pencil size={15} /></button>
                                                    <button onClick={() => void deleteEvent(event)} className="rounded-lg bg-rose-50 p-2.5 text-rose-600 transition hover:bg-rose-100" aria-label={`Delete ${event.title}`} title="Delete"><Trash2 size={15} /></button>
                                                </div>
                                            </td>
                                        </tr>
                                    ))}
                                </tbody>
                            </table>
                        </div>
                    )}
                    <div className="flex items-center justify-between border-t border-slate-100 px-5 py-3">
                        <p className="text-xs text-slate-500">
                            Showing {filteredEvents.length ? (page - 1) * pageSize + 1 : 0}–{Math.min(page * pageSize, filteredEvents.length)} of {filteredEvents.length}
                        </p>
                        <div className="flex items-center gap-2">
                            <button disabled={page <= 1} onClick={() => setPage((current) => Math.max(1, current - 1))} className="rounded-lg border border-slate-200 px-3 py-1.5 text-xs font-semibold text-slate-700 disabled:opacity-40">Previous</button>
                            <span className="text-xs text-slate-500">Page {page} of {pageCount}</span>
                            <button disabled={page >= pageCount} onClick={() => setPage((current) => Math.min(pageCount, current + 1))} className="rounded-lg border border-slate-200 px-3 py-1.5 text-xs font-semibold text-slate-700 disabled:opacity-40">Next</button>
                        </div>
                    </div>
                </section>
            </div>

            {modalOpen && (
                <div className="fixed inset-0 z-[100] flex items-end justify-center bg-slate-950/45 p-0 backdrop-blur-sm sm:items-center sm:p-5">
                    <section role="dialog" aria-modal="true" aria-labelledby="event-form-title" className="max-h-[94vh] w-full max-w-2xl overflow-y-auto rounded-t-3xl bg-white p-5 shadow-2xl sm:rounded-3xl sm:p-7">
                        <div className="mb-6 flex items-start justify-between">
                            <div>
                                <p className="text-xs font-bold uppercase tracking-[0.16em] text-emerald-700">Event details</p>
                                <h2 id="event-form-title" className="mt-1 text-2xl font-black text-slate-900">{editing ? "Update event" : "Add event"}</h2>
                            </div>
                            <button onClick={() => setModalOpen(false)} className="rounded-full p-2 text-slate-500 hover:bg-slate-100" aria-label="Close event form"><X size={19} /></button>
                        </div>

                        {error && <div role="alert" className="mb-4 rounded-xl border border-rose-200 bg-rose-50 px-4 py-3 text-sm text-rose-700">{error}</div>}
                        <form onSubmit={saveEvent} className="space-y-4">
                            <label className="block text-sm font-semibold text-slate-700">Event name <span className="text-rose-500">*</span><input required maxLength={180} value={form.title} onChange={(event) => updateForm("title", event.target.value)} className={`${inputClass} mt-1.5`} placeholder="e.g. Robotics Challenge" /></label>
                            <label className="block text-sm font-semibold text-slate-700">Description<textarea rows={3} value={form.description} onChange={(event) => updateForm("description", event.target.value)} className={`${inputClass} mt-1.5 resize-y`} placeholder="What participants can expect" /></label>
                            <div className="grid gap-4 sm:grid-cols-2">
                                <label className="block text-sm font-semibold text-slate-700">Category<input value={form.category} onChange={(event) => updateForm("category", event.target.value)} className={`${inputClass} mt-1.5`} placeholder="Workshop, competition…" /></label>
                                <label className="block text-sm font-semibold text-slate-700">Organizer<input value={form.organizer} onChange={(event) => updateForm("organizer", event.target.value)} className={`${inputClass} mt-1.5`} placeholder="Organizer name" /></label>
                            </div>
                            <div className="grid gap-4 sm:grid-cols-2">
                                <label className="block text-sm font-semibold text-slate-700">Date <span className="text-rose-500">*</span><input required type="date" value={form.event_date} onChange={(event) => updateForm("event_date", event.target.value)} className={`${inputClass} mt-1.5`} /></label>
                                <label className="block text-sm font-semibold text-slate-700">Venue<input value={form.venue} onChange={(event) => updateForm("venue", event.target.value)} className={`${inputClass} mt-1.5`} placeholder="Venue" /></label>
                            </div>
                            <div className="grid gap-4 sm:grid-cols-2">
                                <label className="block text-sm font-semibold text-slate-700">Start time<input type="time" value={form.start_time} onChange={(event) => updateForm("start_time", event.target.value)} className={`${inputClass} mt-1.5`} /></label>
                                <label className="block text-sm font-semibold text-slate-700">End time<input type="time" value={form.end_time} onChange={(event) => updateForm("end_time", event.target.value)} className={`${inputClass} mt-1.5`} /></label>
                            </div>
                            <label className="block text-sm font-semibold text-slate-700">Banner image URL<input type="url" value={form.image_url} onChange={(event) => updateForm("image_url", event.target.value)} className={`${inputClass} mt-1.5`} placeholder="https://…" /></label>
                            <div className="grid gap-4 sm:grid-cols-2">
                                <label className="block text-sm font-semibold text-slate-700">Status<select value={form.status} onChange={(event) => updateForm("status", event.target.value as EventStatus)} className={`${inputClass} mt-1.5`}><option value="draft">Draft</option><option value="published">Published</option><option value="cancelled">Cancelled</option></select></label>
                            </div>
                            <div className="flex flex-col-reverse gap-2 border-t border-slate-100 pt-4 sm:flex-row sm:justify-end">
                                <button type="button" onClick={() => setModalOpen(false)} className="rounded-xl border border-slate-200 px-4 py-2.5 text-sm font-bold text-slate-700 hover:bg-slate-50">Cancel</button>
                                <button disabled={saving} type="submit" className="rounded-xl bg-emerald-700 px-5 py-2.5 text-sm font-bold text-white hover:bg-emerald-800 disabled:cursor-not-allowed disabled:opacity-60">{saving ? "Saving…" : editing ? "Save changes" : "Create event"}</button>
                            </div>
                        </form>
                    </section>
                </div>
            )}
        </main>
    );
}
