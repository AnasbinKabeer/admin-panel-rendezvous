"use client";

import { useState, type FormEvent } from "react";
import { Award, Loader2, Search, Trophy } from "lucide-react";
import { endpoint, Heading, Panel } from "@/components/glocal-admin/helpers";

type Student = { jamiaNo: string; name: string };
type Place = "first" | "second" | "third";

const awards: { place: Place; label: string; points: number; className: string }[] = [
    { place: "first", label: "1st place", points: 80, className: "border-amber-200 bg-amber-50 text-amber-900 hover:bg-amber-100" },
    { place: "second", label: "2nd place", points: 50, className: "border-slate-200 bg-slate-50 text-slate-800 hover:bg-slate-100" },
    { place: "third", label: "3rd place", points: 30, className: "border-orange-200 bg-orange-50 text-orange-900 hover:bg-orange-100" },
];

export default function GlocalAwardsPage() {
    const [competition, setCompetition] = useState("");
    const [query, setQuery] = useState("");
    const [students, setStudents] = useState<Student[]>([]);
    const [hasSearched, setHasSearched] = useState(false);
    const [searching, setSearching] = useState(false);
    const [awarding, setAwarding] = useState<string | null>(null);
    const [notice, setNotice] = useState("");
    const [error, setError] = useState("");

    async function searchStudents(event: FormEvent<HTMLFormElement>) {
        event.preventDefault();
        if (query.trim().length < 2) {
            setError("Enter at least two characters to search by name or Jamia number.");
            return;
        }
        setSearching(true);
        setError("");
        setNotice("");
        try {
            const result = await endpoint(
                `/api/glocal/admin/award/students?search=${encodeURIComponent(query.trim())}`
            );
            setStudents(result.data ?? []);
            setHasSearched(true);
        } catch (err) {
            setError(err instanceof Error ? err.message : "Unable to search students.");
        } finally {
            setSearching(false);
        }
    }

    async function awardStudent(student: Student, award: (typeof awards)[number]) {
        if (!competition.trim()) {
            setError("Enter the competition or event name before awarding points.");
            return;
        }
        const confirmed = window.confirm(
            `Award ${award.points} Glocal Points to ${student.name} (${student.jamiaNo}) for ${award.label} in “${competition.trim()}”?`
        );
        if (!confirmed) return;

        const key = `${student.jamiaNo}:${award.place}`;
        setAwarding(key);
        setError("");
        setNotice("");
        try {
            const result = await endpoint("/api/glocal/admin/award", {
                method: "POST",
                body: JSON.stringify({
                    jamiaNo: student.jamiaNo,
                    competition: competition.trim(),
                    place: award.place,
                }),
            });
            const pushAccepted = Number(result.data?.pushAccepted ?? 0);
            const pushDevices = Number(result.data?.pushDevices ?? 0);
            const notificationStatus = pushAccepted > 0
                ? ` Push notification sent to ${pushAccepted} device${pushAccepted === 1 ? "" : "s"}.`
                : pushDevices > 0
                    ? " In-app notification was saved; push delivery could not be confirmed."
                    : " In-app notification was saved; no registered push device was found.";
            setNotice(`${student.name} received ${award.points} Glocal Points for ${award.label}.${notificationStatus}`);
        } catch (err) {
            setError(err instanceof Error ? err.message : "Unable to award Glocal Points.");
        } finally {
            setAwarding(null);
        }
    }

    return (
        <main className="admin-page space-y-6">
            <Heading
                title="Award competition winners"
                desc="Give Rendezvous podium winners their fixed Glocal Points award."
            />

            <div className="grid gap-3 sm:grid-cols-3">
                {awards.map((award) => (
                    <div key={award.place} className={`rounded-2xl border p-4 ${award.className}`}>
                        <div className="flex items-center justify-between">
                            <span className="text-sm font-bold">{award.label}</span>
                            <Trophy size={18} />
                        </div>
                        <p className="mt-2 text-2xl font-black">{award.points} <span className="text-sm font-bold">GP</span></p>
                    </div>
                ))}
            </div>

            <Panel>
                <div className="mb-5 flex items-start gap-3">
                    <div className="rounded-xl bg-emerald-50 p-2.5 text-emerald-700"><Award size={19} /></div>
                    <div>
                        <h2 className="text-base font-bold text-slate-900">Select the competition and student</h2>
                        <p className="mt-1 text-xs leading-5 text-slate-500">Awards are recorded in the student’s Glocal transaction history.</p>
                    </div>
                </div>

                <label className="mb-4 block text-sm font-semibold text-slate-700">
                    Competition or event name
                    <input
                        value={competition}
                        onChange={(event) => setCompetition(event.target.value)}
                        maxLength={120}
                        placeholder="e.g. Debate Championship"
                        className="admin-input mt-1.5"
                    />
                </label>

                <form onSubmit={searchStudents} className="flex flex-col gap-2 sm:flex-row">
                    <label className="sr-only" htmlFor="award-student-search">Search student</label>
                    <input
                        id="award-student-search"
                        value={query}
                        onChange={(event) => setQuery(event.target.value)}
                        placeholder="Search by student name or Jamia number"
                        className="admin-input min-w-0 flex-1"
                    />
                    <button
                        type="submit"
                        disabled={searching}
                        className="inline-flex min-h-11 items-center justify-center gap-2 rounded-xl bg-[#087e68] px-5 text-sm font-bold text-white hover:bg-[#066b59] disabled:cursor-not-allowed disabled:opacity-60"
                    >
                        {searching ? <Loader2 size={16} className="animate-spin" /> : <Search size={16} />}
                        Search students
                    </button>
                </form>

                {error && <p role="alert" className="mt-4 rounded-xl border border-rose-200 bg-rose-50 px-4 py-3 text-sm text-rose-700">{error}</p>}
                {notice && <p role="status" className="mt-4 rounded-xl border border-emerald-200 bg-emerald-50 px-4 py-3 text-sm font-semibold text-emerald-800">{notice}</p>}

                {hasSearched && (
                    <div className="mt-5 divide-y divide-slate-100 rounded-xl border border-slate-200">
                        {students.length === 0 ? (
                            <p className="p-5 text-center text-sm text-slate-500">No students found. Try a different name or Jamia number.</p>
                        ) : students.map((student) => (
                            <article key={student.jamiaNo} className="flex flex-col gap-3 p-4 lg:flex-row lg:items-center lg:justify-between">
                                <div className="min-w-0">
                                    <h3 className="truncate text-sm font-bold text-slate-900">{student.name}</h3>
                                    <p className="mt-1 text-xs text-slate-500">Jamia No: {student.jamiaNo}</p>
                                </div>
                                <div className="grid grid-cols-3 gap-2">
                                    {awards.map((award) => {
                                        const key = `${student.jamiaNo}:${award.place}`;
                                        const isAwarding = awarding === key;
                                        return (
                                            <button
                                                key={award.place}
                                                type="button"
                                                onClick={() => void awardStudent(student, award)}
                                                disabled={awarding !== null}
                                                className="rounded-lg border px-3 py-2 text-xs font-bold disabled:cursor-not-allowed disabled:opacity-50"
                                                title={`Award ${award.points} Glocal Points`}
                                            >
                                                {isAwarding ? <Loader2 size={15} className="animate-spin" /> : `${award.label} · ${award.points} GP`}
                                            </button>
                                        );
                                    })}
                                </div>
                            </article>
                        ))}
                    </div>
                )}
            </Panel>
        </main>
    );
}
