import { createClient, type Client, type InValue } from "@libsql/client";
import { mkdirSync } from "node:fs";

// In locale: file SQLite in ./data. In produzione: Turso (libsql://...) con DATABASE_AUTH_TOKEN.
// Accetta anche le variabili create dall'integrazione Turso di Vercel.
const url = process.env.DATABASE_URL ?? process.env.TURSO_DATABASE_URL ?? "file:data/lms.db";
const authToken = process.env.DATABASE_AUTH_TOKEN ?? process.env.TURSO_AUTH_TOKEN;

let client: Client | null = null;
let pronto: Promise<void> | null = null;

const SCHEMA = [
  `CREATE TABLE IF NOT EXISTS candidature (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    codice TEXT UNIQUE,
    creata_il TEXT NOT NULL,
    prova INTEGER NOT NULL DEFAULT 0,
    nome TEXT NOT NULL, telefono TEXT NOT NULL, email TEXT NOT NULL,
    citta_residenza TEXT NOT NULL, citta_desiderata TEXT NOT NULL,
    professione TEXT NOT NULL, motivazione TEXT NOT NULL, esp_vendita TEXT NOT NULL,
    esp_impresa TEXT NOT NULL, esp_team TEXT NOT NULL, ore_settimana TEXT NOT NULL,
    obiettivo_economico TEXT NOT NULL, qualita TEXT NOT NULL, competenze TEXT NOT NULL,
    perche_te TEXT NOT NULL, impegno_tre_mesi TEXT NOT NULL,
    dich_recupero TEXT NOT NULL, dich_selezione TEXT NOT NULL,
    dich_territorio TEXT NOT NULL, dich_privacy TEXT NOT NULL,
    privacy_url TEXT,
    email_norm TEXT, telefono_norm TEXT,
    duplicato_di TEXT
  )`,
  // CRM: dati di lavoro, separati dalle risposte originali che non si modificano
  `CREATE TABLE IF NOT EXISTS crm (
    candidatura_id INTEGER PRIMARY KEY REFERENCES candidature(id) ON DELETE CASCADE,
    provincia TEXT, sigla TEXT, regione TEXT, comune_riconosciuto INTEGER DEFAULT 0,
    val_vendita TEXT DEFAULT 'Da valutare',
    val_impresa TEXT DEFAULT 'Da valutare',
    val_team TEXT DEFAULT 'Da valutare',
    responsabile TEXT,
    stato TEXT NOT NULL DEFAULT 'Candidatura ricevuta',
    ultimo_contatto TEXT,
    prossima_azione TEXT,
    data_prossima_azione TEXT,
    note TEXT,
    aggiornato_il TEXT
  )`,
  // Monitoraggio commerciale: solo dati reali, inseriti da utenti autorizzati
  `CREATE TABLE IF NOT EXISTS monitoraggio (
    candidatura_id INTEGER PRIMARY KEY REFERENCES candidature(id) ON DELETE CASCADE,
    investimento REAL,
    programmi_venduti INTEGER,
    programmi_incassati INTEGER,
    valore_vendite REAL,
    compensi_maturati REAL,
    compensi_liquidati REAL,
    storni REAL,
    importo_riconosciuto REAL,
    validato_da TEXT,
    validato_il TEXT,
    formazione_pct REAL,
    contatti INTEGER,
    appuntamenti INTEGER,
    contratti INTEGER,
    aggiornato_il TEXT
  )`,
  `CREATE TABLE IF NOT EXISTS territori (
    chiave TEXT PRIMARY KEY,
    responsabile TEXT,
    note TEXT,
    priorita TEXT
  )`,
  `CREATE TABLE IF NOT EXISTS impostazioni (chiave TEXT PRIMARY KEY, valore TEXT)`,
  `CREATE TABLE IF NOT EXISTS utenti (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    email TEXT UNIQUE NOT NULL,
    nome TEXT NOT NULL,
    ruolo TEXT NOT NULL DEFAULT 'operatore',
    hash TEXT NOT NULL,
    attivo INTEGER NOT NULL DEFAULT 1,
    creato_il TEXT NOT NULL
  )`,
  `CREATE TABLE IF NOT EXISTS email_uscita (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    creata_il TEXT NOT NULL,
    tipo TEXT NOT NULL,
    destinatario TEXT NOT NULL,
    oggetto TEXT NOT NULL,
    testo TEXT NOT NULL,
    candidatura_id INTEGER REFERENCES candidature(id) ON DELETE CASCADE,
    stato TEXT NOT NULL DEFAULT 'In attesa di approvazione',
    inviata_il TEXT,
    errore TEXT
  )`,
  `CREATE TABLE IF NOT EXISTS registro (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    quando TEXT NOT NULL,
    utente TEXT,
    candidatura_id INTEGER,
    azione TEXT NOT NULL,
    dettagli TEXT
  )`,
  // Iscritti ai programmi high ticket: solo queste email possono candidarsi
  `CREATE TABLE IF NOT EXISTS iscritti (
    email TEXT PRIMARY KEY,
    nome TEXT,
    programma TEXT,
    caricato_il TEXT NOT NULL
  )`,
  `CREATE INDEX IF NOT EXISTS idx_cand_email ON candidature(email_norm)`,
  `CREATE INDEX IF NOT EXISTS idx_cand_tel ON candidature(telefono_norm)`,
];

