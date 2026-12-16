"use server";

import { headers } from "next/headers";
import { redirect } from "next/navigation";
import { z } from "zod";
import { utenteCorrente } from "@/lib/auth";
import { suggerisciEsperienza } from "@/lib/calcoli";
import { trovaComune } from "@/lib/comuni";
import { adesso, esegui, leggiImpostazione, registra, una } from "@/lib/db";
import { accoda, testoConferma } from "@/lib/email";
import { cercaHighTicket, hubspotConfigurato } from "@/lib/verifica";
import { DICHIARAZIONI, DOMANDE, ORE_SETTIMANA, SCADENZA_ISO } from "@/lib/testi";

export interface EsitoInvio {
  errori?: Record<string, string>;
  messaggio?: string;
  valori?: Record<string, string>;
}

const obbligatorio = z.string().trim().min(1, "Campo obbligatorio").max(4000, "Testo troppo lungo");

const schema = z.object({
  nome: obbligatorio.refine((v) => v.split(/\s+/).length >= 2, "Inserisci nome e cognome"),
  telefono: obbligatorio.refine((v) => /^\+?[\d\s().-]{8,20}$/.test(v), "Numero di telefono non valido"),
  email: z.string().trim().toLowerCase().email("Indirizzo email non valido"),
  citta_residenza: obbligatorio.max(120),
  citta_desiderata: obbligatorio.max(120),
  professione: obbligatorio,
  motivazione: obbligatorio,
  esp_vendita: obbligatorio,
  esp_impresa: obbligatorio,
  esp_team: obbligatorio,
  ore_settimana: z.enum(ORE_SETTIMANA as [string, ...string[]], { message: "Seleziona un'opzione" }),
  obiettivo_economico: obbligatorio,
  qualita: obbligatorio,
  competenze: obbligatorio,
  perche_te: obbligatorio,
  impegno_tre_mesi: obbligatorio,
  dich_recupero: z.literal("on", { message: "Dichiarazione obbligatoria" }),
  dich_selezione: z.literal("on", { message: "Dichiarazione obbligatoria" }),
  dich_territorio: z.literal("on", { message: "Dichiarazione obbligatoria" }),
  dich_privacy: z.literal("on", { message: "Dichiarazione obbligatoria" }),
});

export async function statoModulo() {
  const impostazione = (await leggiImpostazione("candidature_aperte")) === "si";
  const forzataDaAmbiente = process.env.CANDIDATURE_APERTE === "si";
  const aperto = impostazione || forzataDaAmbiente;
  // Informativa approvata dal consulente: pubblicata nel portale su /privacy
  const privacy = (await leggiImpostazione("privacy_url")) || process.env.PRIVACY_URL || "/privacy";
  const scaduto = Date.now() > new Date(SCADENZA_ISO).getTime();
  const iscritti = Number((await una<{ n: number }>("SELECT COUNT(*) AS n FROM iscritti"))?.n ?? 0);
  const hubspot = hubspotConfigurato();
  return {
    aperto: aperto && !!privacy && (hubspot || iscritti > 0) && !scaduto,
    privacy, scaduto, pubblicato: aperto, forzataDaAmbiente, hubspot, iscritti,
  };
}

const ultimiInvii = new Map<string, number[]>();

