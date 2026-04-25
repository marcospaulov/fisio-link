"use client";

import { useEffect, useMemo, useState } from "react";
import { addDays, format, getDay, isValid, parseISO, setHours, setMinutes, startOfToday } from "date-fns";
import { ptBR } from "date-fns/locale";
import { Calendar, CheckCircle2, Loader2 } from "lucide-react";

import Modal from "@/components/ui/Modal";
import { ProfileCalendarDayButton } from "@/components/perfil/atoms/ProfileCalendarDayButton";
import { ProfileTimeSlotButton } from "@/components/perfil/atoms/ProfileTimeSlotButton";
import { useAgendamentos } from "@/hooks/useAgendamentos";
import { useAuthCookie } from "@/hooks/useAuthCookie";
import type { Professional } from "@/consts/search";
import type { DiaSemana } from "@/dtos";
import { getApiBaseUrl } from "@/utils/api";

type SearchBookingModalProps = {
    open: boolean;
    onClose: () => void;
    professional: Professional | null;
};

type CalendarDay = {
    id: string;
    label: string;
    isAvailable: boolean;
};

type TimeSlot = {
    id: string;
    label: string;
    dayOfWeek: number;
    isAvailable: boolean;
};

type DisponibilidadeApi = {
    diaSemana: DiaSemana;
    horaInicio: string;
};

const WEEK_DAYS = ["Dom", "Seg", "Ter", "Qua", "Qui", "Sex", "Sab"];

const WEEK_DAY_MAP: Record<DiaSemana, number> = {
    DOMINGO: 0,
    SEGUNDA: 1,
    TERCA: 2,
    QUARTA: 3,
    QUINTA: 4,
    SEXTA: 5,
    SABADO: 6,
};

function buildCalendar(disponibilidades: DisponibilidadeApi[]): {
    days: CalendarDay[];
    timeSlots: TimeSlot[];
    monthLabel: string;
} {
    const today = startOfToday();
    const days: CalendarDay[] = [];
    const months = new Set<string>();

    for (let i = 0; i < 14; i += 1) {
        const date = addDays(today, i);
        const dayOfWeek = getDay(date);
        const iso = format(date, "yyyy-MM-dd");

        months.add(format(date, "MMMM yyyy", { locale: ptBR }));

        const isAvailable = disponibilidades.some(
            (item) => WEEK_DAY_MAP[item.diaSemana] === dayOfWeek,
        );

        days.push({
            id: iso,
            label: format(date, "d"),
            isAvailable,
        });
    }

    const unique = new Set<string>();
    const timeSlots = disponibilidades
        .map((item) => {
            const dayOfWeek = WEEK_DAY_MAP[item.diaSemana];
            const key = `${dayOfWeek}-${item.horaInicio}`;

            if (unique.has(key)) {
                return null;
            }

            unique.add(key);

            return {
                id: key,
                label: item.horaInicio,
                dayOfWeek,
                isAvailable: true,
            } as TimeSlot;
        })
        .filter((slot): slot is TimeSlot => slot !== null)
        .sort((a, b) => a.label.localeCompare(b.label));

    const monthItems = Array.from(months);
    const monthLabel =
        monthItems.length > 1
            ? `${monthItems[0].split(" ")[0]} - ${monthItems[monthItems.length - 1]}`
            : monthItems[0] ?? format(today, "MMMM yyyy", { locale: ptBR });

    return {
        days,
        timeSlots,
        monthLabel: monthLabel.charAt(0).toUpperCase() + monthLabel.slice(1),
    };
}

