"use client";

import Link from "next/link";

import Footer from "@/components/layout/Footer";
import Header from "@/components/layout/Header";
import { ProfileAboutSection } from "@/components/perfil/organisms/ProfileAboutSection";
import { ProfileBookingCard } from "@/components/perfil/organisms/ProfileBookingCard";
import { ProfileHero } from "@/components/perfil/organisms/ProfileHero";
import { ProfileServicesSection } from "@/components/perfil/organisms/ProfileServicesSection";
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
            <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 w-full">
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

                        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
                            <div className="lg:col-span-7 space-y-6">
                                <ProfileAboutSection bio={profile.bio} details={profile.details} />
                                <ProfileServicesSection services={profile.services} />
                            </div>

                            <div className="lg:col-span-5">
                                <ProfileBookingCard
                                    monthLabel={profile.booking.monthLabel}
                                    weekDays={profile.booking.weekDays}
                                    days={profile.booking.days}
                                    timeSlots={profile.booking.timeSlots}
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