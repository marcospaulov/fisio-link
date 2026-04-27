import { FormEvent, useState } from "react";
import { Star } from "lucide-react";
import type { Agendamento } from "@/dtos";
import { StatusBadge } from "../atoms/StatusBadge";
import { AppointmentTime } from "../atoms/AppointmentTime";

type AppointmentCardProps = {
    appointment: Agendamento;
    role: "PACIENTE" | "FISIOTERAPEUTA";
    onAction?: (id: number, status: "CONFIRMADO" | "CANCELADO" | "CONCLUIDO") => void;
    onReview?: (idAgendamento: number, nota: number, comentario?: string) => Promise<void> | void;
};

export function AppointmentCard({ appointment, role, onAction, onReview }: AppointmentCardProps) {
    const isProfessional = role === "FISIOTERAPEUTA";
    const name = isProfessional
        ? appointment.paciente?.usuario.nome
        : appointment.fisioterapeuta?.usuario.nome;
    const [isReviewOpen, setIsReviewOpen] = useState(false);
    const [reviewNote, setReviewNote] = useState(5);
    const [reviewComment, setReviewComment] = useState("");
    const [reviewError, setReviewError] = useState<string | null>(null);
    const [isSubmittingReview, setIsSubmittingReview] = useState(false);

    const showPendingActions = isProfessional && appointment.status === "PENDENTE";
    const showConfirmedActions = isProfessional && appointment.status === "CONFIRMADO";
    const canReview = !isProfessional && appointment.status === "CONCLUIDO" && !appointment.avaliacao;
    const hasReview = !isProfessional && appointment.status === "CONCLUIDO" && Boolean(appointment.avaliacao);

    const handleSubmitReview = async (event: FormEvent<HTMLFormElement>) => {
        event.preventDefault();

        if (!onReview) return;

        setIsSubmittingReview(true);
        setReviewError(null);

        try {
            await onReview(appointment.idAgendamento, reviewNote, reviewComment.trim() || undefined);
            setIsReviewOpen(false);
            setReviewComment("");
            setReviewNote(5);
        } catch (err) {
            setReviewError(err instanceof Error ? err.message : "Não foi possível enviar sua avaliação.");
        } finally {
            setIsSubmittingReview(false);
        }
    };

    return (
        <div className="bg-neutral-canvas border border-neutral-border rounded-xl p-4 shadow-sm hover:shadow-md transition-shadow">
            <div className="flex items-center justify-between mb-3">
                <AppointmentTime date={appointment.dataHora} />
                <StatusBadge status={appointment.status} />
            </div>

            <div className="mb-4">
                <p className="text-xs text-neutral-text-muted mb-0.5">
                    {isProfessional ? "Paciente" : "Fisioterapeuta"}
                </p>
                <p className="text-sm font-bold text-neutral-text-strong">{name || "N/A"}</p>
            </div>

            {appointment.observacoes && (
                <div className="mb-4 p-2 bg-neutral-surface rounded text-[11px] text-neutral-text-muted italic">
                    &quot;{appointment.observacoes}&quot;
                </div>
            )}

            {showPendingActions && (
                <div className="flex gap-2">
                    <button
                        onClick={() => onAction?.(appointment.idAgendamento, "CONFIRMADO")}
                        className="flex-1 bg-emerald-600 hover:bg-emerald-700 text-white py-2 rounded-lg text-xs font-bold transition-colors"
                    >
                        Confirmar
                    </button>
                    <button
                        onClick={() => onAction?.(appointment.idAgendamento, "CANCELADO")}
                        className="flex-1 bg-rose-50 hover:bg-rose-100 text-rose-600 py-2 rounded-lg text-xs font-bold border border-rose-100 transition-colors"
                    >
                        Recusar
                    </button>
                </div>
            )}

            {showConfirmedActions && (
                <div className="flex gap-2">
                    <button
                        onClick={() => onAction?.(appointment.idAgendamento, "CONCLUIDO")}
                        className="flex-1 bg-emerald-600 hover:bg-emerald-700 text-white py-2 rounded-lg text-xs font-bold transition-colors"
                    >
                        Concluir
                    </button>
                    <button
                        onClick={() => onAction?.(appointment.idAgendamento, "CANCELADO")}
                        className="flex-1 bg-rose-50 hover:bg-rose-100 text-rose-600 py-2 rounded-lg text-xs font-bold border border-rose-100 transition-colors"
                    >
                        Cancelar
                    </button>
                </div>
            )}

            {!showPendingActions && appointment.status === "PENDENTE" && !isProfessional && (
                <button
                    onClick={() => onAction?.(appointment.idAgendamento, "CANCELADO")}
                    className="w-full bg-neutral-surface hover:bg-neutral-border text-neutral-text-muted py-2 rounded-lg text-xs font-bold transition-colors"
                >
                    Cancelar Solicitação
                </button>
            )}

            {canReview && !isReviewOpen && (
                <button
                    onClick={() => setIsReviewOpen(true)}
                    className="w-full bg-amber-500 hover:bg-amber-600 text-white py-2 rounded-lg text-xs font-bold transition-colors"
                >
                    Avaliar atendimento
                </button>
            )}

            {canReview && isReviewOpen && (
                <form onSubmit={handleSubmitReview} className="space-y-3 border-t border-neutral-border pt-3">
                    <p className="text-xs font-bold text-neutral-text-strong">Como foi o atendimento?</p>

                    <div className="flex gap-1">
                        {[1, 2, 3, 4, 5].map((value) => (
                            <button
                                key={value}
                                type="button"
                                onClick={() => setReviewNote(value)}
                                className={`w-8 h-8 rounded-md text-sm font-black border transition-colors ${reviewNote >= value
                                    ? "bg-amber-100 text-amber-700 border-amber-200"
                                    : "bg-neutral-surface text-neutral-text-muted border-neutral-border"
                                    }`}
                                aria-label={`Nota ${value}`}
                            >
                                <Star
                                    className="w-4 h-4 mx-auto"
                                    fill={reviewNote >= value ? "currentColor" : "none"}
                                />
                            </button>
                        ))}
                    </div>

                    <textarea
                        value={reviewComment}
                        onChange={(e) => setReviewComment(e.target.value)}
                        rows={3}
                        maxLength={400}
                        placeholder="Comentário (opcional)"
                        className="w-full rounded-lg border border-neutral-border bg-neutral-surface px-3 py-2 text-xs text-neutral-text-strong outline-none focus:ring-2 focus:ring-brand-primary/30"
                    />

                    {reviewError && (
                        <p className="text-[11px] text-rose-600">{reviewError}</p>
                    )}

                    <div className="flex gap-2">
                        <button
                            type="submit"
                            disabled={isSubmittingReview}
                            className="flex-1 bg-brand-primary hover:bg-brand-primary-dark text-white py-2 rounded-lg text-xs font-bold transition-colors disabled:opacity-60 disabled:cursor-not-allowed"
                        >
                            {isSubmittingReview ? "Enviando..." : "Enviar avaliação"}
                        </button>
                        <button
                            type="button"
                            onClick={() => {
                                setIsReviewOpen(false);
                                setReviewError(null);
                            }}
                            className="px-3 bg-neutral-surface hover:bg-neutral-border text-neutral-text-muted py-2 rounded-lg text-xs font-bold transition-colors"
                        >
                            Cancelar
                        </button>
                    </div>
                </form>
            )}

            {hasReview && appointment.avaliacao && (
                <div className="border-t border-neutral-border pt-3 space-y-2">
                    <p className="text-xs font-bold text-neutral-text-strong">Sua avaliação</p>
                    <div className="flex items-center gap-1 text-amber-700">
                        {[1, 2, 3, 4, 5].map((value) => (
                            <Star
                                key={value}
                                className="w-4 h-4"
                                fill={appointment.avaliacao && appointment.avaliacao.nota >= value ? "currentColor" : "none"}
                            />
                        ))}
                    </div>
                    {appointment.avaliacao.comentario && (
                        <p className="text-[11px] text-neutral-text-muted italic">
                            &quot;{appointment.avaliacao.comentario}&quot;
                        </p>
                    )}
                </div>
            )}
        </div>
    );
}
