import Link from "next/link";
import Image from "next/image";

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
        <div className="h-10 w-10 relative rounded-full overflow-hidden bg-neutral-border">
          <Image 
            src="https://lh3.googleusercontent.com/aida-public/AB6AXuAzSU30lMcl4WaemE8koIWvHRQfHiRxOVhEO2xHAPNXA87LbfUb4EkQXXfhjw0GPTBNb4yclsfswaSQop0CXBpP8rB_TeGdO35tIvpKWlIQf6YwA_Y23d2_nxD2LpDxJu66QTL2BjS__tzGpgaTgIAHJ1spmEQLJA3G3CmjYtCmJ4ccVBUG8WeSsS2Qqb3Jyzmq0gMw_ybCTFK1z2jNrcSaes44ylAyNwCli6nCK_1HonVafzZu338_ymBcEXWpbyiLBfnJP0TLIFqj" 
            alt="Avatar do fisioterapeuta" 
            fill
            className="object-cover"
          />
        </div>
      </div>
    </header>
  );
}
