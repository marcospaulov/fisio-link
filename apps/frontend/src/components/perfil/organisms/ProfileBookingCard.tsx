"use client";

import { useState, useMemo, useEffect, useRef } from "react";
import { useSearchParams } from "next/navigation";
import { ProfileCalendarDayButton } from "@/components/perfil/atoms/ProfileCalendarDayButton";
import { ProfileIcon } from "@/components/perfil/atoms/ProfileIcon";
import { ProfileTimeSlotButton } from "@/components/perfil/atoms/ProfileTimeSlotButton";
import { ProfileMonthSelector } from "@/components/perfil/molecules/ProfileMonthSelector";
import { ProfileSectionHeading } from "@/components/perfil/molecules/ProfileSectionHeading";
import { PROFILE_CONTENT, type ProfileCalendarDay, type ProfileTimeSlot } from "@/consts/perfil";
import { BookingFlow } from "@/components/agendamentos/organisms/BookingFlow";
import { setHours, setMinutes, isValid, parseISO, getDay } from "date-fns";

type ProfileBookingCardProps = {
    professionalId: number;
    professionalName: string;
    specialty: string;
    monthLabel: string;
    weekDays: string[];
    days: ProfileCalendarDay[];
    timeSlots: ProfileTimeSlot[];
    price: string;
};

export function ProfileBookingCard({
    professionalId,
    professionalName,
    specialty,
    monthLabel,
    weekDays,
    days,
    timeSlots,
    price
}: ProfileBookingCardProps) {
    const [selectedDayId, setSelectedDayId] = useState<string | null>(
        days.find(d => d.isSelected)?.id || days.find(d => d.isAvailable)?.id || null
    );
    const [selectedSlotId, setSelectedSlotId] = useState<string | null>(
        timeSlots.find(s => s.isSelected)?.id || timeSlots.find(s => s.isAvailable)?.id || null
    );
    const [isModalOpen, setIsModalOpen] = useState(false);
    const searchParams = useSearchParams();
    const containerRef = useRef<HTMLDivElement>(null);

    useEffect(() => {
        if (searchParams.get("agendar") === "true") {
            containerRef.current?.scrollIntoView({ behavior: "smooth", block: "center" });
        }
    }, [searchParams]);

    const filteredTimeSlots = useMemo(() => {
        if (!selectedDayId) return [];
        try {
            const date = parseISO(selectedDayId);
            const dayOfWeek = getDay(date);
            return timeSlots.filter(slot => slot.dayOfWeek === dayOfWeek);
        } catch {
            return [];
        }
    }, [selectedDayId, timeSlots]);

    const leadingEmptyDays = useMemo(() => {
        if (days.length === 0) return 0;

        try {
            const firstDay = parseISO(days[0].id);
            if (!isValid(firstDay)) return 0;

            return getDay(firstDay);
        } catch {
            return 0;
        }
    }, [days]);

    const handleDaySelect = (dayId: string) => {
        setSelectedDayId(dayId);

        try {
            const date = parseISO(dayId);
            const dayOfWeek = getDay(date);
            const slotsForDay = timeSlots.filter(slot => slot.dayOfWeek === dayOfWeek);

            if (slotsForDay.length > 0) {
                setSelectedSlotId(slotsForDay[0].id);
            } else {
                setSelectedSlotId(null);
            }
        } catch {
            setSelectedSlotId(null);
        }
    };

    const selectedDateTimeISO = useMemo(() => {
        if (!selectedDayId || !selectedSlotId) return "";

        try {
            // selectedSlotId can be "dayOfWeek-HH:mm" or just "HH:mm" depending on how we set it
            // but in api.ts we set it as `${dayOfWeek}-${start}`
            const timePart = selectedSlotId.includes("-") ? selectedSlotId.split("-")[1] : selectedSlotId;
            const [hours, minutes] = timePart.split(":").map(Number);

            const date = parseISO(selectedDayId);
            if (!isValid(date)) return "";

            const finalDate = setMinutes(setHours(date, hours), minutes);
            return finalDate.toISOString();
        } catch (e) {
            console.error("Erro ao processar data", e);
            return "";
        }
    }, [selectedDayId, selectedSlotId]);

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
                />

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
                            onClick={() => handleDaySelect(day.id)}
                        />
                    ))}
                </div>
            </div>

            <div className="mb-8">
                <label className="block text-xs font-bold text-neutral-text-muted uppercase mb-3">
                    {PROFILE_CONTENT.booking.availableTimesLabel}
                </label>

                <div className="grid grid-cols-3 gap-2">
                    {filteredTimeSlots.map((slot) => (
                        <ProfileTimeSlotButton
                            key={slot.id}
                            slot={slot}
                            isSelected={selectedSlotId === slot.id}
                            onClick={() => setSelectedSlotId(slot.id)}
                        />
                    ))}
                    {filteredTimeSlots.length === 0 && (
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