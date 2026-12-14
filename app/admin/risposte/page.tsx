import { Riquadro, Titolo } from "@/components/Ui";
import { dataOraIt } from "@/lib/calcoli";
import { caricaCandidati } from "@/lib/dati";
import { DOMANDE } from "@/lib/testi";

export default async function Risposte() {
  const c = await caricaCandidati();
  return (
    <>
      <Titolo sotto="Le risposte esattamente come inviate, con data, ora e dichiarazioni accettate. Non sono modificabili.">Risposte originali</Titolo>
      <p className="mb-3 text-right"><a className="btn-linea" href="/admin/esporta?tipo=risposte">Esporta CSV</a></p>
      <Riquadro className="overflow-x-auto !p-0">
        <table className="tabella">
          <thead><tr><th>ID</th><th>Data e ora</th>{DOMANDE.map((d) => <th key={d.campo} title={d.testo}>{d.numero}. {d.testo.slice(0, 28)}{d.testo.length > 28 ? "…" : ""}</th>)}<th>Dichiarazioni</th></tr></thead>
          <tbody>
            {c.map((x) => (
              <tr key={x.codice}>
                <td>{x.codice}</td><td className="whitespace-nowrap">{dataOraIt(x.creata_il)}</td>
                {DOMANDE.map((d) => <td key={d.campo} className="min-w-48 max-w-72 whitespace-pre-wrap">{String(x[d.campo as keyof typeof x] ?? "")}</td>)}
                <td className="whitespace-nowrap">4/4 accettate</td>
              </tr>
            ))}
          </tbody>
        </table>
      </Riquadro>
    </>
  );
}
