import { StatusAgendamento } from "@/dtos";

type StatusBadgeProps = {
    status: StatusAgendamento;
};

export function StatusBadge({ status }: StatusBadgeProps) {
    const config = {
        [StatusAgendamento.PENDENTE]: {
            label: "Pendente",
            className: "bg-amber-100 text-amber-700 border-amber-200",
        },
        [StatusAgendamento.CONFIRMADO]: {
            label: "Confirmado",
            className: "bg-emerald-100 text-emerald-700 border-emerald-200",
        },
        [StatusAgendamento.CANCELADO]: {
            label: "Cancelado",
            className: "bg-rose-100 text-rose-700 border-rose-200",
        },
        [StatusAgendamento.CONCLUIDO]: {
            label: "Concluído",
            className: "bg-blue-100 text-blue-700 border-blue-200",
        },
        [StatusAgendamento.EXPIRADO]: {
            label: "Expirado",
            className: "bg-neutral-100 text-neutral-500 border-neutral-200",
        },
    };

    const { label, className } = config[status] || config[StatusAgendamento.PENDENTE];

    return (
        <span className={`px-2.5 py-0.5 rounded-full text-xs font-bold border ${className}`}>
            {label}
        </span>
    );
}
