import { useMemo, useState } from "react";
import { z } from "zod";

import { AuthInput } from "@/components/layout/Header/atoms/AuthInput";
import { UserRole } from "@/dtos";
import { useAuthCookie } from "@/hooks/useAuthCookie";
import { HEADER_CONTENT } from "@/consts/header";

const accountSchema = z.object({
    name: z.string().min(2, { message: "Mínimo de 2 caracteres" }),
    email: z.email({ message: "E-mail inválido" }),
    password: z.string().min(6, { message: "Mínimo de 6 caracteres" }),
    role: z.nativeEnum(UserRole),
});

const pacienteSchema = z.object({
    cpf: z.string().min(11, { message: "CPF invalido" }),
    convenio: z.string().optional(),
    cuidados: z.string().optional(),
});

const fisioterapeutaSchema = z.object({
    crefito: z.string().min(3, { message: "Informe o CREFITO" }),
    especialidade: z.string().min(2, { message: "Selecione uma especialidade" }),
    raioAtendimento: z.number().min(1, { message: "Raio minimo de 1 km" }),
    valorSessao: z.string().min(1, { message: "Informe o valor da sessao" }),
});

const enderecoSchema = z.object({
    cep: z.string().min(8, { message: "CEP invalido" }),
    rua: z.string().min(2, { message: "Informe a rua" }),
    numero: z.string().min(1, { message: "Informe o numero" }),
    bairro: z.string().min(2, { message: "Informe o bairro" }),
    cidade: z.string().min(2, { message: "Informe a cidade" }),
    estado: z.string().min(2, { message: "Informe o estado" }),
    complemento: z.string().optional(),
});

type RegisterFields = {
    name: string;
    email: string;
    password: string;
    role: UserRole;
    cpf: string;
    convenio: string;
    cuidados: string;
    crefito: string;
    especialidade: string;
    raioAtendimento: number;
    valorSessao: string;
    cep: string;
    rua: string;
    numero: string;
    bairro: string;
    cidade: string;
    estado: string;
    complemento: string;
};

const STEP_COUNT = 4;

const INITIAL_FORM: RegisterFields = {
    name: "",
    email: "",
    password: "",
    role: UserRole.PACIENTE,
    cpf: "",
    convenio: "",
    cuidados: "",
    crefito: "",
    especialidade: "",
    raioAtendimento: 25,
    valorSessao: "",
    cep: "",
    rua: "",
    numero: "",
    bairro: "",
    cidade: "",
    estado: "",
    complemento: "",
};

type RegisterFormProps = {
    onSubmitSuccess: () => void;
    submitLabel: string;
};

