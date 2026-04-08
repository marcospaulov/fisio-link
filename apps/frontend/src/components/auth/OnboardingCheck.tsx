'use client';

import { useUser } from "@clerk/nextjs";
import { useRouter, usePathname } from "next/navigation";
import { useEffect } from "react";

/**
 * Componente que verifica se o usuário logado possui um papel (role).
 * Se não possuir, e não estiver em uma rota permitida, redireciona para /cadastro.
 */
export default function OnboardingCheck() {
  const { user, isLoaded, isSignedIn } = useUser();
  const router = useRouter();
  const pathname = usePathname();

  useEffect(() => {
    if (isLoaded && isSignedIn) {
      // Verifica se o onboarding está completo
      const role = user?.publicMetadata?.role as string | undefined;
      const hasCrefito = !!user?.unsafeMetadata?.crefito;
      const hasServices = !!user?.unsafeMetadata?.valorSessao;
      
      const isConfiguringProfile = pathname.startsWith('/cadastro') || 
                                   pathname.startsWith('/sign-in') || 
                                   pathname.startsWith('/sign-up');
                                   
      if (!isConfiguringProfile) {
        if (!role) {
          router.push('/cadastro');
        } else if (role === 'FISIOTERAPEUTA' && (!hasCrefito || !hasServices)) {
          router.push('/cadastro');
        }
      }

    }
  }, [isLoaded, isSignedIn, user, pathname, router]);

  return null;
}
