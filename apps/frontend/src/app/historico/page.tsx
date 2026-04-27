"use client";

import Header from "@/components/layout/Header";
import Footer from "@/components/layout/Footer";
import { AppointmentsList } from "@/components/agendamentos/organisms/AppointmentsList";
import { useAuthCookie, UserRole } from "@/hooks/useAuthCookie";

export default function HistoricoPage() {
    const { hasToken, role, isInitializing } = useAuthCookie();

    const resolvedRole = role === UserRole.FISIOTERAPEUTA ? "FISIOTERAPEUTA" : "PACIENTE";

    return (
        <>
            <Header />
            <main className="flex-1 bg-neutral-surface min-h-screen">
                <div className="max-w-7xl mx-auto px-6 py-8 space-y-6">
                    <header className="space-y-2">
                        <h1 className="text-2xl font-black text-neutral-text-strong">Agendamentos</h1>
                        <p className="text-sm text-neutral-text-muted">
                            Acompanhe o status de cada solicitação e consulte todo o seu histórico de agendamentos.
                        </p>
                    </header>

                    {isInitializing ? (
                        <div className="bg-neutral-canvas border border-neutral-border rounded-xl p-6 text-neutral-text-muted">
                            Carregando seus agendamentos...
                        </div>
                    ) : !hasToken ? (
                        <div className="bg-neutral-canvas border border-neutral-border rounded-xl p-6 text-center space-y-2">
                            <p className="text-neutral-text-strong font-bold">Faça login para ver seus agendamentos</p>
                            <p className="text-sm text-neutral-text-muted">
                                Entre na sua conta para acompanhar status e histórico.
                            </p>
                        </div>
                    ) : (
                        <AppointmentsList role={resolvedRole} title="Histórico de Agendamentos" />
                    )}
                </div>
            </main>
            <Footer />
        </>
    );
}
