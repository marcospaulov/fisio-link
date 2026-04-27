"use client";

import { useState } from "react";
import { CheckCircle2, Loader2 } from "lucide-react";

import Modal from "@/components/ui/Modal";
import { ProfileCalendarDayButton } from "@/components/perfil/atoms/ProfileCalendarDayButton";
import { ProfileTimeSlotButton } from "@/components/perfil/atoms/ProfileTimeSlotButton";
import { ProfileMonthSelector } from "@/components/perfil/molecules/ProfileMonthSelector";
import { useAgendamentos } from "@/hooks/useAgendamentos";
import { useProfessionalCalendar } from "@/hooks/useProfessionalCalendar";
import type { Professional } from "@/consts/search";
import { PROFILE_CONTENT } from "@/consts/perfil";

type SearchBookingModalProps = {
    open: boolean;
    onClose: () => void;
    professional: Professional | null;
};

export function SearchBookingModal({ open, onClose, professional }: SearchBookingModalProps) {
    const { createAgendamento, isLoading: isSubmitting, error: submitError } = useAgendamentos();
    const [isSuccess, setIsSuccess] = useState(false);

    const {
        weekDays,
        monthLabel,
        leadingEmptyDays,
        days,
        timeSlots,
        selectedDayId,
        selectedSlotId,
        selectedDateTimeISO,
        isLoading,
        error,
        noAvailabilityMessage,
        goToPreviousMonth,
        goToNextMonth,
        selectDay,
        selectSlot,
    } = useProfessionalCalendar({
        professionalId: professional?.databaseId ?? 0,
        enabled: open && Boolean(professional),
    });

    const handleClose = () => {
        setIsSuccess(false);
        onClose();
    };

    const canSchedule = Boolean(selectedDayId && selectedSlotId && professional);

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
            onClose={handleClose}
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
                        onClick={handleClose}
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

                    {isLoading ? (
                        <div className="flex items-center justify-center gap-2 rounded-xl border border-neutral-border bg-neutral-surface py-10 text-neutral-text-muted">
                            <Loader2 className="h-4 w-4 animate-spin" />
                            Carregando disponibilidade...
                        </div>
                    ) : error ? (
                        <div className="rounded-xl border border-rose-200 bg-rose-50 px-4 py-3 text-sm text-rose-700">
                            {error}
                        </div>
                    ) : noAvailabilityMessage ? (
                        <div className="rounded-xl border border-amber-300 bg-amber-50 px-4 py-3 text-sm text-amber-800">
                            {noAvailabilityMessage}
                        </div>
                    ) : (
                        <>
                            <div className="rounded-xl border border-neutral-border bg-neutral-canvas p-4">
                                <ProfileMonthSelector
                                    monthLabel={monthLabel}
                                    previousIcon={PROFILE_CONTENT.booking.previousMonthIcon}
                                    nextIcon={PROFILE_CONTENT.booking.nextMonthIcon}
                                    previousLabel={PROFILE_CONTENT.booking.previousMonthLabel}
                                    nextLabel={PROFILE_CONTENT.booking.nextMonthLabel}
                                    onPreviousMonth={goToPreviousMonth}
                                    onNextMonth={goToNextMonth}
                                />
                                <div className="mb-2 grid grid-cols-7 gap-1 text-center text-xs text-neutral-text-muted">
                                    {weekDays.map((weekDay) => (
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
                                            onClick={() => selectDay(day.id)}
                                        />
                                    ))}
                                </div>
                            </div>

                            <div>
                                <p className="mb-3 text-xs font-bold uppercase tracking-wider text-neutral-text-muted">
                                    Horários disponíveis
                                </p>
                                <div className="grid grid-cols-3 gap-2">
                                    {timeSlots.map((slot) => (
                                        <ProfileTimeSlotButton
                                            key={slot.id}
                                            slot={{
                                                id: slot.id,
                                                label: slot.label,
                                                isAvailable: slot.isAvailable,
                                                dayOfWeek: slot.dayOfWeek,
                                            }}
                                            isSelected={selectedSlotId === slot.id}
                                            onClick={() => selectSlot(slot.id)}
                                        />
                                    ))}
                                    {timeSlots.length === 0 && (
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
                                    onClick={handleClose}
                                    className="rounded-xl border border-neutral-border px-4 py-2 text-sm font-bold text-neutral-text-muted hover:bg-neutral-surface"
                                >
                                    Cancelar
                                </button>
                                <button
                                    type="button"
                                    onClick={handleSchedule}
                                    disabled={!canSchedule || isSubmitting || isLoading}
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
