import Header from "@/components/layout/Header";
import Footer from "@/components/layout/Footer";
import Image from "next/image";
import Link from "next/link";

export default function Home() {
  return (
    <>
      <Header />
      <main className="flex-1">
        {/* Hero Section */}
        <section className="relative min-h-[500px] flex items-center justify-center overflow-hidden bg-neutral-surface">
          <div className="absolute inset-0 z-0 opacity-20">
            <Image
              src="https://lh3.googleusercontent.com/aida-public/AB6AXuBH1PNg-92kxjCVVnMqPf_6eJWHshX6aUVvicQg3kHm4-RwepxJv7KzSbePhcE3BEXKIqdE1VsswauRy2B2fra0t6iEy1b-oj1eeCtiPufj9zCDVgTspBJRHA9Jft8F9EBwtVoAQNtXcsE0Hqnu_FtKT-M0_ajUkFHkxICa1xo2_PZou7zHPxMy_Fkjcw88fzXj7gBimn-shI_q546L9dYjyPEvyikgITaiPi4SyZfDcRIK1KsNc5nqudalA-PrHtL4ESqKzj3iLFT4"
              alt="Consultório"
              fill
              className="object-cover"
            />
          </div>
          <div className="absolute inset-0 bg-gradient-to-b from-brand-primary/20 to-neutral-canvas z-0"></div>
          
          <div className="container mx-auto px-6 relative z-10 text-center">
            <h1 className="text-4xl md:text-6xl font-black text-neutral-text-strong mb-6 tracking-tight leading-tight font-sans">
              Recupere sua saúde com os <br/> melhores especialistas.
            </h1>
            <p className="text-lg text-neutral-text-muted mb-10 max-w-2xl mx-auto font-medium">
              Conectamos você aos fisioterapeutas mais qualificados da sua região para um atendimento personalizado e eficiente.
            </p>
            
            {/* Search Bar */}
            <div className="max-w-4xl mx-auto bg-brand-glass backdrop-blur-md p-2 rounded-2xl shadow-premium flex flex-col md:flex-row gap-2 border border-brand-primary/20">
              <div className="flex-1 flex items-center px-4 py-3 bg-neutral-canvas/80 rounded-xl border border-neutral-border">
                <span className="material-symbols-outlined text-brand-primary mr-3">location_on</span>
                <input 
                  type="text" 
                  placeholder="CEP ou Endereço para atendimento" 
                  className="w-full border-none focus:ring-0 text-neutral-text-strong placeholder:text-neutral-text-muted bg-transparent outline-none"
                />
              </div>
              <Link href="/busca" className="bg-brand-primary hover:bg-brand-primary-hover text-neutral-text-strong font-bold px-8 py-4 rounded-xl transition-all flex items-center justify-center gap-2 shadow-hover">
                <span className="material-symbols-outlined">search</span>
                Buscar Fisioterapeuta
              </Link>
            </div>
          </div>
        </section>

        {/* Specialties Grid */}
        <section className="py-24 bg-neutral-canvas">
          <div className="container mx-auto px-6">
            <div className="flex flex-col md:flex-row justify-between items-end mb-12 gap-4">
              <div>
                <span className="text-brand-primary font-bold tracking-widest text-xs uppercase">Especialidades</span>
                <h2 className="text-3xl font-extrabold text-neutral-text-strong mt-2">Encontre o tratamento ideal</h2>
              </div>
              <Link href="/busca" className="text-brand-primary font-semibold flex items-center gap-1 hover:gap-2 transition-all">
                Ver todas as especialidades <span className="material-symbols-outlined">arrow_forward</span>
              </Link>
            </div>
            
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
              {[
                { icon: "home_health", title: "Traumato-Ortopedia", desc: "Reabilitação de lesões ósseas, musculares e articulares com foco em mobilidade." },
                { icon: "directions_run", title: "Fisioterapia Esportiva", desc: "Performance e prevenção para atletas de todos os níveis, do amador ao profissional." },
                { icon: "accessibility_new", title: "RPG", desc: "Reeducação Postural Global para correção de desvios e alívio de dores crônicas." },
                { icon: "elderly", title: "Geriatria", desc: "Cuidado especializado para a melhor idade, promovendo autonomia e qualidade de vida." }
              ].map((spec, i) => (
                <div key={i} className="group p-8 rounded-3xl bg-neutral-surface hover:bg-brand-primary/10 border border-transparent hover:border-brand-primary/40 transition-all cursor-pointer shadow-soft hover:shadow-hover">
                  <div className="w-14 h-14 bg-neutral-canvas rounded-2xl flex items-center justify-center text-brand-primary shadow-sm group-hover:scale-110 transition-transform mb-6 border border-neutral-border">
                    <span className="material-symbols-outlined text-3xl">{spec.icon}</span>
                  </div>
                  <h3 className="text-xl font-bold text-neutral-text-strong mb-3 leading-tight">{spec.title}</h3>
                  <p className="text-neutral-text-muted text-sm leading-relaxed">{spec.desc}</p>
                </div>
              ))}
            </div>
          </div>
        </section>

        {/* CTA Section */}
        <section className="py-24 bg-neutral-text-strong text-neutral-canvas overflow-hidden relative">
          <div className="absolute right-0 top-0 w-1/3 h-full opacity-10 pointer-events-none text-brand-primary">
            <span className="material-symbols-outlined text-[300px] rotate-12">groups</span>
          </div>
          <div className="container mx-auto px-6 text-center relative z-10">
            <h2 className="text-4xl font-black mb-6 tracking-tight">Pronto para transformar sua saúde?</h2>
            <p className="text-neutral-text-muted mb-10 max-w-2xl mx-auto text-lg font-medium">Seja você um paciente em busca de cuidado ou um profissional querendo crescer, a FisioLink é o seu lugar.</p>
            
            <div className="flex flex-col sm:flex-row items-center justify-center gap-6">
              <Link href="/cadastro" className="group sticky inline-flex items-center gap-3 bg-brand-primary text-neutral-text-strong font-black px-10 py-5 rounded-2xl hover:bg-brand-primary-hover transition-all shadow-premium hover:shadow-hover hover:-translate-y-1">
                Começar agora
                <span className="material-symbols-outlined group-hover:translate-x-1 transition-transform">arrow_forward</span>
              </Link>
            </div>
            
            <p className="mt-8 text-sm text-neutral-text-muted font-bold uppercase tracking-widest">
              Cadastro gratuito para ambos os perfis
            </p>
          </div>
        </section>
      </main>
      <Footer />
    </>
  );
}
