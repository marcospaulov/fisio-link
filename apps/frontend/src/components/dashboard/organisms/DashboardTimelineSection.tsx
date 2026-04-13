import { DASHBOARD_CONTENT, type DashboardAppointment } from "@/consts/dashboard";

import { DashboardIcon } from "@/components/dashboard/atoms/DashboardIcon";
import { TimelineItemCard } from "@/components/dashboard/molecules/TimelineItemCard";

type DashboardTimelineSectionProps = {
    todayLabel: string;
    appointments: DashboardAppointment[];
};

export function DashboardTimelineSection({ todayLabel, appointments }: DashboardTimelineSectionProps) {
    return (
        <div className="bg-neutral-canvas rounded-xl p-6 shadow-sm border border-neutral-border">
            <div className="flex items-center justify-between mb-8">
                <h3 className="text-lg font-bold flex items-center gap-2 text-neutral-text-strong">
                    <DashboardIcon name="history" className="h-5 w-5 text-brand-primary" aria-hidden="true" />
                    {DASHBOARD_CONTENT.timeline.title}
                </h3>
                <span className="text-xs font-bold bg-brand-primary/10 text-brand-primary px-3 py-1 rounded-full uppercase tracking-wider">
                    {todayLabel}
                </span>
            </div>

            {appointments.length === 0 ? (
                <p className="text-neutral-text-muted text-sm">{DASHBOARD_CONTENT.states.emptyTimeline}</p>
            ) : (
                <div className="relative space-y-8 before:absolute before:left-4.75 before:top-2 before:bottom-2 before:w-0.5 before:bg-neutral-border">
                    {appointments.map((appointment) => (
                        <TimelineItemCard key={appointment.id} appointment={appointment} />
                    ))}
                </div>
            )}
        </div>
    );
}
