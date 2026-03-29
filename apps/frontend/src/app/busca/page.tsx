"use client";

import Link from 'next/link';

export default function SearchPage() {
  return (
    <div className="bg-gray-50 text-gray-900 font-sans min-h-screen flex flex-col">
      {/* Header */}
      <header className="sticky top-0 z-50 bg-white border-b border-gray-100 px-6 py-4 flex justify-between items-center">
        <div className="flex items-center space-x-4">
          <Link href="/" className="p-2 hover:bg-gray-100 rounded-full transition-colors">
            <svg className="h-6 w-6" fill="none" stroke="currentColor" viewBox="0 0 24 24" xmlns="http://www.w3.org/2000/svg">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M15 19l-7-7 7-7"></path>
            </svg>
          </Link>
          <h1 className="text-2xl font-bold text-gray-800">Especialistas</h1>
        </div>
        
        <div className="flex items-center space-x-6">
          <div className="flex items-center text-gray-600 bg-gray-50 px-3 py-2 rounded-lg border border-gray-200">
            <svg className="h-5 w-5 text-primary-DEFAULT mr-2" fill="currentColor" viewBox="0 0 20 20" xmlns="http://www.w3.org/2000/svg">
              <path fillRule="evenodd" d="M5.05 4.05a7 7 0 119.9 9.9L10 18.9l-4.95-4.95a7 7 0 010-9.9zM10 11a2 2 0 100-4 2 2 0 000 4z" clipRule="evenodd"></path>
            </svg>
            <span className="font-medium text-sm uppercase">São Paulo</span>
          </div>
          <div className="h-10 w-10 rounded-full bg-gray-200 flex items-center justify-center overflow-hidden">
             <img src="https://lh3.googleusercontent.com/aida-public/AB6AXuCfSYYVRJX81nUoNnWLAesUd2zBzyMbl4w3N_rzUZGvuj1w0P1NZaRvZ3AwvDEEhw-WiE-ePOxpwmAGqLon_1Yf2KfXVpuuUQGyP98oc0ee2iSG3jsSuSVfyQchAjxlVyLtVvDRcDpnnHYYpnWDa0nM2I2Z7Vs-lW_14nF0Wr52ikwxUbTNIVlAHij_bDEJ8YIQXvKVhuG362hkWYpIDbwtDtyp8tiFwceaS-misGfbyf7FhKh0aXca5pVFIU7InPiGpilmiRKRLGU" alt="Avatar" className="w-full h-full object-cover" />
          </div>
        </div>
      </header>

      <main className="max-w-7xl mx-auto px-6 py-8 flex gap-8 w-full grow">
        {/* Sidebar Filters */}
        <aside className="w-72 shrink-0 hidden lg:block">
          <div className="bg-white rounded-2xl p-6 border border-gray-100 shadow-sm sticky top-24">
            <h2 className="text-lg font-bold mb-6 text-gray-800">Filtrar por</h2>
            
            {/* Specialty Filter */}
            <div className="mb-8">
              <label className="block text-sm font-semibold text-gray-600 mb-3 uppercase tracking-wider">Especialidade</label>
              <div className="space-y-3">
                <label className="flex items-center cursor-pointer group">
                  <input type="checkbox" defaultChecked className="rounded border-gray-300 text-primary-DEFAULT focus:ring-primary-DEFAULT cursor-pointer" />
                  <span className="ml-3 text-gray-700 group-hover:text-gray-900">Ortopedia</span>
                </label>
                <label className="flex items-center cursor-pointer group">
                  <input type="checkbox" className="rounded border-gray-300 text-primary-DEFAULT focus:ring-primary-DEFAULT cursor-pointer" />
                  <span className="ml-3 text-gray-700 group-hover:text-gray-900">Neurologia</span>
                </label>
                <label className="flex items-center cursor-pointer group">
                  <input type="checkbox" className="rounded border-gray-300 text-primary-DEFAULT focus:ring-primary-DEFAULT cursor-pointer" />
                  <span className="ml-3 text-gray-700 group-hover:text-gray-900">Geriatria</span>
                </label>
              </div>
            </div>
            
            {/* Price Range */}
            <div className="mb-8">
              <label className="block text-sm font-semibold text-gray-600 mb-3 uppercase tracking-wider">Preço da sessão</label>
              <input title="Faixa de preço da sessão" aria-label="Faixa de preço da sessão" type="range" min="50" max="500" defaultValue="200" className="w-full h-2 bg-gray-200 rounded-lg appearance-none cursor-pointer accent-primary-DEFAULT" />
              <div className="flex justify-between mt-2 text-xs font-medium text-gray-500">
                <span>R$ 50</span>
                <span>R$ 500+</span>
              </div>
            </div>
            
            {/* Distance Filter */}
            <div className="mb-8">
              <label className="block text-sm font-semibold text-gray-600 mb-3 uppercase tracking-wider">Distância</label>
              <select title="Filtro de distância" aria-label="Filtro de distância" className="w-full border-gray-200 text-gray-700 rounded-xl focus:border-primary-DEFAULT focus:ring-primary-DEFAULT h-10 px-3 outline-none cursor-pointer">
                <option>Menos de 5 km</option>
                <option>Menos de 10 km</option>
                <option>Qualquer distância</option>
              </select>
            </div>
            
            <button className="w-full py-3 bg-primary-DEFAULT text-gray-900 font-bold rounded-xl hover:bg-[#00D1BA] transition-all shadow-md shadow-primary-DEFAULT/20 active:scale-[0.98]">
              Aplicar Filtros
            </button>
          </div>
        </aside>

        {/* Content Area */}
        <section className="flex-1 pb-24 md:pb-8">
          {/* Top Bar Actions */}
          <div className="flex flex-col sm:flex-row sm:justify-between sm:items-center mb-8 gap-4">
            <p className="text-gray-500 font-medium tracking-tight">124 especialistas encontrados</p>
            <div className="flex items-center space-x-4">
              <div className="flex bg-white rounded-lg p-1 border border-gray-100 shadow-sm">
                <button title="Visualização em lista" aria-label="Visualização em lista" className="p-2 bg-primary-DEFAULT/10 text-primary-DEFAULT rounded-md transition-colors">
                  <svg className="h-5 w-5" fill="currentColor" viewBox="0 0 20 20" xmlns="http://www.w3.org/2000/svg">
                    <path fillRule="evenodd" d="M3 4a1 1 0 011-1h12a1 1 0 110 2H4a1 1 0 01-1-1zm0 4a1 1 0 011-1h12a1 1 0 110 2H4a1 1 0 01-1-1zm0 4a1 1 0 011-1h12a1 1 0 110 2H4a1 1 0 01-1-1zm0 4a1 1 0 011-1h12a1 1 0 110 2H4a1 1 0 01-1-1z" clipRule="evenodd"></path>
                  </svg>
                </button>
                <button title="Visualização em grade" aria-label="Visualização em grade" className="p-2 text-gray-400 hover:text-gray-600 transition-colors">
                  <svg className="h-5 w-5" fill="currentColor" viewBox="0 0 20 20" xmlns="http://www.w3.org/2000/svg">
                    <path d="M5 3a2 2 0 00-2 2v2a2 2 0 002 2h2a2 2 0 002-2V5a2 2 0 00-2-2H5zM5 11a2 2 0 00-2 2v2a2 2 0 002 2h2a2 2 0 002-2v-2a2 2 0 00-2-2H5zM11 5a2 2 0 012-2h2a2 2 0 012 2v2a2 2 0 01-2 2h-2a2 2 0 01-2-2V5zM11 13a2 2 0 012-2h2a2 2 0 012 2v2a2 2 0 01-2 2h-2a2 2 0 01-2-2v-2z"></path>
                  </svg>
                </button>
              </div>
              <div className="relative">
                <select title="Ordenação dos resultados" aria-label="Ordenação dos resultados" className="pl-4 pr-10 py-2 bg-white border border-gray-100 rounded-xl shadow-sm appearance-none focus:outline-none focus:ring-1 focus:ring-primary-DEFAULT text-sm font-semibold text-gray-700 cursor-pointer h-10">
                  <option>Relevância</option>
                  <option>Menor preço</option>
                  <option>Melhor avaliação</option>
                </select>
                <div className="absolute right-3 top-1/2 -translate-y-1/2 pointer-events-none text-gray-400">
                  <svg className="h-4 w-4" fill="none" stroke="currentColor" viewBox="0 0 24 24" xmlns="http://www.w3.org/2000/svg">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M19 9l-7 7-7-7"></path>
                  </svg>
                </div>
              </div>
            </div>
          </div>

          {/* Professional Cards List */}
          <div className="space-y-6">
            
            {/* Card 1 */}
            <article className="bg-white rounded-4xl p-6 shadow-sm border border-gray-50 flex flex-col md:flex-row items-center md:items-start transition-all hover:shadow-lg hover:border-primary-DEFAULT/20 group">
              <div className="relative shrink-0">
                <img src="https://lh3.googleusercontent.com/aida-public/AB6AXuBrRkrQzHDUVXYwohgwrwMoC3W0Odh5s865B04EdA0wR7JojsnbZB-y_La_Jcj8dNCYoiNMR6sOhFq5PfNyJ6F_fX8P5pzxx6U-TRXOBhFeSa9yNd-P63NkD_svAmjZY1wINeOTV-u9vS9vZYsn14cL3s5jRbVQe8hIYJ0Gpv5VppYGCamBW9QfqtGe-EZzm0O1JmycXYaURywwFFMXbzLZsW-crMgcsHb9hRV-7SkuwLj0CpkxQ1WsHfNNUoCGbD9dlQA2HVY8ZHw" alt="Dra. Elena Rodriguez" className="w-32 h-32 rounded-3xl object-cover bg-gray-100" />
                <span className="absolute bottom-1 right-1 w-5 h-5 bg-primary-DEFAULT border-4 border-white rounded-full"></span>
              </div>
              <div className="flex-1 mt-6 md:mt-0 md:ml-6 w-full flex flex-col justify-between h-full">
                <div>
                  <div className="flex justify-between items-start">
                    <div>
                      <h3 className="text-xl font-bold text-gray-900 group-hover:text-primary-DEFAULT transition-colors">Dra. Elena Rodriguez</h3>
                      <p className="text-[#00D1BA] font-semibold mt-0.5 text-sm">Fisioterapeuta Ortopédica</p>
                    </div>
                    <button title="Favoritar profissional" aria-label="Favoritar profissional" className="text-gray-300 hover:text-red-400 transition-colors">
                      <svg className="h-7 w-7" fill="currentColor" viewBox="0 0 20 20" xmlns="http://www.w3.org/2000/svg">
                        <path fillRule="evenodd" d="M3.172 5.172a4 4 0 015.656 0L10 6.343l1.172-1.171a4 4 0 115.656 5.656L10 17.657l-6.828-6.829a4 4 0 010-5.656z" clipRule="evenodd"></path>
                      </svg>
                    </button>
                  </div>
                  <div className="flex items-center mt-4 space-x-6">
                    <div className="flex items-center bg-yellow-50 px-2 py-1 rounded-lg border border-yellow-100">
                      <svg className="h-4 w-4 text-yellow-400 mr-1" fill="currentColor" viewBox="0 0 20 20" xmlns="http://www.w3.org/2000/svg">
                        <path d="M9.049 2.927c.3-.921 1.603-.921 1.902 0l1.07 3.292a1 1 0 00.95.69h3.462c.969 0 1.371 1.24.588 1.81l-2.8 2.034a1 1 0 00-.364 1.118l1.07 3.292c.3.921-.755 1.688-1.54 1.118l-2.8-2.034a1 1 0 00-1.175 0l-2.8 2.034c-.784.57-1.838-.197-1.539-1.118l1.07-3.292a1 1 0 00-.364-1.118L2.98 8.72c-.783-.57-.38-1.81.588-1.81h3.461a1 1 0 00.951-.69l1.07-3.292z"></path>
                      </svg>
                      <span className="text-sm font-bold text-gray-700">4.9</span>
                      <span className="text-xs text-gray-400 ml-1 font-medium">(120)</span>
                    </div>
                    <div className="flex items-center text-gray-500">
                      <svg className="h-4 w-4 mr-1 text-gray-400" fill="none" stroke="currentColor" viewBox="0 0 24 24" xmlns="http://www.w3.org/2000/svg">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M17.657 16.657L13.414 20.9a1.998 1.998 0 01-2.827 0l-4.244-4.243a8 8 0 1111.314 0z"></path>
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M15 11a3 3 0 11-6 0 3 3 0 016 0z"></path>
                      </svg>
                      <span className="text-xs font-semibold uppercase tracking-wider">2.5 km</span>
                    </div>
                  </div>
                </div>
                
                <div className="mt-6 pt-6 border-t border-gray-100 flex flex-col md:flex-row justify-between items-start md:items-end gap-4">
                  <div>
                    <p className="text-[10px] font-bold text-gray-400 uppercase tracking-widest mb-1">Sessão a partir de</p>
                    <p className="text-2xl font-black text-gray-900">R$ 150<span className="text-sm font-normal text-gray-500">/hr</span></p>
                  </div>
                  <Link href="/agendamento" className="px-8 py-3 bg-primary-DEFAULT text-gray-900 font-bold rounded-2xl hover:bg-[#00D1BA] transition-all shadow-lg shadow-primary-DEFAULT/20 active:scale-95 text-center w-full md:w-auto">
                    Ver Perfil
                  </Link>
                </div>
              </div>
            </article>

            {/* Card 2 */}
            <article className="bg-white rounded-4xl p-6 shadow-sm border border-gray-50 flex flex-col md:flex-row items-center md:items-start transition-all hover:shadow-lg hover:border-primary-DEFAULT/20 group">
              <div className="relative shrink-0">
                <img src="https://lh3.googleusercontent.com/aida-public/AB6AXuDYvf1o0W6OVfZcHN7qN375gqKrLS8dwkbazBK-K0kA7SLIDQOvu-AStHIecc6YAmU5knbdpTfI7R6CQVwdltE_O63FO_dd3-igeDBWwB9S8GJNSSZboQbnGUMlRqHEb5pDO-sVodr_gtFX3UQ6Z7cfa9iDjEoeq1NyJM7ARAtrxuOBKz2U_y2rG0ITUWKfiJh-coLtE6H-sh_mts5ihvx9RB93zCppkUtbgi77vm3HSEnel08hfaRDw8W56Ur3rN6e2uRUMQs-38I" alt="Dr. Marco Tulio" className="w-32 h-32 rounded-3xl object-cover bg-gray-100" />
              </div>
              <div className="flex-1 mt-6 md:mt-0 md:ml-6 w-full flex flex-col justify-between h-full">
                <div>
                  <div className="flex justify-between items-start">
                    <div>
                      <h3 className="text-xl font-bold text-gray-900 group-hover:text-primary-DEFAULT transition-colors">Dr. Marco Tulio</h3>
                      <p className="text-[#00D1BA] font-semibold mt-0.5 text-sm">Fisioterapeuta Esportivo</p>
                    </div>
                    <button title="Favoritar profissional" aria-label="Favoritar profissional" className="text-gray-300 hover:text-red-400 transition-colors">
                      <svg className="h-7 w-7" fill="currentColor" viewBox="0 0 20 20" xmlns="http://www.w3.org/2000/svg">
                        <path fillRule="evenodd" d="M3.172 5.172a4 4 0 015.656 0L10 6.343l1.172-1.171a4 4 0 115.656 5.656L10 17.657l-6.828-6.829a4 4 0 010-5.656z" clipRule="evenodd"></path>
                      </svg>
                    </button>
                  </div>
                  <div className="flex items-center mt-4 space-x-6">
                    <div className="flex items-center bg-yellow-50 px-2 py-1 rounded-lg border border-yellow-100">
                      <svg className="h-4 w-4 text-yellow-400 mr-1" fill="currentColor" viewBox="0 0 20 20" xmlns="http://www.w3.org/2000/svg">
                        <path d="M9.049 2.927c.3-.921 1.603-.921 1.902 0l1.07 3.292a1 1 0 00.95.69h3.462c.969 0 1.371 1.24.588 1.81l-2.8 2.034a1 1 0 00-.364 1.118l1.07 3.292c.3.921-.755 1.688-1.54 1.118l-2.8-2.034a1 1 0 00-1.175 0l-2.8 2.034c-.784.57-1.838-.197-1.539-1.118l1.07-3.292a1 1 0 00-.364-1.118L2.98 8.72c-.783-.57-.38-1.81.588-1.81h3.461a1 1 0 00.951-.69l1.07-3.292z"></path>
                      </svg>
                      <span className="text-sm font-bold text-gray-700">4.8</span>
                      <span className="text-xs text-gray-400 ml-1 font-medium">(84)</span>
                    </div>
                    <div className="flex items-center text-gray-500">
                      <svg className="h-4 w-4 mr-1 text-gray-400" fill="none" stroke="currentColor" viewBox="0 0 24 24" xmlns="http://www.w3.org/2000/svg">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M17.657 16.657L13.414 20.9a1.998 1.998 0 01-2.827 0l-4.244-4.243a8 8 0 1111.314 0z"></path>
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M15 11a3 3 0 11-6 0 3 3 0 016 0z"></path>
                      </svg>
                      <span className="text-xs font-semibold uppercase tracking-wider">4.1 km</span>
                    </div>
                  </div>
                </div>
                
                <div className="mt-6 pt-6 border-t border-gray-100 flex flex-col md:flex-row justify-between items-start md:items-end gap-4">
                  <div>
                    <p className="text-[10px] font-bold text-gray-400 uppercase tracking-widest mb-1">Sessão a partir de</p>
                    <p className="text-2xl font-black text-gray-900">R$ 180<span className="text-sm font-normal text-gray-500">/hr</span></p>
                  </div>
                  <Link href="/agendamento" className="px-8 py-3 bg-primary-DEFAULT text-gray-900 font-bold rounded-2xl hover:bg-[#00D1BA] transition-all shadow-lg shadow-primary-DEFAULT/20 active:scale-95 text-center w-full md:w-auto">
                    Ver Perfil
                  </Link>
                </div>
              </div>
            </article>

          </div>
          
          {/* Pagination */}
          <div className="mt-12 flex justify-center pb-8">
            <nav className="flex space-x-2">
              <button title="Página anterior" aria-label="Página anterior" className="h-10 w-10 flex items-center justify-center rounded-xl bg-white border border-gray-100 text-gray-400 hover:bg-gray-50 transition-colors cursor-not-allowed">
                <svg className="h-5 w-5" fill="currentColor" viewBox="0 0 20 20" xmlns="http://www.w3.org/2000/svg">
                  <path fillRule="evenodd" d="M12.707 5.293a1 1 0 010 1.414L9.414 10l3.293 3.293a1 1 0 01-1.414 1.414l-4-4a1 1 0 010-1.414l4-4a1 1 0 011.414 0z" clipRule="evenodd"></path>
                </svg>
              </button>
              <button title="Página 1" aria-label="Página 1" className="h-10 w-10 flex items-center justify-center rounded-xl bg-primary-DEFAULT text-gray-900 font-bold shadow-md">1</button>
              <button className="h-10 w-10 flex items-center justify-center rounded-xl bg-white border border-gray-200 text-gray-600 font-bold hover:bg-gray-50 hover:border-gray-300 transition-colors">2</button>
              <button className="h-10 w-10 flex items-center justify-center rounded-xl bg-white border border-gray-200 text-gray-600 font-bold hover:bg-gray-50 hover:border-gray-300 transition-colors">3</button>
              <button title="Próxima página" aria-label="Próxima página" className="h-10 w-10 flex items-center justify-center rounded-xl bg-white border border-gray-200 text-gray-600 hover:bg-gray-50 transition-colors">
                <svg className="h-5 w-5" fill="currentColor" viewBox="0 0 20 20" xmlns="http://www.w3.org/2000/svg">
                  <path fillRule="evenodd" d="M7.293 14.707a1 1 0 010-1.414L10.586 10 7.293 6.707a1 1 0 011.414-1.414l4 4a1 1 0 010 1.414l-4 4a1 1 0 01-1.414 0z" clipRule="evenodd"></path>
                </svg>
              </button>
            </nav>
          </div>
        </section>
      </main>

      {/* Mobile NavBar */}
      <nav className="lg:hidden fixed bottom-0 left-0 right-0 bg-white border-t border-gray-100 flex justify-around items-center py-3 px-2 shadow-[0_-4px_6px_-1px_rgba(0,0,0,0.05)] z-50">
        <Link href="/" className="flex flex-col items-center space-y-1 text-gray-400 hover:text-gray-600 transition-colors">
          <svg className="h-6 w-6" fill="none" stroke="currentColor" viewBox="0 0 24 24" xmlns="http://www.w3.org/2000/svg">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M3 12l2-2m0 0l7-7 7 7M5 10v10a1 1 0 001 1h3m10-11l2 2m-2-2v10a1 1 0 01-1 1h-3m-6 0a1 1 0 001-1v-4a1 1 0 011-1h2a1 1 0 011 1v4a1 1 0 001 1m-6 0h6"></path>
          </svg>
          <span className="text-[10px] font-bold">Início</span>
        </Link>
        <Link href="/busca" className="flex flex-col items-center space-y-1 text-primary-DEFAULT">
          <svg className="h-6 w-6" fill="none" stroke="currentColor" viewBox="0 0 24 24" xmlns="http://www.w3.org/2000/svg">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z"></path>
          </svg>
          <span className="text-[10px] font-bold">Buscar</span>
        </Link>
        <Link href="/dashboard" className="flex flex-col items-center space-y-1 text-gray-400 hover:text-gray-600 transition-colors">
          <svg className="h-6 w-6" fill="none" stroke="currentColor" viewBox="0 0 24 24" xmlns="http://www.w3.org/2000/svg">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M8 7V3m8 4V3m-9 8h10M5 21h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v12a2 2 0 002 2z"></path>
          </svg>
          <span className="text-[10px] font-bold">Agenda</span>
        </Link>
        <Link href="/perfil" className="flex flex-col items-center space-y-1 text-gray-400 hover:text-gray-600 transition-colors">
          <svg className="h-6 w-6" fill="none" stroke="currentColor" viewBox="0 0 24 24" xmlns="http://www.w3.org/2000/svg">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M16 7a4 4 0 11-8 0 4 4 0 018 0zM12 14a7 7 0 00-7 7h14a7 7 0 00-7-7z"></path>
          </svg>
          <span className="text-[10px] font-bold">Perfil</span>
        </Link>
      </nav>
    </div>
  );
}
