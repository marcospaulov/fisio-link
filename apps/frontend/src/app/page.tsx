import { Suspense } from 'react';

export const dynamic = 'force-dynamic';

async function HealthCheck() {
  try {
    const res = await fetch(`${process.env.NEXT_PUBLIC_API_URL}/health`, { 
      cache: 'no-store',
      next: { revalidate: 0 } 
    });
    
    if (!res.ok) {
      throw new Error(`API returned ${res.status}`);
    }
    
    const data = await res.json();
    return <p className="text-emerald-500 font-bold">API Status: {data.status}</p>;
  } catch (error) {
    console.error('HealthCheck Failed:', error);
    return <p className="text-red-500 font-bold">API Status: Indisponível</p>;
  }
}

export default function Home() {
  return (
    <main className="flex min-h-screen flex-col items-center justify-center bg-slate-50 p-24">
      <div className="rounded-2xl border border-slate-200 bg-white p-8 text-center shadow-md">
        <h1 className="text-3xl font-bold text-teal-500 mb-4">FisioLink</h1>
        <p className="text-slate-600 mb-6">Plataforma de Fisioterapia Domiciliar</p>
        <Suspense fallback={<p className="text-slate-400">Checando API...</p>}>
          <HealthCheck />
        </Suspense>
      </div>
    </main>
  );
}
