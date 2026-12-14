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