export async function db(): Promise<Client> {
  if (!client) {
    if (url.startsWith("file:") && process.env.VERCEL) throw new Error("Database non configurato: collega Turso al progetto Vercel");
    if (url.startsWith("file:")) mkdirSync("data", { recursive: true });
    client = createClient({ url, authToken });
  }
  if (!pronto) {
    const c = client;
    pronto = (async () => {
      await c.execute("PRAGMA foreign_keys = ON");
      await c.batch(SCHEMA, "write");
      // Migrazioni: colonne aggiunte dopo la prima pubblicazione (ignora se già presenti)
      for (const m of [
        "ALTER TABLE candidature ADD COLUMN programma TEXT",
        "ALTER TABLE crm ADD COLUMN voto INTEGER",
        "ALTER TABLE crm ADD COLUMN voto_da TEXT",
        "ALTER TABLE crm ADD COLUMN voto_il TEXT",
      ]) {
        try { await c.execute(m); } catch { /* colonna già esistente */ }
      }
    })();
  }
  await pronto;
  return client;
}

export type Riga = Record<string, InValue>;

export async function tutte<T = Riga>(sql: string, args: InValue[] = []): Promise<T[]> {
  const r = await (await db()).execute({ sql, args });
  return r.rows.map((row) => ({ ...row }) as T);
}

export async function una<T = Riga>(sql: string, args: InValue[] = []): Promise<T | null> {
  return (await tutte<T>(sql, args))[0] ?? null;
}

export async function esegui(sql: string, args: InValue[] = []) {
  return (await db()).execute({ sql, args });
}

export const adesso = () => new Date().toISOString();

export async function registra(utente: string | null, candidatura_id: number | null, azione: string, dettagli = "") {
  await esegui("INSERT INTO registro (quando, utente, candidatura_id, azione, dettagli) VALUES (?,?,?,?,?)", [
    adesso(), utente, candidatura_id, azione, dettagli,
  ]);
}

export async function leggiImpostazione(chiave: string): Promise<string | null> {
  const r = await una<{ valore: string }>("SELECT valore FROM impostazioni WHERE chiave = ?", [chiave]);
  return r?.valore ?? null;
}

export async function scriviImpostazione(chiave: string, valore: string) {
  await esegui(
    "INSERT INTO impostazioni (chiave, valore) VALUES (?, ?) ON CONFLICT(chiave) DO UPDATE SET valore = excluded.valore",
    [chiave, valore],
  );
}
