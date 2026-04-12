import { MetricCard } from "@/components/dashboard/atoms/MetricCard";
import type { DashboardStat } from "@/consts/dashboard";

type DashboardStatsGridProps = {
    stats: DashboardStat[];
};

export function DashboardStatsGrid({ stats }: DashboardStatsGridProps) {
    return (
        <section className="col-span-12 grid grid-cols-1 md:grid-cols-3 gap-6">
            {stats.map((stat) => (
                <MetricCard key={stat.id} stat={stat} />
            ))}
        </section>
    );
}
