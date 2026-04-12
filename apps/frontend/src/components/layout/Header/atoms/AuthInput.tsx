type AuthInputProps = {
  id: string;
  label: string;
  type: "text" | "email" | "password";
};

export function AuthInput({ id, label, type }: AuthInputProps) {
  return (
    <label htmlFor={id} className="flex flex-col gap-2 text-sm font-medium text-neutral-text-strong">
      {label}
      <input
        id={id}
        name={id}
        type={type}
        className="w-full rounded-xl border border-neutral-border bg-neutral-canvas px-4 py-3 text-neutral-text-strong outline-none transition-colors focus:border-brand-primary"
      />
    </label>
  );
}
