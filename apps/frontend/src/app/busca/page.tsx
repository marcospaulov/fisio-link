import Header from "@/components/layout/Header";
import Footer from "@/components/layout/Footer";
import Image from "next/image";

export default function Busca() {
  return (
    <>
      <Header />
      <main className="flex-1 bg-neutral-surface min-h-screen">
        <div className="p-8 max-w-7xl mx-auto">
          <div className="flex flex-col lg:flex-row gap-8">
            
            {/* Filters Sidebar (Left Column) */}
            <aside className="w-full lg:w-72 flex-shrink-0 space-y-8">
              <div>
                <h3 className="font-bold text-neutral-text-strong mb-4 flex items-center gap-2">
                  <span className="material-symbols-outlined text-brand-primary">tune</span>
                  Filtros
                </h3>
                
                {/* Especialidade */}
                <div className="mb-6">
                  <label className="block text-xs font-bold text-neutral-text-muted uppercase tracking-wider mb-3">Especialidade</label>
                  <div className="space-y-2">
                    {["Traumato-Ortopedia", "Esportiva", "Gerontologia"].map((item, i) => (
                      <label key={i} className="flex items-center gap-2 cursor-pointer group">
                        <input type="checkbox" defaultChecked={i === 0} className="rounded border-neutral-border text-brand-primary focus:ring-brand-primary" />
                        <span className="text-sm text-neutral-text-strong group-hover:text-brand-primary">{item}</span>
                      </label>
                    ))}
                  </div>
                </div>
                
                {/* Preço */}
                <div className="mb-6">
                  <label className="block text-xs font-bold text-neutral-text-muted uppercase tracking-wider mb-3">Preço por Sessão</label>
                  <input type="range" className="w-full h-2 bg-neutral-border rounded-lg appearance-none cursor-pointer accent-brand-primary" />
                  <div className="flex justify-between mt-2 text-xs text-neutral-text-muted">
                    <span>R$ 80</span>
                    <span>R$ 450+</span>
                  </div>
                </div>

                {/* Distância */}
                <div className="mb-6">
                  <label className="block text-xs font-bold text-neutral-text-muted uppercase tracking-wider mb-3">Distância Máxima</label>
                  <select className="w-full bg-neutral-canvas border border-neutral-border rounded-lg text-sm p-2 focus:ring-2 focus:ring-brand-primary">
                    <option>Até 5 km</option>
                    <option>Até 10 km</option>
                    <option>Até 20 km</option>
                    <option>Qualquer distância</option>
                  </select>
                </div>

                <button className="w-full py-2 bg-neutral-border/50 text-neutral-text-strong font-semibold rounded-lg hover:bg-neutral-border transition-colors text-sm">
                  Limpar Filtros
                </button>
              </div>

              {/* Promo Card */}
              <div className="bg-gradient-to-br from-brand-primary to-brand-accent rounded-2xl p-6 text-neutral-canvas overflow-hidden relative shadow-soft">
                <div className="relative z-10">
                  <h4 className="font-bold text-lg leading-tight mb-2">Seja FisioLink Premium</h4>
                  <p className="text-xs text-neutral-canvas/90 mb-4 opacity-90">Destaque seu perfil nas buscas e ganhe 2x mais visibilidade.</p>
                  <button className="bg-neutral-canvas text-brand-primary text-xs font-bold px-4 py-2 rounded-full uppercase hover:scale-105 transition-transform">Saber Mais</button>
                </div>
                <span className="material-symbols-outlined absolute -bottom-4 -right-4 text-8xl opacity-20 rotate-12">workspace_premium</span>
              </div>
            </aside>

            {/* Professional Feed (Right Column) */}
            <section className="flex-1">
              <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between mb-6 gap-4">
                <h2 className="text-xl font-bold text-neutral-text-strong">Profissionais Disponíveis <span className="text-brand-primary font-normal ml-2">(14)</span></h2>
                <div className="flex items-center gap-2 text-sm text-neutral-text-muted">
                  <span>Ordenar por:</span>
                  <button className="font-bold text-neutral-text-strong flex items-center gap-1 hover:text-brand-primary transition-colors">
                    Relevância
                    <span className="material-symbols-outlined text-sm">expand_more</span>
                  </button>
                </div>
              </div>

              {/* List of Cards */}
              <div className="space-y-4">
                {/* Professional Card 1 */}
                <article className="bg-neutral-canvas rounded-2xl border border-neutral-border p-5 flex flex-col sm:flex-row gap-6 hover:shadow-premium hover:border-brand-primary/30 transition-all group">
                  <div className="relative w-full sm:w-32 h-48 sm:h-32 flex-shrink-0">
                    <Image 
                      src="https://lh3.googleusercontent.com/aida-public/AB6AXuCR0ZXP2IXFPJ3SaTSMJY9Lpq41j7vruWRt-oQGIIBQs6YIdHHD4aDpKSFKOGXFYwcQLBrf1nVUM6TTMKtU8BdeggDt50_drAKK8ULXAAqCFClu4lh0fLGI_UWHrZV2ebST5e0j_jEvF2KO5eLBSe7V8sa2wKKp56X9m159WckMzUZmC_50rVtQatMTH6hf2eZ3znIT6p1GH4DK8LFV0B-yIPMfy9V6kJnBvXz9DvIJhbovdQs9lg99efTBE0Xadpj10E-i-ggCOnmE"
                      alt="Foto da Dr. Juliana"
                      fill
                      className="object-cover rounded-xl"
                    />
                    <div className="absolute -bottom-2 -right-2 bg-status-success w-5 h-5 rounded-full border-4 border-neutral-canvas shadow-sm" title="Disponível agora"></div>
                  </div>
                  <div className="flex-1">
                    <div className="flex flex-col sm:flex-row justify-between items-start gap-2">
                      <div>
                        <h3 className="text-lg font-bold text-neutral-text-strong group-hover:text-brand-primary transition-colors">Dra. Juliana Mendes</h3>
                        <p className="text-brand-primary font-medium text-sm">Traumato-Ortopedia • Quiropraxia</p>
                      </div>
                      <div className="sm:text-right">
                        <div className="flex items-center gap-1 text-status-warning font-bold mb-1">
                          <span className="material-symbols-outlined text-sm" style={{ fontVariationSettings: "'FILL' 1" }}>star</span>
                          <span>4.9</span>
                          <span className="text-neutral-text-muted font-normal text-xs ml-1">(124 avaliações)</span>
                        </div>
                        <p className="text-xs text-neutral-text-muted">8.2 km de distância</p>
                      </div>
                    </div>
                    
                    <div className="mt-4 flex flex-col md:flex-row items-start md:items-end justify-between gap-4">
                      <div className="flex flex-wrap gap-4">
                        <div className="bg-neutral-surface px-3 py-1.5 rounded-lg text-xs">
                          <p className="text-neutral-text-muted font-medium">Sessão a partir de</p>
                          <p className="font-bold text-neutral-text-strong">R$ 180</p>
                        </div>
                        <div className="bg-neutral-surface px-3 py-1.5 rounded-lg text-xs">
                          <p className="text-neutral-text-muted font-medium">Próximo horário</p>
                          <p className="font-bold text-status-success">Hoje às 16:00</p>
                        </div>
                      </div>
                      <button className="bg-brand-primary hover:bg-brand-primary-hover text-neutral-text-strong px-6 py-2.5 rounded-xl font-bold text-sm transition-all shadow-soft min-w-full md:min-w-fit active:scale-95">
                        Ver Perfil
                      </button>
                    </div>
                  </div>
                </article>

                {/* Professional Card 2 */}
                <article className="bg-neutral-canvas rounded-2xl border border-neutral-border p-5 flex flex-col sm:flex-row gap-6 hover:shadow-premium hover:border-brand-primary/30 transition-all group">
                  <div className="relative w-full sm:w-32 h-48 sm:h-32 flex-shrink-0">
                    <Image 
                      src="https://lh3.googleusercontent.com/aida-public/AB6AXuBp6rirp39WvZIR8Tla5NujmpdF4uNA94tpYjOfa8jGJnOZ6D2k2TxKhx2b4GoUXi5X8QUTTh7jeb_2e0JwXcWITaDGiH-0H3X4w4ieJO-q1soglC6N0_SFTpHVw_pJq1LK58M6LswKLmSGhnpTZTG99DKufxz0D7X9-BusYAjryQayjEWcIwyveE_QdQt6iz1pISw1WfmXnMyEDtVTQVMQXMvI6Z-xyXM8PAWAlQ0uvdzoJirySYPKgqIOSpYBi2nLnCT7sjFVwhEQ"
                      alt="Foto do Dr. Roberto"
                      fill
                      className="object-cover rounded-xl"
                    />
                  </div>
                  <div className="flex-1">
                    <div className="flex flex-col sm:flex-row justify-between items-start gap-2">
                      <div>
                        <h3 className="text-lg font-bold text-neutral-text-strong group-hover:text-brand-primary transition-colors">Dr. Roberto Silveira</h3>
                        <p className="text-brand-primary font-medium text-sm">Fisioterapia Esportiva • RPG</p>
                      </div>
                      <div className="sm:text-right">
                        <div className="flex items-center gap-1 text-status-warning font-bold mb-1">
                          <span className="material-symbols-outlined text-sm" style={{ fontVariationSettings: "'FILL' 1" }}>star</span>
                          <span>4.8</span>
                          <span className="text-neutral-text-muted font-normal text-xs ml-1">(92 avaliações)</span>
                        </div>
                        <p className="text-xs text-neutral-text-muted">12.5 km de distância</p>
                      </div>
                    </div>
                    
                    <div className="mt-4 flex flex-col md:flex-row items-start md:items-end justify-between gap-4">
                      <div className="flex flex-wrap gap-4">
                        <div className="bg-neutral-surface px-3 py-1.5 rounded-lg text-xs">
                          <p className="text-neutral-text-muted font-medium">Sessão a partir de</p>
                          <p className="font-bold text-neutral-text-strong">R$ 220</p>
                        </div>
                        <div className="bg-neutral-surface px-3 py-1.5 rounded-lg text-xs">
                          <p className="text-neutral-text-muted font-medium">Atendimento</p>
                          <p className="font-bold text-neutral-text-strong">Consultório e Domiciliar</p>
                        </div>
                      </div>
                      <button className="bg-brand-primary hover:bg-brand-primary-hover text-neutral-text-strong px-6 py-2.5 rounded-xl font-bold text-sm transition-all shadow-soft min-w-full md:min-w-fit active:scale-95">
                        Ver Perfil
                      </button>
                    </div>
                  </div>
                </article>

              </div>

              {/* Load More */}
              <div className="mt-12 text-center pb-8">
                <button className="inline-flex items-center gap-2 text-brand-primary font-bold hover:gap-3 transition-all">
                  Carregar mais profissionais
                  <span className="material-symbols-outlined">arrow_downward</span>
                </button>
              </div>
            </section>
          </div>
        </div>
      </main>
      <Footer />
    </>
  );
}
