import { DEFAULT_PROFILE_BOOKING, type ProfileData, type ProfileBooking, type ProfileCalendarDay, type ProfileTimeSlot } from "@/consts/perfil";
import type { Professional } from "@/consts/search";
import { UserRole, isUserRole, type Agendamento, type Disponibilidade } from "@/dtos";
import { format, addDays, startOfToday, getDay } from "date-fns";
import { ptBR } from "date-fns/locale";

const DEFAULT_PROFILE_COVER_IMAGE =
    "https://images.unsplash.com/photo-1576091160550-2173dba999ef?auto=format&fit=crop&w=1200&q=80";

const DEFAULT_PROFILE_AVATAR =
    "https://images.unsplash.com/photo-1559839734-2b71ea197ec2?auto=format&fit=crop&w=400&q=80";

type UnknownRecord = Record<string, unknown>;

/**
 * Backend Response Interfaces
 */
interface RawUser {
    id?: string | number;
    idUsuario?: string | number;
    nome?: string;
    name?: string;
    fullName?: string;
    email?: string;
    telefone?: string;
    clerkId?: string;
}

interface RawAddress {
    cidade?: string;
    city?: string;
    estado?: string;
    state?: string;
    cep?: string;
}

interface RawTherapist {
    idFisioterapeuta?: string | number;
    idUsuario?: string | number;
    especialidade?: string;
    especialidades?: string | string[];
    title?: string;
    specialties?: string | string[];
    telefone?: string;
    whatsapp?: string;
    phone?: string;
    valorAtendimento?: string | number;
    mediaAvaliacao?: string | number;
    totalAvaliacoes?: string | number;
    avaliacoes?: Array<{
        idAvaliacao?: string | number;
        nota?: string | number;
        comentario?: string;
        createdAt?: string;
    }>;
    bio?: string;
    descricao?: string;
    usuario?: RawUser;
    disponibilidades?: Disponibilidade[];
    distance?: string | number;
    distancia?: string | number;
    price?: string | number;
}

interface RawProfessionalPayload {
    id?: string | number;
    name?: string;
    fullName?: string;
    nome?: string;
    specialties?: string | string[];
    especialidade?: string;
    especialidades?: string | string[];
    image?: string;
    imageUrl?: string;
    avatarUrl?: string;
    photoUrl?: string;
    imageAlt?: string;
    rating?: string | number;
    nota?: string | number;
    reviews?: string | number;
    totalReviews?: string | number;
    avaliacoes?: string | number;
    distance?: string | number;
    distanceKm?: string | number;
    distancia?: string | number;
    isAvailable?: boolean;
    available?: boolean;
    disponivel?: boolean;
    sessionPrice?: string | number;
    valorSessao?: string | number;
    price?: string | number;
    nextSlot?: string;
    nextAvailableSlot?: string;
    proximoHorario?: string;
    nextSlotAvailable?: boolean;
    hasNextSlot?: boolean;
    proximoHorarioDisponivel?: boolean;
    serviceType?: string;
    tipoAtendimento?: string;
    endereco?: RawAddress;
    address?: RawAddress;
    cep?: string;
    fisioterapeuta?: RawTherapist;
    provider?: RawTherapist;
    disponibilidades?: Disponibilidade[];
    bio?: string;
    descricao?: string;
    about?: string;
    crefito?: string;
    registroProfissional?: string;
    registration?: string;
    coverImageUrl?: string;
    capaUrl?: string;
    title?: string;
    telefone?: string;
    whatsapp?: string;
    phone?: string;
}

function asRecord(value: unknown): UnknownRecord | null {
    return value !== null && typeof value === "object" ? (value as UnknownRecord) : null;
}

function asString(value: unknown): string | null {
    if (typeof value === "number") return String(value);
    return typeof value === "string" && value.trim().length > 0 ? value.trim() : null;
}

