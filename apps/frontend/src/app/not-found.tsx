import Link from "next/link";
import { ArrowLeft } from "lucide-react";
import Header from "@/components/layout/Header";
import Footer from "@/components/layout/Footer";

export default function NotFound() {
    return (
        <div className="min-h-screen flex flex-col">
            <Header />
            <main className="flex-1 flex flex-col items-center justify-center p-8 text-center bg-neutral-surface">
                <div className="max-w-md space-y-6">
                    <h1 className="text-9xl font-black text-brand-primary/20">404</h1>
                    <h2 className="text-3xl font-extrabold text-neutral-text-strong tracking-tight">
                        Página não encontrada
                    </h2>
                    <p className="text-neutral-text-muted leading-relaxed">
                        Parece que a página que você está procurando (ou o seu histórico) não existe ou foi movida.
                    </p>
                    <div className="pt-4 flex justify-center">
                        <Link
                            href="/"
                            className="inline-flex items-center gap-2 rounded-xl bg-brand-primary px-6 py-3 font-bold text-neutral-text-strong transition-colors hover:bg-brand-primary-hover"
                        >
                            <ArrowLeft size={20} />
                            Voltar para o Início
                        </Link>
                    </div>
                </div>
            </main>
            <Footer />
        </div>
    );
}