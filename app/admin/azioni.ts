"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { hashPassword, richiediUtente } from "@/lib/auth";
import { adesso, esegui, registra, scriviImpostazione, una } from "@/lib/db";
import { invia } from "@/lib/email";
import { STATI_CANDIDATURA, VALUTAZIONI_ESPERIENZA } from "@/lib/testi";

const testo = (fd: FormData, k: string) => {
  const v = String(fd.get(k) ?? "").trim();
  return v === "" ? null : v.slice(0, 4000);
};
const numero = (fd: FormData, k: string) => {
  let v = String(fd.get(k) ?? "").trim().replace(/[€\s]/g, "");
  // formato italiano "1.500,50" o "10.000" → numero; "1500.5" resta com'è
  if (v.includes(",") || /^\d{1,3}(\.\d{3})+$/.test(v)) v = v.replace(/\./g, "").replace(",", ".");
  if (v === "") return null;
  const n = Number(v);
  return Number.isFinite(n) ? n : null;
};

async function idDaCodice(codice: string) {
  const r = await una<{ id: number }>("SELECT id FROM candidature WHERE codice = ?", [codice]);
  if (!r) throw new Error("Candidato non trovato");
  return Number(r.id);
}

export async function aggiornaCrm(codice: string, fd: FormData) {
  const u = await richiediUtente();
  const id = await idDaCodice(codice);
  const stato = String(fd.get("stato"));
  if (!STATI_CANDIDATURA.includes(stato)) throw new Error("Stato non valido");
  const val = (k: string) => (VALUTAZIONI_ESPERIENZA.includes(String(fd.get(k))) ? String(fd.get(k)) : "Da valutare");
  const prima = await una<{ stato: string }>("SELECT stato FROM crm WHERE candidatura_id = ?", [id]);
  await esegui(
    `UPDATE crm SET provincia=?, sigla=?, regione=?, val_vendita=?, val_impresa=?, val_team=?, responsabile=?, stato=?,
       ultimo_contatto=?, prossima_azione=?, data_prossima_azione=?, note=?, aggiornato_il=? WHERE candidatura_id=?`,
    [
      testo(fd, "provincia"), testo(fd, "sigla")?.toUpperCase() ?? null, testo(fd, "regione"),
      val("val_vendita"), val("val_impresa"), val("val_team"), testo(fd, "responsabile"), stato,
      testo(fd, "ultimo_contatto"), testo(fd, "prossima_azione"), testo(fd, "data_prossima_azione"), testo(fd, "note"),
      adesso(), id,
    ],
  );
  await registra(u.email, id, "CRM aggiornato", prima?.stato !== stato ? `Stato: ${prima?.stato} → ${stato}` : "");
  revalidatePath(`/admin/candidati/${codice}`);
  redirect(`/admin/candidati/${codice}?salvato=1`);
}

// Voto manuale 1–10 del team (admin e operatori). Vuoto = nessun voto.
export async function aggiornaVoto(codice: string, fd: FormData) {
  const u = await richiediUtente();
  const id = await idDaCodice(codice);
  const grezzo = String(fd.get("voto") ?? "").trim();
  const n = grezzo === "" ? null : Number(grezzo);
  if (n != null && (!Number.isInteger(n) || n < 1 || n > 10)) throw new Error("Il voto va da 1 a 10");
  const prima = await una<{ voto: number | null }>("SELECT voto FROM crm WHERE candidatura_id = ?", [id]);
  await esegui("UPDATE crm SET voto=?, voto_da=?, voto_il=?, aggiornato_il=? WHERE candidatura_id=?", [
    n, n == null ? null : u.email, n == null ? null : adesso(), adesso(), id,
  ]);
  const vecchio = prima?.voto == null ? "nessuno" : `${prima.voto}/10`;
  await registra(u.email, id, "Voto aggiornato", `${vecchio} → ${n == null ? "nessuno" : `${n}/10`}`);
  revalidatePath(`/admin/candidati/${codice}`);
  revalidatePath("/admin/candidati");
  redirect(`/admin/candidati/${codice}?salvato=1`);
}

const CAMPI_MONITORAGGIO = [
  "investimento", "programmi_venduti", "programmi_incassati", "valore_vendite", "compensi_maturati",
  "compensi_liquidati", "storni", "importo_riconosciuto", "formazione_pct", "contatti", "appuntamenti", "contratti",
];

