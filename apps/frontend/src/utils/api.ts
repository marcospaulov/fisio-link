import { DEFAULT_PROFILE_BOOKING, type ProfileData } from "@/consts/perfil";
import type { Professional } from "@/consts/search";
import { UserRole, isUserRole } from "@/dtos";

const DEFAULT_PROFILE_COVER_IMAGE =
    "https://images.unsplash.com/photo-1576091160550-2173dba999ef?auto=format&fit=crop&w=1200&q=80";

const DEFAULT_PROFILE_AVATAR =
    "https://images.unsplash.com/photo-1559839734-2b71ea197ec2?auto=format&fit=crop&w=400&q=80";

type UnknownRecord = Record<string, unknown>;

function asRecord(value: unknown): UnknownRecord | null {
    return value !== null && typeof value === "object" ? (value as UnknownRecord) : null;
}

function asString(value: unknown): string | null {
    return typeof value === "string" && value.trim().length > 0 ? value.trim() : null;
}

function asNumber(value: unknown): number | null {
    if (typeof value === "number" && Number.isFinite(value)) {
        return value;
    }

    if (typeof value === "string") {
        const parsed = Number(value.replace(/[^\d.,-]/g, "").replace(",", "."));
        return Number.isFinite(parsed) ? parsed : null;
    }

    return null;
}

function asBoolean(value: unknown): boolean | null {
    return typeof value === "boolean" ? value : null;
}

function formatPrice(value: unknown): string {
    const stringValue = asString(value);
    if (stringValue) {
        return stringValue.startsWith("R$") ? stringValue : `R$ ${stringValue}`;
    }

    const numericValue = asNumber(value);
    if (numericValue === null) {
        return "R$ 0";
    }

    return new Intl.NumberFormat("pt-BR", {
        style: "currency",
        currency: "BRL",
        maximumFractionDigits: 0,
    }).format(numericValue);
}

function formatRating(value: unknown): string {
    const numericValue = asNumber(value);
    if (numericValue === null) {
        return "0.0";
    }

    return numericValue.toFixed(1);
}

function formatReviews(value: unknown): string {
    const numericValue = asNumber(value);
    return `(${numericValue ?? 0} avaliações)`;
}

function formatDistance(value: unknown): string {
    const stringValue = asString(value);
    if (stringValue) {
        return stringValue.includes("km") ? stringValue : `${stringValue} km`;
    }

    const numericValue = asNumber(value);
    if (numericValue === null) {
        return "N/D";
    }

    return `${numericValue.toFixed(1)} km`;
}

function joinSpecialties(value: unknown): string {
    if (Array.isArray(value)) {
        const specialties = value
            .map((item) => asString(item))
            .filter((item): item is string => Boolean(item));

        if (specialties.length > 0) {
            return specialties.join(" • ");
        }
    }

    return asString(value) ?? "Especialidade não informada";
}

function resolveName(record: UnknownRecord): string {
    return (
        asString(record.name) ??
        asString(record.fullName) ??
        asString(record.nome) ??
        "Profissional"
    );
}

function resolveLocation(record: UnknownRecord): string {
    const address = asRecord(record.endereco) ?? asRecord(record.address);
    const city = asString(address?.cidade) ?? asString(address?.city);
    const state = asString(address?.estado) ?? asString(address?.state);

    if (city && state) {
        return `${city}, ${state}`;
    }

    return city ?? state ?? asString(record.location) ?? "Localização não informada";
}

export function getApiBaseUrl(): string {
    return process.env.NEXT_PUBLIC_API_URL!;
}

export function getRoleFromJwtToken(token: string): UserRole | null {
    const parts = token.split(".");
    if (parts.length !== 3) {
        return null;
    }

    try {
        const payload = JSON.parse(atob(parts[1].replace(/-/g, "+").replace(/_/g, "/"))) as {
            role?: unknown;
            user?: { role?: unknown };
        };

        const role = typeof payload.role === "string"
            ? payload.role
            : typeof payload.user?.role === "string"
                ? payload.user.role
                : null;

        return isUserRole(role) ? role : null;
    } catch {
        return null;
    }
}

