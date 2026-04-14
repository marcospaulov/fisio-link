import { useMemo, useState } from "react";
import { z } from "zod";

import { AuthInput } from "@/components/layout/Header/atoms/AuthInput";
import { UserRole } from "@/dtos";
import { useAuthCookie } from "@/hooks/useAuthCookie";
import { HEADER_CONTENT } from "@/consts/header";
import { formatCep } from "@/utils/cep";
import { formatCpf } from "@/utils/cpf";

const accountSchema = z.object({
    name: z.string().min(2, { message: "O nome deve ter no mínimo 2 caracteres" }),
    email: z.email({ message: "E-mail inválido" }),
    telefone: z.string().refine((value) => value.replace(/\D/g, "").length >= 10, {
        message: "Telefone inválido",
    }),
    password: z.string().min(6, { message: "A senha deve ter no mínimo 6 caracteres" }),
    role: z.enum(UserRole),
});

const pacienteSchema = z.object({
    cpf: z.string().min(11, { message: "CPF inválido" }),
    convenio: z.string().optional(),
    cuidados: z.string().optional(),
});

const fisioterapeutaSchema = z.object({
    crefito: z.string().min(3, { message: "Informe o CREFITO" }),
    especialidade: z.string().min(2, { message: "Selecione uma especialidade" }),
    raioAtendimento: z.number().min(1, { message: "Raio mínimo de 1 km" }),
    valorSessao: z.string().min(1, { message: "Informe o valor da sessão" }),
});

const enderecoSchema = z.object({
    cep: z.string().min(8, { message: "CEP inválido" }),
    rua: z.string().min(2, { message: "Informe a rua" }),
    numero: z.string().min(1, { message: "Informe o número" }),
    bairro: z.string().min(2, { message: "Informe o bairro" }),
    cidade: z.string().min(2, { message: "Informe a cidade" }),
    estado: z.string().min(2, { message: "Informe o estado" }),
    complemento: z.string().optional(),
});

