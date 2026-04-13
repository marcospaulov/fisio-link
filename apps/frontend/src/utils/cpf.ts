export function formatCpf(rawValue: string): string {
    const digitsOnly = rawValue.replace(/\D/g, "").slice(0, 11);

    if (digitsOnly.length <= 3) {
        return digitsOnly;
    }

    if (digitsOnly.length <= 6) {
        return `${digitsOnly.slice(0, 3)}.${digitsOnly.slice(3)}`;
    }

    if (digitsOnly.length <= 9) {
        return `${digitsOnly.slice(0, 3)}.${digitsOnly.slice(3, 6)}.${digitsOnly.slice(6)}`;
    }

    return `${digitsOnly.slice(0, 3)}.${digitsOnly.slice(3, 6)}.${digitsOnly.slice(6, 9)}-${digitsOnly.slice(9)}`;
}
