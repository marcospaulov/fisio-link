"use client";

import { useEffect, useMemo, useState } from "react";
import { Loader2, Users, CalendarCheck2, Mail, Phone, MessageCircle } from "lucide-react";

import { useAgendamentos } from "@/hooks/useAgendamentos";
import { useAuthCookie } from "@/hooks/useAuthCookie";
import { StatusAgendamento, type Agendamento } from "@/dtos";

type PatientSummary = {
    idPaciente: number;
    nome: string;
    email: string;
    telefone: string;
    sessoesConcluidas: number;
    ultimaConsulta: string;
};

function buildPatientsFromAppointments(appointments: Agendamento[]): PatientSummary[] {
    const concluded = appointments.filter(
        (appointment) => appointment.status === StatusAgendamento.CONCLUIDO,
    );

    const byPatient = new Map<number, PatientSummary>();

    for (const appointment of concluded) {
        const existing = byPatient.get(appointment.idPaciente);
        const nome = appointment.paciente?.usuario.nome ?? "Paciente";
        const email = appointment.paciente?.usuario.email ?? "Sem e-mail";
        const telefone = appointment.paciente?.usuario.telefone ?? "Não informado";

        if (!existing) {
            byPatient.set(appointment.idPaciente, {
                idPaciente: appointment.idPaciente,
                nome,
                email,
                telefone,
                sessoesConcluidas: 1,
                ultimaConsulta: appointment.dataHora,
            });
            continue;
        }

        const latestDate =
            new Date(appointment.dataHora).getTime() > new Date(existing.ultimaConsulta).getTime()
                ? appointment.dataHora
                : existing.ultimaConsulta;

        byPatient.set(appointment.idPaciente, {
            ...existing,
            sessoesConcluidas: existing.sessoesConcluidas + 1,
            ultimaConsulta: latestDate,
        });
    }

    return [...byPatient.values()].sort((a, b) => {
        return new Date(b.ultimaConsulta).getTime() - new Date(a.ultimaConsulta).getTime();
    });
}

function formatDate(date: string) {
    return new Date(date).toLocaleDateString("pt-BR", {
        day: "2-digit",
        month: "2-digit",
        year: "numeric",
    });
}

function getWhatsAppUrl(phone: string): string | null {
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

export default function DashboardPatientsPage() {
    const { fetchAgendamentos } = useAgendamentos();
    const { role, isInitializing: isAuthInitializing } = useAuthCookie();

    const [appointments, setAppointments] = useState<Agendamento[]>([]);
    const [isLoading, setIsLoading] = useState(true);
    const [error, setError] = useState<string | null>(null);

    useEffect(() => {
        if (isAuthInitializing) return;

        if (role !== "FISIOTERAPEUTA") {
            return;
        }

        let isMounted = true;

        void fetchAgendamentos("profissional")
            .then((data) => {
                if (!isMounted) return;
                setAppointments(data);
                setError(null);
            })
            .catch((requestError) => {
                if (!isMounted) return;
                setError(
                    requestError instanceof Error
                        ? requestError.message
                        : "Não foi possível carregar os pacientes atendidos.",
                );
            })
            .finally(() => {
                if (!isMounted) return;
                setIsLoading(false);
            });

        return () => {
            isMounted = false;
        };
    }, [fetchAgendamentos, role, isAuthInitializing]);

    const patients = useMemo(() => buildPatientsFromAppointments(appointments), [appointments]);
    const isPageLoading = isAuthInitializing || (role === "FISIOTERAPEUTA" && isLoading);

    if (isPageLoading) {
        return (
            <div className="bg-neutral-canvas border border-neutral-border rounded-xl p-6 flex items-center gap-3 text-neutral-text-muted">
                <Loader2 className="w-5 h-5 animate-spin" />
                Carregando pacientes atendidos...
            </div>
        );
    }

    if (role !== "FISIOTERAPEUTA") {
        return (
            <div className="bg-neutral-canvas border border-neutral-border rounded-xl p-6 text-neutral-text-muted">
                Esta seção está disponível apenas para fisioterapeutas.
            </div>
        );
    }

    return (
        <section className="space-y-6">
            <header className="bg-neutral-canvas border border-neutral-border rounded-xl p-6">
                <h1 className="text-2xl font-black text-neutral-text-strong">Pacientes Atendidos</h1>
                <p className="text-sm text-neutral-text-muted mt-1">
                    Lista de pacientes com consultas concluídas.
                </p>
            </header>

            {error ? (
                <div className="bg-neutral-canvas border border-neutral-border rounded-xl p-6 text-status-error">
                    {error}
                </div>
            ) : null}

            {patients.length === 0 ? (
                <div className="bg-neutral-canvas border border-dashed border-neutral-border rounded-xl p-10 text-center">
                    <Users className="w-10 h-10 mx-auto text-neutral-text-muted mb-3" />
                    <h2 className="text-lg font-bold text-neutral-text-strong">Nenhum paciente atendido ainda</h2>
                    <p className="text-sm text-neutral-text-muted mt-1">
                        Assim que uma consulta for marcada como concluída, o paciente aparecerá aqui.
                    </p>
                </div>
            ) : (
                <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
                    {patients.map((patient) => (
                        (() => {
                            const whatsappUrl = getWhatsAppUrl(patient.telefone);

                            return (
                                <article
                                    key={patient.idPaciente}
                                    className="bg-neutral-canvas border border-neutral-border rounded-xl p-5 shadow-sm"
                                >
                                    <h2 className="text-base font-bold text-neutral-text-strong">{patient.nome}</h2>

                                    <div className="mt-3 space-y-2 text-sm text-neutral-text-muted">
                                        <p className="flex items-center gap-2">
                                            <Mail className="w-4 h-4" />
                                            <span>{patient.email}</span>
                                        </p>
                                        <p className="flex items-center gap-2">
                                            <Phone className="w-4 h-4" />
                                            <span>{patient.telefone}</span>
                                        </p>
                                        <p className="flex items-center gap-2">
                                            <CalendarCheck2 className="w-4 h-4" />
                                            <span>
                                                {patient.sessoesConcluidas} sessão(ões) concluída(s) · última em {formatDate(patient.ultimaConsulta)}
                                            </span>
                                        </p>
                                    </div>

                                    <div className="mt-4">
                                        {whatsappUrl ? (
                                            <a
                                                href={whatsappUrl}
                                                target="_blank"
                                                rel="noreferrer"
                                                className="inline-flex items-center gap-2 px-4 py-2 rounded-lg bg-status-success hover:bg-[#20bd5c] text-white text-sm font-bold transition-colors"
                                            >
                                                <MessageCircle className="w-4 h-4" />
                                                WhatsApp
                                            </a>
                                        ) : (
                                            <button
                                                disabled
                                                className="inline-flex items-center gap-2 px-4 py-2 rounded-lg bg-status-success text-white text-sm font-bold opacity-60 cursor-not-allowed"
                                            >
                                                <MessageCircle className="w-4 h-4" />
                                                WhatsApp
                                            </button>
                                        )}
                                    </div>
                                </article>
                            );
                        })()
                    ))}
                </div>
            )}
        </section>
    );
}
