import { ClerkProvider } from "@clerk/nextjs";
import { ptBR } from "@clerk/localizations";
import type { Metadata } from "next";
import { Inter, Outfit } from "next/font/google";
import "./globals.css";
import OnboardingCheck from "@/components/auth/OnboardingCheck";

const inter = Inter({
  variable: "--font-inter",
  subsets: ["latin"],
});

const outfit = Outfit({
  variable: "--font-outfit",
  subsets: ["latin"],
});

export const metadata: Metadata = {
  title: "FisioLink",
  description: "Plataforma de fisioterapia domiciliar",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <ClerkProvider 
      localization={ptBR}
      appearance={{
        variables: {
          colorPrimary: "#00E5D1",
          colorBackground: "#FFFFFF",
          colorText: "#1E293B",
          colorInputBackground: "#F8FAFC",
          colorInputText: "#1E293B",
          borderRadius: "12px",
          fontFamily: "var(--font-sans)",
        },
        elements: {
          card: "shadow-premium border-none",
          navbar: "hidden",
          headerTitle: "text-brand-primary font-bold",
          formButtonPrimary: "bg-brand-primary hover:bg-brand-primary-hover transition-all shadow-soft",
          footerActionLink: "text-brand-primary hover:text-brand-primary-hover",
        }
      }}
    >
      <html
        lang="pt-BR"
        className={`${inter.variable} ${outfit.variable} h-full antialiased`}
      >
        <head>
          <link href="https://fonts.googleapis.com/css2?family=Material+Symbols+Outlined:wght,FILL@100..700,0..1&display=swap" rel="stylesheet" />
        </head>
        <body className="min-h-full flex flex-col font-sans bg-background text-foreground">
          <OnboardingCheck />
          {children}
        </body>
      </html>
    </ClerkProvider>
  );
}
