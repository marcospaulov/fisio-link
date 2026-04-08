import { currentUser } from "@clerk/nextjs/server";
import Image from "next/image";
import Link from "next/link";
import { redirect } from "next/navigation";

export default async function Dashboard() {
  const user = await currentUser();
  
  if (!user) {
    redirect("/sign-in");
  }

  const role = user.publicMetadata?.role as string;
  const firstName = user.firstName || "Usuário";
  const fullName = user.firstName && user.lastName 
    ? `${user.firstName} ${user.lastName}` 
    : user.username || firstName;

  // Se for PACIENTE, renderiza o Dashboard de Paciente
  if (role === "PACIENTE") {
    return (
      <div className="flex bg-neutral-surface min-h-screen text-neutral-text-strong font-sans antialiased">
        {/* SideNavBar - Versão Paciente */}
        <aside className="fixed left-0 top-0 h-full flex flex-col p-4 z-40 bg-neutral-canvas w-64 border-r border-neutral-border text-sm tracking-wide">
          <div className="mb-8 px-4">
            <Link href="/">
              <h1 className="text-lg font-black text-brand-primary">FisioLink</h1>
            </Link>
            <p className="text-xs text-neutral-text-muted uppercase tracking-widest mt-1">Portal do Paciente</p>
          </div>
          
          <nav className="flex-1 space-y-1">
            <Link href="/dashboard" className="flex items-center gap-3 text-brand-primary bg-brand-primary/10 px-4 py-3 rounded-lg transition-colors font-semibold">
              <span className="material-symbols-outlined whitespace-nowrap">home</span>
              <span>Início</span>
            </Link>
            <Link href="/busca" className="flex items-center gap-3 text-neutral-text-muted px-4 py-3 hover:bg-neutral-surface rounded-lg transition-colors">
              <span className="material-symbols-outlined whitespace-nowrap">search</span>
              <span>Buscar Fisioterapeuta</span>
            </Link>
            <Link href="#" className="flex items-center gap-3 text-neutral-text-muted px-4 py-3 hover:bg-neutral-surface rounded-lg transition-colors">
              <span className="material-symbols-outlined whitespace-nowrap">event_note</span>
              <span>Meus Agendamentos</span>
            </Link>
            <Link href="#" className="flex items-center gap-3 text-neutral-text-muted px-4 py-3 hover:bg-neutral-surface rounded-lg transition-colors">
              <span className="material-symbols-outlined whitespace-nowrap">history</span>
              <span>Histórico Clínico</span>
            </Link>
          </nav>
          
          <div className="mt-auto space-y-1 border-t border-neutral-border pt-4">
            <Link href="#" className="flex items-center gap-3 text-neutral-text-muted px-4 py-3 hover:bg-neutral-surface rounded-lg transition-colors">
              <span className="material-symbols-outlined">settings</span>
              <span>Minha Conta</span>
            </Link>
            <Link href="/" className="flex items-center gap-3 text-status-error px-4 py-3 hover:bg-status-error/10 rounded-lg transition-colors">
              <span className="material-symbols-outlined">logout</span>
              <span>Sair</span>
            </Link>
          </div>
        </aside>

        <main className="ml-64 p-8 w-full">
          <header className="flex justify-between items-end mb-10">
            <div>
              <h2 className="text-3xl font-extrabold tracking-tight text-neutral-text-strong">Bem-vindo, {firstName}</h2>
              <p className="text-neutral-text-muted font-medium mt-1">Como podemos ajudar no seu bem-estar hoje?</p>
            </div>
            <div className="flex items-center gap-4">
              <div className="text-right mr-2 hidden md:block">
                <p className="text-sm font-bold text-neutral-text-strong">{fullName}</p>
                <p className="text-xs text-neutral-text-muted">Paciente</p>
              </div>
              <div className="relative w-12 h-12">
                <Image 
                  src={user.imageUrl || "https://images.unsplash.com/photo-1511367461989-f85a21fda167?q=80&w=2662&auto=format&fit=crop"}
                  alt="Avatar"
                  fill
                  className="rounded-full object-cover ring-2 ring-brand-primary"
                />
              </div>
            </div>
          </header>

          <div className="grid grid-cols-1 md:grid-cols-12 gap-8">
            {/* Main Action Section */}
            <section className="col-span-12 lg:col-span-8 space-y-8">
              {/* Primary Call to Action */}
              <div className="bg-gradient-to-r from-brand-primary to-brand-accent rounded-[2rem] p-10 text-neutral-canvas shadow-premium flex flex-col md:flex-row items-center gap-8 relative overflow-hidden">
                <div className="relative z-10 flex-1">
                  <h3 className="text-3xl font-black mb-4 leading-tight">Agende seu atendimento domiciliar agora</h3>
                  <p className="text-lg opacity-90 mb-8 max-w-md font-medium">Fisioterapeutas qualificados prontos para atender você no conforto da sua casa.</p>
                  <Link href="/busca" className="inline-flex items-center gap-3 bg-neutral-canvas text-brand-primary px-8 py-4 rounded-2xl font-black uppercase tracking-wider hover:shadow-hover hover:scale-105 transition-all text-sm">
                    <span className="material-symbols-outlined">search</span>
                    Buscar Profissionais
                  </Link>
                </div>
                <div className="relative z-10 hidden md:block">
                  <span className="material-symbols-outlined text-[180px] opacity-20">medical_services</span>
                </div>
                {/* Decorative Elements */}
                <div className="absolute top-0 right-0 w-64 h-64 bg-white/10 rounded-full blur-3xl -mr-32 -mt-32"></div>
                <div className="absolute bottom-0 left-0 w-48 h-48 bg-black/5 rounded-full blur-2xl -ml-24 -mb-24"></div>
              </div>

              {/* Status Section */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
                <div className="bg-neutral-canvas rounded-2xl p-6 border border-neutral-border shadow-sm">
                  <h4 className="font-bold text-neutral-text-strong mb-4 flex items-center gap-2">
                    <span className="material-symbols-outlined text-brand-primary">pending_actions</span>
                    Solicitações Ativas
                  </h4>
                  <div className="flex items-center justify-center h-32 border-2 border-dashed border-neutral-border rounded-xl">
                    <p className="text-neutral-text-muted text-sm font-medium italic">Nenhuma solicitação em andamento</p>
                  </div>
                </div>
                <div className="bg-neutral-canvas rounded-2xl p-6 border border-neutral-border shadow-sm">
                  <h4 className="font-bold text-neutral-text-strong mb-4 flex items-center gap-2">
                    <span className="material-symbols-outlined text-brand-primary">event_available</span>
                    Próxima Consulta
                  </h4>
                  <div className="flex items-center justify-center h-32 border-2 border-dashed border-neutral-border rounded-xl">
                    <p className="text-neutral-text-muted text-sm font-medium italic">Nenhuma consulta agendada</p>
                  </div>
                </div>
              </div>
            </section>

            {/* Sidebar Section */}
            <section className="col-span-12 lg:col-span-4 space-y-8">
              {/* User Health Info - Quick View */}
              <div className="bg-neutral-canvas rounded-[2rem] p-8 border border-neutral-border shadow-soft">
                <h3 className="text-xl font-bold text-neutral-text-strong mb-6 flex items-center gap-2">
                  <span className="material-symbols-outlined text-brand-primary" style={{ fontVariationSettings: "'FILL' 1" }}>medical_information</span>
                  Meu Perfil de Saúde
                </h3>
                <div className="space-y-6">
                  <div>
                    <p className="text-xs font-bold text-neutral-text-muted uppercase tracking-widest mb-1">CPF</p>
                    <p className="text-neutral-text-strong font-bold">{user.unsafeMetadata?.cpf ? String(user.unsafeMetadata.cpf).replace(/(\d{3})(\d{3})(\d{3})(\d{2})/, "$1.$2.$3-$4") : "Não informado"}</p>
                  </div>
                  <div>
                    <p className="text-xs font-bold text-neutral-text-muted uppercase tracking-widest mb-1">Convênio</p>
                    <p className="text-neutral-text-strong font-bold capitalize">{String(user.unsafeMetadata?.convenio || "Particular")}</p>
                  </div>
                  <div>
                    <p className="text-xs font-bold text-neutral-text-muted uppercase tracking-widest mb-1">Cuidados Especiais</p>
                    <p className="text-sm text-neutral-text-strong font-medium leading-relaxed italic">
                      {user.unsafeMetadata?.cuidados ? `"${user.unsafeMetadata.cuidados}"` : "Nenhuma observação registrada."}
                    </p>
                  </div>
                  <button className="w-full py-3 text-sm font-bold text-brand-primary hover:bg-brand-primary/10 rounded-xl transition-all border border-brand-primary/20">
                    Editar Dados
                  </button>
                </div>
              </div>

              {/* Tips Section */}
              <div className="bg-brand-primary/5 rounded-[2rem] p-8 border border-brand-primary/10">
                <h4 className="font-bold text-brand-primary mb-4 flex items-center gap-2 italic">
                  <span className="material-symbols-outlined">lightbulb</span>
                  Dica de Saúde
                </h4>
                <p className="text-neutral-text-strong text-sm font-medium leading-relaxed">
                  &quot;Manter a postura ereta ao usar o celular reduz significativamente a carga sobre a coluna cervical.&quot;
                </p>
              </div>
            </section>
          </div>
        </main>
      </div>
    );
  }

  // Renderiza o Dashboard de FISIOTERAPEUTA (Código Original Preservado)
  const physioFirstName = firstName !== "Usuário" ? firstName : "Doutor";
  const physioRole = role === "FISIOTERAPEUTA" ? "Fisioterapeuta" : "Profissional";

  return (
    <div className="flex bg-neutral-surface min-h-screen text-neutral-text-strong font-sans antialiased">
      {/* SideNavBar */}
      <aside className="fixed left-0 top-0 h-full flex flex-col p-4 z-40 bg-neutral-canvas w-64 border-r border-neutral-border text-sm tracking-wide">
        <div className="mb-8 px-4">
          <Link href="/">
            <h1 className="text-lg font-black text-brand-primary">FisioLink Pro</h1>
          </Link>
          <p className="text-xs text-neutral-text-muted uppercase tracking-widest mt-1">Painel de Gestão</p>
        </div>
        
        <nav className="flex-1 space-y-1">
          <Link href="/busca" className="flex items-center gap-3 text-neutral-text-muted px-4 py-3 hover:bg-neutral-surface rounded-lg transition-colors">
            <span className="material-symbols-outlined whitespace-nowrap">search</span>
            <span>Explorar</span>
          </Link>
          <Link href="/dashboard" className="flex items-center gap-3 text-brand-primary bg-brand-primary/10 px-4 py-3 rounded-lg transition-colors font-semibold">
            <span className="material-symbols-outlined whitespace-nowrap">calendar_month</span>
            <span>Agenda</span>
          </Link>
          <Link href="#" className="flex items-center gap-3 text-neutral-text-muted px-4 py-3 hover:bg-neutral-surface rounded-lg transition-colors">
            <span className="material-symbols-outlined whitespace-nowrap">group</span>
            <span>Pacientes</span>
          </Link>
          <Link href="#" className="flex items-center gap-3 text-neutral-text-muted px-4 py-3 hover:bg-neutral-surface rounded-lg transition-colors">
            <span className="material-symbols-outlined whitespace-nowrap">payments</span>
            <span>Financeiro</span>
          </Link>
        </nav>
        
        <div className="mt-auto space-y-1 border-t border-neutral-border pt-4">
          <button className="w-full mb-4 bg-brand-primary hover:bg-brand-primary-hover text-neutral-text-strong font-bold py-3 px-4 rounded-xl flex items-center justify-center gap-2 transition-all active:scale-95 shadow-soft">
            <span className="material-symbols-outlined">add</span>
            <span>Novo Agendamento</span>
          </button>
          
          <Link href="#" className="flex items-center gap-3 text-neutral-text-muted px-4 py-3 hover:bg-neutral-surface rounded-lg transition-colors">
            <span className="material-symbols-outlined">settings</span>
            <span>Configurações</span>
          </Link>
          <Link href="/" className="flex items-center gap-3 text-status-error px-4 py-3 hover:bg-status-error/10 rounded-lg transition-colors">
            <span className="material-symbols-outlined">logout</span>
            <span>Sair</span>
          </Link>
        </div>
      </aside>

      {/* Main Content Canvas */}
      <main className="ml-64 p-8 w-full">
        {/* Top Header Info */}
        <header className="flex justify-between items-end mb-10">
          <div>
            <h2 className="text-3xl font-extrabold tracking-tight text-neutral-text-strong">Dashboard</h2>
            <p className="text-neutral-text-muted font-medium mt-1">Bom dia, {physioFirstName}. Você tem 6 atendimentos hoje.</p>
          </div>
          <div className="flex items-center gap-4">
            <div className="text-right mr-2 hidden md:block">
              <p className="text-sm font-bold text-neutral-text-strong">{fullName}</p>
              <p className="text-xs text-neutral-text-muted">{physioRole}</p>
            </div>
            <div className="relative w-12 h-12">
              <Image 
                src={user.imageUrl || "https://images.unsplash.com/photo-1612349317150-e413f6a5b16d?q=80&w=2670&auto=format&fit=crop"}
                alt="Avatar"
                fill
                className="rounded-full object-cover ring-2 ring-brand-primary"
              />
            </div>
          </div>
        </header>

        {/* Bento Grid Layout */}
        <div className="grid grid-cols-1 md:grid-cols-12 gap-6">
          
          {/* Timeline Section (Center Left) */}
          <section className="col-span-12 lg:col-span-8 space-y-6">
            <div className="bg-neutral-canvas rounded-xl p-6 shadow-sm border border-neutral-border">
              <div className="flex items-center justify-between mb-8">
                <h3 className="text-lg font-bold flex items-center gap-2 text-neutral-text-strong">
                  <span className="material-symbols-outlined text-brand-primary">history</span>
                  Timeline de Hoje
                </h3>
                <span className="text-xs font-bold bg-brand-primary/10 text-brand-primary px-3 py-1 rounded-full uppercase tracking-wider">
                  24 Outubro, 2026
                </span>
              </div>
              
              <div className="relative space-y-8 before:absolute before:left-[19px] before:top-2 before:bottom-2 before:w-0.5 before:bg-neutral-border">
                {/* Timeline Item 1 (Ongoing/Next) */}
                <div className="relative pl-12">
                  <div className="absolute left-0 top-1 w-10 h-10 rounded-full bg-brand-primary flex items-center justify-center text-neutral-canvas ring-4 ring-neutral-canvas z-10">
                    <span className="material-symbols-outlined text-sm" style={{ fontVariationSettings: "'FILL' 1" }}>medical_services</span>
                  </div>
                  <div className="flex flex-col xl:flex-row xl:items-center justify-between gap-4 p-4 rounded-xl border-2 border-brand-primary/50 bg-brand-primary/10">
                    <div>
                      <span className="text-xs font-bold text-brand-primary uppercase">09:00 - 10:00 (Agora)</span>
                      <h4 className="font-bold text-lg text-neutral-text-strong">Mariana Oliveira</h4>
                      <p className="text-sm text-neutral-text-muted flex items-center gap-1 mt-1">
                        <span className="material-symbols-outlined text-xs">location_on</span>
                        Rua das Flores, 123 - Centro
                      </p>
                    </div>
                    <div className="flex gap-2">
                      <button className="flex items-center justify-center gap-2 bg-brand-primary hover:bg-brand-primary-hover text-neutral-text-strong px-4 py-2 rounded-lg text-sm font-bold transition-all w-full xl:w-auto">
                        <span className="material-symbols-outlined text-sm">near_me</span>
                        Abrir Rota
                      </button>
                      <button className="flex items-center justify-center gap-2 bg-status-success hover:bg-[#20bd5c] text-white px-4 py-2 rounded-lg text-sm font-bold transition-all w-full xl:w-auto">
                        <span className="material-symbols-outlined text-sm">chat</span>
                        WhatsApp
                      </button>
                    </div>
                  </div>
                </div>

                {/* Timeline Item 2 */}
                <div className="relative pl-12 opacity-80 hover:opacity-100 transition-opacity">
                  <div className="absolute left-0 top-1 w-10 h-10 rounded-full bg-neutral-surface flex items-center justify-center text-neutral-text-muted ring-4 ring-neutral-canvas z-10">
                    <span className="material-symbols-outlined text-sm">schedule</span>
                  </div>
                  <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 p-4 rounded-xl border border-neutral-border bg-neutral-surface hover:bg-neutral-surface-hover transition-colors">
                    <div>
                      <span className="text-xs font-bold text-neutral-text-muted uppercase">11:30 - 12:30</span>
                      <h4 className="font-bold text-lg text-neutral-text-strong">Carlos Eduardo</h4>
                      <p className="text-sm text-neutral-text-muted mt-1">Pós-operatório de joelho (Sessão 4/10)</p>
                    </div>
                    <button className="p-2 text-neutral-text-muted hover:text-brand-primary transition-colors self-end md:self-auto">
                      <span className="material-symbols-outlined">more_vert</span>
                    </button>
                  </div>
                </div>

                {/* Timeline Item 3 */}
                <div className="relative pl-12 opacity-80 hover:opacity-100 transition-opacity">
                  <div className="absolute left-0 top-1 w-10 h-10 rounded-full bg-neutral-surface flex items-center justify-center text-neutral-text-muted ring-4 ring-neutral-canvas z-10">
                    <span className="material-symbols-outlined text-sm">schedule</span>
                  </div>
                  <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 p-4 rounded-xl border border-neutral-border bg-neutral-surface hover:bg-neutral-surface-hover transition-colors">
                    <div>
                      <span className="text-xs font-bold text-neutral-text-muted uppercase">14:00 - 15:00</span>
                      <h4 className="font-bold text-lg text-neutral-text-strong">Beatriz Santos</h4>
                      <p className="text-sm text-neutral-text-muted mt-1">Fisioterapia Respiratória</p>
                    </div>
                    <button className="p-2 text-neutral-text-muted hover:text-brand-primary transition-colors self-end md:self-auto">
                      <span className="material-symbols-outlined">more_vert</span>
                    </button>
                  </div>
                </div>
              </div>
            </div>

            {/* Map Integration Visual */}
            <div className="h-64 rounded-xl overflow-hidden relative shadow-md group">
              <Image 
                src="https://images.unsplash.com/photo-1526778548025-fa2f459cd5c1?q=80&w=2666&auto=format&fit=crop"
                alt="Mapa da rota"
                fill
                className="object-cover transition-transform duration-700 group-hover:scale-105"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-neutral-text-strong/80 to-transparent flex items-end p-6">
                <div className="text-neutral-canvas">
                  <p className="text-xs font-bold uppercase tracking-widest opacity-80">Próximo Destino</p>
                  <h4 className="text-xl font-bold">Av. Paulista, 1500</h4>
                  <p className="text-sm opacity-90 mt-1">12 min de distância (4.2 km)</p>
                </div>
              </div>
            </div>
          </section>

          {/* Pending Requests Section (Right) */}
          <section className="col-span-12 lg:col-span-4 space-y-6">
            <div className="bg-neutral-canvas rounded-xl p-6 shadow-sm border border-neutral-border h-full flex flex-col">
              <div className="flex items-center justify-between mb-6">
                <h3 className="text-lg font-bold flex items-center gap-2 text-neutral-text-strong">
                  <span className="material-symbols-outlined text-status-warning" style={{ fontVariationSettings: "'FILL' 1" }}>notifications_active</span>
                  Solicitações Pendentes
                </h3>
                <span className="h-6 w-6 bg-status-warning/20 text-status-warning flex items-center justify-center rounded-full text-xs font-bold">3</span>
              </div>
              
              <div className="space-y-4 flex-1">
                {/* Request Card 1 */}
                <div className="p-4 rounded-xl bg-neutral-surface border border-neutral-border">
                  <div className="flex items-start gap-3 mb-4">
                    <div className="relative w-10 h-10 rounded-full overflow-hidden shrink-0">
                      <Image 
                        src="https://images.unsplash.com/photo-1494790108377-be9c29b29330?q=80&w=2574&auto=format&fit=crop"
                        alt="Solicitante"
                        fill
                        className="object-cover"
                      />
                    </div>
                    <div>
                      <h5 className="font-bold text-sm text-neutral-text-strong">Luciana Ferrão</h5>
                      <p className="text-xs text-neutral-text-muted mt-0.5">Avaliação de Coluna</p>
                      <div className="mt-1.5 flex items-center gap-1 text-[10px] font-bold text-neutral-text-muted">
                        <span className="material-symbols-outlined text-[12px]">distance</span>
                        2.5 km de distância
                      </div>
                    </div>
                  </div>
                  <div className="grid grid-cols-2 gap-2">
                    <button className="py-2 bg-neutral-border hover:bg-status-error/10 hover:text-status-error text-neutral-text-strong rounded-lg text-xs font-bold transition-all">
                      Recusar
                    </button>
                    <button className="py-2 bg-brand-primary hover:bg-brand-primary-hover text-neutral-text-strong rounded-lg text-xs font-bold transition-all shadow-sm">
                      Aceitar
                    </button>
                  </div>
                </div>

                {/* Request Card 2 */}
                <div className="p-4 rounded-xl bg-neutral-surface border border-neutral-border">
                  <div className="flex items-start gap-3 mb-4">
                    <div className="w-10 h-10 rounded-full bg-neutral-border flex items-center justify-center text-neutral-text-muted font-bold text-sm shrink-0">
                      JS
                    </div>
                    <div>
                      <h5 className="font-bold text-sm text-neutral-text-strong">João Soares</h5>
                      <p className="text-xs text-neutral-text-muted mt-0.5">Reabilitação Motora</p>
                      <div className="mt-1.5 flex items-center gap-1 text-[10px] font-bold text-neutral-text-muted">
                        <span className="material-symbols-outlined text-[12px]">distance</span>
                        5.8 km de distância
                      </div>
                    </div>
                  </div>
                  <div className="grid grid-cols-2 gap-2">
                    <button className="py-2 bg-neutral-border hover:bg-status-error/10 hover:text-status-error text-neutral-text-strong rounded-lg text-xs font-bold transition-all">
                      Recusar
                    </button>
                    <button className="py-2 bg-brand-primary hover:bg-brand-primary-hover text-neutral-text-strong rounded-lg text-xs font-bold transition-all shadow-sm">
                      Aceitar
                    </button>
                  </div>
                </div>
              </div>
              
              <button className="mt-6 w-full py-3 text-sm font-bold text-brand-primary hover:bg-brand-primary/10 rounded-lg transition-colors border border-dashed border-brand-primary/30">
                Ver histórico de solicitações
              </button>
            </div>
          </section>

          {/* Bottom Stats Section */}
          <section className="col-span-12 grid grid-cols-1 md:grid-cols-3 gap-6">
            <div className="bg-neutral-canvas p-6 rounded-xl border border-neutral-border flex items-center gap-4 shadow-sm hover:shadow-hover transition-shadow">
              <div className="w-12 h-12 rounded-lg bg-status-success/20 flex items-center justify-center text-status-success shrink-0">
                <span className="material-symbols-outlined">trending_up</span>
              </div>
              <div>
                <p className="text-xs text-neutral-text-muted font-bold uppercase mb-1">Renda Mensal</p>
                <h4 className="text-xl font-extrabold text-neutral-text-strong">R$ 12.450,00</h4>
              </div>
            </div>
            
            <div className="bg-neutral-canvas p-6 rounded-xl border border-neutral-border flex items-center gap-4 shadow-sm hover:shadow-hover transition-shadow">
              <div className="w-12 h-12 rounded-lg bg-brand-primary/20 flex items-center justify-center text-brand-primary shrink-0">
                <span className="material-symbols-outlined">person_add</span>
              </div>
              <div>
                <p className="text-xs text-neutral-text-muted font-bold uppercase mb-1">Novos Pacientes</p>
                <h4 className="text-xl font-extrabold text-neutral-text-strong">+14 este mês</h4>
              </div>
            </div>
            
            <div className="bg-neutral-canvas p-6 rounded-xl border border-neutral-border flex items-center gap-4 shadow-sm hover:shadow-hover transition-shadow">
              <div className="w-12 h-12 rounded-lg bg-brand-accent/20 flex items-center justify-center text-brand-accent shrink-0">
                <span className="material-symbols-outlined" style={{ fontVariationSettings: "'FILL' 1" }}>star</span>
              </div>
              <div>
                <p className="text-xs text-neutral-text-muted font-bold uppercase mb-1">Avaliação Média</p>
                <h4 className="text-xl font-extrabold text-neutral-text-strong">4.9/5.0</h4>
              </div>
            </div>
          </section>
          
        </div>
      </main>
    </div>
  );
}
