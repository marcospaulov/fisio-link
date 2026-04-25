
"use client";

import { useState } from "react";
import { DashboardHeader } from "@/components/dashboard/organisms/DashboardHeader";
import { DashboardPendingRequests } from "@/components/dashboard/organisms/DashboardPendingRequests";
import { DashboardStatsGrid } from "@/components/dashboard/organisms/DashboardStatsGrid";
import { DashboardTimelineSection } from "@/components/dashboard/organisms/DashboardTimelineSection";
import { DASHBOARD_CONTENT } from "@/consts/dashboard";
import { useDashboardData } from "@/hooks/useDashboardData";
import { AppointmentsList } from "@/components/agendamentos/organisms/AppointmentsList";
import { useAuthCookie } from "@/hooks/useAuthCookie";
import { useAgendamentos } from "@/hooks/useAgendamentos";
import { StatusAgendamento } from "@/dtos";


export default function DashboardPage() {
  const { data, isLoading, error, refetch } = useDashboardData();
  const { role, isInitializing: isAuthInitializing } = useAuthCookie();
  const { updateStatus } = useAgendamentos();
  const [isUpdatingRequest, setIsUpdatingRequest] = useState(false);
  const [activeView, setActiveView] = useState<"timeline" | "tabela">("timeline");

  console.log(role)

  const isProfessional = role === "FISIOTERAPEUTA";

  const handlePendingRequestAction = async (
    requestId: string,
    status: "CONFIRMADO" | "CANCELADO",
  ) => {
    const parsedId = Number(requestId);
    if (!Number.isFinite(parsedId)) {
      console.error("Id de solicitação inválido", requestId);
      return;
    }

    try {
      setIsUpdatingRequest(true);
      await updateStatus(parsedId, status);
      refetch();
    } catch (actionError) {
      console.error("Erro ao atualizar solicitação", actionError);
    } finally {
      setIsUpdatingRequest(false);
    }
  };


  if (isLoading || isAuthInitializing) {
    return (
      <div className="bg-neutral-canvas border border-neutral-border rounded-xl p-6 text-neutral-text-muted">
        {DASHBOARD_CONTENT.states.loading}
      </div>
    );
  }

  if (error || !data) {
    return (
      <div className="bg-neutral-canvas border border-neutral-border rounded-xl p-6 text-center space-y-4">
        <p className="text-neutral-text-muted">{DASHBOARD_CONTENT.states.error}</p>
        <button onClick={refetch} className="text-brand-primary font-bold hover:underline">
          {DASHBOARD_CONTENT.states.retry}
        </button>
      </div>
    );
  }

  return (
    <>
      <DashboardHeader user={data.user} todayAppointmentsCount={data.todayAppointmentsCount} />

      <div className="grid grid-cols-1 md:grid-cols-12 gap-6 items-stretch">
        <section className="col-span-12 lg:col-span-8 flex flex-col gap-6 h-full">
          <div className="flex gap-2">
            <button
              onClick={() => setActiveView("timeline")}
              className={`px-4 py-2 rounded-lg text-sm font-semibold transition-colors ${activeView === "timeline"
                  ? "bg-brand-primary text-white"
                  : "bg-neutral-canvas border border-neutral-border text-neutral-text-muted hover:border-brand-primary hover:text-brand-primary"
                }`}
            >
              Principal
            </button>
            <button
              onClick={() => setActiveView("tabela")}
              className={`px-4 py-2 rounded-lg text-sm font-semibold transition-colors ${activeView === "tabela"
                  ? "bg-brand-primary text-white"
                  : "bg-neutral-canvas border border-neutral-border text-neutral-text-muted hover:border-brand-primary hover:text-brand-primary"
                }`}
            >
              Tabela
            </button>
          </div>

          {activeView === "timeline" && (
            <div className="flex-1">
              <DashboardTimelineSection todayLabel={data.todayLabel} appointments={data.timeline} />
            </div>
          )}

          {activeView === "tabela" && (
            <div className="bg-neutral-canvas rounded-xl p-6 shadow-sm border border-neutral-border flex-1">
              <AppointmentsList
                role={isProfessional ? "FISIOTERAPEUTA" : "PACIENTE"}
                hiddenStatuses={isProfessional ? [StatusAgendamento.PENDENTE] : []}
                visibleFilters={isProfessional ? [
                  StatusAgendamento.CONFIRMADO,
                  StatusAgendamento.CANCELADO,
                  StatusAgendamento.CONCLUIDO,
                  StatusAgendamento.EXPIRADO,
                ] : undefined}
                defaultFilter={isProfessional ? StatusAgendamento.CONFIRMADO : "ALL"}
              />
            </div>
          )}
        </section>

        <section className="col-span-12 lg:col-span-4 h-full">
          <DashboardPendingRequests
            requests={data.pendingRequests}
            isUpdatingRequest={isUpdatingRequest}
            onRequestAction={handlePendingRequestAction}
          />
        </section>

        <DashboardStatsGrid stats={data.stats} />
      </div>
    </>
  );
}
