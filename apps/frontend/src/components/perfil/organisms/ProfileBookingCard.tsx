"use client";

import { useEffect, useRef, useState } from "react";
import { useSearchParams } from "next/navigation";
import { ProfileCalendarDayButton } from "@/components/perfil/atoms/ProfileCalendarDayButton";
import { ProfileIcon } from "@/components/perfil/atoms/ProfileIcon";
import { ProfileTimeSlotButton } from "@/components/perfil/atoms/ProfileTimeSlotButton";
import { ProfileMonthSelector } from "@/components/perfil/molecules/ProfileMonthSelector";
import { ProfileSectionHeading } from "@/components/perfil/molecules/ProfileSectionHeading";
import { PROFILE_CONTENT } from "@/consts/perfil";
import { BookingFlow } from "@/components/agendamentos/organisms/BookingFlow";
import { Loader2 } from "lucide-react";
import { useProfessionalCalendar } from "@/hooks/useProfessionalCalendar";

type ProfileBookingCardProps = {
    professionalId: number;
    professionalName: string;
    specialty: string;
    price: string;
};

export function ProfileBookingCard({
    professionalId,
    professionalName,
    specialty,
    price
}: ProfileBookingCardProps) {
    const [isModalOpen, setIsModalOpen] = useState(false);
    const searchParams = useSearchParams();
    const containerRef = useRef<HTMLDivElement>(null);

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
        professionalId,
    });

    useEffect(() => {
        if (searchParams.get("agendar") === "true") {
            containerRef.current?.scrollIntoView({ behavior: "smooth", block: "center" });
        }
    }, [searchParams]);

    const handleBookingClick = () => {
        if (selectedDayId && selectedSlotId) {
            setIsModalOpen(true);
        }
    };

    return (
        <div
            ref={containerRef}
            className="sticky top-24 bg-neutral-canvas rounded-xl shadow-premium border-t-4 border-brand-primary p-6 overflow-hidden transition-all duration-500"
        >
            <ProfileSectionHeading title={PROFILE_CONTENT.booking.title} icon={PROFILE_CONTENT.booking.titleIcon} />

            <div className="mb-6">
                <ProfileMonthSelector
                    monthLabel={monthLabel}
                    previousIcon={PROFILE_CONTENT.booking.previousMonthIcon}
                    nextIcon={PROFILE_CONTENT.booking.nextMonthIcon}
                    previousLabel={PROFILE_CONTENT.booking.previousMonthLabel}
                    nextLabel={PROFILE_CONTENT.booking.nextMonthLabel}
                    onPreviousMonth={goToPreviousMonth}
                    onNextMonth={goToNextMonth}
                />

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
                        <div className="grid grid-cols-7 gap-1 text-center text-xs mb-2">
                            {weekDays.map((weekDay) => (
                                <div key={weekDay} className="text-neutral-text-muted">
                                    {weekDay}
                                </div>
                            ))}
                        </div>

                        <div className="grid grid-cols-7 gap-1">
                            {Array.from({ length: leadingEmptyDays }).map((_, index) => (
                                <span key={`empty-${index}`} aria-hidden="true" className="h-9" />
                            ))}
                            {days.map((day) => (
                                <ProfileCalendarDayButton
                                    key={day.id}
                                    day={day}
                                    isSelected={selectedDayId === day.id}
                                    onClick={() => selectDay(day.id)}
                                />
                            ))}
                        </div>
                    </>
                )}
            </div>

            <div className="mb-8">
                <label className="block text-xs font-bold text-neutral-text-muted uppercase mb-3">
                    {PROFILE_CONTENT.booking.availableTimesLabel}
                </label>

                <div className="grid grid-cols-3 gap-2">
                    {timeSlots.map((slot) => (
                        <ProfileTimeSlotButton
                            key={slot.id}
                            slot={slot}
                            isSelected={selectedSlotId === slot.id}
                            onClick={() => selectSlot(slot.id)}
                        />
                    ))}
                    {timeSlots.length === 0 && !isLoading && !error && !noAvailabilityMessage && (
                        <p className="col-span-3 text-center text-sm text-neutral-text-muted py-4">
                            Nenhum horário disponível para este dia.
                        </p>
                    )}
                </div>
            </div>

            <button
                onClick={handleBookingClick}
                disabled={!selectedDayId || !selectedSlotId}
                className="w-full bg-brand-primary hover:bg-brand-primary-dark text-white py-4 rounded-xl font-bold flex items-center justify-center gap-3 shadow-lg shadow-brand-primary/20 hover:shadow-xl hover:bg-brand-primary-dark transition-all active:scale-95 disabled:opacity-50 disabled:cursor-not-allowed mb-3"
            >
                <ProfileIcon name="calendar_today" className="w-5 h-5" />
                Agendar Sessão
            </button>

            <BookingFlow
                isOpen={isModalOpen}
                onClose={() => setIsModalOpen(false)}
                professionalId={professionalId}
                professionalName={professionalName}
                specialty={specialty}
                date={selectedDateTimeISO}
                price={price}
            />
        </div>
    );
}