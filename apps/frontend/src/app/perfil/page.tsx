import Header from "@/components/layout/Header";
import Footer from "@/components/layout/Footer";
import Image from "next/image";

export default function Perfil() {
  return (
    <>
      <Header />
      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 w-full">
        {/* Profile Header Section */}
        <div className="relative mb-8 bg-neutral-canvas rounded-xl overflow-hidden shadow-sm border border-neutral-border">
          <div 
            className="h-48 w-full bg-gradient-to-r from-brand-primary to-brand-accent bg-cover bg-center"
            style={{ backgroundImage: "url('https://lh3.googleusercontent.com/aida-public/AB6AXuDaBzhOon2b2_rP9-YARfnu5X9C8QSMicjw_wREifnjngVnYMmgbb1qAhEj3v2ODghe-ktYU7fMdGRkcOfoNpD-NYD14xRKpqbfHn57-nSdrbSYZb-Fm1X9mrovSG5gXc70t3Yx6QoC0zhyTR4DMHOJ0CzaRuzZjgX0A8mCZ-JbkowJZ-OwoxxH-W1VpTt1WPMGkV9UC7Og6lRAJv7QRQSyTqmv_XVDlOynd6Vnu9aqTSmJ6tJ_2VwFCMjMR68mjwyBne4YxCSOytvw')" }}
          ></div>
          <div className="px-8 pb-8 flex flex-col md:flex-row items-end -mt-12 gap-6 relative">
            <div className="relative w-40 h-40">
              <Image 
                src="https://lh3.googleusercontent.com/aida-public/AB6AXuDvtHGMTpzmOAirxuk1KOjmt5bgWPDeNRYV5rZ8BXhs4IJUmdcwJavpYjjqM7sZDrwHcdriafByUOk_dcQ63GrOhZiH9d5qJO9Wzz8c0g0B5xVPEXsFFZ2NJP5Uqe1TNXmSzWNd_lAYVtfknj_A36kfbTOB1-ZEV2dEC_7muJpj3nFclqRRIWgA9O945OQjbQ31FnvgN-3MrEb9YCkUIsbMhxF65L-49osl75ObFJUnoMiz_drUdZyEHA5B2n9kwWh9gS9ZAwF6a_O5"
                alt="Avatar do fisioterapeuta"
                fill
                className="rounded-xl object-cover border-4 border-neutral-canvas shadow-premium"
              />
              <div className="absolute -bottom-2 -right-2 bg-brand-primary text-neutral-canvas p-1.5 rounded-lg shadow-lg flex items-center gap-1 border-2 border-neutral-canvas">
                <span className="material-symbols-outlined text-sm" style={{ fontVariationSettings: "'FILL' 1" }}>verified</span>
                <span className="text-[10px] font-bold uppercase tracking-wider text-neutral-text-strong">CREFITO Verificado</span>
              </div>
            </div>
            
            <div className="flex-1 pb-2 w-full text-center md:text-left mt-16 md:mt-0">
              <h1 className="text-3xl font-extrabold text-neutral-text-strong font-sans">Dr. Ricardo Menezes</h1>
              <p className="text-brand-primary font-medium">Fisioterapeuta Esportivo & Reabilitação</p>
              <div className="flex flex-col sm:flex-row justify-center md:justify-start gap-4 mt-3 text-neutral-text-muted text-sm border-t md:border-t-0 pt-4 md:pt-0 border-neutral-border">
                <span className="flex items-center justify-center md:justify-start gap-1">
                  <span className="material-symbols-outlined text-base">location_on</span> São Paulo, SP
                </span>
                <span className="flex items-center justify-center md:justify-start gap-1 text-status-warning font-semibold">
                  <span className="material-symbols-outlined text-base" style={{ fontVariationSettings: "'FILL' 1" }}>star</span> 4.9 (124 avaliações)
                </span>
              </div>
            </div>
            
            <div className="flex gap-3 mb-2 w-full md:w-auto">
              <button className="w-full md:w-auto px-6 py-2.5 bg-brand-primary hover:bg-brand-primary-hover text-neutral-text-strong rounded-lg font-bold transition-all shadow-md flex items-center justify-center gap-2">
                <span className="material-symbols-outlined">chat</span> Mensagem
              </button>
            </div>
          </div>
        </div>

        {/* Content Grid */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
          
          {/* Left Column: Bio & Info */}
          <div className="lg:col-span-7 space-y-6">
            <section className="bg-neutral-canvas p-8 rounded-xl shadow-sm border border-neutral-border">
              <h2 className="text-xl font-bold mb-4 flex items-center gap-2 text-neutral-text-strong">
                <span className="material-symbols-outlined text-brand-primary">person</span>
                Sobre
              </h2>
              <p className="text-neutral-text-muted leading-relaxed">
                Especialista em Fisioterapia Esportiva com mais de 10 anos de experiência no tratamento de atletas de alto rendimento e reabilitação pós-operatória. Focado em terapias manuais avançadas e técnicas de recovery personalizadas para cada paciente.
              </p>
              
              <div className="grid grid-cols-2 gap-4 mt-6">
                <div className="p-4 bg-neutral-surface rounded-lg">
                  <span className="text-xs font-bold text-neutral-text-muted uppercase">Especialidade</span>
                  <p className="font-semibold text-neutral-text-strong">Ortopedia & Esporte</p>
                </div>
                <div className="p-4 bg-neutral-surface rounded-lg">
                  <span className="text-xs font-bold text-neutral-text-muted uppercase">Registro</span>
                  <p className="font-semibold text-neutral-text-strong">CREFITO 3/12345-F</p>
                </div>
              </div>
            </section>
            
            <section className="bg-neutral-canvas p-8 rounded-xl shadow-sm border border-neutral-border">
              <h2 className="text-xl font-bold mb-4 flex items-center gap-2 text-neutral-text-strong">
                <span className="material-symbols-outlined text-brand-primary">list_alt</span>
                Serviços
              </h2>
              <ul className="space-y-3">
                <li className="flex justify-between items-center py-2 border-b border-neutral-border">
                  <span className="text-neutral-text-strong">Avaliação Biomecânica</span>
                  <span className="font-bold text-brand-primary">R$ 250</span>
                </li>
                <li className="flex justify-between items-center py-2 border-b border-neutral-border">
                  <span className="text-neutral-text-strong">Sessão de Fisioterapia</span>
                  <span className="font-bold text-brand-primary">R$ 180</span>
                </li>
                <li className="flex justify-between items-center py-2">
                  <span className="text-neutral-text-strong">Recovery Completo</span>
                  <span className="font-bold text-brand-primary">R$ 220</span>
                </li>
              </ul>
            </section>
          </div>
          
          {/* Right Column: Booking Widget */}
          <div className="lg:col-span-5">
            <div className="sticky top-24 bg-neutral-canvas rounded-xl shadow-premium border-t-4 border-brand-primary p-6 overflow-hidden">
              <h2 className="text-xl font-bold mb-6 flex items-center gap-2 text-neutral-text-strong">
                <span className="material-symbols-outlined text-brand-primary">calendar_today</span>
                Agendar Atendimento
              </h2>
              
              {/* Calendar Selector Placeholder */}
              <div className="mb-6">
                <div className="flex items-center justify-between mb-4">
                  <button className="p-1 hover:bg-neutral-surface rounded text-neutral-text-strong">
                    <span className="material-symbols-outlined">chevron_left</span>
                  </button>
                  <span className="font-bold text-neutral-text-strong">Outubro 2026</span>
                  <button className="p-1 hover:bg-neutral-surface rounded text-neutral-text-strong">
                    <span className="material-symbols-outlined">chevron_right</span>
                  </button>
                </div>
                <div className="grid grid-cols-7 gap-1 text-center text-xs mb-2">
                  <div className="text-neutral-text-muted">Dom</div>
                  <div className="text-neutral-text-muted">Seg</div>
                  <div className="text-neutral-text-muted">Ter</div>
                  <div className="text-neutral-text-muted">Qua</div>
                  <div className="text-neutral-text-muted">Qui</div>
                  <div className="text-neutral-text-muted">Sex</div>
                  <div className="text-neutral-text-muted">Sáb</div>
                </div>
                <div className="grid grid-cols-7 gap-1">
                  <button className="h-9 w-full flex items-center justify-center rounded-lg text-sm bg-brand-primary text-neutral-text-strong font-bold shadow-soft">24</button>
                  <button className="h-9 w-full flex items-center justify-center rounded-lg text-sm hover:bg-brand-primary/20 text-neutral-text-strong">25</button>
                  <button className="h-9 w-full flex items-center justify-center rounded-lg text-sm hover:bg-brand-primary/20 text-neutral-text-strong">26</button>
                  <button className="h-9 w-full flex items-center justify-center rounded-lg text-sm hover:bg-brand-primary/20 text-neutral-text-strong">27</button>
                  <button className="h-9 w-full flex items-center justify-center rounded-lg text-sm hover:bg-brand-primary/20 text-neutral-text-strong">28</button>
                  <button className="h-9 w-full flex items-center justify-center rounded-lg text-sm text-neutral-border cursor-not-allowed" disabled>29</button>
                  <button className="h-9 w-full flex items-center justify-center rounded-lg text-sm text-neutral-border cursor-not-allowed" disabled>30</button>
                </div>
              </div>
              
              {/* Time Slots Chips */}
              <div className="mb-8">
                <label className="block text-xs font-bold text-neutral-text-muted uppercase mb-3">Horários disponíveis</label>
                <div className="grid grid-cols-3 gap-2">
                  <button className="py-2 px-3 text-sm font-medium border-2 border-brand-primary bg-brand-primary/10 text-brand-primary rounded-lg transition-colors">09:00</button>
                  <button className="py-2 px-3 text-sm font-medium border border-neutral-border hover:border-brand-primary hover:text-brand-primary text-neutral-text-strong rounded-lg transition-colors">10:30</button>
                  <button className="py-2 px-3 text-sm font-medium border border-neutral-border hover:border-brand-primary hover:text-brand-primary text-neutral-text-strong rounded-lg transition-colors">14:00</button>
                  <button className="py-2 px-3 text-sm font-medium border border-neutral-border hover:border-brand-primary hover:text-brand-primary text-neutral-text-strong rounded-lg transition-colors">15:30</button>
                  <button className="py-2 px-3 text-sm font-medium border border-neutral-border hover:border-brand-primary hover:text-brand-primary text-neutral-text-strong rounded-lg transition-colors">17:00</button>
                  <button className="py-2 px-3 text-sm font-medium bg-neutral-surface text-neutral-border rounded-lg cursor-not-allowed" disabled>18:30</button>
                </div>
              </div>
              
              {/* WhatsApp CTA */}
              <button className="w-full bg-[#25D366] hover:bg-[#20bd5c] text-white py-4 rounded-xl font-bold flex items-center justify-center gap-3 shadow-lg hover:shadow-xl transition-all active:scale-95">
                <svg className="w-6 h-6 fill-current" viewBox="0 0 24 24">
                  <path d="M12.031 6.172c-2.32 0-4.591.953-6.393 2.684-1.802 1.731-2.793 4.032-2.79 6.48 0 2.448.993 4.747 2.797 6.478 1.805 1.732 4.076 2.684 6.397 2.684a9.308 9.308 0 0 0 4.766-1.3l.343-.203 3.542.928-.944-3.454.223-.355A9.303 9.303 0 0 0 21.203 15.34c0-2.448-.993-4.747-2.797-6.478-1.804-1.732-4.075-2.684-6.396-2.684h.021zm0-1.875c2.81 0 5.618 1.071 7.76 3.213 2.141 2.142 3.213 4.95 3.213 7.76 0 2.81-1.072 5.618-3.213 7.76-2.142 2.141-4.95 3.213-7.76 3.213a11.127 11.127 0 0 1-5.69-1.554L2 22l1.641-5.992a11.134 11.134 0 0 1-1.637-5.66c0-2.81 1.072-5.618 3.213-7.76 2.142-2.142 4.95-3.213 7.76-3.213z"></path>
                </svg>
                Solicitar Agendamento via WhatsApp
              </button>
              <p className="text-center text-[10px] text-neutral-text-muted mt-4 px-4 leading-tight">
                Ao clicar, você será redirecionado para o chat direto com o profissional.
              </p>
            </div>
          </div>
        </div>
      </main>
      <Footer />
    </>
  );
}
