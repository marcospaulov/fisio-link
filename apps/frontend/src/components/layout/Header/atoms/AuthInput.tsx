import { type ComponentProps } from "react";

type AuthInputProps = ComponentProps<"input"> & {
  label: string;
  error?: string;
};

export function AuthInput({ id, label, error, ref, ...props }: AuthInputProps) {
  const errorId = id ? `${id}-error` : undefined;

  return (
    <label htmlFor={id} className="flex flex-col gap-2 text-sm font-medium text-neutral-text-strong">
      {label}
      <input
        ref={ref}
        id={id}
        {...props}
        aria-invalid={error ? true : undefined}
        aria-describedby={error ? errorId : undefined}
        className="w-full rounded-xl border border-neutral-border bg-neutral-canvas px-4 py-3 text-neutral-text-strong outline-none transition-colors focus:border-brand-primary data-invalid:border-red-500"
        data-invalid={error ? true : undefined}
      />
      {error && (
        <span id={errorId} role="alert" className="text-xs text-red-500">
          {error}
        </span>
      )}
    </label>
  );
}
