"use client";

import { useState } from 'react';
import Link from 'next/link';
import { SignedIn, SignedOut, UserButton } from '@clerk/nextjs';

export default function Home() {
  const [activeSpecialty, setActiveSpecialty] = useState<string>('Ortopedia');

  const specialties = [
    {
      id: 'Ortopedia',
      name: 'Ortopedia',
      icon: (
        <svg className="h-8 w-8 text-[#13ecda]" fill="none" stroke="currentColor" viewBox="0 0 24 24" xmlns="http://www.w3.org/2000/svg"><path d="M4 6h16M4 10h16M4 14h16M4 18h16" strokeLinecap="round" strokeLinejoin="round" strokeWidth="2"></path></svg>
      )
    },
    {
      id: 'Neurologia',
      name: 'Neurologia',
      icon: (
        <svg className="h-8 w-8 text-[#13ecda]" fill="none" stroke="currentColor" viewBox="0 0 24 24" xmlns="http://www.w3.org/2000/svg"><path d="M9.663 17h4.673M12 3v1m6.364 1.636l-.707.707M21 12h-1M4 12H3m3.343-5.657l-.707-.707m2.828 9.9a5 5 0 117.072 0l-.548.547A3.374 3.374 0 0014 18.469V19a2 2 0 11-4 0v-.531c0-.895-.356-1.754-.988-2.386l-.548-.547z" strokeLinecap="round" strokeLinejoin="round" strokeWidth="2"></path></svg>
      )
    },
    {
      id: 'Respiratoria',
      name: 'Respiratória',
      icon: (
         <svg className="h-8 w-8 text-[#13ecda]" fill="none" stroke="currentColor" viewBox="0 0 24 24" xmlns="http://www.w3.org/2000/svg"><path d="M4.318 6.318a4.5 4.5 0 000 6.364L12 20.364l7.682-7.682a4.5 4.5 0 00-6.364-6.364L12 7.636l-1.318-1.318a4.5 4.5 0 00-6.364 0z" strokeLinecap="round" strokeLinejoin="round" strokeWidth="2"></path></svg>
      )
    },
    {
      id: 'Geriatria',
      name: 'Geriatria',
      icon: (
        <svg className="h-8 w-8 text-[#13ecda]" fill="none" stroke="currentColor" viewBox="0 0 24 24" xmlns="http://www.w3.org/2000/svg"><path d="M16 7a4 4 0 11-8 0 4 4 0 018 0zM12 14a7 7 0 00-7 7h14a7 7 0 00-7-7z" strokeLinecap="round" strokeLinejoin="round" strokeWidth="2"></path></svg>
      )
    }
  ];

  return (
    <div className="min-h-screen flex flex-col font-sans text-slate-800 bg-[#f8fafc]">
      {/* Header */}
      <header className="bg-white shadow-sm sticky top-0 z-50">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex justify-between h-20 items-center">
            {/* Logo */}
            <div className="flex items-center gap-3">
              <div className="bg-[#13ecda] p-2 rounded-xl">
                <svg className="h-8 w-8 text-white" fill="currentColor" viewBox="0 0 24 24" xmlns="http://www.w3.org/2000/svg"><path d="M11.645 20.91l-.007-.003-.022-.012a15.247 15.247 0 01-.383-.218 25.18 25.18 0 01-4.244-3.17C4.688 15.36 2.25 12.174 2.25 8.25 2.25 5.322 4.714 3 7.5 3c1.557 0 3.046.716 4.028 1.956C12.504 3.716 13.993 3 15.5 3c2.786 0 5.25 2.322 5.25 5.25 0 3.925-2.438 7.111-4.739 9.256a25.175 25.175 0 01-4.244 3.17 15.247 15.247 0 01-.383.219l-.022.012-.007.004-.003.001zM12 11.25a.75.75 0 00-1.5 0v1.5a.75.75 0 001.5 0v-1.5zm-3 0a.75.75 0 00-1.5 0v1.5a.75.75 0 001.5 0v-1.5zm6 0a.75.75 0 00-1.5 0v1.5a.75.75 0 001.5 0v-1.5z"></path></svg>
              </div>
              <span className="text-2xl font-bold text-slate-800">FisioLink</span>
            </div>

            {/* Desktop Navigation */}
            <nav className="hidden md:flex items-center space-x-8">
              <Link href="/" className="relative font-medium text-[#13ecda] uppercase text-sm tracking-wider after:absolute after:bottom-[-4px] after:left-0 after:w-full after:h-[2px] after:bg-[#13ecda]">Início</Link>
              <Link href="/dashboard" className="relative font-medium text-slate-600 uppercase text-sm tracking-wider hover:text-[#13ecda] transition-colors after:absolute after:bottom-[-4px] after:left-0 after:w-0 after:h-[2px] after:bg-[#13ecda] hover:after:w-full after:transition-all">Agenda</Link>
              <Link href="#" className="relative font-medium text-slate-600 uppercase text-sm tracking-wider hover:text-[#13ecda] transition-colors after:absolute after:bottom-[-4px] after:left-0 after:w-0 after:h-[2px] after:bg-[#13ecda] hover:after:w-full after:transition-all">Mensagens</Link>
              <Link href="/perfil" className="relative font-medium text-slate-600 uppercase text-sm tracking-wider hover:text-[#13ecda] transition-colors after:absolute after:bottom-[-4px] after:left-0 after:w-0 after:h-[2px] after:bg-[#13ecda] hover:after:w-full after:transition-all">Perfil</Link>
              <SignedOut>
                <Link href="/sign-in" className="ml-4 rounded-xl border border-slate-200 px-4 py-2 text-sm font-semibold text-slate-700 hover:border-[#13ecda] hover:text-[#13ecda] transition-colors">Entrar</Link>
                <Link href="/sign-up" className="rounded-xl bg-[#13ecda] px-4 py-2 text-sm font-bold text-slate-900 hover:bg-[#0fbdad] transition-colors">Criar conta</Link>
              </SignedOut>
              <SignedIn>
                <div className="ml-4">
                  <UserButton afterSignOutUrl="/" />
                </div>
              </SignedIn>
              
              <div className="relative ml-4">
                <button className="text-slate-500 hover:text-[#13ecda] transition-colors">
                  <svg className="h-6 w-6" fill="none" stroke="currentColor" viewBox="0 0 24 24" xmlns="http://www.w3.org/2000/svg"><path d="M15 17h5l-1.405-1.405A2.032 2.032 0 0118 14.158V11a6.002 6.002 0 00-4-5.659V5a2 2 0 10-4 0v.341C7.67 6.165 6 8.388 6 11v3.159c0 .538-.214 1.055-.595 1.436L4 17h5m6 0v1a3 3 0 11-6 0v-1m6 0H9" strokeLinecap="round" strokeLinejoin="round" strokeWidth="2"></path></svg>
                </button>
              </div>
            </nav>
            
            {/* Mobile menu button (optional) */}
            <div className="md:hidden flex items-center">
              <button className="text-slate-500 hover:text-[#13ecda] transition-colors">
                <svg className="h-6 w-6" fill="none" stroke="currentColor" viewBox="0 0 24 24" xmlns="http://www.w3.org/2000/svg">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M4 6h16M4 12h16M4 18h16"></path>
                </svg>
              </button>
            </div>
          </div>
        </div>
      </header>

      {/* Main Content */}
      <main className="flex-grow">
        <section className="max-w-4xl mx-auto px-4 py-12 md:py-20 text-center md:text-left">
          <h1 className="text-4xl md:text-6xl font-extrabold text-slate-800 leading-tight mb-6">
            Encontre o <br className="hidden md:block"/> fisioterapeuta ideal <br className="hidden md:block"/> para você
          </h1>
          <p className="text-lg md:text-xl text-slate-500 mb-12">
            Atendimento especializado no conforto da <br className="hidden md:block"/> sua casa ou em clínicas próximas.
          </p>

          {/* Search Box */}
          <div className="w-full max-w-2xl mb-12 mx-auto md:mx-0">
            <label className="block text-lg font-semibold text-slate-700 mb-3 text-left" htmlFor="location">Localização</label>
            <div className="relative flex items-center">
              <input 
                id="location"
                type="text"
                placeholder="Digite CEP ou Endereço"
                className="w-full h-16 pl-6 pr-14 rounded-2xl border border-slate-200 focus:border-[#13ecda] focus:outline-none focus:ring-1 focus:ring-[#13ecda] text-lg shadow-sm"
              />
              <button className="absolute right-4 text-[#13ecda] hover:text-[#0fbdad] transition-colors">
                <svg className="h-6 w-6" fill="none" stroke="currentColor" viewBox="0 0 24 24" xmlns="http://www.w3.org/2000/svg"><path d="M17.657 16.657L13.414 20.9a1.998 1.998 0 01-2.827 0l-4.244-4.243a8 8 0 1111.314 0z" strokeLinecap="round" strokeLinejoin="round" strokeWidth="2"></path><path d="M15 11a3 3 0 11-6 0 3 3 0 016 0z" strokeLinecap="round" strokeLinejoin="round" strokeWidth="2"></path></svg>
              </button>
            </div>
          </div>

          {/* Specialties Card Header */}
          <div className="mb-6 flex justify-between items-center max-w-2xl mx-auto md:mx-0">
            <h2 className="text-2xl font-bold text-slate-800">Especialidades</h2>
            <button className="text-[#13ecda] font-semibold hover:underline">Ver todas</button>
          </div>
          
          {/* Specialties Grid */}
          <div className="mb-12">
            <div className="grid grid-cols-2 md:grid-cols-4 gap-4 md:gap-6 max-w-4xl mx-auto md:mx-0">
              {specialties.map((spec) => (
                <div 
                  key={spec.id}
                  onClick={() => setActiveSpecialty(spec.id)}
                  className={`cursor-pointer transition-all duration-300 p-6 rounded-2xl flex flex-col items-center justify-center text-center shadow-sm hover:-translate-y-1 hover:shadow-[0_10px_15px_-3px_rgba(19,236,218,0.2)] ${
                    activeSpecialty === spec.id 
                    ? 'border-2 border-[#13ecda] bg-[#e7fdfb]' 
                    : 'bg-white border-2 border-transparent'
                  }`}
                >
                  <div className="bg-[#e7fdfb] p-3 rounded-full mb-4">
                    {spec.icon}
                  </div>
                  <span className="font-bold text-slate-800">{spec.name}</span>
                </div>
              ))}
            </div>
          </div>

          {/* CTA Button */}
          <button className="w-full md:w-auto px-8 md:px-12 h-16 bg-[#13ecda] hover:bg-[#0fbdad] text-slate-900 font-bold text-xl rounded-2xl flex items-center justify-center gap-3 transition-all shadow-lg hover:shadow-[#13ecda]/30 mx-auto md:mx-0">
            <svg className="h-6 w-6" fill="none" stroke="currentColor" viewBox="0 0 24 24" xmlns="http://www.w3.org/2000/svg"><path d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" strokeLinecap="round" strokeLinejoin="round" strokeWidth="2"></path></svg>
            Buscar Fisioterapeuta
          </button>
        </section>
      </main>

      {/* Footer */}
      <footer className="py-8 border-t border-slate-100 bg-white">
        <div className="max-w-7xl mx-auto px-4 text-center">
          <Link href="#" className="inline-flex items-center gap-2 text-slate-600 font-medium hover:text-[#13ecda] transition-colors text-lg">
            Sou fisioterapeuta e quero me cadastrar
            <svg className="h-5 w-5" fill="currentColor" viewBox="0 0 20 20" xmlns="http://www.w3.org/2000/svg"><path fillRule="evenodd" d="M7.293 14.707a1 1 0 010-1.414L10.586 10 7.293 6.707a1 1 0 011.414-1.414l4 4a1 1 0 010 1.414l-4 4a1 1 0 01-1.414 0z" clipRule="evenodd"></path></svg>
          </Link>
        </div>
      </footer>
    </div>
  );
}
