export function ProfessionalCardSkeleton() {
  return (
    <div className="bg-neutral-canvas rounded-2xl border border-neutral-border p-5 flex flex-col sm:flex-row gap-6 animate-pulse">
      <div className="w-full sm:w-32 h-32 shrink-0 bg-neutral-border rounded-xl" />
      <div className="flex-1 space-y-3">
        <div className="h-5 bg-neutral-border rounded w-1/2" />
        <div className="h-4 bg-neutral-border rounded w-1/3" />
        <div className="h-4 bg-neutral-border rounded w-1/4" />
        <div className="flex gap-4 mt-4">
          <div className="h-10 bg-neutral-border rounded-lg w-28" />
          <div className="h-10 bg-neutral-border rounded-lg w-28" />
        </div>
      </div>
    </div>
  );
}
