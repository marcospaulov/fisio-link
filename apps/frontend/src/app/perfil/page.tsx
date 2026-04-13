import Link from "next/link";

import Footer from "@/components/layout/Footer";
import Header from "@/components/layout/Header";
import { PROFILE_CONTENT } from "@/consts/perfil";

export default function Perfil() {
  return (
    <>
      <Header />
      <main className="max-w-3xl mx-auto px-4 sm:px-6 lg:px-8 py-16 w-full">
        <div className="bg-neutral-canvas border border-neutral-border rounded-xl p-8 text-center space-y-4">
          <h1 className="text-2xl font-bold text-neutral-text-strong">{PROFILE_CONTENT.states.notFound}</h1>
          <p className="text-neutral-text-muted">Selecione um profissional na busca para abrir o perfil por ID.</p>
          <Link href="/search" className="text-brand-primary font-bold hover:underline">
            {PROFILE_CONTENT.states.backToSearch}
          </Link>
        </div>
      </main>
      <Footer />
    </>
  );
}
