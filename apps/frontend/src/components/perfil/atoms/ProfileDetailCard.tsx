import type { ProfileDetail } from "@/consts/perfil";

type ProfileDetailCardProps = {
    detail: ProfileDetail;
};

export function ProfileDetailCard({ detail }: ProfileDetailCardProps) {
    return (
        <div className="p-4 bg-neutral-surface rounded-lg">
            <span className="text-xs font-bold text-neutral-text-muted uppercase">{detail.label}</span>
            <p className="font-semibold text-neutral-text-strong">{detail.value}</p>
        </div>
    );
}