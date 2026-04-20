export function formatCep(rawValue: string): string {
    const digitsOnly = rawValue.replace(/\D/g, "").slice(0, 8);

    return digitsOnly;
}
