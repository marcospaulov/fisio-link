'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { useUser, useAuth } from '@clerk/nextjs';
import Link from 'next/link';

export default function DadosProfissional() {
  const { user, isLoaded } = useUser();
  const { getToken } = useAuth();
  const router = useRouter();
  
  const [loading, setLoading] = useState(false);
  const [formData, setFormData] = useState({
    crefito: '',
    especialidade: '',
  });

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!user) return;

    if (!formData.crefito) {
      alert('Por favor, informe seu CREFITO.');
      return;
    }

    setLoading(true);
    try {
      const token = await getToken();
      const apiUrl = process.env.NEXT_PUBLIC_API_URL || 'https://fisiolink-backend.vercel.app';
      
      const response = await fetch(`${apiUrl}/users/profile/fisioterapeuta`, {
        method: 'PATCH',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`,
        },
        body: JSON.stringify({
          crefito: formData.crefito,
          especialidade: formData.especialidade,
        }),
      });

      if (!response.ok) {
        throw new Error('Falha ao salvar dados no servidor');
      }

      // Navega para o próximo passo (Endereço)
      router.push('/cadastro/endereco');
    } catch (err) {
      console.error(err);
      alert('Erro ao salvar os dados profissionais no banco de dados. Tente novamente.');
    } finally {
      setLoading(false);
    }
  };

  const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>) => {
    setFormData(prev => ({ ...prev, [e.target.name]: e.target.value }));
  };

  if (!isLoaded) return null;

  return (
    <main className="bg-neutral-surface min-h-screen flex items-center justify-center p-4 md:p-8 relative overflow-hidden font-sans">
      <div className="max-w-2xl w-full z-10 relative">
        <div className="mb-12">
          <div className="flex items-center justify-between mb-4">
            <span className="text-sm font-bold tracking-wider text-brand-primary uppercase">Passo 2 de 3</span>
            <span className="text-sm font-medium text-neutral-text-muted italic">Dados Profissionais</span>
          </div>
          <div className="h-2 w-full bg-neutral-border rounded-full overflow-hidden flex shadow-inner">
            <div className="h-full bg-brand-primary w-2/3 rounded-full transition-all duration-700 ease-out"></div>
          </div>
        </div>

        <div className="bg-neutral-canvas rounded-[2rem] shadow-premium border border-neutral-border/50 overflow-hidden">
          <div className="p-8 md:p-12">
            <header className="mb-10 text-neutral-text-strong">
              <h1 className="text-3xl font-black tracking-tight mb-3">Identificação Profissional</h1>
              <p className="text-neutral-text-muted leading-relaxed font-medium">Precisamos validar sua atuação profissional para garantir a segurança dos nossos pacientes.</p>
            </header>
            
            <form id="profissional-dados-form" onSubmit={handleSubmit} className="space-y-8">
              <div className="space-y-5">
                <label className="block font-bold text-neutral-text-strong" htmlFor="crefito">
                  <span className="flex items-center gap-2">
                    <span className="material-symbols-outlined text-brand-primary bg-brand-primary/10 p-2 rounded-xl">badge</span>
                    Número do CREFITO
                  </span>
                </label>
                
                <div className="relative group">
                  <input 
                    type="text" 
                    id="crefito" 
                    name="crefito" 
                    value={formData.crefito}
                    onChange={handleChange}
                    placeholder="Ex: 123456-F"
                    className="block w-full px-6 py-5 bg-neutral-surface border-none rounded-2xl focus:ring-4 focus:ring-brand-primary/20 text-xl font-bold tracking-tight text-neutral-text-strong transition-all shadow-inner outline-none placeholder:text-neutral-border" 
                    required
                  />
                </div>
                <p className="text-xs text-neutral-text-muted font-bold italic pl-2">Insira o número completo com a região e categoria.</p>
              </div>

              <div className="space-y-5">
                <label className="block font-bold text-neutral-text-strong" htmlFor="especialidade">
                  <span className="flex items-center gap-2">
                    <span className="material-symbols-outlined text-brand-primary bg-brand-primary/10 p-2 rounded-xl">clinical_notes</span>
                    Especialidade Principal
                  </span>
                </label>
                
                <div className="relative group">
                  <select 
                    id="especialidade" 
                    name="especialidade" 
                    value={formData.especialidade}
                    onChange={handleChange}
                    className="block w-full px-6 py-5 bg-neutral-surface border-none rounded-2xl focus:ring-4 focus:ring-brand-primary/20 text-xl font-bold tracking-tight text-neutral-text-strong transition-all shadow-inner outline-none appearance-none cursor-pointer"
                    required
                  >
                    <option value="" disabled>Selecione uma especialidade</option>
                    <option value="traumato-ortopedia">Traumato-Ortopedia</option>
                    <option value="neurofuncional">Neurofuncional</option>
                    <option value="respiratoria">Respiratória</option>
                    <option value="geriatria">Geriatria</option>
                    <option value="pediatria">Pediatria</option>
                    <option value="esportiva">Esportiva</option>
                    <option value="outra">Outra</option>
                  </select>
                  <div className="absolute inset-y-0 right-0 pr-6 flex items-center pointer-events-none">
                    <span className="material-symbols-outlined text-neutral-text-muted">expand_more</span>
                  </div>
                </div>
              </div>
            </form>
          </div>
          
          <div className="bg-neutral-surface/50 border-t border-neutral-border/40 px-10 py-8 flex flex-col sm:flex-row justify-between items-center gap-6">
            <Link href="/cadastro" className="w-full sm:w-auto flex items-center justify-center gap-3 px-8 py-3 text-neutral-text-muted font-black hover:text-neutral-text-strong transition-all hover:-translate-x-1 outline-none">
              <span className="material-symbols-outlined">arrow_back</span>
              VOLTAR
            </Link>
            <button 
              type="submit" 
              form="profissional-dados-form"
              disabled={loading}
              className={`w-full sm:w-auto flex items-center justify-center gap-4 px-14 py-5 font-black rounded-2xl shadow-premium transition-all outline-none uppercase tracking-wider ${loading ? 'bg-neutral-border text-neutral-text-muted cursor-not-allowed' : 'bg-brand-primary hover:bg-brand-primary-hover text-neutral-text-strong hover:scale-105 active:scale-95 hover:shadow-hover'}`}
            >
              {loading ? 'SALVANDO...' : 'PRÓXIMO'}
              <span className="material-symbols-outlined font-black">arrow_forward</span>
            </button>
          </div>
        </div>
      </div>

      <div className="fixed top-24 left-10 opacity-10 pointer-events-none hidden xl:block">
        <span className="material-symbols-outlined text-[200px] text-brand-primary">medical_information</span>
      </div>
    </main>
  );
}
