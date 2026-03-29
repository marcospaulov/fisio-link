"use client";

import { useEffect, useState } from 'react';
import Link from 'next/link';
import { useAuth as useClerkAuth } from '@clerk/nextjs';
import { agendasApi } from '@/lib/agendas-api';
import { getApiErrorMessage } from '@/lib/api';
import { useAuth } from '@/app/auth-provider';

export default function AppointmentPage() {
  const [selectedTime, setSelectedTime] = useState<string>('14:00');
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [requestStatus, setRequestStatus] = useState<'idle' | 'success' | 'error'>('idle');
  const [requestMessage, setRequestMessage] = useState('');
  const [fisioterapeutaId, setFisioterapeutaId] = useState('');
  const { isAuthenticated } = useAuth();
  const { getToken } = useClerkAuth();

  useEffect(() => {
    const params = new URLSearchParams(window.location.search);
    setFisioterapeutaId(params.get('fisioterapeutaId') || '');
  }, []);

  const times = [
    { time: '09:00', disabled: false },
    { time: '10:30', disabled: false },
    { time: '14:00', disabled: false },
    { time: '15:30', disabled: false },
    { time: '17:00', disabled: true },
    { time: '18:30', disabled: false },
  ];

  const handleCreateAgenda = async () => {
    setRequestStatus('idle');
    setRequestMessage('');

    if (!isAuthenticated) {
      setRequestStatus('error');
      setRequestMessage('Faça login para solicitar um agendamento.');
      return;
    }

    if (!fisioterapeutaId) {
      setRequestStatus('error');
      setRequestMessage('Abra esta tela com o parâmetro fisioterapeutaId na URL para continuar.');
      return;
    }

    const token = await getToken();
    if (!token) {
      setRequestStatus('error');
      setRequestMessage('Não foi possível obter o token de autenticação.');
      return;
    }

    setIsSubmitting(true);

    try {
      const [hour, minute] = selectedTime.split(':').map(Number);
      const dataHoraInicio = new Date();
      dataHoraInicio.setDate(dataHoraInicio.getDate() + 1);
      dataHoraInicio.setHours(hour, minute, 0, 0);

      const dataHoraFim = new Date(dataHoraInicio.getTime() + 60 * 60 * 1000);

      await agendasApi.createAgenda(
        {
          fisioterapeutaId,
          descricaoAtendimento: 'Solicitação iniciada pelo frontend',
          dataHoraInicio: dataHoraInicio.toISOString(),
          dataHoraFim: dataHoraFim.toISOString(),
          origemEnderecoSnapshot: {
            cidade: 'São Paulo',
            bairro: 'Centro',
            observacao: 'Endereço será confirmado no chat',
          },
        },
        token,
      );

      setRequestStatus('success');
      setRequestMessage('Solicitação enviada com sucesso. Aguarde a confirmação do profissional.');
    } catch (error) {
      setRequestStatus('error');
      setRequestMessage(getApiErrorMessage(error));
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="bg-[#F8FAFC] text-[#1E293B] font-sans min-h-screen pb-20 lg:pb-0">
      {/* Header */}
      <header className="bg-white border-b border-gray-100 sticky top-0 z-50">
        <div className="max-w-7xl mx-auto px-4 h-16 flex items-center justify-between">
          <div className="flex items-center gap-4">
            <Link href="/busca" className="p-2 hover:bg-gray-100 rounded-full transition-colors text-slate-600">
              <svg className="h-6 w-6" fill="none" stroke="currentColor" viewBox="0 0 24 24" xmlns="http://www.w3.org/2000/svg">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M10 19l-7-7m0 0l7-7m-7 7h18"></path>
              </svg>
            </Link>
            <h1 className="text-xl font-bold text-gray-800">Perfil Profissional</h1>
          </div>
          <button aria-label="Compartilhar" className="p-2 hover:bg-gray-100 rounded-full transition-colors text-slate-600">
            <svg className="h-6 w-6" fill="none" stroke="currentColor" viewBox="0 0 24 24" xmlns="http://www.w3.org/2000/svg">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M8.684 13.342C8.886 12.938 9 12.482 9 12c0-.482-.114-.938-.316-1.342m0 2.684a3 3 0 110-2.684m0 2.684l6.632 3.316m-6.632-6l6.632-3.316m0 0a3 3 0 105.367-2.684 3 3 0 00-5.367 2.684zm0 9.316a3 3 0 105.368 2.684 3 3 0 00-5.368-2.684z"></path>
            </svg>
          </button>
        </div>
      </header>

      <main className="max-w-7xl mx-auto px-4 py-8">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">

          {/* Profile Column */}
          <section className="lg:col-span-5 space-y-8">
            {/* Profile Identity Card */}
            <div className="bg-white p-8 rounded-3xl shadow-sm border border-gray-100 text-center">
              <div className="relative w-40 h-40 mx-auto mb-6">
                <div className="w-full h-full rounded-full border-4 border-primary-DEFAULT/20 p-1">
                  <img src="https://lh3.googleusercontent.com/aida-public/AB6AXuBVfjjXpfZUmUasAadRRAka0_YMq8WKYhAT18lb_4ceWtYkmQJf8S9PrdL_i2_7tL8QjQ2HzaMhO2NVFhPG5CbVUyL8qJztV5eCAq14hnJPJqIlsgz_aawIc4UAlqePOirMHDUnBhl4w03XRtCNLURJ9jiORjsCDktpFyEola7GMiqhWIbzIIY5_CWxybhxv98z4b2ccivOgHp3Gm6mJoWnJsveLFLc4Phtt6imEINmcM_iuwlBVbB_Mw71sXJ96_jhEKAavfdhcVk" alt="Dr. Ricardo Silva" className="w-full h-full object-cover rounded-full" />
                </div>
                {/* Verified Badge */}
                <div className="absolute bottom-2 right-2 bg-primary-DEFAULT p-1.5 rounded-full border-4 border-white">
                  <svg className="h-4 w-4 text-white" fill="currentColor" viewBox="0 0 20 20" xmlns="http://www.w3.org/2000/svg">
                    <path fillRule="evenodd" d="M6.267 3.455a3.066 3.066 0 001.745-.723 3.066 3.066 0 013.976 0 3.066 3.066 0 001.745.723 3.066 3.066 0 012.812 2.812c.051.64.304 1.24.723 1.745a3.066 3.066 0 010 3.976 3.066 3.066 0 00-.723 1.745 3.066 3.066 0 01-2.812 2.812 3.066 3.066 0 00-1.745.723 3.066 3.066 0 01-3.976 0 3.066 3.066 0 00-1.745-.723 3.066 3.066 0 01-2.812-2.812 3.066 3.066 0 00-.723-1.745 3.066 3.066 0 010-3.976 3.066 3.066 0 00.723-1.745 3.066 3.066 0 012.812-2.812zm7.44 5.252a1 1 0 00-1.414-1.414L9 10.586 7.707 9.293a1 1 0 00-1.414 1.414l2 2a1 1 0 001.414 0l4-4z" clipRule="evenodd"></path>
                  </svg>
                </div>
              </div>
              <h2 className="text-3xl font-extrabold text-slate-800">Dr. Ricardo Silva</h2>
              <p className="text-slate-500 font-medium mt-1">Fisioterapeuta Esportivo</p>
              <div className="inline-block mt-4 px-4 py-1.5 bg-[#E0FDFC] text-[#00A594] rounded-full text-sm font-semibold border border-primary-DEFAULT/20">
                CREFITO Verificado • SP-123456
              </div>

              {/* Stats Grid */}
              <div className="grid grid-cols-3 gap-3 mt-8">
                <div className="bg-white border border-gray-100 p-4 rounded-2xl shadow-sm">
                  <div className="flex justify-center text-primary-DEFAULT mb-1">
                    <svg className="h-6 w-6" fill="currentColor" viewBox="0 0 20 20" xmlns="http://www.w3.org/2000/svg"><path d="M9.049 2.927c.3-.921 1.603-.921 1.902 0l1.07 3.292a1 1 0 00.95.69h3.462c.969 0 1.371 1.24.588 1.81l-2.8 2.034a1 1 0 00-.364 1.118l1.07 3.292c.3.921-.755 1.688-1.54 1.118l-2.8-2.034a1 1 0 00-1.175 0l-2.8 2.034c-.784.57-1.838-.197-1.539-1.118l1.07-3.292a1 1 0 00-.364-1.118L2.98 8.72c-.783-.57-.38-1.81.588-1.81h3.461a1 1 0 00.951-.69l1.07-3.292z"></path></svg>
                  </div>
                  <div className="text-xl font-bold">4.9</div>
                  <div className="text-[10px] font-bold text-slate-400 uppercase tracking-widest">Avaliação</div>
                </div>
                <div className="bg-white border border-gray-100 p-4 rounded-2xl shadow-sm">
                  <div className="flex justify-center text-primary-DEFAULT mb-1">
                    <svg className="h-6 w-6" fill="none" stroke="currentColor" viewBox="0 0 24 24" xmlns="http://www.w3.org/2000/svg"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M19 21V5a2 2 0 00-2-2H7a2 2 0 00-2 2v16m14 0h2m-2 0h-5m-9 0H3m2 0h5M9 7h1m-1 4h1m4-10V4m0 10V4m0 4h1m-1 4h1m-1 4h1m-1 4h1"></path></svg>
                  </div>
                  <div className="text-xl font-bold">12a</div>
                  <div className="text-[10px] font-bold text-slate-400 uppercase tracking-widest">Exp.</div>
                </div>
                <div className="bg-white border border-gray-100 p-4 rounded-2xl shadow-sm">
                  <div className="flex justify-center text-primary-DEFAULT mb-1">
                    <svg className="h-6 w-6" fill="none" stroke="currentColor" viewBox="0 0 24 24" xmlns="http://www.w3.org/2000/svg"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M12 4.354a4 4 0 110 5.292M15 21H3v-1a6 6 0 0112 0v1zm0 0h6v-1a6 6 0 00-9-5.197M13 7a4 4 0 11-8 0 4 4 0 018 0z"></path></svg>
                  </div>
                  <div className="text-xl font-bold">+500</div>
                  <div className="text-[10px] font-bold text-slate-400 uppercase tracking-widest">Pacientes</div>
                </div>
              </div>
            </div>

            {/* Bio Section */}
            <div className="space-y-4">
              <h3 className="text-2xl font-bold text-slate-800">Sobre o Profissional</h3>
              <p className="text-slate-600 leading-relaxed text-lg">
                Especialista em reabilitação funcional e performance esportiva. Com mais de uma década de experiência, utilizo técnicas avançadas para acelerar a recuperação de atletas e entusiastas do esporte.
              </p>
            </div>
          </section>

          {/* Scheduling Column */}
          <section className="lg:col-span-7 bg-white rounded-3xl p-8 shadow-sm border border-gray-100">
            {/* Date Selection */}
            <div className="mb-10">
              <div className="flex justify-between items-center mb-6">
                <h3 className="text-2xl font-bold text-slate-800">Escolha uma data</h3>
                <span className="text-primary-DEFAULT font-semibold cursor-pointer">Novembro</span>
              </div>
              <div className="flex gap-4 overflow-x-auto pb-4 scrollbar-hide">
                {/* Active Day */}
                <div className="shrink-0 w-20 h-28 bg-primary-DEFAULT rounded-3xl flex flex-col items-center justify-center text-white shadow-lg shadow-primary-DEFAULT/30 cursor-pointer transition-transform hover:-translate-y-1">
                  <span className="text-xs font-bold uppercase tracking-wider mb-1">Seg</span>
                  <span className="text-2xl font-black">18</span>
                </div>
                {/* Other Days */}
                <div className="shrink-0 w-20 h-28 border border-gray-100 bg-gray-50 rounded-3xl flex flex-col items-center justify-center text-slate-800 cursor-pointer transition-transform hover:-translate-y-1 hover:border-primary-DEFAULT">
                  <span className="text-xs font-bold uppercase tracking-wider mb-1 text-slate-400">Ter</span>
                  <span className="text-2xl font-bold">19</span>
                </div>
                <div className="shrink-0 w-20 h-28 border border-gray-100 bg-gray-50 rounded-3xl flex flex-col items-center justify-center text-slate-800 cursor-pointer transition-transform hover:-translate-y-1 hover:border-primary-DEFAULT">
                  <span className="text-xs font-bold uppercase tracking-wider mb-1 text-slate-400">Qua</span>
                  <span className="text-2xl font-bold">20</span>
                </div>
                <div className="shrink-0 w-20 h-28 border border-gray-100 bg-gray-50 rounded-3xl flex flex-col items-center justify-center text-slate-800 cursor-pointer transition-transform hover:-translate-y-1 hover:border-primary-DEFAULT">
                  <span className="text-xs font-bold uppercase tracking-wider mb-1 text-slate-400">Qui</span>
                  <span className="text-2xl font-bold">21</span>
                </div>
                <div className="shrink-0 w-20 h-28 border border-gray-100 bg-gray-50 rounded-3xl flex flex-col items-center justify-center text-slate-800 cursor-pointer transition-transform hover:-translate-y-1 hover:border-primary-DEFAULT">
                  <span className="text-xs font-bold uppercase tracking-wider mb-1 text-slate-400">Sex</span>
                  <span className="text-2xl font-bold">22</span>
                </div>
                <div className="shrink-0 w-20 h-28 border border-gray-100 bg-gray-50 rounded-3xl flex flex-col items-center justify-center text-slate-800 cursor-pointer transition-transform hover:-translate-y-1 hover:border-primary-DEFAULT">
                  <span className="text-xs font-bold uppercase tracking-wider mb-1 text-slate-400">Sab</span>
                  <span className="text-2xl font-bold">23</span>
                </div>
              </div>
            </div>

            {/* Available Times */}
            <div className="mb-10">
              <h3 className="text-2xl font-bold text-slate-800 mb-6">Horários disponíveis</h3>
              <div className="grid grid-cols-2 sm:grid-cols-3 gap-4">
                {times.map((item, idx) => (
                  <button
                    key={idx}
                    onClick={() => !item.disabled && setSelectedTime(item.time)}
                    className={`py-4 rounded-2xl font-bold transition-all ${item.disabled
                        ? 'border border-gray-200 bg-gray-50 text-slate-300 cursor-not-allowed'
                        : selectedTime === item.time
                          ? 'border-2 border-primary-DEFAULT bg-primary-DEFAULT/10 text-slate-800'
                          : 'border border-gray-200 text-slate-700 hover:border-primary-DEFAULT hover:bg-soft-blue'
                      }`}
                  >
                    {item.time}
                  </button>
                ))}
              </div>
            </div>

            {/* Chat Notification Alert */}
            <div className="bg-gray-50 border border-gray-100 rounded-2xl p-4 flex gap-4 mb-8">
              <div className="bg-primary-DEFAULT/20 p-2 rounded-xl h-fit">
                <svg className="h-6 w-6 text-[#00A594]" fill="currentColor" viewBox="0 0 24 24" xmlns="http://www.w3.org/2000/svg">
                  <path d="M20 2H4c-1.1 0-2 .9-2 2v18l4-4h14c1.1 0 2-.9 2-2V4c0-1.1-.9-2-2-2z"></path>
                </svg>
              </div>
              <div>
                <p className="text-sm text-slate-700 font-semibold leading-snug">O profissional confirmará via chat.</p>
                <p className="text-xs text-slate-500 mt-1">Sua solicitação será enviada diretamente para o especialista para alinhamento final.</p>
              </div>
            </div>

            {/* CTA Button */}
            {requestStatus !== 'idle' && (
              <div
                className={`mb-4 rounded-2xl px-4 py-3 text-sm font-semibold ${
                  requestStatus === 'success'
                    ? 'bg-emerald-50 text-emerald-700 border border-emerald-200'
                    : 'bg-red-50 text-red-700 border border-red-200'
                }`}
              >
                {requestMessage}
              </div>
            )}

            <button
              onClick={handleCreateAgenda}
              disabled={isSubmitting}
              className="w-full bg-primary-DEFAULT hover:bg-[#00D1BA] disabled:opacity-60 disabled:cursor-not-allowed text-slate-900 font-bold py-5 rounded-3xl flex items-center justify-center gap-3 transition-transform active:scale-[0.98] shadow-lg shadow-primary-DEFAULT/25 text-lg"
            >
              <svg className="h-6 w-6" fill="none" stroke="currentColor" viewBox="0 0 24 24" xmlns="http://www.w3.org/2000/svg">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M8 10h.01M12 10h.01M16 10h.01M9 16H5a2 2 0 01-2-2V6a2 2 0 012-2h14a2 2 0 012 2v8a2 2 0 01-2 2h-5l-5 5v-5z"></path>
              </svg>
              {isSubmitting ? 'Enviando solicitação...' : 'Solicitar Agendamento'}
            </button>
          </section>
        </div>
      </main>

      {/* Bottom Navigation (Mobile) */}
      <nav className="fixed bottom-0 left-0 right-0 bg-white border-t border-gray-100 lg:hidden px-4 py-3 flex justify-around items-center z-50">
        <Link href="/" className="flex flex-col items-center gap-1 text-slate-400 hover:text-gray-600 transition-colors">
          <svg className="h-6 w-6" fill="none" stroke="currentColor" viewBox="0 0 24 24" xmlns="http://www.w3.org/2000/svg">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M3 12l2-2m0 0l7-7 7 7M5 10v10a1 1 0 001 1h3m10-11l2 2m-2-2v10a1 1 0 01-1 1h-3m-6 0a1 1 0 001-1v-4a1 1 0 011-1h2a1 1 0 011 1v4a1 1 0 001 1m-6 0h6"></path>
          </svg>
          <span className="text-[10px] font-bold uppercase tracking-wider">Início</span>
        </Link>
        <Link href="/busca" className="flex flex-col items-center gap-1 text-slate-400 hover:text-gray-600 transition-colors">
          <svg className="h-6 w-6" fill="none" stroke="currentColor" viewBox="0 0 24 24" xmlns="http://www.w3.org/2000/svg">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z"></path>
          </svg>
          <span className="text-[10px] font-bold uppercase tracking-wider">Busca</span>
        </Link>
        <Link href="/agendamento" className="flex flex-col items-center gap-1 text-primary-DEFAULT">
          <svg className="h-6 w-6" fill="none" stroke="currentColor" viewBox="0 0 24 24" xmlns="http://www.w3.org/2000/svg">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M8 7V3m8 4V3m-9 8h10M5 21h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v12a2 2 0 002 2z"></path>
          </svg>
          <span className="text-[10px] font-bold uppercase tracking-wider">Agenda</span>
        </Link>
        <Link href="/perfil" className="flex flex-col items-center gap-1 text-slate-400 hover:text-gray-600 transition-colors">
          <svg className="h-6 w-6" fill="none" stroke="currentColor" viewBox="0 0 24 24" xmlns="http://www.w3.org/2000/svg">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M16 7a4 4 0 11-8 0 4 4 0 018 0zM12 14a7 7 0 00-7 7h14a7 7 0 00-7-7z"></path>
          </svg>
          <span className="text-[10px] font-bold uppercase tracking-wider">Perfil</span>
        </Link>
      </nav>
    </div>
  );
}
