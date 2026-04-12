import {
	Accessibility,
	ArrowRight,
	Bell,
	Circle,
	Dumbbell,
	HousePlus,
	LucideIcon,
	MapPin,
	Search,
	Users,
} from "lucide-react";

type MaterialIconProps = {
	name: string;
	className?: string;
};

const ICON_MAP: Record<string, LucideIcon> = {
	location_on: MapPin,
	search: Search,
	arrow_forward: ArrowRight,
	home_health: HousePlus,
	directions_run: Dumbbell,
	accessibility_new: Accessibility,
	elderly: Accessibility,
	groups: Users,
	notifications: Bell,
};

export function MaterialIcon({ name, className }: MaterialIconProps) {
	const Icon = ICON_MAP[name] ?? Circle;

	return <Icon className={className} aria-hidden="true" />;
}
