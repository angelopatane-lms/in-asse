import "server-only";

// Verifica in tempo reale su HubSpot: oggetto personalizzato "Contratti" (p140603915_contratti).
// Richiede un'app privata con scope crm.objects.custom.read e crm.schemas.custom.read.
const OGGETTO_CONTRATTI = "2-197925802";

// Eventi e prodotti low ticket: NON danno diritto a candidarsi. Tutti gli altri sono high ticket.
export const PRODOTTI_ESCLUSI = [
  "ICMD",
  "ICMD Gold",
  "ICMD Platinum",
  "ICMD Elite",
  "ICMD Digital",
  "ICMD da Influencer",
  "ICMD + Hotel",
  "Amore da Favola",
] as const;

export type EsitoHubspot = { trovato: boolean; programmi: string[] } | { errore: string };

export const hubspotConfigurato = () => !!process.env.HUBSPOT_TOKEN;

export async function cercaHighTicket(email: string): Promise<EsitoHubspot> {
  const token = process.env.HUBSPOT_TOKEN;
  if (!token) return { errore: "HubSpot non configurato" };
  const base = (process.env.HUBSPOT_API_BASE || "https://api.hubapi.com").replace(/\/+$/, "");
  const digitata = email.trim();
  const minuscola = digitata.toLowerCase();
  const varianti = [...new Set([minuscola, digitata])];
  const filterGroups = varianti.map((e) => ({
    filters: [
      { propertyName: "email", operator: "EQ", value: e },
      { propertyName: "prodotto", operator: "NOT_IN", values: [...PRODOTTI_ESCLUSI] },
    ],
  }));
  try {
    const r = await fetch(`${base}/crm/v3/objects/${OGGETTO_CONTRATTI}/search`, {
      method: "POST",
      headers: { Authorization: `Bearer ${token}`, "Content-Type": "application/json" },
      body: JSON.stringify({ filterGroups, properties: ["prodotto", "nome", "cognome", "email"], limit: 20 }),
      signal: AbortSignal.timeout(8000),
      cache: "no-store",
    });
    if (!r.ok) return { errore: `HubSpot ha risposto ${r.status}` };
    const dati = (await r.json()) as { results?: { properties?: Record<string, string | null> }[] };
    const esclusi = new Set<string>(PRODOTTI_ESCLUSI);
    const programmi = [
      ...new Set(
        (dati.results ?? [])
          .map((x) => (x.properties?.prodotto ?? "").trim())
          .filter((p) => p && !esclusi.has(p)),
      ),
    ];
    return { trovato: (dati.results?.length ?? 0) > 0 && programmi.length > 0, programmi };
  } catch (e) {
    return { errore: e instanceof Error ? e.message : "Errore di rete" };
  }
}
