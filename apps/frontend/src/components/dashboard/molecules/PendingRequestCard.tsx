import { DASHBOARD_CONTENT, type DashboardRequest } from "@/consts/dashboard";

import { DashboardIcon } from "@/components/dashboard/atoms/DashboardIcon";
import { RequestAvatar } from "@/components/dashboard/atoms/RequestAvatar";

type PendingRequestCardProps = {
    request: DashboardRequest;
    isSubmitting?: boolean;
    onAction?: (requestId: string, status: "CONFIRMADO" | "CANCELADO") => void;
};

export function PendingRequestCard({ request, isSubmitting = false, onAction }: PendingRequestCardProps) {
    return (
        <div className="p-4 rounded-xl bg-neutral-surface border border-neutral-border">
            <div className="flex items-start gap-3 mb-4">
                <RequestAvatar name={request.name} avatarUrl={request.avatarUrl} initials={request.initials} />
                <div>
                    <h5 className="font-bold text-sm text-neutral-text-strong">{request.name}</h5>
                    <p className="text-xs text-neutral-text-muted mt-0.5">{request.service}</p>
                    <div className="mt-1.5 flex items-center gap-1 text-[10px] font-bold text-neutral-text-muted">
                        <DashboardIcon name={DASHBOARD_CONTENT.requests.distanceIcon} className="h-3 w-3" aria-hidden="true" />
                        {request.distanceLabel}
                    </div>
                </div>
            </div>
            <div className="grid grid-cols-2 gap-2">
                <button
                    onClick={() => onAction?.(request.id, "CANCELADO")}
                    disabled={isSubmitting}
                    className="py-2 bg-neutral-border hover:bg-status-error/10 hover:text-status-error text-neutral-text-strong rounded-lg text-xs font-bold transition-all disabled:opacity-60 disabled:cursor-not-allowed"
                >
                    {DASHBOARD_CONTENT.requests.reject}
                </button>
                <button
                    onClick={() => onAction?.(request.id, "CONFIRMADO")}
                    disabled={isSubmitting}
                    className="py-2 bg-brand-primary hover:bg-brand-primary-hover text-neutral-text-strong rounded-lg text-xs font-bold transition-all shadow-sm disabled:opacity-60 disabled:cursor-not-allowed"
                >
                    {DASHBOARD_CONTENT.requests.accept}
                </button>
            </div>
        </div>
    );
}
