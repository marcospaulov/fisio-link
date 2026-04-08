import { SignUp } from "@clerk/nextjs";

export default function Page() {
  return (
    <div className="flex min-h-screen items-center justify-center bg-neutral-surface py-12 px-4 sm:px-6 lg:px-8">
      <SignUp 
        appearance={{
          elements: {
            rootBox: "mx-auto w-full max-w-md",
            card: "shadow-premium border-none rounded-2xl",
          },
        }}
        signInUrl="/sign-in"
        fallbackRedirectUrl="/cadastro"
      />
    </div>
  );
}
