"use client";

import { useState } from "react";
import { useDisponibilidade, type CreateDisponibilidadePayload } from "@/hooks/useDisponibilidade";
import { CalendarDays, Clock3, Plus, Trash2, X } from "lucide-react";

const DIAS_SEMANA = [
    { value: "SEGUNDA", label: "Segunda-feira" },
    { value: "TERCA", label: "Terça-feira" },
    { value: "QUARTA", label: "Quarta-feira" },
    { value: "QUINTA", label: "Quinta-feira" },
    { value: "SEXTA", label: "Sexta-feira" },
    { value: "SABADO", label: "Sábado" },
    { value: "DOMINGO", label: "Domingo" },
];

export function DisponibilidadeManager() {
    const { disponibilidades, isLoading, error, addDisponibilidade, removeDisponibilidade, refetch } = useDisponibilidade();
    const [isAdding, setIsAdding] = useState(false);
    const [formData, setFormData] = useState<CreateDisponibilidadePayload>({
        diaSemana: "SEGUNDA",
        horaInicio: "08:00",
        horaFim: "09:00",
    });

    const handleAdd = async (e: React.FormEvent) => {
        e.preventDefault();
        try {
            await addDisponibilidade(formData);
            setIsAdding(false);
        } catch (err) {
            // Error is already handled by toast in the hook
            console.error("[DisponibilidadeManager] Failed to add:", err);
        }
    };

    const grouped = DIAS_SEMANA.map(dia => ({
        ...dia,
        slots: disponibilidades.filter(d => d.diaSemana === dia.value).sort((a, b) => a.horaInicio.localeCompare(b.horaInicio)),
    }));

    if (isLoading && disponibilidades.length === 0) {
        return (
            <div className="flex items-center justify-center p-12">
                <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-brand-primary"></div>
            </div>
        );
    }

    if (error) {
        return (
            <div className="bg-status-error/10 border border-status-error/20 rounded-xl p-6 text-center space-y-4">
                <p className="text-status-error font-medium">{error}</p>
                <button
                    onClick={() => refetch()}
                    className="text-brand-primary font-bold hover:underline"
                >
                    Tentar novamente
                </button>
            </div>
        );
    }

    return (
        <div className="space-y-8 animate-in fade-in slide-in-from-bottom-4 duration-700">
            <header className="flex items-center justify-between">
                <div className="flex items-start gap-3">
                    <div className="w-10 h-10 rounded-xl bg-brand-primary/10 border border-brand-primary/20 flex items-center justify-center mt-0.5">
                        <CalendarDays className="w-5 h-5 text-brand-primary" />
                    </div>
                    <div>
                        <h2 className="text-2xl font-black text-neutral-text-strong tracking-tight">Gestão de Horários</h2>
                        <p className="text-neutral-text-muted text-sm mt-1">Configure sua disponibilidade semanal para agendamentos.</p>
                    </div>
                </div>
                <button
                    onClick={() => setIsAdding(!isAdding)}
                    className="bg-brand-primary hover:bg-brand-primary-hover text-neutral-text-strong px-4 py-2 rounded-xl font-bold flex items-center gap-2 transition-all active:scale-95 shadow-soft"
                >
                    {isAdding ? <X className="w-5 h-5" /> : <Plus className="w-5 h-5" />}
                    {isAdding ? "Cancelar" : "Novo Horário"}
                </button>
            </header>

            {isAdding && (
                <form
                    onSubmit={handleAdd}
                    className="bg-neutral-canvas p-6 rounded-2xl border border-neutral-border shadow-premium animate-in zoom-in-95 duration-300"
                >
                    <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                        <div>
                            <label className="block text-xs font-bold text-neutral-text-muted uppercase mb-2">Dia da Semana</label>
                            <select
                                value={formData.diaSemana}
                                onChange={e => setFormData({ ...formData, diaSemana: e.target.value })}
                                className="w-full bg-neutral-surface border border-neutral-border rounded-xl px-4 py-3 text-sm focus:ring-2 focus:ring-brand-primary/20 outline-none transition-all"
                            >
                                {DIAS_SEMANA.map(dia => (
                                    <option key={dia.value} value={dia.value}>{dia.label}</option>
                                ))}
                            </select>
                        </div>
                        <div>
                            <label className="block text-xs font-bold text-neutral-text-muted uppercase mb-2">Hora Início</label>
                            <input
                                type="time"
                                value={formData.horaInicio}
                                onChange={e => setFormData({ ...formData, horaInicio: e.target.value })}
                                className="w-full bg-neutral-surface border border-neutral-border rounded-xl px-4 py-3 text-sm focus:ring-2 focus:ring-brand-primary/20 outline-none transition-all"
                            />
                        </div>
                        <div>
                            <label className="block text-xs font-bold text-neutral-text-muted uppercase mb-2">Hora Fim</label>
                            <input
                                type="time"
                                value={formData.horaFim}
                                onChange={e => setFormData({ ...formData, horaFim: e.target.value })}
                                className="w-full bg-neutral-surface border border-neutral-border rounded-xl px-4 py-3 text-sm focus:ring-2 focus:ring-brand-primary/20 outline-none transition-all"
                            />
                        </div>
                    </div>
                    <div className="mt-6 flex justify-end">
                        <button
                            type="submit"
                            className="bg-brand-primary hover:bg-brand-primary-hover text-neutral-text-strong px-8 py-3 rounded-xl font-bold transition-all active:scale-95"
                        >
                            Salvar Horário
                        </button>
                    </div>
                </form>
            )}

            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                {grouped.map(dia => (
                    <div key={dia.value} className="bg-neutral-canvas rounded-2xl border border-neutral-border p-6 hover:shadow-premium transition-all duration-300">
                        <div className="flex items-center justify-between mb-4">
                            <h3 className="font-bold text-neutral-text-strong flex items-center gap-2">
                                <CalendarDays className="w-4 h-4 text-brand-primary" />
                                {dia.label}
                            </h3>
                            <span className="text-[10px] font-black uppercase text-neutral-text-muted bg-neutral-surface px-2 py-1 rounded-md">
                                {dia.slots.length} slots
                            </span>
                        </div>

                        <div className="space-y-2">
                            {dia.slots.map(slot => (
                                <div key={slot.idDisponibilidade} className="flex items-center justify-between bg-neutral-surface/50 p-3 rounded-xl border border-transparent hover:border-neutral-border transition-all group">
                                    <div className="flex items-center gap-3">
                                        <div className="w-7 h-7 rounded-lg bg-status-success/10 text-status-success flex items-center justify-center">
                                            <Clock3 className="w-4 h-4" />
                                        </div>
                                        <span className="text-sm font-medium text-neutral-text-strong">
                                            {slot.horaInicio} — {slot.horaFim}
                                        </span>
                                    </div>
                                    <button
                                        onClick={() => removeDisponibilidade(slot.idDisponibilidade)}
                                        className="opacity-0 group-hover:opacity-100 p-2 hover:bg-status-error/10 text-status-error rounded-lg transition-all"
                                        title="Remover horário"
                                    >
                                        <Trash2 className="w-4 h-4" />
                                    </button>
                                </div>
                            ))}
                            {dia.slots.length === 0 && (
                                <p className="text-xs text-neutral-text-muted italic py-2">Nenhum horário cadastrado.</p>
                            )}
                        </div>
                    </div>
                ))}
            </div>

        </div>
    );
}
