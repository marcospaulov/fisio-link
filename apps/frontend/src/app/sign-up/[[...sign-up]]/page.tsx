import { SignUp } from '@clerk/nextjs';

export default function SignUpPage() {
  return (
    <main className="min-h-screen flex items-center justify-center bg-[#f8fafc] px-4 py-10">
      <SignUp routing="path" path="/sign-up" signInUrl="/sign-in" afterSignUpUrl="/auth-redirect" />
    </main>
  );
}
