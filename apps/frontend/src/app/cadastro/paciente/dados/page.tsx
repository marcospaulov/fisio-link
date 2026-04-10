'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { useUser, useAuth } from '@clerk/nextjs';
import Link from 'next/link';

export default function DadosPaciente() {
  const { user, isLoaded } = useUser();
  const { getToken } = useAuth();
  const router = useRouter();
  
  const [loading, setLoading] = useState(false);
  const [formData, setFormData] = useState({
    cpf: '',
    convenio: '',
    cuidados: '',
  });

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!user) return;

    setLoading(true);
    try {
      const token = await getToken();
      const apiUrl = process.env.NEXT_PUBLIC_API_URL || 'https://fisiolink-backend.vercel.app';

      const response = await fetch(`${apiUrl}/users/profile/paciente`, {
        method: 'PATCH',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`,
        },
        body: JSON.stringify({
          cpf: formData.cpf,
          convenio: formData.convenio,
          descricao: formData.cuidados,
        }),
      });

      if (!response.ok) {
        throw new Error('Falha ao salvar dados no servidor');
      }

      // Navega para o próximo passo (Endereço)
      router.push('/cadastro/endereco');
    } catch (err) {
      console.error(err);
      alert('Erro ao salvar os dados no banco de dados. Tente novamente.');
    } finally {
      setLoading(false);
    }
  };

  const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement>) => {
    setFormData(prev => ({ ...prev, [e.target.name]: e.target.value }));
  };

  if (!isLoaded) return null;

  return (
    <main className="bg-neutral-surface min-h-screen flex items-center justify-center p-4 md:p-8 relative overflow-hidden font-sans">
      <div className="max-w-2xl w-full z-10 relative">
        <div className="mb-12">
          <div className="flex items-center justify-between mb-4">
            <span className="text-sm font-bold tracking-wider text-brand-primary uppercase">Passo 2 de 5</span>
            <span className="text-sm font-medium text-neutral-text-muted italic">Dados complementares</span>
          </div>
          <div className="h-2 w-full bg-neutral-border rounded-full overflow-hidden flex shadow-inner">
            <div className="h-full bg-brand-primary w-2/5 rounded-full transition-all duration-700 ease-out"></div>
          </div>
        </div>

        <div className="bg-neutral-canvas rounded-[2rem] shadow-premium border border-neutral-border/50 overflow-hidden">
          <div className="p-8 md:p-12">
            <header className="mb-10 text-neutral-text-strong">
              <h1 className="text-3xl font-black tracking-tight mb-3">Quase lá!</h1>
              <p className="text-neutral-text-muted leading-relaxed font-medium">Precisamos de mais alguns detalhes para garantir que seu atendimento seja o melhor possível.</p>
            </header>
            
            <form id="dados-form" onSubmit={handleSubmit} className="space-y-10">
              <div className="space-y-4">
                <label className="block font-bold text-neutral-text-strong" htmlFor="cpf">
                  <span className="flex items-center gap-2">
                    <span className="material-symbols-outlined text-brand-primary bg-brand-primary/10 p-2 rounded-xl">badge</span>
                    CPF
                  </span>
                </label>
                <input 
                  type="text" 
                  id="cpf" 
                  name="cpf" 
                  value={formData.cpf}
                  onChange={handleChange}
                  placeholder="000.000.000-00"
                  className="block w-full px-6 py-5 bg-neutral-surface border-none rounded-2xl focus:ring-4 focus:ring-brand-primary/20 text-xl font-bold text-neutral-text-strong transition-all shadow-inner outline-none placeholder:text-neutral-border" 
                />
              </div>

              <div className="space-y-4">
                <label className="block font-bold text-neutral-text-strong" htmlFor="convenio">
                  <span className="flex items-center gap-2">
                    <span className="material-symbols-outlined text-brand-primary bg-brand-primary/10 p-2 rounded-xl">health_and_safety</span>
                    Convênio Médico (Opcional)
                  </span>
                </label>
                <div className="relative">
                  <select 
                    id="convenio" 
                    name="convenio"
                    value={formData.convenio}
                    onChange={handleChange}
                    className="block w-full px-6 py-5 bg-neutral-surface border-none rounded-2xl focus:ring-4 focus:ring-brand-primary/20 text-lg font-semibold text-neutral-text-strong transition-all shadow-inner outline-none appearance-none cursor-pointer"
                  >
                    <option value="">Não possuo convênio / Particular</option>
                    <option value="unimed">Unimed</option>
                    <option value="bradesco">Bradesco Saúde</option>
                    <option value="sulamerica">SulAmérica</option>
                    <option value="amil">Amil</option>
                    <option value="outros">Outros</option>
                  </select>
                  <div className="absolute inset-y-0 right-0 pr-6 flex items-center pointer-events-none">
                    <span className="material-symbols-outlined text-neutral-text-muted">expand_more</span>
                  </div>
                </div>
              </div>

              <div className="space-y-4">
                <label className="block font-bold text-neutral-text-strong" htmlFor="cuidados">
                  <span className="flex items-center gap-2">
                    <span className="material-symbols-outlined text-brand-primary bg-brand-primary/10 p-2 rounded-xl">clinical_notes</span>
                    Cuidados Especiais
                  </span>
                </label>
                <textarea 
                  id="cuidados" 
                  name="cuidados" 
                  rows={3}
                  value={formData.cuidados}
                  onChange={handleChange}
                  placeholder="Alguma condição de saúde que o fisioterapeuta precise saber antes da primeira sessão?"
                  className="block w-full px-6 py-5 bg-neutral-surface border-none rounded-2xl focus:ring-4 focus:ring-brand-primary/20 text-lg font-medium text-neutral-text-strong transition-all shadow-inner outline-none resize-none placeholder:text-neutral-text-muted font-sans" 
                ></textarea>
              </div>
            </form>
          </div>
          
          <div className="bg-neutral-surface/50 border-t border-neutral-border/40 px-10 py-8 flex flex-col sm:flex-row justify-between items-center gap-6">
            <Link href="/cadastro" className="w-full sm:w-auto flex items-center justify-center gap-3 px-8 py-3 text-neutral-text-muted font-black hover:text-neutral-text-strong transition-all hover:-translate-x-1 outline-none font-sans uppercase text-sm tracking-widest">
              <span className="material-symbols-outlined text-xl">arrow_back</span>
              Voltar
            </Link>
            <button 
              type="submit" 
              form="dados-form"
              disabled={loading}
              className={`w-full sm:w-auto flex items-center justify-center gap-4 px-14 py-5 font-black rounded-2xl shadow-premium transition-all outline-none uppercase tracking-wider font-sans ${loading ? 'bg-neutral-border text-neutral-text-muted cursor-not-allowed' : 'bg-brand-primary hover:bg-brand-primary-hover text-neutral-text-strong hover:scale-105 active:scale-95 hover:shadow-hover'}`}
            >
              {loading ? 'Salvando...' : 'Próximo'}
              <span className="material-symbols-outlined font-black">arrow_forward</span>
            </button>
          </div>
        </div>

        <div className="mt-10 text-center">
          <p className="text-sm text-neutral-text-muted font-medium font-sans">
            Seus dados estão protegidos pela <span className="text-brand-primary font-bold">LGPD</span>.
          </p>
        </div>
      </div>

      <div className="fixed bottom-0 left-0 p-12 opacity-10 pointer-events-none z-0">
          <span className="material-symbols-outlined text-[300px] text-brand-primary transform -rotate-12">health_and_safety</span>
      </div>
    </main>
  );
}
