import "server-only";

// CHI E' ISCRITTO A UN PROGRAMMA HIGH TICKET? LO CHIEDIAMO A LEONE MASTER SCHOOL.
//
// Al posto di interrogare HubSpot da qui, il portale manda l'email al servizio
// di LMS e riceve soltanto si' o no. Tre motivi:
//
// 1. NESSUN TOKEN HUBSPOT IN QUESTO PROGETTO. Un token, anche in sola lettura,
//    aprirebbe l'intero CRM; quello disponibile ha 31 ambiti, scrittura su
//    contatti e trattative compresa. Qui gira una chiave che risponde a una
//    domanda sola e si revoca in un minuto senza toccare il CRM.
// 2. NON BASTANO I CONTRATTI. L'oggetto Contratti su HubSpot nasce a maggio
//    2026: chi ha comprato prima non ne ha nessuno. Dei 2.657 contatti con una
//    trattativa vinta high ticket, 1.034 - il 39% - non hanno un contratto.
//    Il servizio guarda anche le trattative vinte e li riconosce.
// 3. La regola di chi e' ammesso sta in un posto solo e si cambia li'.
//
//   POST <VERIFICA_URL>  Authorization: Bearer <VERIFICA_CHIAVE>
//   { "email": "..." }  ->  { "idoneo": true, "programma": "REM 2.0" } | { "idoneo": false }

export type EsitoHubspot = { trovato: boolean; programmi: string[] } | { errore: string };

export const hubspotConfigurato = () => !!(process.env.VERIFICA_URL && process.env.VERIFICA_CHIAVE);

export async function cercaHighTicket(email: string): Promise<EsitoHubspot> {
  const url = process.env.VERIFICA_URL;
  const chiave = process.env.VERIFICA_CHIAVE;
  if (!url || !chiave) return { errore: "Verifica non configurata" };

  try {
    const r = await fetch(url, {
      method: "POST",
      headers: { Authorization: `Bearer ${chiave}`, "Content-Type": "application/json" },
      body: JSON.stringify({ email: email.trim().toLowerCase() }),
      signal: AbortSignal.timeout(10000),
      cache: "no-store",
    });

    // UN ERRORE NON E' UN NO. Se il servizio non risponde non sappiamo, e
    // respingere un corsista in regola e' il danno peggiore: chi chiama questa
    // funzione deve chiedergli di riprovare, non dirgli che non risulta iscritto.
    if (!r.ok) return { errore: `La verifica ha risposto ${r.status}` };

    const dati = (await r.json()) as { idoneo?: boolean; programma?: string | null };
    const programma = (dati.programma ?? "").trim();
    return { trovato: dati.idoneo === true, programmi: programma ? [programma] : [] };
  } catch (e) {
    return { errore: e instanceof Error ? e.message : "Errore di rete" };
  }
}