export function RegisterForm({ onSubmitSuccess, submitLabel }: RegisterFormProps) {
    const { register: registerUser } = useAuthCookie();
    const [step, setStep] = useState(1);
    const [formData, setFormData] = useState<RegisterFields>(INITIAL_FORM);
    const [errorMessage, setErrorMessage] = useState<string | null>(null);
    const [isSubmitting, setIsSubmitting] = useState(false);

    const stepLabels = HEADER_CONTENT.authModal.stepper;
    const formFields = HEADER_CONTENT.authModal.fields;
    const roleLabels = HEADER_CONTENT.authModal.roles;

    const isPaciente = formData.role === UserRole.PACIENTE;
    const currentStepLabel = useMemo(() => {
        if (step === 1) return stepLabels.account;
        if (step === 2) return stepLabels.profile;
        if (step === 3) return stepLabels.address;
        return stepLabels.review;
    }, [step, stepLabels.account, stepLabels.profile, stepLabels.address, stepLabels.review]);

    const updateField = <K extends keyof RegisterFields>(field: K, value: RegisterFields[K]) => {
        setFormData((current) => ({ ...current, [field]: value }));
    };

    const validateCurrentStep = () => {
        if (step === 1) {
            const parsed = accountSchema.safeParse({
                name: formData.name,
                email: formData.email,
                password: formData.password,
                role: formData.role,
            });

            if (!parsed.success) {
                setErrorMessage(parsed.error.issues[0]?.message || "Dados invalidos na etapa de conta.");
                return false;
            }
        }

        if (step === 2) {
            if (isPaciente) {
                const parsed = pacienteSchema.safeParse({
                    cpf: formData.cpf.replace(/\D/g, ""),
                    convenio: formData.convenio,
                    cuidados: formData.cuidados,
                });

                if (!parsed.success) {
                    setErrorMessage(parsed.error.issues[0]?.message || "Dados invalidos do paciente.");
                    return false;
                }
            } else {
                const parsed = fisioterapeutaSchema.safeParse({
                    crefito: formData.crefito,
                    especialidade: formData.especialidade,
                    raioAtendimento: formData.raioAtendimento,
                    valorSessao: formData.valorSessao,
                });

                if (!parsed.success) {
                    setErrorMessage(parsed.error.issues[0]?.message || "Dados invalidos do profissional.");
                    return false;
                }
            }
        }

        if (step === 3) {
            const parsed = enderecoSchema.safeParse(formData);
            if (!parsed.success) {
                setErrorMessage(parsed.error.issues[0]?.message || "Endereco invalido.");
                return false;
            }
        }

        setErrorMessage(null);
        return true;
    };

    const onNext = () => {
        if (!validateCurrentStep()) {
            return;
        }

        setStep((current) => Math.min(current + 1, STEP_COUNT));
    };

    const onBack = () => {
        setErrorMessage(null);
        setStep((current) => Math.max(current - 1, 1));
    };

    const handleCepBlur = async () => {
        const cep = formData.cep.replace(/\D/g, "");
        if (cep.length !== 8) {
            return;
        }

        try {
            const response = await fetch(`https://viacep.com.br/ws/${cep}/json/`);
            const data = (await response.json()) as {
                erro?: boolean;
                logradouro?: string;
                bairro?: string;
                localidade?: string;
                uf?: string;
            };

            if (!data.erro) {
                setFormData((current) => ({
                    ...current,
                    rua: data.logradouro || current.rua,
                    bairro: data.bairro || current.bairro,
                    cidade: data.localidade || current.cidade,
                    estado: data.uf || current.estado,
                }));
            }
        } catch {
            setErrorMessage("Nao foi possivel consultar o CEP.");
        }
    };

    const onSubmit = async () => {
        if (!validateCurrentStep()) {
            return;
        }

        setIsSubmitting(true);
        try {
            await registerUser({
                name: formData.name,
                email: formData.email,
                password: formData.password,
                role: formData.role,
                cpf: isPaciente ? formData.cpf : undefined,
                convenio: isPaciente ? formData.convenio : undefined,
                cuidados: isPaciente ? formData.cuidados : undefined,
                crefito: isPaciente ? undefined : formData.crefito,
                especialidade: isPaciente ? undefined : formData.especialidade,
                raioAtendimento: isPaciente ? undefined : formData.raioAtendimento,
                valorSessao: isPaciente ? undefined : formData.valorSessao,
                endereco: {
                    cep: formData.cep,
                    rua: formData.rua,
                    numero: formData.numero,
                    bairro: formData.bairro,
                    cidade: formData.cidade,
                    estado: formData.estado,
                    complemento: formData.complemento,
                },
            });
            onSubmitSuccess();
        } catch (error) {
            setErrorMessage(error instanceof Error ? error.message : "Falha ao realizar cadastro.");
        } finally {
            setIsSubmitting(false);
        }
    };

    const renderStep = () => {
        if (step === 1) {
            return (
                <>
                    <AuthInput
                        id="name"
                        label={formFields.name}
                        type="text"
                        value={formData.name}
                        onChange={(event) => updateField("name", event.target.value)}
                    />
                    <AuthInput
                        id="email"
                        label={formFields.email}
                        type="email"
                        value={formData.email}
                        onChange={(event) => updateField("email", event.target.value)}
                    />
                    <AuthInput
                        id="password"
                        label={formFields.password}
                        type="password"
                        value={formData.password}
                        onChange={(event) => updateField("password", event.target.value)}
                    />

                    <label htmlFor="role" className="flex flex-col gap-2 text-sm font-medium text-neutral-text-strong">
                        {formFields.role}
                        <select
                            id="role"
                            value={formData.role}
                            onChange={(event) => updateField("role", event.target.value as RegisterFields["role"])}
                            className="w-full rounded-xl border border-neutral-border bg-neutral-canvas px-4 py-3 text-neutral-text-strong outline-none transition-colors focus:border-brand-primary"
                        >
                            <option value={UserRole.PACIENTE}>{roleLabels.paciente}</option>
                            <option value={UserRole.FISIOTERAPEUTA}>{roleLabels.fisioterapeuta}</option>
                        </select>
                    </label>
                </>
            );
        }

        if (step === 2 && isPaciente) {
            return (
                <>
                    <AuthInput
                        id="cpf"
                        label={formFields.cpf}
                        type="text"
                        value={formData.cpf}
                        onChange={(event) => updateField("cpf", event.target.value)}
                    />
                    <AuthInput
                        id="convenio"
                        label={formFields.convenio}
                        type="text"
                        value={formData.convenio}
                        onChange={(event) => updateField("convenio", event.target.value)}
                    />
                    <label htmlFor="cuidados" className="flex flex-col gap-2 text-sm font-medium text-neutral-text-strong">
                        {formFields.cuidados}
                        <textarea
                            id="cuidados"
                            rows={3}
                            value={formData.cuidados}
                            onChange={(event) => updateField("cuidados", event.target.value)}
                            className="w-full rounded-xl border border-neutral-border bg-neutral-canvas px-4 py-3 text-neutral-text-strong outline-none transition-colors focus:border-brand-primary"
                        />
                    </label>
                </>
            );
        }

        if (step === 2) {
            return (
                <>
                    <AuthInput
                        id="crefito"
                        label={formFields.crefito}
                        type="text"
                        value={formData.crefito}
                        onChange={(event) => updateField("crefito", event.target.value)}
                    />

                    <label htmlFor="especialidade" className="flex flex-col gap-2 text-sm font-medium text-neutral-text-strong">
                        {formFields.especialidade}
                        <select
                            id="especialidade"
                            value={formData.especialidade}
                            onChange={(event) => updateField("especialidade", event.target.value)}
                            className="w-full rounded-xl border border-neutral-border bg-neutral-canvas px-4 py-3 text-neutral-text-strong outline-none transition-colors focus:border-brand-primary"
                        >
                            <option value="">Selecione</option>
                            <option value="traumato-ortopedia">Traumato-Ortopedia</option>
                            <option value="neurofuncional">Neurofuncional</option>
                            <option value="respiratoria">Respiratoria</option>
                            <option value="geriatria">Geriatria</option>
                            <option value="pediatria">Pediatria</option>
                            <option value="esportiva">Esportiva</option>
                            <option value="outra">Outra</option>
                        </select>
                    </label>

                    <label htmlFor="raioAtendimento" className="flex flex-col gap-2 text-sm font-medium text-neutral-text-strong">
                        {formFields.raioAtendimento}
                        <input
                            id="raioAtendimento"
                            type="range"
                            min={1}
                            max={100}
                            value={formData.raioAtendimento}
                            onChange={(event) => updateField("raioAtendimento", Number(event.target.value))}
                            className="w-full accent-brand-primary"
                        />
                        <span className="text-xs text-neutral-text-muted">{formData.raioAtendimento} km</span>
                    </label>

                    <AuthInput
                        id="valorSessao"
                        label={formFields.valorSessao}
                        type="text"
                        value={formData.valorSessao}
                        onChange={(event) => updateField("valorSessao", event.target.value)}
                    />
                </>
            );
        }

        if (step === 3) {
            return (
                <>
                    <AuthInput
                        id="cep"
                        label={formFields.cep}
                        type="text"
                        value={formData.cep}
                        onChange={(event) => updateField("cep", event.target.value)}
                        onBlur={handleCepBlur}
                    />
                    <AuthInput
                        id="rua"
                        label={formFields.rua}
                        type="text"
                        value={formData.rua}
                        onChange={(event) => updateField("rua", event.target.value)}
                    />
                    <AuthInput
                        id="numero"
                        label={formFields.numero}
                        type="text"
                        value={formData.numero}
                        onChange={(event) => updateField("numero", event.target.value)}
                    />
                    <AuthInput
                        id="bairro"
                        label={formFields.bairro}
                        type="text"
                        value={formData.bairro}
                        onChange={(event) => updateField("bairro", event.target.value)}
                    />
                    <AuthInput
                        id="cidade"
                        label={formFields.cidade}
                        type="text"
                        value={formData.cidade}
                        onChange={(event) => updateField("cidade", event.target.value)}
                    />
                    <AuthInput
                        id="estado"
                        label={formFields.estado}
                        type="text"
                        value={formData.estado}
                        onChange={(event) => updateField("estado", event.target.value)}
                    />
                    <AuthInput
                        id="complemento"
                        label={formFields.complemento}
                        type="text"
                        value={formData.complemento}
                        onChange={(event) => updateField("complemento", event.target.value)}
                    />
                </>
            );
        }

        return (
            <div className="space-y-3 rounded-xl border border-neutral-border bg-neutral-surface p-4 text-sm text-neutral-text-muted">
                <p>
                    <strong className="text-neutral-text-strong">{formFields.name}:</strong> {formData.name}
                </p>
                <p>
                    <strong className="text-neutral-text-strong">{formFields.email}:</strong> {formData.email}
                </p>
                <p>
                    <strong className="text-neutral-text-strong">{formFields.role}:</strong> {formData.role === UserRole.PACIENTE ? roleLabels.paciente : roleLabels.fisioterapeuta}
                </p>
                <p>
                    <strong className="text-neutral-text-strong">{formFields.cidade}/{formFields.estado}:</strong> {formData.cidade} - {formData.estado}
                </p>
            </div>
        );
    };

    return (
        <form
            className="space-y-4"
            onSubmit={(event) => {
                event.preventDefault();
                void onSubmit();
            }}
        >
            <div className="space-y-2">
                <div className="flex items-center justify-between text-xs text-neutral-text-muted">
                    <span>{currentStepLabel}</span>
                    <span>{step}/{STEP_COUNT}</span>
                </div>
                <div className="h-2 w-full rounded-full bg-neutral-border">
                    <div
                        className="h-full rounded-full bg-brand-primary transition-all duration-300"
                        style={{ width: `${(step / STEP_COUNT) * 100}%` }}
                    />
                </div>
            </div>

            {renderStep()}

            {errorMessage ? <p className="text-sm text-red-600">{errorMessage}</p> : null}

            <div className="flex items-center justify-between gap-3 pt-2">
                <button
                    type="button"
                    onClick={onBack}
                    disabled={step === 1 || isSubmitting}
                    className="rounded-xl border border-neutral-border px-4 py-2 text-sm font-semibold text-neutral-text-muted transition-colors hover:text-neutral-text-strong disabled:opacity-50"
                >
                    {stepLabels.back}
                </button>

                {step < STEP_COUNT ? (
                    <button
                        type="button"
                        onClick={onNext}
                        disabled={isSubmitting}
                        className="rounded-xl bg-brand-primary px-5 py-3 text-sm font-bold text-neutral-text-strong transition-colors hover:bg-brand-primary-hover"
                    >
                        {stepLabels.next}
                    </button>
                ) : (
                    <button
                        type="submit"
                        disabled={isSubmitting}
                        className="rounded-xl bg-brand-primary px-5 py-3 text-sm font-bold text-neutral-text-strong transition-colors hover:bg-brand-primary-hover"
                    >
                        {isSubmitting ? submitLabel : stepLabels.create}
                    </button>
                )}
            </div>
        </form>
    );
}
