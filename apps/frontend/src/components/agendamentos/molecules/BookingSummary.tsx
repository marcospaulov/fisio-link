import { format, parseISO } from "date-fns";
import { ptBR } from "date-fns/locale";

type BookingSummaryProps = {
    professionalName: string;
    specialty: string;
    date: string; // ISO
    price: string;
};

export function BookingSummary({ professionalName, specialty, date, price }: BookingSummaryProps) {
    const parsedDate = parseISO(date);

    return (
        <div className="bg-brand-primary/5 border border-brand-primary/10 rounded-xl p-5 space-y-4">
            <div className="flex items-start justify-between">
                <div>
                    <h4 className="text-sm font-bold text-neutral-text-strong">{professionalName}</h4>
                    <p className="text-xs text-neutral-text-muted">{specialty}</p>
                </div>
                <div className="text-right">
                    <p className="text-[10px] text-neutral-text-muted uppercase font-bold tracking-wider">Valor</p>
                    <p className="text-sm font-bold text-brand-primary">{price}</p>
                </div>
            </div>

            <div className="flex items-center gap-4 pt-4 border-t border-brand-primary/10">
                <div className="flex-1">
                    <p className="text-[10px] text-neutral-text-muted uppercase font-bold tracking-wider mb-1">Data</p>
                    <p className="text-xs font-bold text-neutral-text-strong">
                        {format(parsedDate, "EEEE, dd 'de' MMMM", { locale: ptBR })}
                    </p>
                </div>
                <div className="flex-1">
                    <p className="text-[10px] text-neutral-text-muted uppercase font-bold tracking-wider mb-1">Horário</p>
                    <p className="text-xs font-bold text-neutral-text-strong">
                        {format(parsedDate, "HH:mm")}
                    </p>
                </div>
            </div>
        </div>
    );
}
