"use client";

import Link from "next/link";

import Footer from "@/components/layout/Footer";
import Header from "@/components/layout/Header";
import { ProfileAboutSection } from "@/components/perfil/organisms/ProfileAboutSection";
import { ProfileBookingCard } from "@/components/perfil/organisms/ProfileBookingCard";
import { ProfileHero } from "@/components/perfil/organisms/ProfileHero";
import { PROFILE_CONTENT } from "@/consts/perfil";
import { useProfile } from "@/hooks/useProfile";

type ProfilePageContentProps = {
    profileId: string;
};

export function ProfilePageContent({ profileId }: ProfilePageContentProps) {
    const { profile, isLoading, error, refetch } = useProfile(profileId);

    const isNotFound = error === "not-found" || error === "missing-id";

    return (
        <>
            <Header />
            <main className="w-full max-w-screen-2xl mx-auto px-4 sm:px-6 lg:px-10 py-8">
                {isLoading ? (
                    <div className="bg-neutral-canvas border border-neutral-border rounded-xl p-6 text-neutral-text-muted">
                        {PROFILE_CONTENT.states.loading}
                    </div>
                ) : isNotFound ? (
                    <div className="bg-neutral-canvas border border-neutral-border rounded-xl p-6 text-center space-y-4">
                        <p className="text-neutral-text-muted">{PROFILE_CONTENT.states.notFound}</p>
                        <Link href="/search" className="text-brand-primary font-bold hover:underline">
                            {PROFILE_CONTENT.states.backToSearch}
                        </Link>
                    </div>
                ) : error || !profile ? (
                    <div className="bg-neutral-canvas border border-neutral-border rounded-xl p-6 text-center space-y-4">
                        <p className="text-neutral-text-muted">{PROFILE_CONTENT.states.error}</p>
                        <button onClick={refetch} className="text-brand-primary font-bold hover:underline">
                            {PROFILE_CONTENT.states.retry}
                        </button>
                    </div>
                ) : (
                    <>
                        <ProfileHero professional={profile.professional} />

                        <div className="grid grid-cols-1 xl:grid-cols-[minmax(0,1fr)_380px] gap-6 xl:gap-8 items-start">
                            <div className="space-y-6">
                                <ProfileAboutSection bio={profile.bio} details={profile.details} reviews={profile.reviews} />
                            </div>

                            <div className="xl:w-95 xl:justify-self-end">
                                <ProfileBookingCard
                                    professionalId={profile.professional.databaseId}
                                    professionalName={profile.professional.name}
                                    specialty={profile.professional.title}
                                    monthLabel={profile.booking.monthLabel}
                                    weekDays={profile.booking.weekDays}
                                    days={profile.booking.days}
                                    timeSlots={profile.booking.timeSlots}
                                    price={profile.services[0]?.price || "R$ 0,00"}
                                />
                            </div>
                        </div>
                    </>
                )}
            </main>
            <Footer />
        </>
    );
}