export async function aggiornaMonitoraggio(codice: string, fd: FormData) {
  const u = await richiediUtente("admin");
  const id = await idDaCodice(codice);
  const valori = CAMPI_MONITORAGGIO.map((k) => numero(fd, k));
  const fpct = CAMPI_MONITORAGGIO.indexOf("formazione_pct");
  if (valori[fpct] != null) valori[fpct] = Math.min(100, Math.max(0, valori[fpct]!)) / 100;
  const prima = await una<{ importo_riconosciuto: number | null; investimento: number | null }>(
    "SELECT importo_riconosciuto, investimento FROM monitoraggio WHERE candidatura_id = ?", [id],
  );
  const iInv = CAMPI_MONITORAGGIO.indexOf("investimento");
  const iRic = CAMPI_MONITORAGGIO.indexOf("importo_riconosciuto");
  // Se cambiano investimento o importo riconosciuto la validazione precedente decade.
  const cambiato = !prima || prima.importo_riconosciuto !== valori[iRic] || prima.investimento !== valori[iInv];
  const valida = fd.get("valida") === "on";
  await esegui(
    `INSERT INTO monitoraggio (candidatura_id, ${CAMPI_MONITORAGGIO.join(",")}, aggiornato_il)
     VALUES (?, ${CAMPI_MONITORAGGIO.map(() => "?").join(",")}, ?)
     ON CONFLICT(candidatura_id) DO UPDATE SET ${CAMPI_MONITORAGGIO.map((k) => `${k}=excluded.${k}`).join(",")}, aggiornato_il=excluded.aggiornato_il`,
    [id, ...valori, adesso()],
  );
  if (valida) {
    await esegui("UPDATE monitoraggio SET validato_da=?, validato_il=? WHERE candidatura_id=?", [u.email, adesso(), id]);
  } else if (cambiato || fd.get("rimuovi_validazione") === "on") {
    await esegui("UPDATE monitoraggio SET validato_da=NULL, validato_il=NULL WHERE candidatura_id=?", [id]);
  }
  await registra(u.email, id, "Monitoraggio aggiornato", valida ? "Importo riconosciuto VALIDATO" : "");
  revalidatePath("/admin/monitoraggio");
  redirect(`/admin/candidati/${codice}?salvato=1#monitoraggio`);
}

export async function eliminaCandidatura(codice: string) {
  const u = await richiediUtente("admin");
  const id = await idDaCodice(codice);
  await esegui("DELETE FROM candidature WHERE id = ?", [id]);
  await registra(u.email, null, "Candidatura eliminata", codice);
  redirect("/admin/candidati");
}

export async function eliminaProve() {
  const u = await richiediUtente("admin");
  const r = await esegui("DELETE FROM candidature WHERE prova = 1");
  await registra(u.email, null, "Candidature di prova eliminate", `${r.rowsAffected}`);
  revalidatePath("/admin");
  redirect("/admin/impostazioni?salvato=1");
}

export async function aggiornaTerritorio(fd: FormData) {
  const u = await richiediUtente();
  const chiave = String(fd.get("chiave") ?? "");
  if (!chiave) return;
  await esegui(
    `INSERT INTO territori (chiave, responsabile, note, priorita) VALUES (?,?,?,?)
     ON CONFLICT(chiave) DO UPDATE SET responsabile=excluded.responsabile, note=excluded.note, priorita=excluded.priorita`,
    [chiave, testo(fd, "responsabile"), testo(fd, "note"), testo(fd, "priorita")],
  );
  await registra(u.email, null, "Territorio aggiornato", chiave);
  revalidatePath("/admin/territori");
}

export async function salvaImpostazioni(fd: FormData) {
  const u = await richiediUtente("admin");
  for (const k of ["totale_unlimited", "fonte_unlimited", "privacy_url", "email_responsabile", "url_pubblico"]) {
    await scriviImpostazione(k, testo(fd, k) ?? "");
  }
  await scriviImpostazione("invio_automatico", fd.get("invio_automatico") === "on" ? "si" : "no");
  await scriviImpostazione("candidature_aperte", fd.get("candidature_aperte") === "on" ? "si" : "no");
  await registra(u.email, null, "Impostazioni aggiornate");
  revalidatePath("/");
  redirect("/admin/impostazioni?salvato=1");
}

