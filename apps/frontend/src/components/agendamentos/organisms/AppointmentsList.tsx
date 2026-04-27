"use client";

import { useEffect, useState } from "react";
import { useAgendamentos } from "@/hooks/useAgendamentos";
import { AppointmentCard } from "../molecules/AppointmentCard";
import { Loader2, CalendarX2 } from "lucide-react";
import { StatusAgendamento, type Agendamento } from "@/dtos";

type AppointmentsListProps = {
    role: "PACIENTE" | "FISIOTERAPEUTA";
    title?: string;
    hiddenStatuses?: StatusAgendamento[];
    visibleFilters?: AppointmentFilter[];
    defaultFilter?: AppointmentFilter;
};

type AppointmentFilter = "ALL" | StatusAgendamento;

const FILTER_ITEMS: Array<{ value: AppointmentFilter; label: string }> = [
    { value: "ALL", label: "Todos" },
    { value: StatusAgendamento.PENDENTE, label: "Pendentes" },
    { value: StatusAgendamento.CONFIRMADO, label: "Confirmados" },
    { value: StatusAgendamento.CANCELADO, label: "Cancelados" },
    { value: StatusAgendamento.CONCLUIDO, label: "Concluídos" },
    { value: StatusAgendamento.EXPIRADO, label: "Expirados" },
];

export function AppointmentsList({
    role,
    title = "Seus Agendamentos",
    hiddenStatuses = [],
    visibleFilters,
    defaultFilter = "ALL",
}: AppointmentsListProps) {
    const { fetchAgendamentos, updateStatus, createAvaliacao, isLoading } = useAgendamentos();
    const [appointments, setAppointments] = useState<Agendamento[]>([]);
    const [filter, setFilter] = useState<AppointmentFilter>(defaultFilter);
    const [refreshKey, setRefreshKey] = useState(0);
    const availableFilterItems = FILTER_ITEMS.filter((item) => {
        if (visibleFilters && !visibleFilters.includes(item.value)) return false;
        if (item.value === "ALL") return true;
        return !hiddenStatuses.includes(item.value);
    });

    useEffect(() => {
        setFilter(defaultFilter);
    }, [defaultFilter]);

    useEffect(() => {
        const type = role === "FISIOTERAPEUTA" ? "profissional" : "me";
        fetchAgendamentos(type).then(data => {
            const sorted = [...data].sort((a, b) => {
                return new Date(b.dataHora).getTime() - new Date(a.dataHora).getTime();
            });

            setAppointments(sorted);
        });
    }, [role, fetchAgendamentos, refreshKey]);

    const handleAction = async (id: number, status: "CONFIRMADO" | "CANCELADO" | "CONCLUIDO") => {
        try {
            await updateStatus(id, status);
            setRefreshKey(prev => prev + 1);
        } catch (err) {
            console.error("Erro ao atualizar agendamento", err);
        }
    };

    const handleReview = async (idAgendamento: number, nota: number, comentario?: string) => {
        await createAvaliacao({ idAgendamento, nota, comentario });
        setRefreshKey(prev => prev + 1);
    };

    const filteredAppointments = appointments.filter((app) => {
        if (hiddenStatuses.includes(app.status)) return false;
        if (filter === "ALL") return true;
        return app.status === filter;
    });

    if (isLoading && appointments.length === 0) {
        return (
            <div className="flex flex-col items-center justify-center py-20 gap-4">
                <Loader2 className="w-8 h-8 text-brand-primary animate-spin" />
                <p className="text-sm text-neutral-text-muted font-medium">Carregando agendamentos...</p>
            </div>
        );
    }

    return (
        <div className="space-y-6">
            <div className="flex items-center justify-between">
                <h3 className="text-lg font-bold text-neutral-text-strong">{title}</h3>

                <div className="flex flex-wrap gap-1 bg-neutral-surface p-1 rounded-lg border border-neutral-border">
                    {availableFilterItems.map((item) => (
                        <button
                            key={item.value}
                            onClick={() => setFilter(item.value)}
                            className={`px-3 py-1.5 text-[11px] font-bold rounded-md transition-all ${filter === item.value
                                ? "bg-white text-brand-primary shadow-sm"
                                : "text-neutral-text-muted hover:text-neutral-text-strong"
                                }`}
                        >
                            {item.label}
                        </button>
                    ))}
                </div>
            </div>

            {filteredAppointments.length > 0 ? (
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                    {filteredAppointments.map((app) => (
                        <AppointmentCard
                            key={app.idAgendamento}
                            appointment={app}
                            role={role}
                            onAction={handleAction}
                            onReview={handleReview}
                        />
                    ))}
                </div>
            ) : (
                <div className="text-center py-20 border-2 border-dashed border-neutral-border rounded-2xl bg-neutral-canvas">
                    <div className="w-12 h-12 bg-neutral-surface text-neutral-text-muted rounded-full flex items-center justify-center mx-auto mb-4">
                        <CalendarX2 className="w-6 h-6" />
                    </div>
                    <h4 className="text-neutral-text-strong font-bold mb-1">Nenhum agendamento encontrado</h4>
                    <p className="text-xs text-neutral-text-muted">
                        Parece que você não possui agendamentos com este status.
                    </p>
                </div>
            )}
        </div>
    );
}