export async function inviaCandidatura(_prec: EsitoInvio, fd: FormData): Promise<EsitoInvio> {
  const valori: Record<string, string> = {};
  for (const d of DOMANDE) valori[d.campo] = String(fd.get(d.campo) ?? "");
  for (const d of DICHIARAZIONI) valori[d.campo] = String(fd.get(d.campo) ?? "");

  // trappola anti-spam: campo nascosto che le persone non compilano
  if (String(fd.get("sito_web") ?? "")) return { messaggio: "Invio non valido." };

  const utente = await utenteCorrente();
  const stato = await statoModulo();
  const prova = !stato.aperto;
  if (prova && !utente) {
    return { valori, messaggio: stato.scaduto ? "Il termine per le candidature è scaduto." : "Le candidature non sono ancora aperte." };
  }


  const dati: Record<string, unknown> = { ...valori };
  for (const d of DICHIARAZIONI) dati[d.campo] = fd.get(d.campo) ?? "";
  const r = schema.safeParse(dati);
  if (!r.success) {
    const errori: Record<string, string> = {};
    for (const i of r.error.issues) errori[String(i.path[0])] ??= i.message;
    return { valori, errori, messaggio: "Controlla i campi evidenziati." };
  }
  const v = r.data;
  const emailNorm = v.email;

  // Solo chi è iscritto a un programma high ticket: verifica in tempo reale su HubSpot (Contratti)
  // oppure elenco "iscritti" caricato a mano in Impostazioni (integrazione, es. email diverse).
  // Le candidature di PROVA degli utenti collegati sono esentate, per poter fare i test.
  const iscritto = await una<{ programma: string | null }>("SELECT programma FROM iscritti WHERE email = ?", [emailNorm]);
  let programma: string | null = iscritto ? (iscritto.programma ?? "Iscritto") : null;
  let hubspotGiu = false;
  if (stato.hubspot) {
    const esito = await cercaHighTicket(valori.email);
    if ("errore" in esito) {
      hubspotGiu = true;
      console.error("Verifica HubSpot non riuscita:", esito.errore);
    } else if (esito.trovato) {
      programma = esito.programmi.join(", ");
    }
  }
  if (!programma && !prova) {
    if (hubspotGiu) return { valori, messaggio: "Verifica momentaneamente non disponibile, riprova tra qualche minuto." };
    return {
      valori,
      errori: { email: "Questa email non risulta tra gli iscritti ai programmi Leone Master School. Usa l'email con cui ti sei iscritto al tuo programma oppure contatta il tuo consulente." },
      messaggio: "Controlla i campi evidenziati.",
    };
  }
  // limite: max 5 candidature valide ogni 10 minuti per indirizzo (gli invii con errori non contano)
  const ip = (await headers()).get("x-forwarded-for")?.split(",")[0]?.trim() ?? "locale";
  const ora = Date.now();
  const recenti = (ultimiInvii.get(ip) ?? []).filter((t) => ora - t < 600_000);
  if (recenti.length >= 5 && !utente) return { valori, messaggio: "Troppi invii. Riprova tra qualche minuto." };
  ultimiInvii.set(ip, [...recenti, ora]);
  const telNorm = v.telefono.replace(/\D/g, "").replace(/^(0039|39)(?=3\d{8,9}$)/, "").slice(-10);
  const quando = adesso();

  const dup = await una<{ codice: string }>(
    "SELECT codice FROM candidature WHERE prova = ? AND (email_norm = ? OR telefono_norm = ?) ORDER BY id LIMIT 1",
    [prova ? 1 : 0, emailNorm, telNorm],
  );

  const ins = await esegui(
    `INSERT INTO candidature (creata_il, prova, nome, telefono, email, citta_residenza, citta_desiderata, professione,
      motivazione, esp_vendita, esp_impresa, esp_team, ore_settimana, obiettivo_economico, qualita, competenze,
      perche_te, impegno_tre_mesi, dich_recupero, dich_selezione, dich_territorio, dich_privacy, privacy_url,
      email_norm, telefono_norm, duplicato_di, programma)
     VALUES (?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?)`,
    [
      quando, prova ? 1 : 0, v.nome, v.telefono, v.email, v.citta_residenza, v.citta_desiderata, v.professione,
      v.motivazione, v.esp_vendita, v.esp_impresa, v.esp_team, v.ore_settimana, v.obiettivo_economico, v.qualita,
      v.competenze, v.perche_te, v.impegno_tre_mesi, quando, quando, quando, quando, stato.privacy || null,
      emailNorm, telNorm, dup?.codice ?? null, programma ?? "Non verificato (prova)",
    ],
  );
  const id = Number(ins.lastInsertRowid);
  const codice = `${prova ? "PROVA" : "LMS-FP"}-${String(id).padStart(4, "0")}`;
  await esegui("UPDATE candidature SET codice = ? WHERE id = ?", [codice, id]);

  const comune = trovaComune(v.citta_desiderata);
  await esegui(
    `INSERT INTO crm (candidatura_id, provincia, sigla, regione, comune_riconosciuto, val_vendita, val_impresa, val_team, aggiornato_il)
     VALUES (?,?,?,?,?,?,?,?,?)`,
    [
      id, comune?.provincia ?? null, comune?.sigla ?? null, comune?.regione ?? null, comune ? 1 : 0,
      suggerisciEsperienza(v.esp_vendita), suggerisciEsperienza(v.esp_impresa), suggerisciEsperienza(v.esp_team), quando,
    ],
  );
  await registra(utente?.email ?? "candidato", id, "Candidatura ricevuta", dup ? `Possibile duplicato di ${dup.codice}` : "");

  // Email: restano in attesa di approvazione finché l'invio automatico non è attivato.
  await accoda("Conferma al candidato", v.email, "LMS Founding Partner – Abbiamo ricevuto la tua candidatura", testoConferma(v.nome.split(" ")[0]), id);
  const responsabile = await leggiImpostazione("email_responsabile");
  if (responsabile) {
    await accoda(
      "Notifica al responsabile",
      responsabile,
      `Nuova candidatura Founding Partner: ${v.nome} (${v.citta_desiderata})${dup ? " – possibile duplicato" : ""}`,
      `Codice: ${codice}\nNome: ${v.nome}\nCittà desiderata: ${v.citta_desiderata}\nTelefono: ${v.telefono}\nEmail: ${v.email}${dup ? `\n\nATTENZIONE: possibile duplicato di ${dup.codice}` : ""}`,
      id,
    );
  }

  redirect(`/grazie${prova ? "?prova=1" : ""}`);
}