export async function creaUtente(fd: FormData) {
  const u = await richiediUtente("admin");
  const email = testo(fd, "email")?.toLowerCase();
  const pw = String(fd.get("password") ?? "");
  const scelto = fd.get("ruolo") === "admin" ? "admin" : "operatore";
  if (!email || pw.length < 10) redirect("/admin/impostazioni?errore=utente");

  // NESSUNO PUO' CHIUDERSI FUORI DA SOLO.
  // Questo modulo aggiorna chi esiste gia', e la tendina parte da "operatore":
  // il 16 dicembre 2026 l'unico amministratore del portale si e' declassato
  // ricompilando la propria riga, e per rientrare e' servito il database.
  // Sulla propria riga il ruolo non si tocca: nome e password si cambiano,
  // i permessi no.
  const ruolo = email === u.email ? u.ruolo : scelto;

  // E non si resta senza amministratori: togliere il ruolo all'ultimo
  // lascerebbe il portale senza nessuno che possa aprirlo o chiuderlo.
  if (scelto === "operatore" && email !== u.email) {
    const era = await una<{ ruolo: string }>("SELECT ruolo FROM utenti WHERE email = ? AND attivo = 1", [email]);
    if (era?.ruolo === "admin") {
      const n = await una<{ n: number }>("SELECT COUNT(*) AS n FROM utenti WHERE ruolo = 'admin' AND attivo = 1");
      if (Number(n?.n ?? 0) <= 1) redirect("/admin/impostazioni?errore=ultimo_admin");
    }
  }
  await esegui(
    `INSERT INTO utenti (email, nome, ruolo, hash, creato_il) VALUES (?,?,?,?,?)
     ON CONFLICT(email) DO UPDATE SET nome=excluded.nome, ruolo=excluded.ruolo, hash=excluded.hash, attivo=1`,
    [email, testo(fd, "nome") ?? email, ruolo, hashPassword(pw), adesso()],
  );
  await registra(u.email, null, "Utente creato/aggiornato", `${email} (${ruolo})`);
  redirect("/admin/impostazioni?salvato=1");
}

export async function disattivaUtente(id: number) {
  const u = await richiediUtente("admin");
  if (id === u.id) return;
  await esegui("UPDATE utenti SET attivo = 0 WHERE id = ?", [id]);
  await registra(u.email, null, "Utente disattivato", String(id));
  revalidatePath("/admin/impostazioni");
}

export async function approvaEmail(id: number) {
  const u = await richiediUtente("admin");
  await invia(id, u.email);
  revalidatePath("/admin/email");
}

export async function scartaEmail(id: number) {
  const u = await richiediUtente("admin");
  await esegui("UPDATE email_uscita SET stato = 'Scartata' WHERE id = ? AND stato != 'Inviata'", [id]);
  await registra(u.email, null, "Email scartata", String(id));
  revalidatePath("/admin/email");
}

export async function caricaIscritti(fd: FormData) {
  const u = await richiediUtente("admin");
  const file = fd.get("file");
  let testo = String(fd.get("elenco") ?? "");
  if (file instanceof File && file.size > 0) {
    if (file.size > 10_000_000) redirect("/admin/impostazioni?errore=file");
    testo = (await file.text()) + "\n" + testo;
  }
  const { estraiIscritti } = await import("@/lib/csv");
  const lista = estraiIscritti(testo, testo.trim() ? (String(fd.get("programma") ?? "").trim() || null) : null);
  if (!lista.length) redirect("/admin/impostazioni?errore=iscritti#iscritti");
  const quando = adesso();
  const istruzioni: { sql: string; args: (string | null)[] }[] = [];
  if (fd.get("modo") === "sostituisci") istruzioni.push({ sql: "DELETE FROM iscritti", args: [] });
  for (const i of lista) {
    istruzioni.push({
      sql: `INSERT INTO iscritti (email, nome, programma, caricato_il) VALUES (?,?,?,?)
            ON CONFLICT(email) DO UPDATE SET nome=COALESCE(excluded.nome, iscritti.nome), programma=COALESCE(excluded.programma, iscritti.programma), caricato_il=excluded.caricato_il`,
      args: [i.email, i.nome, i.programma, quando],
    });
  }
  const { db } = await import("@/lib/db");
  await (await db()).batch(istruzioni, "write");
  await registra(u.email, null, "Elenco iscritti caricato", `${lista.length} email (${fd.get("modo") === "sostituisci" ? "sostituito" : "aggiunte"})`);
  revalidatePath("/admin/impostazioni");
  redirect(`/admin/impostazioni?iscritti=${lista.length}#iscritti`);
}

export async function rimuoviIscritto(fd: FormData) {
  const u = await richiediUtente("admin");
  const email = String(fd.get("email") ?? "").trim().toLowerCase();
  await esegui("DELETE FROM iscritti WHERE email = ?", [email]);
  await registra(u.email, null, "Iscritto rimosso dall'elenco", email);
  redirect("/admin/impostazioni#iscritti");
}