function resolveId(record: UnknownRecord, fallback: string = ""): string {
    const id =
        asString(record.id) ??
        asString(record.idUsuario) ??
        asString(record.userId) ??
        asString(record.clerkId);

    if (id) return id;

    const name = asString(record.nome) ?? asString(record.name) ?? "";
    if (name) return name.toLowerCase().replace(/\s+/g, "-");

    return fallback;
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

function getWhatsAppUrl(phoneValue: unknown): string | undefined {
    const raw = asString(phoneValue);
    if (!raw) return undefined;

    const digits = raw.replace(/\D/g, "");
    if (digits.length < 10) return undefined;

    let normalized = digits;

    if (digits.length === 10 || digits.length === 11) {
        normalized = `55${digits}`;
    } else if (!digits.startsWith("55")) {
        return undefined;
    }

    return `https://wa.me/${normalized}`;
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

interface RawAgendamento {
    idAgendamento?: string | number;
    idPaciente?: string | number;
    idFisioterapeuta?: string | number;
    dataHora?: string;
    status?: string;
    observacoes?: string;
    expiresAt?: string;
    createdAt?: string;
    updatedAt?: string;
    paciente?: {
        usuario?: RawUser;
    };
    fisioterapeuta?: {
        usuario?: RawUser;
    };
    avaliacao?: {
        idAvaliacao?: string | number;
        nota?: string | number;
        comentario?: string;
        createdAt?: string;
    } | null;
}

export function normalizeAgendamentosResponse(payload: unknown): Agendamento[] {
    const root = payload as { agendamentos?: RawAgendamento[] } | RawAgendamento[];
    const data = Array.isArray(root)
        ? root
        : (root as { agendamentos?: RawAgendamento[] })?.agendamentos ?? [];

    if (!Array.isArray(data)) return [];

    return data.map((item) => {
        const record = item as RawAgendamento;
        const paciente = record.paciente;
        const fisioterapeuta = record.fisioterapeuta;

        return {
            idAgendamento: asNumber(record.idAgendamento) ?? 0,
            idPaciente: asNumber(record.idPaciente) ?? 0,
            idFisioterapeuta: asNumber(record.idFisioterapeuta) ?? 0,
            dataHora: asString(record.dataHora) ?? "",
            status: (asString(record.status) as Agendamento["status"]) ?? "PENDENTE",
            observacoes: asString(record.observacoes) ?? undefined,
            expiresAt: asString(record.expiresAt) ?? undefined,
            createdAt: asString(record.createdAt) ?? "",
            updatedAt: asString(record.updatedAt) ?? "",
            paciente: paciente ? {
                usuario: {
                    nome: asString(paciente.usuario?.nome) ?? "Paciente",
                    email: asString(paciente.usuario?.email) ?? "",
                    telefone: asString(paciente.usuario?.telefone) ?? undefined,
                }
            } : undefined,
            fisioterapeuta: fisioterapeuta ? {
                usuario: {
                    nome: asString(fisioterapeuta.usuario?.nome) ?? "Profissional",
                    email: asString(fisioterapeuta.usuario?.email) ?? "",
                }
            } : undefined,
            avaliacao: record.avaliacao ? {
                idAvaliacao: asNumber(record.avaliacao.idAvaliacao) ?? 0,
                nota: asNumber(record.avaliacao.nota) ?? 0,
                comentario: asString(record.avaliacao.comentario) ?? undefined,
                createdAt: asString(record.avaliacao.createdAt) ?? undefined,
            } : undefined,
        } as Agendamento;
    });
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

const WEEK_DAY_MAP: Record<string, number> = {
    DOMINGO: 0,
    SEGUNDA: 1,
    TERCA: 2,
    QUARTA: 3,
    QUINTA: 4,
    SEXTA: 5,
    SABADO: 6,
};

function getBookingData(data: RawProfessionalPayload): ProfileBooking {
    const therapist = data.fisioterapeuta ?? data.provider ?? data;
    const disponibilidades = Array.isArray(therapist?.disponibilidades)
        ? therapist.disponibilidades
        : [];

    const today = startOfToday();
    const days: ProfileCalendarDay[] = [];
    const monthSet = new Set<string>();

    // Gerar próximos 14 dias
    for (let i = 0; i < 14; i++) {
        const date = addDays(today, i);
        const dayOfWeekIndex = getDay(date);
        const isoDate = format(date, "yyyy-MM-dd");
        const dayOfMonth = format(date, "d");

        monthSet.add(format(date, "MMMM yyyy", { locale: ptBR }));

        const isAvailable = disponibilidades.some((d: Disponibilidade) => {
            const backendDay = d.diaSemana;
            return backendDay && WEEK_DAY_MAP[backendDay] === dayOfWeekIndex;
        });

        days.push({
            id: isoDate,
            label: dayOfMonth,
            isAvailable,
            isSelected: i === 0 && isAvailable,
        });
    }

    // Extrair horários vinculados aos dias da semana
    const timeSlots: ProfileTimeSlot[] = disponibilidades
        .map((d: Disponibilidade) => {
            const start = d.horaInicio;
            const backendDay = d.diaSemana;
            const dayOfWeek = backendDay ? WEEK_DAY_MAP[backendDay] : -1;

            if (!start || dayOfWeek === -1) return null;

            return {
                id: `${dayOfWeek}-${start}`,
                label: start,
                isAvailable: true,
                dayOfWeek,
            };
        })
        .filter((slot): slot is ProfileTimeSlot => slot !== null)
        .sort((a: ProfileTimeSlot, b: ProfileTimeSlot) => a.label.localeCompare(b.label));

    // Fallback se não houver disponibilidade cadastrada
    if (days.length === 0 || timeSlots.length === 0) {
        return DEFAULT_PROFILE_BOOKING;
    }

    // Se houver mais de um mês, mostrar o intervalo
    const months = Array.from(monthSet);
    const monthLabel = months.length > 1
        ? `${months[0].split(' ')[0]} - ${months[months.length - 1]}`
        : months[0];

    return {
        monthLabel: monthLabel.charAt(0).toUpperCase() + monthLabel.slice(1),
        weekDays: ["Dom", "Seg", "Ter", "Qua", "Qui", "Sex", "Sab"],
        days,
        timeSlots,
    };
}

export function getApiBaseUrl(): string {
    return process.env.NEXT_PUBLIC_API_URL!;
}

export function isTokenExpired(token: string): boolean {
    const parts = token.split(".");
    if (parts.length !== 3) {
        if (process.env.NODE_ENV === "development") {
            console.warn("[isTokenExpired] Invalid token format (parts !== 3)");
        }
        return true;
    }

    try {
        // Base64URL decode with padding
        let base64 = parts[1].replace(/-/g, "+").replace(/_/g, "/");
        while (base64.length % 4 !== 0) {
            base64 += "=";
        }

        const payload = JSON.parse(atob(base64)) as {
            exp?: number;
            iat?: number;
        };

        if (!payload.exp) {
            if (process.env.NODE_ENV === "development") {
                console.debug("[isTokenExpired] Token has no exp claim, assuming valid");
            }
            return false;
        }

        const currentTime = Math.floor(Date.now() / 1000);
        const expired = payload.exp < currentTime + 10;

        if (process.env.NODE_ENV === "development" && expired) {
            console.warn("[isTokenExpired] Token expired!", {
                exp: payload.exp,
                iat: payload.iat,
                now: currentTime,
                diff: payload.exp - currentTime
            });
        }

        return expired;
    } catch (err) {
        if (process.env.NODE_ENV === "development") {
            console.error("[isTokenExpired] Failed to decode token:", err);
        }
        return true;
    }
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
    const root = payload as { professionals?: RawProfessionalPayload[]; total?: number };
    const rawProfessionals = Array.isArray(root?.professionals)
        ? root.professionals
        : Array.isArray(payload)
            ? (payload as RawProfessionalPayload[])
            : [];

    const professionals = rawProfessionals
        .map((record) => {
            if (!record || typeof record !== "object") {
                return null;
            }

            const therapist = record.fisioterapeuta ?? record.provider;
            const name = resolveName(record as unknown as UnknownRecord);
            const id = resolveId(record as unknown as UnknownRecord, name.toLowerCase().replace(/\s+/g, "-"));

            const professional: Professional = {
                id,
                databaseId: asNumber(therapist?.idFisioterapeuta) ?? asNumber(id) ?? 0,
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
                cep: asString(record.endereco?.cep ?? record.address?.cep) ?? asString(record.cep) ?? undefined,
            };

            return professional;
        })
        .filter((item): item is Professional => item !== null);

    const total = asNumber(root?.total) ?? professionals.length;

    return { professionals, total };
}

interface RawService {
    id?: string | number;
    name?: string;
    nome?: string;
    price?: string | number;
    valor?: string | number;
    valorSessao?: string | number;
}

interface RawProfilePayload extends RawProfessionalPayload {
    profile?: RawProfessionalPayload;
    title?: string;
    about?: string;
    registration?: string;
    registroProfissional?: string;
    services?: RawService[];
    servicos?: RawService[];
    capaUrl?: string;
}

export function normalizeProfileResponse(payload: unknown, profileId: string): ProfileData | null {
    const root = payload as RawProfilePayload;
    const data = (root?.profile ?? root) as RawProfilePayload;

    if (!data || typeof data !== "object") {
        return null;
    }

    const name = resolveName(data as unknown as UnknownRecord);
    const id = resolveId(data as unknown as UnknownRecord, profileId);
    const therapist = data.fisioterapeuta ?? data.provider;
    const title = joinSpecialties(
        data.specialties ??
        data.especialidade ??
        data.especialidades ??
        therapist?.specialties ??
        therapist?.especialidade ??
        therapist?.especialidades ??
        therapist?.title ??
        data.title,
    );
    const reviewsCountFromArray = Array.isArray(therapist?.avaliacoes) ? therapist.avaliacoes.length : null;
    const ratingLabel = `${formatRating(data.rating ?? data.nota ?? therapist?.mediaAvaliacao)} ${formatReviews(data.reviews ?? data.totalReviews ?? data.avaliacoes ?? therapist?.totalAvaliacoes ?? reviewsCountFromArray)}`;
    const location = resolveLocation(data as unknown as UnknownRecord);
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
    const messageUrl = getWhatsAppUrl(
        data.telefone ??
        data.whatsapp ??
        data.phone ??
        therapist?.telefone ??
        therapist?.whatsapp ??
        therapist?.phone ??
        therapist?.usuario?.telefone,
    );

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
        .map((item: unknown, index: number) => {
            const record = item as RawService;
            if (!record || typeof record !== "object") {
                return null;
            }

            return {
                id: asString(record.id) ?? `service-${index + 1}`,
                name: asString(record.name) ?? asString(record.nome) ?? `Servico ${index + 1}`,
                price: formatPrice(record.price ?? record.valor ?? record.valorSessao),
            };
        })
        .filter((item: unknown): item is { id: string; name: string; price: string } => Boolean(item));

    const reviews = (Array.isArray(therapist?.avaliacoes) ? therapist.avaliacoes : [])
        .map((item, index) => {
            const nota = asNumber(item?.nota);
            if (nota === null) {
                return null;
            }

            return {
                id: asString(item?.idAvaliacao) ?? `review-${index + 1}`,
                nota,
                comentario: asString(item?.comentario) ?? undefined,
                createdAt: asString(item?.createdAt) ?? undefined,
            };
        })
        .filter((item): item is { id: string; nota: number; comentario?: string; createdAt?: string } => item !== null);

    return {
        id,
        bio:
            asString(data.bio) ??
            asString(data.descricao) ??
            asString(data.about) ??
            asString(therapist?.bio) ??
            asString(therapist?.descricao) ??
            "Perfil profissional disponível para atendimento.",
        professional: {
            id,
            databaseId: asNumber(therapist?.idFisioterapeuta) ?? asNumber(id) ?? 0,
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
            messageUrl,
        },
        details,
        reviews,
        services:
            services.length > 0
                ? services
                : [
                    {
                        id: "default-service",
                        name: title,
                        price: formatPrice(data.valorSessao ?? therapist?.valorAtendimento ?? therapist?.price),
                    },
                ],
        booking: getBookingData(data),
    };
}