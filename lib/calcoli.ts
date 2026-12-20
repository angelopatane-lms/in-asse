// Calcoli del monitoraggio commerciale.
// ATTENZIONE: il criterio esatto per il recupero dell'investimento deve essere validato da LMS.
// Qui il recupero si basa SOLO su "importo riconosciuto ai fini del recupero", inserito e validato
// da un amministratore. Il fatturato (valore vendite) NON viene mai usato come recupero.

export interface Monitoraggio {
  investimento: number | null;
  programmi_venduti: number | null;
  programmi_incassati: number | null;
  valore_vendite: number | null;
  compensi_maturati: number | null;
  compensi_liquidati: number | null;
  storni: number | null;
  importo_riconosciuto: number | null;
  validato_da: string | null;
  validato_il: string | null;
  formazione_pct: number | null;
  contatti: number | null;
  appuntamenti: number | null;
  contratti: number | null;
}

export type StatoQualificazione =
  | "Dati non inseriti"
  | "In corso"
  | "Da validare"
  | "Requisito raggiunto (validato)";

export function calcola(m: Partial<Monitoraggio> | null) {
  const inv = m?.investimento ?? null;
  const ric = m?.importo_riconosciuto ?? null;
  const residuo = inv != null && ric != null ? Math.max(0, inv - ric) : null;
  const percentuale = inv != null && inv > 0 && ric != null ? ric / inv : null;
  const conversione =
    m?.appuntamenti != null && m.appuntamenti > 0 && m.contratti != null ? m.contratti / m.appuntamenti : null;
  let qualificazione: StatoQualificazione = "Dati non inseriti";
  if (inv != null && ric != null) {
    if (ric >= inv && inv > 0) qualificazione = m?.validato_il ? "Requisito raggiunto (validato)" : "Da validare";
    else qualificazione = "In corso";
  }
  return { residuo, percentuale, conversione, qualificazione };
}

export const euro = (n: number | null | undefined) =>
  n == null ? "—" : n.toLocaleString("it-IT", { style: "currency", currency: "EUR", maximumFractionDigits: 0 });
export const pct = (n: number | null | undefined) =>
  n == null ? "—" : (n * 100).toLocaleString("it-IT", { maximumFractionDigits: 1 }) + "%";
export const num = (n: number | null | undefined) => (n == null ? "—" : n.toLocaleString("it-IT"));

// Suggerimento automatico: se la risposta aperta inizia con "no", "mai", "nessuna" → No.
// È solo un valore iniziale: il responsabile lo conferma nel CRM.
export function suggerisciEsperienza(risposta: string): "Sì" | "No" | "Da valutare" {
  const t = risposta.trim().toLowerCase();
  if (/^(no|mai|nessun[oa]?|non ho|niente|zero)(?=[\s,.;:!]|$)/.test(t) || /^nessun/.test(t)) return "No";
  if (/^(s[iì]|certo|ho|da \d+|per \d+)(?=[\s,.;:!]|$)/.test(t) || t.length > 40) return "Sì";
  return "Da valutare";
}

export const dataIt = (iso: string | null | undefined) =>
  iso ? new Date(iso).toLocaleDateString("it-IT", { timeZone: "Europe/Rome" }) : "—";
export const dataOraIt = (iso: string | null | undefined) =>
  iso ? new Date(iso).toLocaleString("it-IT", { timeZone: "Europe/Rome", dateStyle: "short", timeStyle: "short" }) : "—";

export const oggiRoma = () => new Date().toLocaleDateString("sv-SE", { timeZone: "Europe/Rome" }); // YYYY-MM-DD

// PUNTEGGIO AUTOMATICO 0–100, calcolato dalle risposte.
// È solo un ordine di lettura per il team: la decisione resta del responsabile.
// Funzione pura: riceve i dati già pronti (il riconoscimento del comune lo fa chi chiama).
export interface DatiPunteggio {
  ore_settimana: string;
  val_vendita: string | null;
  val_impresa: string | null;
  val_team: string | null;
  esp_vendita: string;
  esp_impresa: string;
  esp_team: string;
  perche_te: string;
  impegno_tre_mesi: string;
  comuneUnivoco: boolean;
}

export interface Punteggio {
  totale: number;
  ore: number;
  esperienza: number;
  concretezza: number;
  territorio: number;
}

export function puntiOre(ore: string): number {
  const t = (ore ?? "").toLowerCase();
  if (t.includes("tempo pieno") || t.includes("oltre 30")) return 25;
  if (t.includes("21 a 30")) return 22;
  if (t.includes("11 a 20")) return 15;
  if (t.includes("5 a 10")) return 5;
  return 0; // "Meno di 5 ore" o risposta mancante
}

export function puntiEsperienza(v: string | null): number {
  return v === "Sì" ? 15 : v === "No" ? 0 : 7; // "Da valutare" o vuoto
}

export function puntiConcretezza(risposta: string): number {
  const n = (risposta ?? "").trim().length;
  return n < 40 ? 0 : n < 120 ? 2 : 4;
}

export function calcolaPunteggio(d: DatiPunteggio): Punteggio {
  const ore = puntiOre(d.ore_settimana);
  const esperienza = puntiEsperienza(d.val_vendita) + puntiEsperienza(d.val_impresa) + puntiEsperienza(d.val_team);
  const concretezza = [d.esp_vendita, d.esp_impresa, d.esp_team, d.perche_te, d.impegno_tre_mesi]
    .map(puntiConcretezza)
    .reduce((a, b) => a + b, 0);
  const territorio = d.comuneUnivoco ? 10 : 0;
  return { totale: ore + esperienza + concretezza + territorio, ore, esperienza, concretezza, territorio };
}

export const dettaglioPunteggio = (p: Punteggio) =>
  `Ore ${p.ore}/25 · Esperienza ${p.esperienza}/45 · Concretezza ${p.concretezza}/20 · Territorio ${p.territorio}/10`;

// Ordine della lista Candidati: prima chi ha un voto manuale (dal più alto), poi gli altri per
// punteggio automatico decrescente; a parità, la candidatura più recente. Le PROVE vanno in fondo.
export interface Ordinabile {
  voto: number | null;
  punteggio: Punteggio;
  creata_il: string;
  esclusoDalVoto: boolean;
}

export function confrontaPerVoto(a: Ordinabile, b: Ordinabile): number {
  if (a.esclusoDalVoto !== b.esclusoDalVoto) return a.esclusoDalVoto ? 1 : -1;
  if (!a.esclusoDalVoto) {
    const am = a.voto != null, bm = b.voto != null;
    if (am !== bm) return am ? -1 : 1;
    if (am && bm && a.voto !== b.voto) return b.voto! - a.voto!;
    if (!am && a.punteggio.totale !== b.punteggio.totale) return b.punteggio.totale - a.punteggio.totale;
  }
  return b.creata_il.localeCompare(a.creata_il);
}
