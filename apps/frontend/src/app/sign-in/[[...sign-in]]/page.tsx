import { SignIn } from '@clerk/nextjs';

export default function SignInPage() {
  return (
    <main className="min-h-screen flex items-center justify-center bg-[#f8fafc] px-4 py-10">
      <SignIn routing="path" path="/sign-in" signUpUrl="/sign-up" afterSignInUrl="/auth-redirect" />
    </main>
  );
}
