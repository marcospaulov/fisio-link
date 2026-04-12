import { ProfileCalendarDayButton } from "@/components/perfil/atoms/ProfileCalendarDayButton";
import { ProfileIcon } from "@/components/perfil/atoms/ProfileIcon";
import { ProfileTimeSlotButton } from "@/components/perfil/atoms/ProfileTimeSlotButton";
import { ProfileMonthSelector } from "@/components/perfil/molecules/ProfileMonthSelector";
import { ProfileSectionHeading } from "@/components/perfil/molecules/ProfileSectionHeading";
import { PROFILE_CONTENT, type ProfileCalendarDay, type ProfileTimeSlot } from "@/consts/perfil";

type ProfileBookingCardProps = {
    monthLabel: string;
    weekDays: string[];
    days: ProfileCalendarDay[];
    timeSlots: ProfileTimeSlot[];
};

export function ProfileBookingCard({ monthLabel, weekDays, days, timeSlots }: ProfileBookingCardProps) {
    return (
        <div className="sticky top-24 bg-neutral-canvas rounded-xl shadow-premium border-t-4 border-brand-primary p-6 overflow-hidden">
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
                    {days.map((day) => (
                        <ProfileCalendarDayButton key={day.id} day={day} />
                    ))}
                </div>
            </div>

            <div className="mb-8">
                <label className="block text-xs font-bold text-neutral-text-muted uppercase mb-3">
                    {PROFILE_CONTENT.booking.availableTimesLabel}
                </label>

                <div className="grid grid-cols-3 gap-2">
                    {timeSlots.map((slot) => (
                        <ProfileTimeSlotButton key={slot.id} slot={slot} />
                    ))}
                </div>
            </div>

            <button className="w-full bg-[#25D366] hover:bg-[#20bd5c] text-white py-4 rounded-xl font-bold flex items-center justify-center gap-3 shadow-lg hover:shadow-xl transition-all active:scale-95">
                <ProfileIcon name={PROFILE_CONTENT.booking.requestIcon} className="w-6 h-6" />
                {PROFILE_CONTENT.booking.whatsappLabel}
            </button>

            <p className="text-center text-[10px] text-neutral-text-muted mt-4 px-4 leading-tight">
                {PROFILE_CONTENT.booking.whatsappHelper}
            </p>
        </div>
    );
}