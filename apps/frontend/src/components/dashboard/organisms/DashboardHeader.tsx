import Image from "next/image";

import { DASHBOARD_CONTENT, type DashboardData } from "@/consts/dashboard";

type DashboardHeaderProps = {
    user: DashboardData["user"];
    todayAppointmentsCount: number;
};

export function DashboardHeader({ user, todayAppointmentsCount }: DashboardHeaderProps) {
    const { header } = DASHBOARD_CONTENT;

    return (
        <header className="flex justify-between items-end mb-10">
            <div>
                <h2 className="text-3xl font-extrabold tracking-tight text-neutral-text-strong">{header.title}</h2>
                <p className="text-neutral-text-muted font-medium mt-1">
                    {header.greetingPrefix}, {user.firstName}. {header.appointmentMiddle} {todayAppointmentsCount} {header.appointmentSuffix}
                </p>
            </div>
            <div className="flex items-center gap-4">
                <div className="text-right mr-2 hidden md:block">
                    <p className="text-sm font-bold text-neutral-text-strong">{user.fullName}</p>
                    <p className="text-xs text-neutral-text-muted">{user.role}</p>
                </div>
                <div className="relative w-12 h-12">
                    <Image src={user.imageUrl} alt="Avatar" fill className="rounded-full object-cover ring-2 ring-brand-primary" />
                </div>
            </div>
        </header>
    );
}
