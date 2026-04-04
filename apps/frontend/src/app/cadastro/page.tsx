import Link from "next/link";

export default function Cadastro() {
  return (
    <main className="bg-neutral-surface min-h-screen flex-grow flex items-center justify-center p-4 md:p-8 relative overflow-hidden">
      <div className="max-w-2xl w-full z-10 relative">
        
        {/* Progress Indicator */}
        <div className="mb-12">
          <div className="flex items-center justify-between mb-4">
            <span className="text-sm font-bold tracking-wider text-brand-primary font-sans uppercase">Passo 4 de 5</span>
            <span className="text-sm font-medium text-neutral-text-muted">Configuração de atendimento</span>
          </div>
          <div className="h-2 w-full bg-neutral-border rounded-full overflow-hidden flex">
            <div className="h-full bg-brand-primary w-4/5 rounded-full transition-all duration-500"></div>
          </div>
        </div>

        {/* Wizard Card */}
        <div className="bg-neutral-canvas rounded-2xl shadow-premium border border-neutral-border overflow-hidden">
          <div className="p-8 md:p-12">
            <header className="mb-10">
              <h1 className="text-3xl font-extrabold tracking-tight text-neutral-text-strong mb-3">Onde e quanto?</h1>
              <p className="text-neutral-text-muted leading-relaxed">Defina sua área de atuação para atendimentos domiciliares e o valor base das suas sessões individuais.</p>
            </header>
            
            <form className="space-y-10">
              {/* Slider: Raio de Atendimento */}
              <div className="space-y-6">
                <div className="flex justify-between items-end">
                  <label className="block font-bold text-neutral-text-strong">
                    <span className="flex items-center gap-2">
                      <span className="material-symbols-outlined text-brand-primary">distance</span>
                      Raio de Atendimento (km)
                    </span>
                  </label>
                  <span className="text-2xl font-black text-brand-primary">25 <small className="text-sm font-medium">km</small></span>
                </div>
                
                <div className="relative pt-1">
                  <input 
                    type="range" 
                    min="0" 
                    max="100" 
                    defaultValue="25"
                    className="w-full h-2 bg-neutral-border rounded-lg appearance-none cursor-pointer accent-brand-primary" 
                  />
                  <div className="flex justify-between text-xs text-neutral-text-muted mt-3 font-medium px-1">
                    <span>0 km</span>
                    <span>25 km</span>
                    <span>50 km</span>
                    <span>75 km</span>
                    <span>100 km+</span>
                  </div>
                </div>
                
                <div className="p-4 bg-brand-primary/10 border border-brand-primary/20 rounded-lg flex gap-3">
                  <span className="material-symbols-outlined text-brand-primary shrink-0">info</span>
                  <p className="text-xs text-neutral-text-strong">Você aparecerá nas buscas de pacientes localizados dentro deste raio a partir do seu endereço principal cadastrado.</p>
                </div>
              </div>

              {/* Divider */}
              <hr className="border-neutral-border"/>

              {/* Campo Monetário: Valor da Sessão */}
              <div className="space-y-4">
                <label className="block font-bold text-neutral-text-strong" htmlFor="session_value">
                  <span className="flex items-center gap-2">
                    <span className="material-symbols-outlined text-brand-primary">payments</span>
                    Valor da Sessão
                  </span>
                </label>
                
                <div className="relative group">
                  <div className="absolute inset-y-0 left-0 pl-5 flex items-center pointer-events-none">
                    <span className="text-neutral-text-muted font-bold transition-colors">R$</span>
                  </div>
                  <input 
                    type="text" 
                    id="session_value" 
                    name="session_value" 
                    placeholder="0,00"
                    className="block w-full pl-14 pr-12 py-5 bg-neutral-surface border-none rounded-xl focus:ring-2 focus:ring-brand-primary text-2xl font-bold tracking-tight text-neutral-text-strong transition-all shadow-inner outline-none" 
                  />
                  <div className="absolute inset-y-0 right-0 pr-5 flex items-center">
                    <span className="text-xs font-bold text-neutral-text-muted uppercase tracking-widest">BRL</span>
                  </div>
                </div>
                <p className="text-xs text-neutral-text-muted italic">Média na sua região para Fisioterapia Traumato-Ortopédica: R$ 120 - R$ 180</p>
              </div>
            </form>
          </div>
          
          {/* Action Footer */}
          <div className="bg-neutral-surface px-8 py-6 flex flex-col sm:flex-row justify-between items-center gap-4">
            <Link href="/" className="w-full sm:w-auto flex items-center justify-center gap-2 px-8 py-3 text-neutral-text-muted font-bold hover:text-neutral-text-strong transition-colors">
              <span className="material-symbols-outlined text-xl">arrow_back</span>
              Voltar
            </Link>
            <Link href="/dashboard" className="w-full sm:w-auto flex items-center justify-center gap-2 px-12 py-4 bg-brand-primary hover:bg-brand-primary-hover text-neutral-text-strong font-bold rounded-xl shadow-soft transition-all hover:scale-105 active:scale-95">
              Avançar
              <span className="material-symbols-outlined text-xl">arrow_forward</span>
            </Link>
          </div>
        </div>

        {/* Footer Help */}
        <div className="mt-8 text-center">
          <p className="text-sm text-neutral-text-muted">
            Precisa de ajuda com a precificação? <a href="#" className="text-brand-primary font-semibold underline underline-offset-4 decoration-2">Consulte nossa calculadora de custos.</a>
          </p>
        </div>
      </div>

      {/* Support Aesthetic Images */}
      <div className="fixed bottom-0 right-0 p-12 opacity-30 pointer-events-none hidden xl:block">
        <div className="relative w-64 h-64">
          <div className="absolute inset-0 bg-brand-primary rounded-full mix-blend-multiply filter blur-3xl opacity-40 animate-pulse"></div>
          <div className="absolute inset-0 bg-brand-accent rounded-full mix-blend-multiply filter blur-3xl opacity-40 animate-pulse delay-700" style={{ left: '40px' }}></div>
        </div>
      </div>
    </main>
  );
}
