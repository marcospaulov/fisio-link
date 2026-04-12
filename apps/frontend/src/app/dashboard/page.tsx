
"use client";

import { DashboardHeader } from "@/components/dashboard/organisms/DashboardHeader";
import { DashboardMapCard } from "@/components/dashboard/organisms/DashboardMapCard";
import { DashboardPendingRequests } from "@/components/dashboard/organisms/DashboardPendingRequests";
import { DashboardSidebar } from "@/components/dashboard/organisms/DashboardSidebar";
import { DashboardStatsGrid } from "@/components/dashboard/organisms/DashboardStatsGrid";
import { DashboardTimelineSection } from "@/components/dashboard/organisms/DashboardTimelineSection";
import { DASHBOARD_CONTENT } from "@/consts/dashboard";
import { useDashboardData } from "@/hooks/useDashboardData";

export default function DashboardPage() {
  const { data, isLoading, error, refetch } = useDashboardData();

  return (
    <div className="flex bg-neutral-surface min-h-screen text-neutral-text-strong font-sans antialiased">
      <DashboardSidebar />

      <main className="ml-64 p-8 w-full">
        {isLoading ? (
          <div className="bg-neutral-canvas border border-neutral-border rounded-xl p-6 text-neutral-text-muted">
            {DASHBOARD_CONTENT.states.loading}
          </div>
        ) : error || !data ? (
          <div className="bg-neutral-canvas border border-neutral-border rounded-xl p-6 text-center space-y-4">
            <p className="text-neutral-text-muted">{DASHBOARD_CONTENT.states.error}</p>
            <button onClick={refetch} className="text-brand-primary font-bold hover:underline">
              {DASHBOARD_CONTENT.states.retry}
            </button>
          </div>
        ) : (
          <>
            <DashboardHeader user={data.user} todayAppointmentsCount={data.todayAppointmentsCount} />

            <div className="grid grid-cols-1 md:grid-cols-12 gap-6">
              <section className="col-span-12 lg:col-span-8 space-y-6">
                <DashboardTimelineSection todayLabel={data.todayLabel} appointments={data.timeline} />
                <DashboardMapCard route={data.route} />
              </section>

              <section className="col-span-12 lg:col-span-4 space-y-6">
                <DashboardPendingRequests requests={data.pendingRequests} />
              </section>

              <DashboardStatsGrid stats={data.stats} />
            </div>
          </>
        )}
      </main>
    </div>
  );
}
