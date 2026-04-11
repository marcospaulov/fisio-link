'use client';

import { useUser, useAuth } from "@clerk/nextjs";
import { useRouter, usePathname } from "next/navigation";
import { useEffect } from "react";

/**
 * Componente que verifica se o usuário logado possui um papel (role).
 * Se não possuir, e não estiver em uma rota permitida, redireciona para /cadastro.
 */
export default function OnboardingCheck() {
  const { user, isLoaded, isSignedIn } = useUser();
  const { getToken } = useAuth();
  const router = useRouter();
  const pathname = usePathname();

  useEffect(() => {
    async function checkFullStatus() {
      if (isLoaded && isSignedIn) {
        // Verifica papel inicial no Clerk (rápido)
        const role = user?.publicMetadata?.role as string | undefined;
        
        const isConfiguringProfile = pathname.startsWith('/cadastro') || 
                                     pathname.startsWith('/sign-in') || 
                                     pathname.startsWith('/sign-up');
                                     
        if (!isConfiguringProfile) {
          if (!role) {
            router.push('/cadastro');
            return;
          }

          // Para verificações profundas, consulta o backend
          try {
            const token = await getToken();
            const apiUrl = process.env.NEXT_PUBLIC_API_URL || 'https://fisiolink-backend.vercel.app';
            const response = await fetch(`${apiUrl}/auth/session`, {
              headers: { 'Authorization': `Bearer ${token}` }
            });
            
            if (response.ok) {
              const dbUser = await response.json();
              if (dbUser.role === 'FISIOTERAPEUTA') {
                const hasCrefito = !!dbUser.fisioterapeuta?.crefito;
                const hasServices = !!dbUser.fisioterapeuta?.valorAtendimento;
                if (!hasCrefito || !hasServices) {
                  router.push('/cadastro');
                }
              }
            }
          } catch (err) {
            console.error('Erro no OnboardingCheck:', err);
          }
        }
      }
    }

    checkFullStatus();
  }, [isLoaded, isSignedIn, user, pathname, router, getToken]);

  return null;
}
