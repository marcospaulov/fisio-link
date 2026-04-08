import Link from "next/link";
import { UserButton, Show, SignInButton } from "@clerk/nextjs";

export default function Header() {
  return (
    <header className="bg-brand-glass backdrop-blur-md border-b border-neutral-border flex justify-between items-center h-16 px-8 w-full sticky top-0 z-50">
      <div className="flex items-center gap-8">
        <Link href="/" className="text-2xl font-bold tracking-tight text-brand-primary">
          FisioLink
        </Link>
        
        <nav className="hidden md:flex items-center gap-6 text-sm font-medium">
          <Link href="/" className="text-brand-primary border-b-2 border-brand-primary pb-2 transition-colors">
            Início
          </Link>
          <Link href="/dashboard" className="text-neutral-text-muted hover:text-brand-primary transition-colors">
            Agenda
          </Link>
          <Link href="/dashboard" className="text-neutral-text-muted hover:text-brand-primary transition-colors">
            Mensagens
          </Link>
          <Link href="/perfil" className="text-neutral-text-muted hover:text-brand-primary transition-colors">
            Perfil
          </Link>
        </nav>
      </div>
      
      <div className="flex items-center gap-4">
        <button className="p-2 text-neutral-text-muted hover:bg-neutral-surface rounded-full transition-colors flex items-center justify-center">
          <span className="material-symbols-outlined">notifications</span>
        </button>
        
        <Show when="signed-in">
          <UserButton 
            appearance={{
              elements: {
                userButtonAvatarBox: "h-10 w-10 border border-neutral-border",
                userButtonPopoverCard: "bg-surface border border-neutral-border shadow-xl",
              }
            }}
          />
        </Show>
        
        <Show when="signed-out">
          <SignInButton mode="modal" forceRedirectUrl="/cadastro">
            <button className="px-4 py-2 text-sm font-semibold text-white bg-brand-primary hover:bg-brand-primary/90 rounded-lg transition-all shadow-sm">
              Entrar
            </button>
          </SignInButton>
        </Show>
      </div>
    </header>
  );
}
