'use client';

import { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { useUser, useAuth } from '@clerk/nextjs';
import Link from 'next/link';

export default function EscolhaPerfil() {
  const { user, isLoaded, isSignedIn } = useUser();
  const { getToken } = useAuth();
  const router = useRouter();
  const [loading, setLoading] = useState<string | null>(null);

  // Busca o status real no banco local para decidir redirecionamento
  useEffect(() => {
    async function checkOnboarding() {
      if (isLoaded && isSignedIn && user?.publicMetadata?.role) {
        try {
          const token = await getToken();
          const apiUrl = process.env.NEXT_PUBLIC_API_URL || 'https://fisiolink-backend.vercel.app';
          
          const response = await fetch(`${apiUrl}/auth/session`, {
            headers: {
              'Authorization': `Bearer ${token}`,
            },
          });

          if (!response.ok) return;

          const dbUser = await response.json();
          const role = dbUser.role;
          const hasEndereco = !!dbUser.idEndereco;
          
          if (role === 'FISIOTERAPEUTA') {
            const hasCrefito = !!dbUser.fisioterapeuta?.crefito;
            const hasServices = !!dbUser.fisioterapeuta?.valorAtendimento;

            if (!hasCrefito) {
              router.push('/cadastro/profissional/dados');
            } else if (!hasEndereco) {
              router.push('/cadastro/endereco');
            } else if (!hasServices) {
              router.push('/cadastro/profissional/servicos');
            } else {
              router.push('/dashboard');
            }
          } else if (role === 'PACIENTE') {
            const hasCpf = !!dbUser.paciente?.cpf;
            if (!hasCpf) {
              router.push('/cadastro/paciente/dados');
            } else if (!hasEndereco) {
              router.push('/cadastro/endereco');
            } else {
              router.push('/dashboard');
            }
          }
        } catch (err) {
          console.error('Erro ao checar onboarding no backend:', err);
        }
      }
    }
    
    checkOnboarding();
  }, [isLoaded, isSignedIn, user, router, getToken]);

  const selectRole = async (role: 'PACIENTE' | 'FISIOTERAPEUTA') => {
    if (!isSignedIn) {
      router.push('/sign-in');
      return;
    }

    setLoading(role);
    try {
      const token = await getToken();
      const apiUrl = process.env.NEXT_PUBLIC_API_URL || 'https://fisiolink-backend.vercel.app';
      
      const response = await fetch(`${apiUrl}/auth/role`, {
        method: 'PATCH',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`,
        },
        body: JSON.stringify({ role }),
      });

      if (!response.ok) {
        const errorData = await response.json().catch(() => ({}));
        throw new Error(errorData.message || `Falha ao definir perfil (Status: ${response.status})`);
      }

      await user.reload();

      // Redireciona para o próximo passo específico
      if (role === 'FISIOTERAPEUTA') {
        router.push('/cadastro/profissional/dados');
      } else {
        router.push('/cadastro/paciente/dados');
      }

    } catch (err) {
      console.error('Erro detalhado no selectRole:', err);
      const errorMessage = err instanceof Error ? err.message : 'Erro desconhecido';
      alert(`Ocorreu um erro ao processar sua escolha: ${errorMessage}\nAPI URL: ${process.env.NEXT_PUBLIC_API_URL || 'Padrão'}`);
    } finally {
      setLoading(null);
    }
  };

  if (!isLoaded) return (
    <div className="min-h-screen flex items-center justify-center bg-neutral-surface">
      <div className="w-12 h-12 border-4 border-brand-primary border-t-transparent rounded-full animate-spin"></div>
    </div>
  );

  return (
    <main className="bg-neutral-surface min-h-screen flex items-center justify-center p-4 md:p-8 relative overflow-hidden font-sans text-neutral-text-strong">
      <div className="max-w-4xl w-full z-10 relative">
        
        {/* Progress Indicator */}
        <div className="mb-12">
          <div className="flex items-center justify-between mb-4">
            <span className="text-sm font-bold tracking-wider text-brand-primary uppercase font-sans">Passo 1 de 5</span>
            <span className="text-sm font-medium text-neutral-text-muted italic">Definição de Perfil</span>
          </div>
          <div className="h-2 w-full bg-neutral-border rounded-full overflow-hidden flex shadow-inner">
            <div className="h-full bg-brand-primary w-1/5 rounded-full transition-all duration-700 ease-out"></div>
          </div>
        </div>

        <div className="text-center mb-16 px-4">
          <h1 className="text-4xl md:text-5xl font-black text-neutral-text-strong mb-6 tracking-tight leading-tight">
            Seja bem-vindo à <span className="text-brand-primary">FisioLink</span>
          </h1>
          <p className="text-xl text-neutral-text-muted max-w-2xl mx-auto font-medium leading-relaxed">
            Para começarmos, selecione como você deseja utilizar nossa plataforma.
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-8 lg:gap-12">
          {/* Card: Paciente */}
          <button 
            onClick={() => selectRole('PACIENTE')}
            disabled={!!loading}
            className={`group relative bg-neutral-canvas overflow-hidden p-12 rounded-[2.5rem] border-3 text-left transition-all duration-300 shadow-premium hover:shadow-hover hover:-translate-y-3 active:scale-[0.97]
              ${loading === 'PACIENTE' ? 'border-brand-primary ring-4 ring-brand-primary/10 scale-[0.98]' : 'border-transparent hover:border-brand-primary/40'}`}
          >
            <div className="w-20 h-20 bg-brand-primary/10 rounded-3xl flex items-center justify-center text-brand-primary mb-10 group-hover:bg-brand-primary/20 group-hover:scale-110 transition-all duration-500 shadow-sm">
              <span className="material-symbols-outlined text-5xl">person</span>
            </div>
            
            <h2 className="text-3xl font-extrabold text-neutral-text-strong mb-4 flex items-center justify-between">
              Sou Paciente
              <span className="material-symbols-outlined text-2xl opacity-0 group-hover:opacity-100 group-hover:translate-x-2 transition-all duration-300 text-brand-primary">arrow_forward</span>
            </h2>
            
            <p className="text-lg text-neutral-text-muted leading-relaxed font-medium">
              Busco atendimento profissional humanizado no conforto do meu lar.
            </p>

            {loading === 'PACIENTE' && (
              <div className="absolute inset-x-0 bottom-0 h-1.5 bg-brand-primary animate-pulse shadow-[0_-5px_15px_rgba(0,229,209,0.5)]"></div>
            )}
            
            {/* Background Decorative Element */}
            <div className="absolute -right-16 -bottom-16 w-48 h-48 bg-brand-primary/5 rounded-full pointer-events-none group-hover:scale-150 transition-transform duration-700"></div>
          </button>

          {/* Card: Fisioterapeuta */}
          <button 
            onClick={() => selectRole('FISIOTERAPEUTA')}
            disabled={!!loading}
            className={`group relative bg-neutral-canvas overflow-hidden p-12 rounded-[2.5rem] border-3 text-left transition-all duration-300 shadow-premium hover:shadow-hover hover:-translate-y-3 active:scale-[0.97]
              ${loading === 'FISIOTERAPEUTA' ? 'border-brand-primary ring-4 ring-brand-primary/10 scale-[0.98]' : 'border-transparent hover:border-brand-primary/40'}`}
          >
            <div className="w-20 h-20 bg-brand-primary/10 rounded-3xl flex items-center justify-center text-brand-primary mb-10 group-hover:bg-brand-primary/20 group-hover:scale-110 transition-all duration-500 shadow-sm">
              <span className="material-symbols-outlined text-5xl">medical_services</span>
            </div>
            
            <h2 className="text-3xl font-extrabold text-neutral-text-strong mb-4 flex items-center justify-between">
              Sou Profissional
              <span className="material-symbols-outlined text-2xl opacity-0 group-hover:opacity-100 group-hover:translate-x-2 transition-all duration-300 text-brand-primary">arrow_forward</span>
            </h2>
            
            <p className="text-lg text-neutral-text-muted leading-relaxed font-medium">
              Quero expandir minha cartela de pacientes e gerenciar meus atendimentos.
            </p>

            {loading === 'FISIOTERAPEUTA' && (
              <div className="absolute inset-x-0 bottom-0 h-1.5 bg-brand-primary animate-pulse shadow-[0_-5px_15px_rgba(0,229,209,0.5)]"></div>
            )}

            {/* Background Decorative Element */}
            <div className="absolute -right-16 -bottom-16 w-48 h-48 bg-brand-primary/5 rounded-full pointer-events-none group-hover:scale-150 transition-transform duration-700"></div>
          </button>
        </div>

        <div className="mt-16 text-center">
            <Link href="/" className="inline-flex items-center gap-2 text-neutral-text-muted hover:text-neutral-text-strong font-bold transition-colors">
              <span className="material-symbols-outlined">logout</span>
              Voltar para a página inicial
            </Link>
        </div>
      </div>

      {/* Aesthetic Decoration */}
      <div className="fixed top-0 left-0 w-full h-full pointer-events-none opacity-[0.03] z-[1]">
          <div className="absolute top-[10%] left-[5%] w-96 h-96 bg-brand-primary rounded-full blur-[120px]"></div>
          <div className="absolute bottom-[10%] right-[5%] w-96 h-96 bg-brand-accent rounded-full blur-[120px]"></div>
      </div>
    </main>
  );
}