type RegisterFields = {
    name: string;
    email: string;
    telefone: string;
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

type RegisterFieldName = keyof RegisterFields;

const STEP_COUNT = 4;

const INITIAL_FORM: RegisterFields = {
    name: "",
    email: "",
    telefone: "",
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

type ValidationIssue = {
    path: PropertyKey[];
    message: string;
};

export function RegisterForm({ onSubmitSuccess, submitLabel }: RegisterFormProps) {
    const { register: registerUser } = useAuthCookie();
    const [step, setStep] = useState(1);
    const [formData, setFormData] = useState<RegisterFields>(INITIAL_FORM);
    const [fieldErrors, setFieldErrors] = useState<Partial<Record<keyof RegisterFields, string>>>({});
    const [touchedFields, setTouchedFields] = useState<Partial<Record<keyof RegisterFields, true>>>({});
    const [errorMessage, setErrorMessage] = useState<string | null>(null);
    const [isSubmitting, setIsSubmitting] = useState(false);

    const stepLabels = HEADER_CONTENT.authModal.stepper;
    const formFields = HEADER_CONTENT.authModal.fields;
    const roleLabels = HEADER_CONTENT.authModal.roles;

    const formatPhone = (value: string) => {
        const digits = value.replace(/\D/g, "").slice(0, 11);

        if (digits.length <= 2) return digits;
        if (digits.length <= 6) return `(${digits.slice(0, 2)}) ${digits.slice(2)}`;
        if (digits.length <= 10) return `(${digits.slice(0, 2)}) ${digits.slice(2, 6)}-${digits.slice(6)}`;
        return `(${digits.slice(0, 2)}) ${digits.slice(2, 7)}-${digits.slice(7)}`;
    };

    const isPaciente = formData.role === UserRole.PACIENTE;
    const currentStepLabel = useMemo(() => {
        if (step === 1) return stepLabels.account;
        if (step === 2) return stepLabels.profile;
        if (step === 3) return stepLabels.address;
        return stepLabels.review;
    }, [step, stepLabels.account, stepLabels.profile, stepLabels.address, stepLabels.review]);

    const getSchemaErrors = (issues: ValidationIssue[]) => {
        const errors: Partial<Record<keyof RegisterFields, string>> = {};

        for (const issue of issues) {
            const field = issue.path[0];
            if (typeof field === "string" && !(field in errors)) {
                errors[field as keyof RegisterFields] = issue.message;
            }
        }

        return errors;
    };

    const getStepFields = (): RegisterFieldName[] => {
        if (step === 1) {
            return ["name", "email", "telefone", "password", "role"];
        }

        if (step === 2) {
            return isPaciente ? ["cpf", "convenio", "cuidados"] : ["crefito", "especialidade", "raioAtendimento", "valorSessao"];
        }

        if (step === 3) {
            return ["cep", "rua", "numero", "bairro", "cidade", "estado", "complemento"];
        }

        return [];
    };

    const getCurrentStepValidationErrors = (data: RegisterFields) => {
        if (step === 1) {
            const parsed = accountSchema.safeParse({
                name: data.name,
                email: data.email,
                telefone: data.telefone,
                password: data.password,
                role: data.role,
            });

            return parsed.success ? {} : getSchemaErrors(parsed.error.issues);
        }

        if (step === 2) {
            if (isPaciente) {
                const parsed = pacienteSchema.safeParse({
                    cpf: data.cpf.replace(/\D/g, ""),
                    convenio: data.convenio,
                    cuidados: data.cuidados,
                });

                return parsed.success ? {} : getSchemaErrors(parsed.error.issues);
            }

            const parsed = fisioterapeutaSchema.safeParse({
                crefito: data.crefito,
                especialidade: data.especialidade,
                raioAtendimento: data.raioAtendimento,
                valorSessao: data.valorSessao,
            });

            return parsed.success ? {} : getSchemaErrors(parsed.error.issues);
        }

        if (step === 3) {
            const parsed = enderecoSchema.safeParse(data);
            return parsed.success ? {} : getSchemaErrors(parsed.error.issues);
        }

        return {};
    };

    const validateField = (field: RegisterFieldName, data: RegisterFields) => {
        const stepFields = getStepFields();
        if (!stepFields.includes(field)) {
            return;
        }

        const stepErrors = getCurrentStepValidationErrors(data);

        setFieldErrors((current) => {
            const next = { ...current };

            if (stepErrors[field]) {
                next[field] = stepErrors[field];
            } else {
                delete next[field];
            }

            return next;
        });
    };

    const touchField = (field: RegisterFieldName) => {
        setTouchedFields((current) => ({ ...current, [field]: true }));
    };

    const handleFieldBlur = (field: RegisterFieldName) => {
        touchField(field);
        validateField(field, formData);
    };

    const updateField = <K extends RegisterFieldName>(field: K, value: RegisterFields[K]) => {
        if (errorMessage) {
            setErrorMessage(null);
        }

        const nextFormData = { ...formData, [field]: value };
        setFormData(nextFormData);

        if (touchedFields[field] || fieldErrors[field]) {
            validateField(field, nextFormData);
        }

        if (field === "role") {
            setFieldErrors((current) => {
                const next = { ...current };
                delete next.cpf;
                delete next.convenio;
                delete next.cuidados;
                delete next.crefito;
                delete next.especialidade;
                delete next.raioAtendimento;
                delete next.valorSessao;
                return next;
            });
        }
    };

    const validateCurrentStep = () => {
        const stepErrors = getCurrentStepValidationErrors(formData);
        const stepFields = getStepFields();
        const hasErrors = stepFields.some((field) => Boolean(stepErrors[field]));

        setTouchedFields((current) => {
            const next = { ...current };
            for (const field of stepFields) {
                next[field] = true;
            }
            return next;
        });

        if (hasErrors) {
            setFieldErrors((current) => {
                const next = { ...current };
                for (const field of stepFields) {
                    if (stepErrors[field]) {
                        next[field] = stepErrors[field];
                    } else {
                        delete next[field];
                    }
                }
                return next;
            });
            return false;
        }

        setFieldErrors((current) => {
            const next = { ...current };
            for (const field of stepFields) {
                delete next[field];
            }
            return next;
        });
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
            setErrorMessage("Não foi possível consultar o CEP.");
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
                telefone: formData.telefone,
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
                        error={fieldErrors.name}
                        onChange={(event) => updateField("name", event.target.value)}
                        onBlur={() => handleFieldBlur("name")}
                    />
                    <AuthInput
                        id="email"
                        label={formFields.email}
                        type="email"
                        value={formData.email}
                        error={fieldErrors.email}
                        onChange={(event) => updateField("email", event.target.value)}
                        onBlur={() => handleFieldBlur("email")}
                    />
                    <AuthInput
                        id="telefone"
                        label={formFields.telefone}
                        type="text"
                        value={formData.telefone}
                        error={fieldErrors.telefone}
                        onChange={(event) => updateField("telefone", formatPhone(event.target.value))}
                        onBlur={() => handleFieldBlur("telefone")}
                    />
                    <AuthInput
                        id="password"
                        label={formFields.password}
                        type="password"
                        value={formData.password}
                        error={fieldErrors.password}
                        onChange={(event) => updateField("password", event.target.value)}
                        onBlur={() => handleFieldBlur("password")}
                    />

                    <label htmlFor="role" className="flex flex-col gap-2 text-sm font-medium text-neutral-text-strong">
                        {formFields.role}
                        <select
                            id="role"
                            value={formData.role}
                            onChange={(event) => updateField("role", event.target.value as RegisterFields["role"])}
                            onBlur={() => handleFieldBlur("role")}
                            className="w-full rounded-xl border border-neutral-border bg-neutral-canvas px-4 py-3 text-neutral-text-strong outline-none transition-colors focus:border-brand-primary data-invalid:border-red-500"
                            data-invalid={fieldErrors.role ? true : undefined}
                            aria-invalid={fieldErrors.role ? true : undefined}
                            aria-describedby={fieldErrors.role ? "role-error" : undefined}
                        >
                            <option value={UserRole.PACIENTE}>{roleLabels.paciente}</option>
                            <option value={UserRole.FISIOTERAPEUTA}>{roleLabels.fisioterapeuta}</option>
                        </select>
                        {fieldErrors.role ? (
                            <span id="role-error" role="alert" className="text-xs text-red-500">
                                {fieldErrors.role}
                            </span>
                        ) : null}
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
                        error={fieldErrors.cpf}
                        onChange={(event) => updateField("cpf", formatCpf(event.target.value))}
                        onBlur={() => handleFieldBlur("cpf")}
                    />
                    <AuthInput
                        id="convenio"
                        label={formFields.convenio}
                        type="text"
                        value={formData.convenio}
                        error={fieldErrors.convenio}
                        onChange={(event) => updateField("convenio", event.target.value)}
                        onBlur={() => handleFieldBlur("convenio")}
                    />
                    <label htmlFor="cuidados" className="flex flex-col gap-2 text-sm font-medium text-neutral-text-strong">
                        {formFields.cuidados}
                        <textarea
                            id="cuidados"
                            rows={3}
                            value={formData.cuidados}
                            onChange={(event) => updateField("cuidados", event.target.value)}
                            onBlur={() => handleFieldBlur("cuidados")}
                            className="w-full rounded-xl border border-neutral-border bg-neutral-canvas px-4 py-3 text-neutral-text-strong outline-none transition-colors focus:border-brand-primary data-invalid:border-red-500"
                            data-invalid={fieldErrors.cuidados ? true : undefined}
                            aria-invalid={fieldErrors.cuidados ? true : undefined}
                            aria-describedby={fieldErrors.cuidados ? "cuidados-error" : undefined}
                        />
                        {fieldErrors.cuidados ? (
                            <span id="cuidados-error" role="alert" className="text-xs text-red-500">
                                {fieldErrors.cuidados}
                            </span>
                        ) : null}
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
                        error={fieldErrors.crefito}
                        onChange={(event) => updateField("crefito", event.target.value)}
                        onBlur={() => handleFieldBlur("crefito")}
                    />

                    <label htmlFor="especialidade" className="flex flex-col gap-2 text-sm font-medium text-neutral-text-strong">
                        {formFields.especialidade}
                        <select
                            id="especialidade"
                            value={formData.especialidade}
                            onChange={(event) => updateField("especialidade", event.target.value)}
                            onBlur={() => handleFieldBlur("especialidade")}
                            className="w-full rounded-xl border border-neutral-border bg-neutral-canvas px-4 py-3 text-neutral-text-strong outline-none transition-colors focus:border-brand-primary data-invalid:border-red-500"
                            data-invalid={fieldErrors.especialidade ? true : undefined}
                            aria-invalid={fieldErrors.especialidade ? true : undefined}
                            aria-describedby={fieldErrors.especialidade ? "especialidade-error" : undefined}
                        >
                            <option value="">Selecione</option>
                            <option value="traumato-ortopedia">Traumato-Ortopedia</option>
                            <option value="neurofuncional">Neurofuncional</option>
                            <option value="respiratoria">Respiratória</option>
                            <option value="geriatria">Geriatria</option>
                            <option value="pediatria">Pediatria</option>
                            <option value="esportiva">Esportiva</option>
                            <option value="outra">Outra</option>
                        </select>
                        {fieldErrors.especialidade ? (
                            <span id="especialidade-error" role="alert" className="text-xs text-red-500">
                                {fieldErrors.especialidade}
                            </span>
                        ) : null}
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
                            onBlur={() => handleFieldBlur("raioAtendimento")}
                            className="w-full accent-brand-primary"
                            aria-invalid={fieldErrors.raioAtendimento ? true : undefined}
                            aria-describedby={fieldErrors.raioAtendimento ? "raioAtendimento-error" : undefined}
                        />
                        <span className="text-xs text-neutral-text-muted">{formData.raioAtendimento} km</span>
                        {fieldErrors.raioAtendimento ? (
                            <span id="raioAtendimento-error" role="alert" className="text-xs text-red-500">
                                {fieldErrors.raioAtendimento}
                            </span>
                        ) : null}
                    </label>

                    <AuthInput
                        id="valorSessao"
                        label={formFields.valorSessao}
                        type="text"
                        value={formData.valorSessao}
                        error={fieldErrors.valorSessao}
                        onChange={(event) => updateField("valorSessao", event.target.value)}
                        onBlur={() => handleFieldBlur("valorSessao")}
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
                        error={fieldErrors.cep}
                        onChange={(event) => updateField("cep", formatCep(event.target.value))}
                        onBlur={() => {
                            handleFieldBlur("cep");
                            void handleCepBlur();
                        }}
                    />
                    <AuthInput
                        id="rua"
                        label={formFields.rua}
                        type="text"
                        value={formData.rua}
                        error={fieldErrors.rua}
                        onChange={(event) => updateField("rua", event.target.value)}
                        onBlur={() => handleFieldBlur("rua")}
                    />
                    <AuthInput
                        id="numero"
                        label={formFields.numero}
                        type="text"
                        value={formData.numero}
                        error={fieldErrors.numero}
                        onChange={(event) => updateField("numero", event.target.value)}
                        onBlur={() => handleFieldBlur("numero")}
                    />
                    <AuthInput
                        id="bairro"
                        label={formFields.bairro}
                        type="text"
                        value={formData.bairro}
                        error={fieldErrors.bairro}
                        onChange={(event) => updateField("bairro", event.target.value)}
                        onBlur={() => handleFieldBlur("bairro")}
                    />
                    <AuthInput
                        id="cidade"
                        label={formFields.cidade}
                        type="text"
                        value={formData.cidade}
                        error={fieldErrors.cidade}
                        onChange={(event) => updateField("cidade", event.target.value)}
                        onBlur={() => handleFieldBlur("cidade")}
                    />
                    <AuthInput
                        id="estado"
                        label={formFields.estado}
                        type="text"
                        value={formData.estado}
                        error={fieldErrors.estado}
                        onChange={(event) => updateField("estado", event.target.value)}
                        onBlur={() => handleFieldBlur("estado")}
                    />
                    <AuthInput
                        id="complemento"
                        label={formFields.complemento}
                        type="text"
                        value={formData.complemento}
                        error={fieldErrors.complemento}
                        onChange={(event) => updateField("complemento", event.target.value)}
                        onBlur={() => handleFieldBlur("complemento")}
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
                    <strong className="text-neutral-text-strong">{formFields.telefone}:</strong> {formData.telefone}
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