export function SearchBookingModal({ open, onClose, professional }: SearchBookingModalProps) {
    const { token, validateTokenInCookies } = useAuthCookie();
    const { createAgendamento, isLoading: isSubmitting, error: submitError } = useAgendamentos();

    const [isLoadingAvailability, setIsLoadingAvailability] = useState(false);
    const [availabilityError, setAvailabilityError] = useState<string | null>(null);
    const [days, setDays] = useState<CalendarDay[]>([]);
    const [timeSlots, setTimeSlots] = useState<TimeSlot[]>([]);
    const [monthLabel, setMonthLabel] = useState("");
    const [selectedDayId, setSelectedDayId] = useState<string | null>(null);
    const [selectedSlotId, setSelectedSlotId] = useState<string | null>(null);
    const [isSuccess, setIsSuccess] = useState(false);

    useEffect(() => {
        if (!open || !professional) {
            return;
        }

        const loadAvailability = async () => {
            setIsLoadingAvailability(true);
            setAvailabilityError(null);
            setIsSuccess(false);

            const hasSession = validateTokenInCookies();
            if (!token && !hasSession) {
                setAvailabilityError("Faça login para visualizar horários e agendar.");
                setIsLoadingAvailability(false);
                return;
            }

            try {
                const response = await fetch(
                    `${getApiBaseUrl()}/disponibilidade/profissional/${professional.databaseId}`,
                    {
                        headers: token
                            ? {
                                Authorization: `Bearer ${token}`,
                            }
                            : undefined,
                    },
                );

                if (!response.ok) {
                    if (response.status === 401 || response.status === 403) {
                        throw new Error("Sua sessão expirou. Faça login novamente para agendar.");
                    }
                    throw new Error("Não foi possível carregar a disponibilidade deste profissional.");
                }

                const data = (await response.json()) as DisponibilidadeApi[];
                const calendar = buildCalendar(Array.isArray(data) ? data : []);
                setDays(calendar.days);
                setTimeSlots(calendar.timeSlots);
                setMonthLabel(calendar.monthLabel);

                const firstAvailableDay = calendar.days.find((day) => day.isAvailable) ?? null;
                setSelectedDayId(firstAvailableDay?.id ?? null);

                if (firstAvailableDay) {
                    const dayOfWeek = getDay(parseISO(firstAvailableDay.id));
                    const firstSlot = calendar.timeSlots.find((slot) => slot.dayOfWeek === dayOfWeek) ?? null;
                    setSelectedSlotId(firstSlot?.id ?? null);
                } else {
                    setSelectedSlotId(null);
                }
            } catch (err) {
                setAvailabilityError(
                    err instanceof Error
                        ? err.message
                        : "Erro ao carregar disponibilidade.",
                );
            } finally {
                setIsLoadingAvailability(false);
            }
        };

        void loadAvailability();
    }, [open, professional, token, validateTokenInCookies]);

    const filteredTimeSlots = useMemo(() => {
        if (!selectedDayId) return [];

        const day = parseISO(selectedDayId);
        if (!isValid(day)) return [];

        return timeSlots.filter((slot) => slot.dayOfWeek === getDay(day));
    }, [selectedDayId, timeSlots]);

    const leadingEmptyDays = useMemo(() => {
        if (days.length === 0) return 0;

        const firstDay = parseISO(days[0].id);
        if (!isValid(firstDay)) return 0;

        return getDay(firstDay);
    }, [days]);

    const selectedDateTimeISO = useMemo(() => {
        if (!selectedDayId || !selectedSlotId) {
            return "";
        }

        const day = parseISO(selectedDayId);
        if (!isValid(day)) {
            return "";
        }

        const timePart = selectedSlotId.split("-")[1];
        if (!timePart) {
            return "";
        }

        const [hours, minutes] = timePart.split(":").map(Number);
        const dateWithTime = setMinutes(setHours(day, hours), minutes);
        return dateWithTime.toISOString();
    }, [selectedDayId, selectedSlotId]);

    const canSchedule = Boolean(selectedDayId && selectedSlotId && professional);

    const handleSelectDay = (dayId: string) => {
        setSelectedDayId(dayId);

        const selectedDate = parseISO(dayId);
        if (!isValid(selectedDate)) {
            setSelectedSlotId(null);
            return;
        }

        const daySlots = timeSlots.filter((slot) => slot.dayOfWeek === getDay(selectedDate));
        setSelectedSlotId(daySlots[0]?.id ?? null);
    };

    const handleSchedule = async () => {
        if (!professional || !selectedDateTimeISO) {
            return;
        }

        try {
            await createAgendamento({
                idFisioterapeuta: professional.databaseId,
                dataHora: selectedDateTimeISO,
            });
            setIsSuccess(true);
        } catch {
            // handled by hook state
        }
    };

    return (
        <Modal
            open={open}
            onClose={onClose}
            title={professional ? `Agendar com ${professional.name}` : "Agendar"}
            size="lg"
            closeOnOverlayClick={false}
            closeOnEscape={false}
        >
            {isSuccess ? (
                <div className="py-6 text-center space-y-5">
                    <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-full bg-emerald-100 text-emerald-600">
                        <CheckCircle2 className="h-10 w-10" />
                    </div>
                    <div className="space-y-2">
                        <h3 className="text-xl font-extrabold text-neutral-text-strong">Solicitação enviada!</h3>
                        <p className="text-sm text-neutral-text-muted">
                            Seu agendamento foi enviado para confirmação do profissional.
                        </p>
                    </div>
                    <button
                        type="button"
                        onClick={onClose}
                        className="inline-flex items-center justify-center rounded-xl bg-brand-primary px-5 py-3 text-sm font-bold text-neutral-text-strong"
                    >
                        Fechar
                    </button>
                </div>
            ) : (
                <div className="space-y-6">
                    <p className="text-sm text-neutral-text-muted">
                        Selecione um dia e horário disponíveis para solicitar o atendimento.
                    </p>

                    {isLoadingAvailability ? (
                        <div className="flex items-center justify-center gap-2 rounded-xl border border-neutral-border bg-neutral-surface py-10 text-neutral-text-muted">
                            <Loader2 className="h-4 w-4 animate-spin" />
                            Carregando disponibilidade...
                        </div>
                    ) : availabilityError ? (
                        <div className="rounded-xl border border-rose-200 bg-rose-50 px-4 py-3 text-sm text-rose-700">
                            {availabilityError}
                        </div>
                    ) : (
                        <>
                            <div className="rounded-xl border border-neutral-border bg-neutral-canvas p-4">
                                <div className="mb-3 flex items-center gap-2 text-sm font-semibold text-neutral-text-strong">
                                    <Calendar className="h-4 w-4 text-brand-primary" />
                                    {monthLabel}
                                </div>
                                <div className="mb-2 grid grid-cols-7 gap-1 text-center text-xs text-neutral-text-muted">
                                    {WEEK_DAYS.map((weekDay) => (
                                        <span key={weekDay}>{weekDay}</span>
                                    ))}
                                </div>
                                <div className="grid grid-cols-7 gap-1">
                                    {Array.from({ length: leadingEmptyDays }).map((_, index) => (
                                        <span key={`empty-${index}`} aria-hidden="true" className="h-9" />
                                    ))}
                                    {days.map((day) => (
                                        <ProfileCalendarDayButton
                                            key={day.id}
                                            day={{
                                                id: day.id,
                                                label: day.label,
                                                isAvailable: day.isAvailable,
                                            }}
                                            isSelected={selectedDayId === day.id}
                                            onClick={() => handleSelectDay(day.id)}
                                        />
                                    ))}
                                </div>
                            </div>

                            <div>
                                <p className="mb-3 text-xs font-bold uppercase tracking-wider text-neutral-text-muted">
                                    Horários disponíveis
                                </p>
                                <div className="grid grid-cols-3 gap-2">
                                    {filteredTimeSlots.map((slot) => (
                                        <ProfileTimeSlotButton
                                            key={slot.id}
                                            slot={{
                                                id: slot.id,
                                                label: slot.label,
                                                isAvailable: slot.isAvailable,
                                                dayOfWeek: slot.dayOfWeek,
                                            }}
                                            isSelected={selectedSlotId === slot.id}
                                            onClick={() => setSelectedSlotId(slot.id)}
                                        />
                                    ))}
                                    {filteredTimeSlots.length === 0 && (
                                        <p className="col-span-3 rounded-lg border border-neutral-border bg-neutral-surface py-4 text-center text-sm text-neutral-text-muted">
                                            Nenhum horário disponível para o dia selecionado.
                                        </p>
                                    )}
                                </div>
                            </div>

                            {submitError && (
                                <div className="rounded-xl border border-rose-200 bg-rose-50 px-4 py-3 text-sm text-rose-700">
                                    {submitError}
                                </div>
                            )}

                            <div className="flex justify-end gap-3">
                                <button
                                    type="button"
                                    onClick={onClose}
                                    className="rounded-xl border border-neutral-border px-4 py-2 text-sm font-bold text-neutral-text-muted hover:bg-neutral-surface"
                                >
                                    Cancelar
                                </button>
                                <button
                                    type="button"
                                    onClick={handleSchedule}
                                    disabled={!canSchedule || isSubmitting || isLoadingAvailability}
                                    className="inline-flex items-center justify-center gap-2 rounded-xl bg-brand-primary px-5 py-2.5 text-sm font-bold text-neutral-text-strong disabled:cursor-not-allowed disabled:opacity-60"
                                >
                                    {isSubmitting ? <Loader2 className="h-4 w-4 animate-spin" /> : null}
                                    Confirmar solicitação
                                </button>
                            </div>
                        </>
                    )}
                </div>
            )}
        </Modal>
    );
}
