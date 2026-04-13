export function formatCep(rawValue: string): string {
    const digitsOnly = rawValue.replace(/\D/g, "").slice(0, 8);

    if (digitsOnly.length <= 5) {
        return digitsOnly;
    }

    return `${digitsOnly.slice(0, 5)}-${digitsOnly.slice(5)}`;
}
