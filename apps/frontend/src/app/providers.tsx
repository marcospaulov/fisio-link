"use client";

import { ClerkProvider } from "@clerk/nextjs";
import { AuthProvider } from "./auth-provider";

export default function Providers({ children }: { children: React.ReactNode }) {
  const configuredPublishableKey = process.env.NEXT_PUBLIC_CLERK_PUBLISHABLE_KEY
    ?.replace(/\\r|\\n/g, '')
    ?.trim();
  const publishableKey = configuredPublishableKey || "pk_test_build_placeholder";

  if (!configuredPublishableKey) {
    console.warn(
      "NEXT_PUBLIC_CLERK_PUBLISHABLE_KEY nao definido. Configure essa variavel na Vercel para autenticar com Clerk.",
    );
  }

  return (
    <ClerkProvider publishableKey={publishableKey}>
      <AuthProvider>{children}</AuthProvider>
    </ClerkProvider>
  );
}
