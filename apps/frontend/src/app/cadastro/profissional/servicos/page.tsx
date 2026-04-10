'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { useUser, useAuth } from '@clerk/nextjs';
import Link from 'next/link';

export default function ServicosProfissional() {
  const { user, isLoaded } = useUser();
  const { getToken } = useAuth();
  const router = useRouter();

  const [loading, setLoading] = useState(false);
  const [formData, setFormData] = useState({
    raioAtendimento: '25',
    valorSessao: '',
  });

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!user) return;

    setLoading(true);
    try {
      const token = await getToken();
      const apiUrl = process.env.NEXT_PUBLIC_API_URL || 'https://fisiolink-backend.vercel.app';

      // Parseia o valor para número
      const valorStr = formData.valorSessao.replace(',', '.').trim();
      const valorNum = parseFloat(valorStr);

      const response = await fetch(`${apiUrl}/users/profile/fisioterapeuta`, {
        method: 'PATCH',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`,
        },
        body: JSON.stringify({
          raioAtendimento: parseInt(formData.raioAtendimento, 10),
          valorAtendimento: isNaN(valorNum) ? null : valorNum,
        }),
      });

      if (!response.ok) throw new Error('Falha ao salvar preferências de atendimento');

      // Navega para o dashboard após concluir
      router.push('/dashboard');
    } catch (err) {
      console.error(err);
      alert('Erro ao salvar as configurações de atendimento. Tente novamente.');
    } finally {
      setLoading(false);
    }
  };

  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    setFormData(prev => ({ ...prev, [e.target.name]: e.target.value }));
  };

  if (!isLoaded) return null;

  return (
    <main className="bg-neutral-surface min-h-screen flex items-center justify-center p-4 md:p-8 relative overflow-hidden font-sans">
      <div className="max-w-2xl w-full z-10 relative">
        <div className="mb-12">
          <div className="flex items-center justify-between mb-4">
            <span className="text-sm font-bold tracking-wider text-brand-primary uppercase">Passo 3 de 3</span>
            <span className="text-sm font-medium text-neutral-text-muted italic">Configuração de atendimento</span>
          </div>
          <div className="h-2 w-full bg-neutral-border rounded-full overflow-hidden flex shadow-inner">
            <div className="h-full bg-brand-primary w-full rounded-full transition-all duration-700 ease-out"></div>
          </div>
        </div>

        <div className="bg-neutral-canvas rounded-[2rem] shadow-premium border border-neutral-border/50 overflow-hidden">
          <div className="p-8 md:p-12">
            <header className="mb-10 text-neutral-text-strong">
              <h1 className="text-3xl font-black tracking-tight mb-3">Onde e quanto?</h1>
              <p className="text-neutral-text-muted leading-relaxed font-medium">Defina sua área de atuação para atendimentos domiciliares e o valor base das suas sessões individuais.</p>
            </header>

            <form id="profissional-form" onSubmit={handleSubmit} className="space-y-12">
              <div className="space-y-6">
                <div className="flex justify-between items-end">
                  <label className="block font-bold text-neutral-text-strong">
                    <span className="flex items-center gap-2">
                      <span className="material-symbols-outlined text-brand-primary bg-brand-primary/10 p-2 rounded-xl">distance</span>
                      Raio de Atendimento (km)
                    </span>
                  </label>
                  <span className="text-3xl font-black text-brand-primary">{formData.raioAtendimento} <small className="text-sm font-bold uppercase tracking-widest text-neutral-text-muted">km</small></span>
                </div>

                <div className="relative pt-2">
                  <input
                    type="range"
                    min="0"
                    max="100"
                    name="raioAtendimento"
                    value={formData.raioAtendimento}
                    onChange={handleChange}
                    className="w-full h-2.5 bg-neutral-border rounded-lg appearance-none cursor-pointer accent-brand-primary"
                  />
                  <div className="flex justify-between text-xs text-neutral-text-muted mt-4 font-bold px-1 uppercase tracking-tighter">
                    <span>0 km</span>
                    <span>25 km</span>
                    <span>50 km</span>
                    <span>75 km</span>
                    <span>100 km+</span>
                  </div>
                </div>

                <div className="p-5 bg-brand-primary/5 border border-brand-primary/20 rounded-2xl flex gap-4 items-start shadow-sm">
                  <span className="material-symbols-outlined text-brand-primary mt-0.5">info</span>
                  <p className="text-sm text-neutral-text-strong font-medium leading-normal italic">
                    Você aparecerá nas buscas de pacientes localizados dentro deste raio a partir do seu endereço principal cadastrado.
                  </p>
                </div>
              </div>

              <div className="flex items-center gap-4">
                <hr className="flex-grow border-neutral-border/60" />
                <span className="text-neutral-border shrink-0 font-bold text-[10px] uppercase tracking-[0.2em] px-2 italic">Financeiro</span>
                <hr className="flex-grow border-neutral-border/60" />
              </div>

              <div className="space-y-5">
                <label className="block font-bold text-neutral-text-strong" htmlFor="valorSessao">
                  <span className="flex items-center gap-2">
                    <span className="material-symbols-outlined text-brand-primary bg-brand-primary/10 p-2 rounded-xl">payments</span>
                    Valor da Sessão
                  </span>
                </label>

                <div className="relative group">
                  <div className="absolute inset-y-0 left-0 pl-6 flex items-center pointer-events-none group-focus-within:scale-110 transition-transform">
                    <span className="text-neutral-text-muted font-black text-xl transition-colors">R$</span>
                  </div>
                  <input
                    type="text"
                    id="valorSessao"
                    name="valorSessao"
                    value={formData.valorSessao}
                    onChange={handleChange}
                    placeholder="0,00"
                    className="block w-full pl-16 pr-14 py-6 bg-neutral-surface border-none rounded-2xl focus:ring-4 focus:ring-brand-primary/20 text-3xl font-black tracking-tight text-neutral-text-strong transition-all shadow-inner outline-none placeholder:text-neutral-border"
                  />
                  <div className="absolute inset-y-0 right-0 pr-6 flex items-center">
                    <span className="text-xs font-black text-neutral-text-muted uppercase tracking-widest bg-neutral-border/30 px-3 py-1.5 rounded-lg">BRL</span>
                  </div>
                </div>
                <p className="text-xs text-neutral-text-muted font-bold italic pl-2">Média na sua área: R$ 120 - R$ 180 por sessão.</p>
              </div>
            </form>
          </div>

          <div className="bg-neutral-surface/50 border-t border-neutral-border/40 px-10 py-8 flex flex-col sm:flex-row justify-between items-center gap-6">
            <Link href="/cadastro/profissional/dados" className="w-full sm:w-auto flex items-center justify-center gap-3 px-8 py-3 text-neutral-text-muted font-black hover:text-neutral-text-strong transition-all hover:-translate-x-1 outline-none">
              <span className="material-symbols-outlined">arrow_back</span>
              VOLTAR
            </Link>

            <button
              type="submit"
              form="profissional-form"
              disabled={loading}
              className={`w-full sm:w-auto flex items-center justify-center gap-4 px-14 py-5 font-black rounded-2xl shadow-premium transition-all outline-none uppercase tracking-wider ${loading ? 'bg-neutral-border text-neutral-text-muted cursor-not-allowed' : 'bg-brand-primary hover:bg-brand-primary-hover text-neutral-text-strong hover:scale-105 active:scale-95 hover:shadow-hover'}`}
            >
              {loading ? 'SALVANDO...' : 'CONCLUIR'}
              <span className="material-symbols-outlined font-black">check_circle</span>
            </button>
          </div>
        </div>

        <div className="mt-10 text-center">
          <p className="text-sm text-neutral-text-muted font-medium">
            Dúvidas sobre precificação? <a href="#" className="text-brand-primary font-bold hover:underline underline-offset-4 decoration-2">Guia de gestão para fisioterapeutas.</a>
          </p>
        </div>
      </div>

      <div className="fixed top-0 right-0 p-12 opacity-20 pointer-events-none hidden xl:block">
        <div className="relative w-80 h-80">
          <div className="absolute inset-0 bg-brand-primary rounded-[3rem] rotate-12 blur-3xl opacity-30 animate-pulse"></div>
        </div>
      </div>
    </main>
  );
}
