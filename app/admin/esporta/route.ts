import { utenteCorrente } from "@/lib/auth";
import { caricaCandidati } from "@/lib/dati";
import { registra } from "@/lib/db";
import { DICHIARAZIONI, DOMANDE } from "@/lib/testi";

const cella = (v: unknown) => {
  let s = v == null ? "" : String(v);
  if (/^[=+\-@]/.test(s)) s = `'${s}`; // evita formule pericolose in Excel
  return `"${s.replace(/"/g, '""')}"`;
};

export async function GET(req: Request) {
  const u = await utenteCorrente();
  if (!u) return new Response("Non autorizzato", { status: 401 });
  const tipo = new URL(req.url).searchParams.get("tipo") ?? "crm";
  const c = await caricaCandidati();
  let colonne: [string, (x: (typeof c)[number]) => unknown][];
  if (tipo === "risposte") {
    colonne = [["ID", (x) => x.codice], ["Data e ora", (x) => x.creata_il],
      ...DOMANDE.map((d) => [d.testo, (x: (typeof c)[number]) => x[d.campo as keyof typeof x]] as [string, (x: (typeof c)[number]) => unknown]),
      ...DICHIARAZIONI.map((d) => [d.testo, (x: (typeof c)[number]) => x[d.campo as keyof typeof x]] as [string, (x: (typeof c)[number]) => unknown])];
  } else if (tipo === "monitoraggio") {
    if (u.ruolo !== "admin") return new Response("Riservato agli amministratori", { status: 403 });
    colonne = [["ID", (x) => x.codice], ["Nome e cognome", (x) => x.nome], ["Investimento", (x) => x.investimento],
      ["Programmi venduti", (x) => x.programmi_venduti], ["Programmi incassati", (x) => x.programmi_incassati],
      ["Valore vendite", (x) => x.valore_vendite], ["Compensi maturati", (x) => x.compensi_maturati],
      ["Compensi liquidati", (x) => x.compensi_liquidati], ["Storni e rettifiche", (x) => x.storni],
      ["Importo riconosciuto", (x) => x.importo_riconosciuto], ["Da recuperare", (x) => x.residuo],
      ["Percentuale recupero", (x) => x.percentuale], ["Partecipazione formazione", (x) => x.formazione_pct],
      ["Contatti", (x) => x.contatti], ["Appuntamenti", (x) => x.appuntamenti], ["Contratti", (x) => x.contratti],
      ["Conversione", (x) => x.conversione], ["Qualificazione", (x) => x.qualificazione], ["Validato da", (x) => x.validato_da], ["Validato il", (x) => x.validato_il]];
  } else {
    colonne = [["ID", (x) => x.codice], ["Data candidatura", (x) => x.creata_il], ["Nome e cognome", (x) => x.nome], ["Programma", (x) => x.programma], ["Voto", (x) => (x.voto == null ? "" : x.voto)], ["Punteggio automatico", (x) => x.punteggio.totale],
      ["Telefono", (x) => x.telefono], ["Email", (x) => x.email], ["Città di residenza", (x) => x.citta_residenza],
      ["Città desiderata", (x) => x.citta_desiderata], ["Provincia", (x) => x.provincia], ["Regione", (x) => x.regione],
      ["Professione", (x) => x.professione], ["Esperienza commerciale", (x) => x.val_vendita],
      ["Esperienza imprenditoriale", (x) => x.val_impresa], ["Esperienza team", (x) => x.val_team],
      ["Disponibilità settimanale", (x) => x.ore_settimana], ["Motivazione", (x) => x.motivazione],
      ["Obiettivo economico", (x) => x.obiettivo_economico], ["Responsabile LMS", (x) => x.responsabile],
      ["Stato candidatura", (x) => x.stato], ["Data ultimo contatto", (x) => x.ultimo_contatto],
      ["Prossima azione", (x) => x.prossima_azione], ["Data prossima azione", (x) => x.data_prossima_azione],
      ["Note interne", (x) => x.note], ["Possibile duplicato di", (x) => x.duplicati.join(" ")]];
  }
  const csv = "﻿" + [colonne.map(([h]) => cella(h)).join(";"), ...c.map((x) => colonne.map(([, f]) => cella(f(x))).join(";"))].join("\r\n");
  await registra(u.email, null, "Esportazione CSV", tipo);
  return new Response(csv, {
    headers: {
      "Content-Type": "text/csv; charset=utf-8",
      "Content-Disposition": `attachment; filename="lms-founding-partner-${tipo}-${new Date().toISOString().slice(0, 10)}.csv"`,
    },
  });
}
