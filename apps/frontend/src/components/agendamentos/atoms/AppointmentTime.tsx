import { format, parseISO, isValid } from "date-fns";
import { ptBR } from "date-fns/locale";

type AppointmentTimeProps = {
    date: string;
    showFullDate?: boolean;
};

export function AppointmentTime({ date, showFullDate = true }: AppointmentTimeProps) {
    if (!date) return null;

    const parsedDate = parseISO(date);
    if (!isValid(parsedDate)) {
        return <span className="text-sm text-neutral-text-muted">Data inválida</span>;
    }

    return (
        <div className="flex flex-col">
            <span className="text-sm font-bold text-neutral-text-strong">
                {format(parsedDate, "HH:mm")}
            </span>
            {showFullDate && (
                <span className="text-[10px] text-neutral-text-muted uppercase tracking-wider">
                    {format(parsedDate, "dd 'de' MMMM", { locale: ptBR })}
                </span>
            )}
        </div>
    );

}
