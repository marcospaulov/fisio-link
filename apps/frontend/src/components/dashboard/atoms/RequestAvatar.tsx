import Image from "next/image";

type RequestAvatarProps = {
    name: string;
    avatarUrl?: string;
    initials?: string;
};

export function RequestAvatar({ name, avatarUrl, initials }: RequestAvatarProps) {
    if (avatarUrl) {
        return (
            <div className="relative w-10 h-10 rounded-full overflow-hidden shrink-0">
                <Image src={avatarUrl} alt={`Foto de ${name}`} fill className="object-cover" />
            </div>
        );
    }

    return (
        <div className="w-10 h-10 rounded-full bg-neutral-border flex items-center justify-center text-neutral-text-muted font-bold text-sm shrink-0">
            {initials || "--"}
        </div>
    );
}
