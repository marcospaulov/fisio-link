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
      const role = user?.publicMetadata?.role;
      
      // Se não tem role e não está na página de cadastro ou sign-in/up
      const isConfiguringProfile = pathname.startsWith('/cadastro') || 
                                   pathname.startsWith('/sign-in') || 
                                   pathname.startsWith('/sign-up');
                                   
      if (!role && !isConfiguringProfile) {
        // Redireciona para escolher o perfil se não tiver um definido
        router.push('/cadastro');
      }
    }
  }, [isLoaded, isSignedIn, user, pathname, router]);

  return null;
}
