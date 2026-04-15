import fetch from "node-fetch"; // Node 18+ tem fetch nativo
import { AuthRegisterDto } from "../auth/dto/auth.dto";

const NOMINATIM_USER_AGENT ="fisiolink/1.0 (+https://fisiolink.app; contato@fisiolink.app)";
const NOMINATIM_REFERER = "https://fisiolink.app";

// Nominatim public API exige cabeçalhos que identifiquem a aplicação.
// A política também recomenda manter o uso leve e abaixo de 1 requisição por segundo.
export async function getLatLonFromCep(cepData: AuthRegisterDto["endereco"]): Promise<{ latitude: number; longitude: number }> {
  cepData.cep = cepData.cep.replace(/\D/g, "");


  const address = `${cepData.rua}, ${cepData.bairro}, ${cepData.cidade} - ${cepData.estado}, Brasil`;

  const geoRes = await fetch(
    `https://nominatim.openstreetmap.org/search?format=json&limit=1&q=${encodeURIComponent(
      address,
    )}`,
    {
      headers: {
        "User-Agent": NOMINATIM_USER_AGENT,
        Referer: NOMINATIM_REFERER,
      },
    },
  );

  if (!geoRes.ok) {
    throw new Error(
      `Erro ao chamar Nominatim: ${geoRes.status} ${geoRes.statusText}`,
    );
  }

  const geoData = (await geoRes.json()) as Array<{ lat: string; lon: string }>;

  if (!Array.isArray(geoData) || geoData.length === 0) {
    throw new Error("Não foi possível geocodificar o endereço");
  }

  return {
    latitude: parseFloat(geoData[0].lat),
    longitude: parseFloat(geoData[0].lon),
  };
}