export function normalizeProfessionalsResponse(payload: unknown): {
    professionals: Professional[];
    total: number;
} {
    const root = asRecord(payload);
    const rawProfessionals = Array.isArray(root?.professionals)
        ? root.professionals
        : Array.isArray(payload)
            ? payload
            : [];

    const professionals = rawProfessionals
        .map((item) => {
            const record = asRecord(item);
            if (!record) {
                return null;
            }

            const therapist = asRecord(record.fisioterapeuta) ?? asRecord(record.provider);
            const name = resolveName(record);
            const id =
                asString(record.id) ??
                asString(record.userId) ??
                asString(record.clerkId) ??
                name.toLowerCase().replace(/\s+/g, "-");

            const professional: Professional = {
                id,
                name,
                specialties: joinSpecialties(
                    record.specialties ??
                    record.especialidade ??
                    record.especialidades ??
                    therapist?.especialidade,
                ),
                image:
                    asString(record.image) ??
                    asString(record.imageUrl) ??
                    asString(record.avatarUrl) ??
                    asString(record.photoUrl) ??
                    DEFAULT_PROFILE_AVATAR,
                imageAlt: asString(record.imageAlt) ?? `Foto de ${name}`,
                rating: formatRating(record.rating ?? record.nota ?? therapist?.mediaAvaliacao),
                reviews: formatReviews(
                    record.reviews ??
                    record.totalReviews ??
                    record.avaliacoes ??
                    therapist?.totalAvaliacoes,
                ),
                distance: formatDistance(
                    record.distance ??
                    record.distanceKm ??
                    record.distancia ??
                    therapist?.distance ??
                    therapist?.distancia,
                ),
                isAvailable:
                    asBoolean(record.isAvailable ?? record.available ?? record.disponivel) ?? false,
                sessionPrice: formatPrice(
                    record.sessionPrice ??
                    record.valorSessao ??
                    record.price ??
                    therapist?.valorAtendimento,
                ),
                nextSlot:
                    asString(record.nextSlot) ??
                    asString(record.nextAvailableSlot) ??
                    asString(record.proximoHorario) ??
                    undefined,
                nextSlotAvailable:
                    asBoolean(record.nextSlotAvailable ?? record.hasNextSlot ?? record.proximoHorarioDisponivel) ??
                    undefined,
                serviceType:
                    asString(record.serviceType) ??
                    asString(record.tipoAtendimento) ??
                    undefined,
                cep: asString(asRecord(record.endereco)?.cep) ?? asString(record.cep) ?? undefined,
            };

            return professional;
        })
        .filter((item): item is Professional => item !== null);

    const total = asNumber(root?.total) ?? professionals.length;

    return { professionals, total };
}

export function normalizeProfileResponse(payload: unknown, profileId: string): ProfileData | null {
    const root = asRecord(payload);
    const data = asRecord(root?.profile) ?? root;

    if (!data) {
        return null;
    }

    const name = resolveName(data);
    const id = asString(data.id) ?? asString(data.userId) ?? profileId;
    const title = joinSpecialties(data.specialties ?? data.especialidade ?? data.especialidades ?? data.title);
    const ratingLabel = `${formatRating(data.rating ?? data.nota)} ${formatReviews(data.reviews ?? data.totalReviews ?? data.avaliacoes)}`;
    const location = resolveLocation(data);
    const image =
        asString(data.avatarUrl) ??
        asString(data.image) ??
        asString(data.imageUrl) ??
        asString(data.photoUrl) ??
        DEFAULT_PROFILE_AVATAR;

    const registration =
        asString(data.crefito) ??
        asString(data.registroProfissional) ??
        asString(data.registration);

    const details = [
        { id: "specialty", label: "Especialidade", value: title },
        registration ? { id: "registration", label: "Registro", value: registration } : null,
    ].filter((item): item is { id: string; label: string; value: string } => Boolean(item));

    const servicesSource = Array.isArray(data.services)
        ? data.services
        : Array.isArray(data.servicos)
            ? data.servicos
            : [];

    const services = servicesSource
        .map((item, index) => {
            const record = asRecord(item);
            if (!record) {
                return null;
            }

            return {
                id: asString(record.id) ?? `service-${index + 1}`,
                name: asString(record.name) ?? asString(record.nome) ?? `Servico ${index + 1}`,
                price: formatPrice(record.price ?? record.valor ?? record.valorSessao),
            };
        })
        .filter((item): item is { id: string; name: string; price: string } => Boolean(item));

    return {
        id,
        bio:
            asString(data.bio) ??
            asString(data.descricao) ??
            asString(data.about) ??
            "Perfil profissional disponivel para atendimento.",
        professional: {
            id,
            name,
            title,
            location,
            ratingLabel,
            avatarAlt: `Foto de ${name}`,
            avatarUrl: image,
            coverImageUrl:
                asString(data.coverImageUrl) ??
                asString(data.capaUrl) ??
                DEFAULT_PROFILE_COVER_IMAGE,
            verificationLabel: registration ? "CREFITO Verificado" : "Perfil verificado",
            verificationIcon: "verified",
            messageLabel: "Mensagem",
        },
        details,
        services:
            services.length > 0
                ? services
                : [
                    {
                        id: "default-service",
                        name: title,
                        price: formatPrice(data.valorSessao),
                    },
                ],
        booking: {
            ...DEFAULT_PROFILE_BOOKING,
            weekDays: [...DEFAULT_PROFILE_BOOKING.weekDays],
            days: [...DEFAULT_PROFILE_BOOKING.days],
            timeSlots: [...DEFAULT_PROFILE_BOOKING.timeSlots],
        },
    };
}