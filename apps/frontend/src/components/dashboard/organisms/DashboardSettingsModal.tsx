"use client";

import { FormEvent, useEffect, useMemo, useRef, useState } from "react";
import { BadgeCheck, ClipboardList, House, Sparkles, UserRound } from "lucide-react";

import Modal from "@/components/ui/Modal";
import { HEADER_CONTENT } from "@/consts/header";
import { useSettingsProfile } from "@/hooks/useSettingsProfile";
import { UserRole } from "@/hooks/useAuthCookie";

type DashboardSettingsModalProps = {
    open: boolean;
    onClose: () => void;
};

type FormState = {
    name: string;
    email: string;
    telefone: string;
    bio: string;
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

type GenerateBioFormState = {
    nome: string;
    especialidade: string;
    anoFormacao: string;
    instituicaoEnsino: string;
    tempoExperiencia: string;
};

const INITIAL_FORM: FormState = {
    name: "",
    email: "",
    telefone: "",
    bio: "",
    password: "",
    role: UserRole.FISIOTERAPEUTA,
    cpf: "",
    convenio: "",
    cuidados: "",
    crefito: "",
    especialidade: "",
    raioAtendimento: 10,
    valorSessao: "",
    cep: "",
    rua: "",
    numero: "",
    bairro: "",
    cidade: "",
    estado: "",
    complemento: "",
};

const INITIAL_GENERATE_BIO_FORM: GenerateBioFormState = {
    nome: "",
    especialidade: "",
    anoFormacao: "",
    instituicaoEnsino: "",
    tempoExperiencia: "",
};

export function DashboardSettingsModal({ open, onClose }: DashboardSettingsModalProps) {
    const { profile, isLoading, error, isSaving, saveError, updateProfile, generateProfessionalBio } = useSettingsProfile();
    const [form, setForm] = useState<FormState>(INITIAL_FORM);
    const [successMessage, setSuccessMessage] = useState<string | null>(null);
    const [step, setStep] = useState(1);
    const [stepError, setStepError] = useState<string | null>(null);
    const [isGenerateBioModalOpen, setIsGenerateBioModalOpen] = useState(false);
    const [generateBioForm, setGenerateBioForm] = useState<GenerateBioFormState>(INITIAL_GENERATE_BIO_FORM);
    const [generateBioError, setGenerateBioError] = useState<string | null>(null);
    const [isGeneratingBio, setIsGeneratingBio] = useState(false);
    const hasInitializedForOpenRef = useRef(false);

    const labels = HEADER_CONTENT.authModal.fields;
    const stepper = HEADER_CONTENT.authModal.stepper;
    const roles = HEADER_CONTENT.authModal.roles;

    const formatPhone = (value: string) => {
        const digits = value.replace(/\D/g, "").slice(0, 11);

        if (digits.length <= 2) return digits;
        if (digits.length <= 6) return `(${digits.slice(0, 2)}) ${digits.slice(2)}`;
        if (digits.length <= 10) return `(${digits.slice(0, 2)}) ${digits.slice(2, 6)}-${digits.slice(6)}`;
        return `(${digits.slice(0, 2)}) ${digits.slice(2, 7)}-${digits.slice(7)}`;
    };

    useEffect(() => {
        if (!open) {
            hasInitializedForOpenRef.current = false;
        }
    }, [open]);

    useEffect(() => {
        if (!open || !profile || hasInitializedForOpenRef.current) {
            return;
        }

        // eslint-disable-next-line react-hooks/set-state-in-effect
        setForm({
            name: profile.name || "",
            email: profile.email || "",
            telefone: profile.telefone || "",
            bio: profile.bio || "",
            password: "",
            role: profile.role,
            cpf: profile.cpf || "",
            convenio: profile.convenio || "",
            cuidados: profile.cuidados || "",
            crefito: profile.crefito || "",
            especialidade: profile.especialidade || "",
            raioAtendimento: profile.raioAtendimento || INITIAL_FORM.raioAtendimento,
            valorSessao: profile.valorSessao || "",
            cep: profile.endereco?.cep || "",
            rua: profile.endereco?.rua || "",
            numero: profile.endereco?.numero || "",
            bairro: profile.endereco?.bairro || "",
            cidade: profile.endereco?.cidade || "",
            estado: profile.endereco?.estado || "",
            complemento: profile.endereco?.complemento || "",
        });
        setStep(1);
        setStepError(null);
        setSuccessMessage(null);
        hasInitializedForOpenRef.current = true;
    }, [open, profile]);

    const isPaciente = useMemo(() => form.role === UserRole.PACIENTE, [form.role]);

    const setField = <K extends keyof FormState>(field: K, value: FormState[K]) => {
        setForm((current) => ({ ...current, [field]: value }));
        setStepError(null);
        setSuccessMessage(null);
    };

    const validateStep = (targetStep: number) => {
        if (targetStep === 1) {
            if (form.name.trim().length < 2) {
                setStepError("Nome deve ter ao menos 2 caracteres.");
                return false;
            }

            if (!form.email.includes("@")) {
                setStepError("Informe um e-mail válido.");
                return false;
            }

            if (form.telefone.replace(/\D/g, "").length < 10) {
                setStepError("Informe um telefone válido.");
                return false;
            }
        }

        if (targetStep === 2) {
            if (isPaciente) {
                if (form.cpf.replace(/\D/g, "").length < 11) {
                    setStepError("CPF inválido.");
                    return false;
                }
            } else {
                if (form.crefito.trim().length < 3) {
                    setStepError("Informe o CREFITO.");
                    return false;
                }

                if (form.especialidade.trim().length < 2) {
                    setStepError("Informe a especialidade.");
                    return false;
                }

                if (!Number.isFinite(form.raioAtendimento) || form.raioAtendimento < 1) {
                    setStepError("Raio de atendimento deve ser maior que zero.");
                    return false;
                }

                if (form.valorSessao.trim().length < 1) {
                    setStepError("Informe o valor da sessão.");
                    return false;
                }
            }
        }

        if (targetStep === 3) {
            if (form.cep.replace(/\D/g, "").length < 8) {
                setStepError("CEP inválido.");
                return false;
            }

            if (!form.rua.trim() || !form.numero.trim() || !form.bairro.trim() || !form.cidade.trim() || !form.estado.trim()) {
                setStepError("Preencha todos os campos obrigatórios de endereço.");
                return false;
            }
        }

        setStepError(null);
        return true;
    };

    const handleStepChange = (targetStep: number) => {
        if (targetStep === step) {
            return;
        }

        if (targetStep < step) {
            setStepError(null);
            setStep(targetStep);
            return;
        }

        for (let currentStep = 1; currentStep < targetStep; currentStep += 1) {
            if (!validateStep(currentStep)) {
                return;
            }
        }

        setStep(targetStep);
    };

    const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
        event.preventDefault();

        if (!validateStep(1) || !validateStep(2) || !validateStep(3)) {
            return;
        }

        try {
            await updateProfile({
                name: form.name,
                email: form.email,
                telefone: form.telefone || undefined,
                bio: form.bio || undefined,
                password: form.password || undefined,
                role: form.role,
                cpf: form.cpf || undefined,
                convenio: form.convenio || undefined,
                cuidados: form.cuidados || undefined,
                crefito: form.crefito || undefined,
                especialidade: form.especialidade || undefined,
                raioAtendimento: isPaciente ? undefined : form.raioAtendimento,
                valorSessao: form.valorSessao || undefined,
                endereco: {
                    cep: form.cep || undefined,
                    rua: form.rua || undefined,
                    numero: form.numero || undefined,
                    bairro: form.bairro || undefined,
                    cidade: form.cidade || undefined,
                    estado: form.estado || undefined,
                    complemento: form.complemento || undefined,
                },
            });

            setForm((current) => ({ ...current, password: "" }));
            setSuccessMessage("Configurações atualizadas com sucesso.");
        } catch {
            setSuccessMessage(null);
        }
    };

    const setGenerateBioField = <K extends keyof GenerateBioFormState>(field: K, value: GenerateBioFormState[K]) => {
        setGenerateBioForm((current) => ({ ...current, [field]: value }));
        setGenerateBioError(null);
    };

    const openGenerateBioModal = () => {
        setGenerateBioForm({
            nome: form.name,
            especialidade: form.especialidade,
            anoFormacao: "",
            instituicaoEnsino: "",
            tempoExperiencia: "",
        });
        setGenerateBioError(null);
        setIsGenerateBioModalOpen(true);
    };

    const handleGenerateBio = async (event: FormEvent<HTMLFormElement>) => {
        event.preventDefault();

        if (!generateBioForm.nome.trim() || !generateBioForm.especialidade.trim()) {
            setGenerateBioError("Preencha ao menos nome e especialidade para gerar a bio.");
            return;
        }

        setIsGeneratingBio(true);
        setGenerateBioError(null);

        try {
            const generatedBio = await generateProfessionalBio({
                nome: generateBioForm.nome,
                especialidade: generateBioForm.especialidade,
                anoFormacao: generateBioForm.anoFormacao,
                instituicaoEnsino: generateBioForm.instituicaoEnsino,
                tempoExperiencia: generateBioForm.tempoExperiencia,
            });

            setField("bio", generatedBio);
            setSuccessMessage("Bio gerada com sucesso.");
        } catch (generationError) {
            setGenerateBioError(
                generationError instanceof Error
                    ? generationError.message
                    : "Não foi possível gerar a bio agora.",
            );
        } finally {
            setIsGeneratingBio(false);
        }
    };

    const renderStep = () => {
        if (step === 1) {
            return (
                <div className="grid gap-4 sm:grid-cols-2">
                    <label className="space-y-2 text-sm font-medium text-neutral-text-strong sm:col-span-2">
                        <span>{labels.name}</span>
                        <input
                            value={form.name}
                            onChange={(event) => setField("name", event.target.value)}
                            className="w-full rounded-xl border border-slate-200 bg-slate-50 px-3 py-2"
                        />
                    </label>
                    <label className="space-y-2 text-sm font-medium text-neutral-text-strong sm:col-span-2">
                        <span>{labels.email}</span>
                        <input
                            type="email"
                            value={form.email}
                            onChange={(event) => setField("email", event.target.value)}
                            className="w-full rounded-xl border border-slate-200 bg-slate-50 px-3 py-2"
                        />
                    </label>
                    <label className="space-y-2 text-sm font-medium text-neutral-text-strong sm:col-span-2">
                        <span>{labels.telefone}</span>
                        <input
                            type="text"
                            value={form.telefone}
                            onChange={(event) => setField("telefone", formatPhone(event.target.value))}
                            className="w-full rounded-xl border border-slate-200 bg-slate-50 px-3 py-2"
                        />
                    </label>
                    <label className="space-y-2 text-sm font-medium text-neutral-text-strong sm:col-span-2">
                        <span>Nova senha (opcional)</span>
                        <input
                            type="password"
                            value={form.password}
                            onChange={(event) => setField("password", event.target.value)}
                            className="w-full rounded-xl border border-slate-200 bg-slate-50 px-3 py-2"
                        />
                    </label>
                    <p className="text-xs text-neutral-text-muted sm:col-span-2">
                        Perfil: {isPaciente ? roles.paciente : roles.fisioterapeuta}
                    </p>
                </div>
            );
        }

        if (step === 2) {
            return isPaciente ? (
                <div className="grid gap-4">
                    <label className="space-y-2 text-sm font-medium text-neutral-text-strong">
                        <span>{labels.cpf}</span>
                        <input
                            value={form.cpf}
                            onChange={(event) => setField("cpf", event.target.value)}
                            className="w-full rounded-xl border border-slate-200 bg-slate-50 px-3 py-2"
                        />
                    </label>
                    <label className="space-y-2 text-sm font-medium text-neutral-text-strong">
                        <span>{labels.convenio}</span>
                        <input
                            value={form.convenio}
                            onChange={(event) => setField("convenio", event.target.value)}
                            className="w-full rounded-xl border border-slate-200 bg-slate-50 px-3 py-2"
                        />
                    </label>
                    <label className="space-y-2 text-sm font-medium text-neutral-text-strong">
                        <span>{labels.cuidados}</span>
                        <textarea
                            value={form.cuidados}
                            onChange={(event) => setField("cuidados", event.target.value)}
                            className="min-h-24 w-full rounded-xl border border-slate-200 bg-slate-50 px-3 py-2"
                        />
                    </label>
                </div>
            ) : (
                <div className="grid gap-4 sm:grid-cols-2">
                    <label className="space-y-2 text-sm font-medium text-neutral-text-strong">
                        <span>{labels.crefito}</span>
                        <input
                            value={form.crefito}
                            onChange={(event) => setField("crefito", event.target.value)}
                            className="w-full rounded-xl border border-slate-200 bg-slate-50 px-3 py-2"
                        />
                    </label>
                    <label className="space-y-2 text-sm font-medium text-neutral-text-strong">
                        <span>{labels.especialidade}</span>
                        <input
                            value={form.especialidade}
                            onChange={(event) => setField("especialidade", event.target.value)}
                            className="w-full rounded-xl border border-slate-200 bg-slate-50 px-3 py-2"
                        />
                    </label>
                    <label className="space-y-2 text-sm font-medium text-neutral-text-strong">
                        <span>{labels.raioAtendimento}</span>
                        <input
                            type="number"
                            min={1}
                            value={form.raioAtendimento}
                            onChange={(event) => setField("raioAtendimento", Number(event.target.value) || 0)}
                            className="w-full rounded-xl border border-slate-200 bg-slate-50 px-3 py-2"
                        />
                    </label>
                    <label className="space-y-2 text-sm font-medium text-neutral-text-strong">
                        <span>{labels.valorSessao}</span>
                        <input
                            value={form.valorSessao}
                            onChange={(event) => setField("valorSessao", event.target.value)}
                            className="w-full rounded-xl border border-slate-200 bg-slate-50 px-3 py-2"
                        />
                    </label>
                    <label className="space-y-2 text-sm font-medium text-neutral-text-strong sm:col-span-2">
                        <span>{labels.bio}</span>
                        <textarea
                            value={form.bio}
                            onChange={(event) => setField("bio", event.target.value)}
                            className="min-h-28 w-full rounded-xl border border-slate-200 bg-slate-50 px-3 py-2"
                            placeholder="Conte um pouco sobre sua atuação e sua abordagem no atendimento."
                        />
                    </label>
                    <div className="sm:col-span-2">
                        <button
                            type="button"
                            onClick={openGenerateBioModal}
                            className="inline-flex items-center gap-2 rounded-lg border border-brand-primary/30 bg-brand-primary/5 px-4 py-2 text-sm font-semibold text-brand-primary transition-colors hover:bg-brand-primary/10"
                        >
                            <Sparkles className="h-4 w-4" aria-hidden="true" />
                            Gerar bio com IA
                        </button>
                    </div>
                </div>
            );
        }

        if (step === 3) {
            return (
                <div className="grid gap-4 sm:grid-cols-2">
                    <label className="space-y-2 text-sm font-medium text-neutral-text-strong">
                        <span>{labels.cep}</span>
                        <input
                            value={form.cep}
                            onChange={(event) => setField("cep", event.target.value)}
                            className="w-full rounded-xl border border-slate-200 bg-slate-50 px-3 py-2"
                        />
                    </label>
                    <label className="space-y-2 text-sm font-medium text-neutral-text-strong">
                        <span>{labels.rua}</span>
                        <input
                            value={form.rua}
                            onChange={(event) => setField("rua", event.target.value)}
                            className="w-full rounded-xl border border-slate-200 bg-slate-50 px-3 py-2"
                        />
                    </label>
                    <label className="space-y-2 text-sm font-medium text-neutral-text-strong">
                        <span>{labels.numero}</span>
                        <input
                            value={form.numero}
                            onChange={(event) => setField("numero", event.target.value)}
                            className="w-full rounded-xl border border-slate-200 bg-slate-50 px-3 py-2"
                        />
                    </label>
                    <label className="space-y-2 text-sm font-medium text-neutral-text-strong">
                        <span>{labels.bairro}</span>
                        <input
                            value={form.bairro}
                            onChange={(event) => setField("bairro", event.target.value)}
                            className="w-full rounded-xl border border-slate-200 bg-slate-50 px-3 py-2"
                        />
                    </label>
                    <label className="space-y-2 text-sm font-medium text-neutral-text-strong">
                        <span>{labels.cidade}</span>
                        <input
                            value={form.cidade}
                            onChange={(event) => setField("cidade", event.target.value)}
                            className="w-full rounded-xl border border-slate-200 bg-slate-50 px-3 py-2"
                        />
                    </label>
                    <label className="space-y-2 text-sm font-medium text-neutral-text-strong">
                        <span>{labels.estado}</span>
                        <input
                            value={form.estado}
                            onChange={(event) => setField("estado", event.target.value)}
                            className="w-full rounded-lg border border-neutral-border bg-white px-3 py-2"
                        />
                    </label>
                    <label className="space-y-2 text-sm font-medium text-neutral-text-strong sm:col-span-2">
                        <span>{labels.complemento}</span>
                        <input
                            value={form.complemento}
                            onChange={(event) => setField("complemento", event.target.value)}
                            className="w-full rounded-lg border border-neutral-border bg-white px-3 py-2"
                        />
                    </label>
                </div>
            );
        }

        return (
            <div className="space-y-3 text-sm text-neutral-text-strong">
                <p><span className="font-semibold">Nome:</span> {form.name}</p>
                <p><span className="font-semibold">Email:</span> {form.email}</p>
                <p><span className="font-semibold">Telefone:</span> {form.telefone}</p>
                <p><span className="font-semibold">Perfil:</span> {isPaciente ? roles.paciente : roles.fisioterapeuta}</p>
                {isPaciente ? (
                    <>
                        <p><span className="font-semibold">CPF:</span> {form.cpf}</p>
                        <p><span className="font-semibold">Convênio:</span> {form.convenio || "-"}</p>
                    </>
                ) : (
                    <>
                        <p><span className="font-semibold">CREFITO:</span> {form.crefito}</p>
                        <p><span className="font-semibold">Especialidade:</span> {form.especialidade}</p>
                        <p><span className="font-semibold">Bio:</span> {form.bio || "-"}</p>
                        <p><span className="font-semibold">Raio:</span> {form.raioAtendimento} km</p>
                        <p><span className="font-semibold">Valor da sessão:</span> {form.valorSessao}</p>
                    </>
                )}
                <p>
                    <span className="font-semibold">Endereço:</span> {form.rua}, {form.numero} - {form.bairro}, {form.cidade}/{form.estado}
                </p>
            </div>
        );
    };

    return (
        <>
            <Modal
                open={open}
                onClose={onClose}
                title="Configurações"
                description="Atualize os dados do seu perfil sem sair do dashboard."
                size="xl"
                closeOnOverlayClick={false}
                panelClassName="border border-slate-200"
                contentClassName="bg-slate-50"
            >
                {isLoading ? (
                    <p className="text-sm text-neutral-text-muted">Carregando configurações...</p>
                ) : error ? (
                    <p className="rounded-lg border border-status-error/30 bg-status-error/10 p-3 text-sm text-status-error">{error}</p>
                ) : (
                    <form onSubmit={handleSubmit} className="space-y-4">
                        <div className="grid grid-cols-2 gap-2 rounded-xl bg-white p-2 shadow-sm ring-1 ring-slate-200 sm:grid-cols-4">
                            {[
                                { label: stepper.account, icon: UserRound },
                                { label: stepper.profile, icon: BadgeCheck },
                                { label: stepper.address, icon: House },
                                { label: stepper.review, icon: ClipboardList },
                            ].map((item, index) => (
                                <button
                                    key={item.label}
                                    type="button"
                                    onClick={() => handleStepChange(index + 1)}
                                    className={[
                                        "flex items-center justify-center gap-2 rounded-lg border px-3 py-2 text-center text-xs font-semibold transition-colors",
                                        step === index + 1
                                            ? "border-brand-primary bg-brand-primary/10 text-brand-primary shadow-sm"
                                            : "border-neutral-border bg-white text-neutral-text-muted hover:border-brand-primary/30 hover:text-brand-primary",
                                    ].join(" ")}
                                >
                                    <item.icon className="h-4 w-4" aria-hidden="true" />
                                    {item.label}
                                </button>
                            ))}
                        </div>

                        <section className="rounded-2xl border border-slate-200 bg-white p-4 shadow-sm sm:p-6">
                            {renderStep()}
                        </section>

                        {stepError && (
                            <p className="rounded-lg border border-status-error/30 bg-status-error/10 p-3 text-sm text-status-error">
                                {stepError}
                            </p>
                        )}
                        {saveError && (
                            <p className="rounded-lg border border-status-error/30 bg-status-error/10 p-3 text-sm text-status-error">
                                {saveError}
                            </p>
                        )}
                        {successMessage && (
                            <p className="rounded-lg border border-status-success/30 bg-status-success/10 p-3 text-sm text-status-success">
                                {successMessage}
                            </p>
                        )}

                        <div className="flex justify-end">
                            <button
                                type="submit"
                                disabled={isSaving}
                                className="rounded-lg bg-brand-primary px-4 py-2 text-sm font-semibold text-white shadow-sm hover:bg-brand-primary-hover disabled:opacity-60"
                            >
                                {isSaving ? "Salvando..." : "Salvar"}
                            </button>
                        </div>
                    </form>
                )}
            </Modal>

            <Modal
                open={isGenerateBioModalOpen}
                onClose={() => setIsGenerateBioModalOpen(false)}
                title="Gerar bio com IA"
                description="Preencha os dados abaixo para solicitar uma sugestão de bio profissional."
                size="lg"
                closeOnOverlayClick={false}
                closeOnEscape={false}
                panelClassName="border border-slate-200"
                contentClassName="bg-slate-50"
            >
                <form onSubmit={handleGenerateBio} className="space-y-4">
                    <div className="grid gap-4 sm:grid-cols-2">
                        <label className="space-y-2 text-sm font-medium text-neutral-text-strong sm:col-span-2">
                            <span>Nome</span>
                            <input
                                value={generateBioForm.nome}
                                onChange={(event) => setGenerateBioField("nome", event.target.value)}
                                className="w-full rounded-xl border border-slate-200 bg-white px-3 py-2"
                            />
                        </label>
                        <label className="space-y-2 text-sm font-medium text-neutral-text-strong sm:col-span-2">
                            <span>Especialidade</span>
                            <input
                                value={generateBioForm.especialidade}
                                onChange={(event) => setGenerateBioField("especialidade", event.target.value)}
                                className="w-full rounded-xl border border-slate-200 bg-white px-3 py-2"
                            />
                        </label>
                        <label className="space-y-2 text-sm font-medium text-neutral-text-strong">
                            <span>Ano de formação</span>
                            <input
                                value={generateBioForm.anoFormacao}
                                onChange={(event) => setGenerateBioField("anoFormacao", event.target.value)}
                                className="w-full rounded-xl border border-slate-200 bg-white px-3 py-2"
                            />
                        </label>
                        <label className="space-y-2 text-sm font-medium text-neutral-text-strong">
                            <span>Instituição de ensino</span>
                            <input
                                value={generateBioForm.instituicaoEnsino}
                                onChange={(event) => setGenerateBioField("instituicaoEnsino", event.target.value)}
                                className="w-full rounded-xl border border-slate-200 bg-white px-3 py-2"
                            />
                        </label>
                        <label className="space-y-2 text-sm font-medium text-neutral-text-strong sm:col-span-2">
                            <span>Tempo de experiência</span>
                            <input
                                value={generateBioForm.tempoExperiencia}
                                onChange={(event) => setGenerateBioField("tempoExperiencia", event.target.value)}
                                className="w-full rounded-xl border border-slate-200 bg-white px-3 py-2"
                            />
                        </label>
                    </div>

                    {generateBioError && (
                        <p className="rounded-lg border border-status-error/30 bg-status-error/10 p-3 text-sm text-status-error">
                            {generateBioError}
                        </p>
                    )}

                    <div className="flex justify-end gap-3">
                        <button
                            type="submit"
                            disabled={isGeneratingBio}
                            className="inline-flex items-center gap-2 rounded-lg bg-brand-primary px-4 py-2 text-sm font-semibold text-white shadow-sm hover:bg-brand-primary-hover disabled:opacity-60"
                        >
                            <Sparkles className="h-4 w-4" aria-hidden="true" />
                            {isGeneratingBio ? "Gerando..." : "Gerar bio"}
                        </button>
                    </div>
                </form>
            </Modal>
        </>
    );
}
