import Link from "next/link";
import { Avviso, Barre, Numero, Riquadro, Stato, Titolo } from "@/components/Ui";
import { dataIt, euro, num, pct } from "@/lib/calcoli";
import { caricaCandidati } from "@/lib/dati";
import { leggiImpostazione } from "@/lib/db";
import { ORE_SETTIMANA, ORE_STIMA, STATI_CANDIDATURA } from "@/lib/testi";

const AMMESSI = ["Ammesso alla challenge", "In valutazione", "Selezionato"];

export default async function Dashboard({ searchParams }: { searchParams: Promise<{ errore?: string }> }) {
  const { errore } = await searchParams;
  const c = await caricaCandidati();
  const totaleUnlimited = Number(await leggiImpostazione("totale_unlimited")) || null;
  const fonte = await leggiImpostazione("fonte_unlimited");

  const regioni = conta(c.map((x) => x.regione ?? "Comune da verificare"));
  const citta = new Set(c.map((x) => x.citta_desiderata.trim().toLowerCase()));
  const oreMedia = c.length ? c.reduce((s, x) => s + (ORE_STIMA[x.ore_settimana] ?? 0), 0) / c.length : null;
  const somma = (k: "programmi_venduti" | "importo_riconosciuto") =>
    c.some((x) => x[k] != null) ? c.reduce((s, x) => s + (x[k] ?? 0), 0) : null;
  const scadute = c.filter((x) => x.scadenza === "scaduta" || x.scadenza === "oggi");
  const recuperati = c.filter((x) => x.validato_il && x.percentuale != null && x.percentuale >= 1);
  const inAttesaValidazione = c.filter((x) => !x.validato_il && x.percentuale != null && x.percentuale >= 1);

  return (
    <>
      <Titolo sotto={`Aggiornata in tempo reale · ${new Date().toLocaleString("it-IT", { timeZone: "Europe/Rome", dateStyle: "long", timeStyle: "short" })}`}>
        Dashboard direzionale
      </Titolo>
      {errore === "permessi" && <Avviso tipo="attenzione">Questa funzione è riservata agli amministratori.</Avviso>}
      {scadute.length > 0 && (
        <Avviso tipo="attenzione">
          <strong>{scadute.length} follow-up in scadenza o scaduti:</strong>{" "}
          {scadute.slice(0, 6).map((x, i) => (
            <span key={x.codice}>
              {i > 0 && ", "}
              <Link className="underline" href={`/admin/candidati/${x.codice}`}>{x.nome}</Link> ({dataIt(x.data_prossima_azione)})
            </span>
          ))}
          {scadute.length > 6 && " …"}
        </Avviso>
      )}
      {inAttesaValidazione.length > 0 && (
        <Avviso>
          <strong>{inAttesaValidazione.length} candidati hanno raggiunto il 100% ma i dati non sono ancora validati</strong> — verifica in{" "}
          <Link className="underline" href="/admin/monitoraggio">Monitoraggio</Link>.
        </Avviso>
      )}

      <div className="grid grid-cols-2 gap-4 xl:grid-cols-4">
        <Numero evidenza etichetta="Candidature ricevute" valore={c.length} nota={`${c.filter((x) => x.duplicati.length).length} con possibile duplicato`} />
        <Numero etichetta="Unlimited totali" valore={num(totaleUnlimited)} nota={totaleUnlimited ? `Fonte: ${fonte || "non indicata"}` : <Link className="underline" href="/admin/impostazioni">Da inserire</Link>} />
        <Numero etichetta="Adesione" valore={totaleUnlimited ? pct(c.length / totaleUnlimited) : "—"} nota="candidature / Unlimited" />
        <Numero etichetta="Disponibilità media" valore={oreMedia == null ? "—" : `${oreMedia.toLocaleString("it-IT", { maximumFractionDigits: 1 })} h`} nota="ore/settimana, stima dal centro di ogni fascia" />
        <Numero etichetta="Regioni rappresentate" valore={new Set(c.map((x) => x.regione).filter(Boolean)).size} nota="su 20" />
        <Numero etichetta="Città richieste" valore={citta.size} />
        <Numero etichetta="Programmi venduti" valore={num(somma("programmi_venduti"))} nota="totale dichiarato nel monitoraggio" />
        <Numero etichetta="Importi riconosciuti" valore={euro(somma("importo_riconosciuto"))} nota="ai fini del recupero" />
      </div>

      <div className="mt-4 grid grid-cols-2 gap-4 xl:grid-cols-6">
        <Numero etichetta="Esp. commerciale" valore={c.filter((x) => x.val_vendita === "Sì").length} nota="valutati “Sì”" />
        <Numero etichetta="Esp. imprenditoriale" valore={c.filter((x) => x.val_impresa === "Sì").length} nota="valutati “Sì”" />
        <Numero etichetta="Gestione team" valore={c.filter((x) => x.val_team === "Sì").length} nota="valutati “Sì”" />
        <Numero etichetta="Investimento recuperato" valore={recuperati.length} nota="solo dati validati" />
        <Numero etichetta="Ammessi alla challenge" valore={c.filter((x) => AMMESSI.includes(x.stato)).length} />
        <Numero evidenza etichetta="Founding Partner selezionati" valore={c.filter((x) => x.stato === "Selezionato").length} />
      </div>

      <div className="mt-6 grid gap-6 xl:grid-cols-3">
        <Riquadro titolo="Distribuzione per regione">
          <Barre dati={regioni.map(([k, v]) => ({ etichetta: k, valore: v }))} vuoto="Ancora nessuna candidatura" />
        </Riquadro>
        <Riquadro titolo="Stato delle candidature">
          <Barre dati={STATI_CANDIDATURA.map((s) => ({ etichetta: s, valore: c.filter((x) => x.stato === s).length })).filter((d) => d.valore > 0)} vuoto="Ancora nessuna candidatura" />
        </Riquadro>
        <Riquadro titolo="Disponibilità settimanale">
          <Barre dati={ORE_SETTIMANA.map((o) => ({ etichetta: o.replace(/\.$/, "").replace("Sono disposto a dedicarmi a tempo pieno", "Tempo pieno"), valore: c.filter((x) => x.ore_settimana === o).length, dettaglio: o }))} />
        </Riquadro>
      </div>

      <Riquadro titolo="Ultime candidature" className="mt-6 overflow-x-auto">
        <table className="tabella">
          <thead><tr><th>ID</th><th>Data</th><th>Nome</th><th>Città desiderata</th><th>Regione</th><th>Stato</th></tr></thead>
          <tbody>
            {c.slice(0, 8).map((x) => (
              <tr key={x.codice}>
                <td><Link className="text-oro-scuro underline" href={`/admin/candidati/${x.codice}`}>{x.codice}</Link></td>
                <td>{dataIt(x.creata_il)}</td><td>{x.nome}</td><td>{x.citta_desiderata}</td><td>{x.regione ?? "—"}</td><td><Stato stato={x.stato} /></td>
              </tr>
            ))}
            {!c.length && <tr><td colSpan={6} className="text-grigio">Ancora nessuna candidatura.</td></tr>}
          </tbody>
        </table>
      </Riquadro>
    </>
  );
}

function conta(valori: string[]) {
  const m = new Map<string, number>();
  for (const v of valori) m.set(v, (m.get(v) ?? 0) + 1);
  return [...m.entries()].sort((a, b) => b[1] - a[1]);
}
