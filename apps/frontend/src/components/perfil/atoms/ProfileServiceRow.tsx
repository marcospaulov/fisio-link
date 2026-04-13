import type { ProfileService } from "@/consts/perfil";

type ProfileServiceRowProps = {
    service: ProfileService;
    isLast: boolean;
};

export function ProfileServiceRow({ service, isLast }: ProfileServiceRowProps) {
    return (
        <li className={`flex justify-between items-center py-2 ${isLast ? "" : "border-b border-neutral-border"}`}>
            <span className="text-neutral-text-strong">{service.name}</span>
            <span className="font-bold text-brand-primary">{service.price}</span>
        </li>
    );
}