'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { useUser, useAuth } from '@clerk/nextjs';
import Link from 'next/link';

export default function CadastroEndereco() {
  const { user, isLoaded } = useUser();
  const { getToken } = useAuth();
  const router = useRouter();
  
  const [loading, setLoading] = useState(false);
  const [formData, setFormData] = useState({
    cep: '',
    rua: '',
    numero: '',
    bairro: '',
    cidade: '',
    estado: '',
    complemento: '',
  });

  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    setFormData(prev => ({ ...prev, [e.target.name]: e.target.value }));
  };

  const handleCepBlur = async () => {
    const cep = formData.cep.replace(/\D/g, '');
    if (cep.length !== 8) return;

    try {
      const response = await fetch(`https://viacep.com.br/ws/${cep}/json/`);
      const data = await response.json();
      if (!data.erro) {
        setFormData(prev => ({
          ...prev,
          rua: data.logradouro,
          bairro: data.bairro,
          cidade: data.localidade,
          estado: data.uf,
        }));
      }
    } catch (err) {
      console.error('Erro ao buscar CEP:', err);
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!user) return;

    setLoading(true);
    try {
      const token = await getToken();
      const apiUrl = process.env.NEXT_PUBLIC_API_URL || 'https://fisiolink-backend.vercel.app';

      const response = await fetch(`${apiUrl}/users/profile/endereco`, {
        method: 'PATCH',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`,
        },
        body: JSON.stringify(formData),
      });

      if (!response.ok) throw new Error('Falha ao salvar endereço');

      // Decide para onde ir baseado na role
      const role = user.publicMetadata.role;
      if (role === 'FISIOTERAPEUTA') {
        router.push('/cadastro/profissional/servicos');
      } else {
        router.push('/dashboard');
      }
    } catch (err) {
      console.error(err);
      alert('Erro ao salvar o endereço. Tente novamente.');
    } finally {
      setLoading(false);
    }
  };

  if (!isLoaded) return null;

  return (
    <main className="bg-neutral-surface min-h-screen flex items-center justify-center p-4 md:p-8 relative overflow-hidden font-sans">
      <div className="max-w-2xl w-full z-10 relative">
        <div className="mb-12">
          <div className="flex items-center justify-between mb-4">
            <span className="text-sm font-bold tracking-wider text-brand-primary uppercase">Passo Quase Final</span>
            <span className="text-sm font-medium text-neutral-text-muted italic">Localização</span>
          </div>
          <div className="h-2 w-full bg-neutral-border rounded-full overflow-hidden flex shadow-inner">
            <div className="h-full bg-brand-primary w-4/5 rounded-full transition-all duration-700 ease-out"></div>
          </div>
        </div>

        <div className="bg-neutral-canvas rounded-[2.5rem] shadow-premium border border-neutral-border/50 overflow-hidden">
          <div className="p-8 md:p-12">
            <header className="mb-10 text-neutral-text-strong">
              <h1 className="text-3xl font-black tracking-tight mb-3">Onde você está?</h1>
              <p className="text-neutral-text-muted leading-relaxed font-medium">Seu endereço ajuda a encontrar os melhores profissionais ou pacientes próximos a você.</p>
            </header>

            <form id="endereco-form" onSubmit={handleSubmit} className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <div className="md:col-span-1 space-y-2">
                <label className="text-sm font-bold text-neutral-text-strong ml-1">CEP</label>
                <input
                  type="text"
                  name="cep"
                  value={formData.cep}
                  onChange={handleChange}
                  onBlur={handleCepBlur}
                  placeholder="00000-000"
                  className="w-full px-6 py-4 bg-neutral-surface border-none rounded-2xl focus:ring-4 focus:ring-brand-primary/20 text-lg font-bold shadow-inner transition-all outline-none"
                  required
                />
              </div>

              <div className="md:col-span-2 space-y-2">
                <label className="text-sm font-bold text-neutral-text-strong ml-1">Rua / Logradouro</label>
                <input
                  type="text"
                  name="rua"
                  value={formData.rua}
                  onChange={handleChange}
                  placeholder="Nome da rua"
                  className="w-full px-6 py-4 bg-neutral-surface border-none rounded-2xl focus:ring-4 focus:ring-brand-primary/20 text-lg font-bold shadow-inner transition-all outline-none"
                  required
                />
              </div>

              <div className="md:col-span-1 space-y-2">
                <label className="text-sm font-bold text-neutral-text-strong ml-1">Número</label>
                <input
                  type="text"
                  name="numero"
                  value={formData.numero}
                  onChange={handleChange}
                  placeholder="123"
                  className="w-full px-6 py-4 bg-neutral-surface border-none rounded-2xl focus:ring-4 focus:ring-brand-primary/20 text-lg font-bold shadow-inner transition-all outline-none"
                  required
                />
              </div>

              <div className="md:col-span-1 space-y-2">
                <label className="text-sm font-bold text-neutral-text-strong ml-1">Bairro</label>
                <input
                  type="text"
                  name="bairro"
                  value={formData.bairro}
                  onChange={handleChange}
                  placeholder="Seu bairro"
                  className="w-full px-6 py-4 bg-neutral-surface border-none rounded-2xl focus:ring-4 focus:ring-brand-primary/20 text-lg font-bold shadow-inner transition-all outline-none"
                  required
                />
              </div>

              <div className="md:col-span-1 space-y-2">
                <label className="text-sm font-bold text-neutral-text-strong ml-1">Cidade</label>
                <input
                  type="text"
                  name="cidade"
                  value={formData.cidade}
                  onChange={handleChange}
                  placeholder="Sua cidade"
                  className="w-full px-6 py-4 bg-neutral-surface border-none rounded-2xl focus:ring-4 focus:ring-brand-primary/20 text-lg font-bold shadow-inner transition-all outline-none"
                  required
                />
              </div>

              <div className="md:col-span-1 space-y-2">
                <label className="text-sm font-bold text-neutral-text-strong ml-1">Estado (UF)</label>
                <input
                  type="text"
                  name="estado"
                  value={formData.estado}
                  onChange={handleChange}
                  placeholder="EX: SP"
                  className="w-full px-6 py-4 bg-neutral-surface border-none rounded-2xl focus:ring-4 focus:ring-brand-primary/20 text-lg font-bold shadow-inner transition-all outline-none"
                  required
                />
              </div>

              <div className="md:col-span-2 space-y-2">
                <label className="text-sm font-bold text-neutral-text-strong ml-1">Complemento (Opcional)</label>
                <input
                  type="text"
                  name="complemento"
                  value={formData.complemento}
                  onChange={handleChange}
                  placeholder="Apt, Bloco, etc."
                  className="w-full px-6 py-4 bg-neutral-surface border-none rounded-2xl focus:ring-4 focus:ring-brand-primary/20 text-lg font-bold shadow-inner transition-all outline-none"
                />
              </div>
            </form>
          </div>

          <div className="bg-neutral-surface/50 border-t border-neutral-border/40 px-10 py-8 flex flex-col sm:flex-row justify-between items-center gap-6">
            <button 
              onClick={() => router.back()}
              className="w-full sm:w-auto flex items-center justify-center gap-3 px-8 py-3 text-neutral-text-muted font-black hover:text-neutral-text-strong transition-all hover:-translate-x-1 outline-none uppercase text-xs tracking-widest"
            >
              <span className="material-symbols-outlined text-xl">arrow_back</span>
              Voltar
            </button>
            <button
              type="submit"
              form="endereco-form"
              disabled={loading}
              className={`w-full sm:w-auto flex items-center justify-center gap-4 px-14 py-5 font-black rounded-2xl shadow-premium transition-all outline-none uppercase tracking-wider ${loading ? 'bg-neutral-border text-neutral-text-muted' : 'bg-brand-primary hover:bg-brand-primary-hover text-neutral-text-strong hover:scale-105 active:scale-95'}`}
            >
              {loading ? 'SALVANDO...' : 'PRÓXIMO'}
              <span className="material-symbols-outlined font-black">arrow_forward</span>
            </button>
          </div>
        </div>
      </div>

      <div className="fixed bottom-0 right-0 p-12 opacity-5 pointer-events-none">
          <span className="material-symbols-outlined text-[400px] text-brand-primary transform rotate-12">location_on</span>
      </div>
    </main>
  );
}
