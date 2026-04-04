import Link from "next/link";

export default function Footer() {
  return (
    <footer className="bg-neutral-surface py-12 border-t border-neutral-border mt-auto">
      <div className="container mx-auto px-6">
        <div className="flex flex-col md:flex-row justify-between items-center gap-8">
          <div className="flex flex-col items-center md:items-start">
            <span className="text-xl font-bold text-brand-primary mb-2">FisioLink</span>
            <p className="text-neutral-text-muted text-sm">© 2026 FisioLink. Todos os direitos reservados.</p>
          </div>
          
          <div className="flex gap-8 text-sm font-medium text-neutral-text-strong">
            <Link href="/" className="hover:text-brand-primary transition-colors">Termos de Uso</Link>
            <Link href="/" className="hover:text-brand-primary transition-colors">Privacidade</Link>
            <Link href="/" className="hover:text-brand-primary transition-colors">Ajuda</Link>
            <Link href="/" className="hover:text-brand-primary transition-colors">Contato</Link>
          </div>
          
          <div className="flex gap-4">
            <a href="#" className="w-10 h-10 rounded-full bg-neutral-canvas border border-neutral-border flex items-center justify-center text-neutral-text-muted hover:text-brand-primary hover:border-brand-primary transition-all shadow-sm">
              <span className="material-symbols-outlined">share</span>
            </a>
          </div>
        </div>
      </div>
    </footer>
  );
}
