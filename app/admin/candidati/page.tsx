import Link from "next/link";
import { Riquadro, Stato, Titolo } from "@/components/Ui";
import { confrontaPerVoto, dataIt, dettaglioPunteggio } from "@/lib/calcoli";
import { caricaCandidati } from "@/lib/dati";
import { STATI_CANDIDATURA } from "@/lib/testi";

export default async function Candidati({ searchParams }: { searchParams: Promise<Record<string, string | undefined>> }) {
  const f = await searchParams;
  const tutti = await caricaCandidati(f.prove === "1");
  const q = (f.q ?? "").toLowerCase();
  const c = tutti.filter(
    (x) =>
      (!f.stato || x.stato === f.stato) &&
      (!f.regione || x.regione === f.regione) &&
      (!f.followup || x.scadenza) &&
      (!q || [x.nome, x.email, x.telefono, x.citta_desiderata, x.codice].some((v) => v?.toLowerCase().includes(q))),
  );
  // Ordine predefinito: per voto (manuale, poi automatico). ?ordine=data torna alla più recente in alto.
  const perData = f.ordine === "data";
  if (!perData) c.sort(confrontaPerVoto);
  const regioni = [...new Set(tutti.map((x) => x.regione).filter(Boolean))].sort() as string[];

  return (
    <>
      <Titolo sotto="Dati di lavoro del team. Le risposte originali restano intatte nella scheda del candidato.">CRM candidati</Titolo>
      <form className="mb-4 flex flex-wrap gap-2 text-sm">
        <input name="q" defaultValue={f.q} placeholder="Cerca nome, email, telefono, città, ID" className="campo !w-72 !py-2" />
        <select name="stato" defaultValue={f.stato ?? ""} className="campo !w-auto !py-2">
          <option value="">Tutti gli stati</option>
          {STATI_CANDIDATURA.map((s) => <option key={s}>{s}</option>)}
        </select>
        <select name="regione" defaultValue={f.regione ?? ""} className="campo !w-auto !py-2">
          <option value="">Tutte le regioni</option>
          {regioni.map((s) => <option key={s}>{s}</option>)}
        </select>
        <label className="flex items-center gap-2 px-2"><input type="checkbox" name="followup" value="1" defaultChecked={!!f.followup} /> Follow-up entro 7 giorni</label>
        <label className="flex items-center gap-2 px-2"><input type="checkbox" name="prove" value="1" defaultChecked={f.prove === "1"} /> Mostra prove</label>
        <select name="ordine" defaultValue={perData ? "data" : ""} className="campo !w-auto !py-2" aria-label="Ordine">
          <option value="">Ordina per voto</option>
          <option value="data">Ordina per data</option>
        </select>
        <button className="btn-linea">Filtra</button>
        <a href="/admin/esporta?tipo=crm" className="btn-linea ml-auto">Esporta CSV</a>
      </form>

      <Riquadro className="overflow-x-auto !p-0">
        <table className="tabella">
          <thead>
            <tr>
              <th>ID</th><th title="Voto del team se c'è, altrimenti punteggio automatico indicativo">Voto</th><th>Data</th><th>Nome e cognome</th><th>Programma</th><th>Telefono</th><th>Email</th><th>Residenza</th><th>Città desiderata</th>
              <th>Prov.</th><th>Regione</th><th>Ore/sett.</th><th>Vendita</th><th>Impresa</th><th>Team</th><th>Responsabile</th>
              <th>Stato</th><th>Ultimo contatto</th><th>Prossima azione</th><th>Data</th>
            </tr>
          </thead>
          <tbody>
            {c.map((x) => (
              <tr key={x.codice}>
                <td className="whitespace-nowrap">
                  <Link className="font-medium text-oro-scuro underline" href={`/admin/candidati/${x.codice}`}>{x.codice}</Link>
                  {x.duplicati.length > 0 && <span className="etichetta ml-1 border-amber-300 bg-amber-50" title={`Stessa email o telefono di ${x.duplicati.join(", ")}`}>duplicato?</span>}
                </td>
                <td className="whitespace-nowrap">
                  {x.voto != null
                    ? <strong title={`Voto di ${x.voto_da ?? "—"}. Automatico: ${x.punteggio.totale} (${dettaglioPunteggio(x.punteggio)})`}>{x.voto}/10</strong>
                    : <span className={x.esclusoDalVoto ? "text-zinc-400" : "text-grigio"} title={`${dettaglioPunteggio(x.punteggio)}${x.esclusoDalVoto ? " · prova: fuori dall'ordine per voto" : ""}`}>auto {x.punteggio.totale}</span>}
                </td>
                <td>{dataIt(x.creata_il)}</td>
                <td className="whitespace-nowrap font-medium">{x.nome}</td>
                <td className="whitespace-nowrap">{x.programma ?? "—"}</td>
                <td className="whitespace-nowrap"><a href={`tel:${x.telefono}`}>{x.telefono}</a></td>
                <td><a href={`mailto:${x.email}`}>{x.email}</a></td>
                <td>{x.citta_residenza}</td>
                <td>{x.citta_desiderata}{!Number(x.comune_riconosciuto) && <span className="etichetta ml-1 border-amber-300" title="Comune non riconosciuto: completa provincia e regione">?</span>}</td>
                <td>{x.sigla ?? "—"}</td>
                <td>{x.regione ?? "—"}</td>
                <td className="whitespace-nowrap">{x.ore_settimana.replace(/\.$/, "").replace("Sono disposto a dedicarmi a tempo pieno", "Tempo pieno")}</td>
                <td>{x.val_vendita}</td><td>{x.val_impresa}</td><td>{x.val_team}</td>
                <td>{x.responsabile ?? "—"}</td>
                <td><Stato stato={x.stato} /></td>
                <td>{dataIt(x.ultimo_contatto)}</td>
                <td className="max-w-48 truncate">{x.prossima_azione ?? "—"}</td>
                <td className={x.scadenza === "scaduta" ? "font-semibold text-red-700" : x.scadenza === "oggi" ? "font-semibold text-amber-700" : ""}>{dataIt(x.data_prossima_azione)}</td>
              </tr>
            ))}
            {!c.length && <tr><td colSpan={20} className="text-grigio">Nessun candidato.</td></tr>}
          </tbody>
        </table>
      </Riquadro>
      <p className="mt-2 text-xs text-grigio">{c.length} candidati mostrati su {tutti.length}. {perData ? "Ordine per data." : "Ordine per voto: prima i voti del team, poi il punteggio automatico (indicativo, calcolato dalle risposte: la decisione resta del responsabile)."}</p>
    </>
  );
}
