"use client";

import { DashboardSidebar } from "@/components/dashboard/organisms/DashboardSidebar";

export default function DashboardLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <div className="flex bg-neutral-surface min-h-screen text-neutral-text-strong font-sans antialiased">
      <DashboardSidebar />
      <main className="ml-64 p-8 w-full">
        {children}
      </main>
    </div>
  );
}
