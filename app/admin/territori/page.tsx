import { createHash } from "node:crypto";
import { Avviso, Riquadro, Titolo } from "@/components/Ui";
import { REGIONI } from "@/lib/comuni";
import { caricaCandidati, type CandidatoCalcolato } from "@/lib/dati";
import { tutte } from "@/lib/db";
import { aggiornaTerritorio } from "../azioni";

const FORMAZIONE = ["In formazione", "In attività commerciale"];
const AMMESSI = ["Ammesso alla challenge", "In valutazione", "Selezionato"];

function conteggi(l: CandidatoCalcolato[]) {
  return {
    totale: l.length,
    formazione: l.filter((x) => FORMAZIONE.includes(x.stato)).length,
    recuperato: l.filter((x) => x.validato_il && (x.percentuale ?? 0) >= 1).length,
    ammessi: l.filter((x) => AMMESSI.includes(x.stato)).length,
    selezionati: l.filter((x) => x.stato === "Selezionato").length,
  };
}

export default async function Territori() {
  const c = await caricaCandidati();
  const note = new Map(
    (await tutte<{ chiave: string; responsabile: string | null; note: string | null; priorita: string | null }>("SELECT * FROM territori")).map((t) => [t.chiave, t]),
  );
  const perRegione = new Map<string, CandidatoCalcolato[]>();
  for (const r of REGIONI) perRegione.set(r, []);
  const daVerificare: CandidatoCalcolato[] = [];
  for (const x of c) (x.regione && perRegione.has(x.regione) ? perRegione.get(x.regione)! : daVerificare).push(x);
  const regioni = [...perRegione.entries()].sort((a, b) => b[1].length - a[1].length || a[0].localeCompare(b[0]));
  const massimo = Math.max(0, ...regioni.map((r) => r[1].length));
  const vuote = regioni.filter((r) => !r[1].length).map((r) => r[0]);

  return (
    <>
      <Titolo sotto="Raggruppamento per regione, provincia e città richiesta. Nessun territorio viene assegnato automaticamente.">Mappatura territoriale</Titolo>
      {vuote.length > 0 && <Avviso tipo="attenzione"><strong>Regioni senza candidature ({vuote.length}):</strong> {vuote.join(", ")}.</Avviso>}
      {daVerificare.length > 0 && (
        <Avviso>{daVerificare.length} candidature hanno una città non riconosciuta: completa provincia e regione nella scheda ({daVerificare.map((x) => x.codice).join(", ")}).</Avviso>
      )}
      <Riquadro className="overflow-x-auto !p-0">
        <table className="tabella">
          <thead>
            <tr>
              <th>Regione / Provincia / Città richiesta</th><th className="num">Candidati</th><th className="num">In formazione</th>
              <th className="num">Investimento recuperato</th><th className="num">Ammessi challenge</th><th className="num">Selezionati</th>
              <th>Responsabile territoriale</th><th>Priorità</th><th>Note e priorità strategiche</th><th></th>
            </tr>
          </thead>
          <tbody>
            {regioni.map(([regione, lista]) => {
              const province = gruppi(lista, (x) => `${x.provincia ?? "—"}${x.sigla ? ` (${x.sigla})` : ""}`);
              const top = lista.length > 0 && lista.length === massimo;
              return [
                <Riga key={regione} chiave={`regione:${regione}`} titolo={regione} livello={0} n={conteggi(lista)} t={note.get(`regione:${regione}`)} evidenza={top ? "top" : !lista.length ? "vuota" : undefined} />,
                ...province.flatMap(([prov, lp]) => [
                  <Riga key={`${regione}|${prov}`} chiave={`provincia:${regione}|${prov}`} titolo={prov} livello={1} n={conteggi(lp)} t={note.get(`provincia:${regione}|${prov}`)} />,
                  ...gruppi(lp, (x) => x.citta_desiderata.trim()).map(([citta, lc]) => (
                    <Riga key={`${regione}|${prov}|${citta}`} chiave={`citta:${regione}|${prov}|${citta.toLowerCase()}`} titolo={citta} livello={2} n={conteggi(lc)} t={note.get(`citta:${regione}|${prov}|${citta.toLowerCase()}`)} />
                  )),
                ]),
              ];
            })}
          </tbody>
        </table>
      </Riquadro>
    </>
  );
}

function gruppi(l: CandidatoCalcolato[], k: (x: CandidatoCalcolato) => string) {
  const m = new Map<string, CandidatoCalcolato[]>();
  for (const x of l) {
    const chiave = k(x);
    const esistente = [...m.keys()].find((e) => e.toLowerCase() === chiave.toLowerCase()) ?? chiave;
    m.set(esistente, [...(m.get(esistente) ?? []), x]);
  }
  return [...m.entries()].sort((a, b) => b[1].length - a[1].length);
}

function Riga({ chiave, titolo, livello, n, t, evidenza }: {
  chiave: string; titolo: string; livello: number; n: ReturnType<typeof conteggi>;
  t?: { responsabile: string | null; note: string | null; priorita: string | null }; evidenza?: "top" | "vuota";
}) {
  const id = `t-${createHash("sha1").update(chiave).digest("hex").slice(0, 16)}`;
  return (
    <tr className={evidenza === "top" ? "bg-oro-chiaro" : evidenza === "vuota" ? "text-zinc-400" : ""}>
      <td className={livello === 0 ? "font-semibold" : ""} style={{ paddingLeft: `${0.7 + livello * 1.2}rem` }}>
        {titolo} {evidenza === "top" && <span className="etichetta ml-1 border-oro">più candidati</span>}
      </td>
      <td className="num font-semibold">{n.totale}</td><td className="num">{n.formazione}</td><td className="num">{n.recuperato}</td>
      <td className="num">{n.ammessi}</td><td className="num">{n.selezionati}</td>
      <td><input form={id} name="responsabile" defaultValue={t?.responsabile ?? ""} className="campo !w-36 !px-2 !py-1 !text-sm" /></td>
      <td>
        <select form={id} name="priorita" defaultValue={t?.priorita ?? ""} className="campo !w-24 !px-2 !py-1 !text-sm">
          <option value="">—</option><option>Alta</option><option>Media</option><option>Bassa</option>
        </select>
      </td>
      <td><input form={id} name="note" defaultValue={t?.note ?? ""} className="campo !w-56 !px-2 !py-1 !text-sm" /></td>
      <td>
        <form id={id} action={aggiornaTerritorio}>
          <input type="hidden" name="chiave" value={chiave} />
          <button className="btn-linea !py-1">Salva</button>
        </form>
      </td>
    </tr>
  );
}
