import "server-only";
import { adesso, esegui, leggiImpostazione, registra, tutte } from "./db";
import { CONFERMA, FIRMA } from "./testi";

// Nessuna email parte da sola finché l'impostazione "invio_automatico" non è "si"
// E non è configurato un fornitore (RESEND_API_KEY + EMAIL_MITTENTE).
// Altrimenti le email restano in "Email in uscita" in attesa di approvazione manuale.

export function emailConfigurata() {
  return Boolean(process.env.RESEND_API_KEY && process.env.EMAIL_MITTENTE);
}

export async function accoda(tipo: string, destinatario: string, oggetto: string, testo: string, candidatura_id: number | null) {
  const r = await esegui(
    "INSERT INTO email_uscita (creata_il, tipo, destinatario, oggetto, testo, candidatura_id) VALUES (?,?,?,?,?,?)",
    [adesso(), tipo, destinatario, oggetto, testo, candidatura_id],
  );
  const automatico = (await leggiImpostazione("invio_automatico")) === "si";
  if (automatico && emailConfigurata()) await invia(Number(r.lastInsertRowid), "automatico");
}

export async function invia(id: number, utente: string) {
  const [e] = await tutte<{ destinatario: string; oggetto: string; testo: string; stato: string; candidatura_id: number | null }>(
    "SELECT destinatario, oggetto, testo, stato, candidatura_id FROM email_uscita WHERE id = ?",
    [id],
  );
  if (!e || e.stato === "Inviata") return;
  if (!emailConfigurata()) {
    await esegui("UPDATE email_uscita SET errore = ? WHERE id = ?", ["Fornitore email non configurato", id]);
    return;
  }
  try {
    const res = await fetch("https://api.resend.com/emails", {
      method: "POST",
      headers: { Authorization: `Bearer ${process.env.RESEND_API_KEY}`, "Content-Type": "application/json" },
      body: JSON.stringify({ from: process.env.EMAIL_MITTENTE, to: [e.destinatario], subject: e.oggetto, text: e.testo }),
    });
    if (!res.ok) throw new Error(`${res.status} ${await res.text()}`);
    await esegui("UPDATE email_uscita SET stato = 'Inviata', inviata_il = ?, errore = NULL WHERE id = ?", [adesso(), id]);
    await registra(utente, e.candidatura_id, "Email inviata", `${e.oggetto} → ${e.destinatario}`);
  } catch (err) {
    await esegui("UPDATE email_uscita SET errore = ? WHERE id = ?", [String(err).slice(0, 500), id]);
  }
}

export function testoConferma(nome: string) {
  return `Ciao ${nome},\n\n${CONFERMA.join("\n\n")}\n\n${FIRMA}`;
}
