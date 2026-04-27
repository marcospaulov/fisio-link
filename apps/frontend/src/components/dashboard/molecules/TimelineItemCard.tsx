import { DASHBOARD_CONTENT, type DashboardAppointment } from "@/consts/dashboard";
import { DashboardIcon } from "@/components/dashboard/atoms/DashboardIcon";

type TimelineItemCardProps = {
    appointment: DashboardAppointment;
};

function getWhatsAppUrl(phone?: string): string | null {
    if (!phone) return null;

    const digits = phone.replace(/\D/g, "");
    if (digits.length < 10) return null;

    if (digits.length === 10 || digits.length === 11) {
        return `https://wa.me/55${digits}`;
    }

    if (digits.startsWith("55")) {
        return `https://wa.me/${digits}`;
    }

    return null;
}

function getMapsUrl(address?: string): string | null {
    if (!address) return null;

    const trimmedAddress = address.trim();
    if (!trimmedAddress) return null;

    return `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(trimmedAddress)}`;
}

export function TimelineItemCard({ appointment }: TimelineItemCardProps) {
    const whatsappUrl = getWhatsAppUrl(appointment.patientPhone);
    const mapsUrl = getMapsUrl(appointment.location);
    const wrapperClasses = appointment.isCurrent
        ? "border-2 border-brand-primary/50 bg-brand-primary/10"
        : "border border-neutral-border bg-neutral-surface hover:bg-neutral-surface-hover";

    return (
        <div className="relative pl-12">
            <div
                className={`absolute left-0 top-1 w-10 h-10 rounded-full flex items-center justify-center ring-4 ring-neutral-canvas z-10 ${appointment.isCurrent
                    ? "bg-brand-primary text-neutral-canvas"
                    : "bg-neutral-surface text-neutral-text-muted"
                    }`}
            >
                <DashboardIcon
                    name={appointment.isCurrent ? "medical_services" : "schedule"}
                    className="h-4 w-4"
                    aria-hidden="true"
                />
            </div>

            <div className={`flex flex-col xl:flex-row xl:items-center justify-between gap-4 p-4 rounded-xl transition-colors ${wrapperClasses}`}>
                <div>
                    <span className="text-xs font-bold text-neutral-text-muted uppercase">
                        {appointment.timeLabel}
                        <span className="inline-flex items-center ml-2 align-middle" title={appointment.isCurrent ? DASHBOARD_CONTENT.timeline.currentTag : "Agendado"}>
                            <DashboardIcon
                                name={appointment.isCurrent ? "medical_services" : "schedule"}
                                className="h-4 w-4"
                                aria-hidden="true"
                            />
                            <span className="sr-only">{appointment.isCurrent ? DASHBOARD_CONTENT.timeline.currentTag : "Agendado"}</span>
                        </span>
                    </span>
                    <h4 className="font-bold text-lg text-neutral-text-strong">{appointment.patientName}</h4>
                    <p className="text-sm text-neutral-text-muted mt-1">{appointment.details}</p>
                    {appointment.location && (
                        <p className="text-sm text-neutral-text-muted flex items-center gap-1 mt-1">
                            <DashboardIcon name="location_on" className="h-3.5 w-3.5" aria-hidden="true" />
                            {appointment.location}
                        </p>
                    )}
                </div>

                {appointment.isCurrent ? (
                    <div className="flex gap-2">
                        {mapsUrl ? (
                            <a
                                href={mapsUrl}
                                target="_blank"
                                rel="noreferrer"
                                className="flex items-center justify-center gap-2 bg-brand-primary hover:bg-brand-primary-hover text-neutral-text-strong px-4 py-2 rounded-lg text-sm font-bold transition-all w-full xl:w-auto"
                            >
                                <DashboardIcon name="near_me" className="h-4 w-4" aria-hidden="true" />
                                {DASHBOARD_CONTENT.timeline.routeButton}
                            </a>
                        ) : (
                            <button
                                disabled
                                className="flex items-center justify-center gap-2 bg-brand-primary text-neutral-text-strong px-4 py-2 rounded-lg text-sm font-bold transition-all w-full xl:w-auto opacity-60 cursor-not-allowed"
                            >
                                <DashboardIcon name="near_me" className="h-4 w-4" aria-hidden="true" />
                                {DASHBOARD_CONTENT.timeline.routeButton}
                            </button>
                        )}

                        {whatsappUrl ? (
                            <a
                                href={whatsappUrl}
                                target="_blank"
                                rel="noreferrer"
                                className="flex items-center justify-center gap-2 bg-status-success hover:bg-[#20bd5c] text-white px-4 py-2 rounded-lg text-sm font-bold transition-all w-full xl:w-auto"
                            >
                                <DashboardIcon name="chat" className="h-4 w-4" aria-hidden="true" />
                                {DASHBOARD_CONTENT.timeline.whatsappButton}
                            </a>
                        ) : (
                            <button
                                disabled
                                className="flex items-center justify-center gap-2 bg-status-success text-white px-4 py-2 rounded-lg text-sm font-bold transition-all w-full xl:w-auto opacity-60 cursor-not-allowed"
                            >
                                <DashboardIcon name="chat" className="h-4 w-4" aria-hidden="true" />
                                {DASHBOARD_CONTENT.timeline.whatsappButton}
                            </button>
                        )}
                    </div>
                ) : (
                    <button className="p-2 text-neutral-text-muted hover:text-brand-primary transition-colors self-end md:self-auto">
                        <DashboardIcon name="more_vert" className="h-4 w-4" aria-hidden="true" />
                    </button>
                )}
            </div>
        </div>
    );
}
