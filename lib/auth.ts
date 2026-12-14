import "server-only";
import { createHmac, randomBytes, scryptSync, timingSafeEqual } from "node:crypto";
import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import { adesso, esegui, una } from "./db";

export type Ruolo = "admin" | "operatore";
export interface Utente {
  id: number;
  email: string;
  nome: string;
  ruolo: Ruolo;
}

const COOKIE = "lms_sessione";
const DURATA_MS = 12 * 60 * 60 * 1000;

function segreto() {
  const s = process.env.SESSION_SECRET;
  if (!s || s.length < 32) {
    if (process.env.NODE_ENV === "production") throw new Error("SESSION_SECRET mancante o troppo corto (min 32 caratteri)");
    return "sviluppo-locale-non-usare-in-produzione-0000";
  }
  return s;
}

export function hashPassword(pw: string) {
  const sale = randomBytes(16).toString("hex");
  return `${sale}:${scryptSync(pw, sale, 64).toString("hex")}`;
}

function verificaPassword(pw: string, hash: string) {
  const [sale, h] = hash.split(":");
  const atteso = Buffer.from(h, "hex");
  const calcolato = scryptSync(pw, sale, 64);
  return atteso.length === calcolato.length && timingSafeEqual(atteso, calcolato);
}

function firma(valore: string) {
  return createHmac("sha256", segreto()).update(valore).digest("base64url");
}

// Crea il primo amministratore dalle variabili ADMIN_EMAIL / ADMIN_PASSWORD se non esistono utenti.
async function inizializzaAdmin() {
  const n = await una<{ n: number }>("SELECT COUNT(*) AS n FROM utenti");
  if (n && Number(n.n) > 0) return;
  const email = process.env.ADMIN_EMAIL;
  const pw = process.env.ADMIN_PASSWORD;
  if (!email || !pw) return;
  await esegui("INSERT INTO utenti (email, nome, ruolo, hash, creato_il) VALUES (?,?,?,?,?)", [
    email.toLowerCase().trim(), "Amministratore", "admin", hashPassword(pw), adesso(),
  ]);
}

export async function accedi(email: string, pw: string): Promise<boolean> {
  await inizializzaAdmin();
  const u = await una<{ id: number; hash: string; attivo: number }>(
    "SELECT id, hash, attivo FROM utenti WHERE email = ?",
    [email.toLowerCase().trim()],
  );
  if (!u || !Number(u.attivo) || !verificaPassword(pw, String(u.hash))) return false;
  const scade = Date.now() + DURATA_MS;
  const valore = `${u.id}.${scade}`;
  (await cookies()).set(COOKIE, `${valore}.${firma(valore)}`, {
    httpOnly: true,
    secure: process.env.NODE_ENV === "production",
    sameSite: "lax",
    path: "/",
    maxAge: DURATA_MS / 1000,
  });
  return true;
}

export async function esci() {
  (await cookies()).delete(COOKIE);
}

export async function utenteCorrente(): Promise<Utente | null> {
  const c = (await cookies()).get(COOKIE)?.value;
  if (!c) return null;
  const [id, scade, f] = c.split(".");
  if (!id || !scade || !f) return null;
  const atteso = firma(`${id}.${scade}`);
  if (atteso.length !== f.length || !timingSafeEqual(Buffer.from(atteso), Buffer.from(f))) return null;
  if (Number(scade) < Date.now()) return null;
  const u = await una<Utente & { attivo: number }>("SELECT id, email, nome, ruolo, attivo FROM utenti WHERE id = ?", [Number(id)]);
  if (!u || !Number(u.attivo)) return null;
  return { id: Number(u.id), email: String(u.email), nome: String(u.nome), ruolo: u.ruolo as Ruolo };
}

export async function richiediUtente(ruolo?: Ruolo): Promise<Utente> {
  const u = await utenteCorrente();
  if (!u) redirect("/accesso");
  if (ruolo === "admin" && u.ruolo !== "admin") redirect("/admin?errore=permessi");
  return u;
}
