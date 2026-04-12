import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";

import { AuthInput } from "@/components/layout/Header/atoms/AuthInput";
import { useAuthCookie } from "@/hooks/useAuthCookie";
import { AUTH_MOCK_CREDENTIALS } from "@/mocks/auth";
import { HEADER_CONTENT } from "@/consts/header";

const loginSchema = z.object({
    email: z.email({ message: "E-mail inválido" }),
    password: z.string().min(6, { message: "Mínimo de 6 caracteres" }),
});

type LoginFields = z.infer<typeof loginSchema>;

type LoginFormProps = {
    onSubmitSuccess: () => void;
    submitLabel: string;
};

export function LoginForm({ onSubmitSuccess, submitLabel }: LoginFormProps) {
    const { login } = useAuthCookie();
    const {
        register,
        handleSubmit,
        setError,
        formState: { errors, isSubmitting },
    } = useForm<LoginFields>({
        resolver: zodResolver(loginSchema),
    });

    const onSubmit = async (data: LoginFields) => {
        try {
            await login(data);
            onSubmitSuccess();
        } catch (error) {
            const message = error instanceof Error ? error.message : "Falha ao realizar login.";
            setError("root", { message });
        }
    };

    return (
        <form className="space-y-4" onSubmit={handleSubmit(onSubmit)}>
            <AuthInput
                id="email"
                label={HEADER_CONTENT.authModal.fields.email}
                type="email"
                error={errors.email?.message}
                {...register("email")}
            />
            <AuthInput
                id="password"
                label={HEADER_CONTENT.authModal.fields.password}
                type="password"
                error={errors.password?.message}
                {...register("password")}
            />

            {errors.root?.message ? (
                <p className="text-sm text-red-600">{errors.root.message}</p>
            ) : null}

            <div className="rounded-xl border border-neutral-border bg-neutral-surface p-3 text-xs text-neutral-text-muted">
                <p className="font-semibold text-neutral-text-strong">{HEADER_CONTENT.authModal.mockCredentials.title}</p>
                <p>
                    {HEADER_CONTENT.authModal.mockCredentials.pacienteLabel}: {AUTH_MOCK_CREDENTIALS.paciente.email} | {AUTH_MOCK_CREDENTIALS.paciente.password}
                </p>
                <p>
                    {HEADER_CONTENT.authModal.mockCredentials.fisioterapeutaLabel}: {AUTH_MOCK_CREDENTIALS.fisioterapeuta.email} | {AUTH_MOCK_CREDENTIALS.fisioterapeuta.password}
                </p>
            </div>

            <button
                type="submit"
                disabled={isSubmitting}
                className="w-full rounded-xl bg-brand-primary px-5 py-3 text-sm font-bold text-neutral-text-strong transition-colors hover:bg-brand-primary-hover"
            >
                {submitLabel}
            </button>
        </form>
    );
}
