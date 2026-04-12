import type { DashboardStat } from "@/consts/dashboard";
import { DashboardIcon } from "@/components/dashboard/atoms/DashboardIcon";

type MetricCardProps = {
    stat: DashboardStat;
};

const TONE_CLASSNAME: Record<DashboardStat["tone"], string> = {
    success: "bg-status-success/20 text-status-success",
    brand: "bg-brand-primary/20 text-brand-primary",
    accent: "bg-brand-accent/20 text-brand-accent",
};

export function MetricCard({ stat }: MetricCardProps) {
    return (
        <div className="bg-neutral-canvas p-6 rounded-xl border border-neutral-border flex items-center gap-4 shadow-sm hover:shadow-hover transition-shadow">
            <div className={`w-12 h-12 rounded-lg flex items-center justify-center shrink-0 ${TONE_CLASSNAME[stat.tone]}`}>
                <DashboardIcon name={stat.icon} className="h-5 w-5" aria-hidden="true" />
            </div>
            <div>
                <p className="text-xs text-neutral-text-muted font-bold uppercase mb-1" aria-label={stat.label} title={stat.label}>
                    {stat.label}
                </p>
                <h4 className="text-xl font-extrabold text-neutral-text-strong">{stat.value}</h4>
            </div>
        </div>
    );
}
