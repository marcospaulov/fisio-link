import { DASHBOARD_CONTENT, type DashboardRequest } from "@/consts/dashboard";

import { DashboardIcon } from "@/components/dashboard/atoms/DashboardIcon";
import { PendingRequestCard } from "@/components/dashboard/molecules/PendingRequestCard";

type DashboardPendingRequestsProps = {
    requests: DashboardRequest[];
    isUpdatingRequest?: boolean;
    onRequestAction?: (requestId: string, status: "CONFIRMADO" | "CANCELADO") => void;
};

export function DashboardPendingRequests({
    requests,
    isUpdatingRequest = false,
    onRequestAction,
}: DashboardPendingRequestsProps) {
    const { requests: content, states } = DASHBOARD_CONTENT;

    return (
        <div className="bg-neutral-canvas rounded-xl p-6 shadow-sm border border-neutral-border h-full flex flex-col">
            <div className="flex items-center justify-between mb-6">
                <h3 className="text-lg font-bold flex items-center gap-2 text-neutral-text-strong">
                    <DashboardIcon name="notifications_active" className="h-5 w-5 text-status-warning" aria-hidden="true" />
                    {content.title}
                </h3>
                <span className="h-6 w-6 bg-status-warning/20 text-status-warning flex items-center justify-center rounded-full text-xs font-bold">
                    {requests.length}
                </span>
            </div>

            <div className="space-y-4 flex-1">
                {requests.length === 0 ? (
                    <p className="text-sm text-neutral-text-muted">{states.emptyRequests}</p>
                ) : (
                    requests.map((request) => (
                        <PendingRequestCard
                            key={request.id}
                            request={request}
                            isSubmitting={isUpdatingRequest}
                            onAction={onRequestAction}
                        />
                    ))
                )}
            </div>

            <button className="mt-6 w-full py-3 text-sm font-bold text-brand-primary hover:bg-brand-primary/10 rounded-lg transition-colors border border-dashed border-brand-primary/30">
                {content.history}
            </button>
        </div>
    );
}
