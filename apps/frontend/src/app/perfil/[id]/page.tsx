import { ProfilePageContent } from "@/components/perfil/organisms/ProfilePageContent";

type ProfilePageProps = {
    params: Promise<{ id: string }>;
};

export default async function ProfilePage({ params }: ProfilePageProps) {
    const { id } = await params;

    return <ProfilePageContent profileId={id} />;
}