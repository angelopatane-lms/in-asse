import "server-only";
import { tutte } from "./db";
import { calcola, calcolaPunteggio, oggiRoma, type Monitoraggio, type Punteggio } from "./calcoli";
import { trovaComune } from "./comuni";

export interface Candidato extends Partial<Monitoraggio> {
  id: number;
  codice: string;
  creata_il: string;
  prova: number;
  nome: string;
  telefono: string;
  email: string;
  citta_residenza: string;
  citta_desiderata: string;
  professione: string;
  motivazione: string;
  esp_vendita: string;
  esp_impresa: string;
  esp_team: string;
  ore_settimana: string;
  obiettivo_economico: string;
  qualita: string;
  competenze: string;
  perche_te: string;
  impegno_tre_mesi: string;
  dich_recupero: string;
  dich_selezione: string;
  dich_territorio: string;
  dich_privacy: string;
  privacy_url: string | null;
  duplicato_di: string | null;
  programma: string | null;
  provincia: string | null;
  sigla: string | null;
  regione: string | null;
  comune_riconosciuto: number;
  val_vendita: string;
  val_impresa: string;
  val_team: string;
  responsabile: string | null;
  stato: string;
  ultimo_contatto: string | null;
  prossima_azione: string | null;
  data_prossima_azione: string | null;
  note: string | null;
  voto: number | null;
  voto_da: string | null;
  voto_il: string | null;
}

export type CandidatoCalcolato = Candidato & ReturnType<typeof calcola> & {
  scadenza: "scaduta" | "oggi" | "settimana" | null;
  duplicati: string[];
  punteggio: Punteggio;
  /** PROVE e candidature non verificate: fuori dall'ordine per voto, in fondo alla lista. */
  esclusoDalVoto: boolean;
};

const NUMERICI = [
  "investimento", "programmi_venduti", "programmi_incassati", "valore_vendite", "compensi_maturati",
  "compensi_liquidati", "storni", "importo_riconosciuto", "formazione_pct", "contatti", "appuntamenti", "contratti",
] as const;

export async function caricaCandidati(conProve = false): Promise<CandidatoCalcolato[]> {
  const righe = await tutte<Candidato>(
    `SELECT c.*, r.provincia, r.sigla, r.regione, r.comune_riconosciuto, r.val_vendita, r.val_impresa, r.val_team,
            r.responsabile, r.stato, r.ultimo_contatto, r.prossima_azione, r.data_prossima_azione, r.note,
            r.voto, r.voto_da, r.voto_il,
            m.investimento, m.programmi_venduti, m.programmi_incassati, m.valore_vendite, m.compensi_maturati,
            m.compensi_liquidati, m.storni, m.importo_riconosciuto, m.validato_da, m.validato_il, m.formazione_pct,
            m.contatti, m.appuntamenti, m.contratti
     FROM candidature c
     LEFT JOIN crm r ON r.candidatura_id = c.id
     LEFT JOIN monitoraggio m ON m.candidatura_id = c.id
     ${conProve ? "" : "WHERE c.prova = 0"}
     ORDER BY c.id DESC`,
  );
  const oggi = oggiRoma();
  const traSette = new Date(Date.now() + 7 * 864e5).toLocaleDateString("sv-SE", { timeZone: "Europe/Rome" });
  return righe.map((c) => {
    for (const k of NUMERICI) if (c[k] != null) (c as unknown as Record<string, unknown>)[k] = Number(c[k]);
    c.id = Number(c.id);
    c.voto = c.voto == null ? null : Number(c.voto);
    const d = c.data_prossima_azione;
    const scadenza = !d || ["Selezionato", "Non selezionato", "Ritirato"].includes(c.stato)
      ? null
      : d < oggi ? "scaduta" : d === oggi ? "oggi" : d <= traSette ? "settimana" : null;
    // duplicati in entrambe le direzioni
    const duplicati = righe
      .filter((x) => x.id !== c.id && (x.codice === c.duplicato_di || x.duplicato_di === c.codice))
      .map((x) => x.codice);
    const punteggio = calcolaPunteggio({ ...c, comuneUnivoco: !!trovaComune(c.citta_desiderata) });
    const esclusoDalVoto = Number(c.prova) === 1 || /prova/i.test(c.programma ?? "");
    return { ...c, ...calcola(c), scadenza, duplicati, punteggio, esclusoDalVoto } as CandidatoCalcolato;
  });
}

export async function caricaCandidato(codice: string) {
  const tuttiConProve = await caricaCandidati(true);
  return tuttiConProve.find((c) => c.codice === codice) ?? null;
}
