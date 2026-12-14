import dati from "./comuni-dati.json";

// [nome, provincia, sigla, regione, popolazione] – fonte ISTAT via matteocontrini/comuni-json
type Riga = [string, string, string, string, number];
const COMUNI = dati as Riga[];

export interface Comune {
  nome: string;
  provincia: string;
  sigla: string;
  regione: string;
}

export const REGIONI = [...new Set(COMUNI.map((c) => c[3]))].sort((a, b) => a.localeCompare(b, "it"));

export function normalizza(s: string) {
  return s
    .toLowerCase()
    .normalize("NFD")
    .replace(/[̀-ͯ]/g, "")
    .replace(/[’'`]/g, " ")
    .replace(/[^a-z0-9 ]/g, " ")
    .replace(/\s+/g, " ")
    .trim();
}

const indice = new Map<string, Riga>();
for (const r of COMUNI) {
  const k = normalizza(r[0]);
  const esistente = indice.get(k);
  // omonimi: tieni il più popoloso
  if (!esistente || esistente[4] < r[4]) indice.set(k, r);
  // anche la parte prima della barra per i nomi bilingui (es. "Bolzano/Bozen")
  if (r[0].includes("/")) {
    const k2 = normalizza(r[0].split("/")[0]);
    if (!indice.has(k2)) indice.set(k2, r);
  }
}

const ALIAS: Record<string, string> = {
  bozen: "bolzano",
  "reggio calabria": "reggio di calabria",
  "reggio emilia": "reggio nell emilia",
  "pesaro urbino": "pesaro",
};

export function trovaComune(testo: string): Comune | null {
  if (!testo) return null;
  const k = normalizza(testo);
  // togli sigla provincia finale, es. "Monza (MB)" o "Monza MB"
  const senzaSigla = k.replace(/\s+[a-z]{2}$/, "");
  const r = indice.get(ALIAS[k] ?? k) ?? indice.get(ALIAS[senzaSigla] ?? senzaSigla);
  return r ? { nome: r[0], provincia: r[1], sigla: r[2], regione: r[3] } : null;
}

export function cercaComuni(q: string, limite = 8): Comune[] {
  const k = normalizza(q);
  if (k.length < 2) return [];
  return COMUNI.filter((r) => normalizza(r[0]).startsWith(k))
    .sort((a, b) => b[4] - a[4])
    .slice(0, limite)
    .map((r) => ({ nome: r[0], provincia: r[1], sigla: r[2], regione: r[3] }));
}
