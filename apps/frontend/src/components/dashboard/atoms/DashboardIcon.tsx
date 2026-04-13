import {
    CalendarDays,
    Circle,
    Clock3,
    Ellipsis,
    History,
    LogOut,
    MapPin,
    MessageCircle,
    Navigation,
    Plus,
    Search,
    Settings,
    ShieldAlert,
    Star,
    Stethoscope,
    TrendingUp,
    UserPlus,
    Users,
    Wallet,
    type LucideProps,
} from "lucide-react";
import type { ComponentType } from "react";

type DashboardIconProps = LucideProps & {
    name: string;
};

const ICONS: Record<string, ComponentType<LucideProps>> = {
    medical_services: Stethoscope,
    schedule: Clock3,
    add: Plus,
    settings: Settings,
    logout: LogOut,
    trending_up: TrendingUp,
    person_add: UserPlus,
    star: Star,
    search: Search,
    group: Users,
    payments: Wallet,
    calendar_month: CalendarDays,
    history: History,
    notifications_active: ShieldAlert,
    distance: Navigation,
    location_on: MapPin,
    near_me: Navigation,
    chat: MessageCircle,
    more_vert: Ellipsis,
};

export function DashboardIcon({ name, className, ...props }: DashboardIconProps) {
    const IconComponent = ICONS[name] ?? Circle;

    return <IconComponent className={className} {...props} />;
}
