"use client";

import {
  Users,
  Smartphone,
  Bell,
  CalendarDays,
} from "lucide-react";

import StatCard from "@/components/dashboard/StatCard";
import RecentNotifications from "@/components/dashboard/RecentNotifications";
import QuickActions from "@/components/dashboard/QuickActions";
import type { AdminRole } from "@/lib/admin-auth";

export interface DashboardData {
  statistics: {
    participants: number;
    activeDevices: number;
    notifications: number;
    programs: number;
  };
  recentNotifications: {
    title: string;
    body: string;
    type: string;
    created_at: string;
    recipients: number;
  }[];
}

interface DashboardClientProps {
  dashboardData: DashboardData | null;
  error: string | null;
  role: AdminRole;
}

export default function DashboardClient({
  dashboardData,
  error,
  role,
}: DashboardClientProps) {
  const stats = dashboardData?.statistics;

  return (
        <main className="admin-page space-y-7">
          <section className="flex flex-wrap items-end justify-between gap-4">
            <div>
              <h1 className="mt-2 text-3xl font-bold tracking-tight text-slate-950 sm:text-[34px]">
                Dashboard overview
              </h1>

              <p className="mt-2 text-sm text-gray-500">
                A live overview of your event operations and audience.
              </p>
            </div>

            <span className="inline-flex items-center gap-2 rounded-full border border-emerald-100 bg-white px-3.5 py-2 text-xs font-semibold text-slate-600 shadow-sm">
              <span className="h-2 w-2 rounded-full bg-emerald-500" /> Live data
            </span>
          </section>

          {error && (
            <div className="rounded-lg border border-red-200 bg-red-50 p-4 text-sm text-red-600">
              {error}
            </div>
          )}

          <section>
            <div className="mb-4 flex items-center justify-between">
              <h2 className="text-sm font-bold text-slate-800">
                Overview
              </h2>
            </div>

            <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
              <StatCard
                title="Total participants"
                value={stats ? stats.participants.toLocaleString() : "—"}
                description="Registered students"
                icon={Users}
              />

              <StatCard
                title="Active devices"
                value={stats ? stats.activeDevices.toLocaleString() : "—"}
                description="Active registered device tokens"
                icon={Smartphone}
              />

              <StatCard
                title="Notifications"
                value={stats ? stats.notifications.toLocaleString() : "—"}
                description="Participant notification records"
                icon={Bell}
              />

              <StatCard
                title="Programs"
                value={stats ? stats.programs.toLocaleString() : "—"}
                description="Total programs"
                icon={CalendarDays}
              />
            </div>
          </section>

          <section className="grid gap-5 xl:grid-cols-[1.5fr_1fr]">
            <RecentNotifications
              notifications={dashboardData?.recentNotifications ?? []}
            />

            <div className="rounded-2xl border border-[#e6ebf1] bg-white p-5 shadow-[0_1px_2px_rgb(15_23_42/3%),0_8px_24px_rgb(15_23_42/3%)]">
              <h2 className="text-sm font-bold text-slate-900">
                System status
              </h2>

              <p className="mt-1 text-xs text-slate-400">
                Backend connection
              </p>

              <div className="mt-6 space-y-4">
                {[
                  {
                    name: "Admin dashboard",
                    active: true,
                  },
                  {
                    name: "Express API",
                    active: !error && !!dashboardData,
                  },
                  {
                    name: "MySQL database",
                    active: !error && !!dashboardData,
                  },
                ].map((service) => (
                  <div
                    key={service.name}
                    className="flex items-center justify-between"
                  >
                    <span className="text-xs text-gray-600">
                      {service.name}
                    </span>

                    <span className="flex items-center gap-2 text-[10px] text-gray-500">
                      <span
                        className={`h-2 w-2 rounded-full ${service.active ? "bg-green-500" : "bg-red-400"
                          }`}
                      />
                      {service.active ? "Connected" : "Unavailable"}
                    </span>
                  </div>
                ))}
              </div>

              <div className="mt-6 rounded-xl border border-emerald-100 bg-[#f2faf7] p-3.5">
                <p className="text-xs font-medium text-gray-700">
                  Dashboard connected
                </p>
                <p className="mt-1 text-[10px] leading-5 text-gray-500">
                  Statistics are retrieved from your existing Express API
                  and MySQL database.
                </p>
              </div>
            </div>
          </section>

          <QuickActions role={role} />

        </main>
  );
}
