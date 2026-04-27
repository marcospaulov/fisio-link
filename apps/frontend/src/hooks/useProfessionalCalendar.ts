"use client";

import { useCallback, useEffect, useMemo, useState } from "react";
import {
    addMonths,
    endOfMonth,
    format,
    getDay,
    isBefore,
    isValid,
    parseISO,
    setHours,
    setMinutes,
    startOfMonth,
    startOfToday,
} from "date-fns";
import { ptBR } from "date-fns/locale";

import type { DiaSemana, Disponibilidade } from "@/dtos";
import type { ProfileCalendarDay, ProfileTimeSlot } from "@/consts/perfil";
import { getApiBaseUrl } from "@/utils/api";

type OccupiedSlotApi = {
    dataHora?: string;
};

type UseProfessionalCalendarOptions = {
    professionalId: number;
    enabled?: boolean;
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

function toTimeLabel(input: string): string {
    const value = input.trim();
    return value.length >= 5 ? value.slice(0, 5) : value;
}

function buildSlotDate(dayId: string, timeLabel: string): Date | null {
    const day = parseISO(dayId);
    if (!isValid(day)) {
        return null;
    }

    const [hours, minutes] = timeLabel.split(":").map(Number);
    if (!Number.isFinite(hours) || !Number.isFinite(minutes)) {
        return null;
    }

    return setMinutes(setHours(day, hours), minutes);
}

function toSlotKey(date: Date): string {
    return format(date, "yyyy-MM-dd'T'HH:mm");
}

export function useProfessionalCalendar({
    professionalId,
    enabled = true,
}: UseProfessionalCalendarOptions) {
    const [monthDate, setMonthDate] = useState<Date>(startOfMonth(new Date()));
    const [weeklySlots, setWeeklySlots] = useState<Disponibilidade[]>([]);
    const [occupiedSlotKeys, setOccupiedSlotKeys] = useState<Set<string>>(new Set());
    const [selectedDayId, setSelectedDayId] = useState<string | null>(null);
    const [selectedSlotId, setSelectedSlotId] = useState<string | null>(null);
    const [isLoadingAvailability, setIsLoadingAvailability] = useState(false);
    const [isLoadingOccupiedSlots, setIsLoadingOccupiedSlots] = useState(false);
    const [error, setError] = useState<string | null>(null);

    useEffect(() => {
        setMonthDate(startOfMonth(new Date()));
        setSelectedDayId(null);
        setSelectedSlotId(null);
    }, [professionalId]);

    useEffect(() => {
        if (!enabled || !professionalId) {
            return;
        }

        const controller = new AbortController();

        const loadAvailability = async () => {
            setIsLoadingAvailability(true);
            setError(null);

            try {
                const response = await fetch(
                    `${getApiBaseUrl()}/disponibilidade/profissional/${professionalId}`,
                    {
                        signal: controller.signal,
                    },
                );

                if (!response.ok) {
                    throw new Error("Não foi possível carregar a disponibilidade deste profissional.");
                }

                const payload = (await response.json()) as unknown;
                const data = Array.isArray(payload) ? (payload as Disponibilidade[]) : [];
                setWeeklySlots(data);
            } catch (err) {
                if (err instanceof Error && err.name === "AbortError") {
                    return;
                }

                setWeeklySlots([]);
                setError(err instanceof Error ? err.message : "Erro ao carregar disponibilidade.");
            } finally {
                setIsLoadingAvailability(false);
            }
        };

        void loadAvailability();

        return () => {
            controller.abort();
        };
    }, [enabled, professionalId]);

    useEffect(() => {
        if (!enabled || !professionalId) {
            return;
        }

        const controller = new AbortController();

        const loadOccupiedSlots = async () => {
            setIsLoadingOccupiedSlots(true);

            const from = startOfMonth(monthDate);
            const to = endOfMonth(monthDate);

            const fromISO = format(from, "yyyy-MM-dd'T'00:00:00.000xxx");
            const toISO = format(to, "yyyy-MM-dd'T'23:59:59.999xxx");

            const query = new URLSearchParams({
                from: fromISO,
                to: toISO,
            });

            try {
                const response = await fetch(
                    `${getApiBaseUrl()}/agendamentos/profissional/${professionalId}/ocupados?${query.toString()}`,
                    {
                        signal: controller.signal,
                    },
                );

                if (!response.ok) {
                    throw new Error("Não foi possível carregar os horários ocupados.");
                }

                const payload = (await response.json()) as unknown;
                const data = Array.isArray(payload) ? (payload as OccupiedSlotApi[]) : [];

                const next = new Set<string>();
                data.forEach((item) => {
                    if (!item?.dataHora) {
                        return;
                    }

                    const date = parseISO(item.dataHora);
                    if (!isValid(date)) {
                        return;
                    }

                    next.add(toSlotKey(date));
                });

                setOccupiedSlotKeys(next);
            } catch (err) {
                if (err instanceof Error && err.name === "AbortError") {
                    return;
                }

                setOccupiedSlotKeys(new Set());
                setError(err instanceof Error ? err.message : "Erro ao carregar horários ocupados.");
            } finally {
                setIsLoadingOccupiedSlots(false);
            }
        };

        void loadOccupiedSlots();

        return () => {
            controller.abort();
        };
    }, [enabled, professionalId, monthDate]);

    const hasConfiguredAvailability = weeklySlots.length > 0;

    const hasAvailableSlotAt = useCallback(
        (dayId: string) => {
            const day = parseISO(dayId);
            if (!isValid(day)) {
                return false;
            }

            if (isBefore(day, startOfToday())) {
                return false;
            }

            const dayOfWeek = getDay(day);
            const slots = weeklySlots.filter((slot) => WEEK_DAY_MAP[slot.diaSemana] === dayOfWeek);
            if (slots.length === 0) {
                return false;
            }

            return slots.some((slot) => {
                const timeLabel = toTimeLabel(slot.horaInicio);
                const date = buildSlotDate(dayId, timeLabel);
                if (!date) {
                    return false;
                }

                if (isBefore(date, new Date())) {
                    return false;
                }

                return !occupiedSlotKeys.has(toSlotKey(date));
            });
        },
        [occupiedSlotKeys, weeklySlots],
    );

    const days = useMemo<ProfileCalendarDay[]>(() => {
        const start = startOfMonth(monthDate);
        const end = endOfMonth(monthDate);
        const total = end.getDate();

        return Array.from({ length: total }).map((_, index) => {
            const date = new Date(start.getFullYear(), start.getMonth(), index + 1);
            const id = format(date, "yyyy-MM-dd");

            return {
                id,
                label: format(date, "d"),
                isAvailable: hasAvailableSlotAt(id),
            };
        });
    }, [hasAvailableSlotAt, monthDate]);

    const leadingEmptyDays = useMemo(() => getDay(startOfMonth(monthDate)), [monthDate]);

    useEffect(() => {
        if (days.length === 0) {
            setSelectedDayId(null);
            return;
        }

        const selectedExistsAndAvailable = selectedDayId
            ? days.some((day) => day.id === selectedDayId && day.isAvailable)
            : false;

        if (selectedExistsAndAvailable) {
            return;
        }

        const firstAvailable = days.find((day) => day.isAvailable) ?? null;
        setSelectedDayId(firstAvailable?.id ?? null);
    }, [days, selectedDayId]);

    const timeSlots = useMemo<ProfileTimeSlot[]>(() => {
        if (!selectedDayId) {
            return [];
        }

        const day = parseISO(selectedDayId);
        if (!isValid(day)) {
            return [];
        }

        const dayOfWeek = getDay(day);
        const seen = new Set<string>();

        return weeklySlots
            .filter((slot) => WEEK_DAY_MAP[slot.diaSemana] === dayOfWeek)
            .map((slot) => toTimeLabel(slot.horaInicio))
            .filter((timeLabel) => {
                if (seen.has(timeLabel)) {
                    return false;
                }

                seen.add(timeLabel);
                return true;
            })
            .map((timeLabel) => {
                const date = buildSlotDate(selectedDayId, timeLabel);
                const isOccupied = date ? occupiedSlotKeys.has(toSlotKey(date)) : true;
                const isPast = date ? isBefore(date, new Date()) : true;

                return {
                    id: `${selectedDayId}|${timeLabel}`,
                    label: timeLabel,
                    dayOfWeek,
                    isAvailable: !isOccupied && !isPast,
                };
            })
            .sort((a, b) => a.label.localeCompare(b.label));
    }, [occupiedSlotKeys, selectedDayId, weeklySlots]);

    useEffect(() => {
        if (timeSlots.length === 0) {
            setSelectedSlotId(null);
            return;
        }

        const selectedExistsAndAvailable = selectedSlotId
            ? timeSlots.some((slot) => slot.id === selectedSlotId && slot.isAvailable)
            : false;

        if (selectedExistsAndAvailable) {
            return;
        }

        const firstAvailable = timeSlots.find((slot) => slot.isAvailable) ?? null;
        setSelectedSlotId(firstAvailable?.id ?? null);
    }, [selectedSlotId, timeSlots]);

    const selectedDateTimeISO = useMemo(() => {
        if (!selectedDayId || !selectedSlotId) {
            return "";
        }

        const [, timeLabel] = selectedSlotId.split("|");
        if (!timeLabel) {
            return "";
        }

        const date = buildSlotDate(selectedDayId, timeLabel);
        return date ? date.toISOString() : "";
    }, [selectedDayId, selectedSlotId]);

    const hasAvailableSlots = days.some((day) => day.isAvailable);

    const noAvailabilityMessage = !hasConfiguredAvailability || !hasAvailableSlots
        ? "Este profissional não possui horários disponíveis no momento."
        : null;

    const isLoading = isLoadingAvailability || isLoadingOccupiedSlots;

    const goToPreviousMonth = useCallback(() => {
        setMonthDate((current) => startOfMonth(addMonths(current, -1)));
    }, []);

    const goToNextMonth = useCallback(() => {
        setMonthDate((current) => startOfMonth(addMonths(current, 1)));
    }, []);

    const handleSelectDay = useCallback(
        (dayId: string) => {
            const day = days.find((item) => item.id === dayId);
            if (!day || !day.isAvailable) {
                return;
            }

            setSelectedDayId(dayId);
            setSelectedSlotId(null);
        },
        [days],
    );

    return {
        weekDays: WEEK_DAYS,
        monthLabel: format(monthDate, "MMMM yyyy", { locale: ptBR }).replace(/^\w/, (char) => char.toUpperCase()),
        leadingEmptyDays,
        days,
        timeSlots,
        selectedDayId,
        selectedSlotId,
        selectedDateTimeISO,
        isLoading,
        error,
        noAvailabilityMessage,
        hasConfiguredAvailability,
        hasAvailableSlots,
        goToPreviousMonth,
        goToNextMonth,
        selectDay: handleSelectDay,
        selectSlot: setSelectedSlotId,
    };
}
