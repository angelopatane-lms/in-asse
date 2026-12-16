// Lettura semplice di CSV (separatore , ; o tabulazione, campi tra virgolette).
export function leggiCsv(testo: string): string[][] {
  const t = testo.replace(/^﻿/, "");
  const primaRiga = t.split(/\r?\n/)[0] ?? "";
  const sep = [";", "\t", ","].map((s) => [s, primaRiga.split(s).length] as const).sort((a, b) => b[1] - a[1])[0][0];
  const righe: string[][] = [];
  let riga: string[] = [], campo = "", virgolette = false;
  for (let i = 0; i < t.length; i++) {
    const c = t[i];
    if (virgolette) {
      if (c === '"' && t[i + 1] === '"') { campo += '"'; i++; }
      else if (c === '"') virgolette = false;
      else campo += c;
    } else if (c === '"') virgolette = true;
    else if (c === sep) { riga.push(campo); campo = ""; }
    else if (c === "\n" || c === "\r") {
      if (c === "\r" && t[i + 1] === "\n") i++;
      riga.push(campo); righe.push(riga); riga = []; campo = "";
    } else campo += c;
  }
  if (campo || riga.length) { riga.push(campo); righe.push(riga); }
  return righe.filter((r) => r.some((x) => x.trim()));
}

const EMAIL = /[^\s@,;<>"]+@[^\s@,;<>"]+\.[a-z]{2,}/i;

// Estrae {email, nome, programma} da un CSV con intestazione, oppure da un elenco libero di email.
export function estraiIscritti(testo: string, programmaPredefinito: string | null) {
  const righe = leggiCsv(testo);
  const out = new Map<string, { email: string; nome: string | null; programma: string | null }>();
  if (!righe.length) return [];
  const intest = righe[0].map((h) => h.trim().toLowerCase());
  const iEmail = intest.findIndex((h) => h.includes("mail"));
  if (iEmail >= 0) {
    const iNome = intest.findIndex((h) => /^(nome|name|full ?name|nome e cognome|username)$/.test(h));
    const iCognome = intest.findIndex((h) => /^(cognome|last ?name|surname)$/.test(h));
    const iProg = intest.findIndex((h) => /(programm|corso|course|prodott|product|bundle)/.test(h));
    for (const r of righe.slice(1)) {
      const email = (r[iEmail] ?? "").trim().toLowerCase();
      if (!EMAIL.test(email)) continue;
      const nome = [iNome >= 0 ? r[iNome] : "", iCognome >= 0 ? r[iCognome] : ""].join(" ").trim() || null;
      const programma = (iProg >= 0 ? r[iProg]?.trim() : "") || programmaPredefinito;
      out.set(email, { email, nome, programma });
    }
  } else {
    for (const m of testo.matchAll(new RegExp(EMAIL, "gi"))) {
      const email = m[0].toLowerCase();
      out.set(email, { email, nome: null, programma: programmaPredefinito });
    }
  }
  return [...out.values()];
}
