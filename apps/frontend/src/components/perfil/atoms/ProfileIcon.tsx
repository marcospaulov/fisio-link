import {
    CalendarDays,
    ChevronLeft,
    ChevronRight,
    CircleHelp,
    List,
    MapPin,
    MessageCircle,
    ShieldCheck,
    Star,
    User,
} from "lucide-react";

import type { ProfileIconName } from "@/consts/perfil";

type ProfileIconProps = {
    name: ProfileIconName;
    className?: string;
    filled?: boolean;
};

const ICON_MAP = {
    location_on: MapPin,
    star: Star,
    chat: MessageCircle,
    person: User,
    list_alt: List,
    calendar_today: CalendarDays,
    chevron_left: ChevronLeft,
    chevron_right: ChevronRight,
    verified: ShieldCheck,
} as const;

export function ProfileIcon({ name, className, filled = false }: ProfileIconProps) {
    const IconComponent = ICON_MAP[name] ?? CircleHelp;

    return <IconComponent className={["h-[1em] w-[1em]", className].filter(Boolean).join(" ")} fill={filled ? "currentColor" : "none"} aria-hidden="true" />;
}