import Image from "next/image";

import { DASHBOARD_CONTENT, type DashboardRouteInfo } from "@/consts/dashboard";

type DashboardMapCardProps = {
    route: DashboardRouteInfo;
};

export function DashboardMapCard({ route }: DashboardMapCardProps) {
    return (
        <div className="h-64 rounded-xl overflow-hidden relative shadow-md group">
            <Image
                src={route.imageUrl}
                alt={route.imageAlt}
                fill
                className="object-cover transition-transform duration-700 group-hover:scale-105"
            />
            <div className="absolute inset-0 bg-gradient-to-t from-neutral-text-strong/80 to-transparent flex items-end p-6">
                <div className="text-neutral-canvas">
                    <p className="text-xs font-bold uppercase tracking-widest opacity-80">{DASHBOARD_CONTENT.map.eyebrow}</p>
                    <h4 className="text-xl font-bold">{route.destination}</h4>
                    <p className="text-sm opacity-90 mt-1">{route.distanceLabel}</p>
                </div>
            </div>
        </div>
    );
}
