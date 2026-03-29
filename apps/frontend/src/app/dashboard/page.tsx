"use client";

import { ProtectedRoute } from "@/components/auth/ProtectedRoute";
import { useAuth } from "@/app/auth-provider";

export default function Dashboard() {
  const { user, logout } = useAuth();

  return (
    <ProtectedRoute requiredRole="fisioterapeuta">
      <div className="bg-gray-50 font-sans text-slate-800 min-h-screen flex flex-col md:flex-row">
        {/* Desktop Sidebar Navigation */}
        <nav className="hidden md:flex flex-col w-64 bg-white border-r border-gray-200 h-screen sticky top-0 p-6">
          <div className="flex items-center gap-3 mb-10">
            <img
              alt={user?.nome || "Fisioterapeuta"}
              className="w-12 h-12 rounded-full object-cover border-2 border-cyan-400"
              src="https://lh3.googleusercontent.com/aida-public/AB6AXuC_e9S91XwOMux1XK-CS0Hkf8wwnjKfHGGAlbDpmyH8bwpFkQ1O3_j86uWQOlEiL-Ijos9_fpWaK2YSZ7HlqVTMmIvGDZupBsptLsY5aubPbH3P8LQcphkQIdCML49GPrt7QcgfCcdZnX-cpl1myguk1EdISI7GpYFylU4oMv-5yf-EFaCFLx-TsGmyMsbX-vEav99wYT_-_FCIiPMuNhBGl1K0KCIJGMtuNHjl0kJt0MmjtoPB4DqBQUlRmzkD9mMPHtg19mSiQ0U"
            />
            <div>
              <p className="text-xs text-gray-400">Bem-vindo,</p>
              <p className="font-bold text-slate-800">{user?.nome || "Dr. Ricardo Silva"}</p>
            </div>
          </div>
          <div className="space-y-6 grow">
            <a className="flex items-center gap-4 text-gray-400 hover:text-cyan-500 transition-colors" href="#">
              <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24" xmlns="http://www.w3.org/2000/svg">
                <path d="M8 7V3m8 4V3m-9 8h10M5 21h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v12a2 2 0 002 2z" strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" />
              </svg>
              <span className="font-semibold">Agenda</span>
            </a>
            <a className="flex items-center gap-4 text-cyan-500" href="#">
              <div className="relative">
                <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24" xmlns="http://www.w3.org/2000/svg">
                  <path d="M15 17h5l-1.405-1.405A2.032 2.032 0 0118 14.158V11a6.002 6.002 0 00-4-5.659V5a2 2 0 10-4 0v.341C7.67 6.165 6 8.388 6 11v3.159c0 .538-.214 1.055-.595 1.436L4 17h5m6 0v1a3 3 0 11-6 0v-1m6 0H9" strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" />
                </svg>
                <span className="absolute -top-1 -right-1 bg-red-500 text-white text-[10px] w-4 h-4 flex items-center justify-center rounded-full border-2 border-white">3</span>
              </div>
              <span className="font-bold">Solicitações</span>
            </a>
            <a className="flex items-center gap-4 text-gray-400 hover:text-cyan-500 transition-colors" href="/perfil">
              <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24" xmlns="http://www.w3.org/2000/svg">
                <path d="M16 7a4 4 0 11-8 0 4 4 0 018 0zM12 14a7 7 0 00-7 7h14a7 7 0 00-7-7z" strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" />
              </svg>
              <span className="font-semibold">Perfil</span>
            </a>
          </div>
          <div className="pt-6 border-t border-gray-100">
            <button className="flex items-center gap-4 text-red-400 font-semibold" onClick={logout}>
              <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24" xmlns="http://www.w3.org/2000/svg">
                <path d="M17 16l4-4m0 0l-4-4m4 4H7m6 4v1a3 3 0 01-3 3H6a3 3 0 01-3-3V7a3 3 0 013-3h4a3 3 0 013 3v1" strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" />
              </svg>
              Sair
            </button>
          </div>
        </nav>

        {/* Main Content Area */}
        <main className="grow flex flex-col md:overflow-y-auto max-w-4xl mx-auto w-full">
          {/* Header Section (Mobile) */}
          <header className="bg-white p-6 pb-0 flex flex-col gap-6 md:hidden">
            <div className="flex justify-between items-center">
              <div className="flex items-center gap-3">
                <img
                  alt="User Avatar"
                  className="w-12 h-12 rounded-full object-cover"
                  src="https://lh3.googleusercontent.com/aida-public/AB6AXuCfSYYVRJX81nUoNnWLAesUd2zBzyMbl4w3N_rzUZGvuj1w0P1NZaRvZ3AwvDEEhw-WiE-ePOxpwmAGqLon_1Yf2KfXVpuuUQGyP98oc0ee2iSG3jsSuSVfyQchAjxlVyLtVvDRcDpnnHYYpnWDa0nM2I2Z7Vs-lW_14nF0Wr52ikwxUbTNIVlAHij_bDEJ8YIQXvKVhuG362hkWYpIDbwtDtyp8tiFwceaS-misGfbyf7FhKh0aXca5pVFIU7InPiGpilmiRKRLGU"
                />
                <div>
                  <p className="text-sm text-gray-500">Bem-vindo,</p>
                  <p className="font-bold text-xl">{user?.nome || "Dr. Ricardo Silva"}</p>
                </div>
              </div>
              <div className="relative">
                <svg className="w-7 h-7 text-slate-500" fill="none" stroke="currentColor" viewBox="0 0 24 24" xmlns="http://www.w3.org/2000/svg">
                  <path d="M15 17h5l-1.405-1.405A2.032 2.032 0 0118 14.158V11a6.002 6.002 0 00-4-5.659V5a2 2 0 10-4 0v.341C7.67 6.165 6 8.388 6 11v3.159c0 .538-.214 1.055-.595 1.436L4 17h5m6 0v1a3 3 0 11-6 0v-1m6 0H9" strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" />
                </svg>
                <span className="absolute top-0 right-0 w-3 h-3 bg-red-500 border-2 border-white rounded-full"></span>
              </div>
            </div>
          </header>

          {/* Tab Navigation */}
          <nav className="bg-white px-6 mt-4 md:mt-8 flex justify-between border-b border-gray-100">
            <button className="active-tab px-2 py-4 text-sm md:text-base">Solicitações (3)</button>
            <button className="tab-inactive px-2 py-4 text-sm md:text-base">Agenda Diária</button>
            <button className="tab-inactive px-2 py-4 text-sm md:text-base">Histórico</button>
          </nav>

          {/* Pending Requests Section */}
          <section className="p-6">
            <h2 className="text-2xl font-bold text-slate-800 mb-6">Solicitações Pendentes</h2>
            <div className="space-y-6">
              {/* Patient Card 1 */}
              <article className="bg-white rounded-3xl p-6 shadow-sm border border-gray-100">
                <div className="flex items-center gap-4 mb-4">
                  <img
                    alt="Maria Oliveira"
                    className="w-16 h-16 rounded-2xl object-cover"
                    src="https://lh3.googleusercontent.com/aida-public/AB6AXuCOmgCq8I5Qob-4BoUaVhqC0daCvtEb6Ue6PO2csy5SFWPOrDS0j0Ak2-moQK4wavh5KDJsHxRS4XNtJR_16DdEc03-hK9byc2km9M0K6KrEbyvcbRTCxwZs1f3VvpllSZvZzasLkQsHnV9qAGVEuBY31--RVo854R-WTK7KvCFLCs6mcZWGhoorbbIU9iDmpMT5YWHjNzWDrwB89bfSskyt7ZzfwamnXKk1bnftfq_-NgT_BNyEF7NGainkze1eXnk3UMQEPAqYvY"
                  />
                  <div>
                    <h3 className="font-bold text-xl text-slate-800">Maria Oliveira</h3>
                    <div className="flex items-center gap-1 text-slate-400 text-sm font-medium">
                      <svg className="h-4 w-4" fill="none" stroke="currentColor" viewBox="0 0 24 24" xmlns="http://www.w3.org/2000/svg">
                        <path d="M17.657 16.657L13.414 20.9a1.998 1.998 0 01-2.827 0l-4.244-4.243a8 8 0 1111.314 0z" strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" />
                        <path d="M15 11a3 3 0 11-6 0 3 3 0 016 0z" strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" />
                      </svg>
                      <span>2.5 km • Hoje, 14:30</span>
                    </div>
                  </div>
                </div>
                <div className="bg-soft-cyan rounded-2xl p-4 mb-6">
                  <p className="text-[10px] font-bold text-slate-500 uppercase tracking-widest mb-1">Motivo</p>
                  <p className="text-slate-700 font-semibold">Reabilitação Pós-operatória (Joelho)</p>
                </div>
                <div className="grid grid-cols-2 gap-4">
                  <button className="py-4 rounded-3xl font-bold text-red-500 border border-red-100 bg-soft-red hover:bg-red-100 transition-colors">Recusar</button>
                  <button className="py-4 rounded-3xl font-bold text-white bg-primary-cyan shadow-lg shadow-cyan-200 hover:bg-cyan-400 transition-colors">Aceitar</button>
                </div>
              </article>

              {/* Patient Card 2 */}
              <article className="bg-white rounded-3xl p-6 shadow-sm border border-gray-100">
                <div className="flex items-center gap-4 mb-4">
                  <img
                    alt="João Santos"
                    className="w-16 h-16 rounded-2xl object-cover"
                    src="https://lh3.googleusercontent.com/aida-public/AB6AXuCwKFecQEfCEGSaVC-M5alPuZnbZsN6XCqISq2ebYl9-UvXYpIOvhHNYcyabsHsYFt2jAMdxG5bm9Z8UB1nfC1nSAhaEnS9X5ChXmCJTdGBepcfgYhI4dJ4swegk2LVhYmLpylWOvTXmpkFktEjG7hvPzTpDyKYEIIfFV9YO29xr5YhzS4GmQrc_l75CmNrVDNfMtFW3PtDzTFyQFtESeXD9JeLzUypbfd7sAPM78R6-R5tdWOcYwjNI8EEhQfTpKgl8N1GxNn6TAI"
                  />
                  <div>
                    <h3 className="font-bold text-xl text-slate-800">João Santos</h3>
                    <div className="flex items-center gap-1 text-slate-400 text-sm font-medium">
                      <svg className="h-4 w-4" fill="none" stroke="currentColor" viewBox="0 0 24 24" xmlns="http://www.w3.org/2000/svg">
                        <path d="M17.657 16.657L13.414 20.9a1.998 1.998 0 01-2.827 0l-4.244-4.243a8 8 0 1111.314 0z" strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" />
                        <path d="M15 11a3 3 0 11-6 0 3 3 0 016 0z" strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" />
                      </svg>
                      <span>4.8 km • Amanhã, 09:00</span>
                    </div>
                  </div>
                </div>
                <div className="bg-soft-cyan rounded-2xl p-4 mb-6">
                  <p className="text-[10px] font-bold text-slate-500 uppercase tracking-widest mb-1">Motivo</p>
                  <p className="text-slate-700 font-semibold">Dor Lombar Crônica - Pilates Clínico</p>
                </div>
                <div className="grid grid-cols-2 gap-4">
                  <button className="py-4 rounded-3xl font-bold text-red-500 border border-red-100 bg-soft-red hover:bg-red-100 transition-colors">Recusar</button>
                  <button className="py-4 rounded-3xl font-bold text-white bg-primary-cyan shadow-lg shadow-cyan-200 hover:bg-cyan-400 transition-colors">Aceitar</button>
                </div>
              </article>
            </div>
          </section>

          {/* Next Appointment Section */}
          <section className="p-6 mb-20">
            <div className="flex justify-between items-center mb-4">
              <h2 className="text-2xl font-bold text-slate-800">Próximo Atendimento</h2>
              <span className="bg-soft-cyan text-cyan-500 px-3 py-1 rounded-lg font-bold text-sm">Em 45 min</span>
            </div>
            <div className="bg-white rounded-3xl overflow-hidden shadow-sm border border-gray-100">
              {/* Map Placeholder */}
              <div className="relative h-40 bg-gray-200 overflow-hidden">
                <img
                  alt="Location Map"
                  className="w-full h-full object-cover opacity-60"
                  src="https://lh3.googleusercontent.com/aida-public/AB6AXuDcgEKkxm_sbfLESRaK1DaFUKCz0wur7yXHKOzr0b2YChMwWUSRPnqZawa3FChWvx8YjvdQAcNxMnmiEeh_gMYVvdK2FyPCSR830OzlrRvXQyJHEl55q58tNEJNjacge1NPvCViaCamfwYMNSJroDVubVyJZF-Bn33nHoz9655tzT8mwVBr16FSQLOZKIWS6xgl4_7PWSreOPjZgxTWW0rjMxPWCoG-9MnRwb-aBL8LYlVoOC4ifCrGZjdd8QIhFEH9b6L09Un20h0"
                />
                <div className="absolute inset-0 bg-blue-900/10 flex items-end p-4">
                  <div className="bg-black/50 backdrop-blur-md px-4 py-2 rounded-xl flex items-center gap-2">
                    <svg className="h-4 w-4 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24" xmlns="http://www.w3.org/2000/svg">
                      <path d="M12 19l9 2-9-18-9 18 9-2zm0 0v-8" strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" />
                    </svg>
                    <span className="text-white text-xs font-bold">R. Augusta, 1500 - Consolação</span>
                  </div>
                </div>
              </div>
              <div className="p-6 flex items-center justify-between">
                <div>
                  <p className="text-sm font-bold text-slate-400 mb-1">10:30 - 11:30</p>
                  <h3 className="text-xl font-bold text-slate-800">Ana Clara Bezerra</h3>
                </div>
                <div className="flex gap-3">
                  {/* Chat Icon */}
                  <button title="Abrir chat" aria-label="Abrir chat" className="w-12 h-12 rounded-2xl bg-slate-50 flex items-center justify-center text-cyan-500 border border-slate-100 hover:bg-cyan-50 transition-colors">
                    <svg className="h-6 w-6" fill="none" stroke="currentColor" viewBox="0 0 24 24" xmlns="http://www.w3.org/2000/svg">
                      <path d="M8 10h.01M12 10h.01M16 10h.01M9 16H5a2 2 0 01-2-2V6a2 2 0 012-2h14a2 2 0 012 2v8a2 2 0 01-2 2h-5l-5 5v-5z" strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" />
                    </svg>
                  </button>
                  {/* Route Button */}
                  <button className="bg-[#1e293b] text-white px-6 py-3 rounded-2xl flex items-center gap-2 font-bold shadow-md hover:bg-slate-700 transition-colors">
                    <svg className="h-5 w-5" fill="none" stroke="currentColor" viewBox="0 0 24 24" xmlns="http://www.w3.org/2000/svg">
                      <path d="M17.657 16.657L13.414 20.9a1.998 1.998 0 01-2.827 0l-4.244-4.243a8 8 0 1111.314 0z" strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" />
                      <path d="M15 11a3 3 0 11-6 0 3 3 0 016 0z" strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" />
                    </svg>
                    Abrir Rota
                  </button>
                </div>
              </div>
            </div>
          </section>
        </main>

        {/* Mobile Bottom Tab Bar */}
        <footer className="md:hidden fixed bottom-0 left-0 right-0 bg-white border-t border-gray-100 px-8 py-4 flex justify-between items-center z-50">
          <button className="flex flex-col items-center gap-1 text-slate-400">
            <svg className="h-6 w-6" fill="none" stroke="currentColor" viewBox="0 0 24 24" xmlns="http://www.w3.org/2000/svg">
              <path d="M8 7V3m8 4V3m-9 8h10M5 21h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v12a2 2 0 002 2z" strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" />
            </svg>
            <span className="text-[10px] font-bold uppercase tracking-wider">Agenda</span>
          </button>
          <button className="flex flex-col items-center gap-1 text-cyan-500 relative">
            <div className="relative">
              <svg className="h-6 w-6" fill="none" stroke="currentColor" viewBox="0 0 24 24" xmlns="http://www.w3.org/2000/svg">
                <path d="M15 17h5l-1.405-1.405A2.032 2.032 0 0118 14.158V11a6.002 6.002 0 00-4-5.659V5a2 2 0 10-4 0v.341C7.67 6.165 6 8.388 6 11v3.159c0 .538-.214 1.055-.595 1.436L4 17h5m6 0v1a3 3 0 11-6 0v-1m6 0H9" strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" />
              </svg>
              <span className="absolute -top-2 -right-2 bg-red-500 text-white text-[8px] w-4 h-4 flex items-center justify-center rounded-full border border-white">3</span>
            </div>
            <span className="text-[10px] font-bold uppercase tracking-wider">Solicitações</span>
          </button>
          <button className="flex flex-col items-center gap-1 text-slate-400" onClick={() => window.location.href='/perfil'}>
            <svg className="h-6 w-6" fill="none" stroke="currentColor" viewBox="0 0 24 24" xmlns="http://www.w3.org/2000/svg">
              <path d="M16 7a4 4 0 11-8 0 4 4 0 018 0zM12 14a7 7 0 00-7 7h14a7 7 0 00-7-7z" strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" />
            </svg>
            <span className="text-[10px] font-bold uppercase tracking-wider">Perfil</span>
          </button>
        </footer>

        {/* Floating Action Button (Mobile) */}
        <button title="Novo atendimento" aria-label="Novo atendimento" className="md:hidden fixed bottom-24 right-6 w-16 h-16 bg-primary-cyan text-white rounded-full shadow-2xl flex items-center justify-center z-40">
          <svg className="h-8 w-8" fill="none" stroke="currentColor" viewBox="0 0 24 24" xmlns="http://www.w3.org/2000/svg">
            <path d="M12 4v16m8-8H4" strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" />
          </svg>
        </button>
      </div>
    </ProtectedRoute>
  );
}
