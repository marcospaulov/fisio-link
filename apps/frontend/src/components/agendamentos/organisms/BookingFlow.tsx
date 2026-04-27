import { useState, useEffect } from "react";
import Modal from "@/components/ui/Modal";
import { BookingSummary } from "../molecules/BookingSummary";
import { useAgendamentos } from "@/hooks/useAgendamentos";
import { useAuthCookie } from "@/hooks/useAuthCookie";
import { CheckCircle2, AlertCircle, Loader2 } from "lucide-react";
import { useRouter } from "next/navigation";

type BookingFlowProps = {
    isOpen: boolean;
    onClose: () => void;
    professionalId: number;
    professionalName: string;
    specialty: string;
    date: string; // ISO
    price: string;
};

export function BookingFlow({
    isOpen,
    onClose,
    professionalId,
    professionalName,
    specialty,
    date,
    price,
}: BookingFlowProps) {
    const { createAgendamento, isLoading, error, isAuthError } = useAgendamentos();
    const { validateTokenInCookies } = useAuthCookie();
    const [step, setStep] = useState<"confirm" | "success" | "error">("confirm");
    const [professionalPhone, setProfessionalPhone] = useState<string | null>(null);
    const router = useRouter();

    // Verificação proativa de sessão ao abrir o modal
    useEffect(() => {
        if (isOpen) {
            const isSessionValid = validateTokenInCookies();
            if (!isSessionValid) {
                // Usamos setTimeout para evitar o erro de setState síncrono no effect
                setTimeout(() => setStep("error"), 0);
            }
        }
    }, [isOpen, validateTokenInCookies]);

    const handleConfirm = async () => {
        try {
            const result = await createAgendamento({
                idFisioterapeuta: professionalId,
                dataHora: date,
            });
            if (result?.fisioterapeuta?.usuario?.telefone) {
                setProfessionalPhone(result.fisioterapeuta.usuario.telefone);
            }
            setStep("success");
        } catch {
            setStep("error");
        }
    };

    const handleViewAppointments = () => {
        onClose();
        router.push("/dashboard");
    };

    const isSessionExpired = isAuthError || (step === "error" && !error && !isLoading);

    return (
        <Modal
            open={isOpen}
            onClose={onClose}
            title={step === "confirm" ? "Confirmar Agendamento" : undefined}
            size="sm"
        >
            {step === "confirm" && (
                <div className="space-y-6">
                    <p className="text-sm text-neutral-text-muted">
                        Revise os detalhes da sua sessão antes de confirmar a solicitação.
                    </p>

                    <BookingSummary
                        professionalName={professionalName}
                        specialty={specialty}
                        date={date}
                        price={price}
                    />

                    {error && (
                        <div className="p-3 bg-rose-50 border border-rose-100 rounded-lg flex gap-3 text-rose-600">
                            <AlertCircle className="w-5 h-5 shrink-0" />
                            <p className="text-xs font-medium">{error}</p>
                        </div>
                    )}

                    <div className="flex gap-3 pt-2">
                        <button
                            onClick={onClose}
                            className="flex-1 px-4 py-3 border border-neutral-border rounded-xl text-sm font-bold text-neutral-text-muted hover:bg-neutral-surface transition-colors"
                        >
                            Cancelar
                        </button>
                        <button
                            onClick={handleConfirm}
                            disabled={isLoading}
                            className="flex-2 px-4 py-3 bg-brand-primary text-white rounded-xl text-sm font-bold shadow-lg shadow-brand-primary/20 hover:shadow-xl hover:bg-brand-primary-dark transition-all disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center gap-2"
                        >
                            {isLoading ? (
                                <>
                                    <Loader2 className="w-4 h-4 animate-spin" />
                                    Confirmando...
                                </>
                            ) : (
                                "Confirmar Solicitação"
                            )}
                        </button>
                    </div>
                </div>
            )}

            {step === "success" && (
                <div className="py-6 text-center space-y-6">
                    <div className="w-16 h-16 bg-emerald-100 text-emerald-600 rounded-full flex items-center justify-center mx-auto">
                        <CheckCircle2 className="w-10 h-10" />
                    </div>

                    <div className="space-y-2">
                        <h3 className="text-xl font-extrabold text-neutral-text-strong">Solicitação Enviada!</h3>
                        <p className="text-sm text-neutral-text-muted px-4">
                            Sua solicitação foi enviada para <strong>{professionalName}</strong>. 
                            Você será notificado assim que ela for confirmada.
                        </p>
                    </div>

                    <div className="flex flex-col gap-3 pt-4">
                        {professionalPhone && (
                            <button
                                onClick={() => window.open(`https://wa.me/55${professionalPhone.replace(/\D/g, '')}?text=Olá! Acabei de enviar uma solicitação de agendamento pelo Fisiolink para o dia ${new Date(date).toLocaleString('pt-BR')}. Gostaria de confirmar o acerto.`, '_blank')}
                                className="w-full py-3 bg-[#25D366] text-white rounded-xl text-sm font-bold shadow-lg shadow-[#25D366]/20 hover:bg-[#128C7E] transition-all flex items-center justify-center gap-2"
                            >
                                Confirmar Acerto no WhatsApp
                            </button>
                        )}
                        <button
                            onClick={handleViewAppointments}
                            className="w-full py-3 bg-brand-primary text-white rounded-xl text-sm font-bold shadow-lg shadow-brand-primary/20 hover:bg-brand-primary-dark transition-all"
                        >
                            Ver Meus Agendamentos
                        </button>
                        <button
                            onClick={onClose}
                            className="w-full py-3 text-sm font-bold text-neutral-text-muted hover:text-neutral-text-strong transition-colors"
                        >
                            Fechar
                        </button>
                    </div>
                </div>
            )}

            {step === "error" && (
                <div className="py-6 text-center space-y-6">
                    <div className="w-16 h-16 bg-rose-100 text-rose-600 rounded-full flex items-center justify-center mx-auto">
                        <AlertCircle className="w-10 h-10" />
                    </div>
                    
                    {isSessionExpired ? (
                        <>
                            <div className="space-y-2">
                                <h3 className="text-xl font-extrabold text-neutral-text-strong">Sessão Expirada</h3>
                                <p className="text-sm text-neutral-text-muted px-4">
                                    Sua sessão expirou por segurança. Por favor, faça login novamente para confirmar seu agendamento.
                                </p>
                            </div>

                            <div className="flex flex-col gap-3 pt-4">
                                <button
                                    onClick={() => {
                                        onClose();
                                        window.location.reload();
                                    }}
                                    className="w-full py-3 bg-brand-primary text-white rounded-xl text-sm font-bold shadow-lg shadow-brand-primary/20 hover:bg-brand-primary-dark transition-all"
                                >
                                    Fazer Login Novamente
                                </button>
                                <button
                                    onClick={onClose}
                                    className="w-full py-3 text-sm font-bold text-neutral-text-muted hover:text-neutral-text-strong transition-colors"
                                >
                                    Voltar
                                </button>
                            </div>
                        </>
                    ) : (
                        <>
                            <div className="space-y-2">
                                <h3 className="text-xl font-extrabold text-neutral-text-strong">Ops! Algo deu errado</h3>
                                <p className="text-sm text-neutral-text-muted px-4">
                                    {error || "Não conseguimos processar seu agendamento no momento. Por favor, tente novamente mais tarde."}
                                </p>
                            </div>

                            <div className="flex flex-col gap-3 pt-4">
                                <button
                                    onClick={() => setStep("confirm")}
                                    className="w-full py-3 bg-neutral-text-strong text-white rounded-xl text-sm font-bold hover:bg-neutral-text-strong/90 transition-all"
                                >
                                    Tentar Novamente
                                </button>
                                <button
                                    onClick={onClose}
                                    className="w-full py-3 text-sm font-bold text-neutral-text-muted hover:text-neutral-text-strong transition-colors"
                                >
                                    Voltar
                                </button>
                            </div>
                        </>
                    )}
                </div>
            )}
        </Modal>
    );
}